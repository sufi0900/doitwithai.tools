import {
  readStudioKvJson,
  writeStudioKvJson,
} from "./cloudflare-bindings.server";
import type { KeywordTrendDirection } from "./types";

/**
 * Plug-and-play DataForSEO Verified Keyword Metrics Client (Phase 2).
 *
 * Activates automatically once `DATAFORSEO_LOGIN` and `DATAFORSEO_PASSWORD`
 * are added to Cloudflare Workers secrets (even on DataForSEO's free $1 trial!).
 *
 * Features:
 * - Single batched request for up to 100+ candidate keywords (~$0.01–$0.06/run)
 * - 30-day Cloudflare STUDIO_CACHE_KV read-through cache per (country, keyword)
 * - Graceful fail-open when credentials are absent or upstream times out
 */

export interface VerifiedKeywordMetric {
  keyword: string;
  searchVolume: number | null;
  cpc: number | null;
  kdScore: number | null;
  competitionIndex: number | null;
  trendDirection?: KeywordTrendDirection;
  cached?: boolean;
}

export interface DataForSeoBatchResult {
  configured: boolean;
  metrics: Map<string, VerifiedKeywordMetric>;
  cacheHits: number;
  apiFetched: number;
  error?: string;
}

const DATAFORSEO_CACHE_TTL_SEC = 2_592_000; // 30 days

const COUNTRY_LOCATION_CODES: Record<string, number> = {
  us: 2840,
  gb: 2826,
  uk: 2826,
  ca: 2124,
  au: 2036,
  in: 2356,
  pk: 2586,
  de: 2276,
  fr: 2250,
  es: 2724,
  ae: 2784,
  sg: 2702,
  global: 2840,
};

function cleanSecret(val?: string | null): string {
  return (val || "").replace(/^["']|["']$/g, "").trim();
}

export function isDataForSeoConfigured(): boolean {
  return Boolean(
    cleanSecret(process.env.DATAFORSEO_LOGIN) &&
      cleanSecret(process.env.DATAFORSEO_PASSWORD),
  );
}

export function resolveDataForSeoLocationCode(countryCode?: string): number {
  const key = (countryCode || "us").trim().toLowerCase();
  return COUNTRY_LOCATION_CODES[key] ?? 2840;
}

function normalizeKwKey(keyword: string): string {
  return keyword.toLowerCase().replace(/\s+/g, " ").trim();
}

function kvKeyForKeyword(country: string, normalizedKw: string): string {
  const safeCountry = (country || "us").toLowerCase().replace(/[^a-z]/g, "") || "us";
  const slug = normalizedKw.replace(/[^a-z0-9]+/g, "-").slice(0, 96);
  return `dfs:kw:v1:${safeCountry}:${slug}`;
}

export function computeTrendDirection(
  monthlySearches?: Array<{ year?: number; month?: number; search_volume?: number }> | null,
): KeywordTrendDirection | undefined {
  if (!Array.isArray(monthlySearches) || monthlySearches.length < 6) return undefined;
  const vols = monthlySearches
    .slice(0, 12)
    .map((m) => (typeof m?.search_volume === "number" ? m.search_volume : 0))
    .reverse(); // chronological oldest -> newest
  const nonZero = vols.filter((v) => v > 0);
  if (nonZero.length < 4) return undefined;

  const half = Math.floor(vols.length / 2);
  const firstAvg = vols.slice(0, half).reduce((a, b) => a + b, 0) / Math.max(1, half);
  const secondAvg =
    vols.slice(half).reduce((a, b) => a + b, 0) / Math.max(1, vols.length - half);
  const maxVal = Math.max(...vols);
  const minVal = Math.min(...nonZero);

  if (firstAvg > 0 && secondAvg / firstAvg >= 1.25) return "rising";
  if (firstAvg > 0 && secondAvg / firstAvg <= 0.78) return "declining";
  if (minVal > 0 && maxVal / minVal >= 2.2) return "seasonal";
  return "steady";
}

function buildBasicAuthHeader(login: string, password: string): string {
  const raw = `${login}:${password}`;
  if (typeof Buffer !== "undefined") {
    return `Basic ${Buffer.from(raw, "utf8").toString("base64")}`;
  }
  return `Basic ${btoa(raw)}`;
}

/**
 * Fetches verified Google Ads Search Volume + CPC + 12-month trend + DataForSEO Labs
 * Keyword Difficulty (0-100) for a batch of candidate keywords, backed by 30-day KV cache.
 */
export async function fetchDataForSeoKeywordMetrics(params: {
  keywords: string[];
  countryCode?: string;
  languageCode?: string;
  timeoutMs?: number;
  /** Optional custom fetch for unit tests */
  fetcher?: typeof fetch;
}): Promise<DataForSeoBatchResult> {
  const login = cleanSecret(process.env.DATAFORSEO_LOGIN);
  const password = cleanSecret(process.env.DATAFORSEO_PASSWORD);
  const metrics = new Map<string, VerifiedKeywordMetric>();

  if (!login || !password) {
    return { configured: false, metrics, cacheHits: 0, apiFetched: 0 };
  }

  const country = (params.countryCode || "us").toLowerCase();
  const languageCode = (params.languageCode || "en").toLowerCase();
  const locationCode = resolveDataForSeoLocationCode(country);
  const doFetch = params.fetcher || fetch;
  const timeoutMs = params.timeoutMs ?? 6_500;

  // Deduplicate & sanitize keywords (DataForSEO rejects >80 chars or special symbols)
  const uniqueKeywords = Array.from(
    new Set(
      params.keywords
        .map(normalizeKwKey)
        .filter((k) => k.length >= 2 && k.length <= 80 && !/[<>[\]{}|\\^`"]/.test(k)),
    ),
  ).slice(0, 80);

  if (uniqueKeywords.length === 0) {
    return { configured: true, metrics, cacheHits: 0, apiFetched: 0 };
  }

  // 1. Read 30-day Cloudflare KV cache in parallel
  let cacheHits = 0;
  const uncached: string[] = [];
  const cachedReads = await Promise.all(
    uniqueKeywords.map(async (kw) => ({
      kw,
      hit: await readStudioKvJson<VerifiedKeywordMetric>(kvKeyForKeyword(country, kw)),
    })),
  );
  for (const row of cachedReads) {
    if (row.hit && typeof row.hit.keyword === "string") {
      metrics.set(row.kw, { ...row.hit, cached: true });
      cacheHits += 1;
    } else {
      uncached.push(row.kw);
    }
  }

  if (uncached.length === 0) {
    return { configured: true, metrics, cacheHits, apiFetched: 0 };
  }

  const authHeader = buildBasicAuthHeader(login, password);
  const headers = {
    Authorization: authHeader,
    "Content-Type": "application/json",
  };

  try {
    // 2. Run Search Volume + Bulk Keyword Difficulty in parallel (1 single batched task each!)
    const [volRes, kdRes] = await Promise.all([
      doFetch("https://api.dataforseo.com/v3/keywords_data/google_ads/search_volume/live", {
        method: "POST",
        headers,
        body: JSON.stringify([
          {
            keywords: uncached,
            location_code: locationCode,
            language_code: languageCode,
          },
        ]),
        signal: AbortSignal.timeout(timeoutMs),
      }).catch(() => null),
      doFetch("https://api.dataforseo.com/v3/dataforseo_labs/google/bulk_keyword_difficulty/live", {
        method: "POST",
        headers,
        body: JSON.stringify([
          {
            keywords: uncached,
            location_code: locationCode,
            language_code: languageCode,
          },
        ]),
        signal: AbortSignal.timeout(timeoutMs),
      }).catch(() => null),
    ]);

    const kdMap = new Map<string, number>();
    if (kdRes && kdRes.ok) {
      const kdJson = (await kdRes.json()) as {
        tasks?: Array<{
          result?: Array<{
            items?: Array<{ keyword?: string; keyword_difficulty?: number | null }>;
          }>;
        }>;
      };
      const items = kdJson.tasks?.[0]?.result?.[0]?.items || [];
      for (const item of items) {
        if (item.keyword && typeof item.keyword_difficulty === "number") {
          kdMap.set(normalizeKwKey(item.keyword), Math.round(item.keyword_difficulty));
        }
      }
    }

    let apiFetched = 0;
    const writes: Promise<boolean>[] = [];

    if (volRes && volRes.ok) {
      const volJson = (await volRes.json()) as {
        tasks?: Array<{
          result?: Array<{
            keyword?: string;
            search_volume?: number | null;
            cpc?: number | null;
            competition_index?: number | null;
            monthly_searches?: Array<{ year?: number; month?: number; search_volume?: number }>;
          }>;
        }>;
      };
      const items = volJson.tasks?.[0]?.result || [];
      for (const item of items) {
        if (!item.keyword) continue;
        const key = normalizeKwKey(item.keyword);
        const entry: VerifiedKeywordMetric = {
          keyword: key,
          searchVolume:
            typeof item.search_volume === "number" ? Math.max(0, Math.round(item.search_volume)) : null,
          cpc:
            typeof item.cpc === "number" ? Math.round(item.cpc * 100) / 100 : null,
          kdScore: kdMap.has(key) ? kdMap.get(key)! : null,
          competitionIndex:
            typeof item.competition_index === "number" ? Math.round(item.competition_index) : null,
          trendDirection: computeTrendDirection(item.monthly_searches),
        };
        metrics.set(key, entry);
        apiFetched += 1;
        writes.push(
          writeStudioKvJson(kvKeyForKeyword(country, key), entry, DATAFORSEO_CACHE_TTL_SEC),
        );
      }
    }

    // Also include any keywords that only returned KD from Labs
    for (const [key, kdVal] of kdMap.entries()) {
      if (!metrics.has(key)) {
        const entry: VerifiedKeywordMetric = {
          keyword: key,
          searchVolume: null,
          cpc: null,
          kdScore: kdVal,
          competitionIndex: null,
        };
        metrics.set(key, entry);
        apiFetched += 1;
        writes.push(
          writeStudioKvJson(kvKeyForKeyword(country, key), entry, DATAFORSEO_CACHE_TTL_SEC),
        );
      }
    }

    if (writes.length > 0) {
      await Promise.allSettled(writes);
    }

    return { configured: true, metrics, cacheHits, apiFetched };
  } catch (err) {
    return {
      configured: true,
      metrics,
      cacheHits,
      apiFetched: 0,
      error: err instanceof Error ? err.message : "DataForSEO lookup failed",
    };
  }
}
