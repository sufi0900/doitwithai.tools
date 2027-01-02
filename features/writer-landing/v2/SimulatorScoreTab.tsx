"use client";

import React from "react";
import { Check, CheckCircle2, Plus, RefreshCw, ShieldCheck, Wand2 } from "lucide-react";
import type { NlpTerm } from "./simulatorData";

interface SimulatorScoreTabProps {
  nlpTerms: NlpTerm[];
  nlpCoveredCount: number;
  benchmarking: boolean;
  benchmarked: boolean;
  dots: string;
  scoreAnimReady: boolean;
  displayScore: number;
  arcCircumference: number;
  arcOffset: number;
  toggleNlpTerm: (term: string) => void;
  runLiveBenchmark: () => void;
  fixAllMissingNlp: () => void;
}

export function SimulatorScoreTab({
  nlpTerms,
  nlpCoveredCount,
  benchmarking,
  benchmarked,
  dots,
  scoreAnimReady,
  displayScore,
  arcCircumference,
  arcOffset,
  toggleNlpTerm,
  runLiveBenchmark,
  fixAllMissingNlp,
}: SimulatorScoreTabProps) {
  const eeatPillars = [
    { label: "Experience", pct: benchmarked ? 96 : 92, bar: "bg-emerald-500" },
    { label: "Expertise", pct: benchmarked ? 98 : 95, bar: "bg-[#5271FF]" },
    { label: "Authoritativeness", pct: benchmarked ? 95 : 90, bar: "bg-indigo-500" },
    { label: "Trustworthiness", pct: benchmarked ? 99 : 96, bar: "bg-cyan-500" },
  ];

  const nlpPct = Math.round((nlpCoveredCount / nlpTerms.length) * 100);

  return (
    <div className="grid h-full grid-cols-1 divide-y divide-slate-200 overflow-y-auto dark:divide-slate-800 md:grid-cols-[1fr_360px] md:divide-x md:divide-y-0">
      <div className="flex flex-col justify-between overflow-y-auto p-5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Live NLP Entity Coverage
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click any missing term below to insert it into the draft and watch your Content
                Score climb.
              </p>
            </div>
            <span className="rounded-full bg-[#5271FF]/12 px-2.5 py-1 text-xs font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
              {nlpCoveredCount}/{nlpTerms.length} Covered
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {nlpTerms.map((item) => {
              const done = item.used >= item.target;
              return (
                <button
                  key={item.term}
                  type="button"
                  onClick={() => toggleNlpTerm(item.term)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                    done
                      ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-[#5271FF]/50 hover:text-[#4A6CF7] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  }`}
                >
                  {done ? <Check size={12} /> : <Plus size={12} />}
                  <span>{item.term}</span>
                  <span className="opacity-70">
                    {item.used}/{item.target}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-900/50">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              1-Click Studio Optimization Commands
            </p>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={runLiveBenchmark}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 shadow-xs transition hover:border-[#5271FF]/50 hover:text-[#4A6CF7] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100"
              >
                <RefreshCw
                  size={13}
                  style={
                    benchmarking
                      ? { animation: "diwaStudioSpin 0.85s linear infinite" }
                      : undefined
                  }
                />
                {benchmarking
                  ? `Scanning Top 10 SERP${dots}`
                  : benchmarked
                    ? "Benchmarked vs. Top 10 ✓"
                    : "Benchmark against live competitors"}
              </button>
              <button
                type="button"
                onClick={fixAllMissingNlp}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5271FF] px-3.5 py-2.5 text-xs font-bold text-white shadow-md shadow-[#5271FF]/25 transition hover:bg-[#4361EE]"
              >
                <Wand2 size={13} />
                Fix Missing NLP Terms (1-Click)
              </button>
            </div>
          </div>
        </div>

        {/* Google E-E-A-T & Authority Breakdown */}
        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck size={15} className="text-emerald-500" />
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Google E-E-A-T &amp; Authority Signals
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11.5px] font-bold text-emerald-700 dark:text-emerald-300">
                Human-Reviewed ✓
              </span>
              <span className="rounded-md bg-[#5271FF]/12 px-2 py-0.5 text-[11.5px] font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                {benchmarked ? "9.7/10" : "9.3/10"}
              </span>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2.5 sm:grid-cols-2">
            {eeatPillars.map((pillar, idx) => (
              <div key={pillar.label}>
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  <span>{pillar.label}</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {scoreAnimReady ? `${pillar.pct}%` : "0%"}
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ease-out ${pillar.bar}`}
                    style={{
                      width: scoreAnimReady ? `${pillar.pct}%` : "0%",
                      transitionDelay: `${idx * 75}ms`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3.5 grid grid-cols-1 gap-2 border-t border-slate-100 pt-3 dark:border-slate-800 sm:grid-cols-2">
            {[
              "Author Authority Profile & bio linked",
              "6 verified sitemap internal anchors",
            ].map((check) => (
              <div
                key={check}
                className="flex items-center gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/[0.06] px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 dark:text-slate-200"
              >
                <CheckCircle2 size={13} className="shrink-0 text-emerald-500" />
                <span>{check}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Animated Rainbow Speedometer & Benchmark Panel */}
      <div className="flex flex-col justify-between overflow-y-auto bg-slate-50/80 p-5 dark:bg-[#0D1526]/90">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-xs dark:border-slate-800 dark:bg-[#0B1222]">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>Content Score</span>
            <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11.5px] dark:border-slate-700 dark:bg-slate-800">
              Target 75+
            </span>
          </div>

          <div className="relative mx-auto mt-3 flex h-32 w-52 items-end justify-center">
            <svg viewBox="0 0 160 95" className="h-full w-full overflow-visible">
              <defs>
                <linearGradient id="scoreArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ef4444" />
                  <stop offset="48%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>
              <path
                d="M 14 82 A 66 66 0 0 1 146 82"
                fill="none"
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-800"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d="M 14 82 A 66 66 0 0 1 146 82"
                fill="none"
                stroke="url(#scoreArcGrad)"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={arcCircumference}
                strokeDashoffset={arcOffset}
                style={{ transition: "stroke-dashoffset 750ms cubic-bezier(0.22, 1, 0.36, 1)" }}
              />
            </svg>
            <div className="absolute bottom-1 text-center">
              <p className="text-3xl font-extrabold tabular-nums tracking-tight text-emerald-600 dark:text-emerald-400">
                {displayScore}
                <span className="text-sm font-semibold text-slate-400">/100</span>
              </p>
              <span className="mt-1 inline-block rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11.5px] font-bold text-emerald-700 dark:text-emerald-300">
                Publish-Ready
              </span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-4 gap-2 border-t border-slate-100 pt-3 text-center dark:border-slate-800">
            <div>
              <p className="text-xs font-extrabold text-slate-900 dark:text-white">2,658</p>
              <p className="text-[11.5px] text-slate-500">Words</p>
            </div>
            <div>
              <p className="text-xs font-extrabold text-slate-900 dark:text-white">9</p>
              <p className="text-[11.5px] text-slate-500">Headings</p>
            </div>
            <div>
              <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                {nlpCoveredCount}/{nlpTerms.length}
              </p>
              <p className="text-[11.5px] text-slate-500">NLP</p>
            </div>
            <div>
              <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                {benchmarked ? "9.7" : "9.3"}
              </p>
              <p className="text-[11.5px] text-slate-500">E-E-A-T</p>
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#0B1222]">
          <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white">
            <span>SERP Competitor Benchmark</span>
            <span className="rounded-md bg-[#5271FF]/12 px-2 py-0.5 text-[11.5px] text-[#4A6CF7] dark:text-[#93B4FF]">
              {benchmarked ? "94% match" : "89% match"}
            </span>
          </div>
          <div className="mt-3 space-y-2.5 text-[11px]">
            {[
              { label: "Word Count", val: "2,658 / 2,475", pct: 100, bar: "bg-emerald-500" },
              { label: "Headings (H2–H3)", val: "9 / 9", pct: 100, bar: "bg-[#5271FF]" },
              { label: "NLP Term Coverage", val: `${nlpPct}%`, pct: nlpPct, bar: "bg-[#5271FF]" },
              {
                label: "E-E-A-T Authority",
                val: benchmarked ? "97%" : "93%",
                pct: benchmarked ? 97 : 93,
                bar: "bg-emerald-500",
              },
            ].map((row, idx) => (
              <div key={row.label}>
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                  <span>{row.label}</span>
                  <span>{row.val}</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ease-out ${row.bar}`}
                    style={{
                      width: scoreAnimReady ? `${row.pct}%` : "0%",
                      transitionDelay: `${idx * 80}ms`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
