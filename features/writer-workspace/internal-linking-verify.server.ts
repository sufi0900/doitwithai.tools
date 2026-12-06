import type { SupabaseClient } from "@supabase/supabase-js";
import {
  classifyInternalPageType,
  cleanNaturalTitle,
  type InternalPageType,
} from "./internal-linking-engine";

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

export interface DuplicateIntentPreflightResult {
  hasCollision: boolean;
  recommendation: "update-existing" | "differentiate" | "proceed";
  candidates: Array<{
    url: string;
    title: string;
    pageType: string;
    overlapScore: number;
  }>;
}

export interface InboundLinkOpportunity {
  sourceUrl: string;
  sourceTitle: string;
  sourcePageType: string;
  suggestedAnchor: string;
  reason: string;
}

const GENERIC_ANCHOR_RE =
  /^(click here|here|read more|learn more|this page|this link|this article|this tool|visit here|website|link)$/i;

const HOMEPAGE_SLOGAN_RE =
  /^(put|get|make|build|grow|boost|unlock|supercharge|transform|welcome)\s+\S+\s+\S+\s+\S+/i;

const REPETITIVE_LEAD_IN_RE =
  /\b(using this tool|using our|with our tool|check out our)\s*$/i;

function normalizeUrlKey(raw: string): string {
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
 * Phase 3 — Server-Side Internal Link Verification & Editorial Quality Gate.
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
 * Phase 3 — Pre-Draft Duplicate-Intent / Cannibalization Preflight against `studio_site_pages`.
 */
export async function detectDuplicateIntentPreflight(params: {
  supabase: SupabaseClient;
  siteId: string;
  keyword: string;
  title?: string;
}): Promise<DuplicateIntentPreflightResult> {
  const { supabase, siteId, keyword, title = "" } = params;
  const query = `${keyword} ${title}`.trim().slice(0, 180);
  if (!query) {
    return { hasCollision: false, recommendation: "proceed", candidates: [] };
  }

  const { data, error } = await supabase.rpc("search_studio_site_pages", {
    p_site_id: siteId,
    p_query: query,
    p_limit: 5,
  });

  if (error || !Array.isArray(data) || data.length === 0) {
    return { hasCollision: false, recommendation: "proceed", candidates: [] };
  }

  const kwTokens = new Set(
    keyword
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 3),
  );

  const candidates = data.map((row: any) => {
    const cleanTitle = String(row.clean_title || "");
    const path = String(row.path || "");
    const hay = `${cleanTitle} ${path}`.toLowerCase();
    let hits = 0;
    for (const tok of kwTokens) {
      if (hay.includes(tok)) hits++;
    }
    const overlapScore = kwTokens.size > 0 ? Number((hits / kwTokens.size).toFixed(2)) : 0;
    return {
      url: String(row.canonical_url || ""),
      title: cleanTitle,
      pageType: String(row.page_type || "blog_guide"),
      overlapScore,
    };
  });

  const top = candidates[0];
  const hasCollision = Boolean(top && top.overlapScore >= 0.75);
  const recommendation =
    top && top.overlapScore >= 0.9
      ? "update-existing"
      : hasCollision
        ? "differentiate"
        : "proceed";

  return { hasCollision, recommendation, candidates: candidates.slice(0, 3) };
}

/**
 * Phase 4 — Post-Publish Inbound (Reverse) Link Discovery.
 * Finds existing pages on the connected site that should link INTO a newly published article.
 */
export async function discoverInboundLinkOpportunities(params: {
  supabase: SupabaseClient;
  siteId: string;
  newArticleUrl: string;
  title: string;
  keyword: string;
  headings?: string[];
  limit?: number;
}): Promise<InboundLinkOpportunity[]> {
  const {
    supabase,
    siteId,
    newArticleUrl,
    title,
    keyword,
    headings = [],
    limit = 6,
  } = params;

  const newKey = normalizeUrlKey(newArticleUrl);
  const query = [keyword, title, ...headings.slice(0, 3)].filter(Boolean).join(" ").slice(0, 220);

  const { data, error } = await supabase.rpc("search_studio_site_pages", {
    p_site_id: siteId,
    p_query: query,
    p_limit: limit + 4,
  });

  if (error || !Array.isArray(data)) return [];

  const cleanAnchor = cleanNaturalTitle(newArticleUrl, keyword || title, "blog_guide").toLowerCase();

  return data
    .filter((row: any) => {
      const u = String(row.canonical_url || "");
      const pt = String(row.page_type || "");
      return u && normalizeUrlKey(u) !== newKey && pt !== "utility" && pt !== "homepage";
    })
    .slice(0, limit)
    .map((row: any) => {
      const pt = String(row.page_type || "blog_guide");
      return {
        sourceUrl: String(row.canonical_url),
        sourceTitle: String(row.clean_title || row.path || ""),
        sourcePageType: pt,
        suggestedAnchor: cleanAnchor,
        reason:
          pt === "pillar_hub"
            ? "Relevant topic hub — add a contextual spoke link to strengthen crawl discovery."
            : pt === "tool_app"
              ? "Related interactive tool — link in the educational help section below the tool."
              : "Topically related article — add a natural follow-up link where this concept is introduced.",
      };
    });
}
