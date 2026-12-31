import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabasePublicClient } from "@/lib/supabase/server";
import {
  getStudioCacheKv,
  readStudioKvJson,
  writeStudioKvJson,
} from "@/lib/studio/cloudflare-bindings.server";
import { readRuntimeEnv } from "@/lib/studio/integrations/crypto-state.server";
import { loadPublicTrackerProfileByHandle } from "./data.server";
import { PLATFORM_RUBRIC_MAP } from "./platforms";
import {
  buildCombinedTimeSeries,
  buildPlatformDailyRows,
  classifyAuthorityRank,
  computeUnifiedGrowthSummary,
  filterSeriesByRange,
  signEmbedPayloadHmac,
} from "./scoring";
import type {
  GrowthTimeRange,
  PlatformDailyRow,
  SignedEmbedPayload,
  SocialTrackerAccountRow,
  SocialTrackerEmbedRow,
  SocialTrackerGscSnapshotRow,
  SocialTrackerSnapshotRow,
} from "./types";

const EMBED_CACHE_TTL_SEC = 300; // 5 minutes -> 100K viral views = max 12 DB reads/hr!
const EMBED_ID_RE = /^emb_[a-z0-9]{8,24}$/;

export function generateEmbedWidgetId(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let hex = "";
  for (let i = 0; i < bytes.length; i += 1) {
    hex += bytes[i]!.toString(16).padStart(2, "0");
  }
  return `emb_${hex}`;
}

export function isValidEmbedWidgetId(raw: string): boolean {
  return EMBED_ID_RE.test((raw || "").trim());
}

function embedCacheKey(widgetId: string, range: GrowthTimeRange): string {
  return `growth:v1:embed:${widgetId}:${range}`;
}

function getEmbedSigningSecret(): string {
  return (
    readRuntimeEnv(["STUDIO_KEY_VAULT_SECRET", "SUPABASE_SERVICE_ROLE_KEY"]) ||
    "doitwithai-embed-signing-v1"
  );
}

/**
 * Purges Cloudflare KV cache for every embed widget belonging to a profile
 * right after the owner syncs new data or updates widget customization.
 */
export async function purgeEmbedCacheForProfile(
  supabase: SupabaseClient,
  profileId: string,
): Promise<void> {
  try {
    const kv = await getStudioCacheKv();
    if (!kv || typeof kv.delete !== "function") return;
    const { data: embeds } = await supabase
      .from("social_tracker_embeds")
      .select("id")
      .eq("profile_id", profileId);
    const ranges: GrowthTimeRange[] = ["7d", "30d", "90d", "365d", "all"];
    for (const row of embeds || []) {
      for (const r of ranges) {
        await kv.delete(embedCacheKey(String(row.id), r)).catch(() => {});
      }
    }
  } catch {
    /* non-fatal */
  }
}

export async function purgeEmbedCacheById(widgetId: string): Promise<void> {
  try {
    const kv = await getStudioCacheKv();
    if (!kv || typeof kv.delete !== "function") return;
    const ranges: GrowthTimeRange[] = ["7d", "30d", "90d", "365d", "all"];
    await Promise.all(
      ranges.map((r) => kv.delete(embedCacheKey(widgetId, r)).catch(() => {})),
    );
  } catch {
    /* non-fatal */
  }
}

/**
 * Loads a public, tamper-evident, HMAC-SHA256 signed embed widget payload strictly
 * through Postgres RLS (`anon` client) with 5-minute Cloudflare KV caching.
 * Never exposes private tokens, emails, user_ids, or unshared platforms/GSC queries.
 */
export async function loadSignedEmbedPayload(params: {
  widgetId: string;
  rangeOverride?: GrowthTimeRange | null;
  bypassCache?: boolean;
}): Promise<SignedEmbedPayload | null> {
  const widgetId = (params.widgetId || "").trim();
  if (!isValidEmbedWidgetId(widgetId)) return null;

  const supabase = createSupabasePublicClient();
  if (!supabase) return null;

  const { data: widgetRow, error } = await supabase
    .from("social_tracker_embeds")
    .select(
      "id, profile_id, name, selected_platforms, include_combined, include_gsc, include_daily_table, include_rubric, show_verify_button, default_range, default_scale, theme, layout, allowed_domains, is_active, updated_at",
    )
    .eq("id", widgetId)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !widgetRow) return null;
  const widget = widgetRow as SocialTrackerEmbedRow;
  const effectiveRange: GrowthTimeRange = params.rangeOverride || widget.default_range || "30d";

  const cacheKey = embedCacheKey(widgetId, effectiveRange);
  if (!params.bypassCache) {
    const cached = await readStudioKvJson<SignedEmbedPayload>(cacheKey);
    if (cached && cached.widget?.id === widgetId) {
      return cached;
    }
  }

  // Fetch parent profile handle via RLS
  const { data: profileRow } = await supabase
    .from("social_tracker_profiles")
    .select("handle, is_public, show_gsc_publicly")
    .eq("id", widget.profile_id)
    .eq("is_public", true)
    .maybeSingle();

  if (!profileRow?.handle) return null;

  const fullPublic = await loadPublicTrackerProfileByHandle(profileRow.handle);
  if (!fullPublic) return null;

  // Apply user's customized platform filter cleanly
  const selectedSet = new Set(
    (widget.selected_platforms || []).map((p) => p.trim().toLowerCase()).filter(Boolean),
  );
  const visibleAccounts =
    selectedSet.size > 0
      ? fullPublic.accounts.filter((a) => selectedSet.has(a.platformId))
      : fullPublic.accounts;
  const visibleAccountIds = new Set(visibleAccounts.map((a) => a.id));
  const visibleSnapshots = fullPublic.snapshots.filter((s) =>
    visibleAccountIds.has(s.accountId),
  );
  const includeGsc = Boolean(widget.include_gsc && fullPublic.profile.showGscPublicly);
  const visibleGsc = includeGsc ? fullPublic.gscSnapshots : [];

  // Recompute exact summary scoped ONLY to the platforms transferred into this widget
  const accountRowsForMath: SocialTrackerAccountRow[] = visibleAccounts.map((a) => ({
    id: a.id,
    profile_id: widget.profile_id,
    user_id: "",
    platform_id: a.platformId,
    account_handle: a.accountHandle,
    display_label: a.displayLabel,
    profile_url: a.profileUrl,
    feed_url: "",
    studio_integration_id: null,
    verification_tier: a.verificationTier,
    ownership_verified: a.ownershipVerified,
    challenge_token: "",
    is_public_visible: true,
    baseline_date: a.baselineDate,
    baseline_metrics_json: a.baselineMetrics,
    baseline_proof_url: a.baselineProofUrl,
    current_metrics_json: a.currentMetrics,
    latest_proof_url: a.latestProofUrl,
    targets_json: a.targets,
    authority_score: a.authorityScore,
    momentum_score: a.momentumScore,
    linked_playbook_slug: a.linkedPlaybookSlug,
    last_synced_at: a.lastSyncedAt,
    sync_status: "ok",
    sync_error: "",
    sort_order: 0,
    created_at: "",
    updated_at: "",
  }));

  const snapshotRowsForMath: SocialTrackerSnapshotRow[] = visibleSnapshots.map((s) => ({
    id: s.id,
    account_id: s.accountId,
    profile_id: widget.profile_id,
    user_id: "",
    snapshot_date: s.snapshotDate,
    metrics_json: s.metrics,
    authority_score: s.authorityScore,
    momentum_score: s.momentumScore,
    verification_tier: s.verificationTier,
    source: s.source,
    proof_url: s.proofUrl,
    proof_sha256: s.proofSha256,
    anomaly_flag: s.anomalyFlag,
    anomaly_reason: s.anomalyReason,
    previous_hash: "",
    row_sha256: s.rowSha256,
    note: s.note,
    created_at: "",
  }));

  const gscRowsForMath: SocialTrackerGscSnapshotRow[] = visibleGsc.map((g) => ({
    id: "",
    profile_id: widget.profile_id,
    user_id: "",
    site_id: "",
    property_url: "",
    snapshot_date: g.snapshotDate,
    window_days: g.windowDays,
    clicks: g.clicks,
    impressions: g.impressions,
    ctr: g.ctr,
    avg_position: g.avgPosition,
    top_queries_json: [],
    top_pages_json: [],
    is_baseline: g.isBaseline,
    previous_hash: "",
    row_sha256: g.rowSha256,
    created_at: "",
  }));

  const scopedSummary = computeUnifiedGrowthSummary({
    accounts: accountRowsForMath,
    gscLatest: gscRowsForMath[0] ?? null,
    logsLast30d: fullPublic.logs.length,
    currentMonthlyReferrals: fullPublic.profile.currentMonthlyReferrals,
    monthlyReferralGoal: fullPublic.profile.monthlyReferralGoal,
    ledgerIntegrityValid: fullPublic.summary.ledgerIntegrityValid,
  });

  const allSeries = buildCombinedTimeSeries({
    accounts: accountRowsForMath,
    snapshots: snapshotRowsForMath,
    gscSnapshots: gscRowsForMath,
  });
  const rangedSeries = filterSeriesByRange(allSeries, effectiveRange);

  const perPlatformDaily: Record<string, PlatformDailyRow[]> = {};
  for (const acct of visibleAccounts) {
    const spec = PLATFORM_RUBRIC_MAP[acct.platformId];
    const basePrimary = Number(acct.baselineMetrics[spec.primaryMetricKey] ?? 0);
    const fullDaily = buildPlatformDailyRows({
      platformId: acct.platformId,
      baselinePrimary: basePrimary,
      snapshots: visibleSnapshots.filter((s) => s.accountId === acct.id),
    });
    perPlatformDaily[acct.platformId] = filterSeriesByRange(fullDaily, effectiveRange);
  }

  const ledgerHeadSha256 =
    visibleSnapshots[0]?.rowSha256 ||
    visibleGsc[0]?.rowSha256 ||
    "GENESIS";

  const canonicalProofUrl = `https://doitwithai.tools/social-tracker/${fullPublic.profile.handle}`;
  const generatedAt = new Date().toISOString();
  const signInput = [
    widget.id,
    fullPublic.profile.handle,
    ledgerHeadSha256,
    String(scopedSummary.unifiedAuthorityScore),
    String(scopedSummary.unifiedMomentumScore),
    String(scopedSummary.totalAudience),
    generatedAt.slice(0, 16),
  ].join("|");
  const signatureHmacSha256 = await signEmbedPayloadHmac(
    signInput,
    getEmbedSigningSecret(),
  );

  // Attach verified Content Authority (PCA + recent public ca_receipts) when available
  const [{ data: pcaRow }, { data: recentCaRows }] = await Promise.all([
    supabase
      .from("pca_profiles")
      .select("pca_score, is_provisional, verified_works_count, verified_hours_total, effort_streak_days")
      .eq("profile_id", widget.profile_id)
      .eq("is_public", true)
      .maybeSingle(),
    supabase
      .from("ca_receipts")
      .select("receipt_code, platform, title, ca_score, verification_tier, created_at")
      .eq("profile_id", widget.profile_id)
      .eq("is_public", true)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const contentAuthority = pcaRow
    ? {
        pcaScore: Math.round(Number(pcaRow.pca_score ?? 62)),
        isProvisional: Boolean(pcaRow.is_provisional),
        verifiedWorksCount: Number(pcaRow.verified_works_count ?? 0),
        verifiedHoursTotal: Number(pcaRow.verified_hours_total ?? 0),
        effortStreakDays: Number(pcaRow.effort_streak_days ?? 0),
        recentReceipts: (recentCaRows || []).map((r) => ({
          receiptCode: String(r.receipt_code),
          platform: String(r.platform),
          title: String(r.title),
          caScore: Number(r.ca_score),
          verificationTier: String(r.verification_tier),
          createdAt: String(r.created_at),
        })),
      }
    : null;

  const payload: SignedEmbedPayload = {
    schemaVersion: "doitwithai-embed-v1",
    generatedAt,
    widget: {
      id: widget.id,
      name: widget.name,
      layout: widget.layout,
      theme: widget.theme,
      defaultRange: effectiveRange,
      defaultScale: widget.default_scale,
      includeCombined: widget.include_combined,
      includeGsc,
      includeDailyTable: widget.include_daily_table,
      includeRubric: widget.include_rubric,
      showVerifyButton: widget.show_verify_button,
      allowedDomains: widget.allowed_domains || [],
    },
    profile: {
      handle: fullPublic.profile.handle,
      displayName: fullPublic.profile.displayName,
      headline: fullPublic.profile.headline,
      websiteUrl: fullPublic.profile.websiteUrl,
      seasonYear: fullPublic.profile.seasonYear,
      canonicalProofUrl,
      ledgerJsonUrl: `https://doitwithai.tools/api/social-tracker/${fullPublic.profile.handle}/ledger.json`,
      ledgerCsvUrl: `https://doitwithai.tools/api/social-tracker/${fullPublic.profile.handle}/ledger.csv`,
    },
    rankTier: classifyAuthorityRank(scopedSummary.unifiedAuthorityScore),
    summary: scopedSummary,
    accounts: visibleAccounts,
    series: rangedSeries,
    perPlatformDaily,
    gscSnapshots: visibleGsc,
    contentAuthority,
    verification: {
      ledgerIntegrityValid: fullPublic.summary.ledgerIntegrityValid,
      ledgerHeadSha256,
      signatureHmacSha256,
      issuedBy: "doitwithai.tools",
    },
  };

  await writeStudioKvJson(cacheKey, payload, EMBED_CACHE_TTL_SEC);
  return payload;
}
