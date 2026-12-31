export type SocialPlatformId =
  | "linkedin"
  | "youtube"
  | "tiktok"
  | "pinterest"
  | "instagram"
  | "threads"
  | "facebook"
  | "bluesky"
  | "substack"
  | "medium"
  | "reddit"
  | "quora"
  | "hackernews"
  | "x";

export type VerificationTier =
  | "api_verified"
  | "ownership_feed_verified"
  | "identity_proof_audited"
  | "self_reported";

export type SnapshotSource =
  | "oauth_api"
  | "public_api"
  | "rss_feed"
  | "xlsx_import"
  | "proof_upload"
  | "manual";

export type AccountSyncStatus =
  | "idle"
  | "ok"
  | "needs_reconnect"
  | "rate_limited"
  | "error";

export type LogEntryType =
  | "experiment"
  | "algorithm_shift"
  | "skill_learned"
  | "milestone"
  | "gsc_win";

export type GrowthMetricsMap = Record<string, number>;

export interface PlatformKpiSpec {
  key: string;
  label: string;
  shortLabel: string;
  weight: number; // 0..100, sum across 5 KPIs = 100
  unit: "count" | "percent";
  maxRef: number; // Reference ceiling for log10 (count) or linear (percent)
  defaultTarget: number;
  isPrimaryAudience?: boolean;
  isReachMetric?: boolean;
  isEngagementMetric?: boolean;
  isOutputMetric?: boolean;
  apiFieldHint?: string;
}

export interface PlatformRubricSpec {
  id: SocialPlatformId;
  name: string;
  shortName: string;
  brandIconKey: string;
  color: string;
  defaultTier: VerificationTier;
  studioOAuthProvider: string | null;
  supportsLivePublicVerify: boolean;
  supportsRssFeed: boolean;
  supportsBioToken: boolean;
  profileUrlTemplate: string;
  handlePlaceholder: string;
  primaryMetricKey: string;
  primaryMetricLabel: string;
  reachMetricKey: string;
  reachMetricLabel: string;
  algorithmFocus2027: string;
  verificationHint: string;
  kpis: PlatformKpiSpec[];
}

export interface SocialTrackerProfileRow {
  id: string;
  user_id: string;
  site_id: string | null;
  handle: string;
  display_name: string;
  headline: string;
  bio: string;
  founder_story: string;
  website_url: string;
  is_public: boolean;
  show_gsc_publicly: boolean;
  season_year: number;
  monthly_referral_goal: number;
  current_monthly_referrals: number;
  wayback_baseline_url: string;
  wayback_latest_url: string;
  created_at: string;
  updated_at: string;
}

export interface SocialTrackerAccountRow {
  id: string;
  profile_id: string;
  user_id: string;
  platform_id: SocialPlatformId;
  account_handle: string;
  display_label: string;
  profile_url: string;
  feed_url: string;
  studio_integration_id: string | null;
  verification_tier: VerificationTier;
  ownership_verified: boolean;
  challenge_token: string;
  is_public_visible: boolean;
  baseline_date: string;
  baseline_metrics_json: GrowthMetricsMap;
  baseline_proof_url: string;
  current_metrics_json: GrowthMetricsMap;
  latest_proof_url: string;
  targets_json: GrowthMetricsMap;
  authority_score: number;
  momentum_score: number;
  linked_playbook_slug: string;
  last_synced_at: string | null;
  sync_status: AccountSyncStatus;
  sync_error: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface SocialTrackerSnapshotRow {
  id: string;
  account_id: string;
  profile_id: string;
  user_id: string;
  snapshot_date: string;
  metrics_json: GrowthMetricsMap;
  authority_score: number;
  momentum_score: number;
  verification_tier: VerificationTier;
  source: SnapshotSource;
  proof_url: string;
  proof_sha256: string;
  anomaly_flag: boolean;
  anomaly_reason: string;
  previous_hash: string;
  row_sha256: string;
  note: string;
  created_at: string;
}

export interface SocialTrackerGscSnapshotRow {
  id: string;
  profile_id: string;
  user_id: string;
  site_id: string;
  property_url: string;
  snapshot_date: string;
  window_days: number;
  clicks: number;
  impressions: number;
  ctr: number;
  avg_position: number;
  top_queries_json: Array<{
    query: string;
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  }>;
  top_pages_json: Array<{
    page: string;
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  }>;
  is_baseline: boolean;
  previous_hash: string;
  row_sha256: string;
  created_at: string;
}

export interface SocialTrackerLogRow {
  id: string;
  profile_id: string;
  user_id: string;
  platform_id: string;
  entry_type: LogEntryType;
  title: string;
  what_i_tested: string;
  key_takeaway: string;
  metric_impact: string;
  proof_url: string;
  linked_blog_url: string;
  linked_social_url: string;
  is_published: boolean;
  published_at: string;
  created_at: string;
}

export interface SocialTrackerFaqRow {
  id: string;
  profile_id: string;
  user_id: string;
  platform_id: string;
  question: string;
  answer: string;
  learned_date: string;
  linked_blog_url: string;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface PlatformKpiBreakdownItem {
  key: string;
  label: string;
  shortLabel: string;
  weight: number;
  unit: "count" | "percent";
  current: number;
  baseline: number;
  delta: number;
  target: number;
  score: number; // 0..100
  weightedContribution: number;
}

export interface PlatformScoreResult {
  authorityScore: number;
  momentumScore: number;
  fgiRaw: number;
  primaryCurrent: number;
  primaryBaseline: number;
  primaryDelta: number;
  reachCurrent: number;
  rubricBreakdown: PlatformKpiBreakdownItem[];
}

export interface UnifiedGrowthSummary {
  unifiedAuthorityScore: number;
  unifiedMomentumScore: number;
  socialAuthorityScore: number;
  socialMomentumScore: number;
  gscOrganicScore: number | null;
  consistencyScore: number;
  funnelImpactScore: number;
  verificationCoveragePct: number;
  totalAudience: number;
  totalAudienceBaseline: number;
  totalAudienceDelta: number;
  totalMonthlyReach: number;
  connectedPlatformsCount: number;
  verifiedPlatformsCount: number;
  tierCounts: Record<VerificationTier, number>;
  ledgerIntegrityValid: boolean;
}

export interface CombinedSeriesPoint {
  date: string;
  socialAudience: number;
  socialAudienceDelta: number;
  dailyDelta: number;
  socialAuthority: number;
  socialMomentum: number;
  gscClicks: number | null;
  gscImpressions: number | null;
}

export type GrowthTimeRange = "7d" | "30d" | "90d" | "365d" | "all";
export type EmbedLayout = "full" | "compact" | "card";
export type EmbedTheme = "auto" | "light" | "dark";

export interface AuthorityRankTier {
  id: "day_1_builder" | "emerging_creator" | "rising_authority" | "established_authority" | "category_leader";
  label: string;
  minScore: number;
  maxScore: number;
  tone: "slate" | "blue" | "indigo" | "emerald" | "amber";
  summary: string;
}

export interface SocialTrackerEmbedRow {
  id: string;
  profile_id: string;
  user_id: string;
  name: string;
  selected_platforms: string[];
  include_combined: boolean;
  include_gsc: boolean;
  include_daily_table: boolean;
  include_rubric: boolean;
  show_verify_button: boolean;
  default_range: GrowthTimeRange;
  default_scale: "absolute" | "delta";
  theme: EmbedTheme;
  layout: EmbedLayout;
  allowed_domains: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PlatformDailyRow {
  date: string;
  primary: number;
  dailyDelta: number;
  cumulativeDelta: number;
  authorityScore: number;
  momentumScore: number;
  verificationTier: VerificationTier;
  anomalyFlag: boolean;
  rowSha256: string;
  proofUrl: string;
}

/** Strict zero-leak HMAC-signed public widget DTO */
export interface SignedEmbedPayload {
  schemaVersion: "doitwithai-embed-v1";
  generatedAt: string;
  widget: {
    id: string;
    name: string;
    layout: EmbedLayout;
    theme: EmbedTheme;
    defaultRange: GrowthTimeRange;
    defaultScale: "absolute" | "delta";
    includeCombined: boolean;
    includeGsc: boolean;
    includeDailyTable: boolean;
    includeRubric: boolean;
    showVerifyButton: boolean;
    allowedDomains: string[];
  };
  profile: {
    handle: string;
    displayName: string;
    headline: string;
    websiteUrl: string;
    seasonYear: number;
    canonicalProofUrl: string;
    ledgerJsonUrl: string;
    ledgerCsvUrl: string;
  };
  rankTier: AuthorityRankTier;
  summary: UnifiedGrowthSummary;
  accounts: PublicTrackerProfilePayload["accounts"];
  series: CombinedSeriesPoint[];
  perPlatformDaily: Record<string, PlatformDailyRow[]>;
  gscSnapshots: PublicTrackerProfilePayload["gscSnapshots"];
  contentAuthority?: {
    pcaScore: number;
    isProvisional: boolean;
    verifiedWorksCount: number;
    verifiedHoursTotal: number;
    effortStreakDays: number;
    recentReceipts: Array<{
      receiptCode: string;
      platform: string;
      title: string;
      caScore: number;
      verificationTier: string;
      createdAt: string;
    }>;
  } | null;
  verification: {
    ledgerIntegrityValid: boolean;
    ledgerHeadSha256: string;
    signatureHmacSha256: string;
    issuedBy: "doitwithai.tools";
  };
}

export interface AnomalyCheckResult {
  flagged: boolean;
  reason: string;
}

/** Strict zero-leak public DTO (never exposes user_id, site_id, tokens, or emails) */
export interface PublicTrackerProfilePayload {
  profile: {
    handle: string;
    displayName: string;
    headline: string;
    bio: string;
    founderStory: string;
    websiteUrl: string;
    seasonYear: number;
    showGscPublicly: boolean;
    monthlyReferralGoal: number;
    currentMonthlyReferrals: number;
    waybackBaselineUrl: string;
    waybackLatestUrl: string;
    updatedAt: string;
  };
  summary: UnifiedGrowthSummary;
  accounts: Array<{
    id: string;
    platformId: SocialPlatformId;
    accountHandle: string;
    displayLabel: string;
    profileUrl: string;
    verificationTier: VerificationTier;
    ownershipVerified: boolean;
    baselineDate: string;
    baselineMetrics: GrowthMetricsMap;
    currentMetrics: GrowthMetricsMap;
    targets: GrowthMetricsMap;
    authorityScore: number;
    momentumScore: number;
    latestProofUrl: string;
    baselineProofUrl: string;
    linkedPlaybookSlug: string;
    lastSyncedAt: string | null;
    rubricBreakdown: PlatformKpiBreakdownItem[];
  }>;
  snapshots: Array<{
    id: string;
    accountId: string;
    platformId: SocialPlatformId;
    snapshotDate: string;
    metrics: GrowthMetricsMap;
    authorityScore: number;
    momentumScore: number;
    verificationTier: VerificationTier;
    source: SnapshotSource;
    proofUrl: string;
    proofSha256: string;
    anomalyFlag: boolean;
    anomalyReason: string;
    rowSha256: string;
    note: string;
  }>;
  gscSnapshots: Array<{
    snapshotDate: string;
    windowDays: number;
    clicks: number;
    impressions: number;
    ctr: number;
    avgPosition: number;
    isBaseline: boolean;
    rowSha256: string;
  }>;
  series: CombinedSeriesPoint[];
  logs: Array<{
    id: string;
    platformId: string;
    entryType: LogEntryType;
    title: string;
    whatITested: string;
    keyTakeaway: string;
    metricImpact: string;
    proofUrl: string;
    linkedBlogUrl: string;
    linkedSocialUrl: string;
    publishedAt: string;
  }>;
  faqs: Array<{
    id: string;
    platformId: string;
    question: string;
    answer: string;
    learnedDate: string;
    linkedBlogUrl: string;
  }>;
}
