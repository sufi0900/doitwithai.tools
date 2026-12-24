"use client";

import { verifiedAccountAccessToken } from "@/features/tools-workspace/supabase";
import { studioApiGet, studioApiPost } from "./studio-api-client";
import { invalidateStudioHydrationCache } from "./cloud-hydration";
import type { BrandProfileV2 } from "./brand-profile-v2";
import type {
  AuthorAuthorityProfile,
  ConnectedStudioSite,
  SavedKeywordItem,
  StudioWorkspaceState,
} from "./types";

/**
 * High-Scale Client-to-Supabase Cloud Sync Adapter.
 * - Preserves 0ms localStorage responsiveness for instant UI renders
 * - Automatically mirrors sites, sitemap URLs, and keywords to RLS-protected
 *   `/api/studio/cloud/*` endpoints whenever the user is signed in
 * - Prevents browser 5 MB localStorage overflow for power users by pruning
 *   oversized local caches only after confirmed cloud persistence
 */

export interface CloudSiteRecord {
  id: string;
  name: string;
  url: string;
  niche: string;
  audience: string;
  core_offer_summary?: string | null;
  primary_goal: string;
  brand_color_hex: string;
  content_pillars?: string[];
  audit_snapshot?: (Partial<NonNullable<ConnectedStudioSite["auditSnapshot"]>> & {
    studioBuilderProjectId?: string;
    declaredCompetitorDomains?: string[];
    authorAuthorityProfile?: AuthorAuthorityProfile;
    brandProfileV2?: BrandProfileV2;
    workspaceType?: "website" | "brand_profile";
    socialProfiles?: ConnectedStudioSite["socialProfiles"];
    logoUrl?: string;
    logoDataUrl?: string;
    brandIconUrl?: string;
    brandIconDataUrl?: string;
  }) | null;
  plan_tier?: string;
  storage_bytes_used?: number;
  created_at: string;
  updated_at: string;
  studio_sitemap_urls?: ConnectedStudioSite["sitemapUrls"];
}

export interface CloudKeywordPageResponse {
  ok: true;
  items: Array<{
    id: string;
    site_id: string;
    keyword: string;
    cluster_name: string;
    intent: string;
    funnel_stage: string;
    kd_estimate: number | null;
    suggested_title: string;
    suggested_slug: string;
    article_angle: string;
    status: string;
    cannibalization_status: string;
    overlap_url: string | null;
    created_at: string;
  }>;
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export const getStudioAccessToken = verifiedAccountAccessToken;

export async function fetchCloudSites(): Promise<CloudSiteRecord[] | null> {
  const token = await getStudioAccessToken();
  if (!token) return null;

  const res = await studioApiGet<{ ok: boolean; sites?: CloudSiteRecord[] }>(
    "/api/studio/cloud/sites",
    {
      headers: { Authorization: `Bearer ${token}` },
      timeoutMs: 12_000,
    },
  );
  if ("error" in res) return null;
  return Array.isArray(res.data.sites) ? res.data.sites : [];
}

export async function studioCloudKeywords(): Promise<CloudKeywordPageResponse["items"] | null> {
  const token = await getStudioAccessToken();
  if (!token) return null;
  const items: CloudKeywordPageResponse["items"] = [];
  for (let page = 1; ; page++) {
    const response = await studioApiGet<CloudKeywordPageResponse>(
      `/api/studio/cloud/keywords?page=${page}&pageSize=100`,
      { headers: { Authorization: `Bearer ${token}` }, timeoutMs: 12_000 },
    );
    if (!response.ok) return null;
    items.push(...response.data.items);
    if (page >= response.data.totalPages) return items;
  }
}

export async function syncSiteToCloud(
  site: ConnectedStudioSite,
): Promise<{ synced: boolean; cloudSiteId?: string; errorCode?: string; errorMessage?: string; status?: number }> {
  const token = await getStudioAccessToken();
  if (!token) return { synced: false };

  const isBrandProfile = site.sourceType === "brand-profile" || !site.url?.trim();
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(site.id);
  const res = await studioApiPost<{
    ok: boolean;
    site?: { id: string };
  }>(
    "/api/studio/cloud/sites",
    {
      ...(isUuid ? { id: site.id } : {}),
      workspaceType: isBrandProfile ? "brand_profile" : "website",
      name: site.name,
      url: isBrandProfile ? "" : site.url,
      niche: site.niche,
      audience: site.audience,
      coreOfferSummary: site.coreOfferSummary,
      primaryGoal: site.primaryGoal,
      brandColorHex: site.brandColorHex || "#4F6BFF",
      contentPillars: site.detectedContentPillars || [],
      socialProfiles: (site.socialProfiles || []).slice(0, 10),
      auditSnapshot:
        site.builderProjectId ||
        site.declaredCompetitorDomains?.length ||
        site.authorAuthorityProfile ||
        site.brandProfileV2 ||
        isBrandProfile ||
        site.socialProfiles?.length ||
        site.logoUrl ||
        site.logoDataUrl ||
        site.brandIconUrl ||
        site.brandIconDataUrl
          ? {
              ...(site.auditSnapshot || {}),
              workspaceType: isBrandProfile ? "brand_profile" : "website",
              ...(site.logoUrl ? { logoUrl: site.logoUrl } : {}),
              ...(site.logoDataUrl && site.logoDataUrl.length <= 160_000
                ? { logoDataUrl: site.logoDataUrl }
                : {}),
              ...(site.brandIconUrl ? { brandIconUrl: site.brandIconUrl } : {}),
              ...(site.brandIconDataUrl && site.brandIconDataUrl.length <= 120_000
                ? { brandIconDataUrl: site.brandIconDataUrl }
                : {}),
              ...(site.socialProfiles?.length
                ? { socialProfiles: site.socialProfiles.slice(0, 10) }
                : {}),
              ...(site.builderProjectId ? { studioBuilderProjectId: site.builderProjectId } : {}),
              ...(site.declaredCompetitorDomains?.length
                ? { declaredCompetitorDomains: site.declaredCompetitorDomains.slice(0, 10) }
                : {}),
              ...(site.authorAuthorityProfile
                ? { authorAuthorityProfile: site.authorAuthorityProfile }
                : {}),
              ...(site.brandProfileV2
                ? { brandProfileV2: site.brandProfileV2 }
                : {}),
            }
          : site.auditSnapshot || null,
      sitemapUrls: isBrandProfile ? [] : (site.sitemapUrls || []).slice(0, 500),
    },
    {
      headers: { Authorization: `Bearer ${token}` },
      timeoutMs: 20_000,
    },
  );

  if ("error" in res) {
    return {
      synced: false,
      errorCode: res.error.code,
      errorMessage: res.error.message,
      status: res.error.status,
    };
  }
  invalidateStudioHydrationCache();
  return { synced: true, cloudSiteId: res.data.site?.id };
}

export async function syncKeywordsToCloud(
  cloudSiteId: string,
  keywords: SavedKeywordItem[],
): Promise<{ synced: boolean; insertedCount: number }> {
  const token = await getStudioAccessToken();
  if (!token || !cloudSiteId || keywords.length === 0) {
    return { synced: false, insertedCount: 0 };
  }

  let totalInserted = 0;
  for (let i = 0; i < keywords.length; i += 100) {
    const chunk = keywords.slice(i, i + 100).map((k) => ({
      keyword: k.keyword,
      clusterName: k.clusterName || "",
      intent: k.intent || "informational",
      funnelStage: (k.funnelStage || "tofu").toUpperCase(),
      kdEstimate: k.kdEstimate,
      suggestedTitle: k.suggestedTitle || "",
      suggestedSlug: k.suggestedSlug || "",
      articleAngle: k.articleAngle || "",
      status: k.status || "to-write",
      cannibalizationStatus: k.cannibalizationStatus || "clear",
      overlapUrl: k.existingOverlapUrl || null,
    }));

    const res = await studioApiPost<{ ok: boolean; insertedCount?: number }>(
      "/api/studio/cloud/keywords",
      { siteId: cloudSiteId, keywords: chunk },
      {
        headers: { Authorization: `Bearer ${token}` },
        timeoutMs: 18_000,
      },
    );
    if (!("error" in res)) {
      totalInserted += res.data.insertedCount ?? 0;
    }
  }

  if (totalInserted > 0) invalidateStudioHydrationCache();
  return { synced: true, insertedCount: totalInserted };
}

export async function fetchCloudKeywordsPage(params: {
  siteId: string;
  page?: number;
  pageSize?: number;
  status?: string;
  cluster?: string;
  q?: string;
}): Promise<CloudKeywordPageResponse | null> {
  const token = await getStudioAccessToken();
  if (!token) return null;

  const qs = new URLSearchParams();
  qs.set("siteId", params.siteId);
  qs.set("page", String(params.page ?? 1));
  qs.set("pageSize", String(params.pageSize ?? 50));
  if (params.status && params.status !== "all") qs.set("status", params.status);
  if (params.cluster && params.cluster !== "all") {
    qs.set("cluster", params.cluster);
  }
  if (params.q?.trim()) qs.set("q", params.q.trim());

  const res = await studioApiGet<CloudKeywordPageResponse>(
    `/api/studio/cloud/keywords?${qs.toString()}`,
    {
      headers: { Authorization: `Bearer ${token}` },
      timeoutMs: 12_000,
    },
  );
  if ("error" in res) return null;
  return res.data;
}

/**
 * Keeps the localStorage hot cache comfortably below the browser 5 MB cap
 * for power users once cloud sync is active.
 */
export function pruneLocalStorageCacheIfHeavy(
  state: StudioWorkspaceState,
  limits: { maxSitemapUrlsPerSite?: number; maxKeywords?: number } = {},
): StudioWorkspaceState {
  const maxSitemaps = limits.maxSitemapUrlsPerSite ?? 250;
  const maxKeywords = limits.maxKeywords ?? 500;

  return {
    ...state,
    sites: state.sites.map((site) =>
      site.sitemapUrls.length > maxSitemaps
        ? { ...site, sitemapUrls: site.sitemapUrls.slice(0, maxSitemaps) }
        : site,
    ),
    keywords:
      state.keywords.length > maxKeywords
        ? state.keywords.slice(0, maxKeywords)
        : state.keywords,
  };
}
