"use client";

import React, { useState } from "react";
import { FileSearch, Globe, RotateCcw, Search, Sliders, Target, TrendingUp } from "lucide-react";

type PreviewTab = "serp-ctr" | "ai-overview";

interface QuickFix {
  id: "meta" | "nlp" | "answer";
  label: string;
  gain: number;
  detail: string;
}

const QUICK_FIXES: QuickFix[] = [
  {
    id: "meta",
    label: "Tighten Meta Title to 532 px",
    gain: 8,
    detail: "Removes SERP ellipsis truncation",
  },
  {
    id: "nlp",
    label: "Cover 4 Missing NLP Entities",
    gain: 7,
    detail: "Boosts topical depth from 78% → 94%",
  },
  {
    id: "answer",
    label: "Add 40-Word Direct Answer Block",
    gain: 6,
    detail: "Targets Google AI Overview citation",
  },
];

export function ContentScoreCtrSection() {
  const [tab, setTab] = useState<PreviewTab>("serp-ctr");
  const [appliedFixes, setAppliedFixes] = useState<Record<QuickFix["id"], boolean>>({
    meta: true,
    nlp: false,
    answer: true,
  });

  const toggleFix = (id: QuickFix["id"]) => {
    setAppliedFixes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const applyAll = () => setAppliedFixes({ meta: true, nlp: true, answer: true });
  const resetFixes = () => setAppliedFixes({ meta: false, nlp: false, answer: false });

  const baseScore = 74;
  const totalGain = QUICK_FIXES.reduce((sum, fix) => sum + (appliedFixes[fix.id] ? fix.gain : 0), 0);
  const score = baseScore + totalGain;

  const circumference = 251.2;
  const dashOffset = circumference - (score / 100) * circumference;

  const pillars = [
    { label: "Search Intent & Headings", val: appliedFixes.answer ? 96 : 82 },
    { label: "NLP Topic Coverage", val: appliedFixes.nlp ? 94 : 78 },
    { label: "Meta Title & CTR Fit", val: appliedFixes.meta ? 96 : 72 },
  ];

  const allApplied = appliedFixes.meta && appliedFixes.nlp && appliedFixes.answer;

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
            Test fixes live and preview{" "}
            <span className="text-[#5271FF] dark:text-[#93B4FF]">
              Google SERP CTR &amp; AI Overviews
            </span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
            Click any optimization below to watch the Content Score animate live and see how your
            page renders in classic Google search results and AI Overview citations before you
            publish.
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
            <span>Google SERP CTR</span>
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
            <span>Google AI Overview</span>
          </button>
        </div>
      </div>

      {/* Interactive Workbench */}
      <div className="mt-8 grid items-stretch gap-6 lg:grid-cols-12 lg:gap-7">
        {/* Left: Live Animated Score Ring + Clickable Fixes */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-[#0B1222] lg:col-span-5">
          <div>
            <div className="flex items-center gap-5">
              {/* Animated SVG Ring */}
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
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    className="transition-all duration-500 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">
                    {score}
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
                  {score >= 90 ? "Publish-Ready" : score >= 82 ? "Strong Draft" : "Needs Polish"}
                </p>
                <button
                  type="button"
                  onClick={allApplied ? resetFixes : applyAll}
                  className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#4361EE] hover:underline dark:text-[#93B4FF]"
                >
                  {allApplied ? (
                    <>
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>Reset score</span>
                    </>
                  ) : (
                    <span>Apply all fixes →</span>
                  )}
                </button>
              </div>
            </div>

            {/* Interactive Optimization Switches */}
            <div className="mt-5 space-y-2.5 border-t border-slate-200 pt-5 dark:border-slate-800">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <Sliders className="h-3.5 w-3.5 text-[#5271FF]" aria-hidden="true" />
                <span>Click to toggle live optimizations</span>
              </div>
              {QUICK_FIXES.map((fix) => {
                const active = appliedFixes[fix.id];
                return (
                  <button
                    key={fix.id}
                    type="button"
                    onClick={() => toggleFix(fix.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition ${
                      active
                        ? "border-[#5271FF] bg-[#5271FF]/10 dark:bg-[#5271FF]/20"
                        : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#0F172A]"
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                        {fix.label}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{fix.detail}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[11px] font-bold ${
                        active
                          ? "bg-[#5271FF] text-white"
                          : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      +{fix.gain}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Animated Pillar Bars */}
          <div className="mt-5 space-y-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
            {pillars.map((pillar) => (
              <div key={pillar.label}>
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span className="text-slate-600 dark:text-slate-400">{pillar.label}</span>
                  <span className="font-mono text-slate-900 tabular-nums dark:text-white">
                    {pillar.val}
                  </span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    style={{ width: `${pillar.val}%` }}
                    className="h-full rounded-full bg-[#5271FF] transition-all duration-500 ease-out"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Authentic Google Search & AI Overview Browser Simulation */}
        <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0B1120] lg:col-span-7">
          {/* Authentic Google Browser Bar */}
          <div className="border-b border-slate-200 bg-slate-50 px-5 py-3.5 dark:border-slate-800 dark:bg-[#0F172A]">
            <div className="flex items-center gap-3">
              <span className="text-lg font-extrabold tracking-tight" aria-label="Google">
                <span className="text-[#4285F4]">G</span>
                <span className="text-[#EA4335]">o</span>
                <span className="text-[#FBBC05]">o</span>
                <span className="text-[#4285F4]">g</span>
                <span className="text-[#34A853]">l</span>
                <span className="text-[#EA4335]">e</span>
              </span>
              <div className="flex flex-1 items-center justify-between rounded-full border border-slate-300 bg-white px-4 py-1.5 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                <span className="truncate">
                  {tab === "serp-ctr"
                    ? "b2b onboarding emails to reduce trial churn"
                    : "how do b2b onboarding emails cut trial churn"}
                </span>
                <Search className="h-3.5 w-3.5 shrink-0 text-[#5271FF]" aria-hidden="true" />
              </div>
            </div>
          </div>

          {/* Preview Body */}
          <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
            {tab === "serp-ctr" ? (
              <>
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      Desktop Organic Result
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-mono font-bold ${
                        appliedFixes.meta
                          ? "text-[#3B5BDB] dark:text-[#93B4FF]"
                          : "text-amber-700 dark:text-amber-400"
                      }`}
                    >
                      <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                      {appliedFixes.meta ? "Clean Fit · No Truncation" : "Title Truncated"}
                    </span>
                  </div>

                  {/* Live Google SERP Card */}
                  <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#0F172A]">
                    <div className="flex items-center gap-2">
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-[#5271FF] text-[10px] font-extrabold text-white">
                        NO
                      </span>
                      <div className="text-xs leading-tight">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          Northstar Ops
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          https://northstarops.io › guides › b2b-onboarding-emails
                        </p>
                      </div>
                    </div>

                    <h3 className="mt-2.5 text-lg font-bold leading-snug text-[#1a0dab] dark:text-[#8ab4f8]">
                      {appliedFixes.meta
                        ? "B2B Onboarding Emails That Cut Trial Churn in 30 Days"
                        : "The Complete Ultimate Guide to B2B SaaS Onboarding Email Sequences That Cut Trial Churn..."}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      See the exact Day-1 to Day-14 email sequence high-retention SaaS teams use to
                      activate new accounts faster and turn free trials into paid plans.
                    </p>
                  </div>
                </div>

                {/* Animated Pixel Bars */}
                <div className="mt-6 grid gap-4 border-t border-slate-200 pt-5 dark:border-slate-800 sm:grid-cols-2">
                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-600 dark:text-slate-400">Meta Title Width</span>
                      <span
                        className={`font-mono ${
                          appliedFixes.meta
                            ? "text-slate-900 dark:text-white"
                            : "text-amber-700 dark:text-amber-400"
                        }`}
                      >
                        {appliedFixes.meta ? "532 / 580 px" : "624 / 580 px"}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        style={{ width: appliedFixes.meta ? "90%" : "100%" }}
                        className={`h-full rounded-full transition-all duration-500 ${
                          appliedFixes.meta ? "bg-[#5271FF]" : "bg-amber-500"
                        }`}
                      />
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
              /* Authentic Google AI Overview Simulation */
              <div className="flex flex-1 flex-col justify-between">
                <div className="rounded-2xl border border-[#5271FF]/25 bg-gradient-to-b from-[#5271FF]/10 to-white p-5 dark:border-[#5271FF]/30 dark:from-[#5271FF]/15 dark:to-[#0F172A]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold tracking-tight text-slate-900 dark:text-white">
                      AI Overview
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-[#4361EE] dark:text-[#93B4FF]">
                      {appliedFixes.answer ? "Your Article Cited #1" : "Enable Direct Answer Fix"}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-4 md:grid-cols-12">
                    {/* Left AI Summary Copy */}
                    <div className="space-y-2.5 text-xs leading-relaxed text-slate-800 dark:text-slate-200 md:col-span-7 sm:text-sm">
                      <p>
                        B2B teams cut first-month trial churn by triggering onboarding emails from{" "}
                        <strong className="font-semibold text-slate-900 dark:text-white">
                          real activation milestones
                        </strong>{" "}
                        rather than fixed calendar days
                        {appliedFixes.answer && (
                          <span className="ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#5271FF]/20 font-mono text-[10px] font-bold text-[#3B5BDB] dark:text-[#BFD4FF]">
                            1
                          </span>
                        )}
                        .
                      </p>
                      <ul className="space-y-1.5 pl-4 text-xs text-slate-700 list-disc dark:text-slate-300">
                        <li>Send a Day-1 quick-win workflow guide immediately after signup.</li>
                        <li>Trigger a Day-3 check-in only if the core integration is incomplete.</li>
                      </ul>
                    </div>

                    {/* Right Cited Source Cards Column */}
                    <div className="space-y-2 md:col-span-5">
                      <div
                        className={`rounded-xl border p-3 transition duration-300 ${
                          appliedFixes.answer
                            ? "border-[#5271FF] bg-white shadow-sm dark:bg-[#0B1222]"
                            : "border-dashed border-slate-300 bg-slate-50/70 opacity-60 dark:border-slate-700 dark:bg-slate-900/50"
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-900 dark:text-white">
                          <Globe className="h-3 w-3 text-[#5271FF]" aria-hidden="true" />
                          <span>Northstar Ops</span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                          B2B Onboarding Emails That Cut Trial Churn in 30 Days
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-200 bg-white/70 p-3 dark:border-slate-800 dark:bg-[#0B1222]/70">
                        <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          saasmetrics.org
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500 dark:text-slate-400">
                          2026 Trial Activation Benchmarks
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                  Toggle <strong className="text-slate-700 dark:text-slate-200">Add 40-Word Direct Answer Block</strong> on
                  the left to see how structured H2 answer blocks earn the #1 citation slot.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
