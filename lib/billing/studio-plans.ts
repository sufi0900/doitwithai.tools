export type StudioPlanTier =
  | "free"
  | "starter"
  | "pro"
  | "agency"
  | "unlimited";

export type StudioQuotaAction =
  | "article"
  | "visual"
  | "inline_edit"
  | "keyword_run"
  | "social_post"
  | "newsletter"
  | "seo_audit_onpage"
  | "seo_audit_tech"
  | "seo_audit_offpage"
  | "copilot_msg"
  | "prompt_run";

export type StudioGatedModule =
  | "editorial_planner"
  | "email_newsletter"
  | "seo_ai_fixes"
  | "prompt_custom_saved";

export interface StudioPlanPolicy {
  tier: StudioPlanTier;
  label: string;
  tagline: string;
  monthlyPriceUsd: number | null;
  annualMonthlyPriceUsd: number | null;
  annualTotalUsd: number | null;
  isPublic: boolean;
  isPopular?: boolean;
  /** -1 represents unlimited */
  limits: {
    maxSites: number;
    maxSitemapUrlsPerSite: number;
    articles: number;
    maxArticleSections: number;
    maxSubheadingsPerSection: number;
    articleWordsMin: number;
    articleWordsMax: number;
    articleWordsSoftCeiling: number;
    visuals: number;
    inlineEdits: number;
    keywordRuns: number;
    keywordsVisibleRows: number;
    socialChannelsMax: number;
    socialPosts: number;
    newsletters: number;
    seoAuditsPerWorkbench: number;
    seoIssuesVisibleCount: number;
    promptsVisibleCount: number;
    copilotMsgs: number;
    /** Authority-First Brand Knowledge Vault limits per connected site (-1 = unlimited) */
    knowledgeVaultAssetsPerSite: number;
    knowledgeVaultMaxFileMb: number;
    knowledgeVaultMonthlyIngestions: number;
    knowledgeVaultMonthlyVisionIndexes: number;
    knowledgeVaultMaxChunksPerAsset: number;
    knowledgeVaultMaxAlwaysOnPerSite: number;
    authorityInterviewQuestions: number;
    articleContextAttachmentsMax: number;
    articleExtractOnlyMonthlyCap: number;
    articleAttachmentsMaxTotalChars: number;
    editorialRulesMaxChars: number;
    brandAnalyzeDailyLimit: number;
    /** Direct 1-click social publishing limits (-1 = unlimited) */
    directSocialChannelsMax: number;
    directSocialPublishesPerMonth: number;
    directSocialDailyBurstMax: number;
    directSocialVideoUploadsPerMonth: number;
    directSocialMaxVideoMb: number;
    /** Growth & Authority Tracker (GSC + Multi-Platform Social) limits (-1 = unlimited) */
    growthTrackedPlatformsMax: number;
    growthDailySyncCap: number;
    growthSyncCooldownSec: number;
    growthHistoryDays: number;
    growthProofUploadsPerMonth: number;
    growthPublicProfilesMax: number;
    growthAiAuditsPerMonth: number;
    growthEmbedWidgetsMax: number;
    /** Social Strategist Agents (Platform DNA, Post Idea Cards) & Content Authority (CA/PCA) limits (-1 = unlimited) */
    socialPlatformAuditsPerMonth: number;
    socialPlatformAuditCooldownSec: number;
    socialIdeaBatchesPerMonth: number;
    socialKeyframeAuditsPerMonth: number;
    caVerificationsPerMonth: number;
    caVisionAuditsPerMonth: number;
    gritMinerExtractionsPerMonth: number;
    /** Private AI Team News Feed proactive daily cap per website */
    teamFeedDailyProactiveCap: number;
  };
  features: {
    editorialPlannerUnlocked: boolean;
    emailNewsletterUnlocked: boolean;
    seoAiFixesUnlocked: boolean;
    keywordCsvExport: boolean;
    promptOneClickRun: boolean;
    promptCustomSaved: boolean;
    bulkWriterQueue: boolean;
    wordpressDirectPublish: boolean;
    gscConnectUnlocked: boolean;
    gscFullInsightsUnlocked: boolean;
    /** Live Google SERP & real-time web research (Serper / Tavily) — exclusive to Pro, Agency & Unlimited */
    liveWebSerpResearch: boolean;
    /** Knowledge Vault vision image indexing & in-article placement (Pro+) */
    knowledgeVaultVisionImages: boolean;
    /** Hybrid pgvector + FTS retrieval (Starter+); Free uses FTS selective RAG */
    knowledgeVaultHybridVectorRag: boolean;
    /** Cross-studio Knowledge Vault sync across Keywords, Social, Email, DoIt AI & SEO (Pro+) */
    knowledgeVaultCrossStudioSync: boolean;
    /** Direct video publishing (YouTube Shorts & TikTok + R2 MP4 uploads) — Pro+ */
    directSocialVideoPublishUnlocked: boolean;
    /** Public opt-in GSC metrics & multi-year unlimited Growth Tracker history */
    growthPublicGscOptInUnlocked: boolean;
    growthFullHistoryUnlocked: boolean;
    growthAutoDailySyncUnlocked: boolean;
    growthHeadlessApiUnlocked: boolean;
    /** Verified PCA badge & 2027-2028 Effort Heatmap on public website embeds (Pro+) */
    caPublicEmbedPcaUnlocked: boolean;
    /** Browser keyframe screen-recording audits for Platform Brand DNA (Starter+) */
    socialKeyframeAuditUnlocked: boolean;
    /** Private AI Team News Feed Pro+ capabilities (peer comments, web briefs, custom teammate names/avatars) */
    teamFeedPeerInteractionsUnlocked: boolean;
    teamFeedWebBriefsUnlocked: boolean;
    teamFeedCustomTeammatesUnlocked: boolean;
  };
  /** Internal safety caps (never shown to users as token counters) */
  guardrails: {
    softMonthlyCostUsd: number;
    maxArticleOutputTokens: number;
    maxCopilotOutputTokens: number;
    maxSocialPostOutputTokens: number;
    maxSocialBlueprintOutputTokens: number;
    maxSocialLongFormOutputTokens: number;
  };
}

export const STUDIO_PLAN_POLICIES: Record<StudioPlanTier, StudioPlanPolicy> = {
  free: {
    tier: "free",
    label: "Free",
    tagline: "Test the complete Studio loop on 1 website — renews every month.",
    monthlyPriceUsd: 0,
    annualMonthlyPriceUsd: 0,
    annualTotalUsd: 0,
    isPublic: true,
    limits: {
      maxSites: 1,
      maxSitemapUrlsPerSite: 200,
      articles: 2,
      maxArticleSections: 4,
      maxSubheadingsPerSection: 2,
      articleWordsMin: 1000,
      articleWordsMax: 1200,
      articleWordsSoftCeiling: 1300,
      visuals: 6,
      inlineEdits: 10,
      keywordRuns: 2,
      keywordsVisibleRows: 5,
      socialChannelsMax: 2,
      socialPosts: 4,
      newsletters: 0,
      seoAuditsPerWorkbench: 1,
      seoIssuesVisibleCount: 3,
      promptsVisibleCount: 10,
      copilotMsgs: 15,
      knowledgeVaultAssetsPerSite: 2,
      knowledgeVaultMaxFileMb: 2,
      knowledgeVaultMonthlyIngestions: 6,
      knowledgeVaultMonthlyVisionIndexes: 0,
      knowledgeVaultMaxChunksPerAsset: 16,
      knowledgeVaultMaxAlwaysOnPerSite: 1,
      authorityInterviewQuestions: 3,
      articleContextAttachmentsMax: 1,
      articleExtractOnlyMonthlyCap: 5,
      articleAttachmentsMaxTotalChars: 8000,
      editorialRulesMaxChars: 600,
      brandAnalyzeDailyLimit: 5,
      directSocialChannelsMax: 1,
      directSocialPublishesPerMonth: 4,
      directSocialDailyBurstMax: 4,
      directSocialVideoUploadsPerMonth: 0,
      directSocialMaxVideoMb: 0,
      growthTrackedPlatformsMax: 3,
      growthDailySyncCap: 6,
      growthSyncCooldownSec: 86_400,
      growthHistoryDays: 90,
      growthProofUploadsPerMonth: 5,
      growthPublicProfilesMax: 1,
      growthAiAuditsPerMonth: 0,
      growthEmbedWidgetsMax: 1,
      socialPlatformAuditsPerMonth: 2,
      socialPlatformAuditCooldownSec: 43_200,
      socialIdeaBatchesPerMonth: 4,
      socialKeyframeAuditsPerMonth: 0,
      caVerificationsPerMonth: 6,
      caVisionAuditsPerMonth: 2,
      gritMinerExtractionsPerMonth: 2,
      teamFeedDailyProactiveCap: 2,
    },
    features: {
      editorialPlannerUnlocked: false,
      emailNewsletterUnlocked: false,
      seoAiFixesUnlocked: false,
      keywordCsvExport: false,
      promptOneClickRun: false,
      promptCustomSaved: false,
      bulkWriterQueue: false,
      wordpressDirectPublish: true,
      gscConnectUnlocked: true,
      gscFullInsightsUnlocked: false,
      liveWebSerpResearch: false,
      knowledgeVaultVisionImages: false,
      knowledgeVaultHybridVectorRag: false,
      knowledgeVaultCrossStudioSync: false,
      directSocialVideoPublishUnlocked: false,
      growthPublicGscOptInUnlocked: false,
      growthFullHistoryUnlocked: false,
      growthAutoDailySyncUnlocked: false,
      growthHeadlessApiUnlocked: false,
      caPublicEmbedPcaUnlocked: false,
      socialKeyframeAuditUnlocked: false,
      teamFeedPeerInteractionsUnlocked: false,
      teamFeedWebBriefsUnlocked: false,
      teamFeedCustomTeammatesUnlocked: false,
    },
    guardrails: {
      softMonthlyCostUsd: 0.4,
      maxArticleOutputTokens: 5500,
      maxCopilotOutputTokens: 1200,
      maxSocialPostOutputTokens: 1800,
      maxSocialBlueprintOutputTokens: 2400,
      maxSocialLongFormOutputTokens: 2600,
    },
  },
  starter: {
    tier: "starter",
    label: "Starter",
    tagline: "5x more writing, visuals, and unblurred keyword research for 1 website.",
    monthlyPriceUsd: 9,
    annualMonthlyPriceUsd: 7,
    annualTotalUsd: 84,
    isPublic: true,
    limits: {
      maxSites: 1,
      maxSitemapUrlsPerSite: 1000,
      articles: 10,
      maxArticleSections: 6,
      maxSubheadingsPerSection: 3,
      articleWordsMin: 1500,
      articleWordsMax: 2000,
      articleWordsSoftCeiling: 2150,
      visuals: 30,
      inlineEdits: 50,
      keywordRuns: 15,
      keywordsVisibleRows: -1,
      socialChannelsMax: 3,
      socialPosts: 30,
      newsletters: 0,
      seoAuditsPerWorkbench: 5,
      seoIssuesVisibleCount: -1,
      promptsVisibleCount: 50,
      copilotMsgs: 125,
      knowledgeVaultAssetsPerSite: 10,
      knowledgeVaultMaxFileMb: 5,
      knowledgeVaultMonthlyIngestions: 25,
      knowledgeVaultMonthlyVisionIndexes: 0,
      knowledgeVaultMaxChunksPerAsset: 24,
      knowledgeVaultMaxAlwaysOnPerSite: 2,
      authorityInterviewQuestions: 4,
      articleContextAttachmentsMax: 2,
      articleExtractOnlyMonthlyCap: 20,
      articleAttachmentsMaxTotalChars: 16000,
      editorialRulesMaxChars: 1500,
      brandAnalyzeDailyLimit: 12,
      directSocialChannelsMax: 3,
      directSocialPublishesPerMonth: 30,
      directSocialDailyBurstMax: 15,
      directSocialVideoUploadsPerMonth: 0,
      directSocialMaxVideoMb: 0,
      growthTrackedPlatformsMax: 6,
      growthDailySyncCap: 24,
      growthSyncCooldownSec: 21_600,
      growthHistoryDays: 365,
      growthProofUploadsPerMonth: 25,
      growthPublicProfilesMax: 1,
      growthAiAuditsPerMonth: 5,
      growthEmbedWidgetsMax: 2,
      socialPlatformAuditsPerMonth: 10,
      socialPlatformAuditCooldownSec: 43_200,
      socialIdeaBatchesPerMonth: 20,
      socialKeyframeAuditsPerMonth: 2,
      caVerificationsPerMonth: 35,
      caVisionAuditsPerMonth: 10,
      gritMinerExtractionsPerMonth: 15,
      teamFeedDailyProactiveCap: 3,
    },
    features: {
      editorialPlannerUnlocked: false,
      emailNewsletterUnlocked: false,
      seoAiFixesUnlocked: false,
      keywordCsvExport: true,
      promptOneClickRun: false,
      promptCustomSaved: false,
      bulkWriterQueue: false,
      wordpressDirectPublish: true,
      gscConnectUnlocked: true,
      gscFullInsightsUnlocked: true,
      liveWebSerpResearch: false,
      knowledgeVaultVisionImages: false,
      knowledgeVaultHybridVectorRag: true,
      knowledgeVaultCrossStudioSync: false,
      directSocialVideoPublishUnlocked: false,
      growthPublicGscOptInUnlocked: false,
      growthFullHistoryUnlocked: false,
      growthAutoDailySyncUnlocked: false,
      growthHeadlessApiUnlocked: false,
      caPublicEmbedPcaUnlocked: false,
      socialKeyframeAuditUnlocked: true,
      teamFeedPeerInteractionsUnlocked: false,
      teamFeedWebBriefsUnlocked: false,
      teamFeedCustomTeammatesUnlocked: false,
    },
    guardrails: {
      softMonthlyCostUsd: 2.5,
      maxArticleOutputTokens: 6500,
      maxCopilotOutputTokens: 1600,
      maxSocialPostOutputTokens: 1800,
      maxSocialBlueprintOutputTokens: 2800,
      maxSocialLongFormOutputTokens: 3200,
    },
  },
  pro: {
    tier: "pro",
    label: "Pro",
    tagline: "Full Studio unlocked — Live Google SERP Research, Calendar, Email, 14 Social Strategist modes, AI SEO Fixes & 3 sites.",
    monthlyPriceUsd: 19,
    annualMonthlyPriceUsd: 15,
    annualTotalUsd: 180,
    isPublic: true,
    isPopular: true,
    limits: {
      maxSites: 3,
      maxSitemapUrlsPerSite: 2500,
      articles: 25,
      maxArticleSections: 9,
      maxSubheadingsPerSection: 4,
      articleWordsMin: 2200,
      articleWordsMax: 3500,
      articleWordsSoftCeiling: 3700,
      visuals: 75,
      inlineEdits: 125,
      keywordRuns: 35,
      keywordsVisibleRows: -1,
      socialChannelsMax: 13,
      socialPosts: 300,
      newsletters: 25,
      seoAuditsPerWorkbench: 15,
      seoIssuesVisibleCount: -1,
      promptsVisibleCount: -1,
      copilotMsgs: 300,
      knowledgeVaultAssetsPerSite: 30,
      knowledgeVaultMaxFileMb: 10,
      knowledgeVaultMonthlyIngestions: 75,
      knowledgeVaultMonthlyVisionIndexes: 25,
      knowledgeVaultMaxChunksPerAsset: 36,
      knowledgeVaultMaxAlwaysOnPerSite: 3,
      authorityInterviewQuestions: 5,
      articleContextAttachmentsMax: 5,
      articleExtractOnlyMonthlyCap: 60,
      articleAttachmentsMaxTotalChars: 35000,
      editorialRulesMaxChars: 2500,
      brandAnalyzeDailyLimit: 25,
      directSocialChannelsMax: 8,
      directSocialPublishesPerMonth: 150,
      directSocialDailyBurstMax: 40,
      directSocialVideoUploadsPerMonth: 15,
      directSocialMaxVideoMb: 25,
      growthTrackedPlatformsMax: 14,
      growthDailySyncCap: 80,
      growthSyncCooldownSec: 3_600,
      growthHistoryDays: -1,
      growthProofUploadsPerMonth: 100,
      growthPublicProfilesMax: 3,
      growthAiAuditsPerMonth: 30,
      growthEmbedWidgetsMax: 5,
      socialPlatformAuditsPerMonth: 40,
      socialPlatformAuditCooldownSec: 3_600,
      socialIdeaBatchesPerMonth: 80,
      socialKeyframeAuditsPerMonth: 15,
      caVerificationsPerMonth: 150,
      caVisionAuditsPerMonth: 40,
      gritMinerExtractionsPerMonth: 60,
      teamFeedDailyProactiveCap: 6,
    },
    features: {
      editorialPlannerUnlocked: true,
      emailNewsletterUnlocked: true,
      seoAiFixesUnlocked: true,
      keywordCsvExport: true,
      promptOneClickRun: true,
      promptCustomSaved: false,
      bulkWriterQueue: false,
      wordpressDirectPublish: true,
      gscConnectUnlocked: true,
      gscFullInsightsUnlocked: true,
      liveWebSerpResearch: true,
      knowledgeVaultVisionImages: true,
      knowledgeVaultHybridVectorRag: true,
      knowledgeVaultCrossStudioSync: true,
      directSocialVideoPublishUnlocked: true,
      growthPublicGscOptInUnlocked: true,
      growthFullHistoryUnlocked: true,
      growthAutoDailySyncUnlocked: true,
      growthHeadlessApiUnlocked: true,
      caPublicEmbedPcaUnlocked: true,
      socialKeyframeAuditUnlocked: true,
      teamFeedPeerInteractionsUnlocked: true,
      teamFeedWebBriefsUnlocked: true,
      teamFeedCustomTeammatesUnlocked: true,
    },
    guardrails: {
      softMonthlyCostUsd: 6.0,
      maxArticleOutputTokens: 7500,
      maxCopilotOutputTokens: 2000,
      maxSocialPostOutputTokens: 1800,
      maxSocialBlueprintOutputTokens: 3400,
      maxSocialLongFormOutputTokens: 4000,
    },
  },
  agency: {
    tier: "agency",
    label: "Agency",
    tagline: "Multi-site scale for SEO agencies, content teams, and client portfolios.",
    monthlyPriceUsd: 49,
    annualMonthlyPriceUsd: 39,
    annualTotalUsd: 468,
    isPublic: true,
    limits: {
      maxSites: 15,
      maxSitemapUrlsPerSite: -1,
      articles: 75,
      maxArticleSections: 10,
      maxSubheadingsPerSection: 5,
      articleWordsMin: 3000,
      articleWordsMax: 4500,
      articleWordsSoftCeiling: 5000,
      visuals: 225,
      inlineEdits: 375,
      keywordRuns: 125,
      keywordsVisibleRows: -1,
      socialChannelsMax: 13,
      socialPosts: 900,
      newsletters: 75,
      seoAuditsPerWorkbench: 50,
      seoIssuesVisibleCount: -1,
      promptsVisibleCount: -1,
      copilotMsgs: 1000,
      knowledgeVaultAssetsPerSite: 100,
      knowledgeVaultMaxFileMb: 10,
      knowledgeVaultMonthlyIngestions: 250,
      knowledgeVaultMonthlyVisionIndexes: 80,
      knowledgeVaultMaxChunksPerAsset: 36,
      knowledgeVaultMaxAlwaysOnPerSite: 5,
      authorityInterviewQuestions: 5,
      articleContextAttachmentsMax: 5,
      articleExtractOnlyMonthlyCap: 150,
      articleAttachmentsMaxTotalChars: 45000,
      editorialRulesMaxChars: 2500,
      brandAnalyzeDailyLimit: 60,
      directSocialChannelsMax: 8,
      directSocialPublishesPerMonth: 500,
      directSocialDailyBurstMax: 120,
      directSocialVideoUploadsPerMonth: 50,
      directSocialMaxVideoMb: 35,
      growthTrackedPlatformsMax: 14,
      growthDailySyncCap: 250,
      growthSyncCooldownSec: 1_800,
      growthHistoryDays: -1,
      growthProofUploadsPerMonth: 400,
      growthPublicProfilesMax: 15,
      growthAiAuditsPerMonth: 120,
      growthEmbedWidgetsMax: 25,
      socialPlatformAuditsPerMonth: 150,
      socialPlatformAuditCooldownSec: 1_800,
      socialIdeaBatchesPerMonth: 250,
      socialKeyframeAuditsPerMonth: 60,
      caVerificationsPerMonth: 500,
      caVisionAuditsPerMonth: 150,
      gritMinerExtractionsPerMonth: 200,
      teamFeedDailyProactiveCap: 8,
    },
    features: {
      editorialPlannerUnlocked: true,
      emailNewsletterUnlocked: true,
      seoAiFixesUnlocked: true,
      keywordCsvExport: true,
      promptOneClickRun: true,
      promptCustomSaved: true,
      bulkWriterQueue: true,
      wordpressDirectPublish: true,
      gscConnectUnlocked: true,
      gscFullInsightsUnlocked: true,
      liveWebSerpResearch: true,
      knowledgeVaultVisionImages: true,
      knowledgeVaultHybridVectorRag: true,
      knowledgeVaultCrossStudioSync: true,
      directSocialVideoPublishUnlocked: true,
      growthPublicGscOptInUnlocked: true,
      growthFullHistoryUnlocked: true,
      growthAutoDailySyncUnlocked: true,
      growthHeadlessApiUnlocked: true,
      caPublicEmbedPcaUnlocked: true,
      socialKeyframeAuditUnlocked: true,
      teamFeedPeerInteractionsUnlocked: true,
      teamFeedWebBriefsUnlocked: true,
      teamFeedCustomTeammatesUnlocked: true,
    },
    guardrails: {
      softMonthlyCostUsd: 16.0,
      maxArticleOutputTokens: 8500,
      maxCopilotOutputTokens: 2400,
      maxSocialPostOutputTokens: 2000,
      maxSocialBlueprintOutputTokens: 3600,
      maxSocialLongFormOutputTokens: 4200,
    },
  },
  unlimited: {
    tier: "unlimited",
    label: "Unlimited (Admin)",
    tagline: "Internal unrestricted Studio access assigned via Admin Studio.",
    monthlyPriceUsd: null,
    annualMonthlyPriceUsd: null,
    annualTotalUsd: null,
    isPublic: false,
    limits: {
      maxSites: -1,
      maxSitemapUrlsPerSite: -1,
      articles: -1,
      maxArticleSections: 10,
      maxSubheadingsPerSection: 5,
      articleWordsMin: 3000,
      articleWordsMax: 4500,
      articleWordsSoftCeiling: 5000,
      visuals: -1,
      inlineEdits: -1,
      keywordRuns: -1,
      keywordsVisibleRows: -1,
      socialChannelsMax: 13,
      socialPosts: -1,
      newsletters: -1,
      seoAuditsPerWorkbench: -1,
      seoIssuesVisibleCount: -1,
      promptsVisibleCount: -1,
      copilotMsgs: -1,
      knowledgeVaultAssetsPerSite: -1,
      knowledgeVaultMaxFileMb: 20,
      knowledgeVaultMonthlyIngestions: -1,
      knowledgeVaultMonthlyVisionIndexes: -1,
      knowledgeVaultMaxChunksPerAsset: 48,
      knowledgeVaultMaxAlwaysOnPerSite: 10,
      authorityInterviewQuestions: 5,
      articleContextAttachmentsMax: 10,
      articleExtractOnlyMonthlyCap: -1,
      articleAttachmentsMaxTotalChars: 80000,
      editorialRulesMaxChars: 4000,
      brandAnalyzeDailyLimit: 200,
      directSocialChannelsMax: -1,
      directSocialPublishesPerMonth: -1,
      directSocialDailyBurstMax: 500,
      directSocialVideoUploadsPerMonth: -1,
      directSocialMaxVideoMb: 40,
      growthTrackedPlatformsMax: -1,
      growthDailySyncCap: 500,
      growthSyncCooldownSec: 300,
      growthHistoryDays: -1,
      growthProofUploadsPerMonth: -1,
      growthPublicProfilesMax: -1,
      growthAiAuditsPerMonth: -1,
      growthEmbedWidgetsMax: -1,
      socialPlatformAuditsPerMonth: -1,
      socialPlatformAuditCooldownSec: 300,
      socialIdeaBatchesPerMonth: -1,
      socialKeyframeAuditsPerMonth: -1,
      caVerificationsPerMonth: -1,
      caVisionAuditsPerMonth: -1,
      gritMinerExtractionsPerMonth: -1,
      teamFeedDailyProactiveCap: 10,
    },
    features: {
      editorialPlannerUnlocked: true,
      emailNewsletterUnlocked: true,
      seoAiFixesUnlocked: true,
      keywordCsvExport: true,
      promptOneClickRun: true,
      promptCustomSaved: true,
      bulkWriterQueue: true,
      wordpressDirectPublish: true,
      gscConnectUnlocked: true,
      gscFullInsightsUnlocked: true,
      liveWebSerpResearch: true,
      knowledgeVaultVisionImages: true,
      knowledgeVaultHybridVectorRag: true,
      knowledgeVaultCrossStudioSync: true,
      directSocialVideoPublishUnlocked: true,
      growthPublicGscOptInUnlocked: true,
      growthFullHistoryUnlocked: true,
      growthAutoDailySyncUnlocked: true,
      growthHeadlessApiUnlocked: true,
      caPublicEmbedPcaUnlocked: true,
      socialKeyframeAuditUnlocked: true,
      teamFeedPeerInteractionsUnlocked: true,
      teamFeedWebBriefsUnlocked: true,
      teamFeedCustomTeammatesUnlocked: true,
    },
    guardrails: {
      softMonthlyCostUsd: 999,
      maxArticleOutputTokens: 10000,
      maxCopilotOutputTokens: 3200,
      maxSocialPostOutputTokens: 2200,
      maxSocialBlueprintOutputTokens: 4000,
      maxSocialLongFormOutputTokens: 4500,
    },
  },
};

export const PUBLIC_STUDIO_PLANS: StudioPlanPolicy[] = [
  STUDIO_PLAN_POLICIES.free,
  STUDIO_PLAN_POLICIES.starter,
  STUDIO_PLAN_POLICIES.pro,
  STUDIO_PLAN_POLICIES.agency,
];

/** Monthly caps per normalized root domain across ALL Free accounts (anti-domain-recycling). */
export const FREE_DOMAIN_MONTHLY_CAPS: Partial<Record<StudioQuotaAction, number>> = {
  article: 2,
  visual: 6,
  keyword_run: 4,
};

export function normalizeStudioPlanTier(raw: unknown): StudioPlanTier {
  if (typeof raw !== "string") return "free";
  const value = raw.trim().toLowerCase();
  if (value === "unlimited" || value === "admin_unlimited") return "unlimited";
  if (value === "agency" || value === "agency-scale" || value === "scale") return "agency";
  if (value === "pro" || value === "pro_creator" || value === "pro_plus" || value === "plus") {
    return "pro";
  }
  if (value === "starter") return "starter";
  return "free";
}

/** Return the StudioPlanPolicy for any raw plan tier string. */
export function getStudioPlanPolicy(raw: unknown): StudioPlanPolicy {
  return STUDIO_PLAN_POLICIES[normalizeStudioPlanTier(raw)];
}

/**
 * Fail-closed gate for paid real-time search APIs (Serper / Tavily / Live SERP scraping).
 * Returns true ONLY for Pro, Agency, and Unlimited plans; Free, Starter, and unknown tiers
 * strictly use Standard Studio Research (Brand DNA + Sitemap + zero-cost Public References).
 */
export function canUseLiveWebSerpResearch(rawTier?: unknown): boolean {
  if (typeof rawTier !== "string" || !rawTier.trim()) return false;
  return getStudioPlanPolicy(rawTier).features.liveWebSerpResearch;
}

export function getStudioActionLimit(
  tier: StudioPlanTier,
  action: StudioQuotaAction,
): number {
  const limits = STUDIO_PLAN_POLICIES[tier].limits;
  switch (action) {
    case "article":
      return limits.articles;
    case "visual":
      return limits.visuals;
    case "inline_edit":
      return limits.inlineEdits;
    case "keyword_run":
      return limits.keywordRuns;
    case "social_post":
      return limits.socialPosts;
    case "newsletter":
      return limits.newsletters;
    case "seo_audit_onpage":
    case "seo_audit_tech":
    case "seo_audit_offpage":
      return limits.seoAuditsPerWorkbench;
    case "copilot_msg":
      return limits.copilotMsgs;
    case "prompt_run":
      return tier === "free" ? 10 : tier === "starter" ? 50 : -1;
    default:
      return 0;
  }
}

export function getNextUpgradeTier(tier: StudioPlanTier): StudioPlanTier | null {
  switch (tier) {
    case "free":
      return "starter";
    case "starter":
      return "pro";
    case "pro":
      return "agency";
    default:
      return null;
  }
}

export function isStudioModuleUnlocked(
  tier: StudioPlanTier,
  mod: StudioGatedModule,
): boolean {
  const f = STUDIO_PLAN_POLICIES[tier].features;
  switch (mod) {
    case "editorial_planner":
      return f.editorialPlannerUnlocked;
    case "email_newsletter":
      return f.emailNewsletterUnlocked;
    case "seo_ai_fixes":
      return f.seoAiFixesUnlocked;
    case "prompt_custom_saved":
      return f.promptCustomSaved;
    default:
      return false;
  }
}

/**
 * Server-side zero-trust redaction helper.
 * Ensures locked items (e.g. Prompt Vault 11+/51+, Keywords 6+, SEO issues 4+)
 * are stripped BEFORE JSON leaves the server so DevTools cannot un-blur them.
 */
export function partitionVisibleAndLocked<T, R>(
  items: T[],
  visibleLimit: number,
  redact: (item: T, index: number) => R,
): {
  visible: T[];
  locked: R[];
  visibleCount: number;
  lockedCount: number;
  totalCount: number;
} {
  if (visibleLimit < 0 || items.length <= visibleLimit) {
    return {
      visible: items,
      locked: [],
      visibleCount: items.length,
      lockedCount: 0,
      totalCount: items.length,
    };
  }
  const visible = items.slice(0, visibleLimit);
  const locked = items.slice(visibleLimit).map((item, idx) => redact(item, visibleLimit + idx));
  return {
    visible,
    locked,
    visibleCount: visible.length,
    lockedCount: locked.length,
    totalCount: items.length,
  };
}
