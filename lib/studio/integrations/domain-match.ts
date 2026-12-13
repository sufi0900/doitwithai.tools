/**
 * Strict root-domain matching utilities for per-site Studio Integrations
 * (Google Search Console & WordPress 1-Click Publish).
 *
 * Prevents cross-site / unrelated-domain connections and filters out non-website
 * GSC properties like `sc-creator-profile:tiktok.com/...` or YouTube channels.
 */

const MULTI_PART_PUBLIC_SUFFIXES = new Set([
  "com.au",
  "net.au",
  "org.au",
  "edu.au",
  "gov.au",
  "co.uk",
  "org.uk",
  "ac.uk",
  "gov.uk",
  "co.nz",
  "net.nz",
  "org.nz",
  "co.in",
  "net.in",
  "org.in",
  "com.pk",
  "org.pk",
  "net.pk",
  "com.br",
  "com.mx",
  "com.sg",
  "com.my",
  "co.za",
  "co.jp",
  "co.kr",
  "com.tr",
  "com.ua",
  "com.ar",
  "com.co",
  "com.hk",
  "com.tw",
]);

export function isCreatorProfileProperty(rawPropertyUrl: string): boolean {
  const cleaned = (rawPropertyUrl || "").trim().toLowerCase();
  return cleaned.startsWith("sc-creator-profile:");
}

export function extractNormalizedHost(rawUrlOrProperty: string): string {
  const cleaned = (rawUrlOrProperty || "").trim();
  if (!cleaned || isCreatorProfileProperty(cleaned)) return "";

  let candidate = cleaned;
  if (candidate.toLowerCase().startsWith("sc-domain:")) {
    candidate = `https://${candidate.slice("sc-domain:".length).trim()}`;
  } else if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  try {
    const parsed = new URL(candidate);
    return parsed.hostname.replace(/^www\./i, "").toLowerCase();
  } catch {
    return "";
  }
}

export function extractNormalizedRootDomain(rawUrlOrProperty: string): string {
  const host = extractNormalizedHost(rawUrlOrProperty);
  if (!host) return "";
  const parts = host.split(".").filter(Boolean);
  if (parts.length <= 2) return host;

  const lastTwo = `${parts[parts.length - 2]}.${parts[parts.length - 1]}`;
  if (MULTI_PART_PUBLIC_SUFFIXES.has(lastTwo) && parts.length >= 3) {
    return `${parts[parts.length - 3]}.${lastTwo}`;
  }
  return lastTwo;
}

export function doesPropertyMatchSiteDomain(
  propertyOrTargetUrl: string,
  studioSiteUrl: string,
): boolean {
  if (isCreatorProfileProperty(propertyOrTargetUrl)) return false;
  const targetRoot = extractNormalizedRootDomain(propertyOrTargetUrl);
  const siteRoot = extractNormalizedRootDomain(studioSiteUrl);
  if (!targetRoot || !siteRoot) return false;
  return targetRoot === siteRoot;
}
