import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import {
  syncLegacyFieldsFromBrandProfileV2,
  type BrandProfileV2,
} from "./brand-profile-v2";
import { syncSiteToCloud } from "./cloud-sync-client";
import { saveStudioStateOptimistic } from "./store";
import type { ConnectedStudioSite } from "./types";

export interface DeepBrandDnaSyncResult {
  ok: boolean;
  site: ConnectedStudioSite;
  profile?: BrandProfileV2;
  error?: string;
}

/**
 * Runs the Deep Brand Intelligence analyzer (`/api/studio/brand-profile/analyze`) for a connected
 * website, merges the verified BrandProfileV2 back into both local state and cloud storage, and
 * returns the upgraded site. Never throws so website connect/resync flows stay resilient.
 */
export async function runDeepBrandDnaForSite(
  site: ConnectedStudioSite,
  options?: { forceRefresh?: boolean },
): Promise<DeepBrandDnaSyncResult> {
  try {
    const res = await authorizedWebsiteFetch("/api/studio/brand-profile/analyze", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        siteId: site.id,
        siteUrl: site.url,
        siteName: site.name,
        forceRefresh: Boolean(options?.forceRefresh),
        sitemapUrls: (site.sitemapUrls || []).slice(0, 500),
        existingProfile: site.brandProfileV2 || null,
      }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      error?: string;
      profile?: BrandProfileV2;
    };

    if (!res.ok || !data.ok || !data.profile) {
      return {
        ok: false,
        site,
        error: data.error || "Deep Brand DNA scan did not complete.",
      };
    }

    const upgraded = syncLegacyFieldsFromBrandProfileV2(site, data.profile);
    saveStudioStateOptimistic((prev) => ({
      ...prev,
      sites: prev.sites.map((item) => (item.id === site.id ? upgraded : item)),
    }));
    await syncSiteToCloud(upgraded).catch(() => {});

    return {
      ok: true,
      site: upgraded,
      profile: data.profile,
    };
  } catch (err) {
    return {
      ok: false,
      site,
      error: err instanceof Error ? err.message : "Deep Brand DNA scan timed out.",
    };
  }
}

export interface SiteResyncDiffSummary {
  hasChanges: boolean;
  headline: string;
  changes: string[];
  unchangedAreas: string[];
  checkedAtIso: string;
}

function normalizedSet(values: string[]): string {
  return Array.from(
    new Set(values.map((v) => v.trim().toLowerCase()).filter(Boolean)),
  )
    .sort()
    .join("|");
}

/**
 * Compares a ConnectedStudioSite before and after a unified Re-Sync & Analyze pass
 * so the user gets a transparent report of every real change detected (or confirmation
 * that Brand DNA, palette, offers, audiences, and sitemap are already up to date).
 */
export function computeSiteResyncDiff(
  beforeSite: ConnectedStudioSite,
  afterSite: ConnectedStudioSite,
  newKeywordsAdded = 0,
): SiteResyncDiffSummary {
  const changes: string[] = [];
  const unchangedAreas: string[] = [];

  // 1. Sitemap URLs
  const beforeUrls = beforeSite.sitemapUrls?.length ?? 0;
  const afterUrls = afterSite.sitemapUrls?.length ?? 0;
  if (afterUrls !== beforeUrls) {
    const delta = afterUrls - beforeUrls;
    changes.push(
      `Sitemap URLs: ${beforeUrls} → ${afterUrls} (${delta > 0 ? `+${delta}` : delta})`,
    );
  } else {
    unchangedAreas.push("Sitemap URLs");
  }

  // 2. SEO Health Pulse
  const beforePulse = beforeSite.auditSnapshot?.overallScore ?? 0;
  const afterPulse = afterSite.auditSnapshot?.overallScore ?? 0;
  if (afterPulse !== beforePulse) {
    changes.push(`SEO Health Pulse: ${beforePulse} → ${afterPulse}/100`);
  } else {
    unchangedAreas.push("SEO Health");
  }

  // 3. Schema Types
  const beforeSchema = normalizedSet(beforeSite.auditSnapshot?.schemaTypes || []);
  const afterSchema = normalizedSet(afterSite.auditSnapshot?.schemaTypes || []);
  if (afterSchema !== beforeSchema) {
    changes.push(
      `Schema Types: ${beforeSite.auditSnapshot?.schemaTypes?.length ?? 0} → ${afterSite.auditSnapshot?.schemaTypes?.length ?? 0}`,
    );
  } else {
    unchangedAreas.push("Schema");
  }

  // 4. Keyword Ideas
  if (newKeywordsAdded > 0) {
    changes.push(`Keyword Ideas: +${newKeywordsAdded} new`);
  }

  // 5. Brand Color / Visual Palette
  const beforeColor = (
    beforeSite.brandProfileV2?.visualIdentity?.palette?.primary?.hex ||
    beforeSite.brandColorHex ||
    ""
  ).toUpperCase();
  const afterColor = (
    afterSite.brandProfileV2?.visualIdentity?.palette?.primary?.hex ||
    afterSite.brandColorHex ||
    ""
  ).toUpperCase();
  if (afterColor && beforeColor && afterColor !== beforeColor) {
    changes.push(`Brand Color: ${beforeColor} → ${afterColor}`);
  } else {
    unchangedAreas.push("Brand Color");
  }

  // 5b. Brand Logo
  const beforeLogo = beforeSite.logoDataUrl || beforeSite.logoUrl || "";
  const afterLogo = afterSite.logoDataUrl || afterSite.logoUrl || "";
  if (afterLogo && afterLogo !== beforeLogo) {
    changes.push(beforeLogo ? "Brand Logo updated" : "Brand Logo extracted");
  } else if (afterLogo) {
    unchangedAreas.push("Brand Logo");
  }

  // 6. Offers & CTAs
  const beforeOffers = normalizedSet(
    (beforeSite.brandProfileV2?.offers || []).map((o) => o.name),
  );
  const afterOffers = normalizedSet(
    (afterSite.brandProfileV2?.offers || []).map((o) => o.name),
  );
  if (afterOffers !== beforeOffers) {
    const afterCount = afterSite.brandProfileV2?.offers?.length ?? 0;
    changes.push(`Offers & CTAs updated (${afterCount} mapped)`);
  } else {
    unchangedAreas.push("Offers");
  }

  // 7. Audience Segments
  const beforeAud = normalizedSet(
    (beforeSite.brandProfileV2?.audienceSegments || []).map((a) => a.label),
  );
  const afterAud = normalizedSet(
    (afterSite.brandProfileV2?.audienceSegments || []).map((a) => a.label),
  );
  if (afterAud !== beforeAud) {
    const afterCount = afterSite.brandProfileV2?.audienceSegments?.length ?? 0;
    changes.push(`Audience Segments updated (${afterCount} mapped)`);
  } else {
    unchangedAreas.push("Audiences");
  }

  // 8. Topic Pillars
  const beforePillars = normalizedSet(
    (beforeSite.brandProfileV2?.topicPillars || []).map((p) => p.label),
  );
  const afterPillars = normalizedSet(
    (afterSite.brandProfileV2?.topicPillars || []).map((p) => p.label),
  );
  if (afterPillars !== beforePillars) {
    const afterCount = afterSite.brandProfileV2?.topicPillars?.length ?? 0;
    changes.push(`Topic Pillars updated (${afterCount} pillars)`);
  } else {
    unchangedAreas.push("Pillars");
  }

  const hasChanges = changes.length > 0;
  return {
    hasChanges,
    headline: hasChanges
      ? `Fresh scan complete — ${changes.length} update${changes.length === 1 ? "" : "s"} detected`
      : "Fresh scan complete — everything is already up to date (0 changes detected)",
    changes,
    unchangedAreas,
    checkedAtIso: new Date().toISOString(),
  };
}
