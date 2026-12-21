import type { ConnectedStudioSite } from "@/lib/studio/types";
import { filterSitemapByLocale } from "@/lib/studio/site-profile";
import { classifyInternalPageType } from "./internal-link-rules";
import { safeUrl, workspace } from "./model";
import type { Project, StudioWriterWebsite } from "./types";

export function writerSiteContains(siteUrl: string, candidate: string): boolean {
  try {
    const site = new URL(siteUrl);
    const page = new URL(candidate);
    const host = (url: URL) => url.hostname.toLowerCase().replace(/^www\./, "");
    const projectPath = site.pathname.match(/^\/(?:p|ai-website-builder\/studio)\/[^/]+/i)?.[0];
    return /^https?:$/.test(page.protocol) && !page.username && !page.password &&
      host(site) === host(page) && (!projectPath || page.pathname === projectPath || page.pathname.startsWith(projectPath + "/"));
  } catch {
    return false;
  }
}

export function writerProjectConflictsWithSite(
  project: Project, active: ConnectedStudioSite, sites: readonly ConnectedStudioSite[],
): boolean {
  const existing = workspace(project).studioWebsite;
  if (existing) return existing.id !== active.id;
  return !writerSiteContains(active.url, project.brandSiteUrl) &&
    sites.some((site) => site.id !== active.id && writerSiteContains(site.url, project.brandSiteUrl));
}

export function mergeStudioInternalLinks(
  websiteUrl: string, ...sources: Project["internalLinks"][]
): Project["internalLinks"] {
  const seen = new Set<string>();
  return sources.flat().filter((link) => {
    if (!writerSiteContains(websiteUrl, link.targetUrl)) return false;
    const key = new URL(link.targetUrl);
    key.hash = "";
    if (seen.has(key.href)) return false;
    seen.add(key.href);
    return true;
  }).slice(0, 60);
}

export function bindStudioWriterWebsite(project: Project, site: ConnectedStudioSite): Project {
  const isBrandProfile = site.sourceType === "brand-profile" || !site.url?.trim() || site.url.startsWith("profile://");
  const url = isBrandProfile ? "" : safeUrl(site.url)?.slice(0, 500);
  if (!isBrandProfile && !url) return project;
  const state = workspace(project);
  const brandName = site.name.trim().slice(0, 160) || (url ? new URL(url).hostname : "Brand Profile");
  const brandDna = [
    site.niche && "Niche: " + site.niche,
    site.audience && "Audience: " + site.audience,
    site.coreOfferSummary && "Core offer: " + site.coreOfferSummary,
    site.businessModel && "Business model: " + site.businessModel,
    site.primaryGoal && "Goal: " + site.primaryGoal,
    site.detectedContentPillars?.length && "Content pillars: " + site.detectedContentPillars.join(", "),
    isBrandProfile && "Workspace mode: Brand Profile (no website — do not invent internal blog links)",
    site.socialProfiles?.length &&
      "Active channels: " +
        site.socialProfiles
          .slice(0, 6)
          .map((sp) => `${sp.platform}: ${sp.handleOrUrl}`)
          .join(", "),
    site.authorAuthorityProfile?.authorName &&
      "Author: " +
        [site.authorAuthorityProfile.authorName, site.authorAuthorityProfile.authorRole]
          .filter(Boolean)
          .join(" — "),
    site.authorAuthorityProfile?.experienceAngle &&
      "First-hand angle: " + site.authorAuthorityProfile.experienceAngle,
  ].filter(Boolean).join(" | ").slice(0, 750);
  const declaredCompetitorDomains = site.declaredCompetitorDomains?.length
    ? site.declaredCompetitorDomains.slice(0, 10)
    : undefined;
  const authorAuthorityProfile = site.authorAuthorityProfile;
  const studioWebsite: StudioWriterWebsite = {
    id: site.id,
    url: url || "",
    brandName,
    brandDna,
    ...(site.brandProfileV2
      ? {
          profileVersion: site.brandProfileV2.profileVersion,
          brandProfileV2: site.brandProfileV2,
        }
      : {}),
    ...(declaredCompetitorDomains ? { declaredCompetitorDomains } : {}),
    ...(authorAuthorityProfile ? { authorAuthorityProfile } : {}),
  };
  const formerUrl = state.studioWebsite?.url || project.brandSiteUrl;
  const wrongResearch = Boolean(
    url &&
      ((state.research?.siteScanned && !writerSiteContains(url, state.research.siteScanned)) ||
        (state.research?.brandVoice?.sourceDomain &&
          !writerSiteContains(url, "https://" + state.research.brandVoice.sourceDomain) &&
          new URL(url).hostname.replace(/^www\./, "") !==
            state.research.brandVoice.sourceDomain.replace(/^www\./, ""))),
  );
  const changedSite = Boolean(
    (state.studioWebsite?.id && state.studioWebsite.id !== site.id) ||
      (url && formerUrl && !writerSiteContains(url, formerUrl)),
  );
  const existing = project.internalLinks.filter((link) => !link.id?.startsWith("studio-sitemap-"));
  const topicTokens = new Set(
    `${project.keywordCluster?.primaryKeyword || ""} ${project.projectTitle || ""}`
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 3),
  );
  const primaryLocale = site.brandProfileV2?.primaryLocale || "en";
  const localeFilteredSitemap = isBrandProfile
    ? []
    : filterSitemapByLocale(site.sitemapUrls || [], primaryLocale).matched;
  const sitemap = isBrandProfile
    ? []
    : [...localeFilteredSitemap]
        .map(({ url: linkUrl, title }, index) => {
          const pageType = classifyInternalPageType(linkUrl, title || "");
          const hay = `${linkUrl} ${title || ""}`.toLowerCase();
          let hits = 0;
          for (const tok of topicTokens) {
            if (hay.includes(tok)) hits += 2;
          }
          const editorialBoost = pageType === "blog_guide" || pageType === "pillar_hub" ? 1 : 0;
          return {
            index,
            pageType,
            score: hits + editorialBoost,
            item: {
              id: "studio-sitemap-" + site.id + "-" + index,
              targetUrl: linkUrl,
              targetTitle: (title || linkUrl).slice(0, 280),
              anchorText: (title || linkUrl).slice(0, 280),
              category: "pillar-guide" as const,
            },
          };
        })
        .filter((entry) => entry.pageType !== "utility")
        .sort((a, b) => b.score - a.score || a.index - b.index)
        .map((entry) => entry.item);
  // Put topic-matched project links first, followed by freshly scored sitemap links (up to 60)
  const internalLinks = url ? mergeStudioInternalLinks(url, existing, sitemap) : [];
  const brand = {
    ...state.brand,
    name: brandName,
    logo: site.logoDataUrl || site.logoUrl || (changedSite ? undefined : state.brand.logo),
  };
  const verifiedBrandHex =
    site.brandProfileV2?.visualIdentity.paletteVerified
      ? site.brandProfileV2.visualIdentity.palette.primary.hex
      : site.brandColorHex;
  if (changedSite || (verifiedBrandHex && verifiedBrandHex !== "#5271FF" && brand.color === "#5271FF")) {
    brand.color = verifiedBrandHex || brand.color;
  }
  const research = changedSite || wrongResearch ? undefined : state.research;
  const references = changedSite || wrongResearch ? state.references.filter((ref) => ref.purpose !== "voice" || (url ? writerSiteContains(url, ref.url) : false)) : state.references;
  const brandVoiceOverride = changedSite ? undefined : state.brandVoiceOverride;
  const nextAuthorName =
    project.authorName?.trim() ||
    authorAuthorityProfile?.authorName?.trim() ||
    "";
  const resolvedBrandSiteUrl = url || "";
  if (project.brandSiteUrl === resolvedBrandSiteUrl && state.brand.name === brandName &&
      project.authorName === nextAuthorName &&
      JSON.stringify(studioWebsite) === JSON.stringify(state.studioWebsite) &&
      JSON.stringify(internalLinks) === JSON.stringify(project.internalLinks) &&
      research === state.research && brandVoiceOverride === state.brandVoiceOverride) return project;
  return { ...project, brandSiteUrl: resolvedBrandSiteUrl, authorName: nextAuthorName, internalLinks, writerWorkspace: {
    ...state, studioWebsite, brand, brandVoiceOverride, research, references,
  } };
}
