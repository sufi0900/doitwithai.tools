import { NextResponse } from "next/server";
import { loadPublicTrackerProfileByHandle } from "@/lib/social-tracker/data.server";

export const dynamic = "force-dynamic";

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

  return NextResponse.json(
    {
      ok: true,
      schemaVersion: "doitwithai-authority-ledger-v1",
      generatedAt: new Date().toISOString(),
      ledgerIntegrityValid: data.summary.ledgerIntegrityValid,
      profile: {
        handle: data.profile.handle,
        displayName: data.profile.displayName,
        websiteUrl: data.profile.websiteUrl,
        seasonYear: data.profile.seasonYear,
        waybackBaselineUrl: data.profile.waybackBaselineUrl,
        waybackLatestUrl: data.profile.waybackLatestUrl,
      },
      summary: data.summary,
      accounts: data.accounts.map((a) => ({
        platformId: a.platformId,
        accountHandle: a.accountHandle,
        profileUrl: a.profileUrl,
        verificationTier: a.verificationTier,
        ownershipVerified: a.ownershipVerified,
        baselineDate: a.baselineDate,
        baselineMetrics: a.baselineMetrics,
        currentMetrics: a.currentMetrics,
        authorityScore: a.authorityScore,
        momentumScore: a.momentumScore,
        lastSyncedAt: a.lastSyncedAt,
      })),
      socialLedger: data.snapshots,
      gscLedger: data.profile.showGscPublicly ? data.gscSnapshots : [],
    },
    {
      headers: {
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300",
      },
    },
  );
}
