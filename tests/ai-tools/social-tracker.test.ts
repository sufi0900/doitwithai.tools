import assert from "node:assert/strict";
import test from "node:test";
import { STUDIO_PLAN_POLICIES } from "@/lib/billing/studio-plans";
import {
  PLATFORM_RUBRICS,
  PLATFORM_RUBRIC_MAP,
  buildDefaultTargets,
  sanitizeMetricsMap,
} from "@/lib/social-tracker/platforms";
import {
  buildCombinedTimeSeries,
  buildPlatformDailyRows,
  classifyAuthorityRank,
  computeFairGrowthIndex,
  computeGscOrganicScore,
  computeLogScaleScore,
  computePlatformScores,
  computeSnapshotChainHash,
  computeUnifiedGrowthSummary,
  detectSnapshotAnomalies,
  filterSeriesByRange,
  isOriginAllowedForEmbed,
  renderLiveSvgTrustBadge,
  signEmbedPayloadHmac,
  verifyAccountLedgerChain,
  verifyEmbedPayloadHmac,
} from "@/lib/social-tracker/scoring";
import {
  evaluateGrowthAccountAllowance,
  evaluateGrowthSyncSlot,
} from "@/lib/social-tracker/entitlements.server";
import { parseRssFeedStats } from "@/lib/social-tracker/rss";
import { SOCIAL_HUB_ARTICLES } from "@/lib/social-hub/articles";
import type { SocialTrackerAccountRow, SocialTrackerSnapshotRow } from "@/lib/social-tracker/types";

test("all 14 social platforms define valid 100%-weighted custom rubrics", () => {
  assert.equal(PLATFORM_RUBRICS.length, 14);
  for (const spec of PLATFORM_RUBRICS) {
    const totalWeight = spec.kpis.reduce((sum, k) => sum + k.weight, 0);
    assert.equal(
      totalWeight,
      100,
      `Platform ${spec.id} rubric weights must sum to 100 (got ${totalWeight})`,
    );
    const keys = new Set(spec.kpis.map((k) => k.key));
    assert.ok(
      keys.has(spec.primaryMetricKey),
      `Platform ${spec.id} missing primaryMetricKey ${spec.primaryMetricKey}`,
    );
    assert.ok(
      keys.has(spec.reachMetricKey),
      `Platform ${spec.id} missing reachMetricKey ${spec.reachMetricKey}`,
    );
    const targets = buildDefaultTargets(spec.id);
    assert.equal(Object.keys(targets).length, spec.kpis.length);
  }
});

test("dual-axis fair math rewards active 0-follower beginner and penalizes inactive 50K account", () => {
  // Log scale sanity: order of magnitude steps
  assert.equal(computeLogScaleScore(0, 1_000_000), 0);
  const s100 = computeLogScaleScore(100, 1_000_000);
  const s10k = computeLogScaleScore(10_000, 1_000_000);
  assert.ok(s100 > 25 && s100 < 40);
  assert.ok(s10k > 60 && s10k < 75);

  // Fair Growth Index avoids division by zero at 0 followers
  const beginnerFgi = computeFairGrowthIndex(120, 0);
  const stalledBigFgi = computeFairGrowthIndex(0, 50_000);
  assert.equal(beginnerFgi, 120);
  assert.equal(stalledBigFgi, 0);

  const beginner = computePlatformScores({
    platformId: "linkedin",
    baselineMetrics: { followers: 0 },
    currentMetrics: {
      followers: 120,
      impressions_28d: 18_000,
      engagement_rate: 3.5,
      profile_clicks_28d: 350,
      posts_30d: 16,
    },
    recentSnapshots30d: 4,
  });

  const inactiveEstablished = computePlatformScores({
    platformId: "linkedin",
    baselineMetrics: { followers: 50_000 },
    currentMetrics: {
      followers: 50_000,
      impressions_28d: 0,
      engagement_rate: 0,
      profile_clicks_28d: 0,
      posts_30d: 0,
    },
    recentSnapshots30d: 0,
  });

  // Beginner has lower established Authority, but dramatically higher Growth Momentum!
  assert.ok(beginner.momentumScore > 65, `Expected beginner momentum > 65, got ${beginner.momentumScore}`);
  assert.equal(inactiveEstablished.momentumScore, 0);
  assert.ok(beginner.momentumScore > inactiveEstablished.momentumScore);
});

test("GSC organic score computes inverted position delta and percentage changes cleanly", () => {
  const res = computeGscOrganicScore({
    clicks: 420,
    impressions: 18_500,
    ctr: 420 / 18_500,
    avgPosition: 14.2,
    prevClicks: 300,
    prevImpressions: 15_000,
    prevPosition: 21.7,
  });

  assert.ok(res.organicScore > 40 && res.organicScore < 95);
  assert.equal(res.clicksDeltaPct, 40);
  assert.ok(res.positionDelta !== null && res.positionDelta > 7); // 21.7 -> 14.2 = +7.5 improvement
});

test("anti-fake anomaly detector catches impossible metrics and extreme spikes", () => {
  // Valid organic growth
  const okCheck = detectSnapshotAnomalies({
    platformId: "linkedin",
    previousMetrics: { followers: 100 },
    nextMetrics: { followers: 145, engagement_rate: 3.2 },
    daysElapsed: 7,
  });
  assert.equal(okCheck.flagged, false);

  // Impossible >100% rate
  const pctCheck = detectSnapshotAnomalies({
    platformId: "linkedin",
    nextMetrics: { engagement_rate: 140 },
  });
  assert.equal(pctCheck.flagged, true);

  // Pinterest clicks exceeding views
  const pinCheck = detectSnapshotAnomalies({
    platformId: "pinterest",
    nextMetrics: { monthly_views: 500, outbound_clicks_30d: 900 },
  });
  assert.equal(pinCheck.flagged, true);

  // Extreme 24h jump (100 -> 50,000 in 1 day)
  const spikeCheck = detectSnapshotAnomalies({
    platformId: "x",
    previousMetrics: { followers: 100 },
    nextMetrics: { followers: 50_000 },
    daysElapsed: 1,
  });
  assert.equal(spikeCheck.flagged, true);
});

test("SHA-256 hash-chained snapshot ledger verifies integrity and detects tampering", async () => {
  const accountId = "acct-1";
  const m1 = { followers: 100, posts_total: 10 };
  const h1 = await computeSnapshotChainHash({
    previousHash: "GENESIS",
    accountId,
    snapshotDate: "2027-01-01",
    metrics: m1,
    verificationTier: "api_verified",
  });

  const m2 = { followers: 140, posts_total: 16 };
  const h2 = await computeSnapshotChainHash({
    previousHash: h1,
    accountId,
    snapshotDate: "2027-01-08",
    metrics: m2,
    verificationTier: "api_verified",
  });

  const validChain = [
    {
      account_id: accountId,
      snapshot_date: "2027-01-01",
      metrics_json: m1,
      verification_tier: "api_verified" as const,
      proof_sha256: "",
      previous_hash: "GENESIS",
      row_sha256: h1,
    },
    {
      account_id: accountId,
      snapshot_date: "2027-01-08",
      metrics_json: m2,
      verification_tier: "api_verified" as const,
      proof_sha256: "",
      previous_hash: h1,
      row_sha256: h2,
    },
  ];

  const ok = await verifyAccountLedgerChain(validChain);
  assert.equal(ok.valid, true);

  // Tamper with metric after hashing -> MUST fail verification!
  const tampered = [
    validChain[0]!,
    {
      ...validChain[1]!,
      metrics_json: { followers: 99_999, posts_total: 16 },
    },
  ];
  const bad = await verifyAccountLedgerChain(tampered);
  assert.equal(bad.valid, false);
  assert.equal(bad.brokenAtDate, "2027-01-08");
});

test("subscription plan gating and graceful downgrade guard enforce exact tier caps", () => {
  assert.equal(STUDIO_PLAN_POLICIES.free.limits.growthTrackedPlatformsMax, 3);
  assert.equal(STUDIO_PLAN_POLICIES.starter.limits.growthTrackedPlatformsMax, 6);
  assert.equal(STUDIO_PLAN_POLICIES.pro.limits.growthTrackedPlatformsMax, 14);
  assert.equal(STUDIO_PLAN_POLICIES.agency.limits.growthTrackedPlatformsMax, 14);
  assert.equal(STUDIO_PLAN_POLICIES.unlimited.limits.growthTrackedPlatformsMax, -1);

  // Free user at 3 platforms cannot add a 4th
  const freeBlocked = evaluateGrowthAccountAllowance({
    existingPlatformIds: ["linkedin", "youtube", "pinterest"],
    targetPlatformId: "bluesky",
    tier: "free",
    enforcementEnabled: true,
  });
  assert.equal(freeBlocked.allowed, false);
  assert.equal(freeBlocked.code, "PLATFORM_LIMIT_REACHED");
  assert.equal(freeBlocked.upgradeTarget, "starter");

  // Updating an existing platform is still allowed on Free
  const freeUpdate = evaluateGrowthAccountAllowance({
    existingPlatformIds: ["linkedin", "youtube", "pinterest"],
    targetPlatformId: "linkedin",
    tier: "free",
    enforcementEnabled: true,
  });
  assert.equal(freeUpdate.allowed, true);

  // Graceful downgrade: Pro user with 5 platforms downgrading to Free keeps top 3 syncable, locks 4th/5th read-only
  const slot1 = evaluateGrowthSyncSlot({
    orderedAccountIds: ["a1", "a2", "a3", "a4", "a5"],
    targetAccountId: "a2",
    tier: "free",
    enforcementEnabled: true,
  });
  const slot4 = evaluateGrowthSyncSlot({
    orderedAccountIds: ["a1", "a2", "a3", "a4", "a5"],
    targetAccountId: "a4",
    tier: "free",
    enforcementEnabled: true,
  });
  assert.equal(slot1.allowed, true);
  assert.equal(slot4.allowed, false);
});

test("unified summary & combined series aggregate social + GSC accurately and sanitize metrics", () => {
  const cleaned = sanitizeMetricsMap("bluesky", {
    followers: "250",
    posts_total: 42,
    bogus_field: 9999,
    negative: -5,
  });
  assert.deepEqual(cleaned, { followers: 250, posts_total: 42 });

  const mockAcct: SocialTrackerAccountRow = {
    id: "a-bsky",
    profile_id: "p-1",
    user_id: "u-1",
    platform_id: "bluesky",
    account_handle: "doitwithai.bsky.social",
    display_label: "Bluesky",
    profile_url: "https://bsky.app/profile/doitwithai.bsky.social",
    feed_url: "",
    studio_integration_id: null,
    verification_tier: "api_verified",
    ownership_verified: true,
    challenge_token: "diwai-v1-test",
    is_public_visible: true,
    baseline_date: "2027-01-01",
    baseline_metrics_json: { followers: 50 },
    baseline_proof_url: "",
    current_metrics_json: { followers: 250, posts_total: 42 },
    latest_proof_url: "",
    targets_json: buildDefaultTargets("bluesky"),
    authority_score: 52,
    momentum_score: 76,
    linked_playbook_slug: "",
    last_synced_at: "2027-01-15T00:00:00Z",
    sync_status: "ok",
    sync_error: "",
    sort_order: 0,
    created_at: "2027-01-01T00:00:00Z",
    updated_at: "2027-01-15T00:00:00Z",
  };

  const summary = computeUnifiedGrowthSummary({
    accounts: [mockAcct],
    gscLatest: { clicks: 350, impressions: 12_000, ctr: 0.029, avg_position: 15.2 },
    logsLast30d: 4,
    currentMonthlyReferrals: 500,
    monthlyReferralGoal: 1000,
  });

  assert.equal(summary.totalAudience, 250);
  assert.equal(summary.totalAudienceDelta, 200);
  assert.equal(summary.verificationCoveragePct, 100);
  assert.ok(summary.gscOrganicScore !== null && summary.gscOrganicScore > 30);
  assert.ok(summary.unifiedAuthorityScore > 40);

  const mockSnap: SocialTrackerSnapshotRow = {
    id: "s-1",
    account_id: "a-bsky",
    profile_id: "p-1",
    user_id: "u-1",
    snapshot_date: "2027-01-15",
    metrics_json: { followers: 250 },
    authority_score: 52,
    momentum_score: 76,
    verification_tier: "api_verified",
    source: "public_api",
    proof_url: "",
    proof_sha256: "",
    anomaly_flag: false,
    anomaly_reason: "",
    previous_hash: "GENESIS",
    row_sha256: "abc",
    note: "",
    created_at: "2027-01-15T00:00:00Z",
  };
  const series = buildCombinedTimeSeries({
    accounts: [mockAcct],
    snapshots: [mockSnap],
  });
  assert.equal(series.length, 1);
  assert.equal(series[0]!.socialAudience, 250);
  assert.equal(series[0]!.socialAudienceDelta, 200);
});

test("RSS feed parser extracts item count, 30-day recency, and bio token cleanly", () => {
  const todayRfc = new Date().toUTCString();
  const sampleXml = `<?xml version="1.0" encoding="UTF-8"?>
    <rss version="2.0"><channel>
      <title>Do It With AI</title>
      <description>Authority notes diwai-v1-abc123</description>
      <item><title>Post 1</title><pubDate>${todayRfc}</pubDate></item>
      <item><title>Post 2</title><pubDate>Mon, 01 Jan 2024 00:00:00 GMT</pubDate></item>
    </channel></rss>`;
  const stats = parseRssFeedStats(sampleXml);
  assert.equal(stats.totalItems, 2);
  assert.equal(stats.itemsLast30d, 1);
  assert.ok(stats.channelText.includes("diwai-v1-abc123"));
});

test("Social Media Marketing 2027 flagship playbook registry is populated", () => {
  assert.ok(SOCIAL_HUB_ARTICLES.length >= 1);
  const flagship = SOCIAL_HUB_ARTICLES[0]!;
  assert.equal(flagship.slug, "platform-native-social-media-distribution-playbook");
  assert.ok(flagship.sections.length >= 4);
  assert.ok(flagship.faqs.length >= 3);
  assert.ok(PLATFORM_RUBRIC_MAP.linkedin.kpis.length === 5);
});

test("authority rank tier classifier maps all 5 score bands accurately", () => {
  assert.equal(classifyAuthorityRank(10).label, "Day-1 Builder");
  assert.equal(classifyAuthorityRank(35).label, "Emerging Creator");
  assert.equal(classifyAuthorityRank(55).label, "Rising Authority");
  assert.equal(classifyAuthorityRank(75).label, "Established Authority");
  assert.equal(classifyAuthorityRank(92).label, "Category Leader");
});

test("GSC-style daily +Gain/-Drop math and date-range filter handle gains, dips, and windows", () => {
  const rows = buildPlatformDailyRows({
    platformId: "bluesky",
    baselinePrimary: 100,
    snapshots: [
      {
        snapshotDate: "2027-01-01",
        metrics: { followers: 120 },
        authorityScore: 30,
        momentumScore: 50,
        verificationTier: "api_verified",
        anomalyFlag: false,
        rowSha256: "h1",
        proofUrl: "",
      },
      {
        snapshotDate: "2027-01-02",
        metrics: { followers: 112 },
        authorityScore: 29,
        momentumScore: 42,
        verificationTier: "api_verified",
        anomalyFlag: false,
        rowSha256: "h2",
        proofUrl: "",
      },
      {
        snapshotDate: "2027-01-20",
        metrics: { followers: 165 },
        authorityScore: 38,
        momentumScore: 66,
        verificationTier: "api_verified",
        anomalyFlag: false,
        rowSha256: "h3",
        proofUrl: "",
      },
    ],
  });

  assert.equal(rows[0]!.dailyDelta, 20);
  assert.equal(rows[1]!.dailyDelta, -8); // Honest negative drop!
  assert.equal(rows[1]!.cumulativeDelta, 12);
  assert.equal(rows[2]!.dailyDelta, 53);
  assert.equal(rows[2]!.cumulativeDelta, 65);

  const last7d = filterSeriesByRange(rows, "7d", "2027-01-20");
  assert.equal(last7d.length, 1);
  assert.equal(last7d[0]!.date, "2027-01-20");

  const last30d = filterSeriesByRange(rows, "30d", "2027-01-20");
  assert.equal(last30d.length, 3);
});

test("HMAC-SHA256 embed signer detects tampering and domain lock blocks unauthorized origins", async () => {
  const secret = "unit-test-secret";
  const canonical = "emb_12345678|sufian-mustafa|abc123|62|74|1200";
  const sig = await signEmbedPayloadHmac(canonical, secret);
  assert.equal(sig.length, 64);
  assert.equal(await verifyEmbedPayloadHmac(canonical, sig, secret), true);
  assert.equal(
    await verifyEmbedPayloadHmac("emb_12345678|sufian-mustafa|abc123|99|99|999999", sig, secret),
    false,
  );

  // Domain lock checks
  assert.equal(isOriginAllowedForEmbed("https://anything.com", []), true);
  assert.equal(
    isOriginAllowedForEmbed("https://sufianmustafa.com/growth", ["sufianmustafa.com"]),
    true,
  );
  assert.equal(
    isOriginAllowedForEmbed("https://blog.sufianmustafa.com", ["sufianmustafa.com"]),
    true,
  );
  assert.equal(
    isOriginAllowedForEmbed("https://evil-scraper.org", ["sufianmustafa.com"]),
    false,
  );
  assert.equal(
    isOriginAllowedForEmbed("https://doitwithai.tools", ["sufianmustafa.com"]),
    true,
  );
});

test("uneditable live SVG trust badge escapes XML and renders metrics cleanly", () => {
  const svg = renderLiveSvgTrustBadge({
    displayName: 'Sufian <script>alert(1)</script>',
    handle: "sufian-mustafa",
    authorityScore: 68,
    momentumScore: 81,
    rankLabel: "Established Authority",
    totalAudience: 12_450,
    totalDelta: 840,
    connectedPlatforms: 8,
    verificationCoveragePct: 88,
    ledgerShortHash: "a1b2c3d4e5f67890",
    theme: "dark",
  });
  assert.ok(svg.startsWith("<svg "));
  assert.ok(!svg.includes("<script>"));
  assert.ok(svg.includes("SHA-256 VERIFIED"));
  assert.ok(svg.includes("Established Authority"));
  assert.ok(svg.includes("a1b2c3d4e5f6"));
  assert.equal(STUDIO_PLAN_POLICIES.free.limits.growthEmbedWidgetsMax, 1);
  assert.equal(STUDIO_PLAN_POLICIES.pro.limits.growthEmbedWidgetsMax, 5);
  assert.equal(STUDIO_PLAN_POLICIES.agency.limits.growthEmbedWidgetsMax, 25);
});
