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
      return "Brand mention or intro/conclusion CTA ONLY (e.g. brand name). NEVER paste a homepage H1/tagline mid-sentence.";
    case "tool_app":
      return "Weave into an action clause explaining what the reader can check, calculate, or audit. Paraphrase in lowercase prose — NEVER copy-paste the exact Title-Case tool name or write 'Use the [Tool Name]'.";
    case "blog_guide":
    case "pillar_hub":
      return "Link naturally on a 2–7 word lowercase conceptual phrase describing what the reader will learn next — NEVER paste the page's exact headline verbatim.";
    case "service_product":
      return "Link ONLY where commercial, implementation, or solution-evaluation intent naturally arises, using a natural contextual phrase.";
    case "news_update":
      return "Link ONLY for timely/recent context where this update directly supports a claim.";
    default:
      return "Link only if genuinely helpful to the reader's next step, using a sentence-native descriptive phrase.";
  }
}

export interface CompactSitemapInventoryItem {
  url: string;
  title: string;
  pageType?: InternalPageType;
}

export interface SiteDirectoryCluster {
  prefix: string;
  count: number;
  inferredRole: InternalPageType;
  sampleTitles: string[];
}

export interface SiteArchitectureMap {
  totalEligiblePages: number;
  directories: SiteDirectoryCluster[];
  moneyPages: Array<{ url: string; title: string; pageType: InternalPageType }>;
  editorialHubs: Array<{ prefix: string; count: number }>;
  hasEditorialContent: boolean;
  hasTools: boolean;
}

/**
 * Zero-LLM-credit universal Site Architecture & URL Taxonomy Profiler.
 * Works globally across ANY website structure — whether structured directories
 * (`/ai-seo/`, `/prompts/`, `/tools/`, `/blog/`, `/services/`, `/recipes/`, `/visas/`)
 * or flat root slugs (`domain.com/my-article-slug`).
 */
export function buildSiteArchitectureMap(
  inventory: ReadonlyArray<{ url: string; title?: string; pageType?: string }>,
): SiteArchitectureMap {
  const dirGroups = new Map<
    string,
    {
      count: number;
      typeVotes: Map<InternalPageType, number>;
      slugWordSum: number;
      sampleTitles: string[];
    }
  >();
  const moneyPages: Array<{ url: string; title: string; pageType: InternalPageType }> = [];
  const seenUrls = new Set<string>();
  let totalEligiblePages = 0;

  for (const item of inventory) {
    let u: URL;
    try {
      u = new URL(item.url);
    } catch {
      continue;
    }
    const norm = `${u.origin.toLowerCase()}${u.pathname.replace(/\/+$/, "") || "/"}`;
    if (seenUrls.has(norm)) continue;
    seenUrls.add(norm);

    const rawTitle = (item.title || "").trim() || titleFromSlug(u.href);
    const pageType =
      (item.pageType as InternalPageType | undefined) ||
      classifyInternalPageType(u.href, rawTitle);
    if (pageType === "utility") continue;

    totalEligiblePages++;
    const segs = u.pathname.split("/").filter(Boolean);
    const prefix = segs.length >= 2 ? `/${segs[0]}/` : "/";
    const leaf = segs[segs.length - 1] || "";
    const leafWords = leaf.split(/[-_]+/).filter(Boolean).length;

    const clean = cleanNaturalTitle(u.href, rawTitle, pageType);
    const grp = dirGroups.get(prefix) || {
      count: 0,
      typeVotes: new Map<InternalPageType, number>(),
      slugWordSum: 0,
      sampleTitles: [],
    };
    grp.count++;
    grp.slugWordSum += leafWords;
    grp.typeVotes.set(pageType, (grp.typeVotes.get(pageType) || 0) + 1);
    if (grp.sampleTitles.length < 3 && clean && clean !== u.hostname) {
      grp.sampleTitles.push(clean);
    }
    dirGroups.set(prefix, grp);

    if (
      pageType === "service_product" &&
      !/\.(?:zip|pdf|csv|xlsx)(?:$|\?)/i.test(u.href) &&
      moneyPages.length < 10
    ) {
      moneyPages.push({ url: u.href, title: clean, pageType });
    }
  }

  const directories: SiteDirectoryCluster[] = [];
  for (const [prefix, grp] of dirGroups.entries()) {
    let dominantType: InternalPageType = "blog_guide";
    let bestVotes = -1;
    for (const [pt, votes] of grp.typeVotes.entries()) {
      if (votes > bestVotes) {
        bestVotes = votes;
        dominantType = pt;
      }
    }
    // Custom non-English or arbitrary directory heuristic: >=3 multi-word slug pages => editorial guide hub
    const avgWords = grp.count > 0 ? grp.slugWordSum / grp.count : 0;
    if (
      prefix !== "/" &&
      dominantType === "category_index" &&
      grp.count >= 3 &&
      avgWords >= 2.5
    ) {
      dominantType = "blog_guide";
    }
    directories.push({
      prefix,
      count: grp.count,
      inferredRole: dominantType,
      sampleTitles: grp.sampleTitles,
    });
  }

  directories.sort((a, b) => b.count - a.count);

  const editorialHubs = directories
    .filter((d) => d.inferredRole === "blog_guide" || d.inferredRole === "pillar_hub")
    .map((d) => ({ prefix: d.prefix, count: d.count }))
    .slice(0, 6);

  return {
    totalEligiblePages,
    directories: directories.slice(0, 12),
    moneyPages,
    editorialHubs,
    hasEditorialContent: directories.some(
      (d) =>
        (d.inferredRole === "blog_guide" || d.inferredRole === "pillar_hub") &&
        d.count >= 1,
    ),
    hasTools: directories.some((d) => d.inferredRole === "tool_app" && d.count >= 1),
  };
}

/**
 * Formats a concise <=380-char Site Architecture Map for prompt grounding so the writer
 * understands where editorial guides, playbooks, tools, and money/landing pages live globally.
 */
export function formatSiteArchitectureForPrompt(arch?: SiteArchitectureMap | null): string {
  if (!arch || arch.totalEligiblePages === 0) return "";
  const dirSummary = arch.directories
    .slice(0, 5)
    .map((d) => `${d.prefix} (${d.count} ${d.inferredRole.replace("_", " ")})`)
    .join(", ");
  const moneySummary = arch.moneyPages
    .slice(0, 4)
    .map((m) => {
      try {
        return `${new URL(m.url).pathname} (${m.title})`;
      } catch {
        return m.title;
      }
    })
    .join(", ");
  return [
    `Site Architecture Map (${arch.totalEligiblePages} indexed pages): Sections: ${dirSummary}.`,
    moneySummary
      ? `Core Product/Conversion Landing Pages (reserve for commercial fit or closing CTA): ${moneySummary}.`
      : "",
  ]
    .filter(Boolean)
    .join(" ")
    .slice(0, 420);
}

/**
 * Pure, <2ms per-article selector over a full cached site inventory (0 HTTP requests, 0 LLM tokens).
 * Scores EVERY URL in the cached site inventory freshly against the current article's topic & keyword
 * with dynamic site-wide stopword suppression and balanced page-type quotas so consecutive articles
 * on the same website never inherit a previous article's frozen 36-link subset.
 */
export function selectTopicRelevantSitemapLinks(
  inventory: ReadonlyArray<{ url: string; title?: string; pageType?: string; snippet?: string }>,
  params: {
    topic: string;
    keyword: string;
    maxResults?: number;
  },
): ResearchLinkItem[] {
  const { topic, keyword, maxResults = 48 } = params;
  if (!inventory.length) return [];

  const siteStopWords = extractSiteWideStopwords(
    inventory.map((item) => ({ url: item.url, title: item.title })),
  );
  const queryTokens = new Set(tokenize(`${topic} ${keyword}`, siteStopWords));
  const byType = new Map<InternalPageType, ResearchLinkItem[]>();
  const deduped = new Set<string>();

  for (const raw of inventory) {
    let u: URL;
    try {
      u = new URL(raw.url);
    } catch {
      continue;
    }
    const normKey = `${u.origin.toLowerCase()}${u.pathname.replace(/\/+$/, "") || "/"}`;
    if (deduped.has(normKey)) continue;
    deduped.add(normKey);

    const pageType =
      (raw.pageType as InternalPageType | undefined) ||
      classifyInternalPageType(u.href, raw.title || "", raw.snippet || "");
    if (pageType === "utility") continue;

    const rawTitle = (raw.title || "").trim() || titleFromSlug(u.href);
    const cleanTitle = cleanNaturalTitle(u.href, rawTitle, pageType);
    const urlTokens = new Set(tokenize(`${u.pathname} ${cleanTitle}`, siteStopWords));

    let overlap = 0;
    for (const tok of urlTokens) {
      if (queryTokens.has(tok)) overlap += 3;
    }

    const item: ResearchLinkItem = {
      url: u.href,
      title: cleanTitle,
      anchorText: cleanTitle.toLowerCase(),
      snippet: raw.snippet?.trim() || `[${pageType.replace("_", " ")}] ${cleanTitle}`,
      sourceKind: "internal",
      relevanceScore:
        overlap +
        (pageType === "blog_guide" || pageType === "pillar_hub" ? 2 : 0),
    };

    const list = byType.get(pageType) || [];
    list.push(item);
    byType.set(pageType, list);
  }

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

  return selected;
}

/**
 * Discovers a balanced, multi-prefix sample of canonical URLs from a website's sitemap
 * (including recursive <sitemapindex> child sitemaps) so blogs, guides, hubs, services,
 * and tools are all fairly represented. Also returns a compact `fullInventory` (up to 400 URLs)
 * for domain-level KV caching so subsequent articles score freshly against the whole site.
 */
export async function discoverBalancedSitemapLinks(params: {
  rawSiteUrl: string;
  topic: string;
  keyword: string;
  signal?: AbortSignal;
  fetcher?: typeof fetchPublic;
  maxResults?: number;
}): Promise<{
  links: ResearchLinkItem[];
  fullInventory: CompactSitemapInventoryItem[];
  warnings: string[];
  origin?: string;
}> {
  const { rawSiteUrl, topic, keyword, signal, fetcher = fetchPublic, maxResults = 48 } = params;
  const trimmed = rawSiteUrl.trim().replace(/[.,;:'")\]}>]+$/, "");
  if (!trimmed) return { links: [], fullInventory: [], warnings: [] };

  let originUrl: URL;
  try {
    originUrl = publicUrl(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
  } catch (err) {
    return {
      links: [],
      fullInventory: [],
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

  // 2. Build a compact, balanced full site inventory (up to 400 URLs across all page types)
  const rawByType = new Map<InternalPageType, CompactSitemapInventoryItem[]>();
  const seenNorm = new Set<string>();
  for (const loc of discoveredUrls) {
    let u: URL;
    try {
      u = new URL(loc);
    } catch {
      continue;
    }
    if (!sameHost(u)) continue;
    const normKey = `${u.origin.toLowerCase()}${u.pathname.replace(/\/+$/, "") || "/"}`;
    if (seenNorm.has(normKey)) continue;
    seenNorm.add(normKey);

    const pageType = classifyInternalPageType(u.href);
    if (pageType === "utility") continue;

    const rawTitle = titleFromSlug(u.href);
    const cleanTitle = cleanNaturalTitle(u.href, rawTitle, pageType);
    const list = rawByType.get(pageType) || [];
    list.push({ url: u.href, title: cleanTitle, pageType });
    rawByType.set(pageType, list);
  }

  const fullInventory: CompactSitemapInventoryItem[] = [];
  const invBuckets: InternalPageType[] = [
    "blog_guide",
    "pillar_hub",
    "tool_app",
    "service_product",
    "news_update",
    "category_index",
    "homepage",
  ];
  const maxInv = 1000;
  // Interleave buckets fairly so a 200-tool site still caches all its blogs/guides and vice-versa
  let round = 0;
  let addedInRound = true;
  while (fullInventory.length < maxInv && addedInRound) {
    addedInRound = false;
    for (const type of invBuckets) {
      const bucket = rawByType.get(type);
      if (bucket && round < bucket.length) {
        fullInventory.push(bucket[round]!);
        addedInRound = true;
        if (fullInventory.length >= maxInv) break;
      }
    }
    round++;
  }

  const selected = selectTopicRelevantSitemapLinks(fullInventory, {
    topic,
    keyword,
    maxResults,
  });

  return { links: selected, fullInventory, warnings, origin: originUrl.origin };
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
  // Broad tokens keep core niche terms (e.g. "seo", "content") that also appear in the article's
  // own topic/heading so conceptual/comparison sections are never starved of relevant site guides.
  const broadTopicTokens = new Set(tokenize(`${headingText} ${topic}`));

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
  const conceptualFallback: ClassifiedInternalCandidate[] = [];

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
    const candSurface = `${urlPath} ${cleanTitle} ${normalizedSnippet}`;
    const candTokens = new Set(tokenize(candSurface, siteStopWords));
    const broadCandTokens = new Set(tokenize(candSurface));

    let headingMatches = 0;
    let topicMatches = 0;
    for (const tok of candTokens) {
      if (headingTokens.has(tok)) headingMatches++;
      else if (topicTokens.has(tok)) topicMatches++;
    }
    let broadMatches = 0;
    for (const tok of broadCandTokens) {
      if (broadTopicTokens.has(tok)) broadMatches++;
    }

    // 1. Semantic Relevance (0..45) — distinctive tokens carry full weight; shared niche tokens add modest signal
    const relevanceScore = Math.min(
      45,
      headingMatches * 14 + topicMatches * 6 + Math.min(2, broadMatches) * 2,
    );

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

    // 5. Cross-type editorial diversity balance:
    // Strongly prevent one pageType (e.g. tool_app on a 115-tool site) from monopolizing
    // an article when relevant blog_guide / pillar_hub / service_product pages also exist.
    const prevCount = priorTypeCounts.get(pageType) || 0;
    const priorToolCount = priorTypeCounts.get("tool_app") || 0;
    const isEditorialType = pageType === "blog_guide" || pageType === "pillar_hub";
    let diversityAdjustment =
      prevCount === 0 ? 10 : prevCount === 1 ? 2 : -14 * (prevCount - 1);
    if (isEditorialType && priorToolCount >= 1 && prevCount === 0) {
      diversityAdjustment += 10;
    }
    if (pageType === "tool_app" && priorToolCount >= 2) {
      diversityAdjustment -= 10;
    }

    const totalScore =
      relevanceScore + formatFit + evidenceScore + priorityScore + diversityAdjustment;

    const entry: ClassifiedInternalCandidate = {
      url: cand.url,
      title: cand.title,
      cleanTitle,
      snippet: cand.snippet,
      pageType,
      placementRule: placementRuleForPageType(pageType),
      score: totalScore,
    };

    // Strict minimum semantic relevance floor for primary picks
    if (pageType === "homepage" || relevanceScore >= minRelevanceScore) {
      scored.push(entry);
    } else if (
      !isFinalClosing &&
      (topicMatches >= 1 || broadMatches >= 2) &&
      (isEditorialType || pageType === "tool_app")
    ) {
      // Conceptual-section topical fallback (e.g. "Speed and Scalability" in an SEO comparison article):
      // only admits genuinely topical site guides/hubs/tools (never 0-overlap off-topic pages)
      conceptualFallback.push(entry);
    }
  }

  // If a conceptual section had < 2 exact lexical heading matches, supplement up to 4
  // with top article-topic-relevant editorial pages so the writer isn't starved with `[]`.
  if (scored.length < 2 && conceptualFallback.length > 0) {
    const existingUrls = new Set(scored.map((s) => s.url));
    const supplementLimit = Math.min(maxInternal, 4);
    for (const fb of conceptualFallback.sort((a, b) => b.score - a.score)) {
      if (scored.length >= supplementLimit) break;
      if (existingUrls.has(fb.url)) continue;
      existingUrls.add(fb.url);
      scored.push(fb);
    }
  }

  // Select up to `maxInternal` while preserving strict page-type diversity (never let one pageType monopolize all slots when others clear the relevance floor)
  const sorted = scored.sort((a, b) => b.score - a.score);
  if (sorted.length <= maxInternal) return sorted;

  const picked: ClassifiedInternalCandidate[] = [];
  const pickedUrls = new Set<string>();
  const pickedTypeCounts = new Map<InternalPageType, number>();
  const maxPerType = Math.max(2, Math.floor(maxInternal * 0.5));

  for (const cand of sorted) {
    if (picked.length >= maxInternal) break;
    const count = pickedTypeCounts.get(cand.pageType) || 0;
    if (count >= maxPerType) continue;
    picked.push(cand);
    pickedUrls.add(cand.url);
    pickedTypeCounts.set(cand.pageType, count + 1);
  }
  for (const cand of sorted) {
    if (picked.length >= maxInternal) break;
    if (pickedUrls.has(cand.url)) continue;
    picked.push(cand);
    pickedUrls.add(cand.url);
  }
  return picked;
}

/**
 * Builds the 2027 Natural Anchor & Anti-Repetition Contract for section drafting.
 */
export function buildNaturalInternalLinkDirective(
  ranked: ClassifiedInternalCandidate[],
): string {
  if (!ranked.length) {
    return "Internal linking: No internal destination strongly fits this section — leave the prose clean with ZERO forced internal links.";
  }

  const lines = ranked.map(
    (item) =>
      `- (${item.pageType}) ${item.url} | Subject: ${item.cleanTitle.toLowerCase()} — ${item.placementRule}`,
  );

  return [
    "INDEPENDENT EDITORIAL INTERNAL LINKING RULES (STRICT):",
    "1. Choose independently: pick AT MOST 1 verified destination below ONLY where it genuinely deepens the reader's next step in this exact paragraph — 0 links is better than a forced link.",
    "2. Paraphrase the anchor to fit your sentence: write the explanatory sentence first, then hyperlink a natural, lowercase 2–7 word descriptive phrase naming the concept or task. NEVER copy-paste a page's exact Title-Case headline/tool name as anchor text.",
    "3. Ban formulaic link templates: NEVER write 'Use the [Page/Tool Title] to...', 'Pair this with [Tool Title]', 'Tools like the [Tool Title]', 'using this tool', or 'check out our...'. Vary sentence structure organically.",
    "4. Never drop promotional download packs or site-wide CTAs mid-article; keep body links strictly contextual.",
    "Verified internal options for this section:",
    ...lines,
  ].join("\n");
}

/**
 * Enhances a `/generate` section payload inside `background-writer-do.ts` with
 * universal page-type reranking and sanitized natural titles while preserving
 * `sectionAssetDirective` intact (never truncating linking rules to 640 chars).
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

  // Preserve verified truthfulness metadata (`capabilities` / `nonCapabilities`) per URL
  const metaByUrl = new Map<string, { capabilities?: string; nonCapabilities?: string }>();
  for (const l of verifiedLinks) {
    if (l.kind === "internal" && (l.capabilities || l.nonCapabilities)) {
      metaByUrl.set(l.url, {
        capabilities: l.capabilities,
        nonCapabilities: l.nonCapabilities,
      });
    }
  }

  const rankedInternal = rankUniversalSectionLinks({
    sectionHeading: section.heading,
    subheadings: section.subheadings || [],
    topic: String(payload.keyword || ""),
    sectionIndex: priorSections.length,
    totalSections: Math.max(outline.length, priorSections.length + 1),
    candidates: verifiedLinks,
    priorLinksInserted,
    priorAnchorsUsed,
    maxInternal: 7,
  });

  const externalOnly = verifiedLinks
    .filter((l) => l.kind === "external" && /^https?:\/\//i.test(l.url || ""))
    .slice(0, 13)
    .map((l) => ({
      ...l,
      url: l.url.trim().slice(0, 1480),
      title: (l.title || "").slice(0, 280),
      ...(l.snippet ? { snippet: l.snippet.slice(0, 300) } : {}),
      ...(l.capabilities ? { capabilities: l.capabilities.slice(0, 340) } : {}),
      ...(l.nonCapabilities ? { nonCapabilities: l.nonCapabilities.slice(0, 340) } : {}),
    }));

  payload.verifiedLinks = [
    ...rankedInternal
      .filter((r) => /^https?:\/\//i.test(r.url || ""))
      .slice(0, 7)
      .map((r) => {
        const guard = metaByUrl.get(r.url);
        const rawSnippet = `[${r.pageType}] ${r.placementRule}${r.snippet ? ` — ${r.snippet.slice(0, 100)}` : ""}`;
        return {
          url: r.url.trim().slice(0, 1480),
          title: (r.cleanTitle || "").slice(0, 280),
          kind: "internal" as const,
          snippet: rawSnippet.slice(0, 300),
          ...(guard?.capabilities ? { capabilities: guard.capabilities.slice(0, 340) } : {}),
          ...(guard?.nonCapabilities ? { nonCapabilities: guard.nonCapabilities.slice(0, 340) } : {}),
        };
      }),
    ...externalOnly,
  ].slice(0, 20);
}
