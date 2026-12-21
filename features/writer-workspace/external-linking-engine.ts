/**
 * Universal 2027 External Linking, 3-Domain Isolation & Workspace Policy Engine
 * File: features/writer-workspace/external-linking-engine.ts
 *
 * Module 2 (Phase 1) of the AI Content Writer Optimization Series.
 * Pure, deterministic, zero-LLM-token engine that:
 *  1. Enforces strict 3-domain isolation (`own_site` | `declared_competitor` | `external_authority`).
 *  2. Classifies any global external URL into 6 universal source roles.
 *  3. Evaluates source ownership, competitor relationship, article format policy,
 *     and commercial relationship independently.
 *  4. Partitions single-pass web research into:
 *       - Bucket A: Read-only SERP & Competitor Intelligence (with Relevance + Freshness Gates)
 *       - Bucket B: Approved Publishable External Evidence (with Google `rel` qualification)
 *  5. Produces a low-noise, claim-first section citation directive so the Drafting Agent
 *     stays 90% focused on engaging, natural narrative flow.
 */

import type { ResearchLinkItem } from "./types";

export type DomainIsolationRole =
  | "own_site"
  | "declared_competitor"
  | "external_authority";

export type ExternalSourceRole =
  | "official_authority"
  | "primary_study_dataset"
  | "first_party_vendor"
  | "independent_review"
  | "original_reporting"
  | "secondary_blog";

export type CompetitorRelationship =
  | "none"
  | "indirect"
  | "direct_competitor";

export type CommercialRelationship =
  | "editorial"
  | "affiliate"
  | "sponsored"
  | "ugc"
  | "unendorsed";

export type WorkspaceExternalLinkPolicy =
  | "guide_tutorial"
  | "comparison_review"
  | "news_commentary"
  | "consequential_ymyl";

export type ExternalPolicyDecision =
  | "approved"
  | "suppressed_competitor"
  | "suppressed_own_site"
  | "hold_for_review"
  | "ignored_irrelevant"
  | "ignored_stale";

export interface ExternalEvidenceRecord {
  sourceId: string;
  url: string;
  domain: string;
  title: string;
  excerpt: string;
  isolationRole: DomainIsolationRole;
  sourceRole: ExternalSourceRole;
  competitorStatus: CompetitorRelationship;
  commercialRelation: CommercialRelationship;
  relQualifier: "" | "sponsored" | "ugc" | "nofollow";
  policyDecision: ExternalPolicyDecision;
  policyReason: string;
  relevanceScore: number;
  publishedYear?: number | null;
  checkedAt?: string;
}

export interface PartitionedResearchSources {
  policy: WorkspaceExternalLinkPolicy;
  /** Bucket A: Read-only competitor & SERP intelligence for outlines/gaps (never auto-linked in guides) */
  competitorIntelBucket: ExternalEvidenceRecord[];
  /** Bucket B: Approved publishable external evidence cards */
  approvedExternalBucket: ExternalEvidenceRecord[];
  /** Audit trail of suppressed, irrelevant, stale, or held sources */
  suppressedOrHeld: ExternalEvidenceRecord[];
}

const STOPWORDS = new Set([
  "the", "and", "for", "with", "from", "that", "this", "into", "your", "their",
  "about", "what", "when", "where", "which", "how", "why", "best", "guide",
  "complete", "ultimate", "step", "using", "more", "most", "over", "than",
  "have", "has", "are", "was", "were", "can", "will", "should", "must",
]);

const OFFICIAL_AUTHORITY_DOMAINS = [
  "developers.google.com",
  "support.google.com",
  "search.google.com",
  "thinkwithgoogle.com",
  "ads.google.com",
  "business.facebook.com",
  "developers.facebook.com",
  "business.linkedin.com",
  "ads.tiktok.com",
  "help.shopify.com",
  "wordpress.org",
  "docs.aws.amazon.com",
  "developers.cloudflare.com",
  "schema.org",
  "w3.org",
  "developer.mozilla.org",
  "rfc-editor.org",
  "ietf.org",
  "who.int",
  "oecd.org",
  "un.org",
  "ec.europa.eu",
  "europa.eu",
  "nist.gov",
  "ftc.gov",
  "irs.gov",
  "sec.gov",
  "cdc.gov",
  "nih.gov",
  "fda.gov",
  "bls.gov",
  "census.gov",
  "homeaffairs.gov.au",
  "cricos.education.gov.au",
  "gov.uk",
  "canada.ca",
];

const DOCUMENT_REPOSITORY_HOST_RE =
  /(?:^|\.)(?:researchgate\.net|academia\.edu|scribd\.com|slideshare\.net|studocu\.com|coursehero\.com|issuu\.com|docplayer\.|pdfcoffee\.|semanticscholar\.org)$/i;

const DIRECT_PDF_OR_THESIS_PATH_RE =
  /(?:\.pdf(?:$|[?#])|\/(?:download|viewcontent\.cgi|bitstream|handle|eprints|thesis|dissertation)\b|\/wp-content\/uploads\/[^?#]*\.pdf)/i;

const ACADEMIC_THESIS_OR_SYLLABUS_TITLE_RE =
  /(?:\b(?:unit\s+[ivx1-9]+\s+|lecture\s+notes?|syllabus|dissertation|master['’]?s?\s+thesis|phd\s+thesis|a\s+case\s+study\s+of\s+)\b|-\s*t?hesis\.pdf)/i;

/**
 * Returns true when an external URL is a raw PDF download, student thesis, lecture notes,
 * or third-party document repository rather than a clean first-party web page.
 * Official government/standards PDFs (.gov, .int, w3.org, nist.gov) are exempted only when highly relevant.
 */
export function isUnverifiedDocumentOrThesisUrl(
  rawUrl: string,
  title = "",
  snippet = "",
): boolean {
  const domain = normalizeDomain(rawUrl);
  if (!domain) return true;
  if (DOCUMENT_REPOSITORY_HOST_RE.test(domain)) return true;

  const isOfficialGovStandard =
    /\.(gov|mil|int)(\.[a-z]{2})?$/i.test(domain) ||
    /\.gov\.[a-z]{2}$/i.test(domain) ||
    ["w3.org", "nist.gov", "ietf.org", "rfc-editor.org", "who.int", "oecd.org"].some((d) =>
      domainsMatch(domain, d),
    );
  if (isOfficialGovStandard) return false;

  if (DIRECT_PDF_OR_THESIS_PATH_RE.test(rawUrl)) return true;
  if (ACADEMIC_THESIS_OR_SYLLABUS_TITLE_RE.test(`${title} ${snippet}`)) return true;
  return false;
}

const PRIMARY_STUDY_DOMAINS = [
  "arxiv.org",
  "doi.org",
  "nature.com",
  "science.org",
  "pubmed.ncbi.nlm.nih.gov",
  "pewresearch.org",
  "ourworldindata.org",
  "statista.com",
  "crossref.org",
  "acm.org",
  "ieee.org",
  "nber.org",
];

const ORIGINAL_REPORTING_DOMAINS = [
  "reuters.com",
  "apnews.com",
  "bloomberg.com",
  "ft.com",
  "wsj.com",
  "nytimes.com",
  "theguardian.com",
  "bbc.com",
  "bbc.co.uk",
  "techcrunch.com",
  "theverge.com",
  "arstechnica.com",
  "wired.com",
  "searchengineland.com",
  "searchenginejournal.com",
];

const CONSEQUENTIAL_TOPIC_RE =
  /\b(visa|immigration|citizenship|cricos|passport|tax(?:es|ation)?|irs|legal|lawsuit|statute|regulation|compliance|gdpr|hipaa|medical|clinical|dosage|diagnosis|treatment|prescription|mortgage|fiduciary|securities|loan\s+eligibility)\b/i;

export function normalizeDomain(rawUrlOrDomain: string): string {
  const trimmed = String(rawUrlOrDomain || "").trim().toLowerCase();
  if (!trimmed) return "";
  try {
    const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    return new URL(withProto).hostname.replace(/^www\./i, "");
  } catch {
    return trimmed
      .replace(/^https?:\/\//i, "")
      .replace(/^www\./i, "")
      .split(/[/?#]/)[0] || "";
  }
}

export function domainsMatch(a: string, b: string): boolean {
  const da = normalizeDomain(a);
  const db = normalizeDomain(b);
  if (!da || !db) return false;
  return da === db || da.endsWith(`.${db}`) || db.endsWith(`.${da}`);
}

export function extractTokens(text: string): string[] {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w));
}

export function computeLexicalRelevance(
  queryText: string,
  candidateText: string,
): number {
  const qTokens = Array.from(new Set(extractTokens(queryText)));
  if (qTokens.length === 0) return 0.5;
  const cSet = new Set(extractTokens(candidateText));
  if (cSet.size === 0) return 0;
  let hits = 0;
  for (const t of qTokens) {
    if (cSet.has(t)) hits++;
  }
  return Number((hits / qTokens.length).toFixed(3));
}

/**
 * Infers the governing Workspace External Link Policy from article archetype + topic.
 */
export function inferWorkspaceExternalPolicy(params: {
  archetype?: string;
  topic?: string;
  explicitPolicy?: WorkspaceExternalLinkPolicy;
}): WorkspaceExternalLinkPolicy {
  if (params.explicitPolicy) return params.explicitPolicy;
  const topic = String(params.topic || "");
  const archetype = String(params.archetype || "").toLowerCase();

  if (CONSEQUENTIAL_TOPIC_RE.test(topic)) {
    return "consequential_ymyl";
  }
  if (/news|update|announcement|commentary|roundup/i.test(archetype)) {
    return "news_commentary";
  }
  if (/comparison|review|best|vs|alternatives|benchmark/i.test(archetype) || /\b(vs\.?|versus|best\s+\w+\s+tools?|top\s+\d+|comparison|review)\b/i.test(topic)) {
    return "comparison_review";
  }
  return "guide_tutorial";
}

/**
 * Classifies any global external URL into one of 6 universal source roles.
 */
export function classifyExternalSourceRole(
  rawUrl: string,
  title = "",
  snippet = "",
): ExternalSourceRole {
  const domain = normalizeDomain(rawUrl);
  let pathname = "/";
  try {
    pathname = new URL(rawUrl).pathname.toLowerCase();
  } catch {
    pathname = "/";
  }
  const combined = `${title} ${snippet}`.toLowerCase();

  // 1. Official regulators, government, canonical standards & clean academic web pages
  // (raw PDF downloads / student thesis repositories are explicitly excluded above)
  if (
    /\.(gov|mil|int)(\.[a-z]{2})?$/i.test(domain) ||
    /\.gov\.[a-z]{2}$/i.test(domain) ||
    OFFICIAL_AUTHORITY_DOMAINS.some((d) => domainsMatch(domain, d))
  ) {
    return "official_authority";
  }

  // Academic HTML pages (.edu / .ac.*) are treated as primary_study_dataset only when clean HTML (never raw PDFs)
  if (
    (/\.(edu)(\.[a-z]{2})?$/i.test(domain) || /\.ac\.[a-z]{2}$/i.test(domain)) &&
    !isUnverifiedDocumentOrThesisUrl(rawUrl, title, snippet)
  ) {
    return "primary_study_dataset";
  }

  // 2. Primary studies, peer-reviewed research & datasets
  if (
    PRIMARY_STUDY_DOMAINS.some((d) => domainsMatch(domain, d)) ||
    /\/(research|study|studies|whitepaper|dataset|datasets|benchmark-report)\b/i.test(pathname) ||
    /\b(peer[- ]reviewed|original study|survey of \d|empirical dataset|doi:)\b/i.test(combined)
  ) {
    return "primary_study_dataset";
  }

  // 3. Original reporting / journalism
  if (
    ORIGINAL_REPORTING_DOMAINS.some((d) => domainsMatch(domain, d)) ||
    /\/(press-release|newsroom|announcements)\b/i.test(pathname)
  ) {
    return "original_reporting";
  }

  // 4. First-party product / vendor documentation or official product page
  if (
    /^(docs|help|support|developers|api|status)\./i.test(domain) ||
    /\/(docs|documentation|pricing|features|help|support|changelog|security|specs|product)\b/i.test(
      pathname,
    ) ||
    pathname === "/"
  ) {
    return "first_party_vendor";
  }

  // 5. Independent review / testing publication
  if (/\b(hands-on test|lab test|independent benchmark|methodology)\b/i.test(combined)) {
    return "independent_review";
  }

  return "secondary_blog";
}

/**
 * Resolves Google Search Central `rel` qualification attribute based purely on commercial relationship.
 * Ordinary unpaid editorial links return "" (no rel qualifier needed).
 */
export function resolveExternalRelQualifier(
  commercialRelation: CommercialRelationship,
): "" | "sponsored" | "ugc" | "nofollow" {
  switch (commercialRelation) {
    case "affiliate":
    case "sponsored":
      return "sponsored";
    case "ugc":
      return "ugc";
    case "unendorsed":
      return "nofollow";
    case "editorial":
    default:
      return "";
  }
}

export function buildHtmlRelAttribute(
  commercialRelation: CommercialRelationship,
  openInNewTab = true,
): string {
  const parts: string[] = [];
  if (openInNewTab) {
    parts.push("noopener", "noreferrer");
  }
  const qualifier = resolveExternalRelQualifier(commercialRelation);
  if (qualifier) parts.push(qualifier);
  return parts.join(" ");
}

/**
 * Extracts a likely publication/content year from URL, title, or snippet for the Freshness Gate.
 */
export function detectContentYear(rawUrl: string, title = "", snippet = ""): number | null {
  const text = `${rawUrl} ${title} ${snippet}`;
  const matches = Array.from(text.matchAll(/\b(20[12]\d)\b/g)).map((m) =>
    Number.parseInt(m[1]!, 10),
  );
  if (matches.length === 0) return null;
  return Math.max(...matches);
}

function makeSourceId(domain: string, index: number): string {
  const slug = domain.replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 24);
  return `ext_${slug || "src"}_${index + 1}`;
}

/**
 * Evaluates a single candidate external URL across all 4 independent dimensions:
 * 1. Domain Isolation (`own_site` vs `declared_competitor` vs `external_authority`)
 * 2. Universal Source Role (6 roles)
 * 3. Workspace Policy (`guide_tutorial`, `comparison_review`, `news_commentary`, `consequential_ymyl`)
 * 4. Relevance & Freshness Gates
 */
export function evaluateExternalCandidate(params: {
  url: string;
  title?: string;
  snippet?: string;
  ownSiteOrigin?: string;
  declaredCompetitorDomains?: string[];
  policy: WorkspaceExternalLinkPolicy;
  topicQuery: string;
  commercialRelation?: CommercialRelationship;
  currentYear?: number;
  index?: number;
}): ExternalEvidenceRecord {
  const domain = normalizeDomain(params.url);
  const title = (params.title || domain || "External Source").trim();
  const snippet = (params.snippet || "").trim();
  const commercialRelation = params.commercialRelation || "editorial";
  const relQualifier = resolveExternalRelQualifier(commercialRelation);
  const currentYear = params.currentYear ?? new Date().getUTCFullYear();
  const publishedYear = detectContentYear(params.url, title, snippet);
  const relevanceScore = computeLexicalRelevance(
    params.topicQuery,
    `${domain} ${params.url} ${title} ${snippet}`,
  );
  const sourceRole = classifyExternalSourceRole(params.url, title, snippet);

  // 1. Strict 3-Domain Isolation
  if (params.ownSiteOrigin && domainsMatch(domain, params.ownSiteOrigin)) {
    return {
      sourceId: makeSourceId(domain, params.index ?? 0),
      url: params.url,
      domain,
      title,
      excerpt: snippet,
      isolationRole: "own_site",
      sourceRole,
      competitorStatus: "none",
      commercialRelation,
      relQualifier,
      policyDecision: "suppressed_own_site",
      policyReason: "Own workspace domain belongs to Internal Linking (Module 1), not external citations.",
      relevanceScore,
      publishedYear,
    };
  }

  const isDeclaredCompetitor = (params.declaredCompetitorDomains || []).some((comp) =>
    domainsMatch(domain, comp),
  );
  const isolationRole: DomainIsolationRole = isDeclaredCompetitor
    ? "declared_competitor"
    : "external_authority";
  const competitorStatus: CompetitorRelationship = isDeclaredCompetitor
    ? "direct_competitor"
    : sourceRole === "secondary_blog"
      ? "indirect"
      : "none";

  // 1b. Block direct PDF downloads, student theses, lecture syllabi & third-party document repositories
  if (isUnverifiedDocumentOrThesisUrl(params.url, title, snippet)) {
    return {
      sourceId: makeSourceId(domain, params.index ?? 0),
      url: params.url,
      domain,
      title,
      excerpt: snippet,
      isolationRole,
      sourceRole,
      competitorStatus,
      commercialRelation,
      relQualifier,
      policyDecision: "ignored_irrelevant",
      policyReason:
        "Direct PDF download, student thesis, or third-party document repository excluded in favor of first-party web documentation.",
      relevanceScore,
      publishedYear,
    };
  }

  // 2. Freshness Gate (flag clearly stale content > 3 years old unless official standard/doc)
  const isStale =
    publishedYear !== null &&
    publishedYear <= currentYear - 4 &&
    sourceRole !== "official_authority";

  if (isStale) {
    return {
      sourceId: makeSourceId(domain, params.index ?? 0),
      url: params.url,
      domain,
      title,
      excerpt: snippet,
      isolationRole,
      sourceRole,
      competitorStatus,
      commercialRelation,
      relQualifier,
      policyDecision: "ignored_stale",
      policyReason: `Content appears outdated (${publishedYear}); excluded by Freshness Gate.`,
      relevanceScore,
      publishedYear,
    };
  }

  // 3. Mandatory Topical Relevance Gate (applies to EVERY domain including .gov/.edu — no blind bypass!)
  const minRelevance =
    sourceRole === "official_authority"
      ? 0.16
      : sourceRole === "primary_study_dataset"
        ? 0.25
        : 0.18;
  if (params.topicQuery.trim().length > 0 && relevanceScore < minRelevance) {
    return {
      sourceId: makeSourceId(domain, params.index ?? 0),
      url: params.url,
      domain,
      title,
      excerpt: snippet,
      isolationRole,
      sourceRole,
      competitorStatus,
      commercialRelation,
      relQualifier,
      policyDecision: "ignored_irrelevant",
      policyReason: `Low topical overlap (${Math.round(relevanceScore * 100)}%, required >=${Math.round(minRelevance * 100)}%) with article topic; excluded by Relevance Gate.`,
      relevanceScore,
      publishedYear,
    };
  }

  // 4. Policy Evaluation by Article Format
  if (params.policy === "consequential_ymyl") {
    if (sourceRole === "official_authority" || sourceRole === "primary_study_dataset") {
      return {
        sourceId: makeSourceId(domain, params.index ?? 0),
        url: params.url,
        domain,
        title,
        excerpt: snippet,
        isolationRole,
        sourceRole,
        competitorStatus,
        commercialRelation,
        relQualifier,
        policyDecision: "approved",
        policyReason: "Responsible official authority or primary dataset verified for consequential claim.",
        relevanceScore,
        publishedYear,
      };
    }
    return {
      sourceId: makeSourceId(domain, params.index ?? 0),
      url: params.url,
      domain,
      title,
      excerpt: snippet,
      isolationRole,
      sourceRole,
      competitorStatus,
      commercialRelation,
      relQualifier,
      policyDecision: "hold_for_review",
      policyReason:
        "Consequential/YMYL policy requires an official authority or primary dataset; secondary/agency source held for editorial review.",
      relevanceScore,
      publishedYear,
    };
  }

  if (params.policy === "comparison_review") {
    if (
      sourceRole === "first_party_vendor" ||
      sourceRole === "official_authority" ||
      sourceRole === "primary_study_dataset" ||
      sourceRole === "independent_review" ||
      sourceRole === "original_reporting"
    ) {
      return {
        sourceId: makeSourceId(domain, params.index ?? 0),
        url: params.url,
        domain,
        title,
        excerpt: snippet,
        isolationRole,
        sourceRole,
        competitorStatus,
        commercialRelation,
        relQualifier,
        policyDecision: "approved",
        policyReason: isDeclaredCompetitor
          ? "Official product page permitted on editorial merit in comparison/review format."
          : "Primary vendor, official, or independent benchmark source approved for comparison.",
        relevanceScore,
        publishedYear,
      };
    }
    return {
      sourceId: makeSourceId(domain, params.index ?? 0),
      url: params.url,
      domain,
      title,
      excerpt: snippet,
      isolationRole,
      sourceRole,
      competitorStatus,
      commercialRelation,
      relQualifier,
      policyDecision: "suppressed_competitor",
      policyReason: "Secondary commentary blog suppressed in comparison format; use official product pages or independent tests.",
      relevanceScore,
      publishedYear,
    };
  }

  if (params.policy === "news_commentary") {
    if (
      sourceRole === "official_authority" ||
      sourceRole === "primary_study_dataset" ||
      sourceRole === "original_reporting" ||
      sourceRole === "first_party_vendor"
    ) {
      return {
        sourceId: makeSourceId(domain, params.index ?? 0),
        url: params.url,
        domain,
        title,
        excerpt: snippet,
        isolationRole,
        sourceRole,
        competitorStatus,
        commercialRelation,
        relQualifier,
        policyDecision: "approved",
        policyReason: "Originating publisher or official statement approved for news/commentary attribution.",
        relevanceScore,
        publishedYear,
      };
    }
    return {
      sourceId: makeSourceId(domain, params.index ?? 0),
      url: params.url,
      domain,
      title,
      excerpt: snippet,
      isolationRole,
      sourceRole,
      competitorStatus,
      commercialRelation,
      relQualifier,
      policyDecision: isDeclaredCompetitor ? "suppressed_competitor" : "hold_for_review",
      policyReason: "Secondary blog lacks original reporting; prefer the primary source.",
      relevanceScore,
      publishedYear,
    };
  }

  // Default: guide_tutorial
  if (isDeclaredCompetitor) {
    return {
      sourceId: makeSourceId(domain, params.index ?? 0),
      url: params.url,
      domain,
      title,
      excerpt: snippet,
      isolationRole,
      sourceRole,
      competitorStatus,
      commercialRelation,
      relQualifier,
      policyDecision: "suppressed_competitor",
      policyReason: "Declared workspace competitor routed strictly to read-only Competitor Intelligence (blocked from external linking in guides).",
      relevanceScore,
      publishedYear,
    };
  }

  if (
    sourceRole === "official_authority" ||
    sourceRole === "primary_study_dataset" ||
    sourceRole === "first_party_vendor" ||
    sourceRole === "independent_review"
  ) {
    return {
      sourceId: makeSourceId(domain, params.index ?? 0),
      url: params.url,
      domain,
      title,
      excerpt: snippet,
      isolationRole,
      sourceRole,
      competitorStatus,
      commercialRelation,
      relQualifier,
      policyDecision: "approved",
      policyReason: `Verified ${sourceRole.replace(/_/g, " ")} approved for claim-first citation.`,
      relevanceScore,
      publishedYear,
    };
  }

  return {
    sourceId: makeSourceId(domain, params.index ?? 0),
    url: params.url,
    domain,
    title,
    excerpt: snippet,
    isolationRole,
    sourceRole,
    competitorStatus,
    commercialRelation,
    relQualifier,
    policyDecision: "suppressed_competitor",
    policyReason: "Secondary/competing blog suppressed in guide format; retained for SERP gap intelligence only.",
    relevanceScore,
    publishedYear,
  };
}

/**
 * Dual-Bucket Single-Pass Partitioner:
 * Splits web research results into Read-Only Competitor Intel (Bucket A) and
 * Approved Publishable External Evidence (Bucket B) at 0 LLM token cost.
 */
export function partitionResearchSources(params: {
  candidates: Array<{
    url: string;
    title?: string;
    snippet?: string;
    commercialRelation?: CommercialRelationship;
  }>;
  ownSiteOrigin?: string;
  declaredCompetitorDomains?: string[];
  policy: WorkspaceExternalLinkPolicy;
  topicQuery: string;
  currentYear?: number;
}): PartitionedResearchSources {
  const seenUrls = new Set<string>();
  const competitorIntelBucket: ExternalEvidenceRecord[] = [];
  const approvedExternalBucket: ExternalEvidenceRecord[] = [];
  const suppressedOrHeld: ExternalEvidenceRecord[] = [];

  params.candidates.forEach((item, idx) => {
    const cleanUrl = String(item.url || "").trim();
    if (!cleanUrl || !/^https?:\/\//i.test(cleanUrl)) return;
    const normKey = cleanUrl.replace(/#.*$/, "").replace(/\/+$/, "").toLowerCase();
    if (seenUrls.has(normKey)) return;
    seenUrls.add(normKey);

    const record = evaluateExternalCandidate({
      url: cleanUrl,
      title: item.title,
      snippet: item.snippet,
      ownSiteOrigin: params.ownSiteOrigin,
      declaredCompetitorDomains: params.declaredCompetitorDomains,
      policy: params.policy,
      topicQuery: params.topicQuery,
      commercialRelation: item.commercialRelation,
      currentYear: params.currentYear,
      index: idx,
    });

    if (record.policyDecision === "approved") {
      approvedExternalBucket.push(record);
    } else if (record.policyDecision === "suppressed_competitor") {
      competitorIntelBucket.push(record);
      suppressedOrHeld.push(record);
    } else {
      suppressedOrHeld.push(record);
    }
  });

  // Sort approved evidence: official_authority & primary_study first, then lexical relevance
  const roleWeight: Record<ExternalSourceRole, number> = {
    official_authority: 5,
    primary_study_dataset: 4,
    original_reporting: 3,
    first_party_vendor: 2,
    independent_review: 2,
    secondary_blog: 1,
  };
  approvedExternalBucket.sort(
    (a, b) =>
      roleWeight[b.sourceRole] - roleWeight[a.sourceRole] ||
      b.relevanceScore - a.relevanceScore,
  );
  competitorIntelBucket.sort((a, b) => b.relevanceScore - a.relevanceScore);

  return {
    policy: params.policy,
    competitorIntelBucket,
    approvedExternalBucket,
    suppressedOrHeld,
  };
}

/**
 * Low-Noise Drafting Agent Helper:
 * Picks at most 2 non-repeating, genuinely relevant approved external evidence items
 * for the active H2 section (skipping closing/summary sections unless needed) so the
 * Drafting Agent stays focused on natural, engaging prose without forced citations.
 */
export function selectSectionExternalEvidence(params: {
  approvedSources: ExternalEvidenceRecord[];
  sectionHeading: string;
  sectionBrief?: string;
  alreadyUsedUrls?: string[];
  maxPerSection?: number;
  isClosingSection?: boolean;
}): ExternalEvidenceRecord[] {
  // Closing/summary sections should flow cleanly into the closing CTA without bolted-on external links
  if (params.isClosingSection) return [];

  const used = new Set(
    (params.alreadyUsedUrls || []).map((u) =>
      u.replace(/#.*$/, "").replace(/\/+$/, "").toLowerCase(),
    ),
  );
  const sectionQuery = `${params.sectionHeading} ${params.sectionBrief || ""}`;
  const limit = Math.max(1, Math.min(params.maxPerSection ?? 2, 3));

  return params.approvedSources
    .filter((src) => {
      const key = src.url.replace(/#.*$/, "").replace(/\/+$/, "").toLowerCase();
      return !used.has(key);
    })
    .map((src) => ({
      src,
      sectionScore: computeLexicalRelevance(
        sectionQuery,
        `${src.title} ${src.excerpt} ${src.url}`,
      ),
    }))
    .filter(
      (entry) =>
        entry.sectionScore >= 0.08 ||
        (entry.src.sourceRole === "official_authority" && entry.src.relevanceScore >= 0.2),
    )
    .sort((a, b) => b.sectionScore - a.sectionScore || b.src.relevanceScore - a.src.relevanceScore)
    .slice(0, limit)
    .map((entry) => entry.src);
}

/**
 * Strips raw HTML `<title>` formatting (`Publisher: Page Title`, `Page Title | Brand`)
 * into a clean lowercase conceptual context summary so the LLM writes natural,
 * sentence-native anchor text instead of copy-pasting raw page titles verbatim.
 */
export function formatExternalEvidenceForPrompt(src: ExternalEvidenceRecord): string {
  const humanRoleLabel = (role: ExternalSourceRole): string => {
    switch (role) {
      case "official_authority":
        return "Official Source";
      case "primary_study_dataset":
        return "Primary Research";
      case "first_party_vendor":
        return "Official Documentation";
      case "independent_review":
        return "Independent Review";
      default:
        return "Reference Source";
    }
  };

  // Strip raw `<title>` pipe/dash brand suffixes and leading `Publisher: ` prefixes
  const cleanedTopic = (src.title || "")
    .replace(/\s*[|—–]\s*[^|—–]{2,48}$/, "")
    .replace(/^[^:]{2,36}:\s+/, "")
    .trim()
    .toLowerCase();
  const contextLine =
    src.excerpt && src.excerpt.trim().toLowerCase() !== cleanedTopic
      ? `${cleanedTopic || src.domain} — ${src.excerpt.slice(0, 140)}`
      : cleanedTopic || src.domain;

  return `- (${humanRoleLabel(src.sourceRole)} · ${src.domain}) ${src.url} | Context: ${contextLine}`;
}

/**
 * Builds a concise, low-noise external citation directive for the Prose Drafting Agent.
 * Enforces Google Search Central Link Best Practices: descriptive, concise, context-first
 * anchor text that reads like human editorial prose (never raw `<title>` dumps).
 */
export function buildExternalCitationDirective(params: {
  sectionEvidence: ExternalEvidenceRecord[];
  policy: WorkspaceExternalLinkPolicy;
  priorAnchorsUsed?: string[];
}): string {
  if (params.sectionEvidence.length === 0) return "";

  const policyNote =
    params.policy === "consequential_ymyl"
      ? "Official Rules & YMYL Citation Skill: Hyperlink the canonical official rule, government/academic agency, or regulatory documentation inline whenever a regulated requirement is cited, and omit unsupported rules."
      : params.policy === "comparison_review"
        ? "Comparison & Roundup Linking Skill: Whenever a product, SaaS, or tool listed below is reviewed or compared in this section, hyperlink its official vendor/product URL inline using a natural product reference."
        : params.policy === "news_commentary"
          ? "Original Reporting Skill: Attribute updates, announcements, or primary studies inline to the originating publisher."
          : "Authority External Linking Skill: Cite and hyperlink a matching authority source inline ONLY when backing a concrete rule, technical standard, documentation detail, or empirical benchmark (0 external links is better than a forced or disconnected citation; never link to competing third-party blogs or invent URLs).";

  const lines = params.sectionEvidence.map(formatExternalEvidenceForPrompt);

  return [
    "\nApproved external sources (use independent editorial judgment — cite inline ONLY where a claim genuinely benefits from verification):",
    `Policy: ${policyNote}`,
    "- Google Link Best Practices for external anchors: understand the source's context, draft your sentence naturally first, then hyperlink a concise, informative 2–7 word phrase that blends seamlessly into the sentence grammar and tells the reader what they will verify (e.g., `following [Google's documentation on AI features in Search](url)` or `per [official guidance on generative search visibility](url)`).",
    "- STRICTLY FORBIDDEN: NEVER copy-paste raw HTML `<title>` tags, `Publisher: Page Title` colon strings, `Page | Brand` pipe strings, or exact H1s verbatim (e.g., NEVER write `drawing from the official [Google Search Central: AI Features and Your Website](url) documentation`). NEVER use generic anchors (`here`, `click here`, `this guide`, `read more`, `link`, `source`, `website`, `official authority`) or chain two links back-to-back.",
    ...lines,
  ].join("\n");
}

/**
 * Maps approved `ExternalEvidenceRecord` items back to `ResearchLinkItem` for Writer V4 compatibility.
 */
export function toResearchExternalLinks(
  approved: ExternalEvidenceRecord[],
): ResearchLinkItem[] {
  return approved.map((item) => ({
    url: item.url,
    title: item.title,
    anchorText: item.title.slice(0, 60),
    snippet: item.excerpt,
    sourceKind: "external",
    relevanceScore: Math.round(item.relevanceScore * 100),
  }));
}
