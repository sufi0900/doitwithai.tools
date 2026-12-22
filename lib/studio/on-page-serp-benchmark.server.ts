import { createHash } from "node:crypto";
import {
  readStudioKvJson,
  writeStudioKvJson,
} from "./cloudflare-bindings.server";
import { detectWeakSerpDomains } from "./keyword-harvester.server";

/**
 * Live Top-10 Google SERP Competitor Benchmark for Studio On-Page SEO V4.
 *
 * STRICTLY gated to Pro, Agency & Unlimited plans (`canUseLiveWebSerpResearch`).
 * NEVER invoked for Free or Starter plans — zero Serper API spend on lower tiers.
 * Cached 24h in Cloudflare STUDIO_CACHE_KV per (keyword, gl).
 */

export interface SerpCompetitorEntry {
  position: number;
  title: string;
  url: string;
  domain: string;
  titleLength: number;
  snippet: string;
}

export interface OnPageSerpBenchmark {
  query: string;
  checkedAtIso: string;
  cached?: boolean;
  topCompetitors: SerpCompetitorEntry[];
  competitorTitleAvgLen: number;
  competitorsUsingYear: number;
  competitorsUsingNumbers: number;
  weakSerpCount: number;
  weakSerpDomains: string[];
  coveredNlpTerms: string[];
  missingNlpTerms: string[];
  answeredPaaQuestions: string[];
  unansweredPaaQuestions: string[];
  relatedSearches: string[];
}

const SERP_STOP_WORDS = new Set([
  "a", "an", "the", "and", "or", "but", "for", "of", "to", "in", "on", "at",
  "by", "with", "from", "as", "is", "are", "was", "were", "be", "been", "being",
  "have", "has", "had", "do", "does", "did", "will", "would", "could", "should",
  "can", "may", "might", "that", "this", "these", "those", "it", "its", "you",
  "your", "our", "we", "they", "their", "them", "he", "she", "his", "her", "not",
  "no", "yes", "all", "any", "more", "most", "other", "into", "out", "up", "down",
  "over", "under", "about", "what", "which", "who", "when", "where", "why", "how",
  "get", "make", "just", "also", "than", "then", "very", "such", "only", "new",
  "one", "two", "best", "top", "guide", "read", "learn", "click", "here", "more",
  "free", "using", "used", "use", "like", "need", "want", "know", "help", "find",
  "page", "site", "website", "article", "blog", "post", "2024", "2025", "2026", "2027",
]);

function cleanSecret(val?: string | null): string {
  return (val || "").replace(/^["']|["']$/g, "").trim();
}

/**
 * Extracts high-signal semantic bigrams/entities appearing across 2+ Top-10 SERP
 * competitor titles & snippets, then partitions them into Covered vs. Missing
 * against the user's actual page text.
 */
export function extractSerpNlpCoverage(params: {
  competitors: Array<{ title: string; snippet: string }>;
  pageBodyText: string;
  targetKeyword: string;
}): { coveredNlpTerms: string[]; missingNlpTerms: string[] } {
  const docFreq = new Map<string, number>();
  const targetLower = params.targetKeyword.toLowerCase().trim();

  for (const comp of params.competitors) {
    const text = `${comp.title} ${comp.snippet}`
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, " ");
    const tokens = text
      .split(/\s+/)
      .filter((t) => t.length >= 3 && !/^\d+$/.test(t));

    const seenInDoc = new Set<string>();
    for (let i = 0; i < tokens.length - 1; i += 1) {
      const w1 = tokens[i]!;
      const w2 = tokens[i + 1]!;
      if (SERP_STOP_WORDS.has(w1) || SERP_STOP_WORDS.has(w2) || w1 === w2) continue;
      const phrase = `${w1} ${w2}`;
      if (phrase === targetLower) continue;
      seenInDoc.add(phrase);
    }
    for (const phrase of seenInDoc) {
      docFreq.set(phrase, (docFreq.get(phrase) || 0) + 1);
    }
  }

  const rankedTerms = Array.from(docFreq.entries())
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 18)
    .map(([phrase]) => phrase);

  const pageLower = (params.pageBodyText || "").toLowerCase();
  const coveredNlpTerms: string[] = [];
  const missingNlpTerms: string[] = [];

  for (const term of rankedTerms) {
    if (pageLower.includes(term)) {
      coveredNlpTerms.push(term);
    } else {
      missingNlpTerms.push(term);
    }
  }

  return {
    coveredNlpTerms: coveredNlpTerms.slice(0, 10),
    missingNlpTerms: missingNlpTerms.slice(0, 12),
  };
}

export function classifyPaaCoverage(params: {
  paaQuestions: string[];
  pageBodyText: string;
  pageHeadings: string[];
}): { answeredPaaQuestions: string[]; unansweredPaaQuestions: string[] } {
  const haystack = `${params.pageHeadings.join(" ")} ${params.pageBodyText}`.toLowerCase();
  const answeredPaaQuestions: string[] = [];
  const unansweredPaaQuestions: string[] = [];

  for (const rawQ of params.paaQuestions.slice(0, 10)) {
    const q = rawQ.replace(/\s+/g, " ").trim();
    if (!q) continue;
    const coreWords = q
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !SERP_STOP_WORDS.has(w));
    if (coreWords.length === 0) continue;
    const matched = coreWords.filter((w) => haystack.includes(w)).length;
    const ratio = matched / coreWords.length;
    if (ratio >= 0.72) {
      answeredPaaQuestions.push(q);
    } else {
      unansweredPaaQuestions.push(q);
    }
  }

  return { answeredPaaQuestions, unansweredPaaQuestions };
}

interface RawSerperCachePayload {
  query: string;
  checkedAtIso: string;
  organic: Array<{ title: string; link: string; snippet: string }>;
  peopleAlsoAsk: string[];
  relatedSearches: string[];
}

export async function runOnPageSerpBenchmark(params: {
  targetKeyword: string;
  pageBodyText: string;
  pageHeadings: string[];
  gl?: string;
  forceRefresh?: boolean;
  fetcher?: typeof fetch;
}): Promise<OnPageSerpBenchmark | null> {
  const query = params.targetKeyword.replace(/\s+/g, " ").trim();
  const serperKey = cleanSecret(process.env.SERPER_API_KEY);
  if (!query || query.length < 2 || !serperKey) return null;

  const gl = (params.gl || "us").toLowerCase();
  const cacheHash = createHash("sha256")
    .update(`${gl}|${query.toLowerCase()}`)
    .digest("hex")
    .slice(0, 20);
  const kvKey = `studio:onpage-serp:v1:${cacheHash}`;

  let rawSerp: RawSerperCachePayload | null = null;
  let wasCached = false;

  if (!params.forceRefresh) {
    rawSerp = await readStudioKvJson<RawSerperCachePayload>(kvKey);
    if (rawSerp && Array.isArray(rawSerp.organic)) {
      wasCached = true;
    }
  }

  if (!rawSerp) {
    const doFetch = params.fetcher || fetch;
    try {
      const res = await doFetch("https://google.serper.dev/search", {
        method: "POST",
        headers: {
          "X-API-KEY": serperKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ q: query, gl, hl: "en", num: 10 }),
        signal: AbortSignal.timeout(4_000),
      });
      if (!res.ok) return null;
      const json = (await res.json()) as {
        organic?: Array<{ title?: string; link?: string; snippet?: string }>;
        peopleAlsoAsk?: Array<{ question?: string }>;
        relatedSearches?: Array<{ query?: string }>;
      };
      rawSerp = {
        query,
        checkedAtIso: new Date().toISOString(),
        organic: (json.organic || [])
          .filter((o) => o.link && o.title)
          .slice(0, 10)
          .map((o) => ({
            title: String(o.title || "").trim(),
            link: String(o.link || "").trim(),
            snippet: String(o.snippet || "").trim(),
          })),
        peopleAlsoAsk: (json.peopleAlsoAsk || [])
          .map((p) => String(p.question || "").trim())
          .filter(Boolean)
          .slice(0, 10),
        relatedSearches: (json.relatedSearches || [])
          .map((r) => String(r.query || "").trim())
          .filter(Boolean)
          .slice(0, 8),
      };
      await writeStudioKvJson(kvKey, rawSerp, 86_400); // 24h cache
    } catch {
      return null;
    }
  }

  if (!rawSerp || rawSerp.organic.length === 0) return null;

  const currentYear = String(new Date().getUTCFullYear());
  const topCompetitors: SerpCompetitorEntry[] = rawSerp.organic
    .slice(0, 5)
    .map((o, i) => {
      let domain = "";
      try {
        domain = new URL(o.link).hostname.replace(/^www\./, "");
      } catch {
        domain = o.link;
      }
      return {
        position: i + 1,
        title: o.title,
        url: o.link,
        domain,
        titleLength: o.title.length,
        snippet: o.snippet,
      };
    });

  const allTitles = rawSerp.organic.map((o) => o.title);
  const competitorTitleAvgLen = Math.round(
    allTitles.reduce((s, t) => s + t.length, 0) / Math.max(1, allTitles.length),
  );
  const competitorsUsingYear = allTitles.filter((t) => t.includes(currentYear)).length;
  const competitorsUsingNumbers = allTitles.filter((t) => /\b\d+\b/.test(t)).length;

  const weak = detectWeakSerpDomains(rawSerp.organic.map((o) => o.link));
  const { coveredNlpTerms, missingNlpTerms } = extractSerpNlpCoverage({
    competitors: rawSerp.organic,
    pageBodyText: params.pageBodyText,
    targetKeyword: query,
  });
  const { answeredPaaQuestions, unansweredPaaQuestions } = classifyPaaCoverage({
    paaQuestions: rawSerp.peopleAlsoAsk,
    pageBodyText: params.pageBodyText,
    pageHeadings: params.pageHeadings,
  });

  return {
    query,
    checkedAtIso: rawSerp.checkedAtIso,
    cached: wasCached,
    topCompetitors,
    competitorTitleAvgLen,
    competitorsUsingYear,
    competitorsUsingNumbers,
    weakSerpCount: weak.weakCount,
    weakSerpDomains: weak.weakDomains,
    coveredNlpTerms,
    missingNlpTerms,
    answeredPaaQuestions,
    unansweredPaaQuestions,
    relatedSearches: rawSerp.relatedSearches,
  };
}
