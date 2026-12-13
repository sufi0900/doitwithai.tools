/**
 * Centralized Free vs. Paid Monetization Matrix & Server-Redaction Helpers
 * for DoItWithAI Studio.
 *
 * NOTE: Enforcement gates stay in "preview-unlimited" mode until `STUDIO_BILLING_ENFORCEMENT=true`
 * is explicitly enabled in production once payment webhooks are live.
 */

export type StudioTierKey = "free" | "pro_creator" | "pro_plus" | "agency";

export interface StudioTierLimits {
  tier: StudioTierKey;
  label: string;
  monthlyPriceUsd: number;
  yearlyPriceUsd: number;
  maxConnectedSites: number;
  /** Lifetime limit on Free (2 trial articles), monthly allowance on Paid */
  articleQuota: number;
  articleQuotaWindow: "lifetime" | "monthly";
  articleAiEditsLimit: number;
  /** Number of unblurred keywords shown per discovery batch on Free (-1 = unlimited) */
  visibleKeywordsPerBatch: number;
  /** Unlocked social platforms (2 on Free, 9 on Paid) */
  unlockedSocialPlatforms: number;
  newsletterEditionsLimit: number;
  /** Deterministic $0 HTML on-page audits per day */
  dailyOnPageHtmlAudits: number;
  /** Metered AI On-Page Optimization Patches (lifetime on Free, monthly on Paid) */
  onPageAiPatchesLimit: number;
  /** Per-page technical inspections per day */
  dailyTechnicalInspections: number;
  /** Links verified per page in Technical SEO (10 on Free, 25 on Paid) */
  technicalLinkSampleLimit: number;
  technicalAiFixRecipesLimit: number;
  /** Referring URLs verified per day in Off-Page SEO */
  dailyBacklinkChecks: number;
  offPageAiOutreachPacksLimit: number;
  outreachCrmMaxRows: number;
  gscCsvImportAllowed: boolean;
  builderLivePublishAllowed: boolean;
  builderCustomCnameAllowed: boolean;
  /** Storage cap in MB for future R2 enforcement */
  storageCapMb: number;
}

export const STUDIO_TIER_MATRIX: Record<StudioTierKey, StudioTierLimits> = {
  free: {
    tier: "free",
    label: "Free",
    monthlyPriceUsd: 0,
    yearlyPriceUsd: 0,
    maxConnectedSites: 1,
    articleQuota: 2,
    articleQuotaWindow: "lifetime",
    articleAiEditsLimit: 15,
    visibleKeywordsPerBatch: 5,
    unlockedSocialPlatforms: 2,
    newsletterEditionsLimit: 1,
    dailyOnPageHtmlAudits: 10,
    onPageAiPatchesLimit: 2,
    dailyTechnicalInspections: 10,
    technicalLinkSampleLimit: 10,
    technicalAiFixRecipesLimit: 1,
    dailyBacklinkChecks: 5,
    offPageAiOutreachPacksLimit: 1,
    outreachCrmMaxRows: 5,
    gscCsvImportAllowed: false,
    builderLivePublishAllowed: false,
    builderCustomCnameAllowed: false,
    storageCapMb: 100,
  },
  pro_creator: {
    tier: "pro_creator",
    label: "Pro Creator",
    monthlyPriceUsd: 12,
    yearlyPriceUsd: 79,
    maxConnectedSites: 1,
    articleQuota: 20,
    articleQuotaWindow: "monthly",
    articleAiEditsLimit: 200,
    visibleKeywordsPerBatch: -1,
    unlockedSocialPlatforms: 9,
    newsletterEditionsLimit: 20,
    dailyOnPageHtmlAudits: 100,
    onPageAiPatchesLimit: 100,
    dailyTechnicalInspections: 100,
    technicalLinkSampleLimit: 25,
    technicalAiFixRecipesLimit: 50,
    dailyBacklinkChecks: 100,
    offPageAiOutreachPacksLimit: 30,
    outreachCrmMaxRows: 500,
    gscCsvImportAllowed: true,
    builderLivePublishAllowed: true,
    builderCustomCnameAllowed: false,
    storageCapMb: 2048,
  },
  pro_plus: {
    tier: "pro_plus",
    label: "Pro Plus",
    monthlyPriceUsd: 29,
    yearlyPriceUsd: 228,
    maxConnectedSites: 5,
    articleQuota: 50,
    articleQuotaWindow: "monthly",
    articleAiEditsLimit: 500,
    visibleKeywordsPerBatch: -1,
    unlockedSocialPlatforms: 9,
    newsletterEditionsLimit: 50,
    dailyOnPageHtmlAudits: 300,
    onPageAiPatchesLimit: 300,
    dailyTechnicalInspections: 300,
    technicalLinkSampleLimit: 25,
    technicalAiFixRecipesLimit: 150,
    dailyBacklinkChecks: 300,
    offPageAiOutreachPacksLimit: 100,
    outreachCrmMaxRows: 2500,
    gscCsvImportAllowed: true,
    builderLivePublishAllowed: true,
    builderCustomCnameAllowed: true,
    storageCapMb: 10240,
  },
  agency: {
    tier: "agency",
    label: "Agency",
    monthlyPriceUsd: 79,
    yearlyPriceUsd: 699,
    maxConnectedSites: 20,
    articleQuota: 150,
    articleQuotaWindow: "monthly",
    articleAiEditsLimit: 1500,
    visibleKeywordsPerBatch: -1,
    unlockedSocialPlatforms: 9,
    newsletterEditionsLimit: 150,
    dailyOnPageHtmlAudits: 1000,
    onPageAiPatchesLimit: 1000,
    dailyTechnicalInspections: 1000,
    technicalLinkSampleLimit: 25,
    technicalAiFixRecipesLimit: 500,
    dailyBacklinkChecks: 1000,
    offPageAiOutreachPacksLimit: 300,
    outreachCrmMaxRows: 10000,
    gscCsvImportAllowed: true,
    builderLivePublishAllowed: true,
    builderCustomCnameAllowed: true,
    storageCapMb: 51200,
  },
};

export function resolveStudioTierLimits(rawTier: unknown): StudioTierLimits {
  if (
    rawTier === "pro_creator" ||
    rawTier === "pro_plus" ||
    rawTier === "agency"
  ) {
    return STUDIO_TIER_MATRIX[rawTier];
  }
  return STUDIO_TIER_MATRIX.free;
}

/**
 * Server-Side Redaction Helper:
 * Never send real locked items to the browser and rely on CSS blur alone.
 * Slices visible items and returns `lockedCount` so the client renders safe blurred placeholders.
 */
export function partitionVisibleAndLocked<T>(
  items: T[],
  visibleLimit: number,
): { visible: T[]; lockedCount: number } {
  if (visibleLimit < 0 || items.length <= visibleLimit) {
    return { visible: items, lockedCount: 0 };
  }
  return {
    visible: items.slice(0, visibleLimit),
    lockedCount: items.length - visibleLimit,
  };
}
