export type PlanTierId = "free" | "pro_creator" | "pro_plus";

export type AuthorVoiceStance =
  | "Direct & Technical"
  | "Practical Step-by-Step"
  | "Contrarian Founder"
  | "Editorial & Analytical";

export interface AuthorAuthorityProfile {
  authorName?: string;
  authorRole?: string;
  experienceAngle?: string;
  voiceStance?: AuthorVoiceStance;
}

export interface StudioSocialProfile {
  platform: string;
  handleOrUrl: string;
  bio?: string;
}

export interface ConnectedStudioSite {
  id: string;
  name: string;
  url: string;
  niche: string;
  audience: string;
  primaryGoal: string;
  brandColorHex: string;
  logoUrl?: string;
  logoDataUrl?: string;
  brandIconUrl?: string;
  brandIconDataUrl?: string;
  sourceType: "external-url" | "website-builder" | "brand-profile";
  socialProfiles?: StudioSocialProfile[];
  isolatedSubdomain?: string;
  customCname?: string | null;
  builderProjectId?: string;
  installedToolSlugs?: string[];
  coreOfferSummary?: string;
  businessModel?: string;
  detectedContentPillars?: string[];
  declaredCompetitorDomains?: string[];
  authorAuthorityProfile?: AuthorAuthorityProfile;
  brandProfileV2?: import("./brand-profile-v2").BrandProfileV2;
  robotsTxtPreview?: string;
  hasLlmsTxt?: boolean;
  sitemapUrls: Array<{ url: string; title: string }>;
  auditSnapshot: SiteAuditSnapshot | null;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface SiteAuditCheckItem {
  id: string;
  category: "on-page" | "metadata" | "schema" | "technical" | "links";
  label: string;
  status: "pass" | "warn" | "fail";
  value: string;
  recommendation: string;
  fixToolHref: string;
  fixToolLabel: string;
}

export interface SiteAuditSnapshot {
  auditedUrl: string;
  auditedAtIso: string;
  overallScore: number;
  title: string;
  titleLength: number;
  titlePixelEstimate: number;
  metaDescription: string;
  metaDescriptionLength: number;
  h1Count: number;
  h1Text: string;
  h2Count: number;
  wordCount: number;
  internalLinkCount: number;
  externalLinkCount: number;
  imagesMissingAlt: number;
  totalImages: number;
  schemaTypes: string[];
  hasCanonical: boolean;
  canonicalUrl: string;
  hasRobotsTxt: boolean;
  hasLlmsTxt?: boolean;
  sitemapPageCount: number;
  businessModel?: import("./site-profile").SiteBusinessModel;
  brandColors: string[];
  checks: SiteAuditCheckItem[];
}

export type KeywordDiscoveryMode =
  | "smart-mix"
  | "questions-paa"
  | "comparisons-commercial"
  | "quick-wins"
  | "gsc-opportunities";

export type KeywordSourceSignal =
  | "google-suggest"
  | "youtube-suggest"
  | "people-also-ask"
  | "related-search"
  | "gsc-live"
  | "dataforseo"
  | "ai-strategy";

export type KeywordDemandTier = "high" | "medium" | "niche";

export type KeywordTrendDirection = "rising" | "steady" | "seasonal" | "declining";

export interface SavedKeywordItem {
  id: string;
  siteId: string;
  keyword: string;
  clusterName: string;
  intent: "informational" | "commercial" | "transactional" | "comparison";
  kdEstimate?: number;
  suggestedTitle: string;
  suggestedSlug: string;
  status: "backlog" | "planned" | "drafting" | "written" | "published";
  articleProjectId?: string;
  funnelStage?: "tofu" | "mofu" | "bofu";
  secondaryKeywords?: string[];
  brandFitScore?: number;
  searchVolume?: number | null;
  /** Verified CPC in USD (populated when DataForSEO is configured) */
  cpc?: number | null;
  /** True when searchVolume / kdEstimate came from DataForSEO or GSC rather than heuristic estimate */
  metricsVerified?: boolean;
  /** Where this keyword originated (Google Suggest, PAA, Related Search, GSC, DataForSEO, or AI) */
  sourceSignal?: KeywordSourceSignal;
  /** Honest demand tier when exact volume API is not connected */
  demandTier?: KeywordDemandTier;
  /** 12-month search trend direction from DataForSEO */
  trendDirection?: KeywordTrendDirection;
  /** LowFruits-style Weak SERP signal: number of Reddit/Quora/forum/UGC pages in Top 10 */
  weakSerpCount?: number;
  weakSerpDomains?: string[];
  /** Connected GSC impressions/mo when mined from Search Console */
  gscImpressions?: number;
  /** Composite 0-100 opportunity score combining demand, weak SERP, KD & intent */
  opportunityScore?: number;
  articleAngle?: string;
  internalLinkTargets?: Array<{ url: string; title: string }>;
  cannibalizationStatus?: "clear" | "overlap-review" | "optimize-existing";
  existingOverlapUrl?: string;
  createdAtIso: string;
}

export interface OnPageRubricCategoryScore {
  id: string;
  label: string;
  score: number;
  maxScore: number;
  status: "strong" | "polish" | "fix";
  findings: string[];
}

export interface ExistingPageOptimizationPlan {
  id: string;
  siteId: string;
  pageUrl: string;
  pageType: "blog" | "landing" | "service" | "tool" | "homepage";
  overallScore: number;
  currentTitle: string;
  currentMetaDescription: string;
  currentH1: string;
  currentKeyword: string;
  wordCount: number;
  h2Headings: string[];
  internalLinksCount: number;
  externalLinksCount: number;
  imagesMissingAlt: number;
  totalImages: number;
  schemaTypes: string[];
  hasCanonical: boolean;
  canonicalUrl: string;
  coverageStatus:
    | "covered"
    | "under-optimized"
    | "missing"
    | "cannibalization-risk";
  recommendedTitle: string;
  recommendedMetaDescription: string;
  recommendedH1: string;
  quickAnswer50Words: string;
  missingSubtopics: string[];
  recommendedFaqs: Array<{ question: string; answer: string }>;
  rubricCategories: OnPageRubricCategoryScore[];
  auditedAtIso: string;
}

export interface StudioCopilotMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAtIso: string;
  recommendedToolSlugs?: string[];
  recommendedPromptTitles?: string[];
  followUps?: string[];
}

export type EditorialTaskStatus =
  | "idea"
  | "outlined"
  | "drafting"
  | "review"
  | "scheduled"
  | "published";

export type PlannerScheduleMode = "plan_only" | "auto_generate" | "publish_target";
export type PlannerClusterRole = "pillar" | "spoke" | "refresh";

export interface EditorialPlannerItem {
  id: string;
  siteId: string;
  title: string;
  targetKeyword: string;
  dueDate: string; // YYYY-MM-DD (local calendar date)
  status: EditorialTaskStatus;
  scheduleMode?: PlannerScheduleMode;
  scheduledRunAtIso?: string; // UTC ISO instant for scheduled auto_generate or target time
  ianaTimeZone?: string; // User's IANA time zone (e.g. Asia/Karachi)
  clusterRole?: PlannerClusterRole;
  jobStatus?: string;
  publishedAtIso?: string;
  checklist: {
    keywordLocked: boolean;
    outlineReviewed: boolean;
    eeatAdded: boolean;
    infographicReady: boolean;
    internalLinksChecked: boolean;
    publishedManually: boolean;
  };
  notes: string;
  writerUrl?: string;
  articleProjectId?: string;
  sourceKeywordId?: string;
  updatedAtIso: string;
}

export interface StudioQuotaUsage {
  monthKey: string; // YYYY-MM
  articlesGenerated: number;
  auditsRun: number;
  keywordBatchesRun: number;
}

export interface StudioRuntimeStatus {
  unlimitedTesting: boolean;
  studioAiConfigured: boolean;
  providerLabel: string;
}

export interface StudioWorkspaceState {
  version: 1;
  guestPassActive: boolean;
  planTier: PlanTierId;
  billingCycle: "monthly" | "yearly";
  activeSiteId: string | null;
  sites: ConnectedStudioSite[];
  keywords: SavedKeywordItem[];
  plannerItems: EditorialPlannerItem[];
  savedPromptIds: string[];
  pageOptimizations: ExistingPageOptimizationPlan[];
  completedPlaybookSlugs: string[];
  copilotMessagesBySite: Record<string, StudioCopilotMessage[]>;
  usage: StudioQuotaUsage;
}
