"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Award,
  Code2,
  RefreshCw,
  Search,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { SocialBrandIcon } from "@/features/studio/SocialBrandIcon";

type TrackerTabId = "unified" | "gsc" | "social";

interface TrackerDataset {
  tabLabel: string;
  subtitle: string;
  growthIndex: string;
  growthDelta: string;
  effortScore: string;
  streakText: string;
  rankTier: string;
  rankMeta: string;
  syncStatus: string;
  weeks: string[];
  reachPoints: number[]; // normalized 0-100
  effortPoints: number[]; // normalized 0-100
  reachLabels: string[];
}

const TRACKER_DATASETS: Record<TrackerTabId, TrackerDataset> = {
  unified: {
    tabLabel: "Unified Growth Index",
    subtitle: "Google Search Console + 14+ social platforms synced daily into one verifiable ledger",
    growthIndex: "+42.8%",
    growthDelta: "+14,920 net reach (30d)",
    effortScore: "91 / 100",
    streakText: "28-day verified streak",
    rankTier: "Tier 4 · Rising Authority",
    rankMeta: "Top 12% consistency",
    syncStatus: "Daily Auto-Sync",
    weeks: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"],
    reachPoints: [22, 30, 36, 43, 55, 67, 79, 92],
    effortPoints: [40, 48, 57, 65, 73, 81, 86, 91],
    reachLabels: ["4.1k", "5.3k", "6.2k", "7.4k", "9.6k", "11.8k", "13.9k", "16.4k"],
  },
  gsc: {
    tabLabel: "Google Search (GSC)",
    subtitle: "Live Search Console clicks, impressions, and striking-distance keyword movement",
    growthIndex: "+36.4%",
    growthDelta: "+4,180 organic clicks",
    effortScore: "12 Verified Guides",
    streakText: "100% claim-checked",
    rankTier: "Avg Pos #6.4",
    rankMeta: "+3.2 positions in 30d",
    syncStatus: "GSC OAuth Live",
    weeks: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"],
    reachPoints: [20, 26, 33, 41, 49, 60, 74, 87],
    effortPoints: [36, 44, 52, 60, 68, 76, 82, 88],
    reachLabels: ["1.2k", "1.5k", "1.9k", "2.4k", "2.9k", "3.6k", "4.4k", "5.3k"],
  },
  social: {
    tabLabel: "14+ Social & Effort",
    subtitle: "Effort-weighted reach across LinkedIn, Pinterest, YouTube, Substack, TikTok & more",
    growthIndex: "+51.2%",
    growthDelta: "+10,740 social engagements",
    effortScore: "93 / 100 Avg CA",
    streakText: "18 proof-gated posts",
    rankTier: "8 OAuth + 6 Copy",
    rankMeta: "Zero spam blasts",
    syncStatus: "Daily Snapshot",
    weeks: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"],
    reachPoints: [26, 34, 41, 49, 62, 72, 84, 95],
    effortPoints: [46, 54, 62, 70, 78, 84, 90, 93],
    reachLabels: ["2.9k", "3.8k", "4.3k", "5.0k", "6.7k", "8.2k", "9.5k", "11.1k"],
  },
};

interface DailyLedgerRow {
  id: string;
  channel: string | "GSC";
  title: string;
  delta: string;
  positive: boolean;
  flaggedAlert?: string;
  effort: string;
  when: string;
}

const DAILY_LEDGER_ROWS: DailyLedgerRow[] = [
  {
    id: "li-1",
    channel: "LinkedIn",
    title: "6-Slide Authority Teardown Carousel",
    delta: "+1,280",
    positive: true,
    effort: "CA 94",
    when: "Today",
  },
  {
    id: "gsc-1",
    channel: "GSC",
    title: "Technical SEO Checklist · Pos #11 → #5",
    delta: "+640 clicks",
    positive: true,
    effort: "12/12 claims",
    when: "Today",
  },
  {
    id: "ig-drop",
    channel: "Instagram",
    title: "Carousel reach dipped after 5-day gap",
    delta: "-180",
    positive: false,
    flaggedAlert: "Drop Alert",
    effort: "Fix Queued",
    when: "Yesterday",
  },
  {
    id: "pin-1",
    channel: "Pinterest",
    title: "2027 AI SEO Checklist 2:3 Search Pin",
    delta: "+490 saves",
    positive: true,
    effort: "CA 93",
    when: "Yesterday",
  },
];

function buildSmoothPath(coords: Array<{ x: number; y: number }>): string {
  if (coords.length === 0) return "";
  let d = `M ${coords[0]!.x} ${coords[0]!.y}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i]!;
    const p1 = coords[i + 1]!;
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export default function HomeGrowthTrackerShowcase() {
  const [activeTab, setActiveTab] = useState<TrackerTabId>("unified");
  const [activeWeekIdx, setActiveWeekIdx] = useState<number>(7);

  const data = TRACKER_DATASETS[activeTab];

  // SVG coordinate projection (560 x 210 viewBox)
  const chartGeometry = useMemo(() => {
    const left = 22;
    const right = 538;
    const top = 18;
    const bottom = 178;
    const stepX = (right - left) / (data.reachPoints.length - 1);

    const toCoord = (val: number, idx: number) => ({
      x: Number((left + idx * stepX).toFixed(1)),
      y: Number((bottom - (val / 100) * (bottom - top)).toFixed(1)),
    });

    const reachCoords = data.reachPoints.map(toCoord);
    const effortCoords = data.effortPoints.map(toCoord);
    const reachLine = buildSmoothPath(reachCoords);
    const effortLine = buildSmoothPath(effortCoords);
    const reachArea = `${reachLine} L ${reachCoords[reachCoords.length - 1]!.x} ${bottom} L ${reachCoords[0]!.x} ${bottom} Z`;

    return { reachCoords, effortCoords, reachLine, effortLine, reachArea, bottom };
  }, [data]);

  const focusedCoord = chartGeometry.reachCoords[activeWeekIdx] ?? chartGeometry.reachCoords[7]!;

  return (
    <section
      id="growth-authority-tracker"
      aria-labelledby="growth-tracker-heading"
      className="relative overflow-hidden border-b border-slate-200/90 bg-white py-16 sm:py-22 dark:border-slate-800/80 dark:bg-[#0B1221]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Clean Editorial Header */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#4361EE] dark:text-[#93B4FF]">
            Unified Growth &amp; Authority Tracker
          </p>
          <h2
            id="growth-tracker-heading"
            className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
          >
            Track Search Console, 14+ channels &amp; daily effort —{" "}
            <span className="text-[#5271FF] dark:text-[#7C9AFF]">and prove it publicly</span>
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            See exactly how consistent authority work moves Google clicks and social reach, spot
            flagged drops early, earn Authority Rank Tiers, and embed a tamper-evident proof widget
            on your own website.
          </p>
        </div>

        {/* Main Elevated Studio Analytics Frame */}
        <div className="mt-10 overflow-hidden rounded-[26px] border border-slate-300/90 bg-white shadow-[0_24px_64px_-24px_rgba(15,23,42,0.18),0_2px_8px_rgba(15,23,42,0.05)] dark:border-white/[0.1] dark:bg-[#0E1629] dark:shadow-[0_32px_80px_-24px_rgba(0,0,0,0.78),inset_0_1px_0_rgba(255,255,255,0.05)]">
          {/* Top Bar: View Switcher + Live Sync Pill */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/90 bg-[#F7F9FC] px-5 py-4 sm:px-7 dark:border-white/[0.08] dark:bg-[#121B31]">
            <div
              role="tablist"
              aria-label="Growth Tracker perspectives"
              className="flex flex-wrap items-center gap-2"
            >
              {(["unified", "gsc", "social"] as TrackerTabId[]).map((tabId) => {
                const active = activeTab === tabId;
                return (
                  <button
                    key={tabId}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tabId)}
                    className={`cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-bold transition-all ${
                      active
                        ? "border-[#5271FF] bg-[#5271FF] text-white shadow-md shadow-[#5271FF]/25"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-white/10 dark:bg-[#17213B] dark:text-slate-300 dark:hover:border-white/20"
                    }`}
                  >
                    {TRACKER_DATASETS[tabId].tabLabel}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-semibold text-emerald-700 dark:text-emerald-300">
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{data.syncStatus}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 font-mono font-bold text-[#4361EE] dark:text-[#93B4FF]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>SHA-256 Verified</span>
              </span>
            </div>
          </div>

          {/* 4 High-Contrast KPI Readout Tiles */}
          <div className="grid grid-cols-1 gap-3.5 border-b border-slate-200/85 bg-[#FAFBFD] p-5 sm:grid-cols-2 lg:grid-cols-4 sm:px-7 dark:border-white/[0.08] dark:bg-[#0B1222]">
            <div className="rounded-2xl border border-slate-200/95 bg-white p-4 dark:border-white/[0.08] dark:bg-[#11192E]">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                30-Day Growth Index
              </p>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="text-2xl font-black tracking-tight tabular-nums text-slate-900 dark:text-white">
                  {data.growthIndex}
                </span>
                <span className="inline-flex items-center text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <TrendingUp className="mr-0.5 h-3.5 w-3.5" aria-hidden="true" />
                  Rising
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                {data.growthDelta}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/95 bg-white p-4 dark:border-white/[0.08] dark:bg-[#11192E]">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Effort Consistency
              </p>
              <p className="mt-1.5 text-2xl font-black tracking-tight tabular-nums text-slate-900 dark:text-white">
                {data.effortScore}
              </p>
              <p className="mt-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                {data.streakText}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/95 bg-white p-4 dark:border-white/[0.08] dark:bg-[#11192E]">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Authority Rank Tier
              </p>
              <div className="mt-1.5 flex items-center gap-1.5">
                <Award className="h-5 w-5 shrink-0 text-[#5271FF] dark:text-[#8CA3FF]" aria-hidden="true" />
                <span className="truncate text-base font-extrabold text-slate-900 dark:text-white">
                  {data.rankTier}
                </span>
              </div>
              <p className="mt-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                {data.rankMeta}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/95 bg-white p-4 dark:border-white/[0.08] dark:bg-[#11192E]">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Active Drop Monitor
              </p>
              <div className="mt-1.5 flex items-center gap-2">
                <span className="text-2xl font-black tracking-tight tabular-nums text-amber-600 dark:text-amber-400">
                  1 Flag
                </span>
                <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                  Actionable
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                Real daily +Gain / -Drop alerts
              </p>
            </div>
          </div>

          {/* Main 2-Column Analytics Canvas: Chart + Honest Daily Gain/Drop Ledger */}
          <div className="grid grid-cols-1 gap-6 p-5 sm:p-7 lg:grid-cols-12">
            {/* Left 7 cols: Dual-Series Interactive SVG Growth vs. Effort Chart */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200/95 bg-[#FAFBFD] p-5 lg:col-span-7 dark:border-white/[0.08] dark:bg-[#0B1222]">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Growth Trajectory vs. Verified Effort
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    {data.subtitle}
                  </p>
                </div>

                {/* Focused Week Readout Pill */}
                <div className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs shadow-xs dark:border-white/10 dark:bg-[#131C32]">
                  <span className="font-mono font-bold text-[#4361EE] dark:text-[#93B4FF]">
                    {data.weeks[activeWeekIdx]}
                  </span>
                  <span className="mx-1.5 text-slate-300 dark:text-slate-600">|</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {data.reachLabels[activeWeekIdx]} reach
                  </span>
                  <span className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                    Effort {data.effortPoints[activeWeekIdx]}
                  </span>
                </div>
              </div>

              {/* Clean Hand-Crafted Accessible SVG Chart */}
              <div className="mt-4">
                <svg
                  viewBox="0 0 560 212"
                  className="h-auto w-full overflow-visible"
                  role="img"
                  aria-label="8-week organic reach and verified effort consistency chart"
                >
                  <defs>
                    <linearGradient id="homeGrowthAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#5271FF" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#5271FF" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>

                  {/* Crisp Horizontal Gridlines */}
                  {[38, 84, 130, 178].map((y) => (
                    <line
                      key={y}
                      x1="22"
                      y1={y}
                      x2="538"
                      y2={y}
                      stroke="currentColor"
                      strokeDasharray={y === 178 ? undefined : "4 5"}
                      className="text-slate-200 dark:text-slate-800"
                    />
                  ))}

                  {/* Organic Reach Area + Curve */}
                  <path d={chartGeometry.reachArea} fill="url(#homeGrowthAreaGrad)" />
                  <path
                    d={chartGeometry.reachLine}
                    fill="none"
                    stroke="#5271FF"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />

                  {/* Verified Effort Dashed Curve */}
                  <path
                    d={chartGeometry.effortLine}
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="2.2"
                    strokeDasharray="6 5"
                    strokeLinecap="round"
                  />

                  {/* Vertical Focus Guide Line */}
                  <line
                    x1={focusedCoord.x}
                    y1={18}
                    x2={focusedCoord.x}
                    y2={chartGeometry.bottom}
                    stroke="#5271FF"
                    strokeOpacity="0.3"
                    strokeDasharray="3 3"
                  />

                  {/* Interactive Week Points */}
                  {chartGeometry.reachCoords.map((pt, idx) => {
                    const isFocused = idx === activeWeekIdx;
                    return (
                      <g
                        key={data.weeks[idx]}
                        onMouseEnter={() => setActiveWeekIdx(idx)}
                        onClick={() => setActiveWeekIdx(idx)}
                        className="cursor-pointer"
                      >
                        <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                        {isFocused && (
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r="9"
                            fill="#5271FF"
                            fillOpacity="0.18"
                          />
                        )}
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isFocused ? "5" : "3.5"}
                          fill={isFocused ? "#5271FF" : "#FFFFFF"}
                          stroke="#5271FF"
                          strokeWidth="2.5"
                        />
                        <text
                          x={pt.x}
                          y={202}
                          textAnchor="middle"
                          className={`fill-current text-[11px] font-semibold ${
                            isFocused
                              ? "text-[#4361EE] dark:text-[#93B4FF]"
                              : "text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          {data.weeks[idx]}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Chart Legend */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3 text-xs dark:border-white/[0.08]">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-300">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#5271FF]" />
                    Organic Reach &amp; Clicks
                  </span>
                  <span className="inline-flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-300">
                    <span className="h-0.5 w-4 border-t-2 border-dashed border-emerald-500" />
                    Verified Effort Score
                  </span>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Hover or tap any week to inspect
                </span>
              </div>
            </div>

            {/* Right 5 cols: Honest Daily +Gain / -Drop Ledger */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200/95 bg-[#FAFBFD] p-5 lg:col-span-5 dark:border-white/[0.08] dark:bg-[#0B1222]">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Daily +Gain / -Drop Ledger
                  </h3>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Last 48h
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  Logs both organic wins and flagged reach drops so you fix decay immediately.
                </p>

                <div className="mt-4 space-y-2.5">
                  {DAILY_LEDGER_ROWS.map((row) => (
                    <div
                      key={row.id}
                      className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 transition ${
                        row.positive
                          ? "border-slate-200/90 bg-white dark:border-white/[0.08] dark:bg-[#11192E]"
                          : "border-amber-500/40 bg-amber-50/75 dark:border-amber-500/35 dark:bg-amber-500/[0.08]"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {row.channel === "GSC" ? (
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#5271FF]/15 text-[#4361EE] dark:bg-[#5271FF]/25 dark:text-[#93B4FF]">
                            <Search className="h-4 w-4" aria-hidden="true" />
                          </span>
                        ) : (
                          <span className="shrink-0">
                            <SocialBrandIcon channel={row.channel} size={30} />
                          </span>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="truncate text-[13px] font-bold text-slate-900 dark:text-white">
                              {row.title}
                            </p>
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <span>{row.when}</span>
                            <span>·</span>
                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                              {row.effort}
                            </span>
                            {row.flaggedAlert && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:text-amber-200">
                                <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                                {row.flaggedAlert}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`inline-flex shrink-0 items-center gap-0.5 font-mono text-xs font-extrabold tabular-nums ${
                          row.positive
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {row.positive ? (
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {row.delta}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Public Proof Website Embed & Verification Bar */}
          <div className="flex flex-col items-start justify-between gap-4 border-t border-slate-200/90 bg-gradient-to-r from-[#5271FF]/[0.06] via-[#F7F9FC] to-emerald-500/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:px-7 dark:border-white/[0.08] dark:from-[#5271FF]/15 dark:via-[#11192E] dark:to-emerald-500/12">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#5271FF] text-white shadow-sm">
                <Code2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Publish Live Proof Embeds on Your Own Website
                  </p>
                  <span className="rounded-md border border-emerald-500/35 bg-emerald-500/12 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    Receipt #CA-9F2A
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                  Embed a tamper-evident growth badge &amp; daily chart on your domain via clean{" "}
                  <code className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[11px] text-slate-800 dark:bg-white/10 dark:text-slate-200">
                    &lt;iframe&gt;
                  </code>{" "}
                  — backed by SHA-256 verified receipts.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <Link
                href="/studio/growth"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#415FE8]"
              >
                <span>Open Growth Tracker</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/social-media-marketing"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:border-[#5271FF] hover:text-[#4361EE] dark:border-white/15 dark:bg-[#161F35] dark:text-slate-200 dark:hover:border-[#6E8BFF]"
              >
                <span>See Live Public Proof</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
