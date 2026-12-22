"use client";

import { accountLocalStorage } from "@/lib/auth/session-isolation";
import { studioSiteKey, studioArticleOwner } from "./site-scope";
import { loadStudioState } from "./store";
import type React from "react";
import { normalizeApexHost } from "@/lib/studio/domain-lock";
import { partitionVisibleAndLocked, type StudioTierKey } from "@/lib/studio/entitlements";

/**
 * Shared Studio SEO Audit History & Auto-Restore Store (V3.3).
 * Powers Ahrefs-style Master-Detail Audit History Lists, instant (<50ms, $0 API cost)
 * restoration, and native sidebar injection inside AnalyzerClient.
 */

export type StudioSeoPillar = "on-page" | "technical" | "off-page";

export interface StudioAnalyzerControlProps {
  hideInputCard: boolean;
  controlledUrl: string;
  controlledKeyword: string;
  triggerRunId: number;
  restoredPage: unknown | null;
  /** Native left-sidebar slot injected directly into AnalyzerClient's own section nav */
  studioSidebarItem?: {
    id: string;
    label: string;
    badge?: string;
    content: React.ReactNode;
  };
  /** Optional default section to open (e.g. "overview" or "studio-sitemap-rewrites") */
  initialSection?: string;
  onPageAudited?: (result: {
    pageUrl: string;
    pageTitle: string;
    overallScore: number;
    criticalCount: number;
    reviewCount: number;
    passedCount: number;
    rawPage: unknown;
  }) => void;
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
  wordCount?: number;
  internalLinksCount?: number;
  missingLinksCount?: number;
  schemaCount?: number;
  pageType?: string;
  summaryLabel?: string;
  /** Plan tier under which this audit was originally executed (used for Upgrade/Re-Analyze banners) */
  auditedPlanTier?: string;
  auditedAtIso: string;
  payload: TPayload;
}

const STORAGE_PREFIX = "doitwithai_studio_seo_history_v3";
const MAX_LOCAL_ENTRIES = 40;
export const FREE_VISIBLE_HISTORY_CARDS = 5;

function historyStorageKey(pillar: StudioSeoPillar, siteId?: string): string {
  return studioSiteKey(siteId, `${pillar}:history`);
}

function lastUrlStorageKey(pillar: StudioSeoPillar, siteId?: string): string {
  return studioSiteKey(siteId, `${pillar}:lastUrl`);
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
  siteId?: string,
): StudioAuditHistoryEntry<TPayload>[] {
  if (typeof window === "undefined") return [];
  try {
    const key = historyStorageKey(pillar, siteId);
    const saved = accountLocalStorage.getItem(key);
    const host = normalizeApexHost(connectedSiteUrl);
    const legacy = !saved && siteId && host;
    const raw = saved || (legacy && accountLocalStorage.getItem(`${STORAGE_PREFIX}:${pillar}:${host}`));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const sites = legacy ? loadStudioState().sites : [];
    const history = parsed.filter(
      (item): item is StudioAuditHistoryEntry<TPayload> =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof item.pageUrl === "string" &&
        typeof item.auditedAtIso === "string" &&
        (!legacy || studioArticleOwner({ siteUrl: item.pageUrl }, sites) === siteId),
    );
    if (legacy) {
      try { accountLocalStorage.setItem(key, JSON.stringify(history)); } catch {}
    }
    return history;
  } catch {
    return [];
  }
}

export function readLastAuditedUrl(
  pillar: StudioSeoPillar,
  connectedSiteUrl: string,
  siteId?: string,
): string {
  if (typeof window === "undefined") return "";
  try {
    return (
      accountLocalStorage.getItem(lastUrlStorageKey(pillar, siteId)) ||
      readLocalAuditHistory(pillar, connectedSiteUrl, siteId)[0]?.pageUrl ||
      ""
    );
  } catch {
    return "";
  }
}

export function saveLocalAuditSnapshot<TPayload = Record<string, unknown>>(params: {
  pillar: StudioSeoPillar;
  connectedSiteUrl: string;
  siteId?: string;
  pageUrl: string;
  pageTitle?: string;
  targetKeyword?: string;
  overallScore: number;
  criticalCount?: number;
  reviewCount?: number;
  passedCount?: number;
  wordCount?: number;
  internalLinksCount?: number;
  missingLinksCount?: number;
  schemaCount?: number;
  pageType?: string;
  summaryLabel?: string;
  auditedPlanTier?: string;
  payload: TPayload;
}): {
  entry: StudioAuditHistoryEntry<TPayload>;
  history: StudioAuditHistoryEntry<TPayload>[];
} {
  const siteHost = normalizeApexHost(params.connectedSiteUrl) || "default";
  const existing = readLocalAuditHistory<TPayload>(
    params.pillar,
    params.connectedSiteUrl,
    params.siteId,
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
    wordCount: params.wordCount ?? previousForUrl?.wordCount,
    internalLinksCount:
      params.internalLinksCount ?? previousForUrl?.internalLinksCount,
    missingLinksCount:
      params.missingLinksCount ?? previousForUrl?.missingLinksCount,
    schemaCount: params.schemaCount ?? previousForUrl?.schemaCount,
    pageType: params.pageType ?? previousForUrl?.pageType,
    summaryLabel: params.summaryLabel ?? previousForUrl?.summaryLabel,
    auditedPlanTier: params.auditedPlanTier ?? previousForUrl?.auditedPlanTier,
    auditedAtIso: new Date().toISOString(),
    payload: params.payload,
  };

  const deduped = [
    entry,
    ...existing.filter((item) => normalizeHistoryUrl(item.pageUrl) !== normUrl),
  ].slice(0, MAX_LOCAL_ENTRIES);

  if (typeof window !== "undefined") {
    try {
      accountLocalStorage.setItem(
        historyStorageKey(params.pillar, params.siteId),
        JSON.stringify(deduped),
      );
      accountLocalStorage.setItem(
        lastUrlStorageKey(params.pillar, params.siteId),
        params.pageUrl,
      );
    } catch {
      try {
        accountLocalStorage.setItem(
          historyStorageKey(params.pillar, params.siteId),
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
  siteId?: string,
): StudioAuditHistoryEntry<TPayload>[] {
  const norm = normalizeHistoryUrl(pageUrl);
  const existing = readLocalAuditHistory<TPayload>(pillar, connectedSiteUrl, siteId);
  const remaining = existing.filter(
    (item) => normalizeHistoryUrl(item.pageUrl) !== norm,
  );
  if (typeof window !== "undefined") {
    try {
      accountLocalStorage.setItem(
        historyStorageKey(pillar, siteId),
        JSON.stringify(remaining),
      );
      const last = readLastAuditedUrl(pillar, connectedSiteUrl, siteId);
      if (normalizeHistoryUrl(last) === norm) {
        if (remaining[0]?.pageUrl) {
          accountLocalStorage.setItem(
            lastUrlStorageKey(pillar, siteId),
            remaining[0].pageUrl,
          );
        } else {
          accountLocalStorage.removeItem(
            lastUrlStorageKey(pillar, siteId),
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
    if (!params.siteId) return false;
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
  const local = readLocalAuditHistory<TPayload>("on-page", params.connectedSiteUrl, params.siteId);
  if (!params.siteId) return local;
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
        accountLocalStorage.setItem(
          historyStorageKey("on-page", params.siteId),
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
