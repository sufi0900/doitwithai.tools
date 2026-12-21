"use client";

import { accountStorageGeneration } from "@/lib/auth/session-isolation";
import { fetchCloudSites, studioCloudKeywords } from "./cloud-sync-client";
import { loadStudioState, saveStudioStateOptimistic } from "./store";
import type { ConnectedStudioSite, SavedKeywordItem } from "./types";

export async function hydrateOwnedStudioSites(): Promise<void> {
  const generation = accountStorageGeneration();
  const [rows, keywords] = await Promise.all([fetchCloudSites(), studioCloudKeywords()]);
  if (generation !== accountStorageGeneration()) return;
  if (!rows || !keywords) throw new Error("Could not load your synced Studio workspace.");

  const previous = loadStudioState();
  const oldSitesById = new Map(previous.sites.map((site) => [site.id, site]));
  const oldSitesByUrl = new Map(
    previous.sites.filter((site) => Boolean(site.url?.trim())).map((site) => [site.url, site]),
  );
  const siteIds = new Map<string, string>();
  const sites: ConnectedStudioSite[] = rows.map((row) => {
    const isBrandProfile =
      row.url.startsWith("profile://") ||
      !row.url.trim() ||
      row.audit_snapshot?.workspaceType === "brand_profile";
    const sameSite = oldSitesById.get(row.id) ?? (!isBrandProfile ? oldSitesByUrl.get(row.url) : undefined);
    const id = row.id;
    siteIds.set(row.id, id);
    return {
      ...sameSite,
      id,
      name: row.name,
      url: isBrandProfile ? "" : row.url,
      niche: row.niche,
      audience: row.audience,
      primaryGoal: row.primary_goal,
      brandColorHex: row.brand_color_hex,
      sourceType: isBrandProfile
        ? "brand-profile"
        : row.audit_snapshot?.studioBuilderProjectId
          ? "website-builder"
          : sameSite?.sourceType && sameSite.sourceType !== "brand-profile"
            ? sameSite.sourceType
            : "external-url",
      socialProfiles: row.audit_snapshot?.socialProfiles ?? sameSite?.socialProfiles,
      builderProjectId: row.audit_snapshot?.studioBuilderProjectId ?? sameSite?.builderProjectId,
      coreOfferSummary: row.core_offer_summary ?? undefined,
      businessModel: row.audit_snapshot?.businessModel ?? sameSite?.businessModel,
      detectedContentPillars: row.content_pillars ?? [],
      declaredCompetitorDomains:
        row.audit_snapshot?.declaredCompetitorDomains ?? sameSite?.declaredCompetitorDomains,
      authorAuthorityProfile:
        row.audit_snapshot?.authorAuthorityProfile ?? sameSite?.authorAuthorityProfile,
      brandProfileV2:
        row.audit_snapshot?.brandProfileV2 ?? sameSite?.brandProfileV2,
      sitemapUrls: isBrandProfile ? [] : (row.studio_sitemap_urls ?? []),
      auditSnapshot:
        !isBrandProfile && row.audit_snapshot?.auditedUrl
          ? (row.audit_snapshot as NonNullable<ConnectedStudioSite["auditSnapshot"]>)
          : null,
      createdAtIso: row.created_at,
      updatedAtIso: row.updated_at,
    };
  });
  const previousKeywords = new Map(previous.keywords.map((item) => [JSON.stringify([item.siteId, item.keyword]), item]));
  const saved: SavedKeywordItem[] = keywords.flatMap((row) => {
    const siteId = siteIds.get(row.site_id);
    if (!siteId) return [];
    const local = previousKeywords.get(JSON.stringify([siteId, row.keyword]));
    return [{
      ...local,
      id: row.id,
      siteId,
      keyword: row.keyword,
      clusterName: row.cluster_name,
      intent: row.intent as SavedKeywordItem["intent"],
      kdEstimate: row.kd_estimate ?? undefined,
      suggestedTitle: row.suggested_title,
      suggestedSlug: row.suggested_slug,
      articleAngle: row.article_angle,
      status: row.status as SavedKeywordItem["status"],
      funnelStage: row.funnel_stage as SavedKeywordItem["funnelStage"],
      existingOverlapUrl: row.overlap_url ?? undefined,
      cannibalizationStatus: row.cannibalization_status as SavedKeywordItem["cannibalizationStatus"],
      createdAtIso: row.created_at,
    }];
  });

  saveStudioStateOptimistic((state) => ({
    ...state,
    sites,
    keywords: saved,
    activeSiteId: sites.find((site) => site.id === state.activeSiteId)?.id ?? sites[0]?.id ?? null,
  }));
}
