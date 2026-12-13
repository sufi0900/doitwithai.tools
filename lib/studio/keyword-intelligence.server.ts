import "server-only";

import { z } from "zod";
import { generateStudioStructured } from "@/lib/studio/studio-llm-gateway.server";

export interface RawKeywordCandidate {
  keyword: string;
  searchVolume?: number | null;
  kdEstimate?: number | null;
  intent?: string | null;
  url?: string | null;
  clicks?: number | null;
  impressions?: number | null;
  ctr?: number | null;
  position?: number | null;
}

export interface SiteBrandContext {
  siteName: string;
  siteUrl: string;
  niche: string;
  audience: string;
  coreOfferSummary?: string;
  primaryGoal?: string;
  contentPillars?: string[];
}

export interface SitemapEntryLite {
  url: string;
  title?: string;
}

export interface NormalizedKeywordCandidate extends RawKeywordCandidate {
  normalizedKey: string;
  mergedDuplicates: string[];
}

export interface AnalyzedKeywordIdea {
  keyword: string;
  secondaryKeywords: string[];
  clusterName: string;
  intent: "informational" | "commercial" | "transactional" | "navigational";
  funnelStage: "TOFU" | "MOFU" | "BOFU";
  brandFitScore: number;
  reason: string;
  suggestedTitle: string;
  suggestedSlug: string;
  searchVolume: number | null;
  kdEstimate: number | null;
  actionType: "new_opportunity" | "existing_optimize" | "cannibalized" | "already_won";
  overlapUrl: string | null;
  source: "csv_import" | "gsc" | "ai";
}

export interface FilteredKeywordItem {
  keyword: string;
  brandFitScore: number;
  reason: string;
  searchVolume: number | null;
}

export interface GscQueryPageRow {
  query: string;
  page: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface GscPageOpportunityCard {
  url: string;
  pathname: string;
  totalClicks: number;
  totalImpressions: number;
  avgCtr: number;
  avgPosition: number;
  priority: "high" | "medium" | "healthy";
  priorityReason: string;
  coveredQueries: Array<{
    query: string;
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  }>;
  missingSubtopicQueries: Array<{
    query: string;
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  }>;
}

export interface GscCannibalizationAlert {
  query: string;
  totalImpressions: number;
  totalClicks: number;
  competingUrls: Array<{
    url: string;
    clicks: number;
    impressions: number;
    position: number;
  }>;
}

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "how",
  "in", "is", "it", "of", "on", "or", "that", "the", "to", "what", "with",
]);

export function normalizeKeywordKey(raw: string): string {
  const cleaned = (raw || "")
    .toLowerCase()
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return "";
  // Light singularization on trailing 's' for words > 4 chars to collapse obvious plural duplicates
  return cleaned
    .split(" ")
    .map((w) => (w.length > 4 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w))
    .join(" ");
}

export function slugifyKeyword(raw: string): string {
  return (raw || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}

function extractSignificantTokens(text: string): string[] {
  return (text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s/-]/g, " ")
    .split(/[\s/-]+/)
    .map((t) => (t.length > 4 && t.endsWith("s") && !t.endsWith("ss") ? t.slice(0, -1) : t))
    .filter((t) => t.length >= 3 && !STOP_WORDS.has(t));
}

/**
 * Stage 1: Pure deterministic hygiene + exact/plural deduplication ($0 AI cost).
 */
export function normalizeAndDedupeRawKeywords(
  rows: RawKeywordCandidate[],
): NormalizedKeywordCandidate[] {
  const byKey = new Map<string, NormalizedKeywordCandidate>();

  for (const row of rows) {
    const rawKw = (row.keyword || "").replace(/\s+/g, " ").trim();
    if (rawKw.length < 3 || rawKw.length > 160) continue;
    if (/^https?:\/\//i.test(rawKw) || /^www\./i.test(rawKw)) continue;

    const key = normalizeKeywordKey(rawKw);
    if (!key || key.length < 3) continue;

    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, {
        ...row,
        keyword: rawKw,
        normalizedKey: key,
        mergedDuplicates: [],
      });
    } else {
      const volNew = row.searchVolume ?? row.impressions ?? 0;
      const volOld = existing.searchVolume ?? existing.impressions ?? 0;
      if (volNew > volOld) {
        existing.mergedDuplicates.push(existing.keyword);
        existing.keyword = rawKw;
        existing.searchVolume = row.searchVolume ?? existing.searchVolume;
        existing.kdEstimate = row.kdEstimate ?? existing.kdEstimate;
        existing.impressions = row.impressions ?? existing.impressions;
        existing.clicks = row.clicks ?? existing.clicks;
      } else if (rawKw.toLowerCase() !== existing.keyword.toLowerCase()) {
        existing.mergedDuplicates.push(rawKw);
      }
    }
  }

  return Array.from(byKey.values());
}

/**
 * Stage 2: 3-Way Cross-Check against Sitemap URLs/Titles + Already-Saved Keywords.
 */
export function findSitemapOverlapUrl(
  keyword: string,
  sitemapUrls: SitemapEntryLite[],
): string | null {
  const kwTokens = extractSignificantTokens(keyword);
  if (kwTokens.length === 0 || sitemapUrls.length === 0) return null;

  let bestUrl: string | null = null;
  let bestScore = 0;

  for (const entry of sitemapUrls) {
    let pathname = "";
    try {
      pathname = new URL(entry.url).pathname;
    } catch {
      pathname = entry.url;
    }
    // Skip generic homepage/root from being treated as dedicated topic coverage
    if (pathname === "/" || pathname === "" || pathname === "/blog" || pathname === "/blog/") {
      continue;
    }

    const pageTokenSet = new Set([
      ...extractSignificantTokens(pathname),
      ...extractSignificantTokens(entry.title || ""),
    ]);
    if (pageTokenSet.size === 0) continue;

    let matched = 0;
    for (const token of kwTokens) {
      if (pageTokenSet.has(token)) matched += 1;
    }
    const coverage = matched / kwTokens.length;
    if (coverage >= 0.72 && matched >= Math.min(2, kwTokens.length) && coverage > bestScore) {
      bestScore = coverage;
      bestUrl = entry.url;
    }
  }

  return bestUrl;
}

const batchBrandScoreSchema = z.object({
  clusters: z.array(
    z.object({
      primaryKeyword: z.string(),
      secondaryKeywords: z.array(z.string()).default([]),
      clusterName: z.string(),
      intent: z.enum(["informational", "commercial", "transactional", "navigational"]),
      funnelStage: z.enum(["TOFU", "MOFU", "BOFU"]),
      brandFitScore: z.number().int().min(0).max(100),
      reason: z.string(),
      suggestedTitle: z.string(),
    }),
  ),
  rejected: z.array(
    z.object({
      keyword: z.string(),
      brandFitScore: z.number().int().min(0).max(100),
      reason: z.string(),
    }),
  ),
});

/**
 * Stages 3 & 4: Batched Brand-DNA Relevance Scoring + Repetitive Variant Merging & Topic Clustering.
 */
export async function scoreAndClusterKeywordsWithBrandDna(params: {
  candidates: NormalizedKeywordCandidate[];
  brand: SiteBrandContext;
  sitemapUrls: SitemapEntryLite[];
  brandFitCutoff?: number;
  source: "csv_import" | "gsc" | "ai";
}): Promise<{
  acceptedNewIdeas: AnalyzedKeywordIdea[];
  routedToExistingPages: AnalyzedKeywordIdea[];
  filteredOut: FilteredKeywordItem[];
}> {
  const cutoff = Math.min(90, Math.max(40, params.brandFitCutoff ?? 65));
  const acceptedNewIdeas: AnalyzedKeywordIdea[] = [];
  const routedToExistingPages: AnalyzedKeywordIdea[] = [];
  const filteredOut: FilteredKeywordItem[] = [];

  if (params.candidates.length === 0) {
    return { acceptedNewIdeas, routedToExistingPages, filteredOut };
  }

  const candidateByKey = new Map<string, NormalizedKeywordCandidate>();
  for (const c of params.candidates) {
    candidateByKey.set(c.normalizedKey, c);
  }

  // Process in batches of 75 keywords to stay fast & cheap on Edge Workers
  const BATCH_SIZE = 75;
  const maxToScore = params.candidates.slice(0, 300);

  for (let i = 0; i < maxToScore.length; i += BATCH_SIZE) {
    const batch = maxToScore.slice(i, i + BATCH_SIZE);
    const batchLines = batch
      .map((c, idx) => {
        const metaParts: string[] = [];
        if (typeof c.searchVolume === "number") metaParts.push(`vol:${c.searchVolume}`);
        if (typeof c.kdEstimate === "number") metaParts.push(`kd:${c.kdEstimate}`);
        if (typeof c.impressions === "number") metaParts.push(`imp:${c.impressions}`);
        return `${idx + 1}. "${c.keyword}"${metaParts.length ? ` (${metaParts.join(", ")})` : ""}`;
      })
      .join("\n");

    const systemPrompt = [
      "You are a senior SEO strategist filtering and clustering raw keyword exports for a specific brand.",
      "Rules:",
      `1. Score every keyword 0-100 for Brand Fit against the brand's niche, core offer, and audience. Put keywords scoring < ${cutoff} in 'rejected' with a brief reason.`,
      "2. For keywords scoring >= cutoff, MERGE repetitive/near-duplicate search intent variations into ONE 'primaryKeyword' (pick the clearest, highest-demand phrasing) and place the closely related variations in 'secondaryKeywords'. Never create two separate clusters for the exact same article topic.",
      "3. Assign a concise 'clusterName' (2-4 words), 'intent', 'funnelStage', and a compelling 'suggestedTitle'.",
      "4. Preserve exact keyword phrasing from the input list; do not invent unrelated keywords.",
    ].join("\n");

    const userPrompt = [
      `Brand Name: ${params.brand.siteName || "Website"}`,
      `Website: ${params.brand.siteUrl || "N/A"}`,
      `Niche: ${params.brand.niche || "General"}`,
      `Core Offer: ${params.brand.coreOfferSummary || "N/A"}`,
      `Target Audience: ${params.brand.audience || "General"}`,
      `Content Pillars: ${(params.brand.contentPillars || []).join(", ") || "N/A"}`,
      `Brand Fit Cutoff: ${cutoff}/100`,
      "",
      "Keywords to score, filter, and cluster:",
      batchLines,
    ].join("\n");

    try {
      const { data } = await generateStudioStructured({
        schema: batchBrandScoreSchema,
        schemaName: "keyword_brand_fit_clusters",
        systemPrompt,
        userPrompt,
        maxOutputTokens: 3200,
        temperature: 0.2,
        timeoutMs: 32_000,
        compact: true,
      });

      for (const item of data.clusters) {
        const key = normalizeKeywordKey(item.primaryKeyword);
        const orig = candidateByKey.get(key);
        const mergedSecondaries = Array.from(
          new Set([
            ...(item.secondaryKeywords || []),
            ...(orig?.mergedDuplicates || []),
          ]),
        )
          .filter((s) => s.toLowerCase() !== item.primaryKeyword.toLowerCase())
          .slice(0, 12);

        if (item.brandFitScore < cutoff) {
          filteredOut.push({
            keyword: item.primaryKeyword,
            brandFitScore: item.brandFitScore,
            reason: item.reason,
            searchVolume: orig?.searchVolume ?? null,
          });
          continue;
        }

        const overlapUrl = findSitemapOverlapUrl(item.primaryKeyword, params.sitemapUrls);
        const idea: AnalyzedKeywordIdea = {
          keyword: item.primaryKeyword,
          secondaryKeywords: mergedSecondaries,
          clusterName: item.clusterName.slice(0, 100),
          intent: item.intent,
          funnelStage: item.funnelStage,
          brandFitScore: item.brandFitScore,
          reason: item.reason.slice(0, 240),
          suggestedTitle: item.suggestedTitle.slice(0, 180),
          suggestedSlug: slugifyKeyword(item.primaryKeyword),
          searchVolume: orig?.searchVolume ?? null,
          kdEstimate: orig?.kdEstimate ?? null,
          actionType: overlapUrl ? "existing_optimize" : "new_opportunity",
          overlapUrl,
          source: params.source,
        };

        if (overlapUrl) {
          routedToExistingPages.push(idea);
        } else {
          acceptedNewIdeas.push(idea);
        }
      }

      for (const rej of data.rejected) {
        const orig = candidateByKey.get(normalizeKeywordKey(rej.keyword));
        filteredOut.push({
          keyword: rej.keyword,
          brandFitScore: rej.brandFitScore,
          reason: rej.reason.slice(0, 180),
          searchVolume: orig?.searchVolume ?? null,
        });
      }
    } catch {
      // Deterministic fallback if LLM batch transiently fails: keep keywords cleanly without losing user upload
      for (const c of batch) {
        const overlapUrl = findSitemapOverlapUrl(c.keyword, params.sitemapUrls);
        const idea: AnalyzedKeywordIdea = {
          keyword: c.keyword,
          secondaryKeywords: c.mergedDuplicates.slice(0, 8),
          clusterName: params.brand.niche?.slice(0, 60) || "Core Topics",
          intent: "informational",
          funnelStage: "TOFU",
          brandFitScore: 70,
          reason: "Imported directly (AI scoring fallback).",
          suggestedTitle: c.keyword.replace(/\b\w/g, (ch) => ch.toUpperCase()),
          suggestedSlug: slugifyKeyword(c.keyword),
          searchVolume: c.searchVolume ?? null,
          kdEstimate: c.kdEstimate ?? null,
          actionType: overlapUrl ? "existing_optimize" : "new_opportunity",
          overlapUrl,
          source: params.source,
        };
        if (overlapUrl) {
          routedToExistingPages.push(idea);
        } else {
          acceptedNewIdeas.push(idea);
        }
      }
    }
  }

  return { acceptedNewIdeas, routedToExistingPages, filteredOut };
}

/**
 * Stage 5 (Honest GSC Analyzer): Groups GSC query × page rows by EXISTING URL,
 * separates Covered vs. Missing Subtopic queries, detects Cannibalization,
 * and isolates ONLY unmatched Homepage/Generic demand as optional New Ideas.
 */
export function analyzeGscPageOpportunities(params: {
  rows: GscQueryPageRow[];
  sitemapUrls: SitemapEntryLite[];
}): {
  pageOpportunities: GscPageOpportunityCard[];
  cannibalizationAlerts: GscCannibalizationAlert[];
  homepageGapIdeas: Array<{
    query: string;
    impressions: number;
    clicks: number;
    position: number;
    currentUrl: string;
  }>;
} {
  const byPage = new Map<string, GscQueryPageRow[]>();
  const byQuery = new Map<string, GscQueryPageRow[]>();
  const sitemapTitleMap = new Map<string, string>();

  for (const s of params.sitemapUrls) {
    sitemapTitleMap.set(s.url.replace(/\/+$/, "").toLowerCase(), s.title || "");
  }

  for (const row of params.rows) {
    if (!row.query || !row.page) continue;
    const pList = byPage.get(row.page) ?? [];
    pList.push(row);
    byPage.set(row.page, pList);

    const qKey = normalizeKeywordKey(row.query);
    if (qKey) {
      const qList = byQuery.get(qKey) ?? [];
      qList.push(row);
      byQuery.set(qKey, qList);
    }
  }

  // 1. Detect Cannibalization (2+ distinct URLs splitting significant impressions on same query)
  const cannibalizationAlerts: GscCannibalizationAlert[] = [];
  for (const [, qRows] of byQuery.entries()) {
    const distinctPages = qRows.filter((r) => r.impressions >= 25);
    if (distinctPages.length < 2) continue;
    const sorted = [...distinctPages].sort((a, b) => b.impressions - a.impressions);
    const totalImpressions = sorted.reduce((s, r) => s + r.impressions, 0);
    const totalClicks = sorted.reduce((s, r) => s + r.clicks, 0);
    // Only flag genuine split where #2 page gets at least 15% of impressions
    if (totalImpressions >= 100 && sorted[1].impressions / totalImpressions >= 0.15) {
      cannibalizationAlerts.push({
        query: sorted[0].query,
        totalImpressions,
        totalClicks,
        competingUrls: sorted.slice(0, 4).map((r) => ({
          url: r.page,
          clicks: r.clicks,
          impressions: r.impressions,
          position: Number(r.position.toFixed(1)),
        })),
      });
    }
  }
  cannibalizationAlerts.sort((a, b) => b.totalImpressions - a.totalImpressions);

  // 2. Group Existing Pages & Separate Covered vs. Missing Subtopic Queries
  const pageOpportunities: GscPageOpportunityCard[] = [];
  const homepageGapIdeas: Array<{
    query: string;
    impressions: number;
    clicks: number;
    position: number;
    currentUrl: string;
  }> = [];

  for (const [pageUrl, pRows] of byPage.entries()) {
    let pathname = "/";
    try {
      pathname = new URL(pageUrl).pathname || "/";
    } catch {
      pathname = pageUrl;
    }

    const totalClicks = pRows.reduce((s, r) => s + r.clicks, 0);
    const totalImpressions = pRows.reduce((s, r) => s + r.impressions, 0);
    if (totalImpressions < 20) continue;

    const weightedPos = pRows.reduce((s, r) => s + r.position * r.impressions, 0);
    const avgPosition = totalImpressions > 0 ? weightedPos / totalImpressions : 0;
    const avgCtr = totalImpressions > 0 ? totalClicks / totalImpressions : 0;

    const isGenericRoot = pathname === "/" || pathname === "/blog" || pathname === "/blog/";
    const pageTitle = sitemapTitleMap.get(pageUrl.replace(/\/+$/, "").toLowerCase()) || "";
    const pageTokenSet = new Set([
      ...extractSignificantTokens(pathname),
      ...extractSignificantTokens(pageTitle),
    ]);

    const coveredQueries: GscPageOpportunityCard["coveredQueries"] = [];
    const missingSubtopicQueries: GscPageOpportunityCard["missingSubtopicQueries"] = [];

    const sortedRows = [...pRows].sort((a, b) => b.impressions - a.impressions);
    for (const r of sortedRows) {
      const qTokens = extractSignificantTokens(r.query);
      const matched = qTokens.filter((t) => pageTokenSet.has(t)).length;
      const isCovered = qTokens.length > 0 && matched / qTokens.length >= 0.6;

      // Narrow honest exception: high-impression query hitting Homepage/Blog root with weak rank and no dedicated page
      if (
        isGenericRoot &&
        r.impressions >= 100 &&
        r.position >= 12 &&
        !findSitemapOverlapUrl(r.query, params.sitemapUrls)
      ) {
        homepageGapIdeas.push({
          query: r.query,
          impressions: r.impressions,
          clicks: r.clicks,
          position: Number(r.position.toFixed(1)),
          currentUrl: pageUrl,
        });
      }

      const compact = {
        query: r.query,
        clicks: r.clicks,
        impressions: r.impressions,
        ctr: Number((r.ctr * 100).toFixed(2)),
        position: Number(r.position.toFixed(1)),
      };

      if (isCovered) {
        if (coveredQueries.length < 15) coveredQueries.push(compact);
      } else if (r.impressions >= 20 && missingSubtopicQueries.length < 15) {
        missingSubtopicQueries.push(compact);
      }
    }

    let priority: "high" | "medium" | "healthy" = "healthy";
    let priorityReason = "Strong ranking and CTR.";

    if (avgPosition >= 6 && avgPosition <= 22 && totalImpressions >= 200) {
      priority = "high";
      priorityReason = `Page-2 striking distance (avg #${avgPosition.toFixed(1)} · ${totalImpressions.toLocaleString()} impressions).`;
    } else if (avgPosition < 10 && avgCtr < 0.02 && totalImpressions >= 300) {
      priority = "high";
      priorityReason = `Low CTR (${(avgCtr * 100).toFixed(1)}%) despite Top-10 visibility—rewrite Title & Meta.`;
    } else if (missingSubtopicQueries.length >= 3 && totalImpressions >= 150) {
      priority = "medium";
      priorityReason = `${missingSubtopicQueries.length} related search queries not yet covered in headings.`;
    }

    pageOpportunities.push({
      url: pageUrl,
      pathname,
      totalClicks,
      totalImpressions,
      avgCtr: Number((avgCtr * 100).toFixed(2)),
      avgPosition: Number(avgPosition.toFixed(1)),
      priority,
      priorityReason,
      coveredQueries,
      missingSubtopicQueries,
    });
  }

  const priorityRank = { high: 0, medium: 1, healthy: 2 };
  pageOpportunities.sort((a, b) => {
    if (priorityRank[a.priority] !== priorityRank[b.priority]) {
      return priorityRank[a.priority] - priorityRank[b.priority];
    }
    return b.totalImpressions - a.totalImpressions;
  });

  homepageGapIdeas.sort((a, b) => b.impressions - a.impressions);

  return {
    pageOpportunities: pageOpportunities.slice(0, 60),
    cannibalizationAlerts: cannibalizationAlerts.slice(0, 30),
    homepageGapIdeas: homepageGapIdeas.slice(0, 25),
  };
}
