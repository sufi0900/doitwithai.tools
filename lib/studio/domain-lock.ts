/**
 * Strict Same-Domain Lock for Studio SEO Workbenches (/studio/on-page, /studio/technical, /studio/off-page).
 * Prevents users on a 1-site workspace from auditing unrelated third-party domains while allowing
 * apex/www equivalence and optional subdomains of the connected website.
 */

export function normalizeApexHost(rawUrlOrHost: string): string {
  const trimmed = (rawUrlOrHost || "").trim();
  if (!trimmed) return "";
  try {
    const withProto = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const parsed = new URL(withProto);
    return parsed.hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return trimmed
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/^www\./, "")
      .split("/")[0]
      ?.split(":")[0] || "";
  }
}

/**
 * Returns true if `candidateUrl` belongs to the same connected website domain
 * (matches apex/www or a subdomain of the connected domain).
 */
export function isSameConnectedSite(
  candidateUrl: string,
  connectedSiteUrl: string,
): boolean {
  const siteHost = normalizeApexHost(connectedSiteUrl);
  const candidateHost = normalizeApexHost(candidateUrl);
  if (!siteHost || !candidateHost) return false;
  return (
    candidateHost === siteHost || candidateHost.endsWith(`.${siteHost}`)
  );
}

export type DomainLockResult =
  | { ok: true; normalizedUrl: string; hostname: string }
  | { ok: false; reason: string };

/**
 * Validates that a user-submitted audit URL belongs strictly to their connected site.
 * Accepts either a full URL on the connected domain or a relative path (e.g. "/blog/seo-guide").
 */
export function assertUrlMatchesConnectedSite(
  rawCandidate: string,
  connectedSiteUrl: string,
): DomainLockResult {
  const siteHost = normalizeApexHost(connectedSiteUrl);
  if (!siteHost) {
    return {
      ok: false,
      reason: "Connect a website in Studio before running page audits.",
    };
  }

  const trimmed = (rawCandidate || "").trim();
  if (!trimmed) {
    return {
      ok: false,
      reason: "Select a URL from your connected sitemap or enter a page path.",
    };
  }

  let resolved: URL;
  try {
    if (trimmed.startsWith("/")) {
      const baseOrigin = /^https?:\/\//i.test(connectedSiteUrl)
        ? new URL(connectedSiteUrl).origin
        : `https://${siteHost}`;
      resolved = new URL(trimmed, baseOrigin);
    } else {
      const withProto = /^https?:\/\//i.test(trimmed)
        ? trimmed
        : `https://${trimmed}`;
      resolved = new URL(withProto);
    }
  } catch {
    return {
      ok: false,
      reason: `Enter a valid URL or path belonging to ${siteHost}.`,
    };
  }

  if (resolved.protocol !== "http:" && resolved.protocol !== "https:") {
    return {
      ok: false,
      reason: "Only http:// and https:// URLs are supported.",
    };
  }

  if (!isSameConnectedSite(resolved.href, connectedSiteUrl)) {
    return {
      ok: false,
      reason: `Audits are locked to your connected domain (${siteHost}). Switch or add a new site in the Workspace Hub to audit another domain.`,
    };
  }

  return {
    ok: true,
    normalizedUrl: resolved.href,
    hostname: resolved.hostname.toLowerCase(),
  };
}
