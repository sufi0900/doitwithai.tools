"use client";

import React from "react";

export interface ProminentContentScoreCardProps {
  score: number;
  targetBenchmark?: number;
  wordCount: number;
  optimalTermsCount: number;
  totalTermsCount: number;
  issueCount: number;
}

/**
 * Enlarged, high-prominence Content Score Hero Gauge for the top of the right
 * inspector's Score tab. Uses a 120px SVG ring with crisp tabular numerals.
 */
export function ProminentContentScoreCard({
  score,
  targetBenchmark = 80,
  wordCount,
  optimalTermsCount,
  totalTermsCount,
  issueCount,
}: ProminentContentScoreCardProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  const toneColor =
    clamped >= 80 ? "#10B981" : clamped >= 60 ? "#4F6BFF" : "#F59E0B";
  const statusLabel =
    clamped >= 80
      ? "Publish-Ready"
      : clamped >= 60
        ? "Good Progress"
        : "Needs Optimization";

  return (
    <div
      data-testid="prominent-content-score-card"
      className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#181C24]"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Content Score
        </span>
        <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium tabular-nums text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300">
          Target {targetBenchmark}+
        </span>
      </div>

      <div className="mt-3 flex flex-col items-center justify-center py-2">
        <div className="relative flex h-[120px] w-[120px] items-center justify-center">
          <svg
            width="120"
            height="120"
            viewBox="0 0 120 120"
            className="-rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="9"
              className="text-slate-200 dark:text-white/[0.08]"
            />
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke={toneColor}
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{ transition: "stroke-dashoffset 400ms ease" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-3xl font-bold leading-none tracking-tight tabular-nums text-slate-900 dark:text-white">
              {clamped}
            </span>
            <span className="mt-0.5 text-[11px] font-medium tabular-nums text-slate-400">
              / 100
            </span>
          </div>
        </div>

        <p
          className="mt-2 text-xs font-semibold"
          style={{ color: toneColor }}
        >
          {statusLabel}
        </p>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-200/80 pt-3 text-center dark:border-white/[0.08]">
        <div>
          <p className="text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
            {wordCount.toLocaleString()}
          </p>
          <p className="text-[10px] text-slate-500 dark:text-slate-400">
            Words
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
            {optimalTermsCount}/{totalTermsCount}
          </p>
          <p className="text-[10px] text-slate-500 dark:text-slate-400">
            NLP Terms
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
            {issueCount}
          </p>
          <p className="text-[10px] text-slate-500 dark:text-slate-400">
            Checks Left
          </p>
        </div>
      </div>
    </div>
  );
}
