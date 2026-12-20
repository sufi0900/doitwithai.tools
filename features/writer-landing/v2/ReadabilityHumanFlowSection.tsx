"use client";

import React, { useState } from "react";
import { AlignLeft, Gauge } from "lucide-react";

type DraftView = "studio" | "generic";

const RHYTHM_BARS: Record<DraftView, number[]> = {
  generic: [94, 88, 92, 86, 90],
  studio: [36, 68, 42, 74, 32, 58],
};

export function ReadabilityHumanFlowSection() {
  const [view, setView] = useState<DraftView>("studio");
  const isStudio = view === "studio";

  return (
    <section
      aria-labelledby="readability-human-flow-heading"
      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0F172A] sm:p-8 lg:p-10"
    >
      {/* Header + Toggle */}
      <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-[#4361EE] dark:text-[#93B4FF]">
            Readability &amp; Editorial Pacing
          </p>
          <h2
            id="readability-human-flow-heading"
            className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:text-4xl"
          >
            Drafts that read like a sharp editor—{" "}
            <span className="text-[#5271FF] dark:text-[#93B4FF]">not a robotic wall of text</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
            Readers bounce the second an article feels padded or monotonous. Studio tracks reading
            grade, sentence cadence, and passive voice live so every section stays clear, scannable,
            and engaging from top to bottom.
          </p>
        </div>

        <div className="inline-flex rounded-2xl border border-slate-200 bg-slate-50 p-1.5 dark:border-slate-800 dark:bg-[#0B1222]">
          <button
            type="button"
            onClick={() => setView("studio")}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
              isStudio
                ? "bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            Human-Paced Studio Draft
          </button>
          <button
            type="button"
            onClick={() => setView("generic")}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
              !isStudio
                ? "bg-slate-900 text-white dark:bg-slate-700"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            Generic AI Draft
          </button>
        </div>
      </div>

      {/* Split Workspace */}
      <div className="mt-8 grid items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left: Live Passage Comparison */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/60 p-6 dark:border-slate-800 dark:bg-[#0B1120] lg:col-span-7">
          <div>
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-3.5 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                <AlignLeft className="h-4 w-4 text-[#5271FF]" aria-hidden="true" />
                <span>{isStudio ? "Studio Editorial Output" : "Typical Unedited AI Paragraph"}</span>
              </div>
              <span
                className={`font-mono text-xs font-bold ${
                  isStudio
                    ? "text-[#3B5BDB] dark:text-[#93B4FF]"
                    : "text-amber-700 dark:text-amber-400"
                }`}
              >
                {isStudio ? "Clear · Scannable" : "Dense · 3 Issues Flagged"}
              </span>
            </div>

            {isStudio ? (
              <div className="mt-5 space-y-3.5 text-sm leading-7 text-slate-800 dark:text-slate-200 sm:text-base">
                <p>
                  <strong className="font-bold text-slate-900 dark:text-white">
                    Slow checkout pages quietly kill paid traffic.
                  </strong>{" "}
                  When a mobile form takes more than three seconds to respond, nearly one in four
                  buyers leaves before entering a card.
                </p>
                <p>
                  Start by cutting non-essential fields and pre-loading shipping rates in the
                  background. Most teams recover lost conversions in a single sprint—without
                  redesigning the entire store.
                </p>
              </div>
            ) : (
              <div className="mt-5 text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
                <p>
                  <span className="rounded bg-amber-500/20 px-1 text-amber-900 underline decoration-amber-500 decoration-wavy underline-offset-4 dark:text-amber-200">
                    In today&apos;s ever-evolving digital landscape,
                  </span>{" "}
                  it is widely recognized that checkout optimization{" "}
                  <span className="rounded bg-rose-500/15 px-1 text-rose-900 underline decoration-rose-500 underline-offset-4 dark:text-rose-200">
                    is considered by many ecommerce businesses to be
                  </span>{" "}
                  an essential component of maximizing overall conversion performance because
                  customers who are faced with slow loading speeds and complicated multi-step forms
                  will frequently abandon their shopping carts prior to completing the transaction.
                </p>
              </div>
            )}
          </div>

          {/* Inline Diagnostic Footnote */}
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-200 pt-4 text-xs dark:border-slate-800">
            {isStudio ? (
              <>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Direct lead sentence (7 words)
                </span>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Active voice throughout
                </span>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Zero cliché openers
                </span>
              </>
            ) : (
              <>
                <span className="font-semibold text-amber-700 dark:text-amber-400">
                  Cliché AI opener
                </span>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <span className="font-semibold text-rose-700 dark:text-rose-400">
                  Passive phrasing
                </span>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <span className="font-semibold text-rose-700 dark:text-rose-400">
                  61-word single sentence
                </span>
              </>
            )}
          </div>
        </div>

        {/* Right: Live Readability Telemetry */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B1222] lg:col-span-5">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Gauge className="h-4 w-4 text-[#5271FF]" aria-hidden="true" />
              <h3>Live Readability Telemetry</h3>
            </div>

            <div className="mt-5 divide-y divide-slate-200 dark:divide-slate-800">
              <div className="flex items-center justify-between py-3 first:pt-0">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Flesch Reading Grade
                </span>
                <span
                  className={`font-mono text-sm font-bold ${
                    isStudio
                      ? "text-[#3B5BDB] dark:text-[#93B4FF]"
                      : "text-amber-700 dark:text-amber-400"
                  }`}
                >
                  {isStudio ? "Grade 8 (Clear)" : "Grade 16 (Dense)"}
                </span>
              </div>

              <div className="flex items-center justify-between py-3">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Avg. Sentence Length
                </span>
                <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                  {isStudio ? "14 words" : "61 words"}
                </span>
              </div>

              <div className="flex items-center justify-between py-3">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Passive Voice Share
                </span>
                <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                  {isStudio ? "0%" : "34%"}
                </span>
              </div>
            </div>
          </div>

          {/* Sentence Rhythm Visualizer */}
          <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Sentence Cadence Rhythm
              </span>
              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                {isStudio ? "Varied (Natural)" : "Flat (Monotonous)"}
              </span>
            </div>
            <div className="mt-3 space-y-2">
              {RHYTHM_BARS[view].map((width, idx) => (
                <div
                  key={`${view}-${idx}`}
                  className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                >
                  <div
                    style={{ width: `${width}%` }}
                    className={`h-full rounded-full transition-all duration-300 ${
                      isStudio ? "bg-[#5271FF]" : "bg-amber-500/80"
                    }`}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
