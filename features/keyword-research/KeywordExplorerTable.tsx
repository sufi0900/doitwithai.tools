"use client";

import React from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Bookmark,
  Calendar,
  TrendingUp,
} from "lucide-react";

export interface KeywordTableRow {
  keyword: string;
  sourceSignal?: string;
  origin?: string;
  task: string;
  group: string;
  format: string;
  estimatedVolume: string;
  keywordDifficulty: number;
  difficultyLabel: string;
  intent: string;
  trend?: string;
  cpcLow: string;
  cpcHigh: string;
  competition: string;
  serpFeatures?: string[];
}

export interface KeywordCsvOverlay {
  volume?: string;
  competition?: string;
  bidLow?: string;
  bidHigh?: string;
}

function kdVisual(kd: number) {
  if (kd <= 30) {
    return {
      dot: "bg-emerald-500",
      bar: "bg-emerald-500",
      text: "text-emerald-700 dark:text-emerald-400",
    };
  }
  if (kd <= 55) {
    return {
      dot: "bg-amber-500",
      bar: "bg-amber-500",
      text: "text-amber-700 dark:text-amber-400",
    };
  }
  return {
    dot: "bg-rose-500",
    bar: "bg-rose-500",
    text: "text-rose-700 dark:text-rose-400",
  };
}

function intentBadgeClass(intent: string) {
  const norm = intent.toLowerCase();
  if (norm.includes("transact")) {
    return "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  }
  if (norm.includes("commerc")) {
    return "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300";
  }
  if (norm.includes("navig")) {
    return "border-purple-500/25 bg-purple-500/10 text-purple-700 dark:text-purple-300";
  }
  return "border-slate-300/80 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300";
}

function TrendLabel({ trend }: { trend?: string }) {
  if (trend === "Rising") {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
        <TrendingUp size={11} />
        Rising
      </span>
    );
  }
  if (trend === "Seasonal") {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-600 dark:text-amber-400">
        <Calendar size={11} />
        Seasonal
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
      <Activity size={11} />
      Evergreen
    </span>
  );
}

/**
 * High-craft Ahrefs/Linear-grade Keyword Explorer Table.
 * - Preserves 100% of metrics, source signals, SERP features, CSV overlays & actions
 * - Zero awkward wrapping on KD, Volume, or CPC (`whitespace-nowrap` + `tabular-nums`)
 * - Full responsive card layout on mobile (`md:hidden`) + crisp tabular grid on desktop
 */
export function KeywordExplorerTable({
  rows,
  savedKeys,
  overlayMap,
  keywordKey,
  siteUrl,
  onToggleSave,
}: {
  rows: KeywordTableRow[];
  savedKeys: string[];
  overlayMap: Map<string, KeywordCsvOverlay>;
  keywordKey: (kw: string) => string;
  siteUrl?: string;
  onToggleSave: (key: string) => void;
}) {
  return (
    <>
      {/* DESKTOP & TABLET DATA TABLE */}
      <div
        className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0D1424] md:block"
        tabIndex={0}
        role="region"
        aria-label="Keyword intelligence table"
      >
        <table className="w-full min-w-[980px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-[#0A101D] dark:text-slate-400">
              <th className="w-11 px-3 py-3 text-center" scope="col">
                <span className="sr-only">Save</span>
              </th>
              <th className="min-w-[300px] px-3 py-3" scope="col">
                Keyword &amp; Content Task
              </th>
              <th className="w-[118px] px-3 py-3 text-right" scope="col">
                Volume
              </th>
              <th className="w-[116px] px-3 py-3" scope="col">
                KD (0–100)
              </th>
              <th className="w-[132px] px-3 py-3" scope="col">
                Intent &amp; Trend
              </th>
              <th className="w-[126px] px-3 py-3 text-right" scope="col">
                CPC &amp; Ads
              </th>
              <th className="w-[205px] px-3 py-3" scope="col">
                SERP &amp; Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
            {rows.map((r) => {
              const key = keywordKey(r.keyword);
              const isSaved = savedKeys.includes(key);
              const m = overlayMap.get(key);
              const displayVol = m?.volume || r.estimatedVolume;
              const displayComp = m?.competition || r.competition;
              const displayLow = m?.bidLow || r.cpcLow;
              const displayHigh = m?.bidHigh || r.cpcHigh;
              const kdStyle = kdVisual(r.keywordDifficulty);

              return (
                <tr
                  key={key}
                  className="align-top transition-colors hover:bg-slate-50/80 dark:hover:bg-white/[0.02]"
                >
                  {/* Save */}
                  <td className="px-3 py-3.5 text-center">
                    <button
                      type="button"
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-md border transition ${
                        isSaved
                          ? "border-[#5271FF]/50 bg-[#5271FF]/10 text-[#5271FF]"
                          : "border-slate-200 text-slate-400 hover:border-slate-300 hover:text-slate-700 dark:border-slate-700/80 dark:hover:text-slate-200"
                      }`}
                      aria-label={`${isSaved ? "Remove" : "Save"} ${r.keyword}`}
                      aria-pressed={isSaved}
                      onClick={() => onToggleSave(key)}
                    >
                      <Bookmark
                        size={13}
                        className={isSaved ? "fill-[#5271FF] text-[#5271FF]" : ""}
                      />
                    </button>
                  </td>

                  {/* Keyword, Source, Task & Cluster */}
                  <th scope="row" className="px-3 py-3.5 font-normal">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-[13.5px] font-semibold leading-snug text-slate-900 dark:text-white">
                        {r.keyword}
                      </strong>
                      <span className="whitespace-nowrap rounded border border-slate-200/90 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-500 dark:border-slate-700/80 dark:bg-slate-800/70 dark:text-slate-400">
                        {r.sourceSignal || r.origin}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {r.task}
                    </p>
                    <p className="mt-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      <span className="text-[#4A6CF7] dark:text-[#93B4FF]">
                        {r.group}
                      </span>
                      <span className="mx-1.5 text-slate-300 dark:text-slate-700">·</span>
                      <span className="capitalize">{r.format}</span>
                    </p>
                  </th>

                  {/* Est. Monthly Volume */}
                  <td className="whitespace-nowrap px-3 py-3.5 text-right tabular-nums">
                    <div className="font-mono text-[13px] font-bold text-slate-900 dark:text-white">
                      {displayVol}
                    </div>
                    <div className="mt-0.5 text-[10.5px] text-slate-500 dark:text-slate-400">
                      {m?.volume ? "CSV volume" : "Est. demand"}
                    </div>
                  </td>

                  {/* KD Score (Ahrefs-style compact bar + non-wrapping number) */}
                  <td className="whitespace-nowrap px-3 py-3.5">
                    <div className="flex items-center gap-1.5 tabular-nums">
                      <span className={`h-2 w-2 shrink-0 rounded-full ${kdStyle.dot}`} />
                      <span className="font-mono text-[13px] font-bold text-slate-900 dark:text-white">
                        {r.keywordDifficulty}
                      </span>
                      <span className={`text-[11px] font-medium ${kdStyle.text}`}>
                        {r.difficultyLabel}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1 w-20 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full ${kdStyle.bar}`}
                        style={{
                          width: `${Math.max(6, Math.min(100, r.keywordDifficulty))}%`,
                        }}
                      />
                    </div>
                  </td>

                  {/* Intent & Trend */}
                  <td className="whitespace-nowrap px-3 py-3.5">
                    <span
                      className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize ${intentBadgeClass(r.intent)}`}
                    >
                      {r.intent.toLowerCase()}
                    </span>
                    <div className="mt-1.5">
                      <TrendLabel trend={r.trend} />
                    </div>
                  </td>

                  {/* CPC & Ads Competition */}
                  <td className="whitespace-nowrap px-3 py-3.5 text-right tabular-nums">
                    <div className="font-mono text-xs font-semibold text-slate-900 dark:text-white">
                      {displayLow}–{displayHigh}
                    </div>
                    <div className="mt-0.5 text-[10.5px] text-slate-500 dark:text-slate-400">
                      Ads: {displayComp}
                    </div>
                  </td>

                  {/* SERP Features & Actions */}
                  <td className="px-3 py-3.5">
                    {(r.serpFeatures || []).length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {(r.serpFeatures || []).slice(0, 3).map((sf) => (
                          <span
                            key={sf}
                            className="whitespace-nowrap rounded border border-slate-200/80 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:border-slate-700/70 dark:bg-slate-800/70 dark:text-slate-300"
                          >
                            {sf}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="mt-2 flex items-center gap-1.5">
                      <Link
                        href={`/tools/on-page-ai-seo-analyzer?keyword=${encodeURIComponent(r.keyword)}${siteUrl ? `&url=${encodeURIComponent(siteUrl)}` : ""}`}
                        className="inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-[#4A6CF7] dark:bg-slate-800 dark:hover:bg-[#5271FF]"
                      >
                        Audit <ArrowUpRight size={11} />
                      </Link>
                      <Link
                        href="/tools/seo-content-brief-generator"
                        className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-[#5271FF] hover:text-[#5271FF] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      >
                        Brief <ArrowUpRight size={11} />
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MOBILE RESPONSIVE CARDS (<768px) */}
      <div className="space-y-3 md:hidden">
        {rows.map((r) => {
          const key = keywordKey(r.keyword);
          const isSaved = savedKeys.includes(key);
          const m = overlayMap.get(key);
          const displayVol = m?.volume || r.estimatedVolume;
          const displayComp = m?.competition || r.competition;
          const displayLow = m?.bidLow || r.cpcLow;
          const displayHigh = m?.bidHigh || r.cpcHigh;
          const kdStyle = kdVisual(r.keywordDifficulty);

          return (
            <div
              key={key}
              className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0D1424]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {r.keyword}
                  </h4>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {r.sourceSignal || r.origin} ·{" "}
                    <span className="text-[#4A6CF7] dark:text-[#93B4FF]">
                      {r.group}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleSave(key)}
                  aria-label={`${isSaved ? "Remove" : "Save"} ${r.keyword}`}
                  aria-pressed={isSaved}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700"
                >
                  <Bookmark
                    size={14}
                    className={isSaved ? "fill-[#5271FF] text-[#5271FF]" : "text-slate-400"}
                  />
                </button>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {r.task}
              </p>

              <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg border border-slate-200/80 bg-slate-50/70 p-2.5 text-xs tabular-nums dark:border-slate-800 dark:bg-[#0A101D]">
                <div>
                  <span className="block text-[10px] text-slate-500">Volume</span>
                  <strong className="font-mono text-slate-900 dark:text-white">
                    {displayVol}
                  </strong>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-500">KD</span>
                  <strong className={`font-mono ${kdStyle.text}`}>
                    {r.keywordDifficulty} · {r.difficultyLabel}
                  </strong>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-500">CPC ({displayComp})</span>
                  <strong className="font-mono text-slate-900 dark:text-white">
                    {displayLow}–{displayHigh}
                  </strong>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[10.5px] font-semibold capitalize ${intentBadgeClass(r.intent)}`}
                  >
                    {r.intent.toLowerCase()}
                  </span>
                  <TrendLabel trend={r.trend} />
                </div>
                <div className="flex items-center gap-1.5">
                  <Link
                    href={`/tools/on-page-ai-seo-analyzer?keyword=${encodeURIComponent(r.keyword)}${siteUrl ? `&url=${encodeURIComponent(siteUrl)}` : ""}`}
                    className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white dark:bg-slate-800"
                  >
                    Audit <ArrowUpRight size={11} />
                  </Link>
                  <Link
                    href="/tools/seo-content-brief-generator"
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                  >
                    Brief <ArrowUpRight size={11} />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
