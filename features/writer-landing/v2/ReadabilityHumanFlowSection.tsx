"use client";

import React, { useState } from "react";
import { AlignLeft, RotateCcw, SlidersHorizontal, Wand2 } from "lucide-react";

type HighlightKey = "veryHard" | "hard" | "passive" | "simpler";

interface HighlightConfig {
  key: HighlightKey;
  label: string;
  countBefore: number;
  dotClass: string;
  activeCardClass: string;
}

const HIGHLIGHT_CONFIGS: HighlightConfig[] = [
  {
    key: "veryHard",
    label: "Very Hard to Read",
    countBefore: 1,
    dotClass: "bg-rose-500",
    activeCardClass: "border-rose-500/50 bg-rose-500/10 text-slate-900 dark:text-white",
  },
  {
    key: "hard",
    label: "Hard to Read",
    countBefore: 1,
    dotClass: "bg-amber-400",
    activeCardClass: "border-amber-500/50 bg-amber-500/10 text-slate-900 dark:text-white",
  },
  {
    key: "passive",
    label: "Passive Voice",
    countBefore: 2,
    dotClass: "bg-emerald-500",
    activeCardClass: "border-emerald-500/50 bg-emerald-500/10 text-slate-900 dark:text-white",
  },
  {
    key: "simpler",
    label: "Wordy / Simpler Phrases",
    countBefore: 2,
    dotClass: "bg-sky-500",
    activeCardClass: "border-sky-500/50 bg-sky-500/10 text-slate-900 dark:text-white",
  },
];

const CADENCE_DRAFT = [92, 74, 86, 68];
const CADENCE_POLISHED = [36, 62, 40, 66, 30, 52];

export function ReadabilityHumanFlowSection() {
  const [toggles, setToggles] = useState<Record<HighlightKey, boolean>>({
    veryHard: true,
    hard: true,
    passive: true,
    simpler: true,
  });
  const [polished, setPolished] = useState(false);

  const toggleKey = (key: HighlightKey) => {
    setToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const cadenceBars = polished ? CADENCE_POLISHED : CADENCE_DRAFT;

  return (
    <section
      aria-labelledby="readability-inspector-heading"
      className="rounded-[26px] border border-slate-300/85 bg-white p-6 shadow-[0_20px_54px_-24px_rgba(15,23,42,0.16),0_2px_8px_rgba(15,23,42,0.04)] sm:p-8 lg:p-10 dark:border-white/[0.09] dark:bg-[#0F172A] dark:shadow-[0_26px_68px_-24px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.05)]"
    >
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.15em] text-[#4361EE] dark:text-[#93B4FF]">
            Built-In Readability Inspector
          </p>
          <h2
            id="readability-inspector-heading"
            className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:text-4xl"
          >
            Color-coded readability checks{" "}
            <span className="text-[#5271FF] dark:text-[#93B4FF]">
              built right into your editor
            </span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
            Spot very hard sentences, dense paragraphs, passive voice, and wordy phrases directly on
            your draft—then tighten pacing and clarity to match your audience in one click.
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
              <span>View First Draft</span>
            </>
          ) : (
            <>
              <Wand2 className="h-4 w-4" aria-hidden="true" />
              <span>Run 1-Click Readability Polish</span>
            </>
          )}
        </button>
      </div>

      {/* Main Split: 4-Color Inspector + Expanded Live Draft */}
      <div className="mt-8 grid items-stretch gap-6 lg:grid-cols-12 lg:gap-7">
        {/* Left: 4-Category Color Highlight Controls */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#0B1222] lg:col-span-5">
          <div>
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                <SlidersHorizontal className="h-4 w-4 text-[#5271FF]" aria-hidden="true" />
                <span>Highlight Layers</span>
              </div>
              <span
                className={`font-mono text-xs font-bold ${
                  polished
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-amber-600 dark:text-amber-400"
                }`}
              >
                {polished ? "✓ Grade 8 · Clear" : "Grade 13 · Dense"}
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {HIGHLIGHT_CONFIGS.map((cfg) => {
                const isOn = toggles[cfg.key];
                return (
                  <button
                    key={cfg.key}
                    type="button"
                    onClick={() => toggleKey(cfg.key)}
                    className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                      isOn
                        ? cfg.activeCardClass
                        : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-400"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${cfg.dotClass}`}
                        aria-hidden="true"
                      />
                      <span>{cfg.label}</span>
                    </span>
                    <span className="font-mono text-[11px] font-bold">
                      {polished ? "0" : cfg.countBefore}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Live Metrics */}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0F172A]">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Avg. Sentence</p>
                <p className="mt-0.5 font-mono text-base font-extrabold text-slate-900 tabular-nums dark:text-white">
                  {polished ? "14 words" : "27 words"}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0F172A]">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Clarity Score</p>
                <p
                  className={`mt-0.5 font-mono text-base font-extrabold tabular-nums ${
                    polished
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-amber-600 dark:text-amber-400"
                  }`}
                >
                  {polished ? "94 / 100" : "68 / 100"}
                </p>
              </div>
            </div>
          </div>

          {/* Sentence Rhythm Bars */}
          <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Sentence Length Pacing
              </span>
              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                {polished ? "Varied & Scannable" : "Long Uniform Blocks"}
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
                    className={`h-full rounded-full transition-all duration-500 ease-out ${
                      polished ? "bg-emerald-500" : "bg-amber-500/80"
                    }`}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Expanded 3-Paragraph Draft with All 4 Color Highlights */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B1120] lg:col-span-7">
          <div>
            <div className="flex items-center justify-between border-b border-slate-200 pb-3.5 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                <AlignLeft className="h-4 w-4 text-[#5271FF]" aria-hidden="true" />
                <span>
                  {polished ? "Polished Draft · Ready to Publish" : "First Draft · 6 Readability Suggestions"}
                </span>
              </div>
              <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {polished ? "0 issues remaining" : "4 color layers active"}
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
                  Cut optional fields first and pre-load shipping rates in the background. Your
                  storefront team can fix both bottlenecks in one sprint without rebuilding checkout
                  from scratch.
                </p>
                <p>
                  Track drop-off by step every week so you catch slow payment scripts before they
                  erode ad spend.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-4 text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
                <p>
                  <span
                    className={`rounded px-1 transition duration-200 ${
                      toggles.veryHard
                        ? "bg-rose-500/20 text-slate-900 dark:text-rose-100"
                        : ""
                    }`}
                  >
                    When mobile ecommerce checkout pages require more than three seconds to load
                    dynamic shipping rates, validate billing inputs, and initialize third-party
                    scripts, nearly a quarter of high-intent shoppers abandon their carts before
                    entering payment details.
                  </span>
                </p>
                <p>
                  <span
                    className={`rounded px-1 transition duration-200 ${
                      toggles.passive
                        ? "bg-emerald-500/20 text-emerald-950 dark:text-emerald-100"
                        : ""
                    }`}
                  >
                    Lost checkout conversions can be recovered by storefront teams
                  </span>{" "}
                  <span
                    className={`rounded px-1 transition duration-200 ${
                      toggles.simpler
                        ? "bg-sky-500/20 text-sky-950 dark:text-sky-100"
                        : ""
                    }`}
                  >
                    in order to
                  </span>{" "}
                  protect paid acquisition budgets{" "}
                  <span
                    className={`rounded px-1 transition duration-200 ${
                      toggles.hard
                        ? "bg-amber-400/25 text-slate-900 dark:text-amber-100"
                        : ""
                    }`}
                  >
                    by removing optional input fields and asynchronously pre-loading shipping
                    estimates during cart review.
                  </span>
                </p>
                <p>
                  <span
                    className={`rounded px-1 transition duration-200 ${
                      toggles.simpler
                        ? "bg-sky-500/20 text-sky-950 dark:text-sky-100"
                        : ""
                    }`}
                  >
                    At this point in time,
                  </span>{" "}
                  step-by-step funnel drop-off{" "}
                  <span
                    className={`rounded px-1 transition duration-200 ${
                      toggles.passive
                        ? "bg-emerald-500/20 text-emerald-950 dark:text-emerald-100"
                        : ""
                    }`}
                  >
                    should be monitored weekly by growth leads
                  </span>{" "}
                  before slow scripts erode return on ad spend.
                </p>
              </div>
            )}
          </div>

          {/* Color Key Footer */}
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-200 pt-4 text-[11px] font-semibold text-slate-600 dark:border-slate-800 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-500" /> Very Hard
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-400" /> Hard
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Passive
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sky-500" /> Wordy Phrase
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
