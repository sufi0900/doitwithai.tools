"use client";

import React, { useState } from "react";
import { BarChart3, CheckCircle2, Table2, XCircle } from "lucide-react";

interface BenchmarkDimension {
  id: string;
  label: string;
  genericChatPct: number;
  studioPct: number;
  genericNote: string;
  studioNote: string;
}

const BENCHMARK_DIMENSIONS: BenchmarkDimension[] = [
  {
    id: "serp-coverage",
    label: "SERP & NLP Term Coverage",
    genericChatPct: 38,
    studioPct: 94,
    genericNote: "Guesses headings from memory",
    studioNote: "Tracks live SERP entities & density",
  },
  {
    id: "ai-citation",
    label: "AI Citation Readiness (AEO)",
    genericChatPct: 32,
    studioPct: 91,
    genericNote: "Long prose walls, no answer blocks",
    studioNote: "45-word direct answers + FAQ schema",
  },
  {
    id: "internal-links",
    label: "Sitemap Internal Linking",
    genericChatPct: 15,
    studioPct: 89,
    genericNote: "Manual copy-paste or broken URLs",
    studioNote: "Auto-matched from connected sitemap",
  },
  {
    id: "readability",
    label: "Editorial Readability & Tables",
    genericChatPct: 61,
    studioPct: 92,
    genericNote: "Repetitive filler paragraphs",
    studioNote: "Scannable tables, callouts & grade check",
  },
  {
    id: "visuals",
    label: "Featured Visuals & Infographics",
    genericChatPct: 10,
    studioPct: 95,
    genericNote: "Text-only output, manual design work",
    studioNote: "Hybrid AI Banner + zero-typo Infographics",
  },
];

export function CitationBenchmarkChartV2({
  className = "",
}: {
  className?: string;
}) {
  const [view, setView] = useState<"chart" | "table">("chart");

  return (
    <section
      data-testid="citation-benchmark-chart-v2"
      className={`rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xs dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-100 sm:p-8 ${className}`}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#3B5BDB] dark:text-[#7892FF]">
            ONE TOPIC · TWO WAYS TO DRAFT
          </span>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
            Why a structured SEO Studio outperforms generic AI chat
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Sample workflow readiness benchmark comparing a raw chat prompt against a SERP-grounded Content Writer draft.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1 text-xs dark:border-white/10 dark:bg-[#101319]">
          <button
            type="button"
            onClick={() => setView("chart")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-semibold transition ${
              view === "chart"
                ? "bg-[#3B5BDB] text-white"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" aria-hidden />
            <span>Visual Graph</span>
          </button>
          <button
            type="button"
            onClick={() => setView("table")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-semibold transition ${
              view === "table"
                ? "bg-[#3B5BDB] text-white"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <Table2 className="h-3.5 w-3.5" aria-hidden />
            <span>Breakdown</span>
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-5 flex flex-wrap items-center gap-5 text-xs">
        <span className="inline-flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-100">
          <span className="h-2.5 w-2.5 rounded-xs bg-[#3B5BDB]" />
          DoItWithAI Content Writer
        </span>
        <span className="inline-flex items-center gap-2 font-medium text-slate-500 dark:text-slate-400">
          <span className="h-2.5 w-2.5 rounded-xs bg-slate-400/70 dark:bg-slate-600" />
          Generic AI Chat Prompt
        </span>
      </div>

      {view === "chart" ? (
        <div className="mt-6 space-y-5">
          {BENCHMARK_DIMENSIONS.map((dim) => (
            <div
              key={dim.id}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.07] dark:bg-[#181C24]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-slate-900 dark:text-white">
                  {dim.label}
                </span>
                <span className="tabular-nums text-slate-500 dark:text-slate-400">
                  <strong className="text-[#3B5BDB] dark:text-[#7892FF]">
                    {dim.studioPct}%
                  </strong>{" "}
                  vs {dim.genericChatPct}%
                </span>
              </div>

              <div className="mt-3 space-y-2">
                <div className="flex items-center gap-3">
                  <span className="w-24 shrink-0 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                    Content Writer
                  </span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#3B5BDB] to-[#10B981]"
                      style={{ width: `${dim.studioPct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="w-24 shrink-0 text-[11px] text-slate-500 dark:text-slate-400">
                    Generic Chat
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
                    <div
                      className="h-full rounded-full bg-slate-400/80 dark:bg-slate-600"
                      style={{ width: `${dim.genericChatPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 dark:border-white/[0.08]">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 dark:bg-[#11141B] dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Workflow Dimension</th>
                <th className="px-4 py-3 font-semibold">Generic AI Chat</th>
                <th className="px-4 py-3 font-semibold">DoItWithAI Content Writer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/[0.08]">
              {BENCHMARK_DIMENSIONS.map((dim) => (
                <tr key={dim.id} className="bg-white dark:bg-[#181C24]">
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                    {dim.label}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-500/80" aria-hidden />
                      {dim.genericNote}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" aria-hidden />
                      {dim.studioNote}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
