import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import {
  enforceEdgeRateLimit,
  getStudioCacheKv,
} from "@/lib/studio/cloudflare-bindings.server";
import { getAuthenticatedStudioSupabase, getOwnedStudioSite } from "@/lib/studio/supabase-auth.server";

function userKeywordsVerKey(userId: string): string {
  const hash = createHash("sha256").update(userId).digest("hex").slice(0, 24);
  return `studio:cloud-kw-ver:v1:${hash}`;
}

async function bumpUserKeywordsVersion(userId: string): Promise<void> {
  const kv = await getStudioCacheKv().catch(() => null);
  if (!kv) return;
  await kv.put(userKeywordsVerKey(userId), String(Date.now()), { expirationTtl: 600 }).catch(() => {});
}

export const dynamic = "force-dynamic";
export const maxDuration = 20;

const bulkInsertKeywordsSchema = z.object({
  siteId: z.string().uuid(),
  keywords: z
    .array(
      z.object({
        keyword: z.string().min(2).max(180),
        clusterName: z.string().max(120).default(""),
        intent: z.string().max(40).default("informational"),
        funnelStage: z.string().max(20).default("TOFU"),
        kdEstimate: z.number().int().min(0).max(100).optional(),
        suggestedTitle: z.string().max(200).default(""),
        suggestedSlug: z.string().max(120).default(""),
        articleAngle: z.string().max(320).default(""),
        status: z.string().max(32).default("to-write"),
        cannibalizationStatus: z.string().max(32).default("clear"),
        overlapUrl: z.string().max(600).nullable().optional(),
      }),
    )
    .min(1)
    .max(100),
});

const patchKeywordSchema = z.object({
  id: z.string().uuid().optional(),
  siteId: z.string().uuid().optional(),
  keyword: z.string().trim().min(2).max(180).optional(),
  status: z.enum(["to-write", "backlog", "planned", "drafting", "written", "published"]),
}).refine((value) => Boolean(value.id || value.siteId && value.keyword), "Select a saved keyword.");

/**
 * High-Scale Server-Side Paginated Keywords Endpoint (50/page default, up to 100/page).
 * Handles 10,000+ keywords per user via indexed Postgres queries + strict owner RLS.
 */
export async function GET(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-cloud-keywords-get",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many keyword requests. Please retry shortly.",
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

  const url = new URL(request.url);
  const siteId = url.searchParams.get("siteId")?.trim() || "";
  if (siteId && !await getOwnedStudioSite(auth, siteId)) {
    return studioErrorResponse("FORBIDDEN", "This website is unavailable.", 403);
  }
  const page = Math.max(1, Number.parseInt(url.searchParams.get("page") || "1", 10) || 1);
  const pageSize = Math.min(
    100,
    Math.max(1, Number.parseInt(url.searchParams.get("pageSize") || "50", 10) || 50),
  );
  const status = url.searchParams.get("status")?.trim() || "";
  const cluster = url.searchParams.get("cluster")?.trim() || "";
  const q = url.searchParams.get("q")?.trim() || "";

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  // Read-through Cloudflare KV cache for unfiltered paginated reads (5 min TTL, version-bumped on every write)
  const kv = !q ? await getStudioCacheKv().catch(() => null) : null;
  let kwPageKvKey = "";
  if (kv) {
    const ver = String((await kv.get(userKeywordsVerKey(auth.userId), "text").catch(() => null)) || "0");
    const userHash = createHash("sha256").update(auth.userId).digest("hex").slice(0, 20);
    kwPageKvKey = `studio:cloud-kw:v1:${userHash}:${ver}:${siteId || "all"}:${status || "all"}:${cluster || "all"}:${page}:${pageSize}`;
    const cached = (await kv.get(kwPageKvKey, "json").catch(() => null)) as Record<string, unknown> | null;
    if (cached && cached.ok === true && Array.isArray(cached.items)) {
      return NextResponse.json(cached, { headers: STUDIO_SECURITY_HEADERS });
    }
  }

  let query = auth.supabase
    .from("studio_keywords")
    .select(
      "id, site_id, keyword, cluster_name, intent, funnel_stage, kd_estimate, suggested_title, suggested_slug, article_angle, status, cannibalization_status, overlap_url, created_at",
      { count: "exact" },
    )
    .eq("user_id", auth.userId)
    .order("created_at", { ascending: false })
    .range(from, to);

  if (siteId) query = query.eq("site_id", siteId);
  if (status && status !== "all") query = query.eq("status", status);
  if (cluster && cluster !== "all") query = query.eq("cluster_name", cluster);
  if (q) {
    const safeQ = q.replace(/[%_,]/g, " ").trim();
    if (safeQ) {
      query = query.or(
        `keyword.ilike.%${safeQ}%,suggested_title.ilike.%${safeQ}%`,
      );
    }
  }

  const { data, count, error } = await query;
  if (error) {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      "Could not load paginated keywords from cloud storage.",
      502,
      { retryable: true },
    );
  }

  const totalItems = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const payload = {
    ok: true,
    items: data ?? [],
    page,
    pageSize,
    totalItems,
    totalPages,
  };
  if (kv && kwPageKvKey) {
    void kv.put(kwPageKvKey, JSON.stringify(payload), { expirationTtl: 300 }).catch(() => {});
  }

  return NextResponse.json(payload, { headers: STUDIO_SECURITY_HEADERS });
}

export async function POST(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-cloud-keywords-post",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many keyword saves. Please retry shortly.",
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
    const body = bulkInsertKeywordsSchema.parse(await request.json());
    if (body.siteId && !await getOwnedStudioSite(auth, body.siteId)) {
      return studioErrorResponse("FORBIDDEN", "This website is unavailable.", 403);
    }

    const rows = body.keywords.map((k) => ({
      site_id: body.siteId,
      user_id: auth.userId,
      keyword: k.keyword.trim(),
      cluster_name: k.clusterName.trim(),
      intent: k.intent,
      funnel_stage: k.funnelStage,
      kd_estimate: k.kdEstimate ?? null,
      suggested_title: k.suggestedTitle.trim(),
      suggested_slug: k.suggestedSlug.trim(),
      article_angle: k.articleAngle.trim(),
      status: k.status,
      cannibalization_status: k.cannibalizationStatus,
      overlap_url: k.overlapUrl || null,
    }));

    const { data, error } = await auth.supabase
      .from("studio_keywords")
      .insert(rows)
      .select("id, keyword");

    if (error && error.code !== "23505") {
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        "Could not save keywords to cloud storage.",
        502,
        { retryable: true },
      );
    }

    await bumpUserKeywordsVersion(auth.userId);

    return NextResponse.json(
      {
        ok: true,
        insertedCount: data?.length ?? 0,
      },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  } catch (err) {
    return studioErrorResponse(
      "INVALID_INPUT",
      err instanceof Error ? err.message : "Invalid keyword batch.",
      400,
      { retryable: false },
    );
  }
}

export async function PATCH(request: Request) {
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
    const body = patchKeywordSchema.parse(await request.json());
    const query = auth.supabase.from("studio_keywords").update({ status: body.status })
      .eq("user_id", auth.userId);
    if (body.id) query.eq("id", body.id);
    else query.eq("site_id", body.siteId).eq("keyword", body.keyword);
    const { data, error } = await query.select("id").maybeSingle();

    if (error) {
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        "Could not update keyword status.",
        502,
        { retryable: true },
      );
    }

    if (!data) return studioErrorResponse("FORBIDDEN", "This keyword is unavailable.", 403);
    await bumpUserKeywordsVersion(auth.userId);
    return NextResponse.json(
      { ok: true, id: data.id, status: body.status },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  } catch (err) {
    return studioErrorResponse(
      "INVALID_INPUT",
      err instanceof Error ? err.message : "Invalid status update.",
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
  const siteId = url.searchParams.get("siteId")?.trim() || "";
  const keyword = url.searchParams.get("keyword")?.trim() || "";
  const uuid = z.string().uuid();
  if (!uuid.safeParse(id).success && !(uuid.safeParse(siteId).success && keyword.length > 1 && keyword.length <= 180)) {
    return studioErrorResponse("INVALID_INPUT", "Select a saved keyword.", 400);
  }

  const query = auth.supabase.from("studio_keywords").delete().eq("user_id", auth.userId);
  if (id) query.eq("id", id);
  else query.eq("site_id", siteId).eq("keyword", keyword);
  const { data, error } = await query.select("id").maybeSingle();

  if (error) {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      "Could not delete keyword.",
      502,
      { retryable: true },
    );
  }

  if (!data) return studioErrorResponse("FORBIDDEN", "This keyword is unavailable.", 403);
  await bumpUserKeywordsVersion(auth.userId);
  return NextResponse.json(
    { ok: true, deletedId: data.id },
    { headers: STUDIO_SECURITY_HEADERS },
  );
}
