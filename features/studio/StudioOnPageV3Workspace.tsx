"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock,
  Copy,
  FilePenLine,
  FileSearch,
  Globe,
  History,
  Link2,
  Loader2,
  Lock,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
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
 * Crisp semicircular SVG Health Gauge inspired by Ahrefs' Project Health Score arc.
 */
function AhrefsHealthArc({ score }: { score: number }) {
  const clamped = Math.max(0, Math.min(100, score));
  const strokeColor =
    clamped >= 85 ? "#10B981" : clamped >= 65 ? "#F59E0B" : "#F43F5E";
  const radius = 16;
  const circumference = Math.PI * radius; // semicircle arc length
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <svg
      width="40"
      height="24"
      viewBox="0 0 40 24"
      className="shrink-0"
      aria-hidden="true"
    >
      <path
        d="M 4 20 A 16 16 0 0 1 36 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        className="text-slate-200 dark:text-white/10"
      />
      <path
        d="M 4 20 A 16 16 0 0 1 36 20"
        fill="none"
        stroke={strokeColor}
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={dashOffset}
      />
    </svg>
  );
}

/**
 * Pillar #1 — On-Page AI SEO V3.2 (Ahrefs-Grade Unified Workspace).
 *
 * Key systems upgrades over V3.1:
 *  1. Single unified Ahrefs-style top search bar (`Domain Pill | Searchable Sitemap Combobox | Target Keyword | Analyze Page`).
 *  2. Full-width Ahrefs-inspired horizontal Project Audit Card with semicircular Health Score arc,
 *     6-column hairline-divided metric strip (Health, Checks, Content Depth, Internal Links, Schema, Audited),
 *     contextual `Re-Audit Live` button, and sleek full-width clickable rows for other saved URLs.
 *  3. Zero double scrollbars: `overflow-visible` report canvas so the browser has ONE smooth scroll.
 *  4. Clean underline tab separation (`On-Page Audit` | `Sitemap Links & AI Rewrites`):
 *     Missing Sitemap Internal Links & AI Rewrites are NEVER dumped below every audit section —
 *     they live in their own flat, hairline-divided editorial table & diff view.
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

  // Clean underline tab separation inside the unified report
  const [reportTab, setReportTab] = useState<"audit" | "studio-rewrites">("audit");
  const [showAllHistoryRows, setShowAllHistoryRows] = useState<boolean>(false);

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
  const [history, setHistory] = useState<
    StudioAuditHistoryEntry<UnifiedOnPageAuditPayload>[]
  >([]);

  const latestPayloadRef = useRef<UnifiedOnPageAuditPayload | null>(null);
  latestPayloadRef.current = activePayload;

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

  // 1. Auto-Restore Last Audited URL + Full Unified Snapshot on mount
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

  const activeHistoryEntry = useMemo(
    () =>
      history.find(
        (h) => normalizeHistoryUrl(h.pageUrl) === normalizeHistoryUrl(selectedUrl),
      ) || history[0] || null,
    [history, selectedUrl],
  );

  const otherHistoryEntries = useMemo(
    () =>
      history.filter(
        (h) =>
          !activeHistoryEntry ||
          normalizeHistoryUrl(h.pageUrl) !==
            normalizeHistoryUrl(activeHistoryEntry.pageUrl),
      ),
    [history, activeHistoryEntry],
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

  const { visible: visibleOtherHistory, lockedCount: lockedHistoryCount } = useMemo(
    () => partitionVisibleHistory(otherHistoryEntries, userTier, billingEnforced),
    [otherHistoryEntries, userTier, billingEnforced],
  );

  const missingLinksPartition = useMemo(() => {
    const links = activePayload?.report?.missingInternalLinks ?? [];
    if (!isFreeGated) return { visible: links, lockedCount: 0 };
    return partitionVisibleAndLocked(links, FREE_VISIBLE_INTERNAL_LINKS);
  }, [activePayload, isFreeGated]);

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
          wordCount: data.report.wordCount,
          internalLinksCount: data.report.internalLinksCount,
          missingLinksCount: data.report.missingInternalLinks.length,
          schemaCount: data.report.schemaTypes.length,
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

      const rep = latestPayloadRef.current?.report;
      const saved = saveLocalAuditSnapshot<UnifiedOnPageAuditPayload>({
        pillar: "on-page",
        connectedSiteUrl,
        pageUrl: targetUrl,
        pageTitle: result.pageTitle || rep?.title || "",
        targetKeyword: targetKeyword.trim() || rep?.inferredKeyword || "",
        overallScore: result.overallScore,
        criticalCount: result.criticalCount,
        reviewCount: result.reviewCount,
        passedCount: result.passedCount,
        wordCount: rep?.wordCount,
        internalLinksCount: rep?.internalLinksCount,
        missingLinksCount: rep?.missingInternalLinks.length,
        schemaCount: rep?.schemaTypes.length,
        pageType: rep?.pageType || "page",
        payload: merged,
      });
      setHistory(saved.history);
    },
    [connectedSiteUrl, selectedUrl, targetKeyword],
  );

  const handleSelectHistoryCard = (
    entry: StudioAuditHistoryEntry<UnifiedOnPageAuditPayload>,
  ) => {
    setApiError("");
    setSelectedUrl(entry.pageUrl);
    setTargetKeyword(entry.targetKeyword || "");
    setActivePayload(entry.payload);
    setActiveAuditSource("restored");
  };

  const handleRemoveHistoryCard = (e: React.MouseEvent, pageUrl: string) => {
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

  // Derived metrics for the Ahrefs-style Active Project Audit Card
  const activeMetrics = useMemo(() => {
    const rep = activePayload?.report;
    const entry = activeHistoryEntry;
    return {
      title:
        rep?.title ||
        entry?.pageTitle ||
        selectedSitemapEntry?.title ||
        formatShortUrlPath(selectedUrl || connectedSiteUrl),
      url: rep?.pageUrl || entry?.pageUrl || selectedUrl || connectedSiteUrl,
      score: entry?.overallScore ?? rep?.overallScore ?? 0,
      delta: entry?.scoreDelta ?? null,
      passed: entry?.passedCount ?? rep?.passedCount ?? 0,
      critical: entry?.criticalCount ?? rep?.criticalCount ?? 0,
      review: entry?.reviewCount ?? rep?.reviewCount ?? 0,
      words: entry?.wordCount ?? rep?.wordCount ?? null,
      pageType: entry?.pageType ?? rep?.pageType ?? "page",
      internalLinks: entry?.internalLinksCount ?? rep?.internalLinksCount ?? null,
      missingLinks:
        entry?.missingLinksCount ?? rep?.missingInternalLinks.length ?? 0,
      schemaCount: entry?.schemaCount ?? rep?.schemaTypes.length ?? null,
      auditedAt: entry?.auditedAtIso ?? rep?.auditedAtIso ?? "",
    };
  }, [
    activePayload,
    activeHistoryEntry,
    selectedSitemapEntry,
    selectedUrl,
    connectedSiteUrl,
  ]);

  const missingLinksTotal = activePayload?.report?.missingInternalLinks.length ?? 0;

  return (
    <div
      data-testid="studio-onpage-v3-workspace"
      className="space-y-5 text-slate-900 dark:text-slate-100"
    >
      {/* 1. AHREFS-STYLE UNIFIED TOP SEARCH BAR (Single segmented bar, flush alignment) */}
      <section aria-label="Audit page selector">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runUnifiedAudit({ forceRefresh: false });
          }}
          className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm dark:border-white/[0.1] dark:bg-[#181C24] lg:flex-row lg:items-stretch lg:divide-x lg:divide-slate-200 dark:lg:divide-white/[0.08]"
        >
          {/* Left Cap: Locked Domain Pill */}
          <div className="flex items-center gap-2 border-b border-slate-200 px-3.5 py-2.5 text-xs dark:border-white/[0.08] lg:border-b-0">
            <ShieldCheck
              size={14}
              className="shrink-0 text-emerald-500"
              aria-hidden="true"
            />
            <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
              {apexHost || "Not connected"}
            </span>
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-slate-500 dark:bg-white/[0.07] dark:text-slate-400">
              {selectableUrls.length}
            </span>
          </div>

          {/* Center-Left: Searchable Connected Sitemap Page Combobox */}
          <div ref={pickerRef} className="relative min-w-0 flex-1 border-b border-slate-200 dark:border-white/[0.08] lg:border-b-0">
            <button
              type="button"
              aria-expanded={pickerOpen}
              aria-haspopup="listbox"
              onClick={() => setPickerOpen((open) => !open)}
              className="flex h-11 w-full items-center justify-between gap-2 px-3.5 text-left text-xs font-medium text-slate-900 transition hover:bg-slate-50/70 focus:outline-none dark:text-white dark:hover:bg-white/[0.03]"
            >
              <span className="flex min-w-0 items-center gap-2">
                <Globe size={13} className="shrink-0 text-slate-400" aria-hidden="true" />
                <span className="truncate font-mono">
                  {selectedUrl
                    ? formatShortUrlPath(selectedUrl)
                    : "Choose a page from your connected sitemap…"}
                </span>
              </span>
              <ChevronDown
                size={14}
                className={`shrink-0 text-slate-400 transition ${pickerOpen ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>

            {pickerOpen ? (
              <div className="absolute left-0 right-0 z-40 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-white/15 dark:bg-[#181C24]">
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
                    placeholder={`Filter ${selectableUrls.length} synced URLs on ${apexHost}…`}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 focus:border-[#3B5BDB] focus:outline-none dark:border-white/10 dark:bg-[#14171D] dark:text-white"
                  />
                </div>
                <ul
                  role="listbox"
                  className="max-h-72 divide-y divide-slate-100 overflow-y-auto dark:divide-white/[0.05]"
                >
                  {filteredSitemapOptions.length === 0 ? (
                    <li className="px-4 py-4 text-center text-xs text-slate-500">
                      No matching pages in sitemap.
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

          {/* Center-Right: Optional Target Keyword */}
          <div className="border-b border-slate-200 dark:border-white/[0.08] lg:w-64 lg:border-b-0">
            <input
              type="text"
              value={targetKeyword}
              onChange={(e) => setTargetKeyword(e.target.value)}
              placeholder="Target keyword (optional)"
              aria-label="Target keyword"
              className="h-11 w-full bg-transparent px-3.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
            />
          </div>

          {/* Right Cap: Single Primary Analyze Page CTA */}
          <div className="p-1.5">
            <button
              type="submit"
              disabled={isRunningAny || !selectedUrl}
              className="inline-flex h-8 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#3B5BDB] px-5 text-xs font-semibold text-white transition hover:bg-[#364FC7] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#4F6BFF] dark:hover:bg-[#3B5BDB] lg:h-full"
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

      {/* 2. AHREFS-INSPIRED WIDE HORIZONTAL ACTIVE AUDIT CARD + SAVED HISTORY ROWS */}
      {history.length > 0 && activeHistoryEntry ? (
        <section
          aria-label="Audited page overview and history"
          className="space-y-2.5"
        >
          {/* Active Audited Page — Wide Horizontal Data-Dense Ahrefs Card */}
          <div
            data-testid="active-audit-context-bar"
            className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-white/[0.1] dark:bg-[#181C24]"
          >
            {/* Card Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
                    {activeMetrics.title}
                  </h2>
                  <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600 dark:border-white/10 dark:bg-[#14171D] dark:text-slate-300">
                    {activeMetrics.pageType}
                  </span>
                </div>
                <a
                  href={activeMetrics.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 inline-flex max-w-full items-center gap-1 truncate font-mono text-[11px] text-slate-500 hover:text-[#3B5BDB] dark:text-slate-400 dark:hover:text-[#8BA3FF]"
                >
                  <span className="truncate">{activeMetrics.url}</span>
                  <ArrowUpRight size={11} className="shrink-0" />
                </a>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden rounded-md bg-slate-100 px-2.5 py-1 text-[11px] text-slate-600 dark:bg-white/[0.05] dark:text-slate-400 sm:inline-flex sm:items-center sm:gap-1">
                  <Clock size={11} />
                  {activeAuditSource === "restored"
                    ? `Restored · ${formatRelativeAuditTime(activeMetrics.auditedAt)} ($0)`
                    : isRunningAny
                      ? "Live crawl running…"
                      : "Fresh live audit"}
                </span>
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
            </div>

            {/* 6-Column Horizontal Metric Grid (Ahrefs Project Card Style) */}
            <div className="grid grid-cols-2 divide-y divide-slate-200 sm:grid-cols-3 lg:grid-cols-6 lg:divide-x lg:divide-y-0 dark:divide-white/[0.08]">
              {/* Col 1: Health Score w/ Semicircular Arc */}
              <div className="px-4 py-3.5">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Health Score
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <AhrefsHealthArc score={activeMetrics.score} />
                  <span className="text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                    {activeMetrics.score}
                  </span>
                  {typeof activeMetrics.delta === "number" &&
                  activeMetrics.delta !== 0 ? (
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        activeMetrics.delta > 0
                          ? "text-emerald-500"
                          : "text-rose-500"
                      }`}
                    >
                      {activeMetrics.delta > 0
                        ? `+${activeMetrics.delta}`
                        : activeMetrics.delta}
                    </span>
                  ) : null}
                </div>
              </div>

              {/* Col 2: Checks Breakdown */}
              <div className="px-4 py-3.5">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Audit Signals
                </p>
                <div className="mt-1.5 space-y-1 text-xs tabular-nums">
                  <p className="flex items-center justify-between">
                    <span className="text-slate-500">Passed</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      {activeMetrics.passed}
                    </span>
                  </p>
                  <p className="flex items-center justify-between">
                    <span className="text-slate-500">Critical / Review</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      <span className="text-rose-500">{activeMetrics.critical}</span>
                      {" / "}
                      <span className="text-amber-500">{activeMetrics.review}</span>
                    </span>
                  </p>
                </div>
              </div>

              {/* Col 3: Content Depth */}
              <div className="px-4 py-3.5">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Content Depth
                </p>
                <p className="mt-1.5 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                  {activeMetrics.words !== null
                    ? activeMetrics.words.toLocaleString()
                    : "—"}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  crawlable words
                </p>
              </div>

              {/* Col 4: Internal Links & Missing Gaps */}
              <div className="px-4 py-3.5">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Internal Links
                </p>
                <p className="mt-1.5 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                  {activeMetrics.internalLinks !== null
                    ? activeMetrics.internalLinks
                    : "—"}
                </p>
                <button
                  type="button"
                  onClick={() => setReportTab("studio-rewrites")}
                  className="text-[11px] font-medium text-[#3B5BDB] hover:underline dark:text-[#8BA3FF]"
                >
                  {activeMetrics.missingLinks} sitemap gap
                  {activeMetrics.missingLinks === 1 ? "" : "s"} →
                </button>
              </div>

              {/* Col 5: Structured Data */}
              <div className="px-4 py-3.5">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Structured Data
                </p>
                <p className="mt-1.5 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                  {activeMetrics.schemaCount !== null
                    ? activeMetrics.schemaCount
                    : "—"}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  JSON-LD entities
                </p>
              </div>

              {/* Col 6: Target Keyword */}
              <div className="px-4 py-3.5">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Focus Topic
                </p>
                <p className="mt-1.5 truncate text-xs font-semibold text-slate-900 dark:text-white">
                  {targetKeyword ||
                    activePayload?.report?.inferredKeyword ||
                    "Auto-detected"}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {cannibalizationMatches.length > 0
                    ? `${cannibalizationMatches.length} overlap alert(s)`
                    : "No cannibalization"}
                </p>
              </div>
            </div>
          </div>

          {/* Other Saved Audited Pages — Sleek Full-Width Single-Line Rows */}
          {visibleOtherHistory.length > 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5 dark:border-white/[0.08]">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <History size={12} />
                  Other Audited Pages ({visibleOtherHistory.length}) — Click to
                  Restore Instantly
                </span>
                {visibleOtherHistory.length > 3 ? (
                  <button
                    type="button"
                    onClick={() => setShowAllHistoryRows((v) => !v)}
                    className="text-[11px] font-semibold text-[#3B5BDB] hover:underline dark:text-[#8BA3FF]"
                  >
                    {showAllHistoryRows
                      ? "Show fewer"
                      : `Show all ${visibleOtherHistory.length}`}
                  </button>
                ) : null}
              </div>

              <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                {(showAllHistoryRows
                  ? visibleOtherHistory
                  : visibleOtherHistory.slice(0, 3)
                ).map((item) => {
                  const scoreTone =
                    item.overallScore >= 85
                      ? "text-emerald-600 dark:text-emerald-400"
                      : item.overallScore >= 65
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-rose-600 dark:text-rose-400";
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
                      className="group flex cursor-pointer flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs transition hover:bg-slate-50 dark:hover:bg-white/[0.03]"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <span
                          className={`w-10 shrink-0 font-mono text-sm font-bold tabular-nums ${scoreTone}`}
                        >
                          {item.overallScore}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-900 dark:text-white">
                            {item.pageTitle || formatShortUrlPath(item.pageUrl)}
                          </p>
                          <p className="truncate font-mono text-[11px] text-slate-500">
                            {formatShortUrlPath(item.pageUrl)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-[11px] tabular-nums text-slate-500">
                        {typeof item.wordCount === "number" ? (
                          <span className="hidden sm:inline">
                            {item.wordCount.toLocaleString()} words
                          </span>
                        ) : null}
                        <span className="hidden md:inline">
                          {item.criticalCount ?? 0} critical ·{" "}
                          {item.reviewCount ?? 0} review
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={11} />
                          {formatRelativeAuditTime(item.auditedAtIso)}
                        </span>
                        <button
                          type="button"
                          aria-label={`Remove ${formatShortUrlPath(item.pageUrl)} from history`}
                          onClick={(e) => handleRemoveHistoryCard(e, item.pageUrl)}
                          className="rounded p-1 text-slate-400 opacity-0 transition hover:bg-rose-500/10 hover:text-rose-500 group-hover:opacity-100"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          {lockedHistoryCount > 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/35 bg-amber-500/10 px-4 py-2 text-xs text-amber-800 dark:text-amber-200">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Lock size={13} />+{lockedHistoryCount} older audited page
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

      {/* 3. CLEAN UNDERLINE TAB BAR (Separates On-Page Audit from Sitemap Links & AI Rewrites!) */}
      <div className="border-b border-slate-200 dark:border-white/[0.08]">
        <div
          role="tablist"
          aria-label="On-Page SEO Report Views"
          className="flex flex-wrap items-center gap-6"
        >
          <button
            type="button"
            role="tab"
            aria-selected={reportTab === "audit"}
            onClick={() => setReportTab("audit")}
            className={`inline-flex items-center gap-2 border-b-2 pb-3 text-xs font-semibold transition ${
              reportTab === "audit"
                ? "border-[#3B5BDB] text-[#3B5BDB] dark:border-[#4F6BFF] dark:text-white"
                : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            <FileSearch size={14} aria-hidden="true" />
            <span>On-Page Audit</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={reportTab === "studio-rewrites"}
            onClick={() => setReportTab("studio-rewrites")}
            className={`inline-flex items-center gap-2 border-b-2 pb-3 text-xs font-semibold transition ${
              reportTab === "studio-rewrites"
                ? "border-[#3B5BDB] text-[#3B5BDB] dark:border-[#4F6BFF] dark:text-white"
                : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            <Link2 size={14} aria-hidden="true" />
            <span>Sitemap Links &amp; AI Rewrites</span>
            {missingLinksTotal > 0 ? (
              <span className="rounded-full bg-[#3B5BDB]/10 px-2 py-0.5 text-[10px] font-bold tabular-nums text-[#3B5BDB] dark:bg-[#4F6BFF]/20 dark:text-[#8BA3FF]">
                {missingLinksTotal}
              </span>
            ) : null}
          </button>
        </div>
      </div>

      {/* 4. TAB 1: FLAGSHIP ON-PAGE ANALYZER (overflow-visible => ZERO double scrollbars!) */}
      <div
        className={reportTab === "audit" ? "block overflow-visible" : "hidden"}
      >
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

      {/* 5. TAB 2: HIGH-CRAFT EDITORIAL SITEMAP LINKS & AI REWRITES (Flat hairline tables — zero AI slop!) */}
      {reportTab === "studio-rewrites" ? (
        <div
          data-testid="studio-onpage-improve-panel"
          className="space-y-6"
        >
          {!activePayload?.report ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-white/15 dark:bg-[#181C24]">
              <Sparkles
                size={22}
                className="mx-auto text-[#3B5BDB] dark:text-[#4F6BFF]"
              />
              <h3 className="mt-3 text-sm font-semibold">
                Run an Audit to Unlock Sitemap Links &amp; AI Rewrites
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Click Analyze Page above to scan missing sitemap internal links,
                cannibalization overlaps, and page-type-safe copy rewrites.
              </p>
            </div>
          ) : (
            <>
              {/* Section A: Flat Hairline Editorial Rewrite Diff Table */}
              <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Page-Type-Safe Metadata &amp; GEO Rewrite Diff
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Calibrated for {activePayload.report.pageType} intent ·
                      Compare live copy against CTR-optimized proposals.
                    </p>
                  </div>
                  {onOpenInWriter && activePayload.aiPatch ? (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenInWriter(
                          activePayload.aiPatch!.targetKeyword,
                          activePayload.aiPatch!.missingSubtopics,
                          activePayload.report!.pageUrl,
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#364FC7] dark:bg-[#4F6BFF]"
                    >
                      <FilePenLine size={13} aria-hidden="true" />
                      <span>Expand in Content Writer</span>
                    </button>
                  ) : null}
                </div>

                {improveAiLocked ? (
                  <div className="p-5">
                    <StudioUpgradeBlurOverlay
                      title="Unlock Unlimited AI Rewrites & GEO Answer Capsules"
                      description="Upgrade to Pro Creator for copy-ready Meta Titles, Meta Descriptions, H1s, and 50-word GEO capsules on every sitemap URL."
                      badgeText="Pro Creator"
                    />
                  </div>
                ) : activePayload.aiPatch ? (
                  <div className="divide-y divide-slate-200 dark:divide-white/[0.08]">
                    {[
                      {
                        key: "title",
                        label: "Meta Title",
                        targetRange: "48–60 chars",
                        current: activePayload.report.title,
                        proposed: activePayload.aiPatch.recommendedTitle,
                        maxChars: 60,
                      },
                      {
                        key: "desc",
                        label: "Meta Description",
                        targetRange: "135–158 chars",
                        current: activePayload.report.metaDescription,
                        proposed: activePayload.aiPatch.recommendedMetaDescription,
                        maxChars: 158,
                      },
                      {
                        key: "h1",
                        label: "Primary H1",
                        targetRange: "Intent-aligned",
                        current: activePayload.report.currentH1,
                        proposed: activePayload.aiPatch.recommendedH1,
                        maxChars: 90,
                      },
                      {
                        key: "geo",
                        label: "GEO Answer Capsule",
                        targetRange: "40–55 words",
                        current: "",
                        proposed: activePayload.aiPatch.geoAnswerCapsule50Words,
                        maxChars: 420,
                      },
                    ].map((row) => {
                      const len = row.proposed.length;
                      return (
                        <div
                          key={row.key}
                          className="grid gap-4 px-5 py-4 lg:grid-cols-12 lg:items-start"
                        >
                          <div className="lg:col-span-3">
                            <p className="text-xs font-semibold text-slate-900 dark:text-white">
                              {row.label}
                            </p>
                            <p className="mt-0.5 text-[11px] tabular-nums text-slate-500">
                              {len} chars · Target {row.targetRange}
                            </p>
                          </div>

                          <div className="space-y-1.5 lg:col-span-8">
                            {row.current &&
                            row.current.trim().toLowerCase() !==
                              row.proposed.trim().toLowerCase() ? (
                              <p className="text-xs text-slate-500 line-through decoration-rose-400/60">
                                {row.current}
                              </p>
                            ) : null}
                            <p className="text-xs font-medium leading-relaxed text-slate-900 dark:text-white">
                              {row.proposed}
                            </p>
                          </div>

                          <div className="flex lg:col-span-1 lg:justify-end">
                            <button
                              type="button"
                              onClick={() => handleCopyText(row.key, row.proposed)}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/10 dark:text-slate-300"
                            >
                              {copiedKey === row.key ? (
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
                        </div>
                      );
                    })}

                    {/* Missing Subtopics Row */}
                    <div className="grid gap-4 px-5 py-4 lg:grid-cols-12">
                      <div className="lg:col-span-3">
                        <p className="text-xs font-semibold text-slate-900 dark:text-white">
                          Missing Fan-Out Subtopics
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          Recommended H2/FAQ sections
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2 lg:col-span-9">
                        {activePayload.aiPatch.missingSubtopics.map((topic, idx) => (
                          <span
                            key={idx}
                            className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 dark:border-white/10 dark:bg-[#14171D] dark:text-slate-200"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : null}
              </section>

              {/* Section B: Missing Sitemap Internal Links — Crisp Editorial Data Table */}
              <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                <div className="border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Missing Sitemap Internal Link Opportunities
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Topically related URLs from your connected sitemap not yet
                    linked from this page.
                  </p>
                </div>

                {missingLinksPartition.visible.length === 0 ? (
                  <p className="px-5 py-6 text-xs text-slate-500">
                    No obvious missing internal links found across your synced
                    sitemap.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] divide-y divide-slate-200 text-left text-xs dark:divide-white/[0.08]">
                      <thead className="bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:bg-[#14171D] dark:text-slate-400">
                        <tr>
                          <th className="px-5 py-2.5">Suggested Anchor Text</th>
                          <th className="px-4 py-2.5">Target Sitemap URL</th>
                          <th className="px-5 py-2.5 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                        {missingLinksPartition.visible.map((opp, idx) => {
                          const htmlSnippet = `<a href="${opp.targetUrl}">${opp.suggestedAnchor}</a>`;
                          return (
                            <tr
                              key={opp.targetUrl}
                              className="transition hover:bg-slate-50/60 dark:hover:bg-white/[0.02]"
                            >
                              <td className="px-5 py-3 font-semibold text-slate-900 dark:text-white">
                                {opp.suggestedAnchor}
                              </td>
                              <td className="max-w-md truncate px-4 py-3 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                                {opp.targetUrl}
                              </td>
                              <td className="px-5 py-3 text-right">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopyText(`link-${idx}`, htmlSnippet)
                                  }
                                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/10 dark:text-slate-300"
                                >
                                  {copiedKey === `link-${idx}` ? (
                                    <>
                                      <Check size={11} className="text-emerald-500" />
                                      <span>Copied</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy size={11} />
                                      <span>Copy HTML</span>
                                    </>
                                  )}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {missingLinksPartition.lockedCount > 0 ? (
                  <div className="border-t border-slate-200 p-5 dark:border-white/[0.08]">
                    <StudioUpgradeBlurOverlay
                      title="Unlock All Missing Sitemap Internal Links"
                      description="Reveal every unlinked pillar and supporting URL across your sitemap."
                      badgeText="Pro Creator"
                      lockedCount={missingLinksPartition.lockedCount}
                    />
                  </div>
                ) : null}
              </section>

              {/* Section C: Same-Domain Cannibalization Check */}
              <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                  <AlertTriangle size={15} className="text-amber-500" />
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Same-Domain Cannibalization Check
                  </h3>
                </div>
                {cannibalizationMatches.length === 0 ? (
                  <p className="px-5 py-4 text-xs text-emerald-600 dark:text-emerald-400">
                    No competing pages detected in your sitemap for this focus
                    keyword.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                    {cannibalizationMatches.map((match) => (
                      <div
                        key={match.url}
                        className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-900 dark:text-white">
                            {match.title || formatShortUrlPath(match.url)}
                          </p>
                          <p className="truncate font-mono text-[11px] text-slate-500">
                            {match.url}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setReportTab("audit");
                            void runUnifiedAudit({
                              urlOverride: match.url,
                              forceRefresh: false,
                            });
                          }}
                          className="shrink-0 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/10 dark:text-slate-200"
                        >
                          Audit This Page
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
