"use client";

import React, { useEffect, useState } from "react";

const THINKING_STAGES = [
  {
    id: "analyze",
    badge: "Analyzing",
    label: "Analyzing your prompt & search intent...",
  },
  {
    id: "search",
    badge: "Searching",
    label: "Searching live SEO engines & knowledge base...",
  },
  {
    id: "tools",
    badge: "Matching Tools",
    label: "Selecting connected Studio tools, prompts & visuals...",
  },
  {
    id: "synthesize",
    badge: "Synthesizing",
    label: "Synthesizing your structured response...",
  },
];

export function DoItAiThinkingCard() {
  const [stageIdx, setStageIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStageIdx((prev) => (prev + 1) % THINKING_STAGES.length);
    }, 1500);
    return () => window.clearInterval(timer);
  }, []);

  const current = THINKING_STAGES[stageIdx];

  return (
    <div
      role="status"
      aria-live="polite"
      className="relative max-w-xl overflow-hidden rounded-2xl border border-[#5271FF]/40 bg-[#0B132B]/95 p-4 shadow-[0_14px_36px_-14px_rgba(82,113,255,0.4)]"
    >
      <style>{`
        @keyframes doitAiSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes doitAiShimmer {
          0% { transform: translateX(-120%); }
          100% { transform: translateX(220%); }
        }
        @keyframes doitAiDotPulse {
          0%, 80%, 100% { opacity: 0.25; transform: scale(0.85); }
          40% { opacity: 1; transform: scale(1.1); }
        }
      `}</style>

      {/* Subtle traveling shimmer wave */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#5271FF]/15 to-transparent"
        style={{ animation: "doitAiShimmer 2.2s ease-in-out infinite" }}
      />

      <div className="relative flex items-start gap-3.5">
        {/* Guaranteed 60fps dual-ring SVG spinner */}
        <div className="relative mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center">
          <svg
            viewBox="0 0 28 28"
            className="h-7 w-7"
            style={{ animation: "doitAiSpin 0.85s linear infinite" }}
            aria-hidden="true"
          >
            <circle
              cx="14"
              cy="14"
              r="11"
              fill="none"
              stroke="rgba(82, 113, 255, 0.22)"
              strokeWidth="2.5"
            />
            <path
              d="M14 3 A11 11 0 0 1 25 14"
              fill="none"
              stroke="#6B8AFF"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </svg>
          <span className="absolute h-2 w-2 rounded-full bg-[#8BA3FF]" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-wide text-[#9aabff] uppercase">
              Do It AI · {current.badge}
            </span>
            <span className="inline-flex items-center gap-1" aria-hidden="true">
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  className="h-1.5 w-1.5 rounded-full bg-[#6B8AFF]"
                  style={{
                    animation: `doitAiDotPulse 1.2s ease-in-out ${dot * 0.2}s infinite`,
                  }}
                />
              ))}
            </span>
          </div>

          <p className="mt-1 text-xs font-medium text-slate-200 sm:text-sm">
            {current.label}
          </p>

          {/* Animated stage progress pills */}
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {THINKING_STAGES.map((stage, idx) => {
              const isActive = idx === stageIdx;
              const isDone = idx < stageIdx;
              return (
                <span
                  key={stage.id}
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition-all duration-300 ${
                    isActive
                      ? "border border-[#5271FF]/60 bg-[#5271FF]/25 text-white shadow-xs"
                      : isDone
                        ? "border border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                        : "border border-slate-700/80 bg-slate-900/70 text-slate-400"
                  }`}
                >
                  {isDone ? "✓ " : ""}
                  {stage.badge}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
