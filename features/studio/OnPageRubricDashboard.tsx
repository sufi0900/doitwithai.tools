"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  FilePenLine,
  Link2,
  Sparkles,
  XCircle,
} from "lucide-react";
import type {
  DeepOnPageDeterministicReport,
  OnPageEvidenceCheck,
} from "@/lib/studio/on-page-rubric.server";
import type { OnPageAiPatchV2 } from "@/app/api/studio/on-page-v2/route";
import { StudioUpgradeBlurOverlay } from "./ui";

export interface OnPageRubricDashboardProps {
  report: DeepOnPageDeterministicReport;
  aiPatch: OnPageAiPatchV2 | null;
  cached?: boolean;
  aiPatchLocked?: boolean;
  onSelectNgramKeyword?: (phrase: string) => void;
  onOpenInWriter?: (keyword: string, subtopics: string[]) => void;
}

function severityIcon(status: OnPageEvidenceCheck["status"]) {
  if (status === "pass") {
    return <CheckCircle2 size={14} className="shrink-0 text-emerald-500" />;
  }
  if (status === "critical") {
    return <XCircle size={14} className="shrink-0 text-rose-500" />;
  }
  return <AlertTriangle size={14} className="shrink-0 text-amber-500" />;
}

/**
 * Evidence-backed 8-Category On-Page & AI Search (GEO) Scorecard matching
 * /tools/on-page-ai-seo-analyzer inside the matte-charcoal / crisp-light Studio canvas.
 */
export function OnPageRubricDashboard({
  report,
  aiPatch,
  cached = false,
  aiPatchLocked = false,
  onSelectNgramKeyword,
  onOpenInWriter,
}: OnPageRubricDashboardProps) {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    report.categories[0]?.id || "search-appearance",
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const selectedCategory =
    report.categories.find((c) => c.id === selectedCategoryId) ||
    report.categories[0];

  const handleCopy = (key: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    }
  };

  return (
    <div data-testid="onpage-rubric-dashboard-v2" className="space-y-6">
      {/* Top 4 Diagnostic Summary KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 dark:border-white/[0.08] dark:bg-[#181C24]">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Overall Score
          </p>
          <p
            className={`mt-1.5 text-2xl font-semibold tabular-nums ${
              report.overallScore >= 85
                ? "text-emerald-600 dark:text-emerald-400"
                : report.overallScore >= 65
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-rose-600 dark:text-rose-400"
            }`}
          >
            {report.overallScore}
            <span className="text-sm font-normal text-slate-400">/100</span>
          </p>
          <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
            {report.pageType} · {cached ? "Instant cached load" : "Live crawl"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 dark:border-white/[0.08] dark:bg-[#181C24]">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Needs Attention
          </p>
          <p className="mt-1.5 text-2xl font-semibold tabular-nums text-rose-600 dark:text-rose-400">
            {report.criticalCount}{" "}
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              critical
            </span>
          </p>
          <p className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {report.reviewCount} review item(s)
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 dark:border-white/[0.08] dark:bg-[#181C24]">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Checks Passed
          </p>
          <p className="mt-1.5 text-2xl font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
            {report.passedCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Click any category below for evidence
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 dark:border-white/[0.08] dark:bg-[#181C24]">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Check Coverage
          </p>
          <p className="mt-1.5 text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {report.coveragePct}%
          </p>
          <p className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {report.notAssessedCount} not assessed · HTML audit
          </p>
        </div>
      </div>

      {/* 8-Category Weighted Diagnostic Grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {report.categories.map((cat) => {
          const isSelected = cat.id === selectedCategory?.id;
          const barColor =
            cat.scorePct === null
              ? "bg-slate-400/50"
              : cat.scorePct >= 85
                ? "bg-emerald-500"
                : cat.scorePct >= 65
                  ? "bg-amber-500"
                  : "bg-rose-500";
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategoryId(cat.id)}
              className={`flex flex-col justify-between rounded-xl border p-4 text-left transition ${
                isSelected
                  ? "border-[#3B5BDB] bg-white ring-1 ring-[#3B5BDB]/30 dark:border-[#4F6BFF] dark:bg-[#181C24] dark:ring-[#4F6BFF]/30"
                  : "border-slate-200 bg-white hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#181C24] dark:hover:border-white/20"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                  {cat.label}
                </span>
                <ChevronRight
                  size={14}
                  className="shrink-0 text-slate-400"
                  aria-hidden="true"
                />
              </div>

              <div className="mt-2.5">
                {cat.scorePct === null ? (
                  <p className="text-lg font-semibold text-slate-400">
                    Not assessed
                  </p>
                ) : (
                  <p
                    className={`text-xl font-semibold tabular-nums ${
                      cat.scorePct >= 85
                        ? "text-emerald-600 dark:text-emerald-400"
                        : cat.scorePct >= 65
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {cat.scorePct}
                    <span className="text-xs font-normal text-slate-400">
                      /100
                    </span>
                  </p>
                )}

                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.08]">
                  <div
                    className={`h-full rounded-full ${barColor}`}
                    style={{ width: `${cat.scorePct ?? 0}%` }}
                  />
                </div>

                <p className="mt-2 text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                  {cat.earnedPoints} / {cat.maxPoints} pts · {cat.coveragePct}%
                  coverage
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Category Evidence Breakdown */}
      {selectedCategory && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-white/[0.08]">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {selectedCategory.label} — Evidence Breakdown
            </h2>
            <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
              {selectedCategory.assessedCount}/{selectedCategory.totalChecks}{" "}
              checks assessed
            </span>
          </div>

          <div className="mt-3 divide-y divide-slate-100 dark:divide-white/[0.06]">
            {selectedCategory.checks.map((chk) => (
              <div
                key={chk.id}
                className="flex flex-col gap-1.5 py-3 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5">{severityIcon(chk.status)}</span>
                  <div>
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                      {chk.label}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                      {chk.recommendation}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 self-start rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-700 dark:border-white/10 dark:bg-[#14171D] dark:text-slate-300">
                  {chk.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lower Split: N-Grams + Sitemap Internal Links (Left) & AI Patch (Right) */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          {/* Topical Entities & N-Grams */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Auto-Detected Topical Entities &amp; N-Grams
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Click any detected phrase to set it as your target keyword.
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {report.topicalNgrams.length === 0 ? (
                <p className="text-xs text-slate-400">
                  Not enough repeated body phrases detected.
                </p>
              ) : (
                report.topicalNgrams.map((ng) => (
                  <button
                    key={ng.phrase}
                    type="button"
                    onClick={() => onSelectNgramKeyword?.(ng.phrase)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/10 dark:bg-[#14171D] dark:text-slate-200 dark:hover:border-[#4F6BFF] dark:hover:text-[#4F6BFF]"
                  >
                    <span>{ng.phrase}</span>
                    <span className="tabular-nums text-[10px] text-slate-400">
                      {ng.count}x ({ng.densityPct}%)
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Sitemap-Aware Missing Internal Link Opportunities */}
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
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Related pages from your connected sitemap not yet linked from this
              URL.
            </p>
            <div className="mt-3 space-y-2">
              {report.missingInternalLinks.length === 0 ? (
                <p className="text-xs text-slate-400">
                  No obvious missing internal links found across your synced
                  sitemap.
                </p>
              ) : (
                report.missingInternalLinks.map((opp) => (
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
            </div>
          </div>
        </div>

        {/* Right: Evidence-Linked AI Optimization Patch */}
        <div className="lg:col-span-7">
          {aiPatchLocked || !aiPatch ? (
            <StudioUpgradeBlurOverlay
              title="Unlock Full Page-Type-Safe AI Optimization Patches"
              description="Get copy-ready Meta Titles, Meta Descriptions, 50-word GEO Answer Capsules, missing query fan-out subtopics, and PAA FAQs on every URL in your sitemap."
              badgeText="Pro Creator"
            />
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles
                    size={15}
                    className="text-[#3B5BDB] dark:text-[#4F6BFF]"
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Page-Type-Safe AI Optimization Patch
                  </h3>
                </div>
                {onOpenInWriter && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenInWriter(
                        aiPatch.targetKeyword,
                        aiPatch.missingSubtopics,
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                  >
                    <FilePenLine size={13} aria-hidden="true" />
                    <span>Expand in Writer</span>
                  </button>
                )}
              </div>

              <div className="mt-4 space-y-3">
                {[
                  {
                    key: "title",
                    label: "Recommended Meta Title (<= 60 chars)",
                    current: report.title,
                    proposed: aiPatch.recommendedTitle,
                  },
                  {
                    key: "desc",
                    label: "Recommended Meta Description (135–158 chars)",
                    current: report.metaDescription,
                    proposed: aiPatch.recommendedMetaDescription,
                  },
                  {
                    key: "h1",
                    label: "Recommended Primary H1",
                    current: report.currentH1,
                    proposed: aiPatch.recommendedH1,
                  },
                  {
                    key: "geo",
                    label: "50-Word AI Overview / GEO Answer Capsule",
                    current: "",
                    proposed: aiPatch.geoAnswerCapsule50Words,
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
                        onClick={() => handleCopy(block.key, block.proposed)}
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
                    {block.current && (
                      <p className="mt-1.5 text-[11px] text-slate-500 line-through decoration-rose-400/60">
                        {block.current}
                      </p>
                    )}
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
                    {aiPatch.missingSubtopics.map((topic, idx) => (
                      <li key={idx}>• {topic}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
