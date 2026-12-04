import { load } from "cheerio";
import {
  assertSafePublicUrl,
  safePublicFetch,
} from "./security-guard.server";
import { isSameConnectedSite, normalizeApexHost } from "./domain-lock";

/**
 * Off-Page SEO, Authority Benchmark, GSC CSV Backlink Verifier & Anchor Diversity Engine.
 * Zero fake DR/backlink numbers — every metric is fetched live or computed deterministically.
 */

export interface DomainAuthorityBenchmarkRow {
  domain: string;
  isOwnSite: boolean;
  pageRankDecimal: number | null; // 0-10 from Open PageRank API
  globalRank: string | null;
  status: "ok" | "unavailable";
}

export interface VerifiedBacklinkV2 {
  referringUrl: string;
  httpStatus: number;
  isLive: boolean;
  anchorText: string;
  anchorCategory: "branded" | "url" | "generic" | "descriptive" | "none";
  relType: "dofollow" | "nofollow" | "sponsored" | "ugc" | "missing" | "unreachable";
  targetHref: string;
}

export interface AnchorDiversitySummary {
  totalLive: number;
  dofollowCount: number;
  nofollowCount: number;
  brandedCount: number;
  urlCount: number;
  genericCount: number;
  descriptiveCount: number;
}

export interface ProspectingOperatorItem {
  id: string;
  label: string;
  category: "mentions" | "guest-post" | "roundups" | "comparisons";
  query: string;
  searchUrl: string;
}

const GENERIC_ANCHOR_SET = new Set([
  "click here",
  "read more",
  "learn more",
  "website",
  "link",
  "here",
  "source",
  "this page",
  "visit site",
  "[image / empty anchor]",
]);

export function classifyAnchorText(
  anchorText: string,
  brandName: string,
  apexHost: string,
): VerifiedBacklinkV2["anchorCategory"] {
  const clean = (anchorText || "").trim().toLowerCase();
  if (!clean) return "none";
  if (GENERIC_ANCHOR_SET.has(clean)) return "generic";
  if (clean.includes("http://") || clean.includes("https://") || clean.includes(apexHost)) {
    return "url";
  }
  const brandToken = (brandName || "").trim().toLowerCase();
  if (brandToken.length >= 3 && clean.includes(brandToken)) {
    return "branded";
  }
  return "descriptive";
}

/**
 * Extracts unique valid http(s) referring URLs from a Google Search Console
 * `Links -> External Links` CSV export or plain newline-separated URL list.
 */
export function parseGscBacklinksCsv(
  rawText: string,
  maxUrls = 25,
): string[] {
  const urls: string[] = [];
  const seen = new Set<string>();
  const matches = (rawText || "").match(/https?:\/\/[^\s,"'<>]+/gi) || [];

  for (const raw of matches) {
    if (urls.length >= maxUrls) break;
    const cleaned = raw.replace(/[),.;]+$/, "").trim();
    if (!cleaned || seen.has(cleaned.toLowerCase())) continue;
    try {
      const safe = assertSafePublicUrl(cleaned);
      seen.add(safe.href.toLowerCase());
      urls.push(safe.href);
    } catch {
      // skip private/invalid URLs
    }
  }
  return urls;
}

/**
 * Fetches real 0-10 domain authority scores via DomCop's free Open PageRank API
 * when OPEN_PAGERANK_API_KEY is configured. Returns honest "unavailable" otherwise.
 */
export async function fetchOpenPageRankScores(params: {
  ownDomain: string;
  competitorDomains?: string[];
}): Promise<{
  configured: boolean;
  rows: DomainAuthorityBenchmarkRow[];
}> {
  const ownApex = normalizeApexHost(params.ownDomain);
  const competitors = Array.from(
    new Set(
      (params.competitorDomains || [])
        .map((d) => normalizeApexHost(d))
        .filter((d) => Boolean(d) && d !== ownApex),
    ),
  ).slice(0, 3);

  const domains = [ownApex, ...competitors].filter(Boolean);
  const apiKey = process.env.OPEN_PAGERANK_API_KEY?.trim();

  if (!apiKey || domains.length === 0) {
    return {
      configured: false,
      rows: domains.map((domain) => ({
        domain,
        isOwnSite: domain === ownApex,
        pageRankDecimal: null,
        globalRank: null,
        status: "unavailable",
      })),
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const qs = domains
      .map((d) => `domains[]=${encodeURIComponent(d)}`)
      .join("&");
    const res = await fetch(
      `https://openpagerank.com/api/v1.0/getPageRank?${qs}`,
      {
        headers: { "API-OPR": apiKey },
        signal: controller.signal,
      },
    );
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const json = (await res.json()) as {
      response?: Array<{
        domain?: string;
        page_rank_decimal?: number;
        rank?: string | null;
        status_code?: number;
      }>;
    };
    const byDomain = new Map(
      (json.response || []).map((r) => [
        (r.domain || "").toLowerCase(),
        r,
      ]),
    );

    return {
      configured: true,
      rows: domains.map((domain) => {
        const hit = byDomain.get(domain);
        const score =
          typeof hit?.page_rank_decimal === "number"
            ? Number(hit.page_rank_decimal.toFixed(2))
            : null;
        return {
          domain,
          isOwnSite: domain === ownApex,
          pageRankDecimal: score,
          globalRank: hit?.rank ? String(hit.rank) : null,
          status: score !== null ? "ok" : "unavailable",
        };
      }),
    };
  } catch {
    return {
      configured: true,
      rows: domains.map((domain) => ({
        domain,
        isOwnSite: domain === ownApex,
        pageRankDecimal: null,
        globalRank: null,
        status: "unavailable",
      })),
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function verifyBacklinksBatch(params: {
  referringUrls: string[];
  connectedSiteUrl: string;
  brandName: string;
  maxUrls?: number;
}): Promise<{
  verified: VerifiedBacklinkV2[];
  anchorSummary: AnchorDiversitySummary;
}> {
  const apexHost = normalizeApexHost(params.connectedSiteUrl);
  const uniqueUrls = Array.from(
    new Set(params.referringUrls.map((u) => u.trim()).filter(Boolean)),
  ).slice(0, Math.min(params.maxUrls ?? 25, 25));

  const verified: VerifiedBacklinkV2[] = [];

  // Process in bounded batches of 5 to keep Worker CPU/socket usage healthy
  for (let i = 0; i < uniqueUrls.length; i += 5) {
    const batch = uniqueUrls.slice(i, i + 5);
    const batchResults = await Promise.all(
      batch.map(async (refUrl): Promise<VerifiedBacklinkV2> => {
        try {
          const safeRef = assertSafePublicUrl(refUrl);
          const res = await safePublicFetch(safeRef.href, {
            timeoutMs: 6500,
            maxBytes: 400_000,
            maxRedirects: 3,
          });
          if (res.status < 200 || res.status >= 400 || !res.text) {
            return {
              referringUrl: safeRef.href,
              httpStatus: res.status,
              isLive: false,
              anchorText: "",
              anchorCategory: "none",
              relType: "unreachable",
              targetHref: "",
            };
          }

          const $ = load(res.text);
          let matchedHref = "";
          let matchedAnchor = "";
          let relAttr = "";

          $("a[href]").each((_, a) => {
            if (matchedHref) return;
            const href = ($(a).attr("href") || "").trim();
            if (!href) return;
            try {
              const resolved = new URL(href, safeRef.origin);
              if (isSameConnectedSite(resolved.href, params.connectedSiteUrl)) {
                matchedHref = resolved.href;
                matchedAnchor =
                  $(a).text().replace(/\s+/g, " ").trim() ||
                  "[Image / Empty Anchor]";
                relAttr = ($(a).attr("rel") || "").toLowerCase();
              }
            } catch {
              // ignore malformed href
            }
          });

          const relType: VerifiedBacklinkV2["relType"] = !matchedHref
            ? "missing"
            : /nofollow/.test(relAttr)
              ? "nofollow"
              : /sponsored/.test(relAttr)
                ? "sponsored"
                : /ugc/.test(relAttr)
                  ? "ugc"
                  : "dofollow";

          return {
            referringUrl: safeRef.href,
            httpStatus: res.status,
            isLive: Boolean(matchedHref),
            anchorText: matchedAnchor,
            anchorCategory: matchedHref
              ? classifyAnchorText(matchedAnchor, params.brandName, apexHost)
              : "none",
            relType,
            targetHref: matchedHref,
          };
        } catch {
          return {
            referringUrl: refUrl,
            httpStatus: 0,
            isLive: false,
            anchorText: "",
            anchorCategory: "none",
            relType: "unreachable",
            targetHref: "",
          };
        }
      }),
    );
    verified.push(...batchResults);
  }

  const liveRows = verified.filter((v) => v.isLive);
  const anchorSummary: AnchorDiversitySummary = {
    totalLive: liveRows.length,
    dofollowCount: liveRows.filter((v) => v.relType === "dofollow").length,
    nofollowCount: liveRows.filter((v) => v.relType !== "dofollow").length,
    brandedCount: liveRows.filter((v) => v.anchorCategory === "branded").length,
    urlCount: liveRows.filter((v) => v.anchorCategory === "url").length,
    genericCount: liveRows.filter((v) => v.anchorCategory === "generic").length,
    descriptiveCount: liveRows.filter((v) => v.anchorCategory === "descriptive")
      .length,
  };

  return { verified, anchorSummary };
}

export function buildSmartProspectingQueries(params: {
  brandName: string;
  connectedSiteUrl: string;
  niche: string;
}): ProspectingOperatorItem[] {
  const apex = normalizeApexHost(params.connectedSiteUrl) || "yourdomain.com";
  const brand = (params.brandName || apex).trim();
  const niche = (params.niche || "digital marketing").trim().slice(0, 60);

  const items: Array<Omit<ProspectingOperatorItem, "searchUrl">> = [
    {
      id: "unlinked-mentions",
      label: "Unlinked Brand Mentions",
      category: "mentions",
      query: `"${brand}" -site:${apex}`,
    },
    {
      id: "guest-posts",
      label: "Niche Guest Post Targets",
      category: "guest-post",
      query: `"${niche}" ("write for us" OR "guest post" OR "contribute") -site:${apex}`,
    },
    {
      id: "resource-roundups",
      label: "Resource & Tool Roundups",
      category: "roundups",
      query: `${niche} (intitle:"resources" OR intitle:"best tools" OR intitle:"top") -site:${apex}`,
    },
    {
      id: "ai-cited-comparisons",
      label: "Comparison Listicles (High AI Citation)",
      category: "comparisons",
      query: `"${niche}" ("vs" OR "alternatives" OR "best") 2026 -site:${apex}`,
    },
  ];

  return items.map((item) => ({
    ...item,
    searchUrl: `https://www.google.com/search?q=${encodeURIComponent(item.query)}`,
  }));
}
