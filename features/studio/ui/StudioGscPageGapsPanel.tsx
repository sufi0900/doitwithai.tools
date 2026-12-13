"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ExternalLink,
  Loader2,
  PenTool,
  Plus,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import type { StudioArticleEntry } from "@/lib/studio/article-library";
import { STUDIO_TOKENS } from "./StudioPrimitives";

interface GscQueryMetric {
  query: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

interface GscPageOpportunityCard {
  url: string;
  pathname: string;
  totalClicks: number;
  totalImpressions: number;
  avgCtr: number;
  avgPosition: number;
  priority: "high" | "medium" | "healthy";
  priorityReason: string;
  coveredQueries: GscQueryMetric[];
  missingSubtopicQueries: GscQueryMetric[];
}

interface GscCannibalizationAlert {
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

interface HomepageGapIdea {
  query: string;
  impressions: number;
  clicks: number;
  position: number;
  currentUrl: string;
}

interface SyncPagesResponse {
  ok?: boolean;
  error?: string;
  propertyUrl?: string;
  summary?: {
    rawQueryPageRows: number;
    pagesAnalyzed: number;
    highPriorityPages: number;
    cannibalizationAlerts: number;
    homepageGapIdeas: number;
  };
  pageOpportunities?: GscPageOpportunityCard[];
  cannibalizationAlerts?: GscCannibalizationAlert[];
  homepageGapIdeas?: HomepageGapIdea[];
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function normalizePath(raw: string): string {
  try {
    const path = raw.startsWith("http") ? new URL(raw).pathname : raw;
    return path.replace(/\/+$/, "").toLowerCase() || "/";
  } catch {
    return raw.replace(/\/+$/, "").toLowerCase() || "/";
  }
}

export function StudioGscPageGapsPanel({
  siteId,
  siteArticles,
  onAddNewIdea,
  onOpenInWriterWithSubtopics,
}: {
  siteId?: string;
  siteArticles: StudioArticleEntry[];
  onAddNewIdea: (keyword: string) => void;
  onOpenInWriterWithSubtopics: (articleProjectId: string, missingQueries: string[]) => void;
}) {
  const validUuid = Boolean(siteId && UUID_RE.test(siteId));
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<SyncPagesResponse | null>(null);
  const [addedHomepageQueries, setAddedHomepageQueries] = useState<Set<string>>(
    new Set(),
  );

  const handleSyncGsc = async () => {
    if (!validUuid || !siteId) {
      setError("Save or select a synced cloud website before syncing Search Console.");
      return;
    }
    setSyncing(true);
    setError("");
    try {
      const res = await authorizedWebsiteFetch(
        "/api/studio/integrations/gsc/sync-pages",
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ siteId, days: 28 }),
        },
      );
      const json = (await res.json().catch(() => ({}))) as SyncPagesResponse;
      if (!res.ok || !json.ok) {
        setError(
          json.error ||
            "Connect Google Search Console in Site Integrations first to sync live page gaps.",
        );
        return;
      }
      setData(json);
    } catch {
      setError("Network error while syncing Google Search Console page gaps.");
    } finally {
      setSyncing(false);
    }
  };

  const matchStudioArticle = (card: GscPageOpportunityCard): StudioArticleEntry | null => {
    const cardPath = normalizePath(card.pathname || card.url);
    const lastSeg = cardPath.split("/").filter(Boolean).pop() || "";
    return (
      siteArticles.find((article) => {
        const slug = (article.urlSlug || "")
          .trim()
          .toLowerCase()
          .replace(/^\/+|\/+$/g, "");
        if (slug && (lastSeg === slug || cardPath === `/${slug}` || cardPath.endsWith(`/${slug}`))) {
          return true;
        }
        return false;
      }) || null
    );
  };

  if (!validUuid) return null;

  const pageOpportunities = data?.pageOpportunities ?? [];
  const cannibalizationAlerts = data?.cannibalizationAlerts ?? [];
  const homepageGapIdeas = data?.homepageGapIdeas ?? [];

  return (
    <section
      aria-label="Google Search Console URL-grouped Page Gaps"
      className={`space-y-4 p-4 sm:p-5 ${STUDIO_TOKENS.card}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
            <BarChart3 size={15} className="text-emerald-500" />
            <span>Live Google Search Console Page Gaps</span>
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Group Search Console queries by exact ranking URL to spot missing subtopics, cannibalization, and homepage demand.
          </p>
        </div>

        <button
          type="button"
          disabled={syncing}
          onClick={() => void handleSyncGsc()}
          className={STUDIO_TOKENS.primaryBtn}
        >
          {syncing ? (
            <Loader2 size={13} className="animate-spin" />
          ) : (
            <RefreshCw size={13} />
          )}
          <span>
            {syncing ? "Syncing GSC..." : "Sync Google Search Console"}
          </span>
        </button>
      </div>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200">
          <span>{error}</span>
          <Link href="/studio" className="font-semibold underline underline-offset-2">
            Open Site Integrations &rarr;
          </Link>
        </div>
      )}

      {data && (
        <div className="space-y-4">
          {data.summary && (
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              {data.propertyUrl && (
                <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                  {data.propertyUrl}
                </span>
              )}
              <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-semibold text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200">
                {data.summary.pagesAnalyzed} pages analyzed
              </span>
              <span className="rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 font-semibold text-rose-700 dark:text-rose-300">
                {data.summary.highPriorityPages} high-priority
              </span>
              {data.summary.cannibalizationAlerts > 0 && (
                <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-semibold text-amber-700 dark:text-amber-300">
                  {data.summary.cannibalizationAlerts} cannibalization alerts
                </span>
              )}
            </div>
          )}

          {/* Unmatched Homepage Demand */}
          {homepageGapIdeas.length > 0 && (
            <div className="rounded-xl border border-[#4F6BFF]/30 bg-[#4F6BFF]/[0.07] p-3.5 dark:border-[#6C83FF]/30 dark:bg-[#4F6BFF]/10">
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                Unmatched Homepage Demand ({homepageGapIdeas.length} queries ranking on your homepage without a dedicated page)
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {homepageGapIdeas.slice(0, 8).map((idea) => {
                  const added = addedHomepageQueries.has(idea.query.toLowerCase());
                  return (
                    <div
                      key={idea.query}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs dark:border-white/10 dark:bg-[#131720]"
                    >
                      <span className="font-medium text-slate-800 dark:text-slate-100">
                        {idea.query}
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">
                        {idea.impressions} impr · pos {idea.position}
                      </span>
                      <button
                        type="button"
                        disabled={added}
                        onClick={() => {
                          onAddNewIdea(idea.query);
                          setAddedHomepageQueries((prev) =>
                            new Set([...prev, idea.query.toLowerCase()]),
                          );
                        }}
                        className="inline-flex items-center gap-0.5 rounded bg-[#4F6BFF] px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-[#3B5BDB] disabled:bg-emerald-600"
                      >
                        {added ? <CheckCircle2 size={10} /> : <Plus size={10} />}
                        <span>{added ? "Added" : "Add to New Ideas"}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* URL-Grouped Page Opportunity Cards */}
          {pageOpportunities.length > 0 && (
            <div className="grid gap-3 md:grid-cols-2">
              {pageOpportunities.map((card) => {
                const matchedArticle = matchStudioArticle(card);
                const missingQueries = card.missingSubtopicQueries.map((q) => q.query);
                const topMissing =
                  missingQueries[0] || card.coveredQueries[0]?.query || "";
                const priorityClass =
                  card.priority === "high"
                    ? "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                    : card.priority === "medium"
                      ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                      : "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
                const priorityLabel =
                  card.priority === "high"
                    ? "High"
                    : card.priority === "medium"
                      ? "Medium"
                      : "Healthy";

                return (
                  <article
                    key={card.url}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-white/[0.02]"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                            {card.pathname || card.url}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                            {card.priorityReason}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${priorityClass}`}
                        >
                          {priorityLabel}
                        </span>
                      </div>

                      <div className="grid grid-cols-4 gap-1.5 rounded-lg border border-slate-200/70 bg-white px-2.5 py-1.5 text-[11px] dark:border-white/[0.06] dark:bg-[#131720]">
                        <div>
                          <span className="block text-[10px] text-slate-400">Clicks</span>
                          <strong className="font-mono text-slate-900 dark:text-white">
                            {card.totalClicks}
                          </strong>
                        </div>
                        <div>
                          <span className="block text-[10px] text-slate-400">Impr.</span>
                          <strong className="font-mono text-slate-900 dark:text-white">
                            {card.totalImpressions}
                          </strong>
                        </div>
                        <div>
                          <span className="block text-[10px] text-slate-400">CTR</span>
                          <strong className="font-mono text-slate-900 dark:text-white">
                            {(card.avgCtr * 100).toFixed(1)}%
                          </strong>
                        </div>
                        <div>
                          <span className="block text-[10px] text-slate-400">Pos.</span>
                          <strong className="font-mono text-slate-900 dark:text-white">
                            {card.avgPosition.toFixed(1)}
                          </strong>
                        </div>
                      </div>

                      {card.coveredQueries.length > 0 && (
                        <div>
                          <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                            Covered Queries
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {card.coveredQueries.slice(0, 4).map((q) => (
                              <span
                                key={q.query}
                                className="rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-300"
                              >
                                {q.query}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {card.missingSubtopicQueries.length > 0 && (
                        <div>
                          <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                            Missing Subtopics
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {card.missingSubtopicQueries.slice(0, 5).map((q) => (
                              <span
                                key={q.query}
                                className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-800 dark:text-amber-200"
                              >
                                {q.query}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-end border-t border-slate-200/70 pt-2.5 dark:border-white/[0.06]">
                      {matchedArticle ? (
                        <button
                          type="button"
                          onClick={() =>
                            onOpenInWriterWithSubtopics(
                              matchedArticle.projectId,
                              missingQueries,
                            )
                          }
                          className={STUDIO_TOKENS.primaryBtn}
                        >
                          <PenTool size={12} />
                          <span>Open in Writer</span>
                        </button>
                      ) : (
                        <Link
                          href={`/studio/on-page?url=${encodeURIComponent(card.url)}&keyword=${encodeURIComponent(topMissing)}`}
                          className={STUDIO_TOKENS.secondaryBtn}
                        >
                          <Sparkles size={12} />
                          <span>Optimize in On-Page SEO</span>
                          <ExternalLink size={11} />
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Cannibalization Alerts */}
          {cannibalizationAlerts.length > 0 && (
            <div className="space-y-2 rounded-xl border border-amber-500/30 bg-amber-500/[0.06] p-4">
              <h4 className="flex items-center gap-1.5 text-xs font-semibold text-amber-900 dark:text-amber-200">
                <AlertTriangle size={14} />
                <span>Cannibalization Alerts ({cannibalizationAlerts.length})</span>
              </h4>
              <div className="space-y-2">
                {cannibalizationAlerts.slice(0, 6).map((alert) => (
                  <div
                    key={alert.query}
                    className="rounded-lg border border-amber-500/20 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-[#131720]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-slate-900 dark:text-white">
                        {alert.query}
                      </strong>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {alert.totalImpressions} impr · {alert.totalClicks} clicks
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {alert.competingUrls.map((cu) => (
                        <Link
                          key={cu.url}
                          href={`/studio/on-page?url=${encodeURIComponent(cu.url)}&keyword=${encodeURIComponent(alert.query)}`}
                          className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] text-slate-700 hover:border-[#4F6BFF] dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                        >
                          {normalizePath(cu.url)} · pos {cu.position.toFixed(1)}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
