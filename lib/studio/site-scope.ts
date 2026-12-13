import type { ConnectedStudioSite } from "./types";

export function studioSiteKey(siteId: string | null | undefined, suffix: string) {
  return `studio:${siteId ? encodeURIComponent(siteId) : "@unassigned"}:${suffix}`;
}

function websiteUrl(raw: string): URL | null {
  try {
    raw = raw.trim();
    const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`);
    return /^https?:$/.test(url.protocol) && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

export function isBrandProfileSite(
  site: Pick<ConnectedStudioSite, "url" | "sourceType"> | null | undefined,
): boolean {
  if (!site) return false;
  if (site.sourceType === "brand-profile") return true;
  const raw = (site.url || "").trim();
  return !raw || raw.startsWith("profile://");
}

export function hasConnectedWebsite(
  site: Pick<ConnectedStudioSite, "url" | "sourceType"> | null | undefined,
): boolean {
  if (!site || isBrandProfileSite(site)) return false;
  return Boolean(websiteUrl(site.url));
}

export function studioSiteDomain(
  site: Pick<ConnectedStudioSite, "url"> & { sourceType?: ConnectedStudioSite["sourceType"] },
) {
  if (site.sourceType === "brand-profile" || !site.url?.trim() || site.url.startsWith("profile://")) {
    return "";
  }
  return websiteUrl(site.url)?.hostname.toLowerCase().replace(/^www\./, "") || site.url;
}

function sitePath(url: URL): string {
  return url.pathname.replace(/\/+$/, "");
}

export type StudioArticleIdentity = { siteId?: string; siteUrl?: string };

/** Existing explicit ownership takes precedence. Older drafts can be attributed
 * only to a unique connected website matching their saved URL. */
export function studioArticleOwner(
  article: StudioArticleIdentity,
  sites: readonly ConnectedStudioSite[],
): string | undefined {
  if (article.siteId) return article.siteId;
  if (!article.siteUrl) return undefined;
  const page = websiteUrl(article.siteUrl);
  if (!page) return undefined;
  const host = studioSiteDomain({ url: page.href });
  const path = sitePath(page);
  const builderProject = (pathname: string) => pathname.match(/^\/(?:p|ai-website-builder\/studio)\/[^/]+/i)?.[0];
  const pageProject = builderProject(path);
  let match: string | undefined;
  let matchLength = -1;
  for (const site of sites) {
    if (!hasConnectedWebsite(site)) continue;
    if (host !== studioSiteDomain(site)) continue;
    const url = websiteUrl(site.url);
    if (!url) continue;
    const prefix = sitePath(url);
    if (pageProject && builderProject(prefix) !== pageProject) continue;
    if (prefix && path !== prefix && !path.startsWith(`${prefix}/`)) continue;
    if (prefix.length > matchLength) {
      match = site.id;
      matchLength = prefix.length;
    } else if (prefix.length === matchLength) {
      match = undefined;
    }
  }
  return match;
}

export function studioArticleMatchesSite(
  article: StudioArticleIdentity,
  activeSite: ConnectedStudioSite | null,
  sites: readonly ConnectedStudioSite[],
) {
  const owner = studioArticleOwner(article, sites);
  return activeSite ? owner === activeSite.id : owner === undefined;
}

export function studioSwitchDestination(section: string, articleId?: string) {
  const base = section.split(/[?#]/, 1)[0].replace(/\/+$/, "");
  if (base === "/studio/writer" && articleId) {
    return `${base}?${new URLSearchParams({ mode: "editor", articleId })}`;
  }
  return base || "/studio";
}
