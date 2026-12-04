"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  Clock,
  Copy,
  FilePenLine,
  History,
  Link2,
  Lock,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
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
  formatRelativeAuditTime,
  formatShortUrlPath,
  hydrateOnPageHistoryFromCloud,
  normalizeHistoryUrl,
  partitionVisibleHistory,
  readLastAuditedUrl,
  readLocalAuditHistory,
  saveLocalAuditSnapshot,
  syncOnPageAuditToCloud,
  type StudioAuditHistoryEntry,
} from "@/lib/studio/seo-audit-history";
import type { DeepOnPageDeterministicReport } from "@/lib/studio/on-page-rubric.server";
import type { OnPageAiPatchV2 } from "@/app/api/studio/on-page-v2/route";
import { StudioErrorAlert, StudioUpgradeBlurOverlay } from "./ui";

export interface SitemapUrlOption {
  url: string;
  title: string;
}

export interface OnPageImproveSnapshot {
  report: DeepOnPageDeterministicReport | null;
  aiPatch: OnPageAiPatchV2 | null;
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
  /** Stays false until live Stripe/Paddle webhooks + STUDIO_BILLING_ENFORCEMENT=true are enabled */
  billingEnforced?: boolean;
  /** Lifetime Improve AI previews already consumed on Free tier */
  freeImprovePreviewsUsed?: number;
  onOpenInWriter?: (keyword: string, subtopics: string[], sourceUrl: string) => void;
}

const FREE_IMPROVE_PREVIEW_LIMIT = 2;
const FREE_VISIBLE_INTERNAL_LINKS = 1;

/**
 * Pillar #1 — On-Page AI SEO V3 Workspace (/studio/on-page).
 *
 * Architectural pillars:
 * 1. Reuses the real flagship `features/on-page-analyzer/AnalyzerClient.tsx` directly inside
 *    Studio (zero watered-down clone, full 8-section left sub-nav, SERP preview, heading tree,
 *    readability, alt editor, structured data, AI search review).
 * 2. Wraps it with Studio-exclusive upgrades:
 *    - Strict Same-Domain Connected Sitemap URL Dropdown (`assertUrlMatchesConnectedSite`)
 *    - Auto-Restore Last Audited URL on visit (never blank!) + Clickable Audit History Cards
 *      (<50ms cached restore at $0 cost) + dedicated `Re-Audit Live` button
 *    - Clean separation between the `Audit` view and the `Studio Improve` tab (Sitemap Missing
 *      Internal Links, Cannibalization Guard, Page-Type-Safe AI Rewrites, 1-click Expand in Writer)
 *    - Ready for Free vs. Paid Warm Amber `StudioUpgradeBlurOverlay` gating.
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

  const [activeTab, setActiveTab] = useState<"analyzer" | "improve">("analyzer");
  const [selectedUrl, setSelectedUrl] = useState<string>("");
  const [urlFilter, setUrlFilter] = useState<string>("");
  const [targetKeyword, setTargetKeyword] = useState<string>("");
  const [domainError, setDomainError] = useState<string>("");
  const [apiError, setApiError] = useState<string>("");
  const [loadingImprove, setLoadingImprove] = useState<boolean>(false);
  const [activeSnapshot, setActiveSnapshot] =
    useState<OnPageImproveSnapshot | null>(null);
  const [history, setHistory] = useState<
    StudioAuditHistoryEntry<OnPageImproveSnapshot>[]
  >([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [analyzerMountKey, setAnalyzerMountKey] = useState<number>(0);

  // 1. Auto-Restore Last Audited URL + Hydrate Clickable Audit History Cards on mount
  useEffect(() => {
    if (!connectedSiteUrl) return;
    const localHistory = readLocalAuditHistory<OnPageImproveSnapshot>(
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
        if (matched.payload?.report) {
          setActiveSnapshot(matched.payload);
        }
      }
    } else if (lastUrl) {
      setSelectedUrl(lastUrl);
    } else if (sitemapUrls.length > 0) {
      setSelectedUrl(sitemapUrls[0]!.url);
    } else {
      setSelectedUrl(connectedSiteUrl);
    }

    let cancelled = false;
    void hydrateOnPageHistoryFromCloud<OnPageImproveSnapshot>({
      connectedSiteUrl,
      siteId,
    }).then((merged) => {
      if (cancelled || merged.length === 0) return;
      setHistory(merged);
      if (localHistory.length === 0 && merged[0]) {
        setSelectedUrl(merged[0].pageUrl);
        setTargetKeyword(merged[0].targetKeyword || "");
        if (merged[0].payload?.report) {
          setActiveSnapshot(merged[0].payload);
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [connectedSiteUrl, siteId, sitemapUrls]);

  const filteredSitemapUrls = useMemo(() => {
    const q = urlFilter.trim().toLowerCase();
    if (!q) return sitemapUrls.slice(0, 150);
    return sitemapUrls
      .filter(
        (u) =>
          u.url.toLowerCase().includes(q) || u.title.toLowerCase().includes(q),
      )
      .slice(0, 150);
  }, [sitemapUrls, urlFilter]);

  // Keyword Cannibalization Guard across synced sitemap URLs
  const cannibalizationMatches = useMemo(() => {
    const kw = (
      targetKeyword ||
      activeSnapshot?.report?.inferredKeyword ||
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
  }, [targetKeyword, activeSnapshot, sitemapUrls, selectedUrl]);

  // Free vs. Paid gating calculations (active only when billingEnforced=true on free tier)
  const isFreeGated = billingEnforced && userTier === "free";
  const improveAiLocked =
    isFreeGated && freeImprovePreviewsUsed >= FREE_IMPROVE_PREVIEW_LIMIT;

  const { visible: visibleHistory, lockedCount: lockedHistoryCount } = useMemo(
    () => partitionVisibleHistory(history, userTier, billingEnforced),
    [history, userTier, billingEnforced],
  );

  const missingLinksPartition = useMemo(() => {
    const links = activeSnapshot?.report?.missingInternalLinks ?? [];
    if (!isFreeGated) return { visible: links, lockedCount: 0 };
    return partitionVisibleAndLocked(links, FREE_VISIBLE_INTERNAL_LINKS);
  }, [activeSnapshot, isFreeGated]);

  const runStudioImproveAudit = useCallback(
    async (opts?: { urlOverride?: string; forceRefresh?: boolean }) => {
      const candidate = (opts?.urlOverride ?? selectedUrl).trim();
      const check = assertUrlMatchesConnectedSite(candidate, connectedSiteUrl);
      if ("reason" in check) {
        setDomainError(check.reason);
        return;
      }
      setDomainError("");
      setApiError("");
      setLoadingImprove(true);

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
              "Could not complete Studio On-Page Improve scan. Retry shortly.",
          );
          return;
        }

        const snapshot: OnPageImproveSnapshot = {
          report: data.report,
          aiPatch: data.aiPatch ?? null,
          cached: Boolean(data.cached),
          usedAi: Boolean(data.usedAi),
        };

        setActiveSnapshot(snapshot);
        setSelectedUrl(check.normalizedUrl);

        const saved = saveLocalAuditSnapshot<OnPageImproveSnapshot>({
          pillar: "on-page",
          connectedSiteUrl,
          pageUrl: check.normalizedUrl,
          targetKeyword: targetKeyword.trim() || data.report.inferredKeyword,
          overallScore: data.report.overallScore,
          pageType: data.report.pageType,
          summaryLabel: `${data.report.passedCount} passed · ${data.report.criticalCount} critical`,
          payload: snapshot,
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
        setApiError("Network error while running Studio On-Page Improve scan.");
      } finally {
        setLoadingImprove(false);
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
    ],
  );

  // Instant (<50ms, $0 API cost) restore from Audit History Card
  const handleSelectHistoryCard = (
    entry: StudioAuditHistoryEntry<OnPageImproveSnapshot>,
  ) => {
    setDomainError("");
    setApiError("");
    setSelectedUrl(entry.pageUrl);
    setTargetKeyword(entry.targetKeyword || "");
    if (entry.payload?.report) {
      setActiveSnapshot(entry.payload);
    }
    setAnalyzerMountKey((k) => k + 1);
  };

  const handleCopyText = (key: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    }
  };

  const handleUrlInputChange = (nextUrl: string) => {
    setSelectedUrl(nextUrl);
    if (!nextUrl.trim()) {
      setDomainError("");
      return;
    }
    const check = assertUrlMatchesConnectedSite(nextUrl, connectedSiteUrl);
    if ("reason" in check) {
      setDomainError(check.reason);
    } else {
      setDomainError("");
    }
  };

  return (
    <div
      data-testid="studio-onpage-v3-workspace"
      className="space-y-5 text-slate-900 dark:text-slate-100"
    >
      {/* 1. Studio Connected-Domain Sitemap Command Bar */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/[0.08] dark:bg-[#181C24] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3.5 dark:border-white/[0.08]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              <ShieldCheck size={13} aria-hidden="true" />
              <span>Domain Locked: {apexHost || "Not connected"}</span>
            </span>
            <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium tabular-nums text-slate-600 dark:border-white/10 dark:bg-[#14171D] dark:text-slate-300">
              {sitemapUrls.length.toLocaleString()} sitemap URLs synced
            </span>
          </div>

          {/* Clean 2-Mode Switcher: Flagship Analyzer vs Studio Improve */}
          <div
            role="tablist"
            aria-label="On-Page SEO workspace mode"
            className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-white/10 dark:bg-[#14171D]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "analyzer"}
              onClick={() => setActiveTab("analyzer")}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === "analyzer"
                  ? "bg-[#3B5BDB] text-white shadow-sm dark:bg-[#4F6BFF]"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              Audit Analyzer
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "improve"}
              onClick={() => {
                setActiveTab("improve");
                if (!activeSnapshot && selectedUrl && !loadingImprove) {
                  void runStudioImproveAudit();
                }
              }}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === "improve"
                  ? "bg-[#3B5BDB] text-white shadow-sm dark:bg-[#4F6BFF]"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              <Sparkles size={12} aria-hidden="true" />
              <span>Studio Improve</span>
              {activeSnapshot?.report?.missingInternalLinks.length ? (
                <span className="rounded bg-white/20 px-1.5 py-0.5 text-[10px] tabular-nums">
                  {activeSnapshot.report.missingInternalLinks.length}
                </span>
              ) : null}
            </button>
          </div>
        </div>

        {/* Sitemap Dropdown + Target Keyword + Re-Audit Live */}
        <div className="mt-4 grid gap-3 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Select Page from Connected Sitemap
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              {sitemapUrls.length > 0 ? (
                <select
                  aria-label="Connected sitemap URL"
                  value={
                    sitemapUrls.some((s) => s.url === selectedUrl)
                      ? selectedUrl
                      : ""
                  }
                  onChange={(e) => {
                    if (e.target.value) {
                      handleUrlInputChange(e.target.value);
                      setAnalyzerMountKey((k) => k + 1);
                    }
                  }}
                  className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 focus:border-[#3B5BDB] focus:outline-none dark:border-white/10 dark:bg-[#14171D] dark:text-white dark:focus:border-[#4F6BFF]"
                >
                  <option value="">Choose from {sitemapUrls.length} synced URLs…</option>
                  {filteredSitemapUrls.map((entry) => (
                    <option key={entry.url} value={entry.url}>
                      {formatShortUrlPath(entry.url)}
                      {entry.title ? ` — ${entry.title.slice(0, 52)}` : ""}
                    </option>
                  ))}
                </select>
              ) : null}
              <input
                type="text"
                value={selectedUrl}
                onChange={(e) => handleUrlInputChange(e.target.value)}
                placeholder={`https://${apexHost || "yourdomain.com"}/page-path`}
                aria-label="Target page URL on connected domain"
                className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-[#3B5BDB] focus:outline-none dark:border-white/10 dark:bg-[#14171D] dark:text-white dark:focus:border-[#4F6BFF]"
              />
            </div>
            {sitemapUrls.length > 20 ? (
              <div className="relative mt-2">
                <Search
                  size={12}
                  className="pointer-events-none absolute left-2.5 top-2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={urlFilter}
                  onChange={(e) => setUrlFilter(e.target.value)}
                  placeholder="Filter sitemap dropdown by path or title…"
                  className="w-full rounded-md border border-slate-200/80 bg-slate-50/70 py-1 pl-7 pr-2.5 text-[11px] text-slate-700 focus:border-[#3B5BDB] focus:outline-none dark:border-white/[0.08] dark:bg-[#14171D]/80 dark:text-slate-200"
                />
              </div>
            ) : null}
          </div>

          <div className="lg:col-span-3">
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Target Keyword (Optional)
            </label>
            <input
              type="text"
              value={targetKeyword}
              onChange={(e) => setTargetKeyword(e.target.value)}
              placeholder="e.g. ai seo analyzer"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#3B5BDB] focus:outline-none dark:border-white/10 dark:bg-[#14171D] dark:text-white dark:focus:border-[#4F6BFF]"
            />
          </div>

          <div className="flex items-end gap-2 lg:col-span-3">
            <button
              type="button"
              disabled={loadingImprove || Boolean(domainError) || !selectedUrl}
              onClick={() => {
                setActiveTab("improve");
                void runStudioImproveAudit({ forceRefresh: false });
              }}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#364FC7] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#4F6BFF] dark:hover:bg-[#3B5BDB]"
            >
              <Sparkles size={13} aria-hidden="true" />
              <span>{loadingImprove ? "Scanning…" : "Run Improve"}</span>
            </button>
            <button
              type="button"
              disabled={loadingImprove || Boolean(domainError) || !selectedUrl}
              onClick={() => void runStudioImproveAudit({ forceRefresh: true })}
              title="Bypass cache and re-crawl live HTML now"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-[#14171D] dark:text-slate-200 dark:hover:border-[#4F6BFF]"
            >
              <RefreshCw
                size={13}
                className={loadingImprove ? "motion-safe:animate-spin" : ""}
                aria-hidden="true"
              />
              <span>Re-Audit Live</span>
            </button>
          </div>
        </div>

        {domainError ? (
          <p
            role="alert"
            className="mt-3 flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300"
          >
            <AlertTriangle size={14} className="shrink-0" aria-hidden="true" />
            <span>{domainError}</span>
          </p>
        ) : null}

        {apiError ? (
          <div className="mt-3">
            <StudioErrorAlert
              code="UPSTREAM_UNAVAILABLE"
              message={apiError}
              retryable
              onRetry={() => void runStudioImproveAudit({ forceRefresh: true })}
            />
          </div>
        ) : null}

        {loadingImprove ? (
          <div
            role="status"
            className="mt-3 flex items-center gap-2.5 rounded-lg border border-[#3B5BDB]/25 bg-[#3B5BDB]/5 px-3.5 py-2.5 text-xs text-slate-700 dark:border-[#4F6BFF]/30 dark:bg-[#4F6BFF]/10 dark:text-slate-200"
          >
            <RefreshCw
              size={14}
              className="shrink-0 text-[#3B5BDB] motion-safe:animate-spin dark:text-[#4F6BFF]"
              aria-hidden="true"
            />
            <span>
              Crawling live HTML, checking sitemap internal link gaps, and building
              your page-type-safe Studio Improve patch…
            </span>
          </div>
        ) : null}
      </section>

      {/* 2. Auto-Restore + Clickable Audit History Cards Strip */}
      <section
        aria-label="Recent On-Page Audit History"
        className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#181C24]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <History
              size={15}
              className="text-[#3B5BDB] dark:text-[#4F6BFF]"
              aria-hidden="true"
            />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Audit History &amp; Instant Restore
            </h2>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Click any card to reload instantly ($0 API cost)
            </span>
          </div>
          {history.length > 0 ? (
            <span className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
              {history.length} saved page{history.length === 1 ? "" : "s"}
            </span>
          ) : null}
        </div>

        {visibleHistory.length === 0 ? (
          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
            Your audited URLs will appear here automatically so you never have to
            re-fetch the same page twice.
          </p>
        ) : (
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {visibleHistory.map((item) => {
              const isSelected =
                normalizeHistoryUrl(item.pageUrl) ===
                normalizeHistoryUrl(selectedUrl);
              const scoreColor =
                item.overallScore >= 85
                  ? "text-emerald-600 dark:text-emerald-400"
                  : item.overallScore >= 65
                    ? "text-amber-600 dark:text-amber-400"
                    : "text-rose-600 dark:text-rose-400";
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectHistoryCard(item)}
                  className={`flex flex-col justify-between rounded-lg border p-3 text-left transition ${
                    isSelected
                      ? "border-[#3B5BDB] bg-[#3B5BDB]/[0.04] ring-1 ring-[#3B5BDB]/25 dark:border-[#4F6BFF] dark:bg-[#4F6BFF]/10"
                      : "border-slate-200 bg-slate-50/70 hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#14171D] dark:hover:border-white/20"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-sm font-bold tabular-nums ${scoreColor}`}>
                      {item.overallScore}
                      <span className="text-[10px] font-normal text-slate-400">
                        /100
                      </span>
                    </span>
                    {typeof item.scoreDelta === "number" && item.scoreDelta !== 0 ? (
                      <span
                        className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                          item.scoreDelta > 0
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                            : "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {item.scoreDelta > 0 ? (
                          <TrendingUp size={10} aria-hidden="true" />
                        ) : (
                          <TrendingDown size={10} aria-hidden="true" />
                        )}
                        {item.scoreDelta > 0 ? `+${item.scoreDelta}` : item.scoreDelta}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1.5 truncate font-mono text-[11px] font-medium text-slate-800 dark:text-slate-100">
                    {formatShortUrlPath(item.pageUrl)}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                    <span className="truncate">{item.pageType || "page"}</span>
                    <span className="inline-flex shrink-0 items-center gap-1">
                      <Clock size={10} aria-hidden="true" />
                      {formatRelativeAuditTime(item.auditedAtIso)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {lockedHistoryCount > 0 ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-800 dark:text-amber-200">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Lock size={13} aria-hidden="true" />
              +{lockedHistoryCount} older audit history record
              {lockedHistoryCount === 1 ? "" : "s"} locked on Free plan
            </span>
            <a
              href="/pricing"
              className="rounded-md bg-amber-500 px-2.5 py-1 text-[11px] font-semibold text-slate-950 transition hover:bg-amber-400"
            >
              Unlock Unlimited History
            </a>
          </div>
        ) : null}
      </section>

      {/* 3. Main Content Surface: Real Flagship Analyzer OR Clean Studio Improve Tab */}
      {activeTab === "analyzer" ? (
        <section
          aria-label="Flagship On-Page AI SEO Analyzer"
          className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-white/[0.08] dark:bg-[#181C24]"
        >
          <div className="border-b border-slate-200 bg-slate-50/70 px-4 py-2.5 text-xs text-slate-600 dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-300">
            Full On-Page AI SEO Analyzer workspace — paste or audit{" "}
            <span className="font-mono font-semibold text-slate-900 dark:text-white">
              {selectedUrl || connectedSiteUrl}
            </span>{" "}
            for live SERP preview, visual heading tree, readability, per-image alt
            editing, and AI Search review.
          </div>
          <div className="p-3 sm:p-5">
            <TransferredToolRuntimeProvider
              value={{
                isTransferredTool: true,
                workspaceOnly: true,
                siteName: siteName || apexHost,
              }}
            >
              <AnalyzerClient
                key={`studio-analyzer-${analyzerMountKey}`}
                initialUrl={selectedUrl || connectedSiteUrl}
              />
            </TransferredToolRuntimeProvider>
          </div>
        </section>
      ) : (
        /* Strictly Separate Studio Improve & Sitemap Intelligence View */
        <section
          data-testid="studio-onpage-improve-panel"
          aria-label="Studio Improve & Sitemap Intelligence"
          className="grid gap-5 lg:grid-cols-12"
        >
          {/* Left Column: Missing Sitemap Internal Links + Cannibalization Guard */}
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
                Topically related pages from your connected sitemap not yet linked
                from this URL.
              </p>

              <div className="mt-3 space-y-2.5">
                {missingLinksPartition.visible.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    {activeSnapshot
                      ? "No obvious missing internal links found across your synced sitemap."
                      : "Click Run Improve above to scan missing sitemap internal links for this URL."}
                  </p>
                ) : (
                  missingLinksPartition.visible.map((opp) => (
                    <div
                      key={opp.targetUrl}
                      className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 text-xs dark:border-white/[0.06] dark:bg-[#14171D]"
                    >
                      <p className="font-semibold text-slate-900 dark:text-white">
                        Suggested Anchor: &ldquo;{opp.suggestedAnchor}&rdquo;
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

            {/* Keyword Cannibalization Guard */}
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
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Other URLs in your connected sitemap targeting overlapping terms.
              </p>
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

          {/* Right Column: Page-Type-Safe AI Optimization Patch + Expand in Writer */}
          <div className="lg:col-span-7">
            {improveAiLocked ? (
              <StudioUpgradeBlurOverlay
                title="Unlock Unlimited Studio Improve AI Patches"
                description="You have used your 2 free lifetime Improve previews. Upgrade to Pro Creator for copy-ready Meta Titles, Meta Descriptions, 50-word GEO Answer Capsules, and 1-click Writer handoffs on every page."
                badgeText="Pro Creator"
              />
            ) : !activeSnapshot?.aiPatch || !activeSnapshot.report ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-white/15 dark:bg-[#181C24]">
                <Sparkles
                  size={22}
                  className="text-[#3B5BDB] dark:text-[#4F6BFF]"
                  aria-hidden="true"
                />
                <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                  Generate Page-Type-Safe AI Rewrites &amp; GEO Capsule
                </h3>
                <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                  Keep your Audit view clean — run Studio Improve here when you
                  want tailored Meta Titles, H1s, 50-word AI Overview capsules, and
                  missing subtopics for this exact URL.
                </p>
                <button
                  type="button"
                  disabled={loadingImprove || Boolean(domainError) || !selectedUrl}
                  onClick={() => void runStudioImproveAudit({ forceRefresh: false })}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#364FC7] disabled:opacity-50 dark:bg-[#4F6BFF]"
                >
                  <Sparkles size={13} aria-hidden="true" />
                  <span>{loadingImprove ? "Running…" : "Run Studio Improve"}</span>
                </button>
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-white/[0.08]">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Page-Type-Safe AI Optimization Patch
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Detected type: {activeSnapshot.report.pageType} ·{" "}
                      {activeSnapshot.cached ? "Cached ($0)" : "Fresh crawl"}
                    </p>
                  </div>
                  {onOpenInWriter ? (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenInWriter(
                          activeSnapshot.aiPatch!.targetKeyword,
                          activeSnapshot.aiPatch!.missingSubtopics,
                          activeSnapshot.report!.pageUrl,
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
                      label: "Recommended Meta Title (<= 60 chars)",
                      current: activeSnapshot.report.title,
                      proposed: activeSnapshot.aiPatch.recommendedTitle,
                    },
                    {
                      key: "desc",
                      label: "Recommended Meta Description (135–158 chars)",
                      current: activeSnapshot.report.metaDescription,
                      proposed: activeSnapshot.aiPatch.recommendedMetaDescription,
                    },
                    {
                      key: "h1",
                      label: "Recommended Primary H1",
                      current: activeSnapshot.report.currentH1,
                      proposed: activeSnapshot.aiPatch.recommendedH1,
                    },
                    {
                      key: "geo",
                      label: "50-Word AI Overview / GEO Answer Capsule",
                      current: "",
                      proposed: activeSnapshot.aiPatch.geoAnswerCapsule50Words,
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
                      {block.current ? (
                        <p className="mt-1.5 text-[11px] text-slate-500 line-through decoration-rose-400/60">
                          {block.current}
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
                      {activeSnapshot.aiPatch.missingSubtopics.map((topic, idx) => (
                        <li key={idx}>• {topic}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
