import { NextResponse } from "next/server";
import { z } from "zod";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import {
  enforceEdgeRateLimit,
  getStudioCloudflareEnv,
} from "@/lib/studio/cloudflare-bindings.server";
import { getAuthenticatedStudioSupabase, getOwnedBuilderSite } from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";
export const maxDuration = 20;

const publishPostSchema = z.object({
  siteId: z.string().min(1).max(120),
  slug: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/i),
  title: z.string().min(3).max(200),
  metaTitle: z.string().max(120).default(""),
  metaDescription: z.string().max(260).default(""),
  excerpt: z.string().max(400).default(""),
  category: z.string().max(80).default("Guides"),
  featuredImageUrl: z.string().max(2000).nullable().optional(),
  featuredBannerConfig: z.record(z.string(), z.unknown()).nullable().optional(),
  markdownBody: z.string().min(20).max(250_000),
  infographicsJson: z.array(z.unknown()).max(12).default([]),
  faqJson: z
    .array(
      z.object({
        question: z.string().max(240),
        answer: z.string().max(1000),
      }),
    )
    .max(12)
    .default([]),
  schemaJsonLd: z.string().max(30_000).nullable().optional(),
  status: z.enum(["draft", "published"]).default("published"),
});

function estimateReadingMinutes(markdown: string): number {
  const words = (markdown || "").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

/**
 * Direct Content Writer -> AI Website Builder Blog Publishing API (`builder_site_posts`).
 * - GET: Paginated 50/page listing for `/blog` or single-post lookup by `slug` for `/blog/[slug]`
 * - POST: 1-click "Publish to My Website" upsert from `/studio/writer` + instant KV cache invalidation
 * - DELETE: Owner-scoped post removal
 */
export async function GET(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse(
      auth.status === 401 ? "UNAUTHORIZED" : "UPSTREAM_UNAVAILABLE",
      auth.reason,
      auth.status,
      { retryable: auth.status === 503 },
    );
  }

  const url = new URL(request.url);
  const siteId = url.searchParams.get("siteId")?.trim() || "";
  const slug = url.searchParams.get("slug")?.trim().toLowerCase() || "";
  const page = Math.max(1, Number.parseInt(url.searchParams.get("page") || "1", 10) || 1);
  const pageSize = Math.min(
    100,
    Math.max(1, Number.parseInt(url.searchParams.get("pageSize") || "50", 10) || 50),
  );

  if (!siteId) {
    return studioErrorResponse(
      "INVALID_INPUT",
      "A siteId query parameter is required.",
      400,
      { retryable: false },
    );
  }

  if (!await getOwnedBuilderSite(auth, siteId)) {
    return studioErrorResponse("FORBIDDEN", "This website is unavailable.", 403);
  }

  if (slug) {
    const { data, error } = await auth.supabase
      .from("builder_site_posts")
      .select("*")
      .eq("user_id", auth.userId)
      .eq("site_id", siteId)
      .eq("slug", slug)
      .maybeSingle();

    if (error) {
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        "Could not load blog article.",
        502,
        { retryable: true },
      );
    }

    return NextResponse.json(
      { ok: true, post: data ?? null },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, count, error } = await auth.supabase
    .from("builder_site_posts")
    .select(
      "id, site_id, slug, title, meta_title, meta_description, excerpt, category, featured_image_url, reading_time_min, status, published_at, updated_at",
      { count: "exact" },
    )
    .eq("user_id", auth.userId)
    .eq("site_id", siteId)
    .order("updated_at", { ascending: false })
    .range(from, to);

  if (error) {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      "Could not load blog posts.",
      502,
      { retryable: true },
    );
  }

  const totalItems = count ?? 0;
  return NextResponse.json(
    {
      ok: true,
      items: data ?? [],
      page,
      pageSize,
      totalItems,
      totalPages: Math.max(1, Math.ceil(totalItems / pageSize)),
    },
    { headers: STUDIO_SECURITY_HEADERS },
  );
}

export async function POST(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "builder-posts-publish",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many blog publish actions right now. Please retry shortly.",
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

  try {
    const body = publishPostSchema.parse(await request.json());
    if (!await getOwnedBuilderSite(auth, body.siteId)) {
      return studioErrorResponse("FORBIDDEN", "This website is unavailable.", 403);
    }
    const cleanSlug = body.slug.toLowerCase().trim();
    const readingTimeMin = estimateReadingMinutes(body.markdownBody);

    const { data, error } = await auth.supabase
      .from("builder_site_posts")
      .upsert(
        {
          user_id: auth.userId,
          site_id: body.siteId.trim(),
          slug: cleanSlug,
          title: body.title.trim(),
          meta_title: body.metaTitle.trim() || body.title.trim().slice(0, 65),
          meta_description:
            body.metaDescription.trim() || body.excerpt.trim().slice(0, 160),
          excerpt:
            body.excerpt.trim() ||
            body.markdownBody.replace(/[#*_>`-]/g, "").slice(0, 180).trim(),
          category: body.category.trim(),
          featured_image_url: body.featuredImageUrl ?? null,
          featured_banner_config: body.featuredBannerConfig ?? null,
          markdown_body: body.markdownBody,
          infographics_json: body.infographicsJson,
          faq_json: body.faqJson,
          schema_json_ld: body.schemaJsonLd ?? null,
          reading_time_min: readingTimeMin,
          status: body.status,
          published_at:
            body.status === "published" ? new Date().toISOString() : null,
        },
        { onConflict: "site_id,slug" },
      )
      .select("id, site_id, slug, title, status, reading_time_min, published_at")
      .single();

    if (error || !data) {
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        "Could not publish article to your website right now.",
        502,
        { retryable: true },
      );
    }

    // Invalidate edge KV cache for the site's blog index & slug immediately
    try {
      const env = await getStudioCloudflareEnv();
      await env?.STUDIO_CACHE_KV?.delete(`builder:posts:${body.siteId}`);
      await env?.STUDIO_CACHE_KV?.delete(
        `builder:post:${body.siteId}:${cleanSlug}`,
      );
    } catch {
      // Non-fatal cache invalidation
    }

    return NextResponse.json(
      {
        ok: true,
        post: data,
        blogPath: `/blog/${cleanSlug}`,
      },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  } catch (err) {
    return studioErrorResponse(
      "INVALID_INPUT",
      err instanceof Error ? err.message : "Invalid blog post payload.",
      400,
      { retryable: false },
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse(
      auth.status === 401 ? "UNAUTHORIZED" : "UPSTREAM_UNAVAILABLE",
      auth.reason,
      auth.status,
      { retryable: auth.status === 503 },
    );
  }

  const url = new URL(request.url);
  const id = url.searchParams.get("id")?.trim() || "";
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return studioErrorResponse(
      "INVALID_INPUT",
      "A valid post id is required.",
      400,
      { retryable: false },
    );
  }

  const { data, error } = await auth.supabase
    .from("builder_site_posts")
    .delete().eq("id", id).eq("user_id", auth.userId).select("id").maybeSingle();

  if (error) {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      "Could not delete blog post.",
      502,
      { retryable: true },
    );
  }

  if (!data) return studioErrorResponse("FORBIDDEN", "This post is unavailable.", 403);
  return NextResponse.json(
    { ok: true, deletedId: id },
    { headers: STUDIO_SECURITY_HEADERS },
  );
}
