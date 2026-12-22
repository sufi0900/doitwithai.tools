import type {
  KeywordDemandTier,
  KeywordDiscoveryMode,
  KeywordSourceSignal,
  KeywordTrendDirection,
} from "./types";
import {
  fetchDataForSeoKeywordMetrics,
  type VerifiedKeywordMetric,
} from "./dataforseo.server";

/**
 * Data-First Multi-Signal Keyword Harvester (V2).
 *
 * Combines:
 * 1. $0 AnswerThePublic-style Google Autocomplete Wheel (Questions, Comparisons, Prepositions, Buyer, YouTube)
 * 2. $0 Datamuse Semantic Corpus Frequency
 * 3. $0 Connected Google Search Console (GSC) Striking-Distance Query Mining
 * 4. Pro+ Serper Live SERP (People Also Ask + Related Searches + LowFruits-style Weak-SERP Forum Detector)
 * 5. Pro+ DataForSEO Verified Search Volume, CPC, 12-Month Trend & Keyword Difficulty (30-day KV cache)
 */

export interface HarvestedKeywordCandidate {
  keyword: string;
  sourceSignal: KeywordSourceSignal;
  suggestRank?: number;
  demandTier: KeywordDemandTier;
  searchVolume?: number | null;
  cpc?: number | null;
  kdScore?: number | null;
  trendDirection?: KeywordTrendDirection;
  metricsVerified: boolean;
  weakSerpCount?: number;
  weakSerpDomains?: string[];
  gscImpressions?: number;
  opportunityScore: number;
}

export interface GscSeedQueryInput {
  query: string;
  impressions: number;
  clicks?: number;
  position?: number;
}

export interface KeywordHarvestBundle {
  candidates: HarvestedKeywordCandidate[];
  peopleAlsoAsk: string[];
  relatedSearches: string[];
  weakSerpSummary: {
    checkedQuery: string;
    weakCount: number;
    weakDomains: string[];
  } | null;
  sourcesUsed: string[];
  dataForSeoActive: boolean;
  dataForSeoCacheHits: number;
}

const WEAK_SERP_HOST_PATTERNS = [
  "reddit.com",
  "quora.com",
  "medium.com",
  "pinterest.com",
  "facebook.com",
  "tiktok.com",
  "instagram.com",
  "youtube.com",
  "linkedin.com/pulse",
  "stackexchange.com",
  "stackoverflow.com",
  "community.",
  "forum.",
  "forums.",
  "discussions.",
  "answers.",
  "substack.com",
];

function normalizeKey(kw: string): string {
  return kw.toLowerCase().replace(/\s+/g, " ").trim();
}

function cleanSecret(val?: string | null): string {
  return (val || "").replace(/^["']|["']$/g, "").trim();
}

export function detectWeakSerpDomains(urls: string[]): {
  weakCount: number;
  weakDomains: string[];
} {
  const found = new Set<string>();
  for (const rawUrl of urls.slice(0, 10)) {
    try {
      const parsed = new URL(rawUrl);
      const hostAndPath = `${parsed.hostname.replace(/^www\./, "").toLowerCase()}${parsed.pathname.toLowerCase()}`;
      for (const pat of WEAK_SERP_HOST_PATTERNS) {
        if (hostAndPath.includes(pat)) {
          const cleanLabel = pat.replace(/\.$/, "").split("/")[0] || parsed.hostname;
          found.add(cleanLabel);
          break;
        }
      }
    } catch {
      /* ignore malformed URL */
    }
  }
  const weakDomains = Array.from(found);
  return { weakCount: weakDomains.length, weakDomains };
}

export function buildAutocompleteModifierQueries(params: {
  primarySeed: string;
  secondarySeeds?: string[];
  mode: KeywordDiscoveryMode;
}): Array<{ q: string; source: KeywordSourceSignal; ds?: string }> {
  const seed = params.primarySeed.replace(/\s+/g, " ").trim().slice(0, 65);
  if (!seed) return [];

  const extras = (params.secondarySeeds || [])
    .map((s) => s.replace(/\s+/g, " ").trim().slice(0, 55))
    .filter((s) => s.length >= 3 && s.toLowerCase() !== seed.toLowerCase())
    .slice(0, 2);

  if (params.mode === "questions-paa") {
    return [
      { q: `how to ${seed}`, source: "google-suggest" },
      { q: `what is ${seed}`, source: "google-suggest" },
      { q: `why ${seed}`, source: "google-suggest" },
      { q: `can ${seed}`, source: "google-suggest" },
      { q: `does ${seed}`, source: "google-suggest" },
      { q: `when to ${seed}`, source: "google-suggest" },
      { q: `which ${seed}`, source: "google-suggest" },
      { q: `how much ${seed}`, source: "google-suggest" },
      { q: `${seed} how`, source: "google-suggest" },
      { q: `how to ${seed}`, source: "youtube-suggest", ds: "yt" },
      ...(extras[0] ? [{ q: `how to ${extras[0]}`, source: "google-suggest" as const }] : []),
      ...(extras[0] ? [{ q: `why ${extras[0]}`, source: "google-suggest" as const }] : []),
    ];
  }

  if (params.mode === "comparisons-commercial") {
    return [
      { q: `best ${seed}`, source: "google-suggest" },
      { q: `${seed} vs`, source: "google-suggest" },
      { q: `${seed} alternatives`, source: "google-suggest" },
      { q: `${seed} pricing`, source: "google-suggest" },
      { q: `${seed} cost`, source: "google-suggest" },
      { q: `${seed} review`, source: "google-suggest" },
      { q: `${seed} comparison`, source: "google-suggest" },
      { q: `${seed} for small business`, source: "google-suggest" },
      { q: `top ${seed}`, source: "google-suggest" },
      { q: `best ${seed}`, source: "youtube-suggest", ds: "yt" },
      ...(extras[0] ? [{ q: `best ${extras[0]}`, source: "google-suggest" as const }] : []),
      ...(extras[0] ? [{ q: `${extras[0]} vs`, source: "google-suggest" as const }] : []),
    ];
  }

  if (params.mode === "quick-wins") {
    return [
      { q: `${seed} mistakes`, source: "google-suggest" },
      { q: `${seed} checklist`, source: "google-suggest" },
      { q: `${seed} without`, source: "google-suggest" },
      { q: `${seed} for beginners`, source: "google-suggest" },
      { q: `${seed} template`, source: "google-suggest" },
      { q: `${seed} examples`, source: "google-suggest" },
      { q: `how to fix ${seed}`, source: "google-suggest" },
      { q: `${seed} step by step`, source: "google-suggest" },
      { q: `${seed} tips`, source: "google-suggest" },
      { q: `${seed} tutorial`, source: "youtube-suggest", ds: "yt" },
      ...(extras[0] ? [{ q: `${extras[0]} checklist`, source: "google-suggest" as const }] : []),
      ...(extras[0] ? [{ q: `${extras[0]} mistakes`, source: "google-suggest" as const }] : []),
    ];
  }

  // Default "smart-mix" & "gsc-opportunities" balanced AnswerThePublic wheel
  return [
    { q: seed, source: "google-suggest" },
    { q: `how to ${seed}`, source: "google-suggest" },
    { q: `what is ${seed}`, source: "google-suggest" },
    { q: `why ${seed}`, source: "google-suggest" },
    { q: `best ${seed}`, source: "google-suggest" },
    { q: `${seed} vs`, source: "google-suggest" },
    { q: `${seed} for`, source: "google-suggest" },
    { q: `${seed} mistakes`, source: "google-suggest" },
    { q: `${seed} checklist`, source: "google-suggest" },
    { q: `${seed} cost`, source: "google-suggest" },
    { q: seed, source: "youtube-suggest", ds: "yt" },
    ...(extras[0] ? [{ q: extras[0], source: "google-suggest" as const }] : []),
    ...(extras[0] ? [{ q: `how to ${extras[0]}`, source: "google-suggest" as const }] : []),
    ...(extras[1] ? [{ q: extras[1], source: "google-suggest" as const }] : []),
  ];
}

async function fetchSuggestEndpoint(
  query: string,
  gl: string,
  ds = "",
  fetcher: typeof fetch = fetch,
): Promise<string[]> {
  try {
    const dsParam = ds ? `&ds=${ds}` : "";
    const url = `https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=${encodeURIComponent(
      gl,
    )}${dsParam}&q=${encodeURIComponent(query)}`;
    const res = await fetcher(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
      },
      signal: AbortSignal.timeout(2_800),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as unknown;
    if (Array.isArray(data) && Array.isArray(data[1])) {
      return data[1]
        .filter((item): item is string => typeof item === "string")
        .map((s) => s.replace(/\s+/g, " ").trim())
        .filter((s) => s.length >= 4 && s.length <= 105 && s.split(" ").length >= 2);
    }
    return [];
  } catch {
    return [];
  }
}

async function fetchSerperKeywordSignals(params: {
  query: string;
  gl: string;
  fetcher?: typeof fetch;
}): Promise<{
  peopleAlsoAsk: string[];
  relatedSearches: string[];
  organicUrls: string[];
}> {
  const serperKey = cleanSecret(process.env.SERPER_API_KEY);
  if (!serperKey || !params.query.trim()) {
    return { peopleAlsoAsk: [], relatedSearches: [], organicUrls: [] };
  }
  const doFetch = params.fetcher || fetch;
  try {
    const res = await doFetch("https://google.serper.dev/search", {
      method: "POST",
      headers: {
        "X-API-KEY": serperKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        q: params.query.trim(),
        gl: params.gl || "us",
        hl: "en",
        num: 10,
      }),
      signal: AbortSignal.timeout(3_500),
    });
    if (!res.ok) return { peopleAlsoAsk: [], relatedSearches: [], organicUrls: [] };
    const data = (await res.json()) as {
      peopleAlsoAsk?: Array<{ question?: string }>;
      relatedSearches?: Array<{ query?: string }>;
      organic?: Array<{ link?: string }>;
    };
    const peopleAlsoAsk = (data.peopleAlsoAsk || [])
      .map((x) => (x.question || "").replace(/\s+/g, " ").trim())
      .filter((q) => q.length >= 8 && q.length <= 120);
    const relatedSearches = (data.relatedSearches || [])
      .map((x) => (x.query || "").replace(/\s+/g, " ").trim())
      .filter((q) => q.length >= 4 && q.length <= 100);
    const organicUrls = (data.organic || [])
      .map((x) => (x.link || "").trim())
      .filter(Boolean);
    return { peopleAlsoAsk, relatedSearches, organicUrls };
  } catch {
    return { peopleAlsoAsk: [], relatedSearches: [], organicUrls: [] };
  }
}

export function computeOpportunityScore(params: {
  searchVolume?: number | null;
  kdScore?: number | null;
  demandTier: KeywordDemandTier;
  sourceSignal: KeywordSourceSignal;
  weakSerpCount?: number;
  gscImpressions?: number;
  wordCount: number;
}): number {
  let score = 50;

  // Demand component
  if (typeof params.searchVolume === "number" && params.searchVolume > 0) {
    if (params.searchVolume >= 2000) score += 22;
    else if (params.searchVolume >= 500) score += 18;
    else if (params.searchVolume >= 100) score += 12;
    else score += 5;
  } else if (typeof params.gscImpressions === "number" && params.gscImpressions >= 50) {
    score += params.gscImpressions >= 400 ? 22 : 15;
  } else {
    score += params.demandTier === "high" ? 16 : params.demandTier === "medium" ? 10 : 5;
  }

  // Difficulty / Weak SERP component
  if (typeof params.kdScore === "number") {
    if (params.kdScore <= 25) score += 20;
    else if (params.kdScore <= 45) score += 12;
    else if (params.kdScore <= 65) score += 2;
    else score -= 12;
  } else if (params.wordCount >= 4) {
    score += 8; // natural long-tail advantage
  }

  if ((params.weakSerpCount || 0) >= 2) score += 14;
  else if ((params.weakSerpCount || 0) === 1) score += 7;

  if (params.sourceSignal === "people-also-ask" || params.sourceSignal === "gsc-live") {
    score += 6;
  }

  return Math.max(15, Math.min(99, Math.round(score)));
}

/**
 * Runs the full multi-signal harvest for Studio Keyword Discovery.
 */
export async function harvestStudioKeywordSignals(params: {
  primarySeed: string;
  secondarySeeds?: string[];
  mode?: KeywordDiscoveryMode;
  countryCode?: string;
  allowLiveWebSearch?: boolean;
  gscQueries?: GscSeedQueryInput[];
  onboarding?: boolean;
  fetcher?: typeof fetch;
}): Promise<KeywordHarvestBundle> {
  const mode: KeywordDiscoveryMode = params.mode || "smart-mix";
  const gl = (params.countryCode || "us").toLowerCase() === "global"
    ? "us"
    : (params.countryCode || "us").toLowerCase();
  const doFetch = params.fetcher || fetch;
  const sourcesUsed = new Set<string>();

  const modifierQueries = buildAutocompleteModifierQueries({
    primarySeed: params.primarySeed,
    secondarySeeds: params.secondarySeeds,
    mode,
  }).slice(0, params.onboarding ? 5 : 14);

  const serperPrimaryQuery =
    mode === "questions-paa"
      ? `how to ${params.primarySeed}`
      : mode === "comparisons-commercial"
        ? `best ${params.primarySeed}`
        : params.primarySeed;

  // Run Layer 1A ($0 Autocomplete Wheel) + Layer 1C (Pro+ Serper PAA/Related/Weak-SERP) in parallel
  const [suggestBatches, serperMain, serperSecond] = await Promise.all([
    Promise.all(
      modifierQueries.map(async (item) => ({
        source: item.source,
        items: await fetchSuggestEndpoint(item.q, gl, item.ds || "", doFetch),
      })),
    ),
    !params.onboarding && params.allowLiveWebSearch === true && serperPrimaryQuery
      ? fetchSerperKeywordSignals({ query: serperPrimaryQuery, gl, fetcher: doFetch })
      : Promise.resolve({ peopleAlsoAsk: [], relatedSearches: [], organicUrls: [] }),
    !params.onboarding &&
    params.allowLiveWebSearch === true &&
    params.secondarySeeds?.[0] &&
    mode !== "gsc-opportunities"
      ? fetchSerperKeywordSignals({
          query: params.secondarySeeds[0],
          gl,
          fetcher: doFetch,
        })
      : Promise.resolve({ peopleAlsoAsk: [], relatedSearches: [], organicUrls: [] }),
  ]);

  const map = new Map<string, HarvestedKeywordCandidate>();

  // 1. Seed with connected GSC striking-distance queries first (highest priority real data!)
  const gscFiltered = (params.gscQueries || [])
    .filter((g) => g.query && g.query.trim().length >= 4 && (g.impressions || 0) >= 10)
    .sort((a, b) => (b.impressions || 0) - (a.impressions || 0))
    .slice(0, mode === "gsc-opportunities" ? 30 : 12);

  if (gscFiltered.length > 0) sourcesUsed.add("Google Search Console");
  for (const g of gscFiltered) {
    const clean = g.query.replace(/\s+/g, " ").trim();
    const key = normalizeKey(clean);
    if (map.has(key)) continue;
    const demandTier: KeywordDemandTier =
      g.impressions >= 300 ? "high" : g.impressions >= 75 ? "medium" : "niche";
    map.set(key, {
      keyword: clean,
      sourceSignal: "gsc-live",
      demandTier,
      gscImpressions: Math.round(g.impressions),
      metricsVerified: true,
      opportunityScore: computeOpportunityScore({
        demandTier,
        sourceSignal: "gsc-live",
        gscImpressions: g.impressions,
        wordCount: clean.split(" ").length,
      }),
    });
  }

  // 2. Add Serper People Also Ask & Related Searches (Pro+)
  const allPaa = Array.from(
    new Set([...serperMain.peopleAlsoAsk, ...serperSecond.peopleAlsoAsk]),
  ).slice(0, 15);
  const allRelated = Array.from(
    new Set([...serperMain.relatedSearches, ...serperSecond.relatedSearches]),
  ).slice(0, 14);

  const weakMain = serperMain.organicUrls.length
    ? detectWeakSerpDomains(serperMain.organicUrls)
    : null;
  const weakSerpSummary =
    weakMain && serperPrimaryQuery
      ? {
          checkedQuery: serperPrimaryQuery,
          weakCount: weakMain.weakCount,
          weakDomains: weakMain.weakDomains,
        }
      : null;

  if (allPaa.length > 0) sourcesUsed.add("Google People Also Ask");
  if (allRelated.length > 0) sourcesUsed.add("Google Related Searches");

  for (const paa of allPaa) {
    const clean = paa.replace(/\?+$/, "").trim();
    const key = normalizeKey(clean);
    if (!key || map.has(key)) continue;
    map.set(key, {
      keyword: clean,
      sourceSignal: "people-also-ask",
      demandTier: "high",
      metricsVerified: false,
      ...(weakMain && weakMain.weakCount > 0
        ? { weakSerpCount: weakMain.weakCount, weakSerpDomains: weakMain.weakDomains }
        : {}),
      opportunityScore: computeOpportunityScore({
        demandTier: "high",
        sourceSignal: "people-also-ask",
        weakSerpCount: weakMain?.weakCount,
        wordCount: clean.split(" ").length,
      }),
    });
  }

  for (const relKw of allRelated) {
    const key = normalizeKey(relKw);
    if (!key || map.has(key)) continue;
    map.set(key, {
      keyword: relKw,
      sourceSignal: "related-search",
      demandTier: "medium",
      metricsVerified: false,
      opportunityScore: computeOpportunityScore({
        demandTier: "medium",
        sourceSignal: "related-search",
        wordCount: relKw.split(" ").length,
      }),
    });
  }

  // 3. Add Google & YouTube Autocomplete Wheel results ($0)
  for (const batch of suggestBatches) {
    if (batch.items.length > 0) {
      sourcesUsed.add(
        batch.source === "youtube-suggest" ? "YouTube Suggest" : "Google Autocomplete",
      );
    }
    batch.items.forEach((phrase, idx) => {
      const key = normalizeKey(phrase);
      if (!key || map.has(key)) return;
      const rank = idx + 1;
      const demandTier: KeywordDemandTier =
        rank <= 3 ? "high" : rank <= 7 ? "medium" : "niche";
      map.set(key, {
        keyword: phrase,
        sourceSignal: batch.source,
        suggestRank: rank,
        demandTier,
        metricsVerified: false,
        opportunityScore: computeOpportunityScore({
          demandTier,
          sourceSignal: batch.source,
          wordCount: phrase.split(" ").length,
        }),
      });
    });
  }

  // 4. Layer 2 (Pro+ & when DATAFORSEO_LOGIN/PASSWORD configured): Enrich with Verified Volume, CPC, KD & Trend
  let dataForSeoActive = false;
  let dataForSeoCacheHits = 0;

  if (!params.onboarding && params.allowLiveWebSearch === true && map.size > 0) {
    const topForEnrichment = Array.from(map.values())
      .slice(0, 60)
      .map((c) => c.keyword);
    const dfs = await fetchDataForSeoKeywordMetrics({
      keywords: topForEnrichment,
      countryCode: gl,
      fetcher: doFetch,
    });
    dataForSeoActive = dfs.configured && (dfs.apiFetched > 0 || dfs.cacheHits > 0);
    dataForSeoCacheHits = dfs.cacheHits;
    if (dataForSeoActive) {
      sourcesUsed.add("DataForSEO Verified Metrics");
      for (const [key, candidate] of map.entries()) {
        const verified: VerifiedKeywordMetric | undefined = dfs.metrics.get(key);
        if (!verified) continue;
        const nextDemand: KeywordDemandTier =
          typeof verified.searchVolume === "number"
            ? verified.searchVolume >= 1000
              ? "high"
              : verified.searchVolume >= 150
                ? "medium"
                : "niche"
            : candidate.demandTier;
        candidate.searchVolume = verified.searchVolume;
        candidate.cpc = verified.cpc;
        candidate.kdScore = verified.kdScore;
        candidate.trendDirection = verified.trendDirection;
        candidate.demandTier = nextDemand;
        candidate.metricsVerified = true;
        candidate.opportunityScore = computeOpportunityScore({
          searchVolume: verified.searchVolume,
          kdScore: verified.kdScore,
          demandTier: nextDemand,
          sourceSignal: candidate.sourceSignal,
          weakSerpCount: candidate.weakSerpCount,
          gscImpressions: candidate.gscImpressions,
          wordCount: candidate.keyword.split(" ").length,
        });
      }
    }
  }

  // Sort by Opportunity Score descending so top data-backed candidates reach the LLM first
  const candidates = Array.from(map.values())
    .sort((a, b) => b.opportunityScore - a.opportunityScore)
    .slice(0, 80);

  return {
    candidates,
    peopleAlsoAsk: allPaa,
    relatedSearches: allRelated,
    weakSerpSummary,
    sourcesUsed: Array.from(sourcesUsed),
    dataForSeoActive,
    dataForSeoCacheHits,
  };
}
