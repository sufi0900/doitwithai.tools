import { NextResponse } from "next/server";
import { z } from "zod";
import { getStudioQuotaSnapshotForUser } from "@/lib/billing/studio-entitlements.server";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import {
  normalizeAndDedupeRawKeywords,
  normalizeKeywordKey,
  scoreAndClusterKeywordsWithBrandDna,
} from "@/lib/studio/keyword-intelligence.server";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import {
  getAuthenticatedStudioSupabase,
  getOwnedStudioSite,
} from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";
export const maxDuration = 45;

const rawRowSchema = z.object({
  keyword: z.string().min(2).max(180),
  searchVolume: z.number().int().min(0).max(50_000_000).nullable().optional(),
  kdEstimate: z.number().min(0).max(100).nullable().optional(),
  intent: z.string().max(40).nullable().optional(),
  url: z.string().max(600).nullable().optional(),
  clicks: z.number().int().min(0).nullable().optional(),
  impressions: z.number().int().min(0).nullable().optional(),
  ctr: z.number().min(0).max(1).nullable().optional(),
  position: z.number().min(0).max(1000).nullable().optional(),
});

const importCsvSchema = z.object({
  siteId: z.string().uuid(),
  rows: z.array(rawRowSchema).min(1).max(10_000),
  brandFitCutoff: z.number().int().min(40).max(90).default(65),
  saveImmediately: z.boolean().default(false),
});

const PLAN_CSV_ROW_LIMITS: Record<string, number> = {
  free: 50,
  starter: 500,
  pro: 2500,
  agency: 10000,
  unlimited: 10000,
};

export async function POST(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-keywords-import-csv",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many CSV import requests. Retry shortly.",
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

  const parsed = importCsvSchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse(
      "INVALID_INPUT",
      "Provide a valid siteId and at least 1 keyword row.",
      400,
    );
  }

  const { siteId, rows, brandFitCutoff, saveImmediately } = parsed.data;

  const owned = await getOwnedStudioSite(auth, siteId);
  if (!owned) {
    return studioErrorResponse("FORBIDDEN", "Studio website not found.", 403);
  }

  const quota = await getStudioQuotaSnapshotForUser(auth.userId);
  const maxRows = PLAN_CSV_ROW_LIMITS[quota.planTier] ?? 50;
  const truncated = rows.length > maxRows;
  const allowedRows = rows.slice(0, maxRows);

  // Fetch site Brand DNA, sitemap URLs, and already-saved keywords in parallel
  const [siteRes, existingKwRes] = await Promise.all([
    auth.supabase
      .from("studio_sites")
      .select("name, url, niche, audience, core_offer_summary, primary_goal, content_pillars, studio_sitemap_urls(url,title)")
      .eq("id", siteId)
      .eq("user_id", auth.userId)
      .single(),
    auth.supabase
      .from("studio_keywords")
      .select("keyword")
      .eq("site_id", siteId)
      .eq("user_id", auth.userId)
      .limit(2000),
  ]);

  if (siteRes.error || !siteRes.data) {
    return studioErrorResponse("NOT_FOUND", "Could not load site Brand DNA.", 404);
  }

  const existingKeySet = new Set(
    (existingKwRes.data ?? []).map((r) => normalizeKeywordKey(r.keyword || "")),
  );

  // Stage 1: Hygiene & Deduplication
  const deduped = normalizeAndDedupeRawKeywords(
    allowedRows.map((r) => ({
      ...r,
      kdEstimate: typeof r.kdEstimate === "number" ? Math.round(r.kdEstimate) : null,
    })),
  );

  // Stage 2: Exclude already-saved keywords
  const netNewCandidates = deduped.filter((c) => !existingKeySet.has(c.normalizedKey));
  const duplicatesSkipped = allowedRows.length - netNewCandidates.length;

  const sitemapUrls = Array.isArray(siteRes.data.studio_sitemap_urls)
    ? (siteRes.data.studio_sitemap_urls as Array<{ url: string; title?: string }>)
    : [];

  // Stages 3 & 4: Brand-DNA Relevance Scoring + Variant Merging & Clustering
  const { acceptedNewIdeas, routedToExistingPages, filteredOut } =
    await scoreAndClusterKeywordsWithBrandDna({
      candidates: netNewCandidates,
      brand: {
        siteName: siteRes.data.name || "",
        siteUrl: siteRes.data.url || "",
        niche: siteRes.data.niche || "",
        audience: siteRes.data.audience || "",
        coreOfferSummary: siteRes.data.core_offer_summary || "",
        primaryGoal: siteRes.data.primary_goal || "",
        contentPillars: Array.isArray(siteRes.data.content_pillars)
          ? (siteRes.data.content_pillars as string[])
          : [],
      },
      sitemapUrls,
      brandFitCutoff,
      source: "csv_import",
    });

  let savedCount = 0;
  if (saveImmediately && acceptedNewIdeas.length > 0) {
    const insertRows = acceptedNewIdeas.slice(0, 150).map((idea) => ({
      user_id: auth.userId,
      site_id: siteId,
      keyword: idea.keyword,
      cluster_name: idea.clusterName,
      intent: idea.intent,
      funnel_stage: idea.funnelStage,
      kd_estimate: idea.kdEstimate,
      suggested_title: idea.suggestedTitle,
      suggested_slug: idea.suggestedSlug,
      article_angle: idea.reason,
      status: "to-write",
      cannibalization_status: "clear",
      overlap_url: null,
      source: "csv_import",
      action_type: "new_opportunity",
      secondary_keywords: idea.secondaryKeywords,
      brand_fit_score: idea.brandFitScore,
      search_volume: idea.searchVolume,
    }));

    const { error: saveErr } = await auth.supabase
      .from("studio_keywords")
      .insert(insertRows);

    if (!saveErr) {
      savedCount = insertRows.length;
    }
  }

  return NextResponse.json(
    {
      ok: true,
      summary: {
        uploadedRows: rows.length,
        processedRows: allowedRows.length,
        maxRowsForPlan: maxRows,
        truncatedByPlanLimit: truncated,
        duplicatesSkipped,
        acceptedNewIdeasCount: acceptedNewIdeas.length,
        routedToExistingPagesCount: routedToExistingPages.length,
        filteredOutCount: filteredOut.length,
        savedCount,
      },
      acceptedNewIdeas,
      routedToExistingPages,
      filteredOut,
    },
    { headers: STUDIO_SECURITY_HEADERS },
  );
}
