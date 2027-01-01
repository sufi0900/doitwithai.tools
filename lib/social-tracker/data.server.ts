import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabasePublicClient } from "@/lib/supabase/server";
import {
  uploadStudioMediaToR2,
  validateStudioMediaUpload,
} from "@/lib/studio/media-storage.server";
import {
  PLATFORM_RUBRIC_MAP,
  buildDefaultTargets,
  sanitizeMetricsMap,
} from "./platforms";
import {
  buildCombinedTimeSeries,
  computeGscSnapshotChainHash,
  computePlatformScores,
  computeSnapshotChainHash,
  computeUnifiedGrowthSummary,
  detectSnapshotAnomalies,
  sha256Hex,
  verifyAccountLedgerChain,
} from "./scoring";
import type {
  GrowthMetricsMap,
  PublicTrackerProfilePayload,
  SnapshotSource,
  SocialPlatformId,
  SocialTrackerAccountRow,
  SocialTrackerFaqRow,
  SocialTrackerGscSnapshotRow,
  SocialTrackerLogRow,
  SocialTrackerProfileRow,
  SocialTrackerSnapshotRow,
  VerificationTier,
} from "./types";

const HANDLE_RE = /^[a-z0-9][a-z0-9-]{1,46}[a-z0-9]$/;
const RESERVED_HANDLES = new Set([
  "admin",
  "api",
  "studio",
  "auth",
  "login",
  "signup",
  "pricing",
  "tools",
  "blog",
  "verify",
  "ledger",
  "badge",
  "support",
  "help",
  "about",
  "contact",
  "privacy",
  "terms",
]);

export function normalizePublicHandle(raw: string): string {
  return (raw || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}

export function validatePublicHandle(raw: string): {
  ok: boolean;
  handle: string;
  reason?: string;
} {
  const handle = normalizePublicHandle(raw);
  if (!HANDLE_RE.test(handle)) {
    return {
      ok: false,
      handle,
      reason:
        "Handle must be 3–48 lowercase letters, numbers, or hyphens (starting and ending with a letter or number).",
    };
  }
  if (RESERVED_HANDLES.has(handle)) {
    return {
      ok: false,
      handle,
      reason: `The handle "${handle}" is reserved. Choose another unique handle.`,
    };
  }
  return { ok: true, handle };
}

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function isValidSnapshotDate(raw: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return false;
  const ts = Date.parse(`${raw}T00:00:00Z`);
  if (!Number.isFinite(ts)) return false;
  const minTs = Date.parse("2020-01-01T00:00:00Z");
  const maxTs = Date.now() + 86_400_000 * 2;
  return ts >= minTs && ts <= maxTs;
}

export async function loadAuthenticatedGrowthWorkspace(params: {
  supabase: SupabaseClient;
  userId: string;
  siteId?: string | null;
  historyDays?: number; // -1 = unlimited
}) {
  const { supabase, userId, siteId } = params;

  // Load all user profiles to support multi-site workspaces cleanly
  const { data: allProfiles } = await supabase
    .from("social_tracker_profiles")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  const profiles = (allProfiles || []) as SocialTrackerProfileRow[];
  let profile: SocialTrackerProfileRow | null = null;
  if (siteId) {
    // STRICT MULTI-SITE ISOLATION: Never fall back to another website's Growth profile!
    profile = profiles.find((p) => p.site_id === siteId) ?? null;
  } else {
    profile = profiles.find((p) => p.site_id === null) ?? profiles[0] ?? null;
  }

  // Also list connected Studio integrations for the active site (never exposing encrypted_credentials!)
  let studioIntegrations: Array<{
    id: string;
    provider: string;
    status: string;
    account_label: string | null;
    site_url: string | null;
    last_synced_at: string | null;
  }> = [];
  if (siteId) {
    const { data: integRows } = await supabase
      .from("studio_site_integrations")
      .select("id, provider, status, account_label, site_url, last_synced_at")
      .eq("user_id", userId)
      .eq("site_id", siteId)
      .eq("status", "connected");
    studioIntegrations = (integRows || []) as typeof studioIntegrations;
  }

  if (!profile) {
    return {
      profile: null,
      profiles,
      accounts: [] as SocialTrackerAccountRow[],
      snapshots: [] as SocialTrackerSnapshotRow[],
      gscSnapshots: [] as SocialTrackerGscSnapshotRow[],
      logs: [] as SocialTrackerLogRow[],
      faqs: [] as SocialTrackerFaqRow[],
      studioIntegrations,
      summary: computeUnifiedGrowthSummary({
        accounts: [],
        gscLatest: null,
        logsLast30d: 0,
        currentMonthlyReferrals: 0,
        monthlyReferralGoal: 1000,
      }),
      series: [],
    };
  }

  const cutoffDate =
    typeof params.historyDays === "number" && params.historyDays > 0
      ? new Date(Date.now() - params.historyDays * 86_400_000)
          .toISOString()
          .slice(0, 10)
      : null;

  let snapQuery = supabase
    .from("social_tracker_snapshots")
    .select("*")
    .eq("profile_id", profile.id)
    .eq("user_id", userId)
    .order("snapshot_date", { ascending: false })
    .limit(500);
  if (cutoffDate) {
    snapQuery = snapQuery.gte("snapshot_date", cutoffDate);
  }

  let gscQuery = supabase
    .from("social_tracker_gsc_snapshots")
    .select("*")
    .eq("profile_id", profile.id)
    .eq("user_id", userId)
    .order("snapshot_date", { ascending: false })
    .limit(180);
  if (cutoffDate) {
    gscQuery = gscQuery.gte("snapshot_date", cutoffDate);
  }

  const [acctRes, snapRes, gscRes, logRes, faqRes] = await Promise.all([
    supabase
      .from("social_tracker_accounts")
      .select("*")
      .eq("profile_id", profile.id)
      .eq("user_id", userId)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    snapQuery,
    gscQuery,
    supabase
      .from("social_tracker_logs")
      .select("*")
      .eq("profile_id", profile.id)
      .eq("user_id", userId)
      .order("published_at", { ascending: false })
      .limit(60),
    supabase
      .from("social_tracker_faqs")
      .select("*")
      .eq("profile_id", profile.id)
      .eq("user_id", userId)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(40),
  ]);

  const accounts = (acctRes.data || []) as SocialTrackerAccountRow[];
  const snapshots = (snapRes.data || []) as SocialTrackerSnapshotRow[];
  const gscSnapshots = (gscRes.data || []) as SocialTrackerGscSnapshotRow[];
  const logs = (logRes.data || []) as SocialTrackerLogRow[];
  const faqs = (faqRes.data || []) as SocialTrackerFaqRow[];

  const thirtyDaysAgoMs = Date.now() - 30 * 86_400_000;
  const logsLast30d = logs.filter(
    (l) => Date.parse(l.published_at) >= thirtyDaysAgoMs,
  ).length;

  const summary = computeUnifiedGrowthSummary({
    accounts,
    gscLatest: gscSnapshots[0] ?? null,
    logsLast30d,
    currentMonthlyReferrals: profile.current_monthly_referrals,
    monthlyReferralGoal: profile.monthly_referral_goal,
  });

  const series = buildCombinedTimeSeries({
    accounts,
    snapshots,
    gscSnapshots,
  });

  return {
    profile,
    profiles,
    accounts,
    snapshots,
    gscSnapshots,
    logs,
    faqs,
    studioIntegrations,
    summary,
    series,
  };
}

/**
 * Appends or updates a date-keyed SHA-256 hash-chained snapshot for a social account
 * and recomputes the account's live Authority & Momentum scores.
 */
export async function appendVerifiedAccountSnapshot(params: {
  supabase: SupabaseClient;
  userId: string;
  account: SocialTrackerAccountRow;
  snapshotDate: string;
  metricsPatch: GrowthMetricsMap;
  mergeExisting?: boolean;
  verificationTier: VerificationTier;
  ownershipVerified?: boolean;
  source: SnapshotSource;
  proofUrl?: string;
  proofSha256?: string;
  note?: string;
  resolvedHandle?: string;
  resolvedProfileUrl?: string;
}): Promise<{
  snapshot: SocialTrackerSnapshotRow;
  account: SocialTrackerAccountRow;
}> {
  const { supabase, userId, account, snapshotDate } = params;
  const sanitizedPatch = sanitizeMetricsMap(
    account.platform_id,
    params.metricsPatch,
  );
  const mergedMetrics: GrowthMetricsMap =
    params.mergeExisting !== false
      ? {
          ...(account.current_metrics_json || {}),
          ...sanitizedPatch,
        }
      : sanitizedPatch;

  // Fetch previous snapshot strictly before `snapshotDate` for hash chaining & anomaly checks
  const { data: prevRows } = await supabase
    .from("social_tracker_snapshots")
    .select("*")
    .eq("account_id", account.id)
    .eq("user_id", userId)
    .lt("snapshot_date", snapshotDate)
    .order("snapshot_date", { ascending: false })
    .limit(1);

  const prevSnap = (prevRows?.[0] ?? null) as SocialTrackerSnapshotRow | null;
  const previousHash = prevSnap?.row_sha256 || "GENESIS";

  // Count snapshots in last 30 days for consistency factor
  const thirtyDaysAgo = new Date(Date.now() - 30 * 86_400_000)
    .toISOString()
    .slice(0, 10);
  const { count: recentCount } = await supabase
    .from("social_tracker_snapshots")
    .select("id", { count: "exact", head: true })
    .eq("account_id", account.id)
    .eq("user_id", userId)
    .gte("snapshot_date", thirtyDaysAgo);

  const hasBaseline =
    account.baseline_metrics_json &&
    Object.keys(account.baseline_metrics_json).length > 0;
  const effectiveBaseline = hasBaseline
    ? account.baseline_metrics_json
    : mergedMetrics;
  const effectiveBaselineDate = hasBaseline
    ? account.baseline_date
    : snapshotDate;

  const daysElapsed = prevSnap
    ? Math.max(
        1,
        Math.round(
          (Date.parse(`${snapshotDate}T00:00:00Z`) -
            Date.parse(`${prevSnap.snapshot_date}T00:00:00Z`)) /
            86_400_000,
        ),
      )
    : 1;

  const anomaly =
    params.verificationTier === "api_verified"
      ? { flagged: false, reason: "" }
      : detectSnapshotAnomalies({
          platformId: account.platform_id,
          previousMetrics: prevSnap?.metrics_json ?? null,
          nextMetrics: mergedMetrics,
          daysElapsed,
        });

  const scored = computePlatformScores({
    platformId: account.platform_id,
    currentMetrics: mergedMetrics,
    baselineMetrics: effectiveBaseline,
    targets:
      Object.keys(account.targets_json || {}).length > 0
        ? account.targets_json
        : buildDefaultTargets(account.platform_id),
    recentSnapshots30d: (recentCount ?? 0) + 1,
  });

  const rowSha256 = await computeSnapshotChainHash({
    previousHash,
    accountId: account.id,
    snapshotDate,
    metrics: mergedMetrics,
    verificationTier: params.verificationTier,
    proofSha256: params.proofSha256 || "",
  });

  const { data: savedSnap, error: snapErr } = await supabase
    .from("social_tracker_snapshots")
    .upsert(
      {
        account_id: account.id,
        profile_id: account.profile_id,
        user_id: userId,
        snapshot_date: snapshotDate,
        metrics_json: mergedMetrics,
        authority_score: scored.authorityScore,
        momentum_score: scored.momentumScore,
        verification_tier: params.verificationTier,
        source: params.source,
        proof_url: params.proofUrl || "",
        proof_sha256: params.proofSha256 || "",
        anomaly_flag: anomaly.flagged,
        anomaly_reason: anomaly.reason,
        previous_hash: previousHash,
        row_sha256: rowSha256,
        note: (params.note || "").trim().slice(0, 400),
      },
      { onConflict: "account_id,snapshot_date" },
    )
    .select("*")
    .single();

  if (snapErr || !savedSnap) {
    throw new Error(snapErr?.message || "Failed to persist snapshot.");
  }

  const nowIso = new Date().toISOString();
  const { data: updatedAccount, error: acctErr } = await supabase
    .from("social_tracker_accounts")
    .update({
      ...(params.resolvedHandle ? { account_handle: params.resolvedHandle } : {}),
      ...(params.resolvedProfileUrl ? { profile_url: params.resolvedProfileUrl } : {}),
      verification_tier: params.verificationTier,
      ownership_verified:
        params.ownershipVerified !== undefined
          ? params.ownershipVerified
          : account.ownership_verified,
      baseline_date: effectiveBaselineDate,
      baseline_metrics_json: effectiveBaseline,
      ...(!hasBaseline && params.proofUrl
        ? { baseline_proof_url: params.proofUrl }
        : {}),
      current_metrics_json: mergedMetrics,
      ...(params.proofUrl ? { latest_proof_url: params.proofUrl } : {}),
      authority_score: scored.authorityScore,
      momentum_score: scored.momentumScore,
      last_synced_at: nowIso,
      sync_status: "ok",
      sync_error: "",
      updated_at: nowIso,
    })
    .eq("id", account.id)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (acctErr || !updatedAccount) {
    throw new Error(acctErr?.message || "Failed to update account scores.");
  }

  return {
    snapshot: savedSnap as SocialTrackerSnapshotRow,
    account: updatedAccount as SocialTrackerAccountRow,
  };
}

/**
 * Persists a verified Google Search Console snapshot with SHA-256 chain integrity.
 */
export async function appendVerifiedGscSnapshot(params: {
  supabase: SupabaseClient;
  userId: string;
  profileId: string;
  siteId: string;
  propertyUrl: string;
  snapshotDate: string;
  windowDays: 7 | 28 | 90;
  clicks: number;
  impressions: number;
  ctr: number;
  avgPosition: number;
  topQueries: Array<{
    query: string;
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  }>;
  topPages: Array<{
    page: string;
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  }>;
}): Promise<SocialTrackerGscSnapshotRow> {
  const { supabase, userId, profileId, propertyUrl, snapshotDate, windowDays } = params;

  const { data: prevRows } = await supabase
    .from("social_tracker_gsc_snapshots")
    .select("row_sha256")
    .eq("profile_id", profileId)
    .eq("property_url", propertyUrl)
    .eq("window_days", windowDays)
    .lt("snapshot_date", snapshotDate)
    .order("snapshot_date", { ascending: false })
    .limit(1);

  const previousHash = prevRows?.[0]?.row_sha256 || "GENESIS";
  const isBaseline = previousHash === "GENESIS";

  const rowSha256 = await computeGscSnapshotChainHash({
    previousHash,
    profileId,
    propertyUrl,
    snapshotDate,
    windowDays,
    clicks: Math.max(0, Math.round(params.clicks)),
    impressions: Math.max(0, Math.round(params.impressions)),
    ctr: Math.min(1, Math.max(0, params.ctr)),
    avgPosition: Math.max(0, params.avgPosition),
  });

  const { data, error } = await supabase
    .from("social_tracker_gsc_snapshots")
    .upsert(
      {
        profile_id: profileId,
        user_id: userId,
        site_id: params.siteId,
        property_url: propertyUrl,
        snapshot_date: snapshotDate,
        window_days: windowDays,
        clicks: Math.max(0, Math.round(params.clicks)),
        impressions: Math.max(0, Math.round(params.impressions)),
        ctr: Math.min(1, Math.max(0, params.ctr)),
        avg_position: Math.max(0, Math.round(params.avgPosition * 100) / 100),
        top_queries_json: params.topQueries.slice(0, 15),
        top_pages_json: params.topPages.slice(0, 15),
        is_baseline: isBaseline,
        previous_hash: previousHash,
        row_sha256: rowSha256,
      },
      { onConflict: "profile_id,property_url,snapshot_date,window_days" },
    )
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to save GSC snapshot.");
  }
  return data as SocialTrackerGscSnapshotRow;
}

/**
 * Validates binary magic bytes (PNG/JPEG/WebP only, SVG forbidden, max 3 MB),
 * hashes the image with SHA-256, and uploads it to Cloudflare R2 (`growth-proof`).
 */
export async function uploadGrowthProofScreenshot(params: {
  userId: string;
  siteId?: string | null;
  dataUrl: string;
}): Promise<{ proofUrl: string; proofSha256: string; sizeBytes: number }> {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/.exec(
    (params.dataUrl || "").trim(),
  );
  if (!match) {
    throw new Error("Invalid proof image format. Upload a PNG, JPEG, or WebP screenshot.");
  }
  const mimeType = match[1]!.toLowerCase();
  const base64 = match[2]!;
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }

  const check = validateStudioMediaUpload({
    mimeType,
    sizeBytes: bytes.byteLength,
    bytes,
    allowSvg: false,
    maxBytes: 3 * 1024 * 1024, // 3 MB strict cap
  });
  if ("reason" in check) {
    throw new Error(check.reason);
  }

  const proofSha256 = await sha256Hex(bytes);
  const uploaded = await uploadStudioMediaToR2({
    userId: params.userId,
    siteId: params.siteId || undefined,
    kind: "growth-proof",
    mimeType: check.normalizedMime,
    bytes,
  });

  if (!uploaded.publicUrl) {
    throw new Error("Proof image storage (R2) is temporarily unavailable.");
  }

  return {
    proofUrl: uploaded.publicUrl,
    proofSha256,
    sizeBytes: bytes.byteLength,
  };
}

/**
 * Loads a public verifiable tracker profile strictly through the anon RLS client.
 * Returns a zero-leak PublicTrackerProfilePayload (never leaks user_id, tokens, emails, or private accounts).
 */
export async function loadPublicTrackerProfileByHandle(
  rawHandle: string,
): Promise<PublicTrackerProfilePayload | null> {
  const handle = normalizePublicHandle(rawHandle);
  if (!handle) return null;

  const supabase = createSupabasePublicClient();
  if (!supabase) return null;

  const { data: profileRow, error } = await supabase
    .from("social_tracker_profiles")
    .select(
      "id, handle, display_name, headline, bio, founder_story, website_url, is_public, show_gsc_publicly, season_year, monthly_referral_goal, current_monthly_referrals, wayback_baseline_url, wayback_latest_url, updated_at",
    )
    .eq("handle", handle)
    .eq("is_public", true)
    .maybeSingle();

  if (error || !profileRow) return null;

  const [acctRes, snapRes, gscRes, logRes, faqRes] = await Promise.all([
    supabase
      .from("social_tracker_accounts")
      .select(
        "id, profile_id, platform_id, account_handle, display_label, profile_url, verification_tier, ownership_verified, is_public_visible, baseline_date, baseline_metrics_json, baseline_proof_url, current_metrics_json, latest_proof_url, targets_json, authority_score, momentum_score, linked_playbook_slug, last_synced_at, sort_order",
      )
      .eq("profile_id", profileRow.id)
      .eq("is_public_visible", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("social_tracker_snapshots")
      .select(
        "id, account_id, profile_id, snapshot_date, metrics_json, authority_score, momentum_score, verification_tier, source, proof_url, proof_sha256, anomaly_flag, anomaly_reason, previous_hash, row_sha256, note, created_at",
      )
      .eq("profile_id", profileRow.id)
      .order("snapshot_date", { ascending: false })
      .limit(500),
    profileRow.show_gsc_publicly
      ? supabase
          .from("social_tracker_gsc_snapshots")
          .select(
            "snapshot_date, window_days, clicks, impressions, ctr, avg_position, is_baseline, row_sha256",
          )
          .eq("profile_id", profileRow.id)
          .order("snapshot_date", { ascending: false })
          .limit(120)
      : Promise.resolve({ data: [] }),
    supabase
      .from("social_tracker_logs")
      .select(
        "id, platform_id, entry_type, title, what_i_tested, key_takeaway, metric_impact, proof_url, linked_blog_url, linked_social_url, published_at",
      )
      .eq("profile_id", profileRow.id)
      .eq("is_published", true)
      .order("published_at", { ascending: false })
      .limit(40),
    supabase
      .from("social_tracker_faqs")
      .select(
        "id, platform_id, question, answer, learned_date, linked_blog_url",
      )
      .eq("profile_id", profileRow.id)
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  const accounts = (acctRes.data || []) as SocialTrackerAccountRow[];
  const snapshots = (snapRes.data || []) as SocialTrackerSnapshotRow[];
  const gscSnapshots = (gscRes.data || []) as SocialTrackerGscSnapshotRow[];
  const logs = (logRes.data || []) as SocialTrackerLogRow[];
  const faqs = (faqRes.data || []) as SocialTrackerFaqRow[];

  const accountMap = new Map<string, SocialTrackerAccountRow>();
  for (const a of accounts) accountMap.set(a.id, a);

  // Verify cryptographic SHA-256 chain integrity per visible account
  let ledgerIntegrityValid = true;
  for (const acct of accounts) {
    const ordered = snapshots
      .filter((s) => s.account_id === acct.id)
      .sort((a, b) => a.snapshot_date.localeCompare(b.snapshot_date));
    if (ordered.length > 0) {
      const check = await verifyAccountLedgerChain(ordered);
      if (!check.valid) {
        ledgerIntegrityValid = false;
        break;
      }
    }
  }

  const thirtyDaysAgoMs = Date.now() - 30 * 86_400_000;
  const logsLast30d = logs.filter(
    (l) => Date.parse(l.published_at) >= thirtyDaysAgoMs,
  ).length;

  const summary = computeUnifiedGrowthSummary({
    accounts,
    gscLatest: gscSnapshots[0] ?? null,
    logsLast30d,
    currentMonthlyReferrals: profileRow.current_monthly_referrals,
    monthlyReferralGoal: profileRow.monthly_referral_goal,
    ledgerIntegrityValid,
  });

  const series = buildCombinedTimeSeries({
    accounts,
    snapshots,
    gscSnapshots,
  });

  return {
    profile: {
      handle: profileRow.handle,
      displayName: profileRow.display_name,
      headline: profileRow.headline,
      bio: profileRow.bio,
      founderStory: profileRow.founder_story,
      websiteUrl: profileRow.website_url,
      seasonYear: profileRow.season_year,
      showGscPublicly: profileRow.show_gsc_publicly,
      monthlyReferralGoal: profileRow.monthly_referral_goal,
      currentMonthlyReferrals: profileRow.current_monthly_referrals,
      waybackBaselineUrl: profileRow.wayback_baseline_url,
      waybackLatestUrl: profileRow.wayback_latest_url,
      updatedAt: profileRow.updated_at,
    },
    summary,
    accounts: accounts.map((acct) => {
      const scored = computePlatformScores({
        platformId: acct.platform_id,
        currentMetrics: acct.current_metrics_json || {},
        baselineMetrics: acct.baseline_metrics_json || {},
        targets:
          Object.keys(acct.targets_json || {}).length > 0
            ? acct.targets_json
            : buildDefaultTargets(acct.platform_id),
      });
      return {
        id: acct.id,
        platformId: acct.platform_id,
        accountHandle: acct.account_handle,
        displayLabel: acct.display_label || PLATFORM_RUBRIC_MAP[acct.platform_id].name,
        profileUrl: acct.profile_url,
        verificationTier: acct.verification_tier,
        ownershipVerified: acct.ownership_verified,
        baselineDate: acct.baseline_date,
        baselineMetrics: acct.baseline_metrics_json || {},
        currentMetrics: acct.current_metrics_json || {},
        targets:
          Object.keys(acct.targets_json || {}).length > 0
            ? acct.targets_json
            : buildDefaultTargets(acct.platform_id),
        authorityScore: Number(acct.authority_score ?? scored.authorityScore),
        momentumScore: Number(acct.momentum_score ?? scored.momentumScore),
        latestProofUrl: acct.latest_proof_url || "",
        baselineProofUrl: acct.baseline_proof_url || "",
        linkedPlaybookSlug: acct.linked_playbook_slug || "",
        lastSyncedAt: acct.last_synced_at,
        rubricBreakdown: scored.rubricBreakdown,
      };
    }),
    snapshots: snapshots
      .filter((s) => accountMap.has(s.account_id))
      .map((s) => ({
        id: s.id,
        accountId: s.account_id,
        platformId: accountMap.get(s.account_id)!.platform_id as SocialPlatformId,
        snapshotDate: s.snapshot_date,
        metrics: s.metrics_json || {},
        authorityScore: Number(s.authority_score ?? 0),
        momentumScore: Number(s.momentum_score ?? 0),
        verificationTier: s.verification_tier,
        source: s.source,
        proofUrl: s.proof_url || "",
        proofSha256: s.proof_sha256 || "",
        anomalyFlag: Boolean(s.anomaly_flag),
        anomalyReason: s.anomaly_reason || "",
        rowSha256: s.row_sha256,
        note: s.note || "",
      })),
    gscSnapshots: gscSnapshots.map((g) => ({
      snapshotDate: g.snapshot_date,
      windowDays: g.window_days,
      clicks: g.clicks,
      impressions: g.impressions,
      ctr: Number(g.ctr),
      avgPosition: Number(g.avg_position),
      isBaseline: Boolean(g.is_baseline),
      rowSha256: g.row_sha256,
    })),
    series,
    logs: logs.map((l) => ({
      id: l.id,
      platformId: l.platform_id,
      entryType: l.entry_type,
      title: l.title,
      whatITested: l.what_i_tested,
      keyTakeaway: l.key_takeaway,
      metricImpact: l.metric_impact,
      proofUrl: l.proof_url,
      linkedBlogUrl: l.linked_blog_url,
      linkedSocialUrl: l.linked_social_url,
      publishedAt: l.published_at,
    })),
    faqs: faqs.map((f) => ({
      id: f.id,
      platformId: f.platform_id,
      question: f.question,
      answer: f.answer,
      learnedDate: f.learned_date,
      linkedBlogUrl: f.linked_blog_url,
    })),
  };
}
