"use client";

import React, { useState } from "react";
import { AlignLeft, RotateCcw, SlidersHorizontal, Wand2 } from "lucide-react";

const CADENCE_FIRST_DRAFT = [88, 76, 84, 72];
const CADENCE_POLISHED = [34, 62, 40, 68, 30, 52];

export function ReadabilityHumanFlowSection() {
  const [highlightLong, setHighlightLong] = useState(true);
  const [highlightPassive, setHighlightPassive] = useState(true);
  const [polished, setPolished] = useState(false);

  const cadenceBars = polished ? CADENCE_POLISHED : CADENCE_FIRST_DRAFT;

  return (
    <section
      aria-labelledby="readability-inspector-heading"
      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0F172A] sm:p-8 lg:p-10"
    >
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-[#4361EE] dark:text-[#93B4FF]">
            Built-In Readability Inspector
          </p>
          <h2
            id="readability-inspector-heading"
            className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:text-4xl"
          >
            Highlight dense sentences and{" "}
            <span className="text-[#5271FF] dark:text-[#93B4FF]">
              adjust readability right inside your editor
            </span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
            Every first draft benefits from a quick editorial pass. Toggle live readability
            highlights inside Studio to spot long sentences or passive phrasing, then refine pacing
            to match your audience in one click.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPolished((prev) => !prev)}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
            polished
              ? "border border-slate-300 bg-slate-50 text-slate-700 hover:border-[#5271FF]/50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              : "bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25 hover:bg-[#4361EE]"
          }`}
        >
          {polished ? (
            <>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset to First Draft</span>
            </>
          ) : (
            <>
              <Wand2 className="h-4 w-4" aria-hidden="true" />
              <span>Run 1-Click Readability Polish</span>
            </>
          )}
        </button>
      </div>

      {/* Editor Inspector + Draft Canvas */}
      <div className="mt-8 grid items-stretch gap-6 lg:grid-cols-12 lg:gap-7">
        {/* Left: Real LeftStudioPanel-Style Readability Controls */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#0B1222] lg:col-span-5">
          <div>
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                <SlidersHorizontal className="h-4 w-4 text-[#5271FF]" aria-hidden="true" />
                <span>Readability Highlights</span>
              </div>
              <span className="font-mono text-xs font-bold text-[#4361EE] dark:text-[#93B4FF]">
                {polished ? "Grade 8" : "Grade 12"}
              </span>
            </div>

            {/* Interactive Toggle Switches */}
            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={() => setHighlightLong((prev) => !prev)}
                className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                  highlightLong
                    ? "border-amber-500/50 bg-amber-500/10 text-slate-900 dark:text-white"
                    : "border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-400"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500" aria-hidden="true" />
                  <span>Long Sentences (&gt; 24 words)</span>
                </span>
                <span className="font-mono text-[11px] font-bold">
                  {polished ? "0 found" : "2 found"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setHighlightPassive((prev) => !prev)}
                className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                  highlightPassive
                    ? "border-[#5271FF]/50 bg-[#5271FF]/10 text-slate-900 dark:text-white"
                    : "border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-400"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#5271FF]" aria-hidden="true" />
                  <span>Passive Voice Clauses</span>
                </span>
                <span className="font-mono text-[11px] font-bold">
                  {polished ? "0 found" : "1 found"}
                </span>
              </button>
            </div>

            {/* Live Metrics */}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0F172A]">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Avg. Sentence</p>
                <p className="mt-0.5 font-mono text-base font-extrabold text-slate-900 dark:text-white">
                  {polished ? "14 words" : "29 words"}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0F172A]">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Scan Score</p>
                <p className="mt-0.5 font-mono text-base font-extrabold text-[#4361EE] dark:text-[#93B4FF]">
                  {polished ? "94 / 100" : "71 / 100"}
                </p>
              </div>
            </div>
          </div>

          {/* Animated Sentence Cadence Rhythm */}
          <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Sentence Length Rhythm
              </span>
              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                {polished ? "Balanced & Scannable" : "Heavy Blocks"}
              </span>
            </div>
            <div className="mt-2.5 space-y-2">
              {cadenceBars.map((width, idx) => (
                <div
                  key={idx}
                  className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
                >
                  <div
                    style={{ width: `${width}%` }}
                    className={`h-full rounded-full transition-all duration-500 ${
                      polished ? "bg-[#5271FF]" : "bg-amber-500/80"
                    }`}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Live Draft Canvas Responding to Highlight Toggles */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B1120] lg:col-span-7">
          <div>
            <div className="flex items-center justify-between border-b border-slate-200 pb-3.5 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                <AlignLeft className="h-4 w-4 text-[#5271FF]" aria-hidden="true" />
                <span>
                  {polished ? "Polished Draft · Ready to Publish" : "Generated First Draft · Inspector Active"}
                </span>
              </div>
              <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {polished ? "6 short sentences" : "2 long sentences"}
              </span>
            </div>

            {polished ? (
              <div className="mt-5 space-y-4 text-sm leading-7 text-slate-800 dark:text-slate-200 sm:text-base">
                <p>
                  <strong className="font-bold text-slate-900 dark:text-white">
                    Slow checkout pages quietly drain paid traffic.
                  </strong>{" "}
                  When a mobile form stalls for more than three seconds, nearly one in four buyers
                  leaves before entering payment details.
                </p>
                <p>
                  Start by removing optional fields and pre-loading shipping rates in the
                  background. Your team can recover lost checkouts in a single sprint—without
                  rebuilding the entire storefront.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-4 text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
                <p>
                  <span
                    className={`rounded px-1 transition duration-200 ${
                      highlightLong
                        ? "bg-amber-500/20 text-slate-900 dark:text-amber-100"
                        : ""
                    }`}
                  >
                    When mobile checkout forms require more than three seconds to load shipping
                    options and validate fields, nearly a quarter of high-intent buyers exit the
                    funnel before entering their payment details.
                  </span>
                </p>
                <p>
                  <span
                    className={`rounded px-1 transition duration-200 ${
                      highlightPassive
                        ? "bg-[#5271FF]/15 text-[#3B5BDB] dark:bg-[#5271FF]/30 dark:text-[#BFD4FF]"
                        : ""
                    }`}
                  >
                    Lost checkout conversions can be recovered by ecommerce teams
                  </span>{" "}
                  <span
                    className={`rounded px-1 transition duration-200 ${
                      highlightLong
                        ? "bg-amber-500/20 text-slate-900 dark:text-amber-100"
                        : ""
                    }`}
                  >
                    when non-essential form inputs are stripped away and real-time shipping rates
                    are pre-loaded asynchronously in the background during cart review.
                  </span>
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <span>
              {polished
                ? "Readability updated in place — keep editing manually or ask Article AI."
                : "Toggle highlights on the left or run 1-click polish to tighten this passage."}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
