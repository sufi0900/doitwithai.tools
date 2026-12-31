import {
  PLATFORM_RUBRIC_MAP,
  VERIFICATION_TIER_META,
} from "./platforms";
import type {
  AnomalyCheckResult,
  AuthorityRankTier,
  CombinedSeriesPoint,
  GrowthMetricsMap,
  GrowthTimeRange,
  PlatformDailyRow,
  PlatformKpiBreakdownItem,
  PlatformScoreResult,
  SocialPlatformId,
  SocialTrackerAccountRow,
  SocialTrackerGscSnapshotRow,
  SocialTrackerSnapshotRow,
  UnifiedGrowthSummary,
  VerificationTier,
} from "./types";

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Logarithmic Scale Score (0..100).
 * Gives equal progress jumps for every order of magnitude:
 * 0 -> 10 -> 100 -> 1K -> 10K -> 100K -> maxRef.
 */
export function computeLogScaleScore(value: number, maxRef: number): number {
  const safeVal = Math.max(0, Number.isFinite(value) ? value : 0);
  const safeMax = Math.max(10, Number.isFinite(maxRef) ? maxRef : 1000);
  if (safeVal <= 0) return 0;
  const score = (Math.log10(safeVal + 1) / Math.log10(safeMax + 1)) * 100;
  return round2(clamp(score, 0, 100));
}

/**
 * Linear percentage score (0..100) for rate metrics like CTR, Open Rate, Retention %.
 */
export function computePercentScaleScore(value: number, maxRef: number): number {
  const safeVal = Math.max(0, Number.isFinite(value) ? value : 0);
  const safeMax = Math.max(1, Number.isFinite(maxRef) ? maxRef : 100);
  return round2(clamp((safeVal / safeMax) * 100, 0, 100));
}

/**
 * Log-Damped Fair Growth Index (FGI).
 * Solves 0-follower vs 100K-follower comparison fairly:
 *   FGI = delta / log10(start + 10)
 * - 0 -> +100 followers: 100 / log10(10) = 100.0
 * - 50,000 -> +1,500 followers: 1500 / log10(50010) = ~319.2
 * - 50,000 -> +0 followers (inactive): 0.0
 * - Negative net drop -> negative FGI (honestly reduces momentum).
 */
export function computeFairGrowthIndex(
  delta: number,
  startValue: number,
): number {
  const safeDelta = Number.isFinite(delta) ? delta : 0;
  const safeStart = Math.max(0, Number.isFinite(startValue) ? startValue : 0);
  const denominator = Math.log10(safeStart + 10);
  return round2(safeDelta / denominator);
}

/**
 * Maps FGI to a 0..100 velocity score so both beginners shipping steady gains
 * and established creators posting strong net gains compete on an even axis.
 */
function fgiToMomentumComponent(fgi: number): number {
  if (!Number.isFinite(fgi) || fgi <= 0) return 0;
  // Log curve anchored at FGI=250 -> ~100, FGI=50 -> ~72, FGI=10 -> ~43
  return round2(clamp((Math.log10(fgi + 1) / Math.log10(251)) * 100, 0, 100));
}

/**
 * Computes BOTH Authority Level (0..100, log-compressed scale & channel health)
 * AND Growth Momentum (0..100, active velocity + engagement quality + shipping output)
 * using each platform's custom 5-KPI rubric.
 */
export function computePlatformScores(params: {
  platformId: SocialPlatformId;
  currentMetrics: GrowthMetricsMap;
  baselineMetrics?: GrowthMetricsMap;
  targets?: GrowthMetricsMap;
  recentSnapshots30d?: number;
}): PlatformScoreResult {
  const spec = PLATFORM_RUBRIC_MAP[params.platformId];
  const current = params.currentMetrics || {};
  const baseline = params.baselineMetrics || {};
  const targets = params.targets || {};

  let authorityWeightedSum = 0;
  let reachScore = 0;
  let engagementScore = 0;
  let outputScore = 0;

  const breakdown: PlatformKpiBreakdownItem[] = spec.kpis.map((kpi) => {
    const cur = Math.max(0, Number(current[kpi.key] ?? 0) || 0);
    const base = Math.max(0, Number(baseline[kpi.key] ?? 0) || 0);
    const target = Math.max(
      1,
      Number(targets[kpi.key] ?? kpi.defaultTarget) || kpi.defaultTarget,
    );
    const kpiScore =
      kpi.unit === "percent"
        ? computePercentScaleScore(cur, kpi.maxRef)
        : computeLogScaleScore(cur, kpi.maxRef);

    const contribution = round2((kpiScore * kpi.weight) / 100);
    authorityWeightedSum += contribution;

    if (kpi.isReachMetric) reachScore = Math.max(reachScore, kpiScore);
    if (kpi.isEngagementMetric) engagementScore = Math.max(engagementScore, kpiScore);
    if (kpi.isOutputMetric) {
      outputScore = Math.max(
        outputScore,
        round2(clamp((cur / target) * 100, 0, 100)),
      );
    }

    return {
      key: kpi.key,
      label: kpi.label,
      shortLabel: kpi.shortLabel,
      weight: kpi.weight,
      unit: kpi.unit,
      current: cur,
      baseline: base,
      delta: round2(cur - base),
      target,
      score: kpiScore,
      weightedContribution: contribution,
    };
  });

  const primaryCurrent = Math.max(
    0,
    Number(current[spec.primaryMetricKey] ?? 0) || 0,
  );
  const primaryBaseline = Math.max(
    0,
    Number(baseline[spec.primaryMetricKey] ?? 0) || 0,
  );
  const primaryDelta = round2(primaryCurrent - primaryBaseline);
  const reachCurrent = Math.max(
    0,
    Number(current[spec.reachMetricKey] ?? 0) || 0,
  );

  const fgiRaw = computeFairGrowthIndex(primaryDelta, primaryBaseline);
  const velocityComponent = fgiToMomentumComponent(fgiRaw);
  const trackingConsistency =
    typeof params.recentSnapshots30d === "number"
      ? clamp((params.recentSnapshots30d / 4) * 100, 0, 100)
      : outputScore > 0
        ? Math.min(100, outputScore)
        : 0;

  // Momentum blends active net velocity (40%), engagement quality (25%),
  // recent reach (20%), and shipping/tracking cadence (15%).
  // If user has 0 positive delta AND 0 reach AND 0 output, momentum stays 0.
  const momentumRaw =
    velocityComponent * 0.4 +
    engagementScore * 0.25 +
    reachScore * 0.2 +
    Math.max(outputScore, trackingConsistency) * 0.15;

  // Honest stagnation penalty: if primary audience dropped, dampen momentum
  const penalizedMomentum =
    primaryDelta < 0 ? momentumRaw * 0.7 : momentumRaw;

  return {
    authorityScore: round2(clamp(authorityWeightedSum, 0, 100)),
    momentumScore: round2(clamp(penalizedMomentum, 0, 100)),
    fgiRaw,
    primaryCurrent,
    primaryBaseline,
    primaryDelta,
    reachCurrent,
    rubricBreakdown: breakdown,
  };
}

/**
 * Computes an organic search score (0..100) from verified Google Search Console metrics.
 */
export function computeGscOrganicScore(params: {
  clicks: number;
  impressions: number;
  ctr: number; // 0..1 ratio
  avgPosition: number;
  prevClicks?: number;
  prevImpressions?: number;
  prevPosition?: number;
}): {
  organicScore: number;
  clicksDeltaPct: number | null;
  impressionsDeltaPct: number | null;
  positionDelta: number | null;
} {
  const clicksScore = computeLogScaleScore(params.clicks, 100_000);
  const impressionsScore = computeLogScaleScore(params.impressions, 5_000_000);
  const ctrPct = params.ctr <= 1 ? params.ctr * 100 : params.ctr;
  const ctrScore = computePercentScaleScore(ctrPct, 8);
  // Position score: Pos 1 = 100, Pos 10 = 75, Pos 50 = 15, Pos 100 = 0
  const posScore =
    params.avgPosition > 0
      ? round2(clamp(100 - ((params.avgPosition - 1) / 60) * 100, 5, 100))
      : 0;

  const organicScore =
    params.impressions <= 0 && params.clicks <= 0
      ? 0
      : round2(
          clamp(
            clicksScore * 0.4 +
              impressionsScore * 0.25 +
              ctrScore * 0.2 +
              posScore * 0.15,
            0,
            100,
          ),
        );

  const clicksDeltaPct =
    typeof params.prevClicks === "number" && params.prevClicks > 0
      ? round2(((params.clicks - params.prevClicks) / params.prevClicks) * 100)
      : null;

  const impressionsDeltaPct =
    typeof params.prevImpressions === "number" && params.prevImpressions > 0
      ? round2(
          ((params.impressions - params.prevImpressions) /
            params.prevImpressions) *
            100,
        )
      : null;

  // Positive positionDelta means rank IMPROVED (e.g. 24.0 -> 14.0 => +10.0)
  const positionDelta =
    typeof params.prevPosition === "number" &&
    params.prevPosition > 0 &&
    params.avgPosition > 0
      ? round2(params.prevPosition - params.avgPosition)
      : null;

  return {
    organicScore,
    clicksDeltaPct,
    impressionsDeltaPct,
    positionDelta,
  };
}

/**
 * Deterministic Anti-Fake Anomaly Detector.
 * Flags mathematically impossible or extreme 24h spikes publicly rather than hiding them.
 */
export function detectSnapshotAnomalies(params: {
  platformId: SocialPlatformId;
  previousMetrics?: GrowthMetricsMap | null;
  nextMetrics: GrowthMetricsMap;
  daysElapsed?: number;
}): AnomalyCheckResult {
  const spec = PLATFORM_RUBRIC_MAP[params.platformId];
  const next = params.nextMetrics || {};
  const prev = params.previousMetrics || null;

  // 1. Cross-metric mathematical sanity checks
  for (const kpi of spec.kpis) {
    const val = next[kpi.key];
    if (typeof val === "number") {
      if (val < 0 || !Number.isFinite(val)) {
        return {
          flagged: true,
          reason: `Invalid negative or non-finite value detected for ${kpi.label}.`,
        };
      }
      if (kpi.unit === "percent" && val > 100) {
        return {
          flagged: true,
          reason: `${kpi.label} exceeds 100% (${val}%).`,
        };
      }
    }
  }

  // Pinterest: outbound clicks cannot exceed monthly impressions/views if both are non-zero
  if (
    params.platformId === "pinterest" &&
    (next.monthly_views ?? 0) > 0 &&
    (next.outbound_clicks_30d ?? 0) > (next.monthly_views ?? 0)
  ) {
    return {
      flagged: true,
      reason: "Outbound clicks exceed monthly views.",
    };
  }

  // 2. Implausible jump detection when a previous snapshot exists
  if (prev) {
    const days = Math.max(1, params.daysElapsed ?? 1);
    const prevPrimary = Math.max(0, Number(prev[spec.primaryMetricKey] ?? 0) || 0);
    const nextPrimary = Math.max(0, Number(next[spec.primaryMetricKey] ?? 0) || 0);
    const jump = nextPrimary - prevPrimary;

    // Example: 100 -> 50,000 in 1-2 days without API verification
    if (
      days <= 2 &&
      jump >= 10_000 &&
      nextPrimary >= Math.max(10_000, prevPrimary * 10)
    ) {
      return {
        flagged: true,
        reason: `Unusually steep ${days}d jump in ${spec.primaryMetricLabel} (${prevPrimary.toLocaleString("en-US")} -> ${nextPrimary.toLocaleString("en-US")}). Requires verified API or proof receipt audit.`,
      };
    }
  }

  return { flagged: false, reason: "" };
}

/**
 * Canonical sorted JSON serialization for deterministic SHA-256 hashing across runtimes.
 */
function canonicalJson(obj: Record<string, unknown>): string {
  const keys = Object.keys(obj).sort();
  const sorted: Record<string, unknown> = {};
  for (const k of keys) {
    sorted[k] = obj[k];
  }
  return JSON.stringify(sorted);
}

/**
 * Computes SHA-256 hex digest using WebCrypto (works in Cloudflare Workers + Node 20+).
 */
export async function sha256Hex(input: string | Uint8Array): Promise<string> {
  const data =
    typeof input === "string"
      ? new TextEncoder().encode(input)
      : new Uint8Array(input);
  const digest = await crypto.subtle.digest("SHA-256", data);
  const bytes = new Uint8Array(digest);
  let hex = "";
  for (let i = 0; i < bytes.length; i += 1) {
    hex += bytes[i]!.toString(16).padStart(2, "0");
  }
  return hex;
}

export async function computeSnapshotChainHash(params: {
  previousHash: string;
  accountId: string;
  snapshotDate: string;
  metrics: GrowthMetricsMap;
  verificationTier: VerificationTier;
  proofSha256?: string;
}): Promise<string> {
  const payload = [
    params.previousHash || "GENESIS",
    params.accountId,
    params.snapshotDate,
    canonicalJson(params.metrics),
    params.verificationTier,
    params.proofSha256 || "",
  ].join("|");
  return sha256Hex(payload);
}

export async function computeGscSnapshotChainHash(params: {
  previousHash: string;
  profileId: string;
  propertyUrl: string;
  snapshotDate: string;
  windowDays: number;
  clicks: number;
  impressions: number;
  ctr: number;
  avgPosition: number;
}): Promise<string> {
  const payload = [
    params.previousHash || "GENESIS",
    params.profileId,
    params.propertyUrl,
    params.snapshotDate,
    String(params.windowDays),
    String(params.clicks),
    String(params.impressions),
    String(round2(params.ctr * 10000)),
    String(round2(params.avgPosition)),
  ].join("|");
  return sha256Hex(payload);
}

/**
 * Verifies an ordered (oldest -> newest) chain of snapshots for a single account.
 */
export async function verifyAccountLedgerChain(
  orderedOldestFirst: Array<
    Pick<
      SocialTrackerSnapshotRow,
      | "account_id"
      | "snapshot_date"
      | "metrics_json"
      | "verification_tier"
      | "proof_sha256"
      | "previous_hash"
      | "row_sha256"
    >
  >,
): Promise<{ valid: boolean; brokenAtDate?: string }> {
  let expectedPrev = "GENESIS";
  for (const row of orderedOldestFirst) {
    if ((row.previous_hash || "GENESIS") !== expectedPrev) {
      return { valid: false, brokenAtDate: row.snapshot_date };
    }
    const recomputed = await computeSnapshotChainHash({
      previousHash: expectedPrev,
      accountId: row.account_id,
      snapshotDate: row.snapshot_date,
      metrics: row.metrics_json || {},
      verificationTier: row.verification_tier,
      proofSha256: row.proof_sha256 || "",
    });
    if (recomputed !== row.row_sha256) {
      return { valid: false, brokenAtDate: row.snapshot_date };
    }
    expectedPrev = row.row_sha256;
  }
  return { valid: true };
}

/**
 * Rolls all connected platforms + optional verified GSC organic performance into
 * the Unified Master Growth & Authority Summary.
 */
export function computeUnifiedGrowthSummary(params: {
  accounts: SocialTrackerAccountRow[];
  gscLatest?: Pick<
    SocialTrackerGscSnapshotRow,
    "clicks" | "impressions" | "ctr" | "avg_position"
  > | null;
  logsLast30d: number;
  currentMonthlyReferrals: number;
  monthlyReferralGoal: number;
  ledgerIntegrityValid?: boolean;
}): UnifiedGrowthSummary {
  const accounts = params.accounts || [];
  const tierCounts: Record<VerificationTier, number> = {
    api_verified: 0,
    ownership_feed_verified: 0,
    identity_proof_audited: 0,
    self_reported: 0,
  };

  let weightedAuthoritySum = 0;
  let weightedMomentumSum = 0;
  let weightTotal = 0;
  let totalAudience = 0;
  let totalAudienceBaseline = 0;
  let totalMonthlyReach = 0;

  for (const acct of accounts) {
    const spec = PLATFORM_RUBRIC_MAP[acct.platform_id];
    if (!spec) continue;
    const tierMeta = VERIFICATION_TIER_META[acct.verification_tier];
    const mult = tierMeta?.weightMultiplier ?? 0.5;
    tierCounts[acct.verification_tier] =
      (tierCounts[acct.verification_tier] ?? 0) + 1;

    const authScore = Number(acct.authority_score ?? 0) || 0;
    const momScore = Number(acct.momentum_score ?? 0) || 0;
    weightedAuthoritySum += authScore * mult;
    weightedMomentumSum += momScore * mult;
    weightTotal += mult;

    const cur = acct.current_metrics_json || {};
    const base = acct.baseline_metrics_json || {};
    totalAudience += Math.max(0, Number(cur[spec.primaryMetricKey] ?? 0) || 0);
    totalAudienceBaseline += Math.max(
      0,
      Number(base[spec.primaryMetricKey] ?? 0) || 0,
    );
    totalMonthlyReach += Math.max(
      0,
      Number(cur[spec.reachMetricKey] ?? 0) || 0,
    );
  }

  const verifiedPlatformsCount =
    tierCounts.api_verified +
    tierCounts.ownership_feed_verified +
    tierCounts.identity_proof_audited;
  const connectedPlatformsCount = accounts.length;
  const verificationCoveragePct =
    connectedPlatformsCount > 0
      ? Math.round((verifiedPlatformsCount / connectedPlatformsCount) * 100)
      : 0;

  const avgPlatformAuthority =
    weightTotal > 0 ? weightedAuthoritySum / weightTotal : 0;
  const avgPlatformMomentum =
    weightTotal > 0 ? weightedMomentumSum / weightTotal : 0;

  const consistencyScore = round2(
    clamp((Math.max(0, params.logsLast30d) / 8) * 100, 0, 100),
  );

  const funnelGoal = Math.max(100, params.monthlyReferralGoal || 1000);
  const funnelImpactScore = round2(
    clamp((Math.max(0, params.currentMonthlyReferrals) / funnelGoal) * 100, 0, 100),
  );

  // Unified Social Index: 75% trust-weighted platforms + 15% consistency + 10% funnel
  const socialAuthorityScore =
    connectedPlatformsCount > 0
      ? round2(
          clamp(
            avgPlatformAuthority * 0.75 +
              consistencyScore * 0.15 +
              funnelImpactScore * 0.1,
            0,
            100,
          ),
        )
      : 0;

  const socialMomentumScore =
    connectedPlatformsCount > 0
      ? round2(
          clamp(
            avgPlatformMomentum * 0.75 +
              consistencyScore * 0.15 +
              funnelImpactScore * 0.1,
            0,
            100,
          ),
        )
      : 0;

  const gscOrganicScore = params.gscLatest
    ? computeGscOrganicScore({
        clicks: params.gscLatest.clicks,
        impressions: params.gscLatest.impressions,
        ctr: Number(params.gscLatest.ctr),
        avgPosition: Number(params.gscLatest.avg_position),
      }).organicScore
    : null;

  // When verified GSC is linked, Unified Score blends 65% Social + 35% GSC Organic
  const unifiedAuthorityScore =
    gscOrganicScore !== null && connectedPlatformsCount > 0
      ? round2(socialAuthorityScore * 0.65 + gscOrganicScore * 0.35)
      : gscOrganicScore !== null
        ? gscOrganicScore
        : socialAuthorityScore;

  const unifiedMomentumScore =
    gscOrganicScore !== null && connectedPlatformsCount > 0
      ? round2(socialMomentumScore * 0.7 + gscOrganicScore * 0.3)
      : gscOrganicScore !== null
        ? gscOrganicScore
        : socialMomentumScore;

  return {
    unifiedAuthorityScore,
    unifiedMomentumScore,
    socialAuthorityScore,
    socialMomentumScore,
    gscOrganicScore,
    consistencyScore,
    funnelImpactScore,
    verificationCoveragePct,
    totalAudience: Math.round(totalAudience),
    totalAudienceBaseline: Math.round(totalAudienceBaseline),
    totalAudienceDelta: Math.round(totalAudience - totalAudienceBaseline),
    totalMonthlyReach: Math.round(totalMonthlyReach),
    connectedPlatformsCount,
    verifiedPlatformsCount,
    tierCounts,
    ledgerIntegrityValid: params.ledgerIntegrityValid !== false,
  };
}

/**
 * Builds a clean chronological series combining per-account snapshots (with carry-forward
 * across dates) and optional GSC snapshots for Recharts rendering.
 */
export function buildCombinedTimeSeries(params: {
  accounts: SocialTrackerAccountRow[];
  snapshots: SocialTrackerSnapshotRow[];
  gscSnapshots?: SocialTrackerGscSnapshotRow[];
}): CombinedSeriesPoint[] {
  const accountById = new Map<string, SocialTrackerAccountRow>();
  for (const a of params.accounts) accountById.set(a.id, a);

  const dateSet = new Set<string>();
  const snapsByAccount = new Map<string, SocialTrackerSnapshotRow[]>();

  for (const s of params.snapshots) {
    dateSet.add(s.snapshot_date);
    const list = snapsByAccount.get(s.account_id) ?? [];
    list.push(s);
    snapsByAccount.set(s.account_id, list);
  }
  for (const list of snapsByAccount.values()) {
    list.sort((a, b) => a.snapshot_date.localeCompare(b.snapshot_date));
  }

  const gscByDate = new Map<string, SocialTrackerGscSnapshotRow>();
  for (const g of params.gscSnapshots || []) {
    dateSet.add(g.snapshot_date);
    gscByDate.set(g.snapshot_date, g);
  }

  const dates = Array.from(dateSet).sort((a, b) => a.localeCompare(b));
  if (dates.length === 0) return [];

  const baselineAudienceTotal = params.accounts.reduce((sum, acct) => {
    const spec = PLATFORM_RUBRIC_MAP[acct.platform_id];
    if (!spec) return sum;
    return sum + Math.max(0, Number(acct.baseline_metrics_json?.[spec.primaryMetricKey] ?? 0) || 0);
  }, 0);

  const rawSeries = dates.map((date) => {
    let audience = 0;
    let authSum = 0;
    let momSum = 0;
    let count = 0;

    for (const acct of params.accounts) {
      const spec = PLATFORM_RUBRIC_MAP[acct.platform_id];
      if (!spec) continue;
      const list = snapsByAccount.get(acct.id) || [];
      let latestAtDate: SocialTrackerSnapshotRow | null = null;
      for (const item of list) {
        if (item.snapshot_date <= date) latestAtDate = item;
        else break;
      }
      if (latestAtDate) {
        audience += Math.max(
          0,
          Number(latestAtDate.metrics_json?.[spec.primaryMetricKey] ?? 0) || 0,
        );
        authSum += Number(latestAtDate.authority_score ?? 0) || 0;
        momSum += Number(latestAtDate.momentum_score ?? 0) || 0;
        count += 1;
      } else if (acct.baseline_date <= date) {
        audience += Math.max(
          0,
          Number(acct.baseline_metrics_json?.[spec.primaryMetricKey] ?? 0) || 0,
        );
      }
    }

    const gsc = gscByDate.get(date);
    return {
      date,
      socialAudience: Math.round(audience),
      socialAudienceDelta: Math.round(audience - baselineAudienceTotal),
      dailyDelta: 0,
      socialAuthority: count > 0 ? round2(authSum / count) : 0,
      socialMomentum: count > 0 ? round2(momSum / count) : 0,
      gscClicks: gsc ? gsc.clicks : null,
      gscImpressions: gsc ? gsc.impressions : null,
    };
  });

  // Compute exact day-over-day +Gain / -Drop delta for every calendar snapshot point
  return rawSeries.map((pt, idx) => {
    const prev = idx > 0 ? rawSeries[idx - 1]!.socialAudience : baselineAudienceTotal;
    return {
      ...pt,
      dailyDelta: Math.round(pt.socialAudience - prev),
    };
  });
}

/**
 * Classifies a 0..100 Authority score into a transparent public Rank Tier.
 */
export function classifyAuthorityRank(score: number): AuthorityRankTier {
  const s = clamp(Number.isFinite(score) ? score : 0, 0, 100);
  if (s >= 85) {
    return {
      id: "category_leader",
      label: "Category Leader",
      minScore: 85,
      maxScore: 100,
      tone: "amber",
      summary: "Dominant multi-channel authority backed by high verified API coverage.",
    };
  }
  if (s >= 65) {
    return {
      id: "established_authority",
      label: "Established Authority",
      minScore: 65,
      maxScore: 84,
      tone: "emerald",
      summary: "High-scale verified presence with compounding search and social trust.",
    };
  }
  if (s >= 45) {
    return {
      id: "rising_authority",
      label: "Rising Authority",
      minScore: 45,
      maxScore: 64,
      tone: "indigo",
      summary: "Strong multi-platform reach, engagement depth, and verifiable proof history.",
    };
  }
  if (s >= 25) {
    return {
      id: "emerging_creator",
      label: "Emerging Creator",
      minScore: 25,
      maxScore: 44,
      tone: "blue",
      summary: "Consistent shipping cadence with early verified audience traction.",
    };
  }
  return {
    id: "day_1_builder",
    label: "Day-1 Builder",
    minScore: 0,
    maxScore: 24,
    tone: "slate",
    summary: "Early foundation stage — judged fairly on Growth Momentum rather than legacy size.",
  };
}

/**
 * Filters chronological date-keyed points cleanly to 7d / 30d / 90d / 365d / all.
 */
export function filterSeriesByRange<T extends { date: string }>(
  points: T[],
  range: GrowthTimeRange,
  nowDateIso?: string,
): T[] {
  if (!points || points.length === 0 || range === "all") return points || [];
  const daysMap: Record<Exclude<GrowthTimeRange, "all">, number> = {
    "7d": 7,
    "30d": 30,
    "90d": 90,
    "365d": 365,
  };
  const days = daysMap[range] ?? 30;
  const anchorMs = nowDateIso ? Date.parse(`${nowDateIso}T00:00:00Z`) : Date.now();
  const cutoffIso = new Date(anchorMs - (days - 1) * 86_400_000)
    .toISOString()
    .slice(0, 10);
  return points.filter((p) => p.date >= cutoffIso);
}

/**
 * Builds day-by-day +Gain / -Drop rows for a single social platform.
 */
export function buildPlatformDailyRows(params: {
  platformId: SocialPlatformId;
  baselinePrimary: number;
  snapshots: Array<{
    snapshotDate: string;
    metrics: GrowthMetricsMap;
    authorityScore: number;
    momentumScore: number;
    verificationTier: VerificationTier;
    anomalyFlag: boolean;
    rowSha256: string;
    proofUrl: string;
  }>;
}): PlatformDailyRow[] {
  const spec = PLATFORM_RUBRIC_MAP[params.platformId];
  const ordered = [...params.snapshots].sort((a, b) =>
    a.snapshotDate.localeCompare(b.snapshotDate),
  );
  let prevPrimary = Math.max(0, Number(params.baselinePrimary) || 0);
  return ordered.map((snap) => {
    const primary = Math.max(0, Number(snap.metrics?.[spec.primaryMetricKey] ?? 0) || 0);
    const dailyDelta = round2(primary - prevPrimary);
    const cumulativeDelta = round2(primary - params.baselinePrimary);
    prevPrimary = primary;
    return {
      date: snap.snapshotDate,
      primary,
      dailyDelta,
      cumulativeDelta,
      authorityScore: snap.authorityScore,
      momentumScore: snap.momentumScore,
      verificationTier: snap.verificationTier,
      anomalyFlag: snap.anomalyFlag,
      rowSha256: snap.rowSha256,
      proofUrl: snap.proofUrl,
    };
  });
}

/**
 * WebCrypto HMAC-SHA256 signer for tamper-evident public embed payloads.
 */
export async function signEmbedPayloadHmac(
  canonicalPayload: string,
  secret: string,
): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret || "doitwithai-public-ledger-v1"),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(canonicalPayload));
  const bytes = new Uint8Array(sig);
  let hex = "";
  for (let i = 0; i < bytes.length; i += 1) {
    hex += bytes[i]!.toString(16).padStart(2, "0");
  }
  return hex;
}

export async function verifyEmbedPayloadHmac(
  canonicalPayload: string,
  expectedHex: string,
  secret: string,
): Promise<boolean> {
  const computed = await signEmbedPayloadHmac(canonicalPayload, secret);
  if (computed.length !== expectedHex.length) return false;
  let diff = 0;
  for (let i = 0; i < computed.length; i += 1) {
    diff |= computed.charCodeAt(i) ^ expectedHex.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Pure domain-lock validator for optional `allowed_domains` widget allowlists.
 * Empty allowlist = open to any external website.
 */
export function isOriginAllowedForEmbed(
  originOrReferer: string | null | undefined,
  allowedDomains: string[] | null | undefined,
): boolean {
  const list = (allowedDomains || [])
    .map((d) =>
      d
        .trim()
        .toLowerCase()
        .replace(/^https?:\/\//, "")
        .replace(/\/.*$/, "")
        .replace(/^www\./, ""),
    )
    .filter(Boolean);

  if (list.length === 0) return true;
  if (!originOrReferer || !originOrReferer.trim()) return true; // Direct browser preview or server-side fetch without Origin

  try {
    const parsed = new URL(
      /^https?:\/\//i.test(originOrReferer)
        ? originOrReferer
        : `https://${originOrReferer}`,
    );
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    // Always allow DoItWithAI own preview/origin
    if (host === "doitwithai.tools" || host === "localhost" || host === "127.0.0.1") {
      return true;
    }
    return list.some((allowed) => host === allowed || host.endsWith(`.${allowed}`));
  } catch {
    return false;
  }
}

function escapeXml(raw: string): string {
  return String(raw || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function compactSvgNum(n: number): string {
  const abs = Math.abs(n);
  if (abs >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (abs >= 10_000) return `${(n / 1_000).toFixed(1)}K`;
  if (abs >= 1_000) return `${(n / 1_000).toFixed(2)}K`;
  return Math.round(n).toLocaleString("en-US");
}

/**
 * Pure server-side uneditable Live SVG Trust Card renderer (for GitHub READMEs, Substack, blogs).
 */
export function renderLiveSvgTrustBadge(params: {
  displayName: string;
  handle: string;
  authorityScore: number;
  momentumScore: number;
  rankLabel: string;
  totalAudience: number;
  totalDelta: number;
  connectedPlatforms: number;
  verificationCoveragePct: number;
  ledgerShortHash: string;
  theme?: "dark" | "light";
}): string {
  const dark = params.theme !== "light";
  const bg = dark ? "#14171D" : "#FFFFFF";
  const cardBg = dark ? "#181C24" : "#F8FAFC";
  const border = dark ? "#2A3140" : "#E2E8F0";
  const textMain = dark ? "#F8FAFC" : "#0F172A";
  const textSub = dark ? "#94A3B8" : "#475569";
  const accent = dark ? "#4F6BFF" : "#3B5BDB";
  const green = dark ? "#34D399" : "#059669";
  const deltaColor = params.totalDelta >= 0 ? green : "#F43F5E";
  const deltaSign = params.totalDelta > 0 ? "+" : "";

  const name = escapeXml(params.displayName.slice(0, 32));
  const rank = escapeXml(params.rankLabel);
  const hash = escapeXml((params.ledgerShortHash || "GENESIS").slice(0, 12));
  const aud = escapeXml(compactSvgNum(params.totalAudience));
  const delta = escapeXml(`${deltaSign}${compactSvgNum(params.totalDelta)}`);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="148" viewBox="0 0 520 148" role="img" aria-label="${name} Verified Growth Authority Card">
  <rect x="0.5" y="0.5" width="519" height="147" rx="14" fill="${bg}" stroke="${border}" />
  <rect x="16" y="14" width="122" height="22" rx="6" fill="rgba(16,185,129,0.12)" stroke="rgba(16,185,129,0.35)" />
  <circle cx="28" cy="25" r="4" fill="${green}" />
  <text x="38" y="29" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="11" font-weight="600" fill="${green}">SHA-256 VERIFIED</text>
  <text x="504" y="29" text-anchor="end" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="11" font-weight="600" fill="${accent}">doitwithai.tools</text>
  <text x="16" y="56" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="16" font-weight="700" fill="${textMain}">${name}</text>
  <text x="504" y="56" text-anchor="end" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="12" font-weight="600" fill="${textSub}">${rank}</text>
  <rect x="16" y="68" width="114" height="54" rx="9" fill="${cardBg}" stroke="${border}" />
  <text x="26" y="85" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="10" fill="${textSub}">AUTHORITY</text>
  <text x="26" y="109" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="19" font-weight="700" fill="${textMain}">${Math.round(params.authorityScore)}<tspan font-size="11" fill="${textSub}">/100</tspan></text>
  <rect x="140" y="68" width="114" height="54" rx="9" fill="${cardBg}" stroke="${border}" />
  <text x="150" y="85" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="10" fill="${textSub}">MOMENTUM</text>
  <text x="150" y="109" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="19" font-weight="700" fill="${green}">${Math.round(params.momentumScore)}<tspan font-size="11" fill="${textSub}">/100</tspan></text>
  <rect x="264" y="68" width="126" height="54" rx="9" fill="${cardBg}" stroke="${border}" />
  <text x="274" y="85" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="10" fill="${textSub}">AUDIENCE (+Δ)</text>
  <text x="274" y="109" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="17" font-weight="700" fill="${textMain}">${aud} <tspan font-size="11" fill="${deltaColor}">${delta}</tspan></text>
  <rect x="400" y="68" width="104" height="54" rx="9" fill="${cardBg}" stroke="${border}" />
  <text x="410" y="85" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="10" fill="${textSub}">VERIFIED</text>
  <text x="410" y="109" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="17" font-weight="700" fill="${textMain}">${params.verificationCoveragePct}%<tspan font-size="10" fill="${textSub}"> (${params.connectedPlatforms}ch)</tspan></text>
  <text x="16" y="138" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="10" fill="${textSub}">Ledger SHA-256: ${hash}… · Live proof: doitwithai.tools/social-tracker/${escapeXml(params.handle)}</text>
</svg>`;
}
