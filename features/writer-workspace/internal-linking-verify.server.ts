import type { SupabaseClient } from "@supabase/supabase-js";
import {
  auditAndSanitizeInternalLinks,
  cleanNaturalTitle,
  normalizeUrlKey,
  sanitizeInvalidInternalLinks,
  sanitizeProjectInternalLinks,
  validateArticleInternalLinks,
  type InternalLinkAuditItem,
  type InternalLinkAuditReport,
  type InternalLinkIssueCode,
} from "./internal-link-rules";

export {
  auditAndSanitizeInternalLinks,
  sanitizeInvalidInternalLinks,
  sanitizeProjectInternalLinks,
  validateArticleInternalLinks,
  type InternalLinkAuditItem,
  type InternalLinkAuditReport,
  type InternalLinkIssueCode,
};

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
