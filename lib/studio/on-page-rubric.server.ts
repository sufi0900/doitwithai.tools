import { createHash } from "node:crypto";
import { load } from "cheerio";

/**
 * Deterministic 8-Category On-Page & AI Search (GEO) Audit Engine ($0 LLM Cost).
 * Brings the evidence-backed, coverage-tracked rigor of /tools/on-page-ai-seo-analyzer
 * directly into /studio/on-page — eliminating rubber-stamp 100/100 scores.
 */

export type CheckSeverity = "pass" | "review" | "critical" | "not-assessed";

export interface OnPageEvidenceCheck {
  id: string;
  label: string;
  status: CheckSeverity;
  value: string;
  recommendation: string;
}

export interface OnPageRubricCategoryV2 {
  id:
    | "search-appearance"
    | "heading-structure"
    | "content-readability"
    | "links-anchors"
    | "images-media"
    | "technical-checks"
    | "structured-data"
    | "ai-search-review";
  label: string;
  scorePct: number | null; // null when "Not assessed"
  earnedPoints: number;
  maxPoints: number;
  coveragePct: number;
  assessedCount: number;
  totalChecks: number;
  checks: OnPageEvidenceCheck[];
}

export interface DetectedTopicalNgram {
  phrase: string;
  count: number;
  densityPct: number;
}

export interface MissingInternalLinkOpportunity {
  targetUrl: string;
  targetTitle: string;
  suggestedAnchor: string;
  matchedTerms: string[];
  /** Exact paragraph excerpt from the audited page where this link naturally fits */
  contextSnippet?: string;
}

export interface DeepOnPageDeterministicReport {
  pageUrl: string;
  pageType: "homepage" | "blog" | "service" | "tool" | "landing";
  contentHash: string;
  overallScore: number;
  coveragePct: number;
  passedCount: number;
  reviewCount: number;
  criticalCount: number;
  notAssessedCount: number;
  title: string;
  metaDescription: string;
  canonicalUrl: string;
  currentH1: string;
  h2Headings: string[];
  wordCount: number;
  htmlBytes: number;
  internalLinksCount: number;
  externalLinksCount: number;
  imagesMissingAlt: number;
  totalImages: number;
  schemaTypes: string[];
  inferredKeyword: string;
  categories: OnPageRubricCategoryV2[];
  topicalNgrams: DetectedTopicalNgram[];
  missingInternalLinks: MissingInternalLinkOpportunity[];
  bodyExcerpt: string;
  auditedAtIso: string;
}

const STOP_WORDS = new Set([
  "a", "an", "the", "and", "or", "but", "for", "of", "to", "in", "on", "at",
  "by", "with", "from", "as", "is", "are", "was", "were", "be", "been", "being",
  "have", "has", "had", "do", "does", "did", "will", "would", "could", "should",
  "can", "may", "might", "that", "this", "these", "those", "it", "its", "you",
  "your", "our", "we", "they", "their", "them", "he", "she", "his", "her", "not",
  "no", "yes", "all", "any", "more", "most", "other", "into", "out", "up", "down",
  "over", "under", "about", "what", "which", "who", "when", "where", "why", "how",
  "get", "make", "just", "also", "than", "then", "very", "such", "only", "new",
  "one", "two", "first", "last", "next", "here", "there", "now", "well", "way",
  "home", "menu", "skip", "content", "privacy", "policy", "terms", "copyright",
]);

const GENERIC_ANCHORS = new Set([
  "click here",
  "read more",
  "learn more",
  "more",
  "here",
  "link",
  "view",
  "see more",
  "continue",
]);

export function computeNormalizedContentHash(bodyText: string): string {
  const normalized = (bodyText || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 40_000);
  return createHash("sha256").update(normalized).digest("hex").slice(0, 32);
}

export function extractTopicalNgrams(
  bodyText: string,
  limit = 12,
): DetectedTopicalNgram[] {
  const tokens = (bodyText || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 3 && !/^\d+$/.test(t));

  const totalTokens = Math.max(tokens.length, 1);
  const counts = new Map<string, number>();

  for (let i = 0; i < tokens.length - 1; i += 1) {
    const w1 = tokens[i]!;
    const w2 = tokens[i + 1]!;
    if (STOP_WORDS.has(w1) || STOP_WORDS.has(w2) || w1 === w2) continue;
    const bigram = `${w1} ${w2}`;
    counts.set(bigram, (counts.get(bigram) || 0) + 1);
  }

  return Array.from(counts.entries())
    .filter(([, c]) => c >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([phrase, count]) => ({
      phrase,
      count,
      densityPct: Number((((count * 2) / totalTokens) * 100).toFixed(2)),
    }));
}

export function findMissingInternalLinkOpportunities(params: {
  currentPageUrl: string;
  existingInternalHrefs: Set<string>;
  topicalNgrams: DetectedTopicalNgram[];
  inferredKeyword: string;
  sitemapUrls: Array<{ url: string; title: string }>;
  bodyParagraphs?: string[];
  limit?: number;
}): MissingInternalLinkOpportunity[] {
  const limit = params.limit ?? 5;
  if (!params.sitemapUrls.length) return [];

  const currentNorm = params.currentPageUrl.replace(/\/+$/, "").toLowerCase();
  const topicTerms = new Set<string>(
    [
      ...params.inferredKeyword.toLowerCase().split(/\s+/),
      ...params.topicalNgrams.flatMap((n) => n.phrase.split(/\s+/)),
    ].filter((w) => w.length >= 4 && !STOP_WORDS.has(w)),
  );

  const scored: Array<MissingInternalLinkOpportunity & { score: number }> = [];

  for (const entry of params.sitemapUrls) {
    const norm = entry.url.replace(/\/+$/, "").toLowerCase();
    if (!norm || norm === currentNorm) continue;
    if (params.existingInternalHrefs.has(norm)) continue;

    const hay = `${entry.url} ${entry.title}`.toLowerCase();
    const matchedTerms: string[] = [];
    for (const term of topicTerms) {
      if (hay.includes(term)) matchedTerms.push(term);
    }
    if (matchedTerms.length === 0) continue;

    const cleanAnchor =
      entry.title.trim() ||
      entry.url
        .split("/")
        .filter(Boolean)
        .pop()
        ?.replace(/[-_]+/g, " ") ||
      matchedTerms.slice(0, 3).join(" ");

    const bestParagraph = (params.bodyParagraphs || []).find((p) => {
      const pLower = p.toLowerCase();
      return matchedTerms.some((t) => pLower.includes(t));
    });

    scored.push({
      targetUrl: entry.url,
      targetTitle: entry.title || cleanAnchor,
      suggestedAnchor: cleanAnchor.slice(0, 70),
      matchedTerms: matchedTerms.slice(0, 4),
      ...(bestParagraph
        ? {
            contextSnippet:
              bestParagraph.length > 170
                ? `${bestParagraph.slice(0, 167)}…`
                : bestParagraph,
          }
        : {}),
      score: matchedTerms.length,
    });
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ score: _s, ...rest }) => rest);
}

function inferPageType(
  urlObj: URL,
  wordCount: number,
): DeepOnPageDeterministicReport["pageType"] {
  const p = urlObj.pathname.toLowerCase();
  if (p === "/" || p === "") return "homepage";
  if (/\/(?:tools|calculators|generators)(?:\/|$)/.test(p)) return "tool";
  if (/\/(?:services|solutions|pricing|enterprise|consulting)(?:\/|$)/.test(p)) {
    return "service";
  }
  if (
    /\/(?:blog|blogs|articles|guides|ai-seo|prompts|learn|news)(?:\/|$)/.test(p) ||
    wordCount >= 900
  ) {
    return "blog";
  }
  return "landing";
}

function buildCategory(
  id: OnPageRubricCategoryV2["id"],
  label: string,
  maxPoints: number,
  checks: OnPageEvidenceCheck[],
): OnPageRubricCategoryV2 {
  const assessed = checks.filter((c) => c.status !== "not-assessed");
  const totalChecks = checks.length;
  const assessedCount = assessed.length;
  const coveragePct =
    totalChecks > 0 ? Math.round((assessedCount / totalChecks) * 100) : 0;

  if (assessedCount === 0) {
    return {
      id,
      label,
      scorePct: null,
      earnedPoints: 0,
      maxPoints,
      coveragePct: 0,
      assessedCount: 0,
      totalChecks,
      checks,
    };
  }

  const rawRatio =
    assessed.reduce((sum, c) => {
      if (c.status === "pass") return sum + 1;
      if (c.status === "review") return sum + 0.55;
      return sum;
    }, 0) / assessedCount;

  const scorePct = Math.round(rawRatio * 100);
  const earnedPoints = Number((rawRatio * maxPoints).toFixed(1));

  return {
    id,
    label,
    scorePct,
    earnedPoints,
    maxPoints,
    coveragePct,
    assessedCount,
    totalChecks,
    checks,
  };
}

export function runDeepOnPageRubric(params: {
  pageUrl: string;
  html: string;
  explicitKeyword?: string;
  sitemapUrls?: Array<{ url: string; title: string }>;
}): DeepOnPageDeterministicReport {
  const target = new URL(params.pageUrl);
  const htmlBytes = Buffer.byteLength(params.html || "", "utf8");
  const $ = load(params.html || "");

  const title = $("title").first().text().replace(/\s+/g, " ").trim();
  const titlePixelEst = Math.round(title.length * 9.3);
  const metaDescription =
    $('meta[name="description"]').attr("content")?.trim() ||
    $('meta[property="og:description"]').attr("content")?.trim() ||
    "";
  const ogTitle = $('meta[property="og:title"]').attr("content")?.trim() || "";
  const ogImage = $('meta[property="og:image"]').attr("content")?.trim() || "";
  const canonicalUrl = $('link[rel="canonical"]').attr("href")?.trim() || "";
  const viewport = $('meta[name="viewport"]').attr("content")?.trim() || "";
  const htmlLang = $("html").attr("lang")?.trim() || "";
  const metaRobots =
    $('meta[name="robots"]').attr("content")?.trim() || "index, follow";

  const h1Nodes = $("h1");
  const h1Count = h1Nodes.length;
  const currentH1 = h1Nodes.first().text().replace(/\s+/g, " ").trim();
  const h2Headings = $("h2")
    .slice(0, 20)
    .map((_, el) => $(el).text().replace(/\s+/g, " ").trim())
    .get()
    .filter(Boolean);
  const h3Count = $("h3").length;
  const questionHeadingCount = [...h2Headings].filter((h) =>
    /^(?:how|what|why|when|where|which|can|does|is|are)\b|\?$/i.test(h),
  ).length;

  let totalImages = 0;
  let imagesMissingAlt = 0;
  $("img").each((_, img) => {
    totalImages += 1;
    if (!($(img).attr("alt") || "").trim()) imagesMissingAlt += 1;
  });

  let internalLinksCount = 0;
  let externalLinksCount = 0;
  let genericAnchorCount = 0;
  const existingInternalHrefs = new Set<string>();

  $("a[href]").each((_, a) => {
    const href = ($(a).attr("href") || "").trim();
    if (!href || href.startsWith("#") || href.startsWith("javascript:")) return;
    const anchor = $(a).text().replace(/\s+/g, " ").trim().toLowerCase();
    if (anchor && GENERIC_ANCHORS.has(anchor)) genericAnchorCount += 1;
    try {
      const resolved = new URL(href, target.origin);
      if (resolved.hostname.replace(/^www\./, "") === target.hostname.replace(/^www\./, "")) {
        internalLinksCount += 1;
        existingInternalHrefs.add(resolved.href.replace(/\/+$/, "").toLowerCase());
      } else if (resolved.protocol === "http:" || resolved.protocol === "https:") {
        externalLinksCount += 1;
      }
    } catch {
      // ignore malformed href
    }
  });

  const schemaTypes = new Set<string>();
  let invalidJsonLdCount = 0;
  $('script[type="application/ld+json"]').each((_, el) => {
    const raw = $(el).contents().text().trim();
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as unknown;
      const walk = (node: unknown) => {
        if (!node || typeof node !== "object") return;
        if (Array.isArray(node)) {
          node.forEach(walk);
          return;
        }
        const rec = node as Record<string, unknown>;
        if (typeof rec["@type"] === "string") schemaTypes.add(rec["@type"]);
        else if (Array.isArray(rec["@type"])) {
          rec["@type"].forEach((t) => {
            if (typeof t === "string") schemaTypes.add(t);
          });
        }
        if (Array.isArray(rec["@graph"])) rec["@graph"].forEach(walk);
      };
      walk(parsed);
    } catch {
      invalidJsonLdCount += 1;
    }
  });

  const listOrTableCount = $("ul, ol, table").length;

  $("script, style, noscript, svg").remove();
  const bodyText = $("body").text().replace(/\s+/g, " ").trim();
  const words = bodyText.split(" ").filter(Boolean);
  const wordCount = words.length;
  const sentences = bodyText
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).length >= 4);
  const avgWordsPerSentence =
    sentences.length > 0 ? Math.round(wordCount / sentences.length) : 0;

  const pageType = inferPageType(target, wordCount);
  const contentHash = computeNormalizedContentHash(bodyText);
  const topicalNgrams = extractTopicalNgrams(bodyText, 12);

  const explicitKw = (params.explicitKeyword || "").trim().toLowerCase();
  const inferredKeyword =
    explicitKw ||
    topicalNgrams[0]?.phrase ||
    (currentH1 || title)
      .split(/[|–—:-]/)[0]
      ?.replace(/[^\w\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase()
      .split(" ")
      .slice(0, 5)
      .join(" ") ||
    target.hostname;

  const first100Words = words.slice(0, 100).join(" ").toLowerCase();
  const kwTokens = inferredKeyword.split(/\s+/).filter((w) => w.length >= 3);
  const kwInTitle = kwTokens.some((t) => title.toLowerCase().includes(t));
  const kwInH1 = kwTokens.some((t) => currentH1.toLowerCase().includes(t));
  const kwInIntro = kwTokens.some((t) => first100Words.includes(t));

  const currentYear = new Date().getUTCFullYear();
  const hasCurrentYear = new RegExp(`\\b(${currentYear}|${currentYear - 1})\\b`).test(
    bodyText,
  );
  const hasStatsOrNumbers = /\b\d+(?:\.\d+)?%|\$\d+|\b\d{2,}\+/.test(bodyText);

  const slugSegments = target.pathname.split("/").filter(Boolean);
  const slugWords = (slugSegments[slugSegments.length - 1] || "")
    .split(/[-_]/)
    .filter(Boolean).length;

  // 1. Search Appearance (15 pts)
  const searchAppearance = buildCategory("search-appearance", "Search appearance", 15, [
    {
      id: "meta-title",
      label: "Title tag length & SERP pixel fit",
      status:
        title.length >= 38 && titlePixelEst <= 580
          ? "pass"
          : title.length > 0
            ? "review"
            : "critical",
      value: title ? `${title.length} chars (~${titlePixelEst}px)` : "Missing <title>",
      recommendation:
        title.length === 0
          ? "Add a descriptive <title> tag between 45–60 chars."
          : titlePixelEst > 580
            ? "Shorten the title under ~580px (~60 chars) to avoid SERP truncation."
            : title.length < 38
              ? "Expand the title slightly to clarify intent and boost CTR."
              : "Title fits cleanly inside desktop and mobile SERP windows.",
    },
    {
      id: "meta-desc",
      label: "Meta description completeness",
      status:
        metaDescription.length >= 120 && metaDescription.length <= 162
          ? "pass"
          : metaDescription.length > 0
            ? "review"
            : "critical",
      value: metaDescription
        ? `${metaDescription.length} chars`
        : "Missing meta description",
      recommendation:
        metaDescription.length === 0
          ? "Write a 135–158 character meta description summarizing page value."
          : "Keep meta description between 120–160 characters for clean snippet rendering.",
    },
    {
      id: "open-graph",
      label: "Open Graph social preview tags",
      status: ogTitle && ogImage ? "pass" : ogTitle || ogImage ? "review" : "review",
      value:
        ogTitle && ogImage
          ? "og:title + og:image active"
          : "Incomplete Open Graph tags",
      recommendation:
        ogTitle && ogImage
          ? "Social sharing cards have title and preview image metadata."
          : "Add og:title, og:description, and og:image for clean link previews.",
    },
    {
      id: "url-slug",
      label: "Readable URL slug",
      status: slugWords <= 6 ? "pass" : "review",
      value: target.pathname === "/" ? "Root URL (/)" : `${slugWords} words in slug`,
      recommendation:
        slugWords <= 6
          ? "URL structure is concise and crawl-friendly."
          : "Keep future slugs under 5–6 descriptive words.",
    },
  ]);

  // 2. Heading Structure (10 pts)
  const headingStructure = buildCategory("heading-structure", "Heading structure", 10, [
    {
      id: "single-h1",
      label: "Single primary H1 heading",
      status: h1Count === 1 ? "pass" : h1Count === 0 ? "critical" : "review",
      value: h1Count === 1 ? `1 H1 ("${currentH1.slice(0, 48)}")` : `${h1Count} H1 tags`,
      recommendation:
        h1Count === 1
          ? "Exactly one clear H1 defines the page topic."
          : "Use exactly one primary H1 heading aligned with search intent.",
    },
    {
      id: "h2-scannability",
      label: "Sectional H2/H3 hierarchy",
      status: h2Headings.length >= 2 ? "pass" : h2Headings.length === 1 ? "review" : "critical",
      value: `${h2Headings.length} H2s · ${h3Count} H3s`,
      recommendation:
        h2Headings.length >= 2
          ? "Clear section subheadings break content into scannable passages."
          : "Add descriptive H2 subheadings to structure key subtopics.",
    },
    {
      id: "kw-in-h1",
      label: "Primary topic alignment in H1 & Title",
      status: kwInH1 && kwInTitle ? "pass" : kwInH1 || kwInTitle ? "review" : "review",
      value: kwInH1 && kwInTitle ? "Aligned in Title & H1" : "Partial topic alignment",
      recommendation:
        kwInH1 && kwInTitle
          ? `Core topic "${inferredKeyword}" appears naturally in Title and H1.`
          : `Align your H1 and Title more closely with "${inferredKeyword}".`,
    },
  ]);

  // 3. Content & Readability (20 pts)
  const minWords = pageType === "blog" ? 900 : 280;
  const contentReadability = buildCategory(
    "content-readability",
    "Content & readability",
    20,
    [
      {
        id: "word-depth",
        label: `Content depth for ${pageType} page`,
        status:
          wordCount >= minWords
            ? "pass"
            : wordCount >= Math.round(minWords * 0.5)
              ? "review"
              : "critical",
        value: `${wordCount.toLocaleString()} words`,
        recommendation:
          wordCount >= minWords
            ? "Substantial crawlable copy covers the topic without thin-page risk."
            : `Expand useful copy toward ${minWords}+ words with concrete specifics.`,
      },
      {
        id: "sentence-readability",
        label: "Average sentence readability",
        status:
          avgWordsPerSentence > 0 && avgWordsPerSentence <= 22
            ? "pass"
            : avgWordsPerSentence <= 28
              ? "review"
              : "review",
        value: avgWordsPerSentence ? `~${avgWordsPerSentence} words/sentence` : "Low text",
        recommendation:
          avgWordsPerSentence <= 22
            ? "Sentence length is crisp and easy to scan on mobile."
            : "Break long sentences into 14–20 word statements for better readability.",
      },
      {
        id: "opening-salience",
        label: "Topic clarity in opening 100 words",
        status: kwInIntro ? "pass" : "review",
        value: kwInIntro ? "Present in opening 100w" : "Missing from opening 100w",
        recommendation:
          kwInIntro
            ? "Opening paragraph establishes the core topic immediately."
            : `Introduce "${inferredKeyword}" clearly within the first 100 words.`,
      },
      {
        id: "scannable-blocks",
        label: "Structured lists or comparison tables",
        status: listOrTableCount >= 2 ? "pass" : listOrTableCount === 1 ? "review" : "review",
        value: `${listOrTableCount} list/table blocks`,
        recommendation:
          listOrTableCount >= 2
            ? "Lists and tables improve both human scanability and AI passage extraction."
            : "Add bulleted steps or a structured table to summarize key takeaways.",
      },
    ],
  );

  // 4. Links & Anchors (15 pts)
  const linksAnchors = buildCategory("links-anchors", "Links & anchors", 15, [
    {
      id: "internal-links",
      label: "Contextual internal links",
      status: internalLinksCount >= 4 ? "pass" : internalLinksCount >= 1 ? "review" : "critical",
      value: `${internalLinksCount} internal links`,
      recommendation:
        internalLinksCount >= 4
          ? "Strong internal link connectivity distributes authority across your site."
          : "Add at least 3–5 contextual internal links to related pages.",
    },
    {
      id: "anchor-quality",
      label: "Descriptive anchor text ratio",
      status: genericAnchorCount === 0 ? "pass" : genericAnchorCount <= 2 ? "review" : "review",
      value:
        genericAnchorCount === 0
          ? "0 generic anchors"
          : `${genericAnchorCount} generic anchor(s) (e.g. "read more")`,
      recommendation:
        genericAnchorCount === 0
          ? "Anchor text clearly describes destination pages."
          : "Replace generic 'click here' / 'read more' anchors with descriptive phrases.",
    },
    {
      id: "external-citations",
      label: "Authoritative external citations",
      status:
        externalLinksCount >= 1 || pageType === "homepage" || pageType === "service"
          ? "pass"
          : "review",
      value: `${externalLinksCount} outbound links`,
      recommendation:
        externalLinksCount >= 1 || pageType !== "blog"
          ? "Outbound link balance fits this page type."
          : "Cite 1–2 primary authoritative sources to strengthen E-E-A-T.",
    },
  ]);

  // 5. Images & Media (5 pts)
  const imagesMedia = buildCategory("images-media", "Images & media", 5, [
    {
      id: "img-presence",
      label: "Visual media presence",
      status: totalImages >= 1 ? "pass" : "review",
      value: `${totalImages} image(s) detected`,
      recommendation:
        totalImages >= 1
          ? "Visual elements support reader comprehension."
          : "Consider adding an explanatory visual, chart, or screenshot.",
    },
    {
      id: "img-alt",
      label: "Image alt text accessibility",
      status:
        totalImages === 0
          ? "not-assessed"
          : imagesMissingAlt === 0
            ? "pass"
            : imagesMissingAlt <= 2
              ? "review"
              : "critical",
      value:
        totalImages === 0
          ? "No images to assess"
          : `${totalImages - imagesMissingAlt}/${totalImages} have alt text`,
      recommendation:
        imagesMissingAlt === 0
          ? "All detected images include descriptive alt attributes."
          : `Add concise, descriptive alt text to ${imagesMissingAlt} image(s).`,
    },
  ]);

  // 6. Technical Checks (15 pts)
  const technicalChecks = buildCategory("technical-checks", "Technical checks", 15, [
    {
      id: "https-check",
      label: "HTTPS secure protocol",
      status: target.protocol === "https:" ? "pass" : "critical",
      value: target.protocol === "https:" ? "HTTPS active" : "Insecure HTTP",
      recommendation:
        target.protocol === "https:"
          ? "Page is served securely over HTTPS."
          : "Enforce 301 redirects from HTTP to HTTPS.",
    },
    {
      id: "canonical-tag",
      label: "Canonical URL declaration",
      status: canonicalUrl ? "pass" : "review",
      value: canonicalUrl || "Missing rel=canonical",
      recommendation:
        canonicalUrl
          ? "Canonical link tag prevents duplicate-URL indexing splits."
          : "Add a self-referencing <link rel='canonical'> tag.",
    },
    {
      id: "indexability",
      label: "Meta robots indexability",
      status: /noindex/i.test(metaRobots) ? "critical" : "pass",
      value: metaRobots,
      recommendation: /noindex/i.test(metaRobots)
        ? "Remove noindex if this page should rank in Google and AI Search."
        : "Page is indexable by search and AI crawlers.",
    },
    {
      id: "mobile-lang-size",
      label: "Mobile viewport, HTML lang & 2 MB HTML budget",
      status:
        viewport && htmlLang && htmlBytes < 1_800_000
          ? "pass"
          : htmlBytes >= 2_000_000
            ? "critical"
            : "review",
      value: `${Math.round(htmlBytes / 1024)} KB HTML · ${htmlLang || "no lang"} · ${viewport ? "viewport OK" : "no viewport"}`,
      recommendation:
        viewport && htmlLang && htmlBytes < 1_800_000
          ? "Mobile viewport, language tag, and HTML size are healthy."
          : "Ensure viewport meta, <html lang>, and HTML payload under 2 MB.",
    },
  ]);

  // 7. Structured Data (10 pts)
  const structuredData = buildCategory("structured-data", "Structured data", 10, [
    {
      id: "jsonld-presence",
      label: "JSON-LD schema presence",
      status:
        invalidJsonLdCount > 0
          ? "critical"
          : schemaTypes.size > 0
            ? "pass"
            : "not-assessed",
      value:
        invalidJsonLdCount > 0
          ? `${invalidJsonLdCount} invalid JSON-LD script(s)`
          : schemaTypes.size > 0
            ? Array.from(schemaTypes).join(", ")
            : "No JSON-LD detected",
      recommendation:
        schemaTypes.size > 0 && invalidJsonLdCount === 0
          ? "Machine-readable schema helps Google and LLMs verify page entities."
          : "Add valid @graph JSON-LD (Organization, WebSite, WebPage, Article/Service, FAQPage).",
    },
    {
      id: "rich-entity-types",
      label: "Entity-specific schema depth",
      status:
        schemaTypes.size === 0
          ? "not-assessed"
          : schemaTypes.size >= 2
            ? "pass"
            : "review",
      value:
        schemaTypes.size > 0
          ? `${schemaTypes.size} schema entity type(s)`
          : "Not assessed",
      recommendation:
        schemaTypes.size >= 2
          ? "Multiple connected schema entities detected."
          : "Connect WebPage, BreadcrumbList, and Organization/Article inside one @graph.",
    },
  ]);

  // 8. AI Search Review / GEO (10 pts)
  const aiSearchReview = buildCategory("ai-search-review", "AI search review", 10, [
    {
      id: "geo-question-headings",
      label: "Question & answer-ready subheadings",
      status: questionHeadingCount >= 2 ? "pass" : questionHeadingCount === 1 ? "review" : "review",
      value: `${questionHeadingCount} question-style H2(s)`,
      recommendation:
        questionHeadingCount >= 2
          ? "Question-led headings align directly with conversational AI fan-out queries."
          : "Frame 2+ H2 sections around exact buyer questions and open each with a concise answer.",
    },
    {
      id: "geo-evidence",
      label: "Concrete statistics, numbers & freshness cues",
      status:
        hasStatsOrNumbers && hasCurrentYear
          ? "pass"
          : hasStatsOrNumbers || hasCurrentYear
            ? "review"
            : "review",
      value: `${hasStatsOrNumbers ? "Data/numbers found" : "No numeric proof"} · ${hasCurrentYear ? `${currentYear} fresh` : "No recent year"}`,
      recommendation:
        hasStatsOrNumbers && hasCurrentYear
          ? "Verifiable figures and current-year signals boost LLM citation probability."
          : `Include concrete benchmarks, percentages, and ${currentYear} context for AI Overviews.`,
    },
    {
      id: "geo-passages",
      label: "Structured passage extractability",
      status: wordCount >= 250 && listOrTableCount >= 1 && h2Headings.length >= 2 ? "pass" : "review",
      value: wordCount >= 250 && listOrTableCount >= 1 ? "Passage-ready" : "Needs clearer structure",
      recommendation:
        wordCount >= 250 && listOrTableCount >= 1
          ? "Clean heading-plus-list layout makes passages easy for LLMs to quote."
          : "Lead key sections with a 40–55 word direct summary followed by structured bullets.",
    },
  ]);

  const categories: OnPageRubricCategoryV2[] = [
    searchAppearance,
    headingStructure,
    contentReadability,
    linksAnchors,
    imagesMedia,
    technicalChecks,
    structuredData,
    aiSearchReview,
  ];

  const allChecks = categories.flatMap((c) => c.checks);
  const passedCount = allChecks.filter((c) => c.status === "pass").length;
  const reviewCount = allChecks.filter((c) => c.status === "review").length;
  const criticalCount = allChecks.filter((c) => c.status === "critical").length;
  const notAssessedCount = allChecks.filter((c) => c.status === "not-assessed").length;
  const totalCheckCount = allChecks.length;
  const assessedCheckCount = totalCheckCount - notAssessedCount;
  const coveragePct =
    totalCheckCount > 0 ? Math.round((assessedCheckCount / totalCheckCount) * 100) : 0;

  const earnedTotal = categories.reduce((sum, c) => sum + c.earnedPoints, 0);
  const assessedMaxPoints = categories.reduce(
    (sum, c) => sum + (c.assessedCount > 0 ? c.maxPoints : 0),
    0,
  );
  const overallScore =
    assessedMaxPoints > 0
      ? Math.min(100, Math.round((earnedTotal / assessedMaxPoints) * 100))
      : 0;

  const bodyParagraphs: string[] = [];
  $("p").each((_, el) => {
    const txt = $(el).text().replace(/\s+/g, " ").trim();
    if (txt.length >= 45 && txt.length <= 800 && bodyParagraphs.length < 30) {
      bodyParagraphs.push(txt);
    }
  });

  const missingInternalLinks = findMissingInternalLinkOpportunities({
    currentPageUrl: target.href,
    existingInternalHrefs,
    topicalNgrams,
    inferredKeyword,
    sitemapUrls: params.sitemapUrls || [],
    bodyParagraphs,
    limit: 5,
  });

  return {
    pageUrl: target.href,
    pageType,
    contentHash,
    overallScore,
    coveragePct,
    passedCount,
    reviewCount,
    criticalCount,
    notAssessedCount,
    title,
    metaDescription,
    canonicalUrl,
    currentH1,
    h2Headings,
    wordCount,
    htmlBytes,
    internalLinksCount,
    externalLinksCount,
    imagesMissingAlt,
    totalImages,
    schemaTypes: Array.from(schemaTypes),
    inferredKeyword,
    categories,
    topicalNgrams,
    missingInternalLinks,
    bodyExcerpt: bodyText.slice(0, 1600),
    auditedAtIso: new Date().toISOString(),
  };
}
