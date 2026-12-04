"use client";

import { normalizeApexHost } from "@/lib/studio/domain-lock";
import { partitionVisibleAndLocked, type StudioTierKey } from "@/lib/studio/entitlements";

/**
 * Shared Studio SEO Audit History & Auto-Restore Store (V3.1).
 * Powers instant (<50ms, $0 API cost) Auto-Restore of the most recently audited URL
 * and clickable Audit History Cards across all 3 Studio SEO Pillars:
 *   1. On-Page AI SEO (/studio/on-page)
 *   2. Technical SEO & AI Crawlability (/studio/technical)
 *   3. Off-Page SEO & Digital PR (/studio/off-page)
 */

export type StudioSeoPillar = "on-page" | "technical" | "off-page";

/**
 * Shared control contract between `StudioOnPageV3Workspace` and `AnalyzerClient`.
 * Allows Studio to hide the duplicate public URL/Paste-HTML card, trigger live audits
 * from the single Studio command bar, and restore full saved audit payloads in <50ms.
 */
export interface StudioAnalyzerControlProps {
  /** Hides AnalyzerClient's own Page URL / Paste HTML / Try example input card inside Studio */
  hideInputCard: boolean;
  /** Connected-domain URL selected from the single Studio Sitemap dropdown */
  controlledUrl: string;
  /** Optional target keyword from the single Studio command bar */
  controlledKeyword: string;
  /** Incrementing counter that triggers AnalyzerClient to execute a fresh live audit */
  triggerRunId: number;
  /** Cached AnalyzerClient `page` payload restored instantaneously from History (<50ms, $0 cost) */
  restoredPage: unknown | null;
  /** Callback invoked when AnalyzerClient finishes a live audit so Studio persists the full report */
  onPageAudited?: (result: {
    pageUrl: string;
    pageTitle: string;
    overallScore: number;
    criticalCount: number;
    reviewCount: number;
    passedCount: number;
    rawPage: unknown;
  }) => void;
  /** Callback reporting AnalyzerClient's live loading state to the unified Studio header */
  onLoadingChange?: (loading: boolean) => void;
}

export interface StudioAuditHistoryEntry<TPayload = Record<string, unknown>> {
  id: string;
  pillar: StudioSeoPillar;
  siteHost: string;
  pageUrl: string;
  pageTitle?: string;
  targetKeyword: string;
  overallScore: number;
  scoreDelta: number | null;
  criticalCount?: number;
  reviewCount?: number;
  passedCount?: number;
  pageType?: string;
  summaryLabel?: string;
  auditedAtIso: string;
  payload: TPayload;
}

const STORAGE_PREFIX = "doitwithai_studio_seo_history_v3";
const LAST_URL_PREFIX = "doitwithai_studio_seo_last_url_v3";
const MAX_LOCAL_ENTRIES = 40;
export const FREE_VISIBLE_HISTORY_CARDS = 5;

function historyStorageKey(pillar: StudioSeoPillar, connectedSiteUrl: string): string {
  const host = normalizeApexHost(connectedSiteUrl) || "default";
  return `${STORAGE_PREFIX}:${pillar}:${host}`;
}

function lastUrlStorageKey(pillar: StudioSeoPillar, connectedSiteUrl: string): string {
  const host = normalizeApexHost(connectedSiteUrl) || "default";
  return `${LAST_URL_PREFIX}:${pillar}:${host}`;
}

export function normalizeHistoryUrl(rawUrl: string): string {
  return (rawUrl || "").trim().replace(/\/+$/, "").toLowerCase();
}

export function formatShortUrlPath(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    const path = parsed.pathname === "/" ? "/" : parsed.pathname.replace(/\/+$/, "");
    return parsed.search ? `${path}${parsed.search}` : path;
  } catch {
    return rawUrl || "/";
  }
}

export function formatRelativeAuditTime(isoDate: string): string {
  const ms = Date.parse(isoDate);
  if (!Number.isFinite(ms)) return "Just now";
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 45) return "Just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  const days = Math.floor(diffSec / 86400);
  return `${days}d ago`;
}

export function readLocalAuditHistory<TPayload = Record<string, unknown>>(
  pillar: StudioSeoPillar,
  connectedSiteUrl: string,
): StudioAuditHistoryEntry<TPayload>[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(
      historyStorageKey(pillar, connectedSiteUrl),
    );
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is StudioAuditHistoryEntry<TPayload> =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof item.pageUrl === "string" &&
        typeof item.auditedAtIso === "string",
    );
  } catch {
    return [];
  }
}

export function readLastAuditedUrl(
  pillar: StudioSeoPillar,
  connectedSiteUrl: string,
): string {
  if (typeof window === "undefined") return "";
  try {
    return (
      window.localStorage.getItem(lastUrlStorageKey(pillar, connectedSiteUrl)) ||
      ""
    );
  } catch {
    return "";
  }
}

export function saveLocalAuditSnapshot<TPayload = Record<string, unknown>>(params: {
  pillar: StudioSeoPillar;
  connectedSiteUrl: string;
  pageUrl: string;
  pageTitle?: string;
  targetKeyword?: string;
  overallScore: number;
  criticalCount?: number;
  reviewCount?: number;
  passedCount?: number;
  pageType?: string;
  summaryLabel?: string;
  payload: TPayload;
}): {
  entry: StudioAuditHistoryEntry<TPayload>;
  history: StudioAuditHistoryEntry<TPayload>[];
} {
  const siteHost = normalizeApexHost(params.connectedSiteUrl) || "default";
  const existing = readLocalAuditHistory<TPayload>(
    params.pillar,
    params.connectedSiteUrl,
  );
  const normUrl = normalizeHistoryUrl(params.pageUrl);
  const previousForUrl = existing.find(
    (item) => normalizeHistoryUrl(item.pageUrl) === normUrl,
  );

  const scoreDelta =
    previousForUrl && typeof previousForUrl.overallScore === "number"
      ? Math.round(params.overallScore) - previousForUrl.overallScore
      : null;

  const entry: StudioAuditHistoryEntry<TPayload> = {
    id: `${params.pillar}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    pillar: params.pillar,
    siteHost,
    pageUrl: params.pageUrl,
    pageTitle: params.pageTitle?.trim() || previousForUrl?.pageTitle,
    targetKeyword: (params.targetKeyword || "").trim(),
    overallScore: Math.max(0, Math.min(100, Math.round(params.overallScore))),
    scoreDelta,
    criticalCount: params.criticalCount ?? previousForUrl?.criticalCount,
    reviewCount: params.reviewCount ?? previousForUrl?.reviewCount,
    passedCount: params.passedCount ?? previousForUrl?.passedCount,
    pageType: params.pageType ?? previousForUrl?.pageType,
    summaryLabel: params.summaryLabel ?? previousForUrl?.summaryLabel,
    auditedAtIso: new Date().toISOString(),
    payload: params.payload,
  };

  const deduped = [
    entry,
    ...existing.filter((item) => normalizeHistoryUrl(item.pageUrl) !== normUrl),
  ].slice(0, MAX_LOCAL_ENTRIES);

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(
        historyStorageKey(params.pillar, params.connectedSiteUrl),
        JSON.stringify(deduped),
      );
      window.localStorage.setItem(
        lastUrlStorageKey(params.pillar, params.connectedSiteUrl),
        params.pageUrl,
      );
    } catch {
      try {
        window.localStorage.setItem(
          historyStorageKey(params.pillar, params.connectedSiteUrl),
          JSON.stringify(deduped.slice(0, 8)),
        );
      } catch {
        // Ignore storage quota errors
      }
    }
  }

  return { entry, history: deduped };
}

export function deleteLocalAuditSnapshot<TPayload = Record<string, unknown>>(
  pillar: StudioSeoPillar,
  connectedSiteUrl: string,
  pageUrl: string,
): StudioAuditHistoryEntry<TPayload>[] {
  const norm = normalizeHistoryUrl(pageUrl);
  const existing = readLocalAuditHistory<TPayload>(pillar, connectedSiteUrl);
  const remaining = existing.filter(
    (item) => normalizeHistoryUrl(item.pageUrl) !== norm,
  );
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(
        historyStorageKey(pillar, connectedSiteUrl),
        JSON.stringify(remaining),
      );
      const last = readLastAuditedUrl(pillar, connectedSiteUrl);
      if (normalizeHistoryUrl(last) === norm) {
        if (remaining[0]?.pageUrl) {
          window.localStorage.setItem(
            lastUrlStorageKey(pillar, connectedSiteUrl),
            remaining[0].pageUrl,
          );
        } else {
          window.localStorage.removeItem(
            lastUrlStorageKey(pillar, connectedSiteUrl),
          );
        }
      }
    } catch {
      // ignore storage errors
    }
  }
  return remaining;
}

export function partitionVisibleHistory<TPayload>(
  entries: StudioAuditHistoryEntry<TPayload>[],
  tier: StudioTierKey,
  billingEnforced = false,
): {
  visible: StudioAuditHistoryEntry<TPayload>[];
  lockedCount: number;
} {
  if (!billingEnforced || tier !== "free") {
    return { visible: entries, lockedCount: 0 };
  }
  return partitionVisibleAndLocked(entries, FREE_VISIBLE_HISTORY_CARDS);
}

async function resolveAccessToken(): Promise<string | null> {
  try {
    const { browserAccounts } = await import("@/features/tools-workspace/supabase");
    const supabase = await browserAccounts();
    if (!supabase) return null;
    const { data } = await supabase.auth.getSession();
    return data?.session?.access_token ?? null;
  } catch {
    return null;
  }
}

export async function syncOnPageAuditToCloud(params: {
  siteId?: string;
  pageUrl: string;
  targetKeyword?: string;
  contentHash?: string;
  overallScore: number;
  coveragePct?: number;
  deterministicReport: Record<string, unknown>;
  aiPatch?: Record<string, unknown> | null;
}): Promise<boolean> {
  try {
    const token = await resolveAccessToken();
    if (!token) return false;
    const res = await fetch("/api/studio/cloud/audits", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        siteId: params.siteId || undefined,
        pageUrl: params.pageUrl,
        targetKeyword: params.targetKeyword || "",
        contentHash: params.contentHash || "",
        overallScore: Math.max(0, Math.min(100, Math.round(params.overallScore))),
        coveragePct: Math.max(0, Math.min(100, Math.round(params.coveragePct ?? 100))),
        deterministicReport: params.deterministicReport,
        aiPatch: params.aiPatch ?? null,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function hydrateOnPageHistoryFromCloud<TPayload = Record<string, unknown>>(params: {
  connectedSiteUrl: string;
  siteId?: string;
}): Promise<StudioAuditHistoryEntry<TPayload>[]> {
  const local = readLocalAuditHistory<TPayload>("on-page", params.connectedSiteUrl);
  try {
    const token = await resolveAccessToken();
    if (!token) return local;

    const qs = new URLSearchParams({ page: "1", pageSize: "25" });
    if (params.siteId) qs.set("siteId", params.siteId);

    const res = await fetch(`/api/studio/cloud/audits?${qs.toString()}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return local;
    const json = (await res.json()) as {
      ok?: boolean;
      items?: Array<{
        id: string;
        page_url: string;
        target_keyword?: string;
        overall_score?: number;
        deterministic_report?: Record<string, unknown>;
        ai_patch?: Record<string, unknown> | null;
        audited_at?: string;
      }>;
    };
    if (!json?.ok || !Array.isArray(json.items)) return local;

    const host = normalizeApexHost(params.connectedSiteUrl);
    const mergedByUrl = new Map<string, StudioAuditHistoryEntry<TPayload>>();
    for (const item of local) {
      mergedByUrl.set(normalizeHistoryUrl(item.pageUrl), item);
    }

    for (const row of json.items) {
      const rowHost = normalizeApexHost(row.page_url);
      if (host && rowHost && rowHost !== host && !rowHost.endsWith(`.${host}`)) {
        continue;
      }
      const norm = normalizeHistoryUrl(row.page_url);
      if (mergedByUrl.has(norm)) continue;
      mergedByUrl.set(norm, {
        id: row.id,
        pillar: "on-page",
        siteHost: host || rowHost,
        pageUrl: row.page_url,
        targetKeyword: row.target_keyword || "",
        overallScore: typeof row.overall_score === "number" ? row.overall_score : 0,
        scoreDelta: null,
        auditedAtIso: row.audited_at || new Date().toISOString(),
        payload: {
          report: row.deterministic_report ?? null,
          aiPatch: row.ai_patch ?? null,
          analyzerPage: null,
        } as unknown as TPayload,
      });
    }

    const sorted = Array.from(mergedByUrl.values())
      .sort((a, b) => Date.parse(b.auditedAtIso) - Date.parse(a.auditedAtIso))
      .slice(0, MAX_LOCAL_ENTRIES);

    if (typeof window !== "undefined" && sorted.length > 0) {
      try {
        window.localStorage.setItem(
          historyStorageKey("on-page", params.connectedSiteUrl),
          JSON.stringify(sorted),
        );
      } catch {
        // ignore quota issues
      }
    }
    return sorted;
  } catch {
    return local;
  }
}
