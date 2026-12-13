"use client";

import React, { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";

export interface StudioPipelineStep {
  id: string;
  label: string;
  detail: string;
}

export interface StudioPipelineProgressCardProps {
  title: string;
  subtitle?: string;
  steps: StudioPipelineStep[];
  /** Approximate duration per step in ms for progressive visual advancement */
  stepDurationMs?: number;
  /** Number of output-matched shimmer skeleton rows to render beneath the steps */
  skeletonRows?: number;
  testId?: string;
}

/**
 * Reusable live backend pipeline progress & shimmer stage compliant with
 * docs/UX_LOADING_EXPERIENCE_STANDARD.md (matte charcoal #14171D / crisp white #FFFFFF).
 * Replaces static button-only spinners with transparent, real-time step feedback.
 */
export function StudioPipelineProgressCard({
  title,
  subtitle,
  steps,
  stepDurationMs = 2400,
  skeletonRows = 3,
  testId = "studio-pipeline-progress-card",
}: StudioPipelineProgressCardProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [dotCount, setDotCount] = useState(1);

  useEffect(() => {
    setActiveIndex(0);
    setElapsedMs(0);
    const start = Date.now();
    const timer = window.setInterval(() => {
      const elapsed = Date.now() - start;
      setElapsedMs(elapsed);
      setDotCount((d) => (d % 3) + 1);
      const nextIndex = Math.min(
        Math.max(steps.length - 1, 0),
        Math.floor(elapsed / stepDurationMs),
      );
      setActiveIndex(nextIndex);
    }, 350);

    return () => window.clearInterval(timer);
  }, [steps.length, stepDurationMs]);

  const currentStep = steps[activeIndex] || steps[0];
  const dots = ".".repeat(dotCount);
  const secondsLabel = `${(elapsedMs / 1000).toFixed(1)}s`;

  return (
    <div
      data-testid={testId}
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="relative overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]"
    >
      <style>{`
        @keyframes studioShimmerSweep {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>

      {/* Top live status header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-white/[0.08] dark:bg-[#14171D]">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#3B5BDB]/10 text-[#3B5BDB] dark:bg-[#4F6BFF]/15 dark:text-[#4F6BFF]">
            <Loader2 size={14} className="animate-spin" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
              {title}
              <span className="inline-block w-4 text-left text-[#3B5BDB] dark:text-[#4F6BFF]">
                {dots}
              </span>
            </p>
            {subtitle && (
              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <span className="shrink-0 rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-slate-600 dark:border-white/[0.08] dark:bg-[#181C24] dark:text-slate-300">
          Step {Math.min(activeIndex + 1, steps.length)}/{steps.length} ·{" "}
          {secondsLabel}
        </span>
      </div>

      {/* Live pipeline steps */}
      <div className="relative p-4 sm:p-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(105deg, transparent 28%, rgba(79,107,255,0.06) 48%, rgba(255,255,255,0.08) 52%, transparent 72%)",
            animation: "studioShimmerSweep 2s ease-in-out infinite",
          }}
        />

        <div className="relative z-10 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map((step, idx) => {
            const isDone = idx < activeIndex;
            const isActive = idx === activeIndex;
            return (
              <div
                key={step.id}
                className={`flex items-start gap-2.5 rounded-lg border px-3 py-2.5 transition ${
                  isActive
                    ? "border-[#3B5BDB]/40 bg-[#3B5BDB]/[0.05] dark:border-[#4F6BFF]/40 dark:bg-[#4F6BFF]/[0.08]"
                    : isDone
                      ? "border-slate-200/80 bg-slate-50/70 opacity-85 dark:border-white/[0.06] dark:bg-[#14171D]/70"
                      : "border-slate-200/60 bg-transparent opacity-50 dark:border-white/[0.05]"
                }`}
              >
                <span className="mt-0.5 shrink-0">
                  {isDone ? (
                    <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                      <Check size={10} strokeWidth={3} aria-hidden="true" />
                    </span>
                  ) : isActive ? (
                    <Loader2
                      size={14}
                      className="animate-spin text-[#3B5BDB] dark:text-[#4F6BFF]"
                      aria-hidden="true"
                    />
                  ) : (
                    <span className="inline-block h-3.5 w-3.5 rounded-full border border-slate-300 dark:border-white/20" />
                  )}
                </span>
                <div className="min-w-0">
                  <p
                    className={`truncate text-xs ${
                      isActive
                        ? "font-semibold text-slate-900 dark:text-white"
                        : "font-medium text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {step.label}
                    {isActive ? dots : ""}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                    {step.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Output-matched shimmer skeleton rows */}
        {skeletonRows > 0 && (
          <div
            aria-hidden="true"
            className="relative z-10 mt-4 space-y-2 border-t border-slate-200/80 pt-4 dark:border-white/[0.06]"
          >
            {currentStep && (
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Active: {currentStep.detail}
              </p>
            )}
            {Array.from({ length: skeletonRows }).map((_, idx) => (
              <div
                key={`pipeline-skel-${idx}`}
                className="flex items-center justify-between gap-4 rounded-lg border border-slate-200/70 bg-slate-50/70 px-3.5 py-2.5 dark:border-white/[0.05] dark:bg-[#14171D]/60"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="h-3 w-2/5 animate-pulse rounded bg-slate-200 dark:bg-white/[0.08]" />
                  <div className="h-2.5 w-3/5 animate-pulse rounded bg-slate-200/70 dark:bg-white/[0.05]" />
                </div>
                <div className="h-6 w-20 shrink-0 animate-pulse rounded-md bg-slate-200/80 dark:bg-white/[0.07]" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
