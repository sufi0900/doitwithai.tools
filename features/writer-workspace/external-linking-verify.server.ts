/**
 * Server-Side External Link Verifier, Prose-Preserving Sanitizer & QA/Freshness Agent
 * File: features/writer-workspace/external-linking-verify.server.ts
 *
 * Module 2 (Phase 3) of the AI Content Writer Optimization Series.
 * Implements Agent 3 (Quality Assurance & Freshness Agent) + Server-Side External Link Audit:
 *  1. Audits every external link in Markdown/HTML against the approved evidence ledger & policy.
 *  2. Unwraps unverified, broken, or policy-blocked competitor links while preserving prose.
 *  3. Enforces Google `rel="sponsored" | "ugc" | "nofollow"` qualification attributes.
 *  4. Detects stale years, retired tools/models, weak anchors ("click here"), and unsupported
 *     consequential/YMYL claims (visa, legal, tax, medical, financial) for editorial review.
 *  5. Supports Selection Mode and Whole-Article Mode competitor gap placement mapping.
 */

import {
  buildHtmlRelAttribute,
  computeLexicalRelevance,
  domainsMatch,
  normalizeDomain,
  type CommercialRelationship,
  type ExternalEvidenceRecord,
  type WorkspaceExternalLinkPolicy,
} from "./external-linking-engine";

export type ExternalLinkIssueKind =
  | "unverified_external_url"
  | "policy_blocked_competitor"
  | "weak_anchor_text"
  | "missing_sponsored_rel"
  | "duplicate_external_url";

export interface ExternalLinkAuditIssue {
  kind: ExternalLinkIssueKind;
  url: string;
  anchorText: string;
  message: string;
  sanitized: boolean;
}

export interface ExternalLinkAuditReport {
  totalExternalLinks: number;
  verifiedExternalLinks: number;
  sanitizedCount: number;
  issues: ExternalLinkAuditIssue[];
  sanitizedContent: string;
}

export interface QaFreshnessFinding {
  category: "freshness" | "consequential_claim" | "anchor_grammar" | "retired_reference";
  severity: "warning" | "review_required";
  excerpt: string;
  message: string;
}

export interface EditorialQaReport {
  qaScore: number;
  reviewRequired: boolean;
  findings: QaFreshnessFinding[];
}

export interface CompetitorPlacementSuggestion {
  uniqueSubtopic: string;
  mode: "selection" | "whole_article";
  recommendedH2Heading: string;
  fitScore: number;
  rationale: string;
}

const WEAK_ANCHOR_RE = /^(?:click here|read more|learn more|here|this link|source|website|link|check this out)$/i;

const RETIRED_TECH_RE =
  /\b(gemini-2\.0-flash|gemini-2\.5-flash|gemini-2\.5-flash-lite|universal analytics|ua-\d{4,}|gpt-3\.5-turbo)\b/gi;

const CONSEQUENTIAL_CLAIM_RE =
  /\b(?:must\s+(?:hold|have|provide|submit|meet|file|pay)|eligib(?:le|ility)\s+(?:requires?|criteria)|minimum\s+(?:funds?|balance|income|score|threshold)|visa\s+subclass\s+\d+|statutory\s+deadline|tax\s+(?:deductible|exemption|penalty)|recommended\s+dosage)\b/i;

function normalizeUrlKey(raw: string): string {
  return raw.trim().replace(/#.*$/, "").replace(/\/+$/, "").toLowerCase();
}

/**
 * Audits and sanitizes external links in Markdown or HTML.
 * Unwraps invalid/competitor/hallucinated external links while keeping natural anchor prose intact,
 * and ensures HTML `<a>` tags carry the proper Google `rel` attribute.
 */
export function auditAndSanitizeExternalLinks(params: {
  content: string;
  ownSiteOrigin?: string;
  declaredCompetitorDomains?: string[];
  approvedEvidence: ExternalEvidenceRecord[];
  policy: WorkspaceExternalLinkPolicy;
}): ExternalLinkAuditReport {
  const approvedByUrl = new Map<string, ExternalEvidenceRecord>();
  for (const item of params.approvedEvidence) {
    approvedByUrl.set(normalizeUrlKey(item.url), item);
  }

  const seenExternalUrls = new Set<string>();
  const issues: ExternalLinkAuditIssue[] = [];
  let totalExternalLinks = 0;
  let verifiedExternalLinks = 0;
  let sanitizedCount = 0;

  const evaluateLink = (
    rawUrl: string,
    anchorText: string,
  ): {
    isExternal: boolean;
    keep: boolean;
    commercialRelation: CommercialRelationship;
  } => {
    if (!/^https?:\/\//i.test(rawUrl)) {
      return { isExternal: false, keep: true, commercialRelation: "editorial" };
    }
    const domain = normalizeDomain(rawUrl);
    if (params.ownSiteOrigin && domainsMatch(domain, params.ownSiteOrigin)) {
      return { isExternal: false, keep: true, commercialRelation: "editorial" };
    }

    totalExternalLinks++;
    const key = normalizeUrlKey(rawUrl);
    const approved = approvedByUrl.get(key);
    const isDeclaredCompetitor = (params.declaredCompetitorDomains || []).some((c) =>
      domainsMatch(domain, c),
    );

    if (isDeclaredCompetitor && params.policy === "guide_tutorial" && !approved) {
      issues.push({
        kind: "policy_blocked_competitor",
        url: rawUrl,
        anchorText,
        message: `Blocked declared competitor link (${domain}) under guide_tutorial policy; unwrapped while preserving prose.`,
        sanitized: true,
      });
      sanitizedCount++;
      return { isExternal: true, keep: false, commercialRelation: "editorial" };
    }

    if (approvedByUrl.size > 0 && !approved) {
      issues.push({
        kind: "unverified_external_url",
        url: rawUrl,
        anchorText,
        message: `External URL (${rawUrl}) was not in the verified evidence ledger; unwrapped while preserving prose.`,
        sanitized: true,
      });
      sanitizedCount++;
      return { isExternal: true, keep: false, commercialRelation: "editorial" };
    }

    if (seenExternalUrls.has(key)) {
      issues.push({
        kind: "duplicate_external_url",
        url: rawUrl,
        anchorText,
        message: `Duplicate external citation to ${domain}; unwrapped redundant repeat.`,
        sanitized: true,
      });
      sanitizedCount++;
      return { isExternal: true, keep: false, commercialRelation: "editorial" };
    }

    seenExternalUrls.add(key);
    verifiedExternalLinks++;

    if (WEAK_ANCHOR_RE.test(anchorText.trim()) || /^https?:\/\//i.test(anchorText.trim())) {
      issues.push({
        kind: "weak_anchor_text",
        url: rawUrl,
        anchorText,
        message: `Weak external anchor "${anchorText.trim()}"; replace with a descriptive 3–6 word phrase.`,
        sanitized: false,
      });
    }

    return {
      isExternal: true,
      keep: true,
      commercialRelation: approved?.commercialRelation || "editorial",
    };
  };

  // 1. Pass over Markdown links: [anchor](https://...)
  let sanitized = params.content.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    (full, anchor: string, url: string) => {
      const check = evaluateLink(url, anchor);
      if (!check.isExternal) return full;
      if (!check.keep) return anchor;
      return full;
    },
  );

  // 2. Pass over HTML anchor tags: <a ... href="https://..." ...>anchor</a>
  sanitized = sanitized.replace(
    /<a\b([^>]*?)href=["'](https?:\/\/[^"']+)["']([^>]*)>([\s\S]*?)<\/a>/gi,
    (full, before: string, url: string, after: string, innerHtml: string) => {
      const plainAnchor = innerHtml.replace(/<[^>]+>/g, "").trim();
      const check = evaluateLink(url, plainAnchor);
      if (!check.isExternal) return full;
      if (!check.keep) return innerHtml;

      const requiredRel = buildHtmlRelAttribute(check.commercialRelation, true);
      const attrs = `${before} ${after}`;
      const relMatch = attrs.match(/\brel=["']([^"']*)["']/i);
      const needsSponsored =
        (check.commercialRelation === "affiliate" ||
          check.commercialRelation === "sponsored") &&
        !/\bsponsored\b/i.test(relMatch?.[1] || "");

      if (needsSponsored) {
        issues.push({
          kind: "missing_sponsored_rel",
          url,
          anchorText: plainAnchor,
          message: `Added rel="sponsored" to compensated external link (${normalizeDomain(url)}).`,
          sanitized: true,
        });
        sanitizedCount++;
      }

      const cleanedBefore = before.replace(/\s*\brel=["'][^"']*["']/gi, "");
      const cleanedAfter = after.replace(/\s*\brel=["'][^"']*["']/gi, "");
      return `<a${cleanedBefore} href="${url}" rel="${requiredRel}"${cleanedAfter}>${innerHtml}</a>`;
    },
  );

  return {
    totalExternalLinks,
    verifiedExternalLinks,
    sanitizedCount,
    issues,
    sanitizedContent: sanitized,
  };
}

/**
 * Agent 3 — Editorial Quality Assurance & Freshness Agent.
 * Zero-token deterministic post-draft audit catching:
 *  - Retired tools/models referenced as current
 *  - Stale years presented as "current" / "latest"
 *  - Consequential/YMYL claims missing an official authority citation
 */
export function runEditorialQaAndFreshnessAudit(params: {
  content: string;
  policy: WorkspaceExternalLinkPolicy;
  approvedEvidence: ExternalEvidenceRecord[];
  currentYear?: number;
}): EditorialQaReport {
  const currentYear = params.currentYear ?? new Date().getUTCFullYear();
  const findings: QaFreshnessFinding[] = [];
  const plainText = params.content.replace(/<[^>]+>/g, " ");

  // 1. Retired tools / models check
  const seenRetired = new Set<string>();
  for (const m of plainText.matchAll(RETIRED_TECH_RE)) {
    const token = m[0];
    const key = token.toLowerCase();
    if (seenRetired.has(key)) continue;
    seenRetired.add(key);
    findings.push({
      category: "retired_reference",
      severity: "warning",
      excerpt: token,
      message: `Draft references "${token}", which is retired or deprecated—verify whether historical context is intended or update to the current equivalent.`,
    });
  }

  // 2. Stale year presented as current/latest
  const staleCurrentRe = new RegExp(
    `\\b(?:current(?:ly)?|latest|as of|in)\\s+(201\\d|202[0-${Math.min(9, Math.max(0, (currentYear % 10) - 3))}])\\b`,
    "gi",
  );
  for (const m of plainText.matchAll(staleCurrentRe)) {
    const year = Number.parseInt(m[1]!, 10);
    if (year <= currentYear - 3) {
      findings.push({
        category: "freshness",
        severity: "warning",
        excerpt: m[0],
        message: `Phrase "${m[0]}" presents ${year} data as current in ${currentYear}; verify or update to the latest figure.`,
      });
      if (findings.length >= 6) break;
    }
  }

  // 3. Consequential / YMYL Claim Guard
  const hasOfficialAuthority = params.approvedEvidence.some(
    (src) =>
      src.sourceRole === "official_authority" ||
      src.sourceRole === "primary_study_dataset",
  );
  if (params.policy === "consequential_ymyl" || CONSEQUENTIAL_CLAIM_RE.test(plainText)) {
    const sentences = plainText.split(/(?<=[.!?])\s+/).filter((s) => s.length > 25);
    for (const sentence of sentences) {
      if (!CONSEQUENTIAL_CLAIM_RE.test(sentence)) continue;
      const sentenceHasLink = /https?:\/\//i.test(sentence) || /\]\([^)]+\)/.test(sentence);
      if (!sentenceHasLink && !hasOfficialAuthority) {
        findings.push({
          category: "consequential_claim",
          severity: "review_required",
          excerpt: sentence.trim().slice(0, 180),
          message:
            "Material regulatory, legal, medical, or financial claim has no verified official authority source; narrow the claim or attach an official source before publishing.",
        });
        break;
      }
    }
  }

  const penalty = findings.reduce(
    (sum, f) => sum + (f.severity === "review_required" ? 18 : 8),
    0,
  );
  const qaScore = Math.max(40, 100 - penalty);
  const reviewRequired = findings.some((f) => f.severity === "review_required");

  return {
    qaScore,
    reviewRequired,
    findings,
  };
}

/**
 * Maps net-new competitor subtopics to either the user's selected section (Selection Mode)
 * or the exact best-fitting H2 section in the full article (Whole-Article Mode).
 */
export function mapCompetitorGapsToArticlePlacements(params: {
  uniqueSubtopics: string[];
  articleHeadings: string[];
  selectedSectionHeading?: string;
}): CompetitorPlacementSuggestion[] {
  const isSelectionMode = Boolean(params.selectedSectionHeading?.trim());
  const targetHeadings =
    params.articleHeadings.length > 0 ? params.articleHeadings : ["Introduction"];

  return params.uniqueSubtopics.map((subtopic) => {
    if (isSelectionMode && params.selectedSectionHeading) {
      const fitScore = computeLexicalRelevance(
        subtopic,
        params.selectedSectionHeading,
      );
      return {
        uniqueSubtopic: subtopic,
        mode: "selection",
        recommendedH2Heading: params.selectedSectionHeading,
        fitScore,
        rationale:
          fitScore >= 0.2
            ? `Fits naturally inside selected section "${params.selectedSectionHeading}".`
            : `Can be woven as a concise callout or supporting point inside "${params.selectedSectionHeading}".`,
      };
    }

    let bestHeading = targetHeadings[0]!;
    let bestScore = -1;
    for (const heading of targetHeadings) {
      const score = computeLexicalRelevance(subtopic, heading);
      if (score > bestScore) {
        bestScore = score;
        bestHeading = heading;
      }
    }

    const suggestNewSection = bestScore < 0.12;
    return {
      uniqueSubtopic: subtopic,
      mode: "whole_article",
      recommendedH2Heading: suggestNewSection
        ? `New H2: ${subtopic}`
        : bestHeading,
      fitScore: Math.max(0, bestScore),
      rationale: suggestNewSection
        ? `No existing H2 covers "${subtopic}" closely—best added as a focused standalone H2 or FAQ.`
        : `Highest topical overlap (${Math.round(bestScore * 100)}%) with existing section "${bestHeading}".`,
    };
  });
}
