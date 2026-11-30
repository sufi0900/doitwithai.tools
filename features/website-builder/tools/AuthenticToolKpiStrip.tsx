"use client";

import React from "react";
import type { ToolTransferKpiStat } from "./authentic-tool-transfer-config";

export interface AuthenticToolKpiStripProps {
  stats: ToolTransferKpiStat[];
}

/**
 * Phase V2-3 — Authentic 4-Stat Tool KPI Strip.
 * Mirrors the crisp `/tools/[slug]` header metrics (e.g., 5 Optimization lenses,
 * 25 Distinct candidates, 3 Ranked recommendations, Live SERP lab) inside
 * Website Builder tool landing pages without adding AI-slop clutter.
 */
export function AuthenticToolKpiStrip({ stats }: AuthenticToolKpiStripProps) {
  if (!stats || stats.length === 0) return null;

  return (
    <div className="mb-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
      {stats.slice(0, 4).map((stat, idx) => (
        <div
          key={`${stat.label}-${idx}`}
          className="rounded-lg border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 dark:border-white/[0.08] dark:bg-[#14171D]"
        >
          <div className="text-base font-semibold tracking-tight tabular-nums text-slate-900 dark:text-white">
            {stat.value}
          </div>
          <div className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
            {stat.label}
          </div>
        </div>
      ))}
    </div>
  );
}
