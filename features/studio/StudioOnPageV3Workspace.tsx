"use client";

import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { invalidateStudioQuotaCache } from "@/lib/billing/use-studio-quota";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock,
  Copy,
  FilePenLine,
  Globe,
  History,
  Loader2,
  Lock,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import AnalyzerClient from "@/features/on-page-analyzer/AnalyzerClient";
import { TransferredToolRuntimeProvider } from "@/lib/tools/TransferredToolRuntimeContext";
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
  readLocalAuditHistory,
  saveLocalAuditSnapshot,
  syncOnPageAuditToCloud,
  type StudioAnalyzerControlProps,
  type StudioAuditHistoryEntry,
} from "@/lib/studio/seo-audit-history";
import type { DeepOnPageDeterministicReport } from "@/lib/studio/on-page-rubric.server";
import type { OnPageAiPatchV2 } from "@/app/api/studio/on-page-v2/route";
import type { OnPageSerpBenchmark } from "@/lib/studio/on-page-serp-benchmark.server";
import Link from "next/link";
import {
  StudioErrorAlert,
  StudioPipelineProgressCard,
  StudioUpgradeBlurOverlay,
  type StudioPipelineStep,
} from "./ui";

export interface SitemapUrlOption {
  url: string;
  title: string;
}

export interface UnifiedOnPageAuditPayload {
  report: DeepOnPageDeterministicReport | null;
  aiPatch: OnPageAiPatchV2 | null;
  serpBenchmark?: OnPageSerpBenchmark | null;
  jsonLdPatch?: string | null;
  auditedPlanTier?: string;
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
  initialAuditUrl?: string;
  initialTargetKeyword?: string;
  userTier?: StudioTierKey;
  /** Exact live plan tier (free | starter | pro | agency | unlimited) for real-time upgrade/downgrade detection */
  currentPlanTier?: string;
  /** True on Free & Starter: locks Live SERP Competitor Benchmark UI with zero background Serper calls */
  serpBenchmarkLocked?: boolean;
  billingEnforced?: boolean;
  freeImprovePreviewsUsed?: number;
  onOpenInWriter?: (keyword: string, subtopics: string[], sourceUrl: string) => void;
}

const FREE_IMPROVE_PREVIEW_LIMIT = 2;
const FREE_VISIBLE_INTERNAL_LINKS = 1;

const ONPAGE_PIPELINE_STEPS: StudioPipelineStep[] = [
  {
    id: "fetch",
    label: "Fetching live page HTML, SERP metadata & headings",
    detail: "Verifying connected domain lock and extracting full DOM hierarchy",
  },
  {
    id: "audit",
    label: "Running 8-category On-Page, Readability & AI Search audit",
    detail: "Scoring search appearance, heading tree, images, schema & GEO signals",
  },
  {
    id: "sitemap-rewrites",
    label: "Computing Sitemap Internal Link gaps & CTR rewrites",
    detail: "Checking same-domain cannibalization and drafting page-type-safe patches",
  },
];

function AhrefsHealthArc({ score }: { score: number }) {
  const clamped = Math.max(0, Math.min(100, score));
  const strokeColor =
    clamped >= 85 ? "#10B981" : clamped >= 65 ? "#F59E0B" : "#F43F5E";
  const radius = 16;
  const circumference = Math.PI * radius;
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
 * Pillar #1 — On-Page AI SEO V3.5 (Ahrefs Master-Detail + Native Sidebar + Shimmer Pipeline Loading).
 */
export function StudioOnPageV3Workspace({
  connectedSiteUrl,
  siteId,
  siteName = "",
  niche = "",
  audience = "",
  sitemapUrls,
  initialAuditUrl = "",
  initialTargetKeyword = "",
  userTier = "free",
  currentPlanTier = "free",
  serpBenchmarkLocked = false,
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

  const [viewMode, setViewMode] = useState<"list" | "detail">("list");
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
  >(() => readLocalAuditHistory("on-page", connectedSiteUrl, siteId));

  const [historyLoading, setHistoryLoading] = useState(Boolean(connectedSiteUrl));

  const latestPayloadRef = useRef<UnifiedOnPageAuditPayload | null>(null);
  latestPayloadRef.current = activePayload;
  const handledDeepLinkRef = useRef<string>("");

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

  useEffect(() => {
    if (!connectedSiteUrl) return;
    const localHistory = readLocalAuditHistory<UnifiedOnPageAuditPayload>(
      "on-page",
      connectedSiteUrl,
      siteId,
    );
    if (localHistory.length > 0) {
      setHistory(localHistory);
      if (!initialAuditUrl) setSelectedUrl(localHistory[0]!.pageUrl);
    } else if (selectableUrls.length > 0 && !initialAuditUrl) {
      setSelectedUrl(selectableUrls[0]!.url);
    }

    let cancelled = false;
    void hydrateOnPageHistoryFromCloud<UnifiedOnPageAuditPayload>({
      connectedSiteUrl,
      siteId,
    }).then((merged) => {
      if (cancelled) return;
      setHistoryLoading(false);
      if (merged.length === 0) return;
      setHistory(merged);
      if (localHistory.length === 0 && merged[0] && !initialAuditUrl) {
        setSelectedUrl(merged[0].pageUrl);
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

  const runUnifiedAudit = useCallback(
    async (opts?: { urlOverride?: string; keywordOverride?: string; forceRefresh?: boolean }) => {
      const candidate = (opts?.urlOverride ?? selectedUrl).trim();
      const effectiveKeyword = (opts?.keywordOverride ?? targetKeyword).trim();
      const check = assertUrlMatchesConnectedSite(candidate, connectedSiteUrl);
      if ("reason" in check) {
        setApiError(check.reason);
        return;
      }

      setApiError("");
      setSelectedUrl(check.normalizedUrl);
      setViewMode("detail");
      setActiveAuditSource("live");
      setImproveLoading(true);
      setTriggerRunId((id) => id + 1);

      try {
        const res = await authorizedWebsiteFetch("/api/studio/on-page-v2", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            url: check.normalizedUrl,
            connectedSiteUrl,
            targetKeyword: effectiveKeyword,
            siteName,
            niche,
            audience,
            forceRefresh: Boolean(opts?.forceRefresh),
            sitemapUrls: sitemapUrls.slice(0, 400),
          }),
        });

        const data = (await res.json()) as {
          ok?: boolean;
          error?: string | { message?: string };
          cached?: boolean;
          usedAi?: boolean;
          auditedPlanTier?: string;
          planTier?: string;
          report?: DeepOnPageDeterministicReport;
          aiPatch?: OnPageAiPatchV2;
          serpBenchmark?: OnPageSerpBenchmark | null;
          jsonLdPatch?: string | null;
        };

        if (!res.ok || !data.ok || !data.report) {
          invalidateStudioQuotaCache();
          const errText =
            typeof data?.error === "string" ? data.error : data?.error?.message;
          setApiError(
            errText ||
              "Could not complete Studio Sitemap & AI Rewrite scan. Retry shortly.",
          );
          return;
        }
        invalidateStudioQuotaCache();

        const resolvedAuditedTier = data.auditedPlanTier || data.planTier || currentPlanTier;
        const mergedPayload: UnifiedOnPageAuditPayload = {
          report: data.report,
          aiPatch: data.aiPatch ?? null,
          serpBenchmark: data.serpBenchmark ?? null,
          jsonLdPatch: data.jsonLdPatch ?? null,
          auditedPlanTier: resolvedAuditedTier,
          analyzerPage: latestPayloadRef.current?.analyzerPage ?? null,
          cached: Boolean(data.cached),
          usedAi: Boolean(data.usedAi),
        };

        setActivePayload(mergedPayload);
        setActiveAuditedAt(data.report.auditedAtIso);

        const saved = saveLocalAuditSnapshot<UnifiedOnPageAuditPayload>({
          pillar: "on-page",
          connectedSiteUrl,
          siteId,
          pageUrl: check.normalizedUrl,
          pageTitle: data.report.title || selectedSitemapEntry?.title || "",
          targetKeyword: effectiveKeyword || data.report.inferredKeyword,
          overallScore: data.report.overallScore,
          criticalCount: data.report.criticalCount,
          reviewCount: data.report.reviewCount,
          passedCount: data.report.passedCount,
          wordCount: data.report.wordCount,
          internalLinksCount: data.report.internalLinksCount,
          missingLinksCount: data.report.missingInternalLinks.length,
          schemaCount: data.report.schemaTypes.length,
          pageType: data.report.pageType,
          auditedPlanTier: resolvedAuditedTier,
          payload: mergedPayload,
        });
        setHistory(saved.history);

        void syncOnPageAuditToCloud({
          siteId,
          pageUrl: check.normalizedUrl,
          targetKeyword: effectiveKeyword || data.report.inferredKeyword,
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

  useEffect(() => {
    if (!connectedSiteUrl || !initialAuditUrl) return;
    const key = `${connectedSiteUrl}|${initialAuditUrl}|${initialTargetKeyword}`;
    if (handledDeepLinkRef.current === key) return;
    const check = assertUrlMatchesConnectedSite(initialAuditUrl, connectedSiteUrl);
    if ("reason" in check) return;
    handledDeepLinkRef.current = key;

    setSelectedUrl(check.normalizedUrl);
    if (initialTargetKeyword) {
      setTargetKeyword(initialTargetKeyword);
    }

    const existing = readLocalAuditHistory<UnifiedOnPageAuditPayload>(
      "on-page",
      connectedSiteUrl,
      siteId,
    ).find(
      (entry) =>
        normalizeHistoryUrl(entry.pageUrl) ===
        normalizeHistoryUrl(check.normalizedUrl),
    );
    if (existing) {
      setActivePayload(existing.payload);
      setActiveAuditSource("restored");
      setActiveAuditedAt(existing.auditedAtIso);
      setViewMode("detail");
    } else {
      void runUnifiedAudit({
        urlOverride: check.normalizedUrl,
        keywordOverride: initialTargetKeyword || undefined,
      });
    }
  }, [connectedSiteUrl, initialAuditUrl, initialTargetKeyword, siteId, runUnifiedAudit]);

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

      const rep = latestPayloadRef.current?.report;
      const saved = saveLocalAuditSnapshot<UnifiedOnPageAuditPayload>({
        pillar: "on-page",
        connectedSiteUrl,
        siteId,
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

  const handleOpenHistoryCard = (
    entry: StudioAuditHistoryEntry<UnifiedOnPageAuditPayload>,
  ) => {
    setApiError("");
    setSelectedUrl(entry.pageUrl);
    setTargetKeyword(entry.targetKeyword || "");
    setActivePayload(entry.payload);
    setActiveAuditSource("restored");
    setActiveAuditedAt(entry.auditedAtIso);
    setViewMode("detail");
  };

  const handleRemoveHistoryCard = (e: React.MouseEvent, pageUrl: string) => {
    e.stopPropagation();
    const remaining = deleteLocalAuditSnapshot<UnifiedOnPageAuditPayload>(
      "on-page",
      connectedSiteUrl,
      pageUrl,
      siteId,
    );
    setHistory(remaining);
    if (normalizeHistoryUrl(pageUrl) === normalizeHistoryUrl(selectedUrl)) {
      setActivePayload(null);
      setActiveAuditSource(null);
      setViewMode("list");
    }
  };

  const handleCopyText = useCallback((key: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    }
  }, []);

  const isRunningAny = analyzerLoading || improveLoading;
  const missingLinksTotal = activePayload?.report?.missingInternalLinks.length ?? 0;

  // Real-time upgrade/downgrade check: if the user is now Pro+ (serpBenchmarkLocked === false),
  // detect whether the currently opened historical snapshot was audited on Free/Starter.
  const activeHistoryItem = useMemo(
    () =>
      history.find(
        (h) => normalizeHistoryUrl(h.pageUrl) === normalizeHistoryUrl(selectedUrl),
      ) || null,
    [history, selectedUrl],
  );
  const snapshotPlanTier =
    activePayload?.auditedPlanTier || activeHistoryItem?.auditedPlanTier;
  const isOutdatedLowerTierAudit =
    !serpBenchmarkLocked &&
    Boolean(activePayload?.report) &&
    !isRunningAny &&
    (snapshotPlanTier === "free" ||
      snapshotPlanTier === "starter" ||
      !activePayload?.serpBenchmark);

  const studioSidebarContent = useMemo(() => {
    if (!activePayload?.report) {
      return (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-white/15 dark:bg-[#181C24]">
          <Sparkles size={20} className="mx-auto text-[#3B5BDB] dark:text-[#4F6BFF]" />
          <p className="mt-2 text-xs text-slate-500">
            Click Re-Audit Live to generate SERP Competitor Gaps, Sitemap Internal Links &amp; AI Rewrites for this page.
          </p>
        </div>
      );
    }

    const rep = activePayload.report;
    const serp = serpBenchmarkLocked ? null : activePayload.serpBenchmark ?? null;
    const approxTitlePx = (txt: string) => Math.round((txt || "").length * 9.4);

    return (
      <div data-testid="studio-onpage-improve-panel" className="space-y-6">
        {/* 1. Live SERP Competitor Benchmark & Missing NLP Terms (Strictly Pro+) */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Live SERP Competitor Benchmark &amp; Missing NLP Terms
                </h3>
                <span className="rounded-full border border-indigo-400/30 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                  Pro+ Live SERP
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Compares your page against live Top-10 Google competitors for semantic NLP gaps &amp; People Also Ask coverage.
              </p>
            </div>
            {!serpBenchmarkLocked && !serp ? (
              <button
                type="button"
                disabled={isRunningAny}
                onClick={() => void runUnifiedAudit({ forceRefresh: true })}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#364FC7] disabled:opacity-50 dark:bg-[#4F6BFF]"
              >
                <RefreshCw size={12} className={isRunningAny ? "animate-spin" : ""} />
                <span>Re-Analyze with Pro</span>
              </button>
            ) : null}
          </div>

          {serpBenchmarkLocked ? (
            <div className="p-5">
              <StudioUpgradeBlurOverlay
                title="Unlock Live SERP Competitor Benchmark & Missing NLP Terms"
                description="Upgrade to Pro to compare your page against live Top-10 Google competitors, uncover missing NLP entities, see unanswered People Also Ask questions, and detect weak forum SERPs."
                badgeText="Pro"
              />
            </div>
          ) : serp ? (
            <div className="space-y-4 p-5 text-xs">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/[0.07] dark:bg-white/[0.02]">
                  <p className="text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
                    Missing NLP Terms
                  </p>
                  <p className="mt-1 text-base font-bold tabular-nums text-rose-600 dark:text-rose-400">
                    {serp.missingNlpTerms.length}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/[0.07] dark:bg-white/[0.02]">
                  <p className="text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
                    Covered NLP Terms
                  </p>
                  <p className="mt-1 text-base font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                    {serp.coveredNlpTerms.length}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/[0.07] dark:bg-white/[0.02]">
                  <p className="text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
                    Avg Competitor Title
                  </p>
                  <p className="mt-1 text-base font-bold tabular-nums text-slate-900 dark:text-white">
                    {serp.competitorTitleAvgLen} chars
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/[0.07] dark:bg-white/[0.02]">
                  <p className="text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
                    Weak SERP Forums
                  </p>
                  <p className="mt-1 text-base font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                    {serp.weakSerpCount} in Top 10
                  </p>
                </div>
              </div>

              {serp.missingNlpTerms.length > 0 ? (
                <div>
                  <p className="mb-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Missing Semantic / NLP Terms (Used by Top-10 Competitors)
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {serp.missingNlpTerms.map((term) => (
                      <span
                        key={term}
                        className="rounded-md border border-rose-300/60 bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                      >
                        + {term}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {serp.coveredNlpTerms.length > 0 ? (
                <div>
                  <p className="mb-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Already Covered on Your Page
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {serp.coveredNlpTerms.map((term) => (
                      <span
                        key={term}
                        className="rounded-md border border-emerald-300/60 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                      >
                        ✓ {term}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {serp.unansweredPaaQuestions.length > 0 ? (
                <div>
                  <p className="mb-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Unanswered Google &ldquo;People Also Ask&rdquo; Questions
                  </p>
                  <ul className="space-y-1.5">
                    {serp.unansweredPaaQuestions.slice(0, 6).map((q, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 rounded-lg border border-slate-200/70 bg-slate-50/50 px-3 py-2 text-[11.5px] text-slate-700 dark:border-white/[0.06] dark:bg-white/[0.02] dark:text-slate-200"
                      >
                        <span className="mt-0.5 font-bold text-indigo-500">?</span>
                        <span>{q}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {serp.topCompetitors.length > 0 ? (
                <div>
                  <p className="mb-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Top-5 Live Competitors for &ldquo;{serp.query}&rdquo;
                  </p>
                  <div className="divide-y divide-slate-100 rounded-lg border border-slate-200/80 dark:divide-white/[0.06] dark:border-white/[0.08]">
                    {serp.topCompetitors.map((comp) => (
                      <a
                        key={comp.url}
                        href={comp.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-3 px-3 py-2 transition hover:bg-slate-50 dark:hover:bg-white/[0.03]"
                      >
                        <div className="min-w-0">
                          <span className="mr-2 font-mono text-[10.5px] font-bold text-slate-400">
                            #{comp.position}
                          </span>
                          <span className="font-medium text-slate-900 dark:text-white">
                            {comp.title}
                          </span>
                          <span className="ml-2 text-[10.5px] text-slate-500">
                            ({comp.domain})
                          </span>
                        </div>
                        <ArrowUpRight size={12} className="shrink-0 text-slate-400" />
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-xs text-slate-500 dark:text-slate-400">
              <span>
                This saved snapshot was captured before Pro Live SERP benchmarking was enabled. Re-analyze now to pull live Top-10 NLP &amp; PAA gaps.
              </span>
            </div>
          )}
        </section>

        {/* 2. Before vs. After Google SERP Snippet Preview */}
        {activePayload.aiPatch && !improveAiLocked ? (
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
            <div className="border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Before vs. After Google SERP Snippet Preview
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Desktop Google title limit is ~580px (~60 chars). Compare your live snippet against the CTR-optimized rewrite.
              </p>
            </div>
            <div className="grid gap-4 p-5 md:grid-cols-2">
              <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-[#11151E]">
                <div className="mb-2 flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
                  <span>Current Live Snippet</span>
                  <span
                    className={
                      approxTitlePx(rep.title) > 580
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-slate-400"
                    }
                  >
                    ~{approxTitlePx(rep.title)}px / 580px
                  </span>
                </div>
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {rep.pageUrl}
                </p>
                <p className="mt-1 line-clamp-1 text-[15px] font-medium text-[#1a0dab] dark:text-[#8ab4f8]">
                  {rep.title || "(Missing title tag)"}
                </p>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {rep.metaDescription || "(Missing meta description)"}
                </p>
              </div>
              <div className="rounded-lg border border-emerald-400/40 bg-emerald-500/[0.04] p-4 dark:border-emerald-500/30 dark:bg-emerald-500/[0.06]">
                <div className="mb-2 flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  <span>Recommended CTR Rewrite</span>
                  <span>~{approxTitlePx(activePayload.aiPatch.recommendedTitle)}px / 580px</span>
                </div>
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {rep.pageUrl}
                </p>
                <p className="mt-1 line-clamp-1 text-[15px] font-medium text-[#1a0dab] dark:text-[#8ab4f8]">
                  {activePayload.aiPatch.recommendedTitle}
                </p>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {activePayload.aiPatch.recommendedMetaDescription}
                </p>
              </div>
            </div>
          </section>
        ) : null}

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Page-Type-Safe Metadata &amp; GEO Rewrites
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Calibrated for {rep.pageType} intent · Compare current copy against CTR-engineered suggestions.
              </p>
            </div>
            {onOpenInWriter && activePayload.aiPatch ? (
              <button
                type="button"
                onClick={() =>
                  onOpenInWriter(
                    activePayload.aiPatch!.targetKeyword,
                    activePayload.aiPatch!.missingSubtopics,
                    rep.pageUrl,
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
                description="Upgrade to Pro for copy-ready Meta Titles, Meta Descriptions, H1s, and 50-word GEO capsules on every sitemap URL."
                badgeText="Pro"
              />
            </div>
          ) : activePayload.aiPatch ? (
            <div className="divide-y divide-slate-200 dark:divide-white/[0.08]">
              {[
                {
                  key: "title",
                  label: "Meta Title",
                  targetRange: "48–60 chars",
                  current: rep.title,
                  proposed: activePayload.aiPatch.recommendedTitle,
                },
                {
                  key: "desc",
                  label: "Meta Description",
                  targetRange: "135–158 chars",
                  current: rep.metaDescription,
                  proposed: activePayload.aiPatch.recommendedMetaDescription,
                },
                {
                  key: "h1",
                  label: "Primary H1",
                  targetRange: "Intent-aligned",
                  current: rep.currentH1,
                  proposed: activePayload.aiPatch.recommendedH1,
                },
                {
                  key: "geo",
                  label: "GEO Answer Capsule",
                  targetRange: "40–55 words",
                  current: "",
                  proposed: activePayload.aiPatch.geoAnswerCapsule50Words,
                },
              ].map((row) => (
                <div
                  key={row.key}
                  className="grid gap-4 px-5 py-4 lg:grid-cols-12 lg:items-start"
                >
                  <div className="lg:col-span-3">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                      {row.label}
                    </p>
                    <p className="mt-0.5 text-[11px] tabular-nums text-slate-500">
                      {row.proposed.length} chars · {row.targetRange}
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
              ))}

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

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
          <div className="border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Missing Sitemap Internal Link Opportunities
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Topically related URLs from your connected sitemap not yet linked from this page.
            </p>
          </div>
          {missingLinksPartition.visible.length === 0 ? (
            <p className="px-5 py-5 text-xs text-slate-500">
              No obvious missing internal links found across your synced sitemap.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] divide-y divide-slate-200 text-left text-xs dark:divide-white/[0.08]">
                <thead className="bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:bg-[#14171D] dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-2.5">Suggested Anchor</th>
                    <th className="px-4 py-2.5">Target Sitemap URL</th>
                    <th className="px-5 py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                  {missingLinksPartition.visible.map((opp, idx) => {
                    const htmlSnippet = `<a href="${opp.targetUrl}">${opp.suggestedAnchor}</a>`;
                    return (
                      <tr key={opp.targetUrl} className="hover:bg-slate-50/60 dark:hover:bg-white/[0.02]">
                        <td className="px-5 py-3">
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {opp.suggestedAnchor}
                          </div>
                          {opp.contextSnippet ? (
                            <p className="mt-1 max-w-md text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                              <span className="font-semibold text-slate-600 dark:text-slate-300">
                                Place in paragraph:{" "}
                              </span>
                              &ldquo;{opp.contextSnippet}&rdquo;
                            </p>
                          ) : null}
                        </td>
                        <td className="max-w-md truncate px-4 py-3 font-mono text-[11px] text-slate-500">
                          {opp.targetUrl}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleCopyText(`link-${idx}`, htmlSnippet)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/10 dark:text-slate-300"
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
                badgeText="Pro"
                lockedCount={missingLinksPartition.lockedCount}
              />
            </div>
          ) : null}
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
          <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
            <AlertTriangle size={15} className="text-amber-500" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Same-Domain Cannibalization Check
            </h3>
          </div>
          {cannibalizationMatches.length === 0 ? (
            <p className="px-5 py-4 text-xs text-emerald-600 dark:text-emerald-400">
              No competing pages detected in your sitemap for this focus keyword.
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
                    onClick={() =>
                      void runUnifiedAudit({
                        urlOverride: match.url,
                        forceRefresh: false,
                      })
                    }
                    className="shrink-0 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/10 dark:text-slate-200"
                  >
                    Audit This Page
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 1-Click Copy-Paste JSON-LD Schema Patch */}
        {activePayload.jsonLdPatch && !improveAiLocked ? (
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  1-Click Copy-Paste Schema JSON-LD Patch
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Pre-built {rep.pageType === "blog" ? "Article" : "WebPage"} + BreadcrumbList + FAQPage structured data ready for your page &lt;head&gt;.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopyText("jsonld-patch", activePayload.jsonLdPatch!)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
              >
                {copiedKey === "jsonld-patch" ? (
                  <>
                    <Check size={12} className="text-emerald-500" />
                    <span>Copied JSON-LD</span>
                  </>
                ) : (
                  <>
                    <Copy size={12} />
                    <span>Copy JSON-LD</span>
                  </>
                )}
              </button>
            </div>
            <pre className="max-h-56 overflow-auto bg-slate-950 p-4 font-mono text-[11px] leading-relaxed text-slate-200">
              {activePayload.jsonLdPatch}
            </pre>
          </section>
        ) : null}

        {/* Clean Cross-Link to Technical SEO for Core Web Vitals & Page Speed */}
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-5 py-3.5 dark:border-white/[0.08] dark:bg-white/[0.02]">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-900 dark:text-white">
              Need Core Web Vitals (LCP, CLS, INP) &amp; Technical Speed Diagnostics?
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Core Web Vitals, robots.txt, crawlability, and technical site health live in your Technical SEO workspace.
            </p>
          </div>
          <Link
            href={`/studio/technical?url=${encodeURIComponent(rep.pageUrl)}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/15 dark:bg-white/[0.05] dark:text-slate-200"
          >
            <span>Open Technical SEO</span>
            <ArrowRight size={12} />
          </Link>
        </section>
      </div>
    );
  }, [
    activePayload,
    improveAiLocked,
    serpBenchmarkLocked,
    isRunningAny,
    missingLinksPartition,
    cannibalizationMatches,
    copiedKey,
    onOpenInWriter,
    handleCopyText,
    runUnifiedAudit,
  ]);

  const studioControl = useMemo<StudioAnalyzerControlProps>(
    () => ({
      hideInputCard: true,
      controlledUrl: selectedUrl || connectedSiteUrl,
      controlledKeyword: targetKeyword,
      triggerRunId,
      restoredPage: activePayload?.analyzerPage ?? null,
      studioSidebarItem: {
        id: "studio-sitemap-rewrites",
        label: "Sitemap & AI Rewrites",
        badge: missingLinksTotal > 0 ? String(missingLinksTotal) : undefined,
        content: studioSidebarContent,
      },
      onPageAudited: handleAnalyzerCompleted,
      onLoadingChange: setAnalyzerLoading,
    }),
    [
      selectedUrl,
      connectedSiteUrl,
      targetKeyword,
      triggerRunId,
      activePayload?.analyzerPage,
      missingLinksTotal,
      studioSidebarContent,
      handleAnalyzerCompleted,
    ],
  );

  return (
    <div
      data-testid="studio-onpage-v3-workspace"
      className="space-y-5 text-slate-900 dark:text-slate-100"
    >
      {viewMode === "list" ? (
        <>
          <section aria-label="Audit a new page from sitemap">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void runUnifiedAudit({ forceRefresh: false });
              }}
              className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm dark:border-white/[0.1] dark:bg-[#181C24] lg:flex-row lg:items-stretch lg:divide-x lg:divide-slate-200 dark:lg:divide-white/[0.08]"
            >
              <div className="flex items-center gap-2 border-b border-slate-200 px-3.5 py-2.5 text-xs dark:border-white/[0.08] lg:border-b-0">
                <ShieldCheck size={14} className="shrink-0 text-emerald-500" />
                <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {apexHost || "Not connected"}
                </span>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-slate-500 dark:bg-white/[0.07] dark:text-slate-400">
                  {selectableUrls.length}
                </span>
              </div>

              <div
                ref={pickerRef}
                className="relative min-w-0 flex-1 border-b border-slate-200 dark:border-white/[0.08] lg:border-b-0"
              >
                <button
                  type="button"
                  aria-expanded={pickerOpen}
                  aria-haspopup="listbox"
                  onClick={() => setPickerOpen((open) => !open)}
                  className="flex h-11 w-full items-center justify-between gap-2 px-3.5 text-left text-xs font-medium text-slate-900 transition hover:bg-slate-50/70 focus:outline-none dark:text-white dark:hover:bg-white/[0.03]"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <Globe size={13} className="shrink-0 text-slate-400" />
                    <span className="truncate font-mono">
                      {selectedUrl
                        ? formatShortUrlPath(selectedUrl)
                        : "Choose a page from your connected sitemap…"}
                    </span>
                  </span>
                  <ChevronDown
                    size={14}
                    className={`shrink-0 text-slate-400 transition ${pickerOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {pickerOpen ? (
                  <div className="absolute left-0 right-0 z-40 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-white/15 dark:bg-[#181C24]">
                    <div className="relative border-b border-slate-200 p-2 dark:border-white/[0.08]">
                      <Search
                        size={13}
                        className="pointer-events-none absolute left-4 top-4 text-slate-400"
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
                        filteredSitemapOptions.map((opt) => (
                          <li key={opt.url}>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedUrl(opt.url);
                                setPickerOpen(false);
                                setPickerSearch("");
                              }}
                              className="flex w-full flex-col px-3.5 py-2 text-left transition hover:bg-slate-50 dark:hover:bg-white/[0.04]"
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
                        ))
                      )}
                    </ul>
                  </div>
                ) : null}
              </div>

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

              <div className="p-1.5">
                <button
                  type="submit"
                  disabled={isRunningAny || !selectedUrl}
                  className="inline-flex h-8 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#3B5BDB] px-5 text-xs font-semibold text-white transition hover:bg-[#364FC7] disabled:opacity-50 dark:bg-[#4F6BFF] dark:hover:bg-[#3B5BDB] lg:h-full"
                >
                  {isRunningAny ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Analyzing…</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={14} />
                      <span>Analyze Page</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {isOutdatedLowerTierAudit ? (
            <div
              data-testid="outdated-tier-audit-banner"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-400/35 bg-indigo-500/[0.08] px-4 py-3 text-xs text-indigo-900 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200"
            >
              <div className="flex min-w-0 items-center gap-2">
                <Sparkles size={14} className="shrink-0 text-indigo-500 dark:text-indigo-300" />
                <span>
                  This audit was saved on{" "}
                  <strong className="capitalize">
                    {snapshotPlanTier || "a previous"} plan
                  </strong>{" "}
                  and does not include Pro Live SERP Competitor NLP gaps or People Also Ask analysis. Re-analyze now to unlock full Pro intelligence.
                </span>
              </div>
              <button
                type="button"
                disabled={isRunningAny}
                onClick={() => void runUnifiedAudit({ forceRefresh: true })}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
              >
                <RefreshCw size={12} className={isRunningAny ? "animate-spin" : ""} />
                <span>Re-Analyze with Pro</span>
              </button>
            </div>
          ) : null}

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

          <section
            data-testid="audited-pages-history-list"
            aria-label="Audited Pages History"
            className="space-y-3"
          >
            <div className="flex items-center justify-between px-0.5">
              <div className="flex items-center gap-2">
                <History size={15} className="text-[#3B5BDB] dark:text-[#4F6BFF]" />
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Audited Pages ({history.length})
                </h2>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Click any card to open its full On-Page Audit instantly ($0)
              </span>
            </div>

            {historyLoading && visibleHistory.length === 0 ? (
              <div role="status" aria-label="Loading audit history" className="h-24 rounded-xl bg-slate-100 motion-safe:animate-pulse dark:bg-white/[0.04]" />
            ) : visibleHistory.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-white/15 dark:bg-[#181C24]">
                <Sparkles
                  size={24}
                  className="mx-auto text-[#3B5BDB] dark:text-[#4F6BFF]"
                />
                <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                  No Audited Pages Yet
                </h3>
                <p className="mx-auto mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                  Choose any URL from your connected sitemap above and click{" "}
                  <strong>Analyze Page</strong>. Every audited page saves here as an
                  instant-open project card.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {visibleHistory.map((item) => {
                  const rep = item.payload?.report;
                  const words = item.wordCount ?? rep?.wordCount ?? null;
                  const internalLinks =
                    item.internalLinksCount ?? rep?.internalLinksCount ?? null;
                  const missingLinks =
                    item.missingLinksCount ??
                    rep?.missingInternalLinks?.length ??
                    0;
                  const schemaCount =
                    item.schemaCount ?? rep?.schemaTypes?.length ?? null;
                  const passed = item.passedCount ?? rep?.passedCount ?? 0;
                  const critical = item.criticalCount ?? rep?.criticalCount ?? 0;
                  const review = item.reviewCount ?? rep?.reviewCount ?? 0;
                  const pageType = item.pageType ?? rep?.pageType ?? "page";

                  return (
                    <article
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleOpenHistoryCard(item)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleOpenHistoryCard(item);
                        }
                      }}
                      className="group cursor-pointer rounded-xl border border-slate-200 bg-white shadow-sm transition hover:border-[#3B5BDB]/60 dark:border-white/[0.1] dark:bg-[#181C24] dark:hover:border-[#4F6BFF]/60"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="truncate text-sm font-semibold tracking-tight text-slate-900 group-hover:text-[#3B5BDB] dark:text-white dark:group-hover:text-[#8BA3FF]">
                              {item.pageTitle ||
                                rep?.title ||
                                formatShortUrlPath(item.pageUrl)}
                            </h3>
                            <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600 dark:border-white/10 dark:bg-[#14171D] dark:text-slate-300">
                              {pageType}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            {item.pageUrl}
                          </p>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                            <Clock size={11} />
                            {formatRelativeAuditTime(item.auditedAtIso)}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition group-hover:border-[#3B5BDB] group-hover:text-[#3B5BDB] dark:border-white/10 dark:bg-[#14171D] dark:text-slate-200 dark:group-hover:border-[#4F6BFF] dark:group-hover:text-[#8BA3FF]">
                            <span>Open Audit</span>
                            <ArrowRight size={12} />
                          </span>
                          <button
                            type="button"
                            aria-label={`Remove ${formatShortUrlPath(item.pageUrl)} from history`}
                            onClick={(e) => handleRemoveHistoryCard(e, item.pageUrl)}
                            className="rounded-md p-1.5 text-slate-400 opacity-0 transition hover:bg-rose-500/10 hover:text-rose-500 group-hover:opacity-100"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 divide-y divide-slate-200 sm:grid-cols-3 lg:grid-cols-6 lg:divide-x lg:divide-y-0 dark:divide-white/[0.08]">
                        <div className="px-4 py-3.5">
                          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            Health Score
                          </p>
                          <div className="mt-1.5 flex items-center gap-2">
                            <AhrefsHealthArc score={item.overallScore} />
                            <span className="text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                              {item.overallScore}
                            </span>
                            {typeof item.scoreDelta === "number" &&
                            item.scoreDelta !== 0 ? (
                              <span
                                className={`text-xs font-semibold tabular-nums ${
                                  item.scoreDelta > 0
                                    ? "text-emerald-500"
                                    : "text-rose-500"
                                }`}
                              >
                                {item.scoreDelta > 0
                                  ? `+${item.scoreDelta}`
                                  : item.scoreDelta}
                              </span>
                            ) : null}
                          </div>
                        </div>

                        <div className="px-4 py-3.5">
                          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            Audit Signals
                          </p>
                          <div className="mt-1.5 space-y-1 text-xs tabular-nums">
                            <p className="flex items-center justify-between">
                              <span className="text-slate-500">Passed</span>
                              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                {passed}
                              </span>
                            </p>
                            <p className="flex items-center justify-between">
                              <span className="text-slate-500">Critical / Review</span>
                              <span className="font-semibold">
                                <span className="text-rose-500">{critical}</span>
                                {" / "}
                                <span className="text-amber-500">{review}</span>
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="px-4 py-3.5">
                          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            Content Depth
                          </p>
                          <p className="mt-1.5 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                            {words !== null ? words.toLocaleString() : "—"}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            crawlable words
                          </p>
                        </div>

                        <div className="px-4 py-3.5">
                          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            Internal Links
                          </p>
                          <p className="mt-1.5 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                            {internalLinks !== null ? internalLinks : "—"}
                          </p>
                          <p className="text-[11px] font-medium text-[#3B5BDB] dark:text-[#8BA3FF]">
                            {missingLinks} sitemap gap{missingLinks === 1 ? "" : "s"}
                          </p>
                        </div>

                        <div className="px-4 py-3.5">
                          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            Structured Data
                          </p>
                          <p className="mt-1.5 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                            {schemaCount !== null ? schemaCount : "—"}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            JSON-LD entities
                          </p>
                        </div>

                        <div className="px-4 py-3.5">
                          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            Focus Topic
                          </p>
                          <p className="mt-1.5 truncate text-xs font-semibold text-slate-900 dark:text-white">
                            {item.targetKeyword ||
                              rep?.inferredKeyword ||
                              "Auto-detected"}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                            Cached snapshot
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {lockedHistoryCount > 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Lock size={13} />+{lockedHistoryCount} older audited page
                  {lockedHistoryCount === 1 ? "" : "s"} locked on Free plan
                </span>
                <a
                  href="/pricing"
                  className="rounded-md bg-amber-500 px-3 py-1 text-[11px] font-semibold text-slate-950 hover:bg-amber-400"
                >
                  Unlock Unlimited History
                </a>
              </div>
            ) : null}
          </section>
        </>
      ) : (
        <div
          data-testid="active-audit-detail-view"
          className="space-y-4 overflow-visible"
        >
          <div
            data-testid="active-audit-context-bar"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-white/[0.08] dark:bg-[#181C24]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/10 dark:bg-[#14171D] dark:text-slate-200 dark:hover:border-[#4F6BFF]"
              >
                <ArrowLeft size={13} />
                <span>All Audited Pages ({history.length})</span>
              </button>

              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                  {activePayload?.report?.title ||
                    selectedSitemapEntry?.title ||
                    formatShortUrlPath(selectedUrl)}
                </p>
                <a
                  href={selectedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex max-w-full items-center gap-1 truncate font-mono text-[11px] text-slate-500 hover:text-[#3B5BDB] dark:text-slate-400"
                >
                  <span className="truncate">{selectedUrl}</span>
                  <ArrowUpRight size={10} className="shrink-0" />
                </a>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="hidden text-[11px] text-slate-500 dark:text-slate-400 sm:inline-flex sm:items-center sm:gap-1">
                <Clock size={11} />
                {activeAuditSource === "restored"
                  ? `Restored · ${formatRelativeAuditTime(activeAuditedAt)} ($0)`
                  : isRunningAny
                    ? "Running live audit…"
                    : "Fresh live audit"}
              </span>
              <button
                type="button"
                disabled={isRunningAny}
                onClick={() => void runUnifiedAudit({ forceRefresh: true })}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#3B5BDB] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#364FC7] disabled:opacity-50 dark:bg-[#4F6BFF]"
              >
                <RefreshCw
                  size={12}
                  className={isRunningAny ? "animate-spin" : ""}
                />
                <span>Re-Audit Live</span>
              </button>
            </div>
          </div>

          {isOutdatedLowerTierAudit ? (
            <div
              data-testid="outdated-tier-audit-banner"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-400/35 bg-indigo-500/[0.08] px-4 py-3 text-xs text-indigo-900 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200"
            >
              <div className="flex min-w-0 items-center gap-2">
                <Sparkles size={14} className="shrink-0 text-indigo-500 dark:text-indigo-300" />
                <span>
                  This audit was saved on{" "}
                  <strong className="capitalize">
                    {snapshotPlanTier || "a previous"} plan
                  </strong>{" "}
                  and does not include Pro Live SERP Competitor NLP gaps or People Also Ask analysis. Re-analyze now to unlock full Pro intelligence.
                </span>
              </div>
              <button
                type="button"
                disabled={isRunningAny}
                onClick={() => void runUnifiedAudit({ forceRefresh: true })}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
              >
                <RefreshCw size={12} className={isRunningAny ? "animate-spin" : ""} />
                <span>Re-Analyze with Pro</span>
              </button>
            </div>
          ) : null}

          {apiError ? (
            <StudioErrorAlert
              code="UPSTREAM_UNAVAILABLE"
              message={apiError}
              retryable
              onRetry={() => void runUnifiedAudit({ forceRefresh: true })}
            />
          ) : null}

          {/* RICH SHIMMER & STEP-BY-STEP PIPELINE LOADING STATE (On Analyze Page & Re-Audit Live!) */}
          {isRunningAny ? (
            <StudioPipelineProgressCard
              title="Running Full On-Page AI SEO & Sitemap Audit"
              subtitle={`Analyzing ${formatShortUrlPath(selectedUrl || connectedSiteUrl)}`}
              steps={ONPAGE_PIPELINE_STEPS}
              skeletonRows={5}
            />
          ) : null}

          {/* Keep AnalyzerClient mounted while loading so its live fetch completes cleanly */}
          <div
            className={
              isRunningAny
                ? "hidden"
                : "studio-onpage-single-scroll overflow-visible"
            }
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
        </div>
      )}
    </div>
  );
}
