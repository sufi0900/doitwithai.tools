import { NextResponse } from "next/server";
import { z } from "zod";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import { decryptIntegrationJson } from "@/lib/studio/integrations/crypto-state.server";
import {
  STUDIO_SECURITY_HEADERS,
  assertSafePublicUrl,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const publishWordPressSchema = z.object({
  siteId: z.string().uuid(),
  title: z.string().min(1).max(300),
  contentHtml: z.string().min(1).max(300_000),
  excerpt: z.string().max(1_000).optional(),
  slug: z.string().max(200).optional(),
  status: z.enum(["draft", "publish"]).default("draft"),
  categories: z.array(z.number().int().positive()).max(20).optional(),
  featuredMediaId: z.number().int().positive().optional(),
  featuredImageUrl: z.string().url().max(2_000).optional(),
  featuredImageAlt: z.string().max(240).optional(),
  seoMeta: z
    .object({
      metaTitle: z.string().max(160).optional(),
      metaDescription: z.string().max(320).optional(),
    })
    .optional(),
  existingPostId: z.number().int().positive().optional(),
});

interface WordPressCreds {
  username: string;
  appPassword: string;
}

async function uploadFeaturedImageToWordPress(
  baseUrl: string,
  authHeader: string,
  imageUrl: string,
  altText?: string,
): Promise<number | null> {
  try {
    const safeImgUrl = assertSafePublicUrl(imageUrl);
    const imgRes = await fetch(safeImgUrl.toString(), {
      signal: AbortSignal.timeout(10_000),
    });
    if (!imgRes.ok) return null;

    const contentType = imgRes.headers.get("content-type") || "image/jpeg";
    if (!contentType.startsWith("image/")) return null;

    const bytes = await imgRes.arrayBuffer();
    if (bytes.byteLength === 0 || bytes.byteLength > 8 * 1024 * 1024) {
      return null;
    }

    const ext = contentType.includes("png")
      ? "png"
      : contentType.includes("webp")
        ? "webp"
        : "jpg";
    const filename = `studio-featured-${Date.now()}.${ext}`;

    const uploadRes = await fetch(`${baseUrl}/wp-json/wp/v2/media`, {
      method: "POST",
      headers: {
        Authorization: authHeader,
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
      body: bytes,
      signal: AbortSignal.timeout(15_000),
    });

    if (!uploadRes.ok) return null;
    const uploaded = (await uploadRes.json()) as { id?: number };
    const mediaId = typeof uploaded.id === "number" ? uploaded.id : null;

    if (mediaId && altText?.trim()) {
      await fetch(`${baseUrl}/wp-json/wp/v2/media/${mediaId}`, {
        method: "POST",
        headers: {
          Authorization: authHeader,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ alt_text: altText.trim() }),
        signal: AbortSignal.timeout(6_000),
      }).catch(() => {});
    }

    return mediaId;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-wp-publish",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many publish requests. Please retry shortly.",
      429,
      { retryable: true, retryAfterSec: edgeLimit.retryAfterSec ?? 60 },
    );
  }

  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse(
      auth.status === 401 ? "UNAUTHORIZED" : "UPSTREAM_UNAVAILABLE",
      auth.reason,
      auth.status,
      { retryable: auth.status === 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return studioErrorResponse("INVALID_INPUT", "Invalid JSON payload.", 400);
  }

  const parsed = publishWordPressSchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse(
      "INVALID_INPUT",
      "Title, contentHtml, and a valid siteId are required to publish to WordPress.",
      400,
    );
  }

  const input = parsed.data;

  const { data: integration, error: intErr } = await auth.supabase
    .from("studio_site_integrations")
    .select("id, site_url, encrypted_credentials")
    .eq("user_id", auth.userId)
    .eq("site_id", input.siteId)
    .eq("provider", "wordpress")
    .eq("status", "connected")
    .maybeSingle();

  if (intErr || !integration) {
    return studioErrorResponse(
      "NOT_FOUND",
      "WordPress is not connected for this site yet. Connect WordPress first.",
      404,
    );
  }

  let creds: WordPressCreds;
  try {
    creds = await decryptIntegrationJson<WordPressCreds>(
      integration.encrypted_credentials,
    );
  } catch {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      "Stored WordPress credentials could not be decrypted. Please reconnect WordPress.",
      500,
    );
  }

  const baseUrl = integration.site_url.replace(/\/+$/, "");
  const authHeader = `Basic ${btoa(`${creds.username}:${creds.appPassword}`)}`;

  let featuredMediaId: number | null = input.featuredMediaId ?? null;
  if (!featuredMediaId && input.featuredImageUrl) {
    featuredMediaId = await uploadFeaturedImageToWordPress(
      baseUrl,
      authHeader,
      input.featuredImageUrl,
      input.featuredImageAlt || input.title,
    );
  }

  const wpPayload: Record<string, unknown> = {
    title: input.title,
    content: input.contentHtml,
    status: input.status,
  };
  if (input.excerpt?.trim()) wpPayload.excerpt = input.excerpt.trim();
  if (input.slug?.trim()) wpPayload.slug = input.slug.trim();
  if (input.categories?.length) wpPayload.categories = input.categories;
  if (featuredMediaId) wpPayload.featured_media = featuredMediaId;
  if (input.seoMeta?.metaTitle?.trim() || input.seoMeta?.metaDescription?.trim()) {
    const metaTitle = input.seoMeta.metaTitle?.trim();
    const metaDesc = input.seoMeta.metaDescription?.trim();
    wpPayload.meta = {
      ...(metaTitle
        ? {
            _yoast_wpseo_title: metaTitle,
            rank_math_title: metaTitle,
            _aioseo_title: metaTitle,
          }
        : {}),
      ...(metaDesc
        ? {
            _yoast_wpseo_metadesc: metaDesc,
            rank_math_description: metaDesc,
            _aioseo_description: metaDesc,
          }
        : {}),
    };
  }

  const endpoint = input.existingPostId
    ? `${baseUrl}/wp-json/wp/v2/posts/${input.existingPostId}`
    : `${baseUrl}/wp-json/wp/v2/posts`;

  try {
    const publishRes = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(wpPayload),
      signal: AbortSignal.timeout(18_000),
    });

    if (publishRes.status === 401 || publishRes.status === 403) {
      return studioErrorResponse(
        "INVALID_INPUT",
        "WordPress authorization failed. Your Application Password may have been revoked—please reconnect WordPress.",
        401,
      );
    }

    if (!publishRes.ok) {
      const errText = await publishRes.text().catch(() => "");
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        `WordPress publish failed (HTTP ${publishRes.status}): ${errText.slice(0, 180)}`,
        502,
        { retryable: true },
      );
    }

    const postData = (await publishRes.json()) as {
      id?: number;
      link?: string;
      status?: string;
    };

    const postId = postData.id ?? null;
    const postUrl = postData.link ?? "";
    const editUrl = postId ? `${baseUrl}/wp-admin/post.php?post=${postId}&action=edit` : "";

    await auth.supabase
      .from("studio_site_integrations")
      .update({ last_synced_at: new Date().toISOString() })
      .eq("id", integration.id)
      .eq("user_id", auth.userId);

    return NextResponse.json(
      {
        ok: true,
        postId,
        postUrl,
        editUrl,
        status: postData.status || input.status,
        featuredMediaId,
      },
      { status: 200, headers: STUDIO_SECURITY_HEADERS },
    );
  } catch {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      "Timed out while publishing to WordPress. Your draft is safe—please retry.",
      504,
      { retryable: true },
    );
  }
}
