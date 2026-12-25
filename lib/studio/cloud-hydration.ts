"use client";

import { accountStorageGeneration } from "@/lib/auth/session-isolation";
import { fetchCloudSites, studioCloudKeywords } from "./cloud-sync-client";
import { loadStudioState, saveStudioStateOptimistic } from "./store";
import type { ConnectedStudioSite, SavedKeywordItem } from "./types";

const HYDRATION_COOLDOWN_MS = 5 * 60_000; // 5 minutes
const HYDRATION_TS_STORAGE_KEY = "doitwithai_studio_cloud_hydrated_at_v1";

let lastHydratedGeneration = -1;
let lastHydratedAtMs = 0;
let hydrationInFlight: { generation: number; promise: Promise<void> } | null = null;

export function invalidateStudioHydrationCache(): void {
  lastHydratedAtMs = 0;
  lastHydratedGeneration = -1;
  hydrationInFlight = null;
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.removeItem(HYDRATION_TS_STORAGE_KEY);
    } catch {
      /* ignore sessionStorage restrictions */
    }
  }
}

function isHydrationFresh(generation: number): boolean {
  const now = Date.now();
  if (lastHydratedGeneration === generation && now - lastHydratedAtMs < HYDRATION_COOLDOWN_MS) {
    return true;
  }
  if (typeof window !== "undefined") {
    try {
      const raw = window.sessionStorage.getItem(HYDRATION_TS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { generation?: number; ts?: number };
        if (
          parsed.generation === generation &&
          typeof parsed.ts === "number" &&
          now - parsed.ts < HYDRATION_COOLDOWN_MS
        ) {
          lastHydratedGeneration = generation;
          lastHydratedAtMs = parsed.ts;
          return true;
        }
      }
    } catch {
      /* ignore */
    }
  }
  return false;
}

function markHydrationFresh(generation: number): void {
  const now = Date.now();
  lastHydratedGeneration = generation;
  lastHydratedAtMs = now;
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(
        HYDRATION_TS_STORAGE_KEY,
        JSON.stringify({ generation, ts: now }),
      );
    } catch {
      /* ignore */
    }
  }
}

export async function hydrateOwnedStudioSites(
  options: { force?: boolean } = {},
): Promise<void> {
  const generation = accountStorageGeneration();
  const currentLocal = loadStudioState();
  // Skip redundant cloud hydration when local state already has sites and was hydrated within 5 minutes
  if (!options.force && currentLocal.sites.length > 0 && isHydrationFresh(generation)) {
    return;
  }
  if (hydrationInFlight && hydrationInFlight.generation === generation) {
    return hydrationInFlight.promise;
  }

  const run = (async () => {
    let [rows, keywords] = await Promise.all([fetchCloudSites(), studioCloudKeywords()]);
    // Single automatic retry on transient post-deploy / token-refresh hiccup
    if ((!rows || !keywords) && generation === accountStorageGeneration()) {
      await new Promise((resolve) => setTimeout(resolve, 700));
      if (generation !== accountStorageGeneration()) return;
      [rows, keywords] = await Promise.all([fetchCloudSites(), studioCloudKeywords()]);
    }
    if (generation !== accountStorageGeneration()) return;
    if (!rows || !keywords) {
      // Graceful degraded fallback: if we already have valid cached sites locally, open Studio
      // immediately instead of bricking the screen (without marking hydration fresh so next load retries).
      if (currentLocal.sites.length > 0) return;
      throw new Error("Could not load your synced Studio workspace.");
    }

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
      logoUrl:
        row.audit_snapshot?.logoUrl ??
        (row.audit_snapshot?.brandProfileV2?.visualIdentity?.logoLightUrl &&
        !row.audit_snapshot.brandProfileV2.visualIdentity.logoLightUrl.startsWith("data:")
          ? row.audit_snapshot.brandProfileV2.visualIdentity.logoLightUrl
          : undefined) ??
        sameSite?.logoUrl,
      logoDataUrl:
        row.audit_snapshot?.logoDataUrl ??
        row.audit_snapshot?.brandProfileV2?.visualIdentity?.logoDataUrl ??
        sameSite?.logoDataUrl,
      brandIconUrl:
        row.audit_snapshot?.brandIconUrl ??
        row.audit_snapshot?.brandProfileV2?.visualIdentity?.brandIconUrl ??
        sameSite?.brandIconUrl,
      brandIconDataUrl:
        row.audit_snapshot?.brandIconDataUrl ??
        row.audit_snapshot?.brandProfileV2?.visualIdentity?.brandIconDataUrl ??
        sameSite?.brandIconDataUrl,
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
  markHydrationFresh(generation);
  })().finally(() => {
    if (hydrationInFlight?.generation === generation) {
      hydrationInFlight = null;
    }
  });

  hydrationInFlight = { generation, promise: run };
  return run;
}
