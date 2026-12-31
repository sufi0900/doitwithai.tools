import { NextResponse } from "next/server";
import { loadPublicTrackerProfileByHandle } from "@/lib/social-tracker/data.server";

export const dynamic = "force-dynamic";

function csvCell(val: unknown): string {
  const str = String(val ?? "");
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(
  _request: Request,
  context: { params: { handle: string } },
) {
  const data = await loadPublicTrackerProfileByHandle(context.params?.handle || "");
  if (!data) {
    return NextResponse.json(
      { ok: false, error: "Public audit ledger not found." },
      { status: 404 },
    );
  }

  const lines: string[] = [
    [
      "snapshot_date",
      "platform_id",
      "verification_tier",
      "source",
      "authority_score",
      "momentum_score",
      "anomaly_flag",
      "anomaly_reason",
      "metrics_json",
      "proof_url",
      "proof_sha256",
      "row_sha256",
      "note",
    ].join(","),
  ];

  for (const row of data.snapshots) {
    lines.push(
      [
        csvCell(row.snapshotDate),
        csvCell(row.platformId),
        csvCell(row.verificationTier),
        csvCell(row.source),
        csvCell(row.authorityScore),
        csvCell(row.momentumScore),
        csvCell(row.anomalyFlag),
        csvCell(row.anomalyReason),
        csvCell(JSON.stringify(row.metrics)),
        csvCell(row.proofUrl),
        csvCell(row.proofSha256),
        csvCell(row.rowSha256),
        csvCell(row.note),
      ].join(","),
    );
  }

  if (data.profile.showGscPublicly && data.gscSnapshots.length > 0) {
    for (const g of data.gscSnapshots) {
      lines.push(
        [
          csvCell(g.snapshotDate),
          csvCell("google_search_console"),
          csvCell("api_verified"),
          csvCell("oauth_api"),
          csvCell(""),
          csvCell(""),
          csvCell("false"),
          csvCell(""),
          csvCell(
            JSON.stringify({
              window_days: g.windowDays,
              clicks: g.clicks,
              impressions: g.impressions,
              ctr: g.ctr,
              avg_position: g.avgPosition,
            }),
          ),
          csvCell(""),
          csvCell(""),
          csvCell(g.rowSha256),
          csvCell(g.isBaseline ? "GSC Day-0 Baseline" : "GSC Verified Snapshot"),
        ].join(","),
      );
    }
  }

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${data.profile.handle}-authority-ledger.csv"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300",
    },
  });
}
