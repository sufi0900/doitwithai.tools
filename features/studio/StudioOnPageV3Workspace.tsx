"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Clock,
  Copy,
  FilePenLine,
  History,
  Link2,
  Loader2,
  Lock,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import AnalyzerClient from "@/features/on-page-analyzer/AnalyzerClient";
import { TransferredToolRuntimeProvider } from "@/features/website-builder/tools/TransferredToolRuntimeContext";
import {
  assertUrlMatchesConnectedSite,
  normalizeApexHost,
} from "@/lib/studio/domain-lock";
import {
  partitionVisibleAndLocked,
  type StudioTierKey,
} from "@/lib/studio/entitlements";
import {
  deleteLocalAuditSnapshot,
  formatRelativeAuditTime,
  formatShortUrlPath,
  hydrateOnPageHistoryFromCloud,
  normalizeHistoryUrl,
  partitionVisibleHistory,
  readLastAuditedUrl,
  readLocalAuditHistory,
  saveLocalAuditSnapshot,
  syncOnPageAuditToCloud,
  type StudioAnalyzerControlProps,
  type StudioAuditHistoryEntry,
} from "@/lib/studio/seo-audit-history";
import type { DeepOnPageDeterministicReport } from "@/lib/studio/on-page-rubric.server";
import type { OnPageAiPatchV2 } from "@/app/api/studio/on-page-v2/route";
import { StudioErrorAlert, StudioUpgradeBlurOverlay } from "./ui";

export interface SitemapUrlOption {
  url: string;
  title: string;
}

export interface UnifiedOnPageAuditPayload {
  report: DeepOnPageDeterministicReport | null;
  aiPatch: OnPageAiPatchV2 | null;
  /** Full AnalyzerClient `page` object for instant <50ms restoration of the entire 8-section audit */
  analyzerPage: unknown | null;
  cached?: boolean;
  usedAi?: boolean;
}

export interface StudioOnPageV3WorkspaceProps {
  connectedSiteUrl: string;
  siteId?: string;
  siteName?: string;
  niche?: string;
  audience?: string;
  sitemapUrls: SitemapUrlOption[];
  userTier?: StudioTierKey;
  billingEnforced?: boolean;
  freeImprovePreviewsUsed?: number;
  onOpenInWriter?: (keyword: string, subtopics: string[], sourceUrl: string) => void;
}

const FREE_IMPROVE_PREVIEW_LIMIT = 2;
const FREE_VISIBLE_INTERNAL_LINKS = 1;

/**
 * Pillar #1 — Unified On-Page AI SEO Studio Workspace (V3.1 Systems Redesign).
 *
 * Strictly ONE clean workflow — zero duplicate URL inputs, zero duplicate buttons:
 *  1. Single Connected Sitemap Combobox (strictly domain-locked; users cannot type arbitrary URLs)
 *     + Optional Target Keyword + ONE Primary `Analyze Page` button.
 *  2. Clicking `Analyze Page` runs BOTH the full flagship `AnalyzerClient` engine (with its
 *     duplicate input card hidden) AND Studio Sitemap Intelligence (Missing Internal Links,
 *     Cannibalization Guard, sharper Page-Type-Safe AI Rewrites, Expand in Writer) in parallel.
 *  3. Both payloads save together into rich clickable Audit History Cards. Clicking any History
 *     Card restores the ENTIRE unified audit below in <50ms at $0 API cost, and reveals the
 *     contextual `Re-Audit Live` button right on the active report header.
 */
export function StudioOnPageV3Workspace({
  connectedSiteUrl,
  siteId,
  siteName = "",
  niche = "",
  audience = "",
  sitemapUrls,
  userTier = "free",
  billingEnforced = false,
  freeImprovePreviewsUsed = 0,
  onOpenInWriter,
}: StudioOnPageV3WorkspaceProps) {
  const apexHost = useMemo(
    () => normalizeApexHost(connectedSiteUrl),
    [connectedSiteUrl],
  );

  // Build normalized selectable list strictly from connected site (fallback to homepage if sitemap empty)
  const selectableUrls = useMemo<SitemapUrlOption[]>(() => {
    if (sitemapUrls.length > 0) return sitemapUrls;
    if (connectedSiteUrl) {
      return [{ url: connectedSiteUrl, title: siteName || apexHost || "Homepage" }];
    }
    return [];
  }, [sitemapUrls, connectedSiteUrl, siteName, apexHost]);

  const [selectedUrl, setSelectedUrl] = useState<string>("");
  const [targetKeyword, setTargetKeyword] = useState<string>("");
  const [pickerOpen, setPickerOpen] = useState<boolean>(false);
  const [pickerSearch, setPickerSearch] = useState<string>("");
  const pickerRef = useRef<HTMLDivElement | null>(null);

  const [triggerRunId, setTriggerRunId] = useState<number>(0);
  const [analyzerLoading, setAnalyzerLoading] = useState<boolean>(false);
  const [improveLoading, setImproveLoading] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string>("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [activePayload, setActivePayload] =
    useState<UnifiedOnPageAuditPayload | null>(null);
  const [activeAuditSource, setActiveAuditSource] = useState<
    "restored" | "live" | null
  >(null);
  const [activeAuditedAt, setActiveAuditedAt] = useState<string>("");
  const [history, setHistory] = useState<
    StudioAuditHistoryEntry<UnifiedOnPageAuditPayload>[]
  >([]);

  const latestPayloadRef = useRef<UnifiedOnPageAuditPayload | null>(null);
  latestPayloadRef.current = activePayload;

  // Close searchable sitemap combobox on outside click
  useEffect(() => {
    if (!pickerOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [pickerOpen]);

  // 1. Auto-Restore Last Audited URL + Full Unified Snapshot on mount (never blank!)
  useEffect(() => {
    if (!connectedSiteUrl) return;
    const localHistory = readLocalAuditHistory<UnifiedOnPageAuditPayload>(
      "on-page",
      connectedSiteUrl,
    );
    const lastUrl = readLastAuditedUrl("on-page", connectedSiteUrl);

    if (localHistory.length > 0) {
      setHistory(localHistory);
      const matched =
        (lastUrl &&
          localHistory.find(
            (h) => normalizeHistoryUrl(h.pageUrl) === normalizeHistoryUrl(lastUrl),
          )) ||
        localHistory[0];
      if (matched) {
        setSelectedUrl(matched.pageUrl);
        setTargetKeyword(matched.targetKeyword || "");
        setActivePayload(matched.payload);
        setActiveAuditSource("restored");
        setActiveAuditedAt(matched.auditedAtIso);
      }
    } else if (selectableUrls.length > 0) {
      setSelectedUrl(selectableUrls[0]!.url);
    }

    let cancelled = false;
    void hydrateOnPageHistoryFromCloud<UnifiedOnPageAuditPayload>({
      connectedSiteUrl,
      siteId,
    }).then((merged) => {
      if (cancelled || merged.length === 0) return;
      setHistory(merged);
      if (localHistory.length === 0 && merged[0]) {
        setSelectedUrl(merged[0].pageUrl);
        setTargetKeyword(merged[0].targetKeyword || "");
        setActivePayload(merged[0].payload);
        setActiveAuditSource("restored");
        setActiveAuditedAt(merged[0].auditedAtIso);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [connectedSiteUrl, siteId, selectableUrls]);

  const filteredSitemapOptions = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    if (!q) return selectableUrls.slice(0, 120);
    return selectableUrls
      .filter(
        (u) =>
          u.url.toLowerCase().includes(q) || u.title.toLowerCase().includes(q),
      )
      .slice(0, 120);
  }, [selectableUrls, pickerSearch]);

  const selectedSitemapEntry = useMemo(
    () =>
      selectableUrls.find(
        (u) => normalizeHistoryUrl(u.url) === normalizeHistoryUrl(selectedUrl),
      ) || null,
    [selectableUrls, selectedUrl],
  );

  // Keyword Cannibalization Guard across synced sitemap URLs
  const cannibalizationMatches = useMemo(() => {
    const kw = (
      targetKeyword ||
      activePayload?.report?.inferredKeyword ||
      ""
    )
      .trim()
      .toLowerCase();
    if (!kw || kw.length < 3 || sitemapUrls.length === 0) return [];
    const currentNorm = normalizeHistoryUrl(selectedUrl);
    const tokens = kw.split(/\s+/).filter((t) => t.length >= 3);
    if (tokens.length === 0) return [];

    return sitemapUrls
      .filter((item) => normalizeHistoryUrl(item.url) !== currentNorm)
      .map((item) => {
        const hay = `${item.url} ${item.title}`.toLowerCase();
        const exact = hay.includes(kw);
        const tokenHits = tokens.filter((t) => hay.includes(t)).length;
        return { item, score: (exact ? 3 : 0) + tokenHits };
      })
      .filter((entry) => entry.score >= Math.max(2, tokens.length))
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((entry) => entry.item);
  }, [targetKeyword, activePayload, sitemapUrls, selectedUrl]);

  const isFreeGated = billingEnforced && userTier === "free";
  const improveAiLocked =
    isFreeGated && freeImprovePreviewsUsed >= FREE_IMPROVE_PREVIEW_LIMIT;

  const { visible: visibleHistory, lockedCount: lockedHistoryCount } = useMemo(
    () => partitionVisibleHistory(history, userTier, billingEnforced),
    [history, userTier, billingEnforced],
  );

  const missingLinksPartition = useMemo(() => {
    const links = activePayload?.report?.missingInternalLinks ?? [];
    if (!isFreeGated) return { visible: links, lockedCount: 0 };
    return partitionVisibleAndLocked(links, FREE_VISIBLE_INTERNAL_LINKS);
  }, [activePayload, isFreeGated]);

  // Unified runner: executes BOTH the flagship AnalyzerClient AND Studio Sitemap/AI Improve together
  const runUnifiedAudit = useCallback(
    async (opts?: { urlOverride?: string; forceRefresh?: boolean }) => {
      const candidate = (opts?.urlOverride ?? selectedUrl).trim();
      const check = assertUrlMatchesConnectedSite(candidate, connectedSiteUrl);
      if ("reason" in check) {
        setApiError(check.reason);
        return;
      }

      setApiError("");
      setSelectedUrl(check.normalizedUrl);
      setActiveAuditSource("live");
      setImproveLoading(true);
      // Trigger flagship AnalyzerClient live run simultaneously
      setTriggerRunId((id) => id + 1);

      try {
        const res = await fetch("/api/studio/on-page-v2", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            url: check.normalizedUrl,
            connectedSiteUrl,
            targetKeyword: targetKeyword.trim(),
            siteName,
            niche,
            audience,
            forceRefresh: Boolean(opts?.forceRefresh),
            sitemapUrls: sitemapUrls.slice(0, 400),
          }),
        });

        const data = (await res.json()) as {
          ok?: boolean;
          error?: { message?: string };
          cached?: boolean;
          usedAi?: boolean;
          report?: DeepOnPageDeterministicReport;
          aiPatch?: OnPageAiPatchV2;
        };

        if (!res.ok || !data.ok || !data.report) {
          setApiError(
            data?.error?.message ||
              "Could not complete Studio Sitemap & AI Rewrite scan. Retry shortly.",
          );
          return;
        }

        const mergedPayload: UnifiedOnPageAuditPayload = {
          report: data.report,
          aiPatch: data.aiPatch ?? null,
          analyzerPage: latestPayloadRef.current?.analyzerPage ?? null,
          cached: Boolean(data.cached),
          usedAi: Boolean(data.usedAi),
        };

        setActivePayload(mergedPayload);
        setActiveAuditedAt(data.report.auditedAtIso);

        const saved = saveLocalAuditSnapshot<UnifiedOnPageAuditPayload>({
          pillar: "on-page",
          connectedSiteUrl,
          pageUrl: check.normalizedUrl,
          pageTitle: data.report.title || selectedSitemapEntry?.title || "",
          targetKeyword: targetKeyword.trim() || data.report.inferredKeyword,
          overallScore: data.report.overallScore,
          criticalCount: data.report.criticalCount,
          reviewCount: data.report.reviewCount,
          passedCount: data.report.passedCount,
          pageType: data.report.pageType,
          payload: mergedPayload,
        });
        setHistory(saved.history);

        void syncOnPageAuditToCloud({
          siteId,
          pageUrl: check.normalizedUrl,
          targetKeyword: targetKeyword.trim() || data.report.inferredKeyword,
          contentHash: data.report.contentHash,
          overallScore: data.report.overallScore,
          coveragePct: data.report.coveragePct,
          deterministicReport: data.report as unknown as Record<string, unknown>,
          aiPatch: (data.aiPatch ?? null) as unknown as Record<string, unknown> | null,
        });
      } catch {
        setApiError("Network error while running unified On-Page audit.");
      } finally {
        setImproveLoading(false);
      }
    },
    [
      selectedUrl,
      connectedSiteUrl,
      targetKeyword,
      siteName,
      niche,
      audience,
      sitemapUrls,
      siteId,
      selectedSitemapEntry,
    ],
  );

  // Called by AnalyzerClient when its full 8-section live audit finishes — merges into the same History Card!
  const handleAnalyzerCompleted = useCallback(
    (result: {
      pageUrl: string;
      pageTitle: string;
      overallScore: number;
      criticalCount: number;
      reviewCount: number;
      passedCount: number;
      rawPage: unknown;
    }) => {
      const targetUrl = result.pageUrl || selectedUrl;
      const merged: UnifiedOnPageAuditPayload = {
        report: latestPayloadRef.current?.report ?? null,
        aiPatch: latestPayloadRef.current?.aiPatch ?? null,
        analyzerPage: result.rawPage,
        cached: false,
        usedAi: latestPayloadRef.current?.usedAi,
      };
      setActivePayload(merged);
      setActiveAuditedAt(new Date().toISOString());

      const saved = saveLocalAuditSnapshot<UnifiedOnPageAuditPayload>({
        pillar: "on-page",
        connectedSiteUrl,
        pageUrl: targetUrl,
        pageTitle: result.pageTitle || latestPayloadRef.current?.report?.title || "",
        targetKeyword:
          targetKeyword.trim() ||
          latestPayloadRef.current?.report?.inferredKeyword ||
          "",
        overallScore: result.overallScore,
        criticalCount: result.criticalCount,
        reviewCount: result.reviewCount,
        passedCount: result.passedCount,
        pageType: latestPayloadRef.current?.report?.pageType || "page",
        payload: merged,
      });
      setHistory(saved.history);
    },
    [connectedSiteUrl, selectedUrl, targetKeyword],
  );

  // Instant (<50ms, $0 API cost) full restore when clicking any History Card
  const handleSelectHistoryCard = (
    entry: StudioAuditHistoryEntry<UnifiedOnPageAuditPayload>,
  ) => {
    setApiError("");
    setSelectedUrl(entry.pageUrl);
    setTargetKeyword(entry.targetKeyword || "");
    setActivePayload(entry.payload);
    setActiveAuditSource("restored");
    setActiveAuditedAt(entry.auditedAtIso);
  };

  const handleRemoveHistoryCard = (
    e: React.MouseEvent,
    pageUrl: string,
  ) => {
    e.stopPropagation();
    const remaining = deleteLocalAuditSnapshot<UnifiedOnPageAuditPayload>(
      "on-page",
      connectedSiteUrl,
      pageUrl,
    );
    setHistory(remaining);
    if (normalizeHistoryUrl(pageUrl) === normalizeHistoryUrl(selectedUrl)) {
      if (remaining[0]) {
        handleSelectHistoryCard(remaining[0]);
      } else {
        setActivePayload(null);
        setActiveAuditSource(null);
      }
    }
  };

  const handleCopyText = (key: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    }
  };

  const isRunningAny = analyzerLoading || improveLoading;

  const studioControl = useMemo<StudioAnalyzerControlProps>(
    () => ({
      hideInputCard: true,
      controlledUrl: selectedUrl || connectedSiteUrl,
      controlledKeyword: targetKeyword,
      triggerRunId,
      restoredPage: activePayload?.analyzerPage ?? null,
      onPageAudited: handleAnalyzerCompleted,
      onLoadingChange: setAnalyzerLoading,
    }),
    [
      selectedUrl,
      connectedSiteUrl,
      targetKeyword,
      triggerRunId,
      activePayload?.analyzerPage,
      handleAnalyzerCompleted,
    ],
  );

  return (
    <div
      data-testid="studio-onpage-v3-workspace"
      className="space-y-5 text-slate-900 dark:text-slate-100"
    >
      {/* 1. SINGLE UNIFIED COMMAND BAR: 1 Sitemap Combobox + 1 Optional Keyword + 1 Analyze Button */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/[0.08] dark:bg-[#181C24] sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              <ShieldCheck size={12} aria-hidden="true" />
              <span>{apexHost || "Connect a site"}</span>
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {selectableUrls.length.toLocaleString()} synced sitemap URLs ·
              Domain-locked
            </span>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runUnifiedAudit({ forceRefresh: false });
          }}
          className="grid gap-3 md:grid-cols-12 md:items-end"
        >
          {/* Single Searchable Connected Sitemap Combobox (no arbitrary external URL typing!) */}
          <div ref={pickerRef} className="relative md:col-span-6">
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Page to Audit
            </label>
            <button
              type="button"
              aria-expanded={pickerOpen}
              aria-haspopup="listbox"
              onClick={() => setPickerOpen((open) => !open)}
              className="flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-left text-xs font-medium text-slate-900 transition hover:border-[#3B5BDB] focus:border-[#3B5BDB] focus:outline-none dark:border-white/10 dark:bg-[#14171D] dark:text-white dark:hover:border-[#4F6BFF]"
            >
              <span className="truncate font-mono">
                {selectedUrl
                  ? formatShortUrlPath(selectedUrl)
                  : "Select a page from your sitemap…"}
              </span>
              <ChevronDown
                size={14}
                className={`shrink-0 text-slate-400 transition ${pickerOpen ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>

            {pickerOpen ? (
              <div className="absolute left-0 right-0 z-30 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-white/15 dark:bg-[#181C24]">
                <div className="relative border-b border-slate-200 p-2 dark:border-white/[0.08]">
                  <Search
                    size={13}
                    className="pointer-events-none absolute left-4 top-4 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    autoFocus
                    value={pickerSearch}
                    onChange={(e) => setPickerSearch(e.target.value)}
                    placeholder={`Search ${selectableUrls.length} pages on ${apexHost}…`}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 focus:border-[#3B5BDB] focus:outline-none dark:border-white/10 dark:bg-[#14171D] dark:text-white"
                  />
                </div>
                <ul
                  role="listbox"
                  className="max-h-64 divide-y divide-slate-100 overflow-y-auto dark:divide-white/[0.05]"
                >
                  {filteredSitemapOptions.length === 0 ? (
                    <li className="px-3.5 py-4 text-center text-xs text-slate-500">
                      No matching sitemap pages found.
                    </li>
                  ) : (
                    filteredSitemapOptions.map((opt) => {
                      const active =
                        normalizeHistoryUrl(opt.url) ===
                        normalizeHistoryUrl(selectedUrl);
                      return (
                        <li key={opt.url}>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedUrl(opt.url);
                              setPickerOpen(false);
                              setPickerSearch("");
                            }}
                            className={`flex w-full flex-col px-3.5 py-2 text-left transition ${
                              active
                                ? "bg-[#3B5BDB]/10 text-[#3B5BDB] dark:bg-[#4F6BFF]/15 dark:text-[#8BA3FF]"
                                : "hover:bg-slate-50 dark:hover:bg-white/[0.04]"
                            }`}
                          >
                            <span className="truncate font-mono text-xs font-semibold">
                              {formatShortUrlPath(opt.url)}
                            </span>
                            {opt.title ? (
                              <span className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                                {opt.title}
                              </span>
                            ) : null}
                          </button>
                        </li>
                      );
                    })
                  )}
                </ul>
              </div>
            ) : null}
          </div>

          {/* Optional Target Keyword */}
          <div className="md:col-span-4">
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Target Keyword <span className="font-normal opacity-60">(Optional)</span>
            </label>
            <input
              type="text"
              value={targetKeyword}
              onChange={(e) => setTargetKeyword(e.target.value)}
              placeholder="e.g. visa subclass 482"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-[#3B5BDB] focus:outline-none dark:border-white/10 dark:bg-[#14171D] dark:text-white dark:focus:border-[#4F6BFF]"
            />
          </div>

          {/* ONE Clean Primary Action Button */}
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={isRunningAny || !selectedUrl}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#3B5BDB] px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-[#364FC7] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#4F6BFF] dark:hover:bg-[#3B5BDB]"
            >
              {isRunningAny ? (
                <>
                  <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                  <span>Analyzing…</span>
                </>
              ) : (
                <>
                  <Sparkles size={14} aria-hidden="true" />
                  <span>Analyze Page</span>
                </>
              )}
            </button>
          </div>
        </form>

        {apiError ? (
          <div className="mt-3">
            <StudioErrorAlert
              code="UPSTREAM_UNAVAILABLE"
              message={apiError}
              retryable
              onRetry={() => void runUnifiedAudit({ forceRefresh: true })}
            />
          </div>
        ) : null}
      </section>

      {/* 2. HIGH-CRAFT AUDIT HISTORY CARDS (Auto-Restore + Instant <50ms Switch) */}
      {history.length > 0 ? (
        <section
          aria-label="Saved On-Page Audits"
          className="space-y-2.5"
        >
          <div className="flex items-center justify-between px-0.5">
            <div className="flex items-center gap-2">
              <History
                size={14}
                className="text-[#3B5BDB] dark:text-[#4F6BFF]"
                aria-hidden="true"
              />
              <h2 className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Recent Audits
              </h2>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Click any saved page to restore instantly ($0)
              </span>
            </div>
            <span className="text-[11px] tabular-nums text-slate-500">
              {history.length} saved
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {visibleHistory.map((item) => {
              const isSelected =
                normalizeHistoryUrl(item.pageUrl) ===
                normalizeHistoryUrl(selectedUrl);
              const badgeStyle =
                item.overallScore >= 85
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : item.overallScore >= 65
                    ? "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                    : "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400";

              return (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleSelectHistoryCard(item)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleSelectHistoryCard(item);
                    }
                  }}
                  className={`group relative flex cursor-pointer flex-col justify-between rounded-xl border p-3.5 text-left transition ${
                    isSelected
                      ? "border-[#3B5BDB] bg-white shadow-sm ring-1 ring-[#3B5BDB]/25 dark:border-[#4F6BFF] dark:bg-[#181C24] dark:ring-[#4F6BFF]/30"
                      : "border-slate-200 bg-white/80 hover:border-slate-300 hover:bg-white dark:border-white/[0.08] dark:bg-[#181C24]/70 dark:hover:border-white/20 dark:hover:bg-[#181C24]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs font-bold tabular-nums ${badgeStyle}`}
                      >
                        {item.overallScore}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                          {item.pageTitle || formatShortUrlPath(item.pageUrl)}
                        </p>
                        <p className="truncate font-mono text-[10px] text-slate-500 dark:text-slate-400">
                          {formatShortUrlPath(item.pageUrl)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      aria-label={`Remove ${formatShortUrlPath(item.pageUrl)} from history`}
                      onClick={(e) => handleRemoveHistoryCard(e, item.pageUrl)}
                      className="rounded p-1 text-slate-400 opacity-0 transition hover:bg-rose-500/10 hover:text-rose-500 group-hover:opacity-100"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2 text-[10px] dark:border-white/[0.06]">
                    <div className="flex items-center gap-1.5">
                      {typeof item.criticalCount === "number" &&
                      item.criticalCount > 0 ? (
                        <span className="rounded bg-rose-500/10 px-1.5 py-0.5 font-semibold text-rose-600 dark:text-rose-400">
                          {item.criticalCount} critical
                        </span>
                      ) : typeof item.reviewCount === "number" &&
                        item.reviewCount > 0 ? (
                        <span className="rounded bg-amber-500/10 px-1.5 py-0.5 font-semibold text-amber-600 dark:text-amber-400">
                          {item.reviewCount} review
                        </span>
                      ) : (
                        <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 font-semibold text-emerald-600 dark:text-emerald-400">
                          Healthy
                        </span>
                      )}
                      {typeof item.scoreDelta === "number" &&
                      item.scoreDelta !== 0 ? (
                        <span
                          className={`inline-flex items-center gap-0.5 font-semibold tabular-nums ${
                            item.scoreDelta > 0
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-rose-600 dark:text-rose-400"
                          }`}
                        >
                          {item.scoreDelta > 0 ? (
                            <TrendingUp size={10} />
                          ) : (
                            <TrendingDown size={10} />
                          )}
                          {item.scoreDelta > 0
                            ? `+${item.scoreDelta}`
                            : item.scoreDelta}
                        </span>
                      ) : null}
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 text-slate-500">
                      <Clock size={10} />
                      {formatRelativeAuditTime(item.auditedAtIso)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {lockedHistoryCount > 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-800 dark:text-amber-200">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Lock size={13} />+{lockedHistoryCount} older audit
                {lockedHistoryCount === 1 ? "" : "s"} locked on Free plan
              </span>
              <a
                href="/pricing"
                className="rounded-md bg-amber-500 px-2.5 py-1 text-[11px] font-semibold text-slate-950 hover:bg-amber-400"
              >
                Unlock Unlimited History
              </a>
            </div>
          ) : null}
        </section>
      ) : null}

      {/* 3. CONTEXTUAL ACTIVE REPORT HEADER (Shows Re-Audit Live ONLY when viewing an audit!) */}
      {activeAuditSource && selectedUrl ? (
        <div
          data-testid="active-audit-context-bar"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-white/[0.08] dark:bg-[#181C24]"
        >
          <div className="min-w-0">
            <p className="truncate font-mono text-xs font-semibold text-slate-900 dark:text-white">
              {selectedUrl}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {activeAuditSource === "restored"
                ? `Restored from saved history${activeAuditedAt ? ` · ${formatRelativeAuditTime(activeAuditedAt)}` : ""} ($0 cost)`
                : isRunningAny
                  ? "Running live On-Page Audit & Studio Sitemap Intelligence…"
                  : "Fresh live audit completed"}
            </p>
          </div>
          <button
            type="button"
            disabled={isRunningAny}
            onClick={() => void runUnifiedAudit({ forceRefresh: true })}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] disabled:opacity-50 dark:border-white/10 dark:bg-[#14171D] dark:text-slate-200 dark:hover:border-[#4F6BFF]"
          >
            <RefreshCw
              size={12}
              className={isRunningAny ? "animate-spin" : ""}
              aria-hidden="true"
            />
            <span>Re-Audit Live</span>
          </button>
        </div>
      ) : null}

      {/* 4. UNIFIED AUDIT EXPERIENCE: Flagship AnalyzerClient (input card hidden!) */}
      <section
        aria-label="On-Page AI SEO Audit Report"
        className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-white/[0.08] dark:bg-[#181C24]"
      >
        <div className="p-3 sm:p-5">
          <TransferredToolRuntimeProvider
            value={{
              isTransferredTool: true,
              workspaceOnly: true,
              siteName: siteName || apexHost,
            }}
          >
            <AnalyzerClient
              initialUrl={selectedUrl || connectedSiteUrl}
              studioControl={studioControl}
            />
          </TransferredToolRuntimeProvider>
        </div>
      </section>

      {/* 5. INTEGRATED STUDIO SITEMAP INTELLIGENCE & AI REWRITES (Part of the same unified report!) */}
      {activePayload?.report ? (
        <section
          data-testid="studio-onpage-improve-panel"
          aria-label="Studio Sitemap Intelligence & AI Optimization Patch"
          className="grid gap-5 lg:grid-cols-12"
        >
          {/* Left: Missing Sitemap Internal Links + Same-Domain Cannibalization */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
              <div className="flex items-center gap-2">
                <Link2
                  size={15}
                  className="text-[#3B5BDB] dark:text-[#4F6BFF]"
                  aria-hidden="true"
                />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Missing Sitemap Internal Links
                </h3>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Related pages from your connected sitemap not yet linked from this
                page.
              </p>

              <div className="mt-3 space-y-2.5">
                {missingLinksPartition.visible.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    No obvious missing internal links detected across your synced
                    sitemap.
                  </p>
                ) : (
                  missingLinksPartition.visible.map((opp) => (
                    <div
                      key={opp.targetUrl}
                      className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 text-xs dark:border-white/[0.06] dark:bg-[#14171D]"
                    >
                      <p className="font-semibold text-slate-900 dark:text-white">
                        Anchor: &ldquo;{opp.suggestedAnchor}&rdquo;
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {opp.targetUrl}
                      </p>
                    </div>
                  ))
                )}

                {missingLinksPartition.lockedCount > 0 ? (
                  <StudioUpgradeBlurOverlay
                    title="Unlock All Missing Sitemap Internal Links"
                    description="See every unlinked pillar and supporting page across your sitemap with ready-to-paste anchor suggestions."
                    badgeText="Pro Creator"
                    lockedCount={missingLinksPartition.lockedCount}
                  />
                ) : null}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
              <div className="flex items-center gap-2">
                <AlertTriangle
                  size={15}
                  className="text-amber-500"
                  aria-hidden="true"
                />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Same-Domain Cannibalization Check
                </h3>
              </div>
              <div className="mt-3 space-y-2">
                {cannibalizationMatches.length === 0 ? (
                  <p className="text-xs text-emerald-600 dark:text-emerald-400">
                    No competing pages detected for the current target keyword.
                  </p>
                ) : (
                  cannibalizationMatches.map((match) => (
                    <div
                      key={match.url}
                      className="rounded-lg border border-amber-500/25 bg-amber-500/5 p-2.5 text-xs"
                    >
                      <p className="font-medium text-slate-900 dark:text-white">
                        {match.title || formatShortUrlPath(match.url)}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {match.url}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right: Sharper Page-Type-Safe AI Rewrites + Expand in Content Writer */}
          <div className="lg:col-span-7">
            {improveAiLocked ? (
              <StudioUpgradeBlurOverlay
                title="Unlock Unlimited Studio AI Rewrites & GEO Capsules"
                description="Upgrade to Pro Creator for copy-ready Meta Titles, Meta Descriptions, 50-word GEO Answer Capsules, and 1-click Writer handoffs on every page."
                badgeText="Pro Creator"
              />
            ) : activePayload.aiPatch ? (
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-white/[0.08]">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Studio AI Optimization Suggestions
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Tailored for {activePayload.report.pageType} intent ·{" "}
                      {activePayload.usedAi ? "AI-generated" : "Rule-assisted"}
                    </p>
                  </div>
                  {onOpenInWriter ? (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenInWriter(
                          activePayload.aiPatch!.targetKeyword,
                          activePayload.aiPatch!.missingSubtopics,
                          activePayload.report!.pageUrl,
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#3B5BDB]/30 bg-[#3B5BDB]/10 px-3 py-1.5 text-xs font-semibold text-[#3B5BDB] transition hover:bg-[#3B5BDB]/15 dark:border-[#4F6BFF]/40 dark:bg-[#4F6BFF]/15 dark:text-[#8BA3FF]"
                    >
                      <FilePenLine size={13} aria-hidden="true" />
                      <span>Expand in Content Writer</span>
                    </button>
                  ) : null}
                </div>

                <div className="mt-4 space-y-3">
                  {[
                    {
                      key: "title",
                      label: "Optimized Meta Title (48–60 chars)",
                      current: activePayload.report.title,
                      proposed: activePayload.aiPatch.recommendedTitle,
                    },
                    {
                      key: "desc",
                      label: "Optimized Meta Description (135–158 chars)",
                      current: activePayload.report.metaDescription,
                      proposed: activePayload.aiPatch.recommendedMetaDescription,
                    },
                    {
                      key: "h1",
                      label: "Optimized Primary H1",
                      current: activePayload.report.currentH1,
                      proposed: activePayload.aiPatch.recommendedH1,
                    },
                    {
                      key: "geo",
                      label: "50-Word AI Overview / GEO Answer Capsule",
                      current: "",
                      proposed: activePayload.aiPatch.geoAnswerCapsule50Words,
                    },
                  ].map((block) => (
                    <div
                      key={block.key}
                      className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-white/[0.06] dark:bg-[#14171D]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {block.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyText(block.key, block.proposed)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-[#3B5BDB] dark:border-white/10 dark:bg-[#181C24] dark:text-slate-200"
                        >
                          {copiedKey === block.key ? (
                            <>
                              <Check size={11} className="text-emerald-500" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy size={11} />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      {block.current &&
                      block.current.trim().toLowerCase() !==
                        block.proposed.trim().toLowerCase() ? (
                        <p className="mt-1.5 text-[11px] text-slate-500 line-through decoration-rose-400/60">
                          Current: {block.current}
                        </p>
                      ) : null}
                      <p className="mt-1 text-xs font-medium text-slate-900 dark:text-white">
                        {block.proposed}
                      </p>
                    </div>
                  ))}

                  <div className="rounded-lg border border-slate-200/80 p-3.5 dark:border-white/[0.06]">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                      Missing Query Fan-Out Subtopics
                    </p>
                    <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                      {activePayload.aiPatch.missingSubtopics.map((topic, idx) => (
                        <li key={idx}>• {topic}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}
    </div>
  );
}
