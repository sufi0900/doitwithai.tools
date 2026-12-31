import { NextResponse } from "next/server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { STUDIO_SECURITY_HEADERS, studioErrorResponse } from "@/lib/studio/security-guard.server";
import { getMonthlySocialAgentUsage } from "@/lib/studio/social-agents/usage.server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
  }

  const url = new URL(request.url);
  const platform = url.searchParams.get("platform") || "";

  let receiptsQuery = auth.supabase
    .from("ca_receipts")
    .select(
      "id, receipt_code, platform, content_format, title, source_url, verification_mode, verification_tier, ca_score, score_breakdown, effort_summary, tamper_status, is_public, created_at",
    )
    .eq("user_id", auth.userId)
    .order("created_at", { ascending: false })
    .limit(60);

  if (platform && platform !== "all") {
    receiptsQuery = receiptsQuery.eq("platform", platform);
  }

  const [{ data: pcaProfile }, { data: receipts }, usage] = await Promise.all([
    auth.supabase
      .from("pca_profiles")
      .select("*")
      .eq("user_id", auth.userId)
      .maybeSingle(),
    receiptsQuery,
    getMonthlySocialAgentUsage(auth.userId),
  ]);

  return NextResponse.json(
    {
      ok: true,
      pcaProfile: pcaProfile || {
        pca_score: 62,
        is_provisional: true,
        verified_works_count: 0,
        verified_hours_total: 0,
        verified_human_words_total: 0,
        effort_streak_days: 0,
        platform_breakdown: {},
        daily_effort_json: {},
      },
      receipts: receipts || [],
      usage,
    },
    { status: 200, headers: STUDIO_SECURITY_HEADERS },
  );
}
