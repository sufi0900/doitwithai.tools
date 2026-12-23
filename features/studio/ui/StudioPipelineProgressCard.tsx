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
  const totalSteps = Math.max(steps.length, 1);
  // Strictly monotonic progress curve: advances smoothly from 6% -> 84% across the expected
  // pipeline window, then eases asymptotically toward 96% if the backend runs longer (never jumps backwards).
  const totalExpectedMs = Math.max(totalSteps * stepDurationMs, 2000);
  const smoothProgressPct =
    elapsedMs <= totalExpectedMs
      ? Math.round(6 + (elapsedMs / totalExpectedMs) * 78)
      : Math.min(
          96,
          Math.round(84 + 12 * (1 - Math.exp(-(elapsedMs - totalExpectedMs) / (totalExpectedMs * 0.9)))),
        );
  const ringRadius = 18;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * (1 - smoothProgressPct / 100);

  return (
    <div
      data-testid={testId}
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="relative overflow-hidden rounded-xl border border-[#3B5BDB]/25 bg-white shadow-sm dark:border-[#4F6BFF]/25 dark:bg-[#181C24]"
    >
      <style>{`
        @keyframes studioShimmerSweep {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        @keyframes studioOrbitSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes studioPulseHalo {
          0%, 100% { opacity: 0.35; transform: scale(0.95); }
          50% { opacity: 0.75; transform: scale(1.06); }
        }
      `}</style>

      {/* Top live status header with animated orbital progress ring */}
      <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/90 px-4 py-3.5 dark:border-white/[0.08] dark:bg-[#14171D]">
        <div className="flex min-w-0 items-center gap-3">
          {/* Animated Circular Orbital Scanner Ring */}
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center">
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full bg-[#4F6BFF]/15 blur-sm"
              style={{ animation: "studioPulseHalo 2.2s ease-in-out infinite" }}
            />
            <svg
              className="h-11 w-11 -rotate-90"
              viewBox="0 0 44 44"
              aria-hidden="true"
            >
              <circle
                cx="22"
                cy="22"
                r={ringRadius}
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                className="text-slate-200 dark:text-white/10"
              />
              <circle
                cx="22"
                cy="22"
                r={ringRadius}
                fill="none"
                stroke="url(#studioPipelineRingGrad)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringDashOffset}
                className="transition-all duration-300 ease-out"
              />
              <defs>
                <linearGradient id="studioPipelineRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#3B5BDB" />
                  <stop offset="55%" stopColor="#4F6BFF" />
                  <stop offset="100%" stopColor="#38BDF8" />
                </linearGradient>
              </defs>
            </svg>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{ animation: "studioOrbitSpin 3s linear infinite" }}
            >
              <span className="absolute left-1/2 top-0.5 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#38BDF8] shadow-[0_0_6px_#38BDF8]" />
            </span>
            <span className="absolute font-mono text-[10px] font-bold tabular-nums text-[#3B5BDB] dark:text-[#93A8FF]">
              {smoothProgressPct}%
            </span>
          </div>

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

        <span className="shrink-0 rounded-md border border-slate-200 bg-white px-2.5 py-1 font-mono text-[11px] font-medium tabular-nums text-slate-600 dark:border-white/[0.08] dark:bg-[#181C24] dark:text-slate-300">
          Step {Math.min(activeIndex + 1, steps.length)}/{steps.length} ·{" "}
          {secondsLabel}
        </span>

        {/* Smooth hairline progress bar along bottom of header */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-[2px] bg-slate-200/70 dark:bg-white/[0.06]"
        >
          <div
            className="h-full bg-gradient-to-r from-[#3B5BDB] via-[#4F6BFF] to-[#38BDF8] transition-all duration-300 ease-out"
            style={{ width: `${smoothProgressPct}%` }}
          />
        </div>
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
