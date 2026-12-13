import { NextResponse } from "next/server";
import { z } from "zod";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import { getAuthenticatedStudioSupabase, getOwnedStudioSite } from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";
export const maxDuration = 15;

const saveAuditSchema = z.object({
  siteId: z.string().uuid().optional(),
  pageUrl: z.string().min(4).max(800),
  targetKeyword: z.string().max(160).default(""),
  contentHash: z.string().max(64).default(""),
  overallScore: z.number().int().min(0).max(100),
  coveragePct: z.number().int().min(0).max(100).default(100),
  deterministicReport: z.record(z.string(), z.unknown()),
  aiPatch: z.record(z.string(), z.unknown()).nullable().optional(),
});

/**
 * Paginated Cloud On-Page Audit History (50/page) backed by `public.studio_page_audits` (RLS).
 */
export async function GET(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-cloud-audits-get",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many audit history requests. Retry shortly.",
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
  const page = Math.max(1, Number.parseInt(url.searchParams.get("page") || "1", 10) || 1);
  const pageSize = Math.min(
    100,
    Math.max(1, Number.parseInt(url.searchParams.get("pageSize") || "50", 10) || 50),
  );
  const siteId = url.searchParams.get("siteId")?.trim() || "";
  if (siteId && !await getOwnedStudioSite(auth, siteId)) {
    return studioErrorResponse("FORBIDDEN", "This website is unavailable.", 403);
  }
  const pageUrl = url.searchParams.get("pageUrl")?.trim() || "";

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = auth.supabase
    .from("studio_page_audits")
    .select(
      "id, site_id, page_url, target_keyword, content_hash, overall_score, coverage_pct, deterministic_report, ai_patch, audited_at",
      { count: "exact" },
    )
    .eq("user_id", auth.userId)
    .order("audited_at", { ascending: false })
    .range(from, to);

  if (siteId) query = query.eq("site_id", siteId);
  if (pageUrl) query = query.eq("page_url", pageUrl);

  const { data, count, error } = await query;
  if (error) {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      "Could not load On-Page audit history.",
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
    const body = saveAuditSchema.parse(await request.json());
    if (body.siteId && !await getOwnedStudioSite(auth, body.siteId)) {
      return studioErrorResponse("FORBIDDEN", "This website is unavailable.", 403);
    }
    const { data, error } = await auth.supabase
      .from("studio_page_audits")
      .insert({
        user_id: auth.userId,
        site_id: body.siteId || null,
        page_url: body.pageUrl,
        target_keyword: body.targetKeyword,
        content_hash: body.contentHash,
        overall_score: body.overallScore,
        coverage_pct: body.coveragePct,
        deterministic_report: body.deterministicReport,
        ai_patch: body.aiPatch ?? null,
      })
      .select("id, page_url, overall_score, audited_at")
      .single();

    if (error || !data) {
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        "Could not save audit snapshot.",
        502,
        { retryable: true },
      );
    }

    return NextResponse.json(
      { ok: true, audit: data },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  } catch (err) {
    return studioErrorResponse(
      "INVALID_INPUT",
      err instanceof Error ? err.message : "Invalid audit snapshot payload.",
      400,
      { retryable: false },
    );
  }
}
