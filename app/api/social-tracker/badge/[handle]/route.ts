import { NextResponse } from "next/server";
import { loadPublicTrackerProfileByHandle } from "@/lib/social-tracker/data.server";
import {
  classifyAuthorityRank,
  renderLiveSvgTrustBadge,
} from "@/lib/social-tracker/scoring";

export const dynamic = "force-dynamic";

/**
 * Channel 3: Live Uneditable Server-Generated SVG Trust Card.
 * Supports both `/api/social-tracker/badge/<handle>` and `/api/social-tracker/badge/<handle>.svg`
 * with `?theme=dark|light`.
 */
export async function GET(
  request: Request,
  context: { params: { handle: string } },
) {
  const rawParam = (context.params?.handle || "").trim();
  const cleanHandle = rawParam.replace(/\.svg$/i, "");
  const { searchParams } = new URL(request.url);
  const theme = searchParams.get("theme") === "light" ? "light" : "dark";

  const data = await loadPublicTrackerProfileByHandle(cleanHandle);
  if (!data) {
    return new NextResponse("Not found", { status: 404 });
  }

  const rank = classifyAuthorityRank(data.summary.unifiedAuthorityScore);
  const headHash =
    data.snapshots[0]?.rowSha256 ||
    data.gscSnapshots[0]?.rowSha256 ||
    "GENESIS";

  const svg = renderLiveSvgTrustBadge({
    displayName: data.profile.displayName,
    handle: data.profile.handle,
    authorityScore: data.summary.unifiedAuthorityScore,
    momentumScore: data.summary.unifiedMomentumScore,
    rankLabel: rank.label,
    totalAudience: data.summary.totalAudience,
    totalDelta: data.summary.totalAudienceDelta,
    connectedPlatforms: data.summary.connectedPlatformsCount,
    verificationCoveragePct: data.summary.verificationCoveragePct,
    ledgerShortHash: headHash,
    theme,
  });

  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=120, s-maxage=300, stale-while-revalidate=900",
      "X-Content-Type-Options": "nosniff",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
