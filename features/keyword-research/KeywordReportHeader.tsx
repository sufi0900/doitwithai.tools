"use client";

import React from "react";
import {
  Copy,
  Download,
  Flame,
  HelpCircle,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";

/**
 * Calm, executive KPI strip + non-cramped Executive Market Summary header
 * for /tools/keyword-research-tool. Zero neon card fills or cramped scrollboxes.
 */
export function KeywordReportHeader({
  totalVolumeFormatted,
  rowCount,
  reportMarket,
  easyWinsCount,
  avgKd,
  highIntentCount,
  questionCount,
  summary,
  visibleCount,
  busy,
  onChangeSummary,
  onFilterEasyWins,
  onFilterQuestions,
  onCopyVisible,
  onDownloadCsv,
  onExpandMore,
}: {
  totalVolumeFormatted: string;
  rowCount: number;
  reportMarket: string;
  easyWinsCount: number;
  avgKd: number;
  highIntentCount: number;
  questionCount: number;
  summary: string;
  visibleCount: number;
  busy: boolean;
  onChangeSummary: (value: string) => void;
  onFilterEasyWins: () => void;
  onFilterQuestions: () => void;
  onCopyVisible: () => void;
  onDownloadCsv: () => void;
  onExpandMore: () => void;
}) {
  return (
    <div className="space-y-4">
      {/* 4 Calm Executive KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0D1424]">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <TrendingUp size={13} className="text-[#5271FF]" />
            Combined Demand
          </span>
          <strong className="mt-1.5 block font-mono text-2xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
            {totalVolumeFormatted}
            <span className="ml-0.5 text-xs font-medium text-slate-400">/mo</span>
          </strong>
          <span className="mt-1 block text-[11px] text-slate-500 dark:text-slate-400">
            Across {rowCount} keywords ({reportMarket})
          </span>
        </div>

        <button
          type="button"
          onClick={onFilterEasyWins}
          className="rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-emerald-500/50 dark:border-slate-800 dark:bg-[#0D1424] dark:hover:border-emerald-500/50"
        >
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <Flame size={13} className="text-emerald-500" />
            Easy Wins (KD ≤ 35)
          </span>
          <strong className="mt-1.5 block font-mono text-2xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
            {easyWinsCount}
          </strong>
          <span className="mt-1 block text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            Filter fast-ranking keywords →
          </span>
        </button>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0D1424]">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <Target size={13} className="text-amber-500" />
            Avg. Difficulty
          </span>
          <strong className="mt-1.5 block font-mono text-2xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
            {avgKd}
            <span className="ml-0.5 text-xs font-medium text-slate-400">/100</span>
          </strong>
          <span className="mt-1 block text-[11px] text-slate-500 dark:text-slate-400">
            {highIntentCount} commercial / buyer-intent terms
          </span>
        </div>

        <button
          type="button"
          onClick={onFilterQuestions}
          className="rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-[#5271FF]/50 dark:border-slate-800 dark:bg-[#0D1424] dark:hover:border-[#5271FF]/50"
        >
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <HelpCircle size={13} className="text-[#5271FF]" />
            Questions &amp; AEO
          </span>
          <strong className="mt-1.5 block font-mono text-2xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
            {questionCount}
          </strong>
          <span className="mt-1 block text-[11px] font-medium text-[#4A6CF7] dark:text-[#93B4FF]">
            Filter snippet &amp; FAQ targets →
          </span>
        </button>
      </div>

      {/* Uncramped Executive Market Summary + Action Toolbar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0D1424]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
            Executive Market Summary ({reportMarket})
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onCopyVisible}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Copy size={13} />
              Copy Metrics
            </button>
            <button
              type="button"
              onClick={onDownloadCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Download size={13} />
              Export CSV ({visibleCount})
            </button>
            <button
              type="button"
              disabled={busy || rowCount >= 120}
              onClick={onExpandMore}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#5271FF] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#4361EE] disabled:opacity-50"
            >
              <Sparkles size={13} />
              Expand +60 Keywords
            </button>
          </div>
        </div>
        <textarea
          aria-label="Editable Executive Market Summary"
          rows={2}
          value={summary}
          onChange={(e) => onChangeSummary(e.target.value)}
          className="mt-2.5 w-full resize-none rounded-lg border border-transparent bg-transparent px-1 py-0.5 text-xs leading-relaxed text-slate-600 focus:border-[#5271FF] focus:bg-slate-50 focus:outline-none dark:text-slate-300 dark:focus:bg-slate-900 sm:text-[13px]"
        />
      </div>
    </div>
  );
}
