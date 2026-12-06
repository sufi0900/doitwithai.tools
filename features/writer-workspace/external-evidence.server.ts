/**
 * Budgeted, SSRF-Safe External Destination Verifier, 24h KV Cache & Competitor Gate
 * File: features/writer-workspace/external-evidence.server.ts
 *
 * Module 2 (Phase 2) of the AI Content Writer Optimization Series.
 * Enforces strict Cloudflare Worker & anti-abuse budgets:
 *  - Max 4 live uncached HTTP verifications per article
 *  - 3.5s hard timeout per URL, 64 KB max body cap, max 3 redirects
 *  - Strict SSRF private-IP / loopback blocking via `publicUrl()`
 *  - Shared 24h `STUDIO_CACHE_KV` + L1 isolate cache for public URL health (zero PII)
 *  - Relevance, Freshness, and Unique-Value Gates for declared onboarding competitors
 */

import { fetchPublic, publicUrl } from "@/features/backlink-verifier/fetch.server";
import type { StudioKvBinding } from "@/lib/studio/cloudflare-bindings.server";
import {
  computeLexicalRelevance,
  detectContentYear,
  domainsMatch,
  normalizeDomain,
  type ExternalEvidenceRecord,
} from "./external-linking-engine";

export interface VerifiedDestinationMeta {
  requestedUrl: string;
  finalUrl: string;
  finalDomain: string;
  redirected: boolean;
  httpStatus: number;
  ok: boolean;
  title: string;
  canonicalUrl: string | null;
  effectiveDate: string | null;
  hasStaleNotice: boolean;
  staleReason: string | null;
  headings: string[];
  checkedAt: string;
  fromCache: boolean;
}

export interface CompetitorGapInsight {
  domain: string;
  url: string;
  status:
    | "accepted"
    | "ignored_irrelevant"
    | "ignored_stale"
    | "ignored_redundant"
    | "unreachable";
  relevanceScore: number;
  uniqueSubtopics: string[];
  reason: string;
}

const URL_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const URL_CACHE_TTL_SEC = 24 * 60 * 60;
const MAX_URL_BODY_BYTES = 65_536; // 64 KB cap — headers + title/meta/headings only
const PER_URL_TIMEOUT_MS = 3_500;

const l1UrlCache = new Map<string, { value: VerifiedDestinationMeta; expiresAt: number }>();

function cacheKeyForUrl(url: string): string {
  const norm = url.trim().replace(/#.*$/, "").toLowerCase();
  let hash = 2166136261;
  for (let i = 0; i < norm.length; i++) {
    hash ^= norm.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `writer:v4:exturl:${(hash >>> 0).toString(36)}`;
}

async function getCachedUrlVerification(
  url: string,
  kv?: StudioKvBinding | null,
): Promise<VerifiedDestinationMeta | null> {
  const key = cacheKeyForUrl(url);
  const now = Date.now();
  const mem = l1UrlCache.get(key);
  if (mem && mem.expiresAt > now) {
    return { ...mem.value, fromCache: true };
  }
  if (kv) {
    try {
      const raw = await kv.get(key, "json");
      if (raw && typeof raw === "object" && "finalUrl" in raw) {
        const parsed = raw as VerifiedDestinationMeta;
        l1UrlCache.set(key, { value: parsed, expiresAt: now + 30 * 60 * 1000 });
        return { ...parsed, fromCache: true };
      }
    } catch {
      // Non-fatal KV read miss
    }
  }
  return null;
}

async function setCachedUrlVerification(
  url: string,
  value: VerifiedDestinationMeta,
  kv?: StudioKvBinding | null,
): Promise<void> {
  const key = cacheKeyForUrl(url);
  if (l1UrlCache.size > 400) {
    const firstKey = l1UrlCache.keys().next().value;
    if (firstKey) l1UrlCache.delete(firstKey);
  }
  l1UrlCache.set(key, { value, expiresAt: Date.now() + URL_CACHE_TTL_MS });
  if (kv) {
    try {
      await kv.put(key, JSON.stringify(value), { expirationTtl: URL_CACHE_TTL_SEC });
    } catch {
      // Non-fatal KV write error
    }
  }
}

function extractHtmlSignals(html: string): {
  title: string;
  canonicalUrl: string | null;
  effectiveDate: string | null;
  hasStaleNotice: boolean;
  staleReason: string | null;
  headings: string[];
} {
  const slice = html.slice(0, MAX_URL_BODY_BYTES);
  const titleMatch = slice.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = (titleMatch?.[1] || "")
    .replace(/\s+/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .trim()
    .slice(0, 200);

  const canonicalMatch =
    slice.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i) ||
    slice.match(/<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["']/i);
  const canonicalUrl = canonicalMatch?.[1]?.trim() || null;

  const dateMatch =
    slice.match(
      /<meta[^>]+(?:property|name)=["'](?:article:modified_time|article:published_time|og:updated_time|last-modified|date|pubdate)["'][^>]+content=["']([^"']+)["']/i,
    ) ||
    slice.match(/"(?:dateModified|datePublished)"\s*:\s*"([^"]+)"/i);
  const effectiveDate = dateMatch?.[1]?.trim().slice(0, 40) || null;

  const staleMatch = slice.match(
    /\b(this page (?:is|has been) (?:deprecated|archived|superseded|retired)|no longer (?:supported|maintained)|out of date|replaced by a newer version)\b/i,
  );
  const hasStaleNotice = Boolean(staleMatch);
  const staleReason = staleMatch ? staleMatch[0].slice(0, 120) : null;

  const headings: string[] = [];
  for (const m of slice.matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi)) {
    const clean = (m[1] || "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (clean.length >= 4 && clean.length <= 140 && !headings.includes(clean)) {
      headings.push(clean);
      if (headings.length >= 12) break;
    }
  }

  return {
    title,
    canonicalUrl,
    effectiveDate,
    hasStaleNotice,
    staleReason,
    headings,
  };
}

/**
 * Verifies a single public external destination with SSRF protection, 3.5s timeout,
 * 64 KB body cap, redirect resolution, and 24h KV caching.
 */
export async function verifyExternalDestination(params: {
  url: string;
  kv?: StudioKvBinding | null;
  signal?: AbortSignal;
  fetcher?: typeof fetchPublic;
  skipCache?: boolean;
}): Promise<VerifiedDestinationMeta> {
  const checkedAt = new Date().toISOString();
  let safeParsed: URL;
  try {
    safeParsed = publicUrl(params.url);
  } catch {
    return {
      requestedUrl: params.url,
      finalUrl: params.url,
      finalDomain: normalizeDomain(params.url),
      redirected: false,
      httpStatus: 0,
      ok: false,
      title: "",
      canonicalUrl: null,
      effectiveDate: null,
      hasStaleNotice: false,
      staleReason: "Blocked by SSRF / public URL safety check.",
      headings: [],
      checkedAt,
      fromCache: false,
    };
  }

  if (!params.skipCache) {
    const cached = await getCachedUrlVerification(safeParsed.href, params.kv);
    if (cached) return cached;
  }

  const fetcher = params.fetcher || fetchPublic;
  try {
    const res = await fetcher(safeParsed.href, {
      signal: params.signal,
      timeout: PER_URL_TIMEOUT_MS,
      maxDecodedBytes: MAX_URL_BODY_BYTES,
      text: true,
    });
    const finalUrl = res.url || safeParsed.href;
    const finalDomain = normalizeDomain(finalUrl);
    const redirected =
      finalUrl.replace(/\/+$/, "").toLowerCase() !==
      safeParsed.href.replace(/\/+$/, "").toLowerCase();
    const ok = res.status >= 200 && res.status < 300;
    const signals = ok && res.html ? extractHtmlSignals(res.html) : null;

    const meta: VerifiedDestinationMeta = {
      requestedUrl: safeParsed.href,
      finalUrl,
      finalDomain,
      redirected,
      httpStatus: res.status,
      ok,
      title: signals?.title || "",
      canonicalUrl: signals?.canonicalUrl || null,
      effectiveDate: signals?.effectiveDate || null,
      hasStaleNotice: signals?.hasStaleNotice || false,
      staleReason: signals?.staleReason || null,
      headings: signals?.headings || [],
      checkedAt,
      fromCache: false,
    };

    await setCachedUrlVerification(safeParsed.href, meta, params.kv);
    return meta;
  } catch {
    return {
      requestedUrl: safeParsed.href,
      finalUrl: safeParsed.href,
      finalDomain: normalizeDomain(safeParsed.href),
      redirected: false,
      httpStatus: 0,
      ok: false,
      title: "",
      canonicalUrl: null,
      effectiveDate: null,
      hasStaleNotice: false,
      staleReason: "Destination timed out or could not be reached within 3.5s budget.",
      headings: [],
      checkedAt,
      fromCache: false,
    };
  }
}

/**
 * Verifies a batch of approved external evidence records within a strict live HTTP budget
 * (max 4 uncached URLs per article). Also catches redirect traps pointing to declared competitors.
 */
export async function verifyExternalEvidenceBatch(params: {
  records: ExternalEvidenceRecord[];
  declaredCompetitorDomains?: string[];
  kv?: StudioKvBinding | null;
  signal?: AbortSignal;
  maxLiveChecks?: number;
  fetcher?: typeof fetchPublic;
}): Promise<{
  verified: ExternalEvidenceRecord[];
  rejected: Array<{ record: ExternalEvidenceRecord; reason: string }>;
  liveChecksUsed: number;
}> {
  const maxLiveChecks = Math.max(1, Math.min(params.maxLiveChecks ?? 4, 6));
  let liveChecksUsed = 0;
  const verified: ExternalEvidenceRecord[] = [];
  const rejected: Array<{ record: ExternalEvidenceRecord; reason: string }> = [];

  for (const record of params.records) {
    if (params.signal?.aborted) break;

    const cached = await getCachedUrlVerification(record.url, params.kv);
    let meta: VerifiedDestinationMeta | null = cached;

    if (!meta && liveChecksUsed < maxLiveChecks) {
      liveChecksUsed++;
      meta = await verifyExternalDestination({
        url: record.url,
        kv: params.kv,
        signal: params.signal,
        fetcher: params.fetcher,
        skipCache: true,
      });
    }

    if (!meta) {
      // Beyond live HTTP budget — keep only official_authority unverified; defer others
      if (record.sourceRole === "official_authority") {
        verified.push(record);
      } else {
        rejected.push({
          record,
          reason: "Deferred: per-article live HTTP verification budget reached.",
        });
      }
      continue;
    }

    if (!meta.ok) {
      rejected.push({
        record,
        reason: `Destination returned HTTP ${meta.httpStatus || "timeout"} (${meta.staleReason || "unavailable"}).`,
      });
      continue;
    }

    // Re-check final redirected domain against declared competitors
    const redirectedToCompetitor =
      meta.redirected &&
      (params.declaredCompetitorDomains || []).some((comp) =>
        domainsMatch(meta.finalDomain, comp),
      );
    if (redirectedToCompetitor) {
      rejected.push({
        record,
        reason: `Redirect destination (${meta.finalDomain}) matched a declared workspace competitor.`,
      });
      continue;
    }

    if (meta.hasStaleNotice) {
      rejected.push({
        record,
        reason: `Destination carries an explicit deprecation/out-of-date notice: "${meta.staleReason}".`,
      });
      continue;
    }

    verified.push({
      ...record,
      url: meta.finalUrl,
      domain: meta.finalDomain,
      title: record.title || meta.title || meta.finalDomain,
      checkedAt: meta.checkedAt,
    });
  }

  return { verified, rejected, liveChecksUsed };
}

/**
 * Evaluates declared onboarding competitor URLs (or on-demand right-panel competitor URLs)
 * through 3 strict gates: Relevance Gate, Freshness Gate, and Unique-Value Gate.
 * Strictly capped at 2 live fetches per article to protect Worker & API budgets.
 */
export async function evaluateDeclaredCompetitors(params: {
  competitorUrls: string[];
  topicQuery: string;
  existingOutlineHeadings: string[];
  kv?: StudioKvBinding | null;
  signal?: AbortSignal;
  maxLiveChecks?: number;
  currentYear?: number;
  fetcher?: typeof fetchPublic;
}): Promise<CompetitorGapInsight[]> {
  const maxChecks = Math.max(1, Math.min(params.maxLiveChecks ?? 2, 4));
  const currentYear = params.currentYear ?? new Date().getUTCFullYear();
  const existingText = params.existingOutlineHeadings.join(" ").toLowerCase();
  const results: CompetitorGapInsight[] = [];

  for (const raw of params.competitorUrls.slice(0, maxChecks)) {
    const trimmed = String(raw || "").trim();
    if (!trimmed) continue;
    const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const domain = normalizeDomain(withProto);

    const meta = await verifyExternalDestination({
      url: withProto,
      kv: params.kv,
      signal: params.signal,
      fetcher: params.fetcher,
    });

    if (!meta.ok) {
      results.push({
        domain,
        url: withProto,
        status: "unreachable",
        relevanceScore: 0,
        uniqueSubtopics: [],
        reason: `Could not fetch competitor page (HTTP ${meta.httpStatus || "timeout"}).`,
      });
      continue;
    }

    // 1. Freshness Gate
    const detectedYear = detectContentYear(
      meta.finalUrl,
      meta.title,
      meta.effectiveDate || "",
    );
    if (meta.hasStaleNotice || (detectedYear !== null && detectedYear <= currentYear - 4)) {
      results.push({
        domain: meta.finalDomain,
        url: meta.finalUrl,
        status: "ignored_stale",
        relevanceScore: 0,
        uniqueSubtopics: [],
        reason: meta.hasStaleNotice
          ? `Competitor page flagged as deprecated/out-of-date (${meta.staleReason}).`
          : `Competitor content appears outdated (${detectedYear}); excluded from modern outline.`,
      });
      continue;
    }

    // 2. Relevance Gate
    const relevanceScore = computeLexicalRelevance(
      params.topicQuery,
      `${meta.title} ${meta.headings.join(" ")} ${meta.finalUrl}`,
    );
    if (relevanceScore < 0.15) {
      results.push({
        domain: meta.finalDomain,
        url: meta.finalUrl,
        status: "ignored_irrelevant",
        relevanceScore,
        uniqueSubtopics: [],
        reason: `Low topical overlap (${Math.round(relevanceScore * 100)}%) with article topic; ignored to prevent outline drift.`,
      });
      continue;
    }

    // 3. Unique-Value Gate (extract only net-new subtopics not covered by existing headings)
    const uniqueSubtopics = meta.headings
      .filter((h) => {
        const overlap = computeLexicalRelevance(h, existingText);
        return overlap < 0.55;
      })
      .slice(0, 5);

    if (uniqueSubtopics.length === 0) {
      results.push({
        domain: meta.finalDomain,
        url: meta.finalUrl,
        status: "ignored_redundant",
        relevanceScore,
        uniqueSubtopics: [],
        reason: "Competitor covers no unique subtopics beyond our existing outline.",
      });
      continue;
    }

    results.push({
      domain: meta.finalDomain,
      url: meta.finalUrl,
      status: "accepted",
      relevanceScore,
      uniqueSubtopics,
      reason: `Identified ${uniqueSubtopics.length} net-new, up-to-date angle(s) for differentiation.`,
    });
  }

  return results;
}
