import type { SupabaseClient } from "@supabase/supabase-js";
import { fetchPublic, publicUrl } from "@/features/backlink-verifier/fetch.server";
import { createSupabaseServiceClient } from "@/lib/supabase/server";
import {
  classifyInternalPageType,
  cleanNaturalTitle,
  type InternalPageType,
} from "@/features/writer-workspace/internal-linking-engine";
import type { ResearchLinkItem } from "@/features/writer-workspace/types";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface SiteInventoryPageRecord {
  user_id: string;
  site_id: string;
  site_origin: string;
  canonical_url: string;
  path: string;
  page_type: InternalPageType;
  title: string;
  clean_title: string;
  excerpt: string;
  locale: string;
  eligibility_status: "eligible" | "redirect" | "noindex" | "excluded";
  lastmod: string | null;
  synced_at: string;
}

export interface SiteInventorySyncResult {
  origin: string;
  discoveredTotal: number;
  upsertedCount: number;
  pageTypeBreakdown: Record<string, number>;
  sitemapsRead: number;
  warnings: string[];
}

function titleFromUrlPath(rawUrl: string): string {
  try {
    const u = new URL(rawUrl);
    const segs = u.pathname.split("/").filter(Boolean);
    const last = segs[segs.length - 1];
    if (!last) return u.hostname.replace(/^www\./i, "");
    return last
      .replace(/[-_]+/g, " ")
      .replace(/\.[a-z0-9]+$/i, "")
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .trim();
  } catch {
    return rawUrl;
  }
}

function extractUrlBlocks(xml: string): Array<{ loc: string; lastmod: string | null }> {
  const out: Array<{ loc: string; lastmod: string | null }> = [];
  const blockRe = /<url\b[^>]*>([\s\S]*?)<\/url>/gi;
  let match: RegExpExecArray | null;
  while ((match = blockRe.exec(xml)) !== null) {
    const body = match[1] || "";
    const loc = body.match(/<loc>\s*([^<\s]+)\s*<\/loc>/i)?.[1]?.trim();
    if (!loc) continue;
    const rawLastmod = body.match(/<lastmod>\s*([^<\s]+)\s*<\/lastmod>/i)?.[1]?.trim() || null;
    const validLastmod =
      rawLastmod && !Number.isNaN(Date.parse(rawLastmod))
        ? new Date(rawLastmod).toISOString()
        : null;
    out.push({ loc, lastmod: validLastmod });
  }
  if (out.length === 0) {
    for (const m of xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)) {
      const loc = m[1]?.trim();
      if (loc) out.push({ loc, lastmod: null });
    }
  }
  return out;
}

/**
 * Newsroom-Scale Site Inventory Sync (100 to 10,000+ pages).
 * Recursively parses `<sitemapindex>` feeds (up to 12 child sitemaps), classifies every
 * canonical URL with zero LLM token cost, and batch-upserts into `public.studio_site_pages`
 * (GIN full-text indexed) in 250-row chunks.
 */
export async function syncSiteInventoryToSupabase(params: {
  supabase: SupabaseClient;
  userId: string;
  siteId: string;
  rawSiteUrl: string;
  locale?: string;
  maxPages?: number;
  signal?: AbortSignal;
  fetcher?: typeof fetchPublic;
}): Promise<SiteInventorySyncResult> {
  const {
    supabase,
    userId,
    siteId,
    rawSiteUrl,
    locale = "en",
    maxPages = 5000,
    signal,
    fetcher = fetchPublic,
  } = params;

  const trimmed = rawSiteUrl.trim().replace(/[.,;:'")\]}>]+$/, "");
  const originUrl = publicUrl(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
  const cleanHost = originUrl.hostname.replace(/^www\./i, "").toLowerCase();
  const sameHost = (u: URL) =>
    u.hostname.replace(/^www\./i, "").toLowerCase() === cleanHost;

  const warnings: string[] = [];
  let sitemapsRead = 0;

  const fetchXml = async (url: string): Promise<string | null> => {
    try {
      const res = await fetcher(url, { signal, text: true, timeout: 6000 });
      if (res.status >= 200 && res.status < 300 && res.html) {
        sitemapsRead++;
        return res.html;
      }
      return null;
    } catch {
      return null;
    }
  };

  const urlMap = new Map<string, { loc: string; lastmod: string | null }>();

  for (const path of ["/sitemap.xml", "/sitemap_index.xml", "/wp-sitemap.xml"]) {
    const xml = await fetchXml(new URL(path, originUrl.origin).href);
    if (!xml) continue;

    if (/<sitemapindex\b/i.test(xml)) {
      const childFeeds = Array.from(xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi))
        .map((m) => m[1]!.trim())
        .sort((a, b) => {
          const rank = (u: string) =>
            /news|post|blog|article|guide|page/i.test(u) ? 0 : /tool|product|service/i.test(u) ? 1 : 2;
          return rank(a) - rank(b);
        })
        .slice(0, 12);

      // Process child sitemaps in bounded waves of 4 to respect publisher rate limits
      for (let i = 0; i < childFeeds.length && urlMap.size < maxPages; i += 4) {
        const wave = childFeeds.slice(i, i + 4);
        const xmls = await Promise.all(wave.map((u) => fetchXml(u)));
        for (const childXml of xmls) {
          if (!childXml) continue;
          for (const entry of extractUrlBlocks(childXml)) {
            if (urlMap.size >= maxPages) break;
            urlMap.set(entry.loc, entry);
          }
        }
      }
    } else {
      for (const entry of extractUrlBlocks(xml)) {
        if (urlMap.size >= maxPages) break;
        urlMap.set(entry.loc, entry);
      }
    }
    if (urlMap.size > 0) break;
  }

  if (urlMap.size === 0) {
    warnings.push(`No public sitemap found on ${originUrl.origin}; indexed homepage entry only.`);
    urlMap.set(originUrl.origin + "/", { loc: originUrl.origin + "/", lastmod: null });
  }

  const nowIso = new Date().toISOString();
  const rows: SiteInventoryPageRecord[] = [];
  const pageTypeBreakdown: Record<string, number> = {};

  for (const { loc, lastmod } of urlMap.values()) {
    let parsed: URL;
    try {
      parsed = new URL(loc);
    } catch {
      continue;
    }
    if (!sameHost(parsed)) continue;
    parsed.hash = "";

    const pageType = classifyInternalPageType(parsed.href);
    const rawTitle = titleFromUrlPath(parsed.href);
    const cleanTitle = cleanNaturalTitle(parsed.href, rawTitle, pageType);
    const eligibility = pageType === "utility" ? "excluded" : "eligible";

    pageTypeBreakdown[pageType] = (pageTypeBreakdown[pageType] || 0) + 1;
    rows.push({
      user_id: userId,
      site_id: siteId,
      site_origin: originUrl.origin,
      canonical_url: parsed.href,
      path: parsed.pathname || "/",
      page_type: pageType,
      title: rawTitle,
      clean_title: cleanTitle,
      excerpt: `[${pageType.replace("_", " ")}] ${cleanTitle}`,
      locale,
      eligibility_status: eligibility,
      lastmod,
      synced_at: nowIso,
    });
  }

  // Batch upsert in 250-row chunks for clean Postgres throughput
  let upsertedCount = 0;
  for (let i = 0; i < rows.length; i += 250) {
    const chunk = rows.slice(i, i + 250);
    const { error } = await supabase
      .from("studio_site_pages")
      .upsert(chunk, { onConflict: "user_id,site_id,canonical_url" });
    if (error) {
      warnings.push(`Inventory batch ${Math.floor(i / 250) + 1} warning: ${error.message}`);
    } else {
      upsertedCount += chunk.length;
    }
  }

  return {
    origin: originUrl.origin,
    discoveredTotal: rows.length,
    upsertedCount,
    pageTypeBreakdown,
    sitemapsRead,
    warnings,
  };
}

/**
 * Persists an already-discovered URL list (from sitemap sync or domain cache) directly into
 * `public.studio_site_pages` (GIN full-text indexed) with ZERO extra publisher HTTP requests.
 */
export async function upsertUrlsToSiteInventory(params: {
  supabase: SupabaseClient;
  userId: string;
  siteId: string;
  siteOrigin: string;
  urls: ReadonlyArray<{ url: string; title?: string; pageType?: string; lastmod?: string | null }>;
  locale?: string;
  maxPages?: number;
}): Promise<{ upsertedCount: number; warnings: string[] }> {
  const {
    supabase,
    userId,
    siteId,
    siteOrigin,
    urls,
    locale = "en",
    maxPages = 5000,
  } = params;
  if (!UUID_RE.test(userId) || !siteId.trim() || !urls.length) {
    return { upsertedCount: 0, warnings: [] };
  }

  let originHost = "";
  let cleanOrigin = siteOrigin;
  try {
    const u = new URL(/^https?:\/\//i.test(siteOrigin) ? siteOrigin : `https://${siteOrigin}`);
    originHost = u.hostname.replace(/^www\./i, "").toLowerCase();
    cleanOrigin = u.origin;
  } catch {
    return { upsertedCount: 0, warnings: ["Invalid site origin for inventory upsert."] };
  }

  const nowIso = new Date().toISOString();
  const seen = new Set<string>();
  const rows: SiteInventoryPageRecord[] = [];
  const warnings: string[] = [];

  for (const item of urls) {
    if (rows.length >= maxPages) break;
    let parsed: URL;
    try {
      parsed = new URL(item.url);
    } catch {
      continue;
    }
    if (parsed.hostname.replace(/^www\./i, "").toLowerCase() !== originHost) continue;
    parsed.hash = "";
    const normKey = `${parsed.origin.toLowerCase()}${parsed.pathname.replace(/\/+$/, "") || "/"}`;
    if (seen.has(normKey)) continue;
    seen.add(normKey);

    const rawTitle = (item.title || "").trim() || titleFromUrlPath(parsed.href);
    const pageType = classifyInternalPageType(parsed.href, rawTitle);
    const cleanTitle = cleanNaturalTitle(parsed.href, rawTitle, pageType);
    const eligibility = pageType === "utility" ? "excluded" : "eligible";
    const pathSlug = parsed.pathname.split("/").filter(Boolean)[0];
    const dirLabel = pathSlug ? `/${pathSlug}/` : "/";

    rows.push({
      user_id: userId,
      site_id: siteId,
      site_origin: cleanOrigin,
      canonical_url: parsed.href,
      path: parsed.pathname || "/",
      page_type: pageType,
      title: rawTitle.slice(0, 280),
      clean_title: cleanTitle.slice(0, 280),
      excerpt: `[${pageType.replace("_", " ")} · ${dirLabel}] ${cleanTitle}`.slice(0, 320),
      locale,
      eligibility_status: eligibility,
      lastmod: item.lastmod ?? null,
      synced_at: nowIso,
    });
  }

  let upsertedCount = 0;
  for (let i = 0; i < rows.length; i += 250) {
    const chunk = rows.slice(i, i + 250);
    const { error } = await supabase
      .from("studio_site_pages")
      .upsert(chunk, { onConflict: "user_id,site_id,canonical_url" });
    if (error) {
      warnings.push(`Inventory batch ${Math.floor(i / 250) + 1} warning: ${error.message}`);
    } else {
      upsertedCount += chunk.length;
    }
  }

  return { upsertedCount, warnings };
}

function mapRagRowsToResearchLinks(rows: unknown[]): ResearchLinkItem[] {
  return rows
    .filter((row): row is Record<string, unknown> => Boolean(row && typeof row === "object"))
    .map((row) => ({
      url: String(row.canonical_url || ""),
      title: String(row.clean_title || ""),
      anchorText: String(row.clean_title || "").toLowerCase(),
      snippet: String(row.excerpt || ""),
      sourceKind: "internal" as const,
      relevanceScore: typeof row.rank === "number" ? Math.round(row.rank * 100) : 1,
    }))
    .filter((item) => Boolean(item.url));
}

/**
 * Sub-30ms OR-weighted diverse GIN Full-Text Search RAG retrieval for a specific article section.
 * Zero live publisher requests and zero LLM tokens spent scanning sites up to 10,000+ pages.
 */
export async function querySiteInventoryForSection(params: {
  supabase: SupabaseClient;
  siteId: string;
  queryText: string;
  limit?: number;
}): Promise<ResearchLinkItem[]> {
  const { supabase, siteId, queryText, limit = 24 } = params;
  const ragRes = await supabase.rpc("search_studio_site_pages_rag", {
    p_site_id: siteId,
    p_query: queryText.slice(0, 280),
    p_limit: limit,
  });
  if (!ragRes.error && Array.isArray(ragRes.data)) {
    return mapRagRowsToResearchLinks(ragRes.data);
  }
  const fallbackRes = await supabase.rpc("search_studio_site_pages", {
    p_site_id: siteId,
    p_query: queryText.slice(0, 240),
    p_limit: limit,
  });
  if (fallbackRes.error || !Array.isArray(fallbackRes.data)) return [];
  return mapRagRowsToResearchLinks(fallbackRes.data);
}

/**
 * Service-role RAG retrieval for background Cloudflare Durable Object writer jobs.
 * Strictly scoped by (userId, siteId) and bounded by a fast 2.5s timeout so it never stalls drafting.
 */
export async function querySiteInventoryRagForService(params: {
  userId: string;
  siteId: string;
  queryText: string;
  limit?: number;
  timeoutMs?: number;
}): Promise<ResearchLinkItem[]> {
  const { userId, siteId, queryText, limit = 24, timeoutMs = 2500 } = params;
  if (!UUID_RE.test(userId) || !siteId.trim() || !queryText.trim()) return [];
  const supabase = createSupabaseServiceClient();
  if (!supabase) return [];

  try {
    const rpcPromise = supabase.rpc("search_studio_site_pages_rag_service", {
      p_user_id: userId,
      p_site_id: siteId,
      p_query: queryText.slice(0, 280),
      p_limit: limit,
    });
    const result = await Promise.race([
      rpcPromise,
      new Promise<{ data: null; error: { message: string } }>((resolve) =>
        setTimeout(() => resolve({ data: null, error: { message: "rag_timeout" } }), timeoutMs),
      ),
    ]);
    if (result.error || !Array.isArray(result.data)) return [];
    return mapRagRowsToResearchLinks(result.data);
  } catch {
    return [];
  }
}

/**
 * Fast indexed count + money-page check for a user's site in `public.studio_site_pages`.
 */
export async function getSiteInventoryStatsForService(params: {
  userId: string;
  siteId: string;
}): Promise<{ eligibleCount: number; moneyPages: Array<{ url: string; title: string }> }> {
  const { userId, siteId } = params;
  if (!UUID_RE.test(userId) || !siteId.trim()) {
    return { eligibleCount: 0, moneyPages: [] };
  }
  const supabase = createSupabaseServiceClient();
  if (!supabase) return { eligibleCount: 0, moneyPages: [] };

  try {
    const [{ count }, { data: moneyRows }] = await Promise.all([
      supabase
        .from("studio_site_pages")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("site_id", siteId)
        .eq("eligibility_status", "eligible"),
      supabase
        .from("studio_site_pages")
        .select("canonical_url, clean_title")
        .eq("user_id", userId)
        .eq("site_id", siteId)
        .eq("eligibility_status", "eligible")
        .eq("page_type", "service_product")
        .limit(12),
    ]);
    return {
      eligibleCount: count ?? 0,
      moneyPages: Array.isArray(moneyRows)
        ? moneyRows
            .map((r: any) => ({
              url: String(r.canonical_url || ""),
              title: String(r.clean_title || ""),
            }))
            .filter((r) => Boolean(r.url))
        : [],
    };
  } catch {
    return { eligibleCount: 0, moneyPages: [] };
  }
}

/**
 * Service-role batch upsert into `public.studio_site_pages` (used for automatic lazy backfill
 * from Durable Object writer runs with zero extra publisher HTTP requests).
 */
export async function backfillSiteInventoryForService(params: {
  userId: string;
  siteId: string;
  siteOrigin: string;
  urls: ReadonlyArray<{ url: string; title?: string; pageType?: string; lastmod?: string | null }>;
}): Promise<number> {
  if (!UUID_RE.test(params.userId) || !params.siteId.trim() || !params.urls.length) return 0;
  const supabase = createSupabaseServiceClient();
  if (!supabase) return 0;
  try {
    const res = await upsertUrlsToSiteInventory({
      supabase,
      userId: params.userId,
      siteId: params.siteId,
      siteOrigin: params.siteOrigin,
      urls: params.urls,
    });
    return res.upsertedCount;
  } catch {
    return 0;
  }
}
