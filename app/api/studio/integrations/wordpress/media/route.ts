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

const uploadMediaSchema = z.object({
  siteId: z.string().uuid(),
  filename: z
    .string()
    .min(3)
    .max(120)
    .regex(/^[a-zA-Z0-9._-]+$/),
  altText: z.string().max(240).optional(),
  dataUrl: z.string().max(8_500_000).optional(),
  imageUrl: z.string().url().max(2_000).optional(),
});

interface WordPressCreds {
  username: string;
  appPassword: string;
}

function decodeBase64DataUrl(
  dataUrl: string,
): { bytes: Uint8Array; contentType: string } | null {
  const match = dataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=\s]+)$/i);
  if (!match) return null;
  const rawType = match[1]!.toLowerCase();
  const contentType = rawType === "image/jpg" ? "image/jpeg" : rawType;
  const cleaned = match[2]!.replace(/\s+/g, "");
  try {
    const binary = atob(cleaned);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return { bytes, contentType };
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-wp-media",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many WordPress media uploads. Please retry shortly.",
      429,
      { retryable: true, retryAfterSec: edgeLimit.retryAfterSec ?? 30 },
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

  const parsed = uploadMediaSchema.safeParse(body);
  if (!parsed.success || (!parsed.data.dataUrl && !parsed.data.imageUrl)) {
    return studioErrorResponse(
      "INVALID_INPUT",
      "A valid siteId, filename, and dataUrl or imageUrl are required.",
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
      "WordPress is not connected for this site.",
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

  let payloadBytes: ArrayBuffer | Uint8Array;
  let contentType = "image/png";

  if (input.dataUrl) {
    const decoded = decodeBase64DataUrl(input.dataUrl);
    if (!decoded || decoded.bytes.byteLength === 0 || decoded.bytes.byteLength > 6 * 1024 * 1024) {
      return studioErrorResponse(
        "INVALID_INPUT",
        "Image must be a valid PNG, JPEG, or WebP under 6 MB.",
        400,
      );
    }
    payloadBytes = decoded.bytes;
    contentType = decoded.contentType;
  } else {
    try {
      const safeImgUrl = assertSafePublicUrl(input.imageUrl!);
      const imgRes = await fetch(safeImgUrl.toString(), {
        signal: AbortSignal.timeout(10_000),
      });
      if (!imgRes.ok) {
        return studioErrorResponse("UPSTREAM_UNAVAILABLE", "Could not fetch source image.", 502);
      }
      const headerType = imgRes.headers.get("content-type") || "image/png";
      if (!headerType.startsWith("image/")) {
        return studioErrorResponse("INVALID_INPUT", "Source URL did not return an image.", 400);
      }
      const buf = await imgRes.arrayBuffer();
      if (buf.byteLength === 0 || buf.byteLength > 6 * 1024 * 1024) {
        return studioErrorResponse("INVALID_INPUT", "Source image exceeds 6 MB limit.", 400);
      }
      payloadBytes = buf;
      contentType = headerType.split(";")[0]!.trim();
    } catch {
      return studioErrorResponse("UPSTREAM_UNAVAILABLE", "Failed to download source image.", 502);
    }
  }

  const baseUrl = integration.site_url.replace(/\/+$/, "");
  const authHeader = `Basic ${btoa(`${creds.username}:${creds.appPassword}`)}`;

  try {
    const uploadRes = await fetch(`${baseUrl}/wp-json/wp/v2/media`, {
      method: "POST",
      headers: {
        Authorization: authHeader,
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${input.filename}"`,
      },
      body: payloadBytes as BodyInit,
      signal: AbortSignal.timeout(18_000),
    });

    if (uploadRes.status === 401 || uploadRes.status === 403) {
      return studioErrorResponse(
        "INVALID_INPUT",
        "WordPress media upload unauthorized. Check user role permissions or reconnect.",
        401,
      );
    }

    if (!uploadRes.ok) {
      const errText = await uploadRes.text().catch(() => "");
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        `WordPress media upload failed (HTTP ${uploadRes.status}): ${errText.slice(0, 140)}`,
        502,
      );
    }

    const uploaded = (await uploadRes.json()) as {
      id?: number;
      source_url?: string;
    };
    const mediaId = typeof uploaded.id === "number" ? uploaded.id : null;
    const sourceUrl = typeof uploaded.source_url === "string" ? uploaded.source_url : "";

    if (!mediaId || !sourceUrl) {
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        "WordPress media endpoint returned an incomplete response.",
        502,
      );
    }

    if (input.altText?.trim()) {
      await fetch(`${baseUrl}/wp-json/wp/v2/media/${mediaId}`, {
        method: "POST",
        headers: {
          Authorization: authHeader,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ alt_text: input.altText.trim() }),
        signal: AbortSignal.timeout(6_000),
      }).catch(() => {});
    }

    return NextResponse.json(
      {
        ok: true,
        mediaId,
        sourceUrl,
      },
      { status: 200, headers: STUDIO_SECURITY_HEADERS },
    );
  } catch {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      "Timed out uploading visual to WordPress Media Library.",
      504,
      { retryable: true },
    );
  }
}
