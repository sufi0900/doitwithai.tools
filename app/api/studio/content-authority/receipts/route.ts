import { NextResponse } from "next/server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { STUDIO_SECURITY_HEADERS, studioErrorResponse } from "@/lib/studio/security-guard.server";
import { getMonthlySocialAgentUsage } from "@/lib/studio/social-agents/usage.server";
import { computeBayesianPcaRollup } from "@/lib/content-authority/ca-engine";

export const dynamic = "force-dynamic";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
  }

  const url = new URL(request.url);
  const platform = (url.searchParams.get("platform") || "").trim();
  const rawSiteId = (url.searchParams.get("siteId") || "").trim();
  const siteId = UUID_RE.test(rawSiteId) ? rawSiteId : null;
  const scope = url.searchParams.get("scope") === "all" ? "all" : "site";
  const isSiteScoped = Boolean(siteId && scope === "site");

  let receiptsQuery = auth.supabase
    .from("ca_receipts")
    .select(
      "id, receipt_code, site_id, platform, content_format, title, source_url, verification_mode, verification_tier, ca_score, score_breakdown, effort_summary, tamper_status, is_public, created_at",
    )
    .eq("user_id", auth.userId)
    .order("created_at", { ascending: false })
    .limit(80);

  if (isSiteScoped && siteId) {
    receiptsQuery = receiptsQuery.eq("site_id", siteId);
  }
  if (platform && platform !== "all") {
    receiptsQuery = receiptsQuery.eq("platform", platform);
  }

  // For site-scoped PCA rollup, fetch all platform receipts for this site so platform filter doesn't skew PCA
  const siteRollupQuery = isSiteScoped && siteId
    ? auth.supabase
        .from("ca_receipts")
        .select("platform, ca_score, created_at, effort_summary, score_breakdown")
        .eq("user_id", auth.userId)
        .eq("site_id", siteId)
        .order("created_at", { ascending: false })
        .limit(500)
    : null;

  const [globalPcaRes, receiptsRes, siteRollupRes, usage] = await Promise.all([
    !isSiteScoped
      ? auth.supabase
          .from("pca_profiles")
          .select("*")
          .eq("user_id", auth.userId)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    receiptsQuery,
    siteRollupQuery || Promise.resolve({ data: null }),
    getMonthlySocialAgentUsage(auth.userId),
  ]);

  let pcaProfile: Record<string, unknown>;
  if (isSiteScoped) {
    const siteRows = (siteRollupRes.data || []) as Array<{
      platform?: string;
      ca_score?: number;
      created_at?: string;
      effort_summary?: Record<string, unknown>;
      score_breakdown?: Record<string, unknown>;
    }>;
    const rollup = computeBayesianPcaRollup(
      siteRows.map((row) => {
        const effort = row.effort_summary || {};
        const breakdown = row.score_breakdown || {};
        const mins =
          Number(effort.activeResearchMins || 0) + Number(effort.activeWritingMins || 0);
        return {
          platform: String(row.platform || "blog"),
          caScore: Number(row.ca_score || 0),
          createdAt: String(row.created_at || new Date().toISOString()),
          effortMinutes: mins > 0 ? mins : 10,
          humanWords: Number(effort.humanWords || 0),
          isDuplicate: Boolean(breakdown.isDuplicate),
        };
      }),
    );
    pcaProfile = {
      pca_score: rollup.pcaScore,
      is_provisional: rollup.isProvisional,
      verified_works_count: rollup.verifiedWorksCount,
      verified_hours_total: rollup.verifiedHoursTotal,
      verified_human_words_total: rollup.verifiedHumanWordsTotal,
      effort_streak_days: rollup.effortStreakDays,
      platform_breakdown: rollup.platformBreakdown,
      daily_effort_json: rollup.dailyEffort,
    };
  } else {
    pcaProfile = (globalPcaRes.data as Record<string, unknown> | null) || {
      pca_score: 62,
      is_provisional: true,
      verified_works_count: 0,
      verified_hours_total: 0,
      verified_human_words_total: 0,
      effort_streak_days: 0,
      platform_breakdown: {},
      daily_effort_json: {},
    };
  }

  return NextResponse.json(
    {
      ok: true,
      scope: isSiteScoped ? "site" : "all",
      siteId,
      pcaProfile,
      receipts: receiptsRes.data || [],
      usage,
    },
    { status: 200, headers: STUDIO_SECURITY_HEADERS },
  );
}
