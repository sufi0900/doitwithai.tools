import type { Project } from "./types";
import { domainsMatch } from "./external-linking-engine";
import { safeUrl } from "./model";

export type InternalPageType =
  | "homepage"
  | "pillar_hub"
  | "blog_guide"
  | "tool_app"
  | "service_product"
  | "news_update"
  | "category_index"
  | "utility";

export type InternalLinkIssueCode =
  | "self_link"
  | "duplicate_destination"
  | "unverified_internal_url"
  | "utility_destination"
  | "homepage_tagline_anchor"
  | "generic_anchor"
  | "repetitive_lead_in";

export interface InternalLinkAuditItem {
  anchorText: string;
  url: string;
  pageType: InternalPageType;
  valid: boolean;
  issueCode?: InternalLinkIssueCode;
  reason?: string;
}

export interface InternalLinkAuditReport {
  totalInternalLinks: number;
  validCount: number;
  issueCount: number;
  pageTypeCounts: Record<string, number>;
  items: InternalLinkAuditItem[];
  score: number;
  passedQualityGate: boolean;
}

const UTILITY_PATH_RE =
  /\/(api|_next|wp-admin|wp-content|wp-json|cdn-cgi|login|signin|sign-in|signup|sign-up|register|logout|cart|checkout|account|dashboard|studio|founder-hub|admin|privacy(?:-policy)?|terms(?:-of-service|-and-conditions)?|cookie-policy|disclaimer|search|feed|tag|author|navigation|contact(?:-us)?|page\/\d+)(?=\/|$)/i;

const STATIC_EXT_RE =
  /\.(jpg|jpeg|png|webp|gif|svg|pdf|css|js|xml|json|ico|woff2?|mp4|mp3|zip)$/i;

const TOOL_PATH_RE =
  /^\/(?:tools?|calculators?|generators?|checkers?|analyzers?|converters?|auditors?|templates?|studios?)\/[^/]+|(?:^\/[^/]+-(?:calculator|generator|checker|analyzer|finder|converter|auditor)\/?$)/i;

const SERVICE_PATH_RE =
  /^\/(?:features|pricing|plans?|solutions?|services?|products?|platform|shop|store|agency|consulting|hire(?:-us)?|demo|request-demo|book(?:-a)?-(?:call|demo|consultation)|consultation|get-started|start-free|ai-content-writer|ai-seo-tools)(?:\/|$)|^\/[^/]+-(?:writer|studio|platform|software|service|services|agency|consulting|consultation|suite|builder)\/?$/i;

const NEWS_PATH_RE =
  /\/(news|updates?|changelog|press|announcements?)\b|\/202[4-9]\/(0[1-9]|1[0-2])\//i;

const EDITORIAL_PREFIX_RE =
  /^\/(blog|blogs|articles?|guides?|learn|resources?|tutorials?|how-to|ai-seo|ai-tools|ai-code|ai-learn-earn|prompts?|playbooks?|insights?|academy|docs?|knowledge|wiki)\/[^/]+/i;

const BLOG_GUIDE_PATH_RE =
  /\/(blog|blogs|articles?|guides?|learn|resources?|tutorials?|how-to|ai-seo|ai-tools|ai-code|ai-learn-earn|prompts?|playbooks?|insights?|academy|docs?|knowledge|wiki)\b/i;

const HUB_PATH_RE =
  /^\/(blog|blogs|guides?|resources?|tools?|services?|solutions?|learn|ai-seo|ai-tools|ai-code|ai-learn-earn|prompts?|free-ai-resources)\/?$/i;

const GENERIC_ANCHOR_RE =
  /^(click here|here|read more|learn more|this page|this link|this article|this tool|visit here|website|link)$/i;

const HOMEPAGE_SLOGAN_RE =
  /^(put|get|make|build|grow|boost|unlock|supercharge|transform|welcome)\s+\S+\s+\S+\s+\S+|\b(put\s+ai\s+to\s+work|supercharge\s+your|unlock\s+your|grow\s+your\s+business)\b/i;

const REPETITIVE_LEAD_IN_RE =
  /\b(using this tool|using our|with our tool|check out our)\s*$/i;

export function titleFromSlug(rawUrl: string): string {
  try {
    const u = new URL(rawUrl);
    const segs = u.pathname.split("/").filter(Boolean);
    const last = segs[segs.length - 1];
    if (!last) return u.hostname.replace(/^www\./i, "");
    return last
      .replace(/[-_]+/g, " ")
      .replace(/\.[a-z0-9]+$/i, "")
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .trim();
  } catch {
    return rawUrl;
  }
}

/**
 * Classifies any website URL into a universal editorial page type.
 * Priority:
 *  1. Homepage & utility/static exclusions
 *  2. Top-level hub pages (`/blogs`, `/prompts`, `/tools`, `/ai-seo`)
 *  3. Core conversion / product / service money pages (`/features`, `/pricing`, `/ai-content-writer`, `/services/*`)
 *  4. Multi-segment editorial content sections (`/ai-seo/*`, `/prompts/*`, `/blogs/*`, `/guides/*`, `/ai-tools/*`)
 *  5. Interactive tools (`/tools/*`, `*-calculator`, `*-generator`)
 *  6. News/updates & flat root-level articles (`/my-long-article-slug`)
 */
export function classifyInternalPageType(
  rawUrl: string,
  title = "",
  snippet = "",
): InternalPageType {
  try {
    const u = new URL(rawUrl);
    const path = u.pathname.replace(/\/+$/, "") || "/";
    if (path === "/") return "homepage";
    if (UTILITY_PATH_RE.test(path) || STATIC_EXT_RE.test(path)) return "utility";
    if (HUB_PATH_RE.test(path)) return "pillar_hub";
    if (SERVICE_PATH_RE.test(path)) return "service_product";
    if (EDITORIAL_PREFIX_RE.test(path)) return "blog_guide";
    if (TOOL_PATH_RE.test(path)) return "tool_app";
    if (NEWS_PATH_RE.test(path)) return "news_update";
    if (BLOG_GUIDE_PATH_RE.test(path)) return "blog_guide";

    const segs = path.split("/").filter(Boolean);
    const segCount = segs.length;
    const leafWords = (segs[segs.length - 1] || "").split(/[-_]+/).filter(Boolean).length;
    const combined = `${title} ${snippet}`.toLowerCase();
    if (/\b(calculator|generator|checker|analyzer|interactive tool)\b/.test(combined)) {
      return "tool_app";
    }
    if (/\b(pricing|hire us|book a call|our services|request a demo)\b/.test(combined)) {
      return "service_product";
    }
    if (segCount === 1 && leafWords <= 2 && path.length <= 22) return "category_index";
    return "blog_guide";
  } catch {
    return "utility";
  }
}

/**
 * Cleans raw scraped titles / H1 taglines so the LLM never pastes a marketing slogan
 * like "Put AI to work on your SEO and content" as a mid-sentence anchor text.
 */
export function cleanNaturalTitle(
  rawUrl: string,
  rawTitle: string,
  pageType: InternalPageType,
): string {
  const host = (() => {
    try {
      return new URL(rawUrl).hostname.replace(/^www\./i, "");
    } catch {
      return "";
    }
  })();

  if (pageType === "homepage") {
    const stripped = (rawTitle || "")
      .split(/\s*[|—–:-]\s*/)[0]
      ?.trim();
    const looksLikeMarketingSlogan =
      !stripped ||
      stripped.split(/\s+/).length >= 5 ||
      HOMEPAGE_SLOGAN_RE.test(rawTitle || "") ||
      /^(put|get|make|build|grow|boost|unlock|supercharge|transform|welcome)\b/i.test(stripped);
    return looksLikeMarketingSlogan ? host || "our website" : stripped;
  }

  const base = (rawTitle || "").trim();
  if (!base) return titleFromSlug(rawUrl);
  const withoutBrandSuffix = base.replace(/\s*[|—–]\s*[^|—–]{2,45}$/, "").trim();
  return withoutBrandSuffix.length >= 4 ? withoutBrandSuffix : base;
}

export function normalizeUrlKey(raw: string): string {
  try {
    const u = new URL(raw);
    u.hash = "";
    return `${u.origin.toLowerCase()}${u.pathname.replace(/\/+$/, "") || "/"}`;
  } catch {
    return raw.trim().replace(/\/+$/, "").toLowerCase();
  }
}

function sameOriginHost(a: string, b: string): boolean {
  try {
    const ha = new URL(a).hostname.replace(/^www\./i, "").toLowerCase();
    const hb = new URL(b).hostname.replace(/^www\./i, "").toLowerCase();
    return ha === hb;
  } catch {
    return false;
  }
}

/**
 * Checks every internal Markdown link against the active site inventory, catching:
 *  - self-links, duplicate canonical URLs, utility pages, unverified/hallucinated URLs,
 *  - raw homepage H1 marketing taglines, generic anchors, and repetitive lead-in phrases.
 */
export function validateArticleInternalLinks(params: {
  markdown: string;
  siteOrigin: string;
  allowedUrls?: string[];
  currentArticleUrl?: string;
}): InternalLinkAuditReport {
  const { markdown, siteOrigin, allowedUrls, currentArticleUrl } = params;
  const allowedSet = allowedUrls?.length
    ? new Set(allowedUrls.map(normalizeUrlKey))
    : null;
  const currentKey = currentArticleUrl ? normalizeUrlKey(currentArticleUrl) : "";
  const seenInternal = new Set<string>();
  const pageTypeCounts: Record<string, number> = {};
  const items: InternalLinkAuditItem[] = [];
  let repetitiveLeadInHits = 0;

  const linkRe = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;
  let match: RegExpExecArray | null;

  while ((match = linkRe.exec(markdown)) !== null) {
    const anchorText = (match[1] || "").trim();
    const url = (match[2] || "").trim();
    if (!sameOriginHost(url, siteOrigin)) continue;

    const normKey = normalizeUrlKey(url);
    const pageType = classifyInternalPageType(url, anchorText);
    pageTypeCounts[pageType] = (pageTypeCounts[pageType] || 0) + 1;

    const preceding = markdown.slice(Math.max(0, match.index - 40), match.index).trim();
    let issueCode: InternalLinkIssueCode | undefined;
    let reason: string | undefined;

    if (currentKey && normKey === currentKey) {
      issueCode = "self_link";
      reason = "Article links to its own canonical URL.";
    } else if (seenInternal.has(normKey)) {
      issueCode = "duplicate_destination";
      reason = "Duplicate in-body link to the same canonical URL.";
    } else if (pageType === "utility") {
      issueCode = "utility_destination";
      reason = "Utility or non-SEO page should not receive automated editorial links.";
    } else if (allowedSet && !allowedSet.has(normKey)) {
      issueCode = "unverified_internal_url";
      reason = "URL is not verified in the connected site's eligible inventory.";
    } else if (GENERIC_ANCHOR_RE.test(anchorText)) {
      issueCode = "generic_anchor";
      reason = `Anchor "${anchorText}" lacks descriptive destination context.`;
    } else if (
      pageType === "homepage" &&
      (anchorText.split(/\s+/).length >= 5 || HOMEPAGE_SLOGAN_RE.test(anchorText))
    ) {
      issueCode = "homepage_tagline_anchor";
      reason = `Homepage link uses raw H1/tagline wording ("${anchorText}") instead of a clean brand or CTA anchor.`;
    } else if (REPETITIVE_LEAD_IN_RE.test(preceding)) {
      repetitiveLeadInHits++;
      if (repetitiveLeadInHits >= 2) {
        issueCode = "repetitive_lead_in";
        reason = "Repeated 'using this tool / using our' lead-in phrase across multiple links.";
      }
    }

    seenInternal.add(normKey);
    items.push({
      anchorText,
      url,
      pageType,
      valid: !issueCode,
      ...(issueCode ? { issueCode, reason } : {}),
    });
  }

  const validCount = items.filter((i) => i.valid).length;
  const issueCount = items.length - validCount;
  const hardFailures = items.filter(
    (i) =>
      i.issueCode === "self_link" ||
      i.issueCode === "unverified_internal_url" ||
      i.issueCode === "utility_destination",
  ).length;

  const score =
    items.length === 0
      ? 100
      : Math.max(0, Math.round((validCount / items.length) * 100 - hardFailures * 15));

  return {
    totalInternalLinks: items.length,
    validCount,
    issueCount,
    pageTypeCounts,
    items,
    score,
    passedQualityGate: hardFailures === 0 && issueCount <= 1,
  };
}

/**
 * Strips hard-invalid links (self-links, hallucinated URLs, utility links) while preserving
 * the surrounding sentence prose intact.
 */
export function sanitizeInvalidInternalLinks(
  markdown: string,
  report: InternalLinkAuditReport,
): string {
  const toStrip = new Set(
    report.items
      .filter(
        (i) =>
          i.issueCode === "self_link" ||
          i.issueCode === "unverified_internal_url" ||
          i.issueCode === "utility_destination",
      )
      .map((i) => normalizeUrlKey(i.url)),
  );
  if (toStrip.size === 0) return markdown;

  return markdown.replace(
    /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
    (full, anchor: string, url: string) =>
      toStrip.has(normalizeUrlKey(url)) ? anchor : full,
  );
}

/**
 * Audits and deterministically unwraps:
 *  - self-links, utility pages, unverified same-site URLs,
 *  - raw homepage H1 marketing taglines,
 *  - and 2nd+ duplicate links to the same canonical URL (preserving the 1st occurrence and surrounding prose).
 * Accepts an optional shared `seenUrls` Set for multi-section sanitization across an entire project.
 */
export function auditAndSanitizeInternalLinks(params: {
  markdown: string;
  siteOrigin: string;
  allowedUrls?: string[];
  currentArticleUrl?: string;
  seenUrls?: Set<string>;
}): { markdown: string; report: InternalLinkAuditReport; strippedCount: number } {
  const { markdown, siteOrigin, allowedUrls, currentArticleUrl, seenUrls } = params;
  const report = validateArticleInternalLinks({
    markdown,
    siteOrigin,
    allowedUrls,
    currentArticleUrl,
  });

  if (!markdown || !siteOrigin) {
    return { markdown, report, strippedCount: 0 };
  }

  const allowedSet = allowedUrls?.length
    ? new Set(allowedUrls.map(normalizeUrlKey))
    : null;
  const currentKey = currentArticleUrl ? normalizeUrlKey(currentArticleUrl) : "";
  const seen = seenUrls ?? new Set<string>();
  let strippedCount = 0;

  const cleaned = markdown.replace(
    /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
    (full, anchor: string, url: string) => {
      if (!sameOriginHost(url, siteOrigin)) return full;
      const trimmedAnchor = anchor.trim();
      const normKey = normalizeUrlKey(url);
      const pageType = classifyInternalPageType(url, trimmedAnchor);

      const isSelf = Boolean(currentKey && normKey === currentKey);
      const isUtility = pageType === "utility";
      const isUnverified = Boolean(allowedSet && !allowedSet.has(normKey));
      const isDuplicate = seen.has(normKey);
      const isHomepageTagline =
        pageType === "homepage" &&
        (trimmedAnchor.split(/\s+/).length >= 5 || HOMEPAGE_SLOGAN_RE.test(trimmedAnchor));

      if (isSelf || isUtility || isUnverified || isDuplicate || isHomepageTagline) {
        strippedCount++;
        return anchor;
      }

      seen.add(normKey);
      return full;
    },
  );

  return { markdown: cleaned, report, strippedCount };
}

/**
 * Per-section deterministic Zero-Hallucination URL Gate (0 LLM credits):
 * Unwraps ANY Markdown link `[anchor](url)` whose URL is not in the verified
 * allowlist (same-site URLs must exist in `allowedInternalUrls`, external URLs
 * must exist in `allowedExternalUrls`), preserving the surrounding sentence prose intact.
 */
export function stripUnverifiedLinksFromSection(
  markdown: string,
  params: {
    siteOrigin?: string;
    allowedInternalUrls?: string[];
    allowedExternalUrls?: string[];
  },
): { markdown: string; strippedCount: number; strippedUrls: string[] } {
  if (!markdown) return { markdown: "", strippedCount: 0, strippedUrls: [] };

  const allowedInternalSet = new Set(
    (params.allowedInternalUrls || []).filter(Boolean).map(normalizeUrlKey),
  );
  if (params.siteOrigin) {
    allowedInternalSet.add(normalizeUrlKey(params.siteOrigin));
  }
  const allowedExternalSet = new Set(
    (params.allowedExternalUrls || []).filter(Boolean).map(normalizeUrlKey),
  );
  const hasInternalAllowlist = Boolean(params.siteOrigin && allowedInternalSet.size > 0);
  const hasExternalAllowlist = allowedExternalSet.size > 0;
  let strippedCount = 0;
  const strippedUrls: string[] = [];

  const cleaned = markdown.replace(
    /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
    (full, anchor: string, rawUrl: string) => {
      const cleanUrl = rawUrl.trim();
      const normKey = normalizeUrlKey(cleanUrl);
      const isInternal = Boolean(
        params.siteOrigin && sameOriginHost(cleanUrl, params.siteOrigin),
      );
      if (isInternal) {
        if (hasInternalAllowlist && !allowedInternalSet.has(normKey)) {
          strippedCount++;
          strippedUrls.push(cleanUrl);
          return anchor;
        }
        return full;
      }
      // External link: must be backed by verified external links / sources when supplied,
      // or unwrapped if the section received zero verified external references.
      if (!hasExternalAllowlist || !allowedExternalSet.has(normKey)) {
        strippedCount++;
        strippedUrls.push(cleanUrl);
        return anchor;
      }
      return full;
    },
  );

  return { markdown: cleaned, strippedCount, strippedUrls };
}

/**
 * Walks every section and subheading of a Project in reading order, unwrapping any
 * hallucinated/unverified same-site URLs, duplicate internal link URLs (keeping the 1st occurrence),
 * utility links, and raw homepage tagline anchors while leaving all prose intact.
 */
export function sanitizeProjectInternalLinks(project: Project): {
  sections: Project["sections"];
  strippedCount: number;
} {
  const siteOrigin =
    project.writerWorkspace?.studioWebsite?.url ||
    project.brandSiteUrl ||
    project.writerWorkspace?.research?.siteScanned ||
    "";
  if (!siteOrigin) {
    return { sections: project.sections, strippedCount: 0 };
  }

  // Build strict verified allowlist of eligible same-site URLs so hallucinated 404 URLs can never survive
  const allowedUrlPool: string[] = [siteOrigin];
  for (const link of project.internalLinks || []) {
    if (link?.targetUrl) allowedUrlPool.push(link.targetUrl);
  }
  for (const link of project.writerWorkspace?.research?.internalLinks || []) {
    if (link?.url) allowedUrlPool.push(link.url);
  }
  const dna = project.writerWorkspace?.research?.siteEditorialDna;
  if (dna?.primaryCtaUrl) allowedUrlPool.push(dna.primaryCtaUrl);
  for (const cta of dna?.observedCtaPatterns || []) {
    if (cta?.targetUrl) allowedUrlPool.push(cta.targetUrl);
  }
  for (const sampled of dna?.sampledPages || []) {
    if (sampled) allowedUrlPool.push(sampled);
  }
  const allowedUrls = allowedUrlPool.length > 1 ? allowedUrlPool : undefined;

  const seenUrls = new Set<string>();
  let totalStripped = 0;
  const currentArticleUrl = project.metaPack?.canonicalUrl || undefined;

  const sections = project.sections.map((section) => {
    const mainRes = auditAndSanitizeInternalLinks({
      markdown: section.bodyMarkdown,
      siteOrigin,
      allowedUrls,
      currentArticleUrl,
      seenUrls,
    });
    totalStripped += mainRes.strippedCount;

    const subHeadings = section.subHeadings.map((sub) => {
      const subRes = auditAndSanitizeInternalLinks({
        markdown: sub.bodyMarkdown,
        siteOrigin,
        allowedUrls,
        currentArticleUrl,
        seenUrls,
      });
      totalStripped += subRes.strippedCount;
      return subRes.strippedCount > 0
        ? { ...sub, bodyMarkdown: subRes.markdown }
        : sub;
    });

    if (mainRes.strippedCount > 0 || subHeadings.some((s, i) => s !== section.subHeadings[i])) {
      return {
        ...section,
        bodyMarkdown: mainRes.markdown,
        subHeadings,
      };
    }
    return section;
  });

  return { sections, strippedCount: totalStripped };
}

export type PanelInternalLinkItem = {
  title: string;
  anchor: string;
  url: string;
  reason: string;
};

export type PanelExternalLinkItem = {
  title: string;
  url: string;
  snippet: string;
};

/**
 * Partitions project/research links into strictly isolated Internal vs External lists:
 *  - Same-site URLs matching `ownSiteOrigin` are excluded from externalLinks and moved to internalLinks.
 *  - Utility paths (/privacy, /terms-and-conditions, /author/*, /contact, /navigation) are excluded from internalLinks.
 *  - Every displayed internal title is cleaned via `cleanNaturalTitle()`.
 */
export function partitionPanelLinks(params: {
  projectInternalLinks?: Project["internalLinks"];
  researchInternalLinks?: Array<{ url: string; title: string; anchorText?: string; snippet?: string }>;
  researchExternalLinks?: Array<{ url: string; title: string; snippet?: string }>;
  references?: Array<{ url: string; title?: string; text?: string }>;
  ownSiteOrigin?: string;
}): {
  internalLinks: PanelInternalLinkItem[];
  externalLinks: PanelExternalLinkItem[];
} {
  const {
    projectInternalLinks = [],
    researchInternalLinks = [],
    researchExternalLinks = [],
    references = [],
    ownSiteOrigin = "",
  } = params;

  const isSameSite = (url: string) =>
    Boolean(ownSiteOrigin && domainsMatch(url, ownSiteOrigin));

  const internalMap = new Map<string, PanelInternalLinkItem>();
  const externalMap = new Map<string, PanelExternalLinkItem>();

  const addInternal = (url: string, rawTitle: string, rawAnchor: string, reason: string) => {
    const cleanHref = safeUrl(url);
    const key = cleanHref ? normalizeUrlKey(cleanHref) : "";
    if (!cleanHref || !key || internalMap.has(key)) return;
    const pageType = classifyInternalPageType(cleanHref, rawTitle);
    if (pageType === "utility") return;
    const cleanedTitle = cleanNaturalTitle(cleanHref, rawTitle || rawAnchor || cleanHref, pageType);
    const cleanedAnchor = cleanNaturalTitle(cleanHref, rawAnchor || cleanedTitle, pageType);
    internalMap.set(key, {
      title: cleanedTitle,
      anchor: cleanedAnchor,
      url: cleanHref,
      reason,
    });
  };

  if (projectInternalLinks.length) {
    for (const l of projectInternalLinks) {
      addInternal(
        l.targetUrl,
        l.targetTitle || l.anchorText || l.targetUrl,
        l.anchorText || l.targetTitle || l.targetUrl,
        l.category || "Verified site link",
      );
    }
  } else {
    for (const l of researchInternalLinks) {
      addInternal(
        l.url,
        l.title || l.anchorText || l.url,
        l.anchorText || l.title || l.url,
        l.snippet || "Matched site page",
      );
    }
  }

  for (const l of researchExternalLinks) {
    const cleanHref = safeUrl(l.url);
    const key = cleanHref ? normalizeUrlKey(cleanHref) : "";
    if (!cleanHref || !key) continue;
    if (isSameSite(cleanHref)) {
      addInternal(cleanHref, l.title || cleanHref, l.title || cleanHref, l.snippet || "Connected site page");
      continue;
    }
    if (!externalMap.has(key) && !internalMap.has(key)) {
      externalMap.set(key, {
        title: l.title || cleanHref,
        url: cleanHref,
        snippet: l.snippet || "",
      });
    }
  }

  for (const ref of references) {
    const cleanHref = safeUrl(ref.url);
    const key = cleanHref ? normalizeUrlKey(cleanHref) : "";
    if (!cleanHref || !key) continue;
    if (isSameSite(cleanHref)) {
      addInternal(
        cleanHref,
        ref.title || cleanHref,
        ref.title || cleanHref,
        (ref.text || "").slice(0, 140) || "Connected site page",
      );
      continue;
    }
    if (!externalMap.has(key) && !internalMap.has(key)) {
      externalMap.set(key, {
        title: ref.title || cleanHref,
        url: cleanHref,
        snippet: (ref.text || "").slice(0, 140),
      });
    }
  }

  return {
    internalLinks: [...internalMap.values()],
    externalLinks: [...externalMap.values()],
  };
}
