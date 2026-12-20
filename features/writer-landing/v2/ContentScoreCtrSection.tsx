"use client";

import React, { useState } from "react";
import { FileSearch, Search, Target, TrendingUp } from "lucide-react";

type PreviewTab = "serp-ctr" | "ai-overview";

const SCORE_PILLARS = [
  { label: "Search Intent & Heading Structure", score: 96 },
  { label: "NLP Semantic Topic Coverage", score: 94 },
  { label: "Readability & Scannable Pacing", score: 92 },
  { label: "Internal Links & Meta CTR", score: 95 },
];

export function ContentScoreCtrSection() {
  const [tab, setTab] = useState<PreviewTab>("serp-ctr");

  return (
    <section
      aria-labelledby="content-score-ctr-heading"
      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0F172A] sm:p-8 lg:p-10"
    >
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-[#4361EE] dark:text-[#93B4FF]">
            Pre-Publish Quality &amp; CTR Validation
          </p>
          <h2
            id="content-score-ctr-heading"
            className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:text-4xl"
          >
            Ship with a live{" "}
            <span className="text-[#5271FF] dark:text-[#93B4FF]">
              Content Score &amp; pixel-checked Google preview
            </span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
            Catch truncated meta titles, weak descriptions, and missing search signals before you
            hit publish—so your page earns higher click-through rates on Google and clean citations
            in AI answers.
          </p>
        </div>

        <div className="inline-flex rounded-2xl border border-slate-200 bg-slate-50 p-1.5 dark:border-slate-800 dark:bg-[#0B1222]">
          <button
            type="button"
            onClick={() => setTab("serp-ctr")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
              tab === "serp-ctr"
                ? "bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>Meta Title &amp; CTR</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("ai-overview")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
              tab === "ai-overview"
                ? "bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            <FileSearch className="h-4 w-4" aria-hidden="true" />
            <span>AI Overview Block</span>
          </button>
        </div>
      </div>

      {/* 2-Column Workbench */}
      <div className="mt-8 grid items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left: 0-100 Content Score Breakdown */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/60 p-6 dark:border-slate-800 dark:bg-[#0B1120] lg:col-span-5">
          <div className="flex items-center gap-5">
            {/* Crisp SVG Score Ring */}
            <div className="relative grid h-24 w-24 shrink-0 place-items-center">
              <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96" aria-hidden="true">
                <circle
                  cx="48"
                  cy="48"
                  r="40"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  className="text-slate-200 dark:text-slate-800"
                />
                <circle
                  cx="48"
                  cy="48"
                  r="40"
                  fill="none"
                  stroke="#5271FF"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray="251.2"
                  strokeDashoffset="15.1"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
                  94
                </span>
                <span className="font-mono text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                  / 100
                </span>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4361EE] dark:text-[#93B4FF]">
                <Target className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Live Content Score</span>
              </div>
              <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                Publish-Ready Benchmark
              </p>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                Updates dynamically as you edit headings, entities, and meta copy.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-3.5 border-t border-slate-200 pt-5 dark:border-slate-800">
            {SCORE_PILLARS.map((pillar) => (
              <div key={pillar.label}>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-700 dark:text-slate-300">{pillar.label}</span>
                  <span className="font-mono text-slate-900 dark:text-white">{pillar.score}</span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    style={{ width: `${pillar.score}%` }}
                    className="h-full rounded-full bg-[#5271FF]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Pixel-Validated SERP / AI Overview Preview */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B1222] lg:col-span-7">
          {tab === "serp-ctr" ? (
            <>
              <div>
                <div className="flex items-center justify-between border-b border-slate-200 pb-3.5 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Google Desktop SERP Snippet Preview
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#3B5BDB] dark:text-[#93B4FF]">
                    <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                    No Truncation
                  </span>
                </div>

                {/* Authentic SERP Card */}
                <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#0F172A]">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    northstarops.io › guides › b2b-onboarding-emails
                  </p>
                  <h3 className="mt-1.5 text-lg font-bold leading-snug text-[#1a0dab] dark:text-[#8ab4f8]">
                    B2B Onboarding Emails That Cut Trial Churn in 30 Days
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    See the exact Day-1 to Day-14 email sequence high-retention SaaS teams use to
                    activate new accounts faster and turn free trials into paid plans.
                  </p>
                </div>
              </div>

              {/* Pixel Width Telemetry */}
              <div className="mt-6 grid gap-4 border-t border-slate-200 pt-5 dark:border-slate-800 sm:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-600 dark:text-slate-400">Meta Title Width</span>
                    <span className="font-mono text-slate-900 dark:text-white">532 / 580 px</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div className="h-full w-[90%] rounded-full bg-[#5271FF]" />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-600 dark:text-slate-400">
                      Meta Description Width
                    </span>
                    <span className="font-mono text-slate-900 dark:text-white">884 / 920 px</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div className="h-full w-[95%] rounded-full bg-[#5271FF]" />
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <div className="flex items-center justify-between border-b border-slate-200 pb-3.5 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    40-Word Direct Answer Extraction Preview
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#3B5BDB] dark:text-[#93B4FF]">
                    Citation-Ready Structure
                  </span>
                </div>

                <div className="mt-5 rounded-2xl border border-[#5271FF]/30 bg-[#5271FF]/5 p-5 dark:border-[#5271FF]/40 dark:bg-[#5271FF]/10">
                  <p className="text-xs font-semibold text-[#4361EE] dark:text-[#93B4FF]">
                    AI Search Summary · Sourced from your H2 Answer Block
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                    The most effective B2B onboarding sequences trigger emails from real activation
                    milestones rather than fixed calendar days—pairing a Day-1 quick-win setup
                    guide with a Day-3 check-in when a core workflow remains incomplete.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 dark:border-slate-700 dark:bg-[#0F172A]">
                      northstarops.io
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      39 words · Clear entity + direct answer under H2
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-6 border-t border-slate-200 pt-4 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-400">
                Every major section opens with a concise, self-contained answer so Google AI
                Overviews, ChatGPT Search, and Perplexity can quote your brand accurately.
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
