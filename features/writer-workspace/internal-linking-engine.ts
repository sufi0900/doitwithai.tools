import { fetchPublic, publicUrl } from "@/features/backlink-verifier/fetch.server";
import {
  classifyInternalPageType,
  cleanNaturalTitle,
  titleFromSlug,
  type InternalPageType,
} from "./internal-link-rules";
import { sanitizeInlineLinkFormatting } from "./markdown-linter";
import type { ResearchLinkItem } from "./types";

export {
  classifyInternalPageType,
  cleanNaturalTitle,
  sanitizeInlineLinkFormatting,
  type InternalPageType,
};

/**
 * Universal 2027 Internal Linking Engine — Phase 1
 *
 * Designed to work universally across ANY website niche (SaaS, agency, local service,
 * ecommerce, newsroom, blog, or tools directory) without tools-only bias, raw H1/meta-title
 * anchor dumps, or repetitive "using this tool" lead-ins.
 */

export interface ClassifiedInternalCandidate {
  url: string;
  title: string;
  cleanTitle: string;
  anchorText?: string;
  snippet?: string;
  pageType: InternalPageType;
  placementRule: string;
  score: number;
}

/**
 * Strict minimum semantic relevance floor for internal link candidates.
 * Prevents padding sections with unrelated top-of-sitemap pages when only 0–2 genuine matches exist.
 */
export const MIN_RELEVANCE_SCORE = 14;

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "your", "into", "about",
  "how", "what", "when", "where", "why", "best", "guide", "complete", "using",
  "use", "make", "build", "create", "free", "online", "tools", "tool", "article",
  "page", "website", "site", "step", "steps", "blog", "post", "news", "update",
  "updates", "tips", "overview", "checklist", "requirements", "process", "official",
  "service", "services", "help", "info", "information", "home", "contact", "about",
  "2023", "2024", "2025", "2026", "2027", "2028",
  // Common broad geographic / generic hub nouns that cause false-positive overlap across unrelated articles
  "australia", "australian", "america", "american", "usa", "canada", "canadian",
  "united", "kingdom", "global", "international", "world", "local", "national",
  "visa", "visas", "immigration", "migration", "study", "work", "business", "company",
  "digital", "marketing", "software", "platform", "solution", "solutions",
]);

function tokenize(text: string, extraStopWords?: Set<string>): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9\p{L}]+/u)
    .filter(
      (w) =>
        w.length >= 3 &&
        !STOP_WORDS.has(w) &&
        !(extraStopWords && extraStopWords.has(w)),
    );
}

/**
 * Dynamically detects site-wide boilerplate tokens (brand name from hostname + any token
 * appearing in >=35% of sitemap candidates when >=4 candidates exist) so an unrelated page
 * cannot win solely on site-wide niche vocabulary.
 */
/**
 * Universal mutually exclusive sibling sub-topic / intent conflict filter.
 * Prevents sibling categories on the same site (e.g. Student vs. Employer-Sponsored,
 * Tourist vs. Work, Pricing vs. Tutorial, Pediatric vs. Geriatric) from cross-contaminating
 * articles when the current section/topic does not mention that sibling qualifier.
 */
const EXCLUSIVE_SIBLING_QUALIFIERS = [
  "student",
  "tourist",
  "visitor",
  "partner",
  "spouse",
  "parent",
  "bridging",
  "refugee",
  "graduate",
  "working-holiday",
  "pricing",
  "careers",
  "affiliate",
  "podcast",
  "webinar",
  "changelog",
];

export function hasSiblingTopicConflict(
  candidateText: string,
  sectionAndTopicText: string,
): boolean {
  const candLower = candidateText.toLowerCase();
  const ctxLower = sectionAndTopicText.toLowerCase();
  for (const qualifier of EXCLUSIVE_SIBLING_QUALIFIERS) {
    const re = new RegExp(`\\b${qualifier.replace("-", "[-\\s]")}\\b`, "i");
    if (re.test(candLower) && !re.test(ctxLower)) {
      return true;
    }
  }
  return false;
}

export function extractSiteWideStopwords(
  candidates: Array<{ url: string; title?: string }>,
): Set<string> {
  const dynamicStops = new Set<string>();
  const docFreq = new Map<string, number>();
  let totalInternal = 0;

  for (const cand of candidates) {
    try {
      const u = new URL(cand.url);
      const hostParts = u.hostname
        .replace(/^www\./i, "")
        .split(".")
        .slice(0, -1)
        .join(" ");
      for (const hTok of hostParts.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 3)) {
        dynamicStops.add(hTok);
      }
      totalInternal++;
      const uniqueToks = new Set(tokenize(`${u.pathname} ${cand.title || ""}`));
      for (const tok of uniqueToks) {
        docFreq.set(tok, (docFreq.get(tok) || 0) + 1);
      }
    } catch {
      // ignore invalid URL
    }
  }

  if (totalInternal >= 4) {
    const threshold = Math.max(3, Math.ceil(totalInternal * 0.4));
    for (const [tok, count] of docFreq.entries()) {
      if (count >= threshold) {
        dynamicStops.add(tok);
      }
    }
  }

  return dynamicStops;
}

export function placementRuleForPageType(pageType: InternalPageType): string {
  switch (pageType) {
    case "homepage":
      return "Brand mention or intro/conclusion CTA ONLY (e.g. brand name or 'explore the full platform'). NEVER paste a homepage H1/tagline mid-sentence.";
    case "tool_app":
      return "Link ONLY when the sentence invites the reader to run, check, audit, or calculate something. Vary phrasing — never repeat 'using this tool'.";
    case "blog_guide":
    case "pillar_hub":
      return "Link naturally on a 2–6 word conceptual phrase (lowercase mid-sentence unless proper noun) where deeper explanation or a prerequisite helps the reader.";
    case "service_product":
      return "Link ONLY where commercial, implementation, or solution-evaluation intent naturally arises.";
    case "news_update":
      return "Link ONLY for timely/recent context where this update directly supports a claim.";
    default:
      return "Link only if genuinely helpful to the reader's next step.";
  }
}

/**
 * Discovers a balanced, multi-prefix sample of canonical URLs from a website's sitemap
 * (including recursive <sitemapindex> child sitemaps) so blogs, guides, hubs, services,
 * and tools are all fairly represented — fixing the legacy bug where a 25-item catalog
 * skipped sitemap.xml entirely or truncated after the first 120 /tools/* URLs.
 */
export async function discoverBalancedSitemapLinks(params: {
  rawSiteUrl: string;
  topic: string;
  keyword: string;
  signal?: AbortSignal;
  fetcher?: typeof fetchPublic;
  maxResults?: number;
}): Promise<{ links: ResearchLinkItem[]; warnings: string[]; origin?: string }> {
  const { rawSiteUrl, topic, keyword, signal, fetcher = fetchPublic, maxResults = 36 } = params;
  const trimmed = rawSiteUrl.trim().replace(/[.,;:'")\]}>]+$/, "");
  if (!trimmed) return { links: [], warnings: [] };

  let originUrl: URL;
  try {
    originUrl = publicUrl(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
  } catch (err) {
    return {
      links: [],
      warnings: [err instanceof Error ? err.message : "Invalid website URL."],
    };
  }

  const cleanHost = originUrl.hostname.replace(/^www\./i, "").toLowerCase();
  const sameHost = (u: URL) =>
    u.hostname.replace(/^www\./i, "").toLowerCase() === cleanHost;

  const discoveredUrls = new Set<string>();
  const warnings: string[] = [];

  const extractLocs = (xml: string): string[] =>
    Array.from(xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)).map((m) => m[1]!.trim());

  const fetchXml = async (url: string): Promise<string | null> => {
    try {
      const res = await fetcher(url, { signal, text: true, timeout: 4500 });
      if (res.status >= 200 && res.status < 300 && res.html) return res.html;
      return null;
    } catch {
      return null;
    }
  };

  // 1. Probe standard sitemap locations (supports both urlset and sitemapindex)
  for (const candidatePath of ["/sitemap.xml", "/sitemap_index.xml", "/wp-sitemap.xml"]) {
    const xml = await fetchXml(new URL(candidatePath, originUrl.origin).href);
    if (!xml) continue;
    const locs = extractLocs(xml);
    const isIndex = /<sitemapindex\b/i.test(xml);
    if (isIndex) {
      // Prioritize post/blog/page sitemaps alongside tool/product sitemaps (up to 4 child feeds)
      const prioritizedFeeds = [...locs].sort((a, b) => {
        const scoreFeed = (u: string) =>
          /post|blog|article|guide|page/i.test(u) ? 0 : /tool|product|service/i.test(u) ? 1 : 2;
        return scoreFeed(a) - scoreFeed(b);
      });
      const childXmls = await Promise.all(
        prioritizedFeeds.slice(0, 4).map((feedUrl) => fetchXml(feedUrl)),
      );
      for (const child of childXmls) {
        if (!child) continue;
        for (const loc of extractLocs(child)) {
          discoveredUrls.add(loc);
          if (discoveredUrls.size >= 1200) break;
        }
      }
    } else {
      for (const loc of locs) {
        discoveredUrls.add(loc);
        if (discoveredUrls.size >= 1200) break;
      }
    }
    if (discoveredUrls.size > 0) break;
  }

  // 2. Bucket URLs by universal pageType so blogs/guides/pillars/services are NEVER crowded out by tools
  const queryTokens = new Set(tokenize(`${topic} ${keyword}`));
  const byType = new Map<InternalPageType, ResearchLinkItem[]>();

  for (const loc of discoveredUrls) {
    let u: URL;
    try {
      u = new URL(loc);
    } catch {
      continue;
    }
    if (!sameHost(u)) continue;
    const pageType = classifyInternalPageType(u.href);
    if (pageType === "utility") continue;

    const rawTitle = titleFromSlug(u.href);
    const cleanTitle = cleanNaturalTitle(u.href, rawTitle, pageType);
    const urlTokens = tokenize(`${u.pathname} ${cleanTitle}`);
    let overlap = 0;
    for (const tok of urlTokens) {
      if (queryTokens.has(tok)) overlap += 2;
    }

    const item: ResearchLinkItem = {
      url: u.href,
      title: cleanTitle,
      anchorText: cleanTitle.toLowerCase(),
      snippet: `[${pageType.replace("_", " ")}] ${cleanTitle}`,
      sourceKind: "internal",
      relevanceScore: overlap + (pageType === "blog_guide" || pageType === "pillar_hub" ? 1 : 0),
    };

    const list = byType.get(pageType) || [];
    list.push(item);
    byType.set(pageType, list);
  }

  // Sort each pageType bucket by topical relevance, then interleave round-robin
  for (const list of byType.values()) {
    list.sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0));
  }

  const bucketOrder: InternalPageType[] = [
    "blog_guide",
    "pillar_hub",
    "tool_app",
    "service_product",
    "news_update",
    "category_index",
    "homepage",
  ];

  // Reserve balanced quotas per type (at most 1 homepage, generous blog/guide + tool mix)
  const quotas: Record<InternalPageType, number> = {
    blog_guide: Math.ceil(maxResults * 0.45),
    pillar_hub: Math.ceil(maxResults * 0.15),
    tool_app: Math.ceil(maxResults * 0.25),
    service_product: Math.ceil(maxResults * 0.1),
    news_update: 4,
    category_index: 3,
    homepage: 1,
    utility: 0,
  };

  const selected: ResearchLinkItem[] = [];
  const seen = new Set<string>();
  for (const type of bucketOrder) {
    const bucket = byType.get(type) || [];
    let taken = 0;
    for (const item of bucket) {
      if (taken >= quotas[type] || selected.length >= maxResults) break;
      if (seen.has(item.url)) continue;
      seen.add(item.url);
      selected.push(item);
      taken++;
    }
  }

  // Fill any remaining slots with highest-relevance remaining candidates (excluding utility/homepage)
  if (selected.length < maxResults) {
    const leftovers = bucketOrder
      .filter((t) => t !== "homepage")
      .flatMap((t) => byType.get(t) || [])
      .filter((item) => !seen.has(item.url))
      .sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0));
    for (const item of leftovers) {
      if (selected.length >= maxResults) break;
      seen.add(item.url);
      selected.push(item);
    }
  }

  return { links: selected, warnings, origin: originUrl.origin };
}

/**
 * 5-Signal Universal Section Link Reranker
 *
 * Weights (aligned with editorial blueprint):
 *  - 45% Passage/Heading lexical overlap
 *  - 25% Page-type-to-reader-task fit (task verbs -> tool_app; conceptual/how-to -> blog_guide/pillar_hub)
 *  - 20% Supporting snippet/evidence clarity (normalized to prevent tool-description domination)
 *  - 5%  Editorial priority (canonical path cleanliness)
 *  - 5%+ Page-type diversity boost (prevents consecutive tools-only links when blogs/guides exist)
 */
export function rankUniversalSectionLinks(params: {
  sectionHeading: string;
  subheadings?: string[];
  topic?: string;
  sectionIndex?: number;
  totalSections?: number;
  candidates: Array<{
    url: string;
    title: string;
    kind: "internal" | "external";
    snippet?: string;
    capabilities?: string;
    nonCapabilities?: string;
  }>;
  priorLinksInserted?: string[];
  priorAnchorsUsed?: string[];
  maxInternal?: number;
  minRelevanceScore?: number;
}): ClassifiedInternalCandidate[] {
  const {
    sectionHeading,
    subheadings = [],
    topic = "",
    sectionIndex = 1,
    totalSections = 6,
    candidates,
    priorLinksInserted = [],
    priorAnchorsUsed = [],
    maxInternal = 2,
    minRelevanceScore = MIN_RELEVANCE_SCORE,
  } = params;

  const internalCandidates = candidates.filter((c) => c.kind === "internal");
  const siteStopWords = extractSiteWideStopwords(internalCandidates);
  const usedUrls = new Set(priorLinksInserted.map((u) => u.replace(/\/+$/, "").toLowerCase()));
  const usedAnchors = new Set(
    priorAnchorsUsed.map((a) => a.trim().toLowerCase()).filter(Boolean),
  );
  const priorTypeCounts = new Map<InternalPageType, number>();
  for (const prevUrl of priorLinksInserted) {
    const t = classifyInternalPageType(prevUrl);
    priorTypeCounts.set(t, (priorTypeCounts.get(t) || 0) + 1);
  }

  const headingText = `${sectionHeading} ${subheadings.join(" ")}`;
  const headingTokens = new Set(tokenize(headingText, siteStopWords));
  const topicTokens = new Set(tokenize(`${headingText} ${topic}`, siteStopWords));

  const isActionTaskSection =
    /\b(check|audit|calculate|generate|measure|test|verify|analyze|scan|extract|cluster|template|tool)\b/i.test(
      headingText,
    );
  const isCommercialSection =
    /\b(pricing|cost|roi|hire|agency|service|solution|platform|compare|plan|consult|book)\b/i.test(headingText);
  const isIntroOrConclusion =
    sectionIndex === 0 ||
    sectionIndex >= Math.max(1, totalSections - 1) ||
    /\b(conclusion|summary|next steps|getting started|final thoughts|wrap up)\b/i.test(sectionHeading);

  const scored: ClassifiedInternalCandidate[] = [];

  for (const cand of internalCandidates) {
    const normUrl = cand.url.replace(/\/+$/, "").toLowerCase();
    if (usedUrls.has(normUrl)) continue;

    const pageType = classifyInternalPageType(cand.url, cand.title, cand.snippet || "");
    if (pageType === "utility") continue;

    // Strict Homepage Guard: never allow homepage `/` inside mid-article technical sections
    if (pageType === "homepage" && !isIntroOrConclusion) continue;

    // Closing Section Guard: conclusions should link to conversion/contact/homepage URLs,
    // never to random blog posts or news updates.
    const isFinalClosing =
      totalSections >= 3 && sectionIndex >= totalSections - 1;
    if (isFinalClosing && (pageType === "blog_guide" || pageType === "news_update")) {
      continue;
    }

    const cleanTitle = cleanNaturalTitle(cand.url, cand.title, pageType);
    // Anchor diversity guard: skip candidate if its natural anchor was already used verbatim
    if (usedAnchors.has(cleanTitle.trim().toLowerCase())) continue;

    // Sibling sub-topic exclusivity guard: prevent unrelated sibling categories on the same site
    if (
      pageType !== "homepage" &&
      hasSiblingTopicConflict(`${cand.url} ${cleanTitle}`, `${headingText} ${topic}`)
    ) {
      continue;
    }

    // Normalize search surface length so verbose tool capability strings cannot crush blog posts 5:1
    const normalizedSnippet = (cand.snippet || "").slice(0, 140);
    const urlPath = (() => {
      try {
        return new URL(cand.url).pathname;
      } catch {
        return "";
      }
    })();
    const candTokens = new Set(
      tokenize(`${urlPath} ${cleanTitle} ${normalizedSnippet}`, siteStopWords),
    );

    let headingMatches = 0;
    let topicMatches = 0;
    for (const tok of candTokens) {
      if (headingTokens.has(tok)) headingMatches++;
      else if (topicTokens.has(tok)) topicMatches++;
    }

    // 1. Semantic Relevance (0..45) — uses distinctive non-stopword tokens only
    const relevanceScore = Math.min(45, headingMatches * 14 + topicMatches * 6);

    // Strict minimum semantic relevance floor: never pad with unrelated sitemap pages
    if (pageType !== "homepage" && relevanceScore < minRelevanceScore) {
      continue;
    }

    // 2. Format-to-Reader-Task Fit (0..25)
    let formatFit = 10;
    if (pageType === "tool_app") {
      formatFit = isActionTaskSection ? 24 : 9;
    } else if (pageType === "blog_guide" || pageType === "pillar_hub") {
      formatFit = isActionTaskSection ? 16 : 24;
    } else if (pageType === "service_product") {
      formatFit = isCommercialSection ? 22 : 6;
    } else if (pageType === "homepage") {
      formatFit = isIntroOrConclusion ? 14 : 0;
    }

    // 3. Evidence clarity (0..20)
    const evidenceScore = normalizedSnippet.length >= 25 ? 16 : 10;

    // 4. Editorial priority (0..5)
    const priorityScore = pageType === "pillar_hub" || pageType === "blog_guide" ? 5 : 3;

    // 5. Diversity balance (penalize repeating the same pageType > 2 times when alternatives exist)
    const prevCount = priorTypeCounts.get(pageType) || 0;
    const diversityAdjustment = prevCount === 0 ? 8 : prevCount === 1 ? 2 : -10 * (prevCount - 1);

    const totalScore =
      relevanceScore + formatFit + evidenceScore + priorityScore + diversityAdjustment;

    scored.push({
      url: cand.url,
      title: cand.title,
      cleanTitle,
      snippet: cand.snippet,
      pageType,
      placementRule: placementRuleForPageType(pageType),
      score: totalScore,
    });
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, maxInternal);
}

/**
 * Builds the 2027 Natural Anchor & Anti-Repetition Contract injected into section drafting.
 */
export function buildNaturalInternalLinkDirective(
  ranked: ClassifiedInternalCandidate[],
): string {
  if (!ranked.length) {
    return "Internal linking: No internal destination strongly fits this section — leave the prose clean with ZERO forced internal links.";
  }

  const lines = ranked.map(
    (item) =>
      `- [${item.pageType}] ${item.cleanTitle} (${item.url}) — ${item.placementRule}`,
  );

  return [
    "2027 NATURAL INTERNAL LINKING RULES (STRICT):",
    "1. Write the surrounding sentence FIRST, then anchor a natural 2–6 word descriptive phrase that fits grammatically (lowercase mid-sentence unless a proper noun).",
    "2. NEVER paste a raw H1 heading, meta title, or homepage marketing tagline as anchor text (e.g. never write 'Practitioners can [Put AI to work on your SEO...]').",
    "3. NEVER repeat 'using this tool', 'using our...', or 'check out our...' across sections — vary naturally (task verbs, conceptual phrases, or parenthetical references).",
    "4. Link at most ONCE in this section, ONLY if the destination genuinely helps the reader's next step; 0 links is better than 1 forced link.",
    "Eligible verified destinations for this section:",
    ...lines,
  ].join("\n");
}

/**
 * Enhances a `/generate` section payload inside `background-writer-do.ts` with
 * universal page-type reranking, sanitized natural titles, and the anti-repetition contract.
 */
export function enhanceSectionLinkingPayload(payload: Record<string, unknown>): void {
  if (payload.operation !== "section") return;
  const section = payload.section as { heading?: string; subheadings?: string[] } | undefined;
  if (!section?.heading) return;

  const verifiedLinks = Array.isArray(payload.verifiedLinks)
    ? (payload.verifiedLinks as Array<{
        url: string;
        title: string;
        kind: "internal" | "external";
        snippet?: string;
        capabilities?: string;
        nonCapabilities?: string;
      }>)
    : [];

  const priorSections = Array.isArray(payload.priorSections)
    ? (payload.priorSections as Array<{ linksInserted?: string[]; anchorsUsed?: string[] }>)
    : [];
  const priorLinksInserted = priorSections.flatMap((ps) => ps.linksInserted || []);
  const priorAnchorsUsed = priorSections.flatMap((ps) => ps.anchorsUsed || []);
  const outline = Array.isArray(payload.outline) ? payload.outline : [];

  const rankedInternal = rankUniversalSectionLinks({
    sectionHeading: section.heading,
    subheadings: section.subheadings || [],
    topic: String(payload.keyword || ""),
    sectionIndex: priorSections.length,
    totalSections: Math.max(outline.length, priorSections.length + 1),
    candidates: verifiedLinks,
    priorLinksInserted,
    priorAnchorsUsed,
    maxInternal: 2,
  });

  const externalOnly = verifiedLinks.filter((l) => l.kind === "external");
  payload.verifiedLinks = [
    ...rankedInternal.map((r) => ({
      url: r.url,
      title: r.cleanTitle,
      kind: "internal" as const,
      snippet: `[${r.pageType}] ${r.placementRule}${r.snippet ? ` — ${r.snippet.slice(0, 120)}` : ""}`,
    })),
    ...externalOnly,
  ];

  const linkDirective = buildNaturalInternalLinkDirective(rankedInternal);
  const existingDirective =
    typeof payload.sectionAssetDirective === "string" ? payload.sectionAssetDirective.trim() : "";
  payload.sectionAssetDirective = [existingDirective, linkDirective]
    .filter(Boolean)
    .join("\n\n")
    .slice(0, 640);
}
