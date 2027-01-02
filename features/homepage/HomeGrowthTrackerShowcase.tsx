"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Code2,
  Search,
} from "lucide-react";
import { SocialBrandIcon } from "@/features/studio/SocialBrandIcon";

type TrackerChannelId =
  | "All"
  | "GSC"
  | "LinkedIn"
  | "Pinterest"
  | "YouTube"
  | "Instagram"
  | "Substack";

interface ChannelTrackerModel {
  id: TrackerChannelId;
  label: string;
  headlineLabel: string;
  headlineStat: string;
  headlineDelta: string;
  effortAvg: string;
  streakDays: number;
  rankTier: string;
  weeks: string[];
  reachPoints: number[]; // 0-100 normalized
  effortPoints: number[]; // 0-100 normalized
  reachLabels: string[];
  /** 28-day daily effort intensity (0=rest, 1=light, 2=published, 3=verified high-CA) */
  heatmap28: number[];
  ledger: Array<{
    id: string;
    channel: string | "GSC";
    title: string;
    delta: string;
    positive: boolean;
    note: string;
    when: string;
  }>;
}

const TRACKER_MODELS: Record<TrackerChannelId, ChannelTrackerModel> = {
  All: {
    id: "All",
    label: "All Channels",
    headlineLabel: "Combined 30-Day Growth",
    headlineStat: "+42.8%",
    headlineDelta: "+14,920 net organic reach",
    effortAvg: "91 / 100",
    streakDays: 28,
    rankTier: "Tier 4 · Rising Authority",
    weeks: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"],
    reachPoints: [24, 31, 38, 44, 56, 68, 80, 93],
    effortPoints: [42, 50, 58, 66, 74, 82, 87, 91],
    reachLabels: ["4.1k", "5.3k", "6.2k", "7.4k", "9.6k", "11.8k", "13.9k", "16.4k"],
    heatmap28: [1, 2, 3, 2, 1, 0, 2, 2, 3, 3, 2, 2, 1, 0, 2, 3, 2, 3, 3, 1, 1, 3, 3, 2, 3, 2, 3, 3],
    ledger: [
      {
        id: "all-1",
        channel: "LinkedIn",
        title: "6-Slide Authority Teardown Carousel",
        delta: "+1,280",
        positive: true,
        note: "CA 94 · Direct OAuth",
        when: "Today",
      },
      {
        id: "all-2",
        channel: "GSC",
        title: "Technical SEO Checklist · Pos #11 → #5",
        delta: "+640 clicks",
        positive: true,
        note: "12/12 claims verified",
        when: "Today",
      },
      {
        id: "all-3",
        channel: "Instagram",
        title: "Carousel reach dipped after 5-day gap",
        delta: "-180",
        positive: false,
        note: "Drop flagged · Recovery brief queued",
        when: "Yesterday",
      },
      {
        id: "all-4",
        channel: "Pinterest",
        title: "2027 AI SEO Checklist 2:3 Search Pin",
        delta: "+490 saves",
        positive: true,
        note: "CA 93 · 4-way OCR aligned",
        when: "Yesterday",
      },
    ],
  },
  GSC: {
    id: "GSC",
    label: "Google Search",
    headlineLabel: "Search Console Organic Clicks",
    headlineStat: "+36.4%",
    headlineDelta: "+4,180 verified clicks (30d)",
    effortAvg: "12 Guides",
    streakDays: 28,
    rankTier: "Avg Position #6.4",
    weeks: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"],
    reachPoints: [20, 27, 34, 42, 50, 62, 75, 88],
    effortPoints: [38, 45, 52, 60, 68, 76, 82, 88],
    reachLabels: ["1.2k", "1.5k", "1.9k", "2.4k", "2.9k", "3.6k", "4.4k", "5.3k"],
    heatmap28: [2, 1, 3, 2, 0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 2, 2, 3, 1, 2, 3, 2, 3, 2, 2, 3, 3],
    ledger: [
      {
        id: "gsc-1",
        channel: "GSC",
        title: "/guides/technical-seo-audit · Pos #11 → #5",
        delta: "+640 clicks",
        positive: true,
        note: "4 internal links added",
        when: "Today",
      },
      {
        id: "gsc-2",
        channel: "GSC",
        title: "/ai-seo/ai-overviews-guide · Cited in AIO",
        delta: "+390 clicks",
        positive: true,
        note: "45-word answer block live",
        when: "Yesterday",
      },
      {
        id: "gsc-3",
        channel: "GSC",
        title: "/tools/meta-length · CTR dip on mobile",
        delta: "-64 clicks",
        positive: false,
        note: "Drop flagged · Title rewrite queued",
        when: "2d ago",
      },
      {
        id: "gsc-4",
        channel: "GSC",
        title: "/digital-marketing-ai-glossary · 142 terms",
        delta: "+310 clicks",
        positive: true,
        note: "Schema @graph validated",
        when: "3d ago",
      },
    ],
  },
  LinkedIn: {
    id: "LinkedIn",
    label: "LinkedIn",
    headlineLabel: "LinkedIn Impressions & Saves",
    headlineStat: "+61.5%",
    headlineDelta: "+6,420 impressions (30d)",
    effortAvg: "94 / 100",
    streakDays: 21,
    rankTier: "3.1× Save Lift",
    weeks: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"],
    reachPoints: [18, 28, 35, 48, 60, 74, 84, 96],
    effortPoints: [50, 58, 64, 72, 78, 86, 90, 94],
    reachLabels: ["1.1k", "1.7k", "2.1k", "3.0k", "3.8k", "4.7k", "5.5k", "6.4k"],
    heatmap28: [2, 0, 3, 1, 2, 0, 0, 3, 2, 3, 1, 2, 0, 0, 3, 2, 3, 2, 3, 0, 1, 3, 3, 2, 3, 2, 1, 3],
    ledger: [
      {
        id: "li-1",
        channel: "LinkedIn",
        title: "6-Slide Authority Teardown Carousel",
        delta: "+1,280",
        positive: true,
        note: "CA 94 · 92 saves",
        when: "Today",
      },
      {
        id: "li-2",
        channel: "LinkedIn",
        title: "1,129-Site AI Readiness Benchmark Post",
        delta: "+940",
        positive: true,
        note: "CA 92 · 41 comments",
        when: "2d ago",
      },
      {
        id: "li-3",
        channel: "LinkedIn",
        title: "External-link test post (lower dwell)",
        delta: "-115",
        positive: false,
        note: "Drop flagged · Move link to comment",
        when: "4d ago",
      },
      {
        id: "li-4",
        channel: "LinkedIn",
        title: "Brand Knowledge Vault Workflow Breakdown",
        delta: "+720",
        positive: true,
        note: "CA 95 · Direct OAuth",
        when: "6d ago",
      },
    ],
  },
  Pinterest: {
    id: "Pinterest",
    label: "Pinterest",
    headlineLabel: "Evergreen Pin Saves & Outbound",
    headlineStat: "+48.2%",
    headlineDelta: "+3,140 outbound saves",
    effortAvg: "93 / 100",
    streakDays: 24,
    rankTier: "0 Cooldown Conflicts",
    weeks: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"],
    reachPoints: [22, 26, 33, 40, 52, 64, 78, 91],
    effortPoints: [46, 52, 60, 68, 76, 84, 89, 93],
    reachLabels: ["680", "820", "1.1k", "1.4k", "1.8k", "2.3k", "2.7k", "3.1k"],
    heatmap28: [1, 2, 2, 1, 2, 1, 0, 2, 3, 2, 2, 3, 1, 1, 2, 3, 2, 2, 3, 2, 1, 2, 3, 3, 2, 2, 3, 3],
    ledger: [
      {
        id: "pin-1",
        channel: "Pinterest",
        title: "2027 AI SEO Checklist 2:3 Search Pin",
        delta: "+490 saves",
        positive: true,
        note: "4-way OCR keyword aligned",
        when: "Yesterday",
      },
      {
        id: "pin-2",
        channel: "Pinterest",
        title: "Keyword Cluster Hub Visual Map",
        delta: "+340 saves",
        positive: true,
        note: "High-contrast archetype",
        when: "3d ago",
      },
      {
        id: "pin-3",
        channel: "Pinterest",
        title: "On-Page E-E-A-T Scorecard Pin",
        delta: "+285 saves",
        positive: true,
        note: "Direct Pinterest OAuth",
        when: "5d ago",
      },
    ],
  },
  YouTube: {
    id: "YouTube",
    label: "YouTube",
    headlineLabel: "Shorts Views & Retention",
    headlineStat: "+54.0%",
    headlineDelta: "+4,890 Shorts views",
    effortAvg: "95 / 100",
    streakDays: 19,
    rankTier: "78% 3s Hook Hold",
    weeks: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"],
    reachPoints: [16, 24, 34, 41, 58, 69, 82, 95],
    effortPoints: [40, 50, 58, 68, 76, 84, 90, 95],
    reachLabels: ["810", "1.2k", "1.7k", "2.1k", "3.0k", "3.6k", "4.2k", "4.9k"],
    heatmap28: [0, 2, 1, 0, 3, 1, 0, 2, 3, 1, 0, 3, 2, 0, 1, 3, 2, 0, 3, 2, 1, 0, 3, 2, 3, 1, 2, 3],
    ledger: [
      {
        id: "yt-1",
        channel: "YouTube",
        title: "3-Minute Striking-Distance Audit Short",
        delta: "+1,420 views",
        positive: true,
        note: "CA 95 · Direct MP4 OAuth",
        when: "Today",
      },
      {
        id: "yt-2",
        channel: "YouTube",
        title: "Why Generic AI Prompts Miss AI Overviews",
        delta: "+980 views",
        positive: true,
        note: "4-scene blueprint",
        when: "3d ago",
      },
      {
        id: "yt-3",
        channel: "YouTube",
        title: "Slow-intro test clip (dropped at 0:04)",
        delta: "-210 views",
        positive: false,
        note: "Drop flagged · Tighten 0–3s hook",
        when: "6d ago",
      },
    ],
  },
  Instagram: {
    id: "Instagram",
    label: "Instagram",
    headlineLabel: "Carousel Sends & Saves",
    headlineStat: "+29.6%",
    headlineDelta: "+2,180 saves & shares",
    effortAvg: "88 / 100",
    streakDays: 14,
    rankTier: "1 Drop Flagged",
    weeks: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"],
    reachPoints: [28, 36, 44, 52, 60, 68, 62, 74],
    effortPoints: [54, 62, 68, 72, 76, 80, 66, 88],
    reachLabels: ["790", "1.0k", "1.3k", "1.5k", "1.8k", "2.1k", "1.9k", "2.2k"],
    heatmap28: [2, 2, 1, 2, 3, 1, 0, 2, 3, 2, 1, 2, 0, 0, 0, 0, 0, 1, 2, 2, 1, 2, 3, 2, 3, 2, 3, 3],
    ledger: [
      {
        id: "ig-1",
        channel: "Instagram",
        title: "Carousel reach dipped after 5-day gap",
        delta: "-180",
        positive: false,
        note: "Drop flagged · Recovery brief ready",
        when: "Yesterday",
      },
      {
        id: "ig-2",
        channel: "Instagram",
        title: "5 Signals Google AI Overviews Cite (4:5)",
        delta: "+540 saves",
        positive: true,
        note: "CA 93 · Direct Business OAuth",
        when: "3d ago",
      },
    ],
  },
  Substack: {
    id: "Substack",
    label: "Substack",
    headlineLabel: "Notes Restacks & Subscribers",
    headlineStat: "+44.1%",
    headlineDelta: "+312 new subscribers",
    effortAvg: "94 / 100",
    streakDays: 26,
    rankTier: "Copy-Native Verified",
    weeks: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"],
    reachPoints: [20, 28, 36, 45, 56, 66, 78, 90],
    effortPoints: [48, 56, 64, 72, 78, 84, 90, 94],
    reachLabels: ["64", "92", "118", "152", "190", "228", "268", "312"],
    heatmap28: [2, 3, 2, 1, 3, 2, 1, 2, 3, 2, 2, 3, 1, 1, 3, 2, 3, 2, 3, 1, 2, 3, 3, 2, 3, 2, 3, 3],
    ledger: [
      {
        id: "sub-1",
        channel: "Substack",
        title: "Pattern from auditing 200+ search-first sites",
        delta: "+84 restacks",
        positive: true,
        note: "CA 94 · Copy-native logged",
        when: "Today",
      },
      {
        id: "sub-2",
        channel: "Substack",
        title: "Why we deleted 1-click social blasts",
        delta: "+62 subs",
        positive: true,
        note: "CA 93 · Verified human draft",
        when: "2d ago",
      },
    ],
  },
};

const CHANNEL_FILTERS: Array<{ id: TrackerChannelId; label: string }> = [
  { id: "All", label: "All Channels" },
  { id: "GSC", label: "Google Search" },
  { id: "LinkedIn", label: "LinkedIn" },
  { id: "Pinterest", label: "Pinterest" },
  { id: "YouTube", label: "YouTube" },
  { id: "Instagram", label: "Instagram" },
  { id: "Substack", label: "Substack" },
];

const HEATMAP_CELL_COLORS = [
  "bg-slate-200/80 dark:bg-slate-800/80",
  "bg-emerald-500/25 dark:bg-emerald-500/25",
  "bg-emerald-500/55 dark:bg-emerald-500/55",
  "bg-emerald-500 dark:bg-emerald-400",
];

const HEATMAP_LEVEL_LABELS = [
  "Rest day · 0 posts",
  "1 site audit / update",
  "1 guided post logged",
  "High-CA verified publish",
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
  const [selectedChannel, setSelectedChannel] = useState<TrackerChannelId>("All");
  const [activeWeekIdx, setActiveWeekIdx] = useState<number>(7);
  const [hoveredDayIdx, setHoveredDayIdx] = useState<number>(27);

  const model = TRACKER_MODELS[selectedChannel];

  const chartGeometry = useMemo(() => {
    const left = 22;
    const right = 538;
    const top = 16;
    const bottom = 172;
    const stepX = (right - left) / (model.reachPoints.length - 1);

    const toCoord = (val: number, idx: number) => ({
      x: Number((left + idx * stepX).toFixed(1)),
      y: Number((bottom - (val / 100) * (bottom - top)).toFixed(1)),
    });

    const reachCoords = model.reachPoints.map(toCoord);
    const effortCoords = model.effortPoints.map(toCoord);
    const reachLine = buildSmoothPath(reachCoords);
    const effortLine = buildSmoothPath(effortCoords);
    const reachArea = `${reachLine} L ${reachCoords[reachCoords.length - 1]!.x} ${bottom} L ${reachCoords[0]!.x} ${bottom} Z`;

    return { reachCoords, effortCoords, reachLine, effortLine, reachArea, bottom };
  }, [model]);

  const focusedCoord = chartGeometry.reachCoords[activeWeekIdx] ?? chartGeometry.reachCoords[7]!;
  const focusedDayLevel = model.heatmap28[hoveredDayIdx] ?? 3;

  return (
    <section
      id="growth-authority-tracker"
      aria-labelledby="growth-tracker-heading"
      className="relative overflow-hidden border-b border-slate-200/90 bg-white py-20 sm:py-28 dark:border-slate-800/80 dark:bg-[#0B1221]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Clean Editorial Header */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#4361EE] dark:text-[#93B4FF]">
            Unified Growth &amp; Daily Effort Tracker
          </p>
          <h2
            id="growth-tracker-heading"
            className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
          >
            Measure daily effort alongside real search &amp; social growth —{" "}
            <span className="text-[#5271FF] dark:text-[#8CA3FF]">channel by channel</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            Click any platform below to inspect its live trajectory, daily consistency heatmap,
            flagged reach drops, and SHA-256 verifiable website proof embed.
          </p>
        </div>

        {/* Main Architectural Analytics Shell */}
        <div className="mt-12 overflow-hidden rounded-[26px] border border-slate-300/85 bg-white shadow-[0_24px_64px_-24px_rgba(15,23,42,0.16),0_2px_8px_rgba(15,23,42,0.04)] dark:border-white/[0.09] dark:bg-[#0E1525] dark:shadow-[0_32px_80px_-24px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.05)]">
          {/* Interactive Per-Platform Filter Bar (Crisp Official Icons — Zero Pill Spam) */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/90 bg-[#F8FAFD] px-5 py-4 sm:px-8 dark:border-white/[0.08] dark:bg-[#11192B]">
            <div
              role="tablist"
              aria-label="Filter Growth Tracker by channel"
              className="flex flex-wrap items-center gap-2"
            >
              {CHANNEL_FILTERS.map((ch) => {
                const active = selectedChannel === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedChannel(ch.id)}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                      active
                        ? "bg-white text-slate-900 shadow-sm ring-1 ring-[#5271FF]/60 dark:bg-[#1B2640] dark:text-white dark:ring-[#6E8BFF]/70"
                        : "text-slate-600 hover:bg-white/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.05] dark:hover:text-white"
                    }`}
                  >
                    {ch.id === "All" ? (
                      <span className="h-2 w-2 rounded-full bg-[#5271FF]" />
                    ) : ch.id === "GSC" ? (
                      <Search className="h-4 w-4 text-[#4361EE] dark:text-[#93B4FF]" aria-hidden="true" />
                    ) : (
                      <SocialBrandIcon channel={ch.id} size={20} />
                    )}
                    <span>{ch.label}</span>
                  </button>
                );
              })}
            </div>

            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              Daily Auto-Sync · SHA-256 Ledger
            </span>
          </div>

          {/* Two Clearly Separated Panels: Outcome Tracking (Left 7) | Daily Effort Tracking (Right 5) */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* LEFT 7 COLUMNS: Outcome Tracking (Growth Curve + Honest +Gain / -Drop Ledger) */}
            <div className="border-b border-slate-200/85 p-6 sm:p-8 lg:col-span-7 lg:border-r lg:border-b-0 dark:border-white/[0.08]">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                    Outcome Tracking · {model.headlineLabel}
                  </p>
                  <div className="mt-1.5 flex items-baseline gap-3">
                    <span className="text-3xl font-black tracking-tight tabular-nums text-emerald-600 sm:text-4xl dark:text-emerald-400">
                      {model.headlineStat}
                    </span>
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                      {model.headlineDelta}
                    </span>
                  </div>
                </div>

                {/* Focused Week Readout */}
                <div className="text-right font-mono text-xs">
                  <p className="font-bold text-emerald-600 dark:text-emerald-400">
                    {model.weeks[activeWeekIdx]} · {model.reachLabels[activeWeekIdx]}
                  </p>
                  <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                    Effort Index {model.effortPoints[activeWeekIdx]}/100
                  </p>
                </div>
              </div>

              {/* Clean Hand-Crafted Dual-Series Emerald Growth SVG Chart */}
              <div className="mt-6">
                <svg
                  viewBox="0 0 560 206"
                  className="h-auto w-full overflow-visible"
                  role="img"
                  aria-label={`${model.label} 8-week growth trajectory and verified effort chart`}
                >
                  <defs>
                    <linearGradient id="homeGrowthAreaGradV2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10B981" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#10B981" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>

                  {[
                    { y: 34, label: "High" },
                    { y: 80, label: "Mid" },
                    { y: 126, label: "Base" },
                    { y: 172, label: "0" },
                  ].map((grid) => (
                    <g key={grid.y}>
                      <line
                        x1="22"
                        y1={grid.y}
                        x2="538"
                        y2={grid.y}
                        stroke="currentColor"
                        strokeDasharray={grid.y === 172 ? undefined : "4 5"}
                        className="text-slate-200 dark:text-slate-800"
                      />
                    </g>
                  ))}

                  <path d={chartGeometry.reachArea} fill="url(#homeGrowthAreaGradV2)" />
                  <path
                    d={chartGeometry.reachLine}
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <path
                    d={chartGeometry.effortLine}
                    fill="none"
                    stroke="#5271FF"
                    strokeWidth="1.9"
                    strokeDasharray="5 5"
                    strokeLinecap="round"
                  />

                  <line
                    x1={focusedCoord.x}
                    y1={16}
                    x2={focusedCoord.x}
                    y2={chartGeometry.bottom}
                    stroke="#10B981"
                    strokeOpacity="0.32"
                    strokeDasharray="3 3"
                  />

                  {chartGeometry.reachCoords.map((pt, idx) => {
                    const isFocused = idx === activeWeekIdx;
                    return (
                      <g
                        key={model.weeks[idx]}
                        onMouseEnter={() => setActiveWeekIdx(idx)}
                        onClick={() => setActiveWeekIdx(idx)}
                        className="cursor-pointer"
                      >
                        <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                        {isFocused && (
                          <circle cx={pt.x} cy={pt.y} r="9.5" fill="#10B981" fillOpacity="0.2" />
                        )}
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isFocused ? "5" : "3.3"}
                          fill={isFocused ? "#10B981" : "#FFFFFF"}
                          stroke="#10B981"
                          strokeWidth="2.4"
                        />
                        <text
                          x={pt.x}
                          y={196}
                          textAnchor="middle"
                          className={`fill-current text-[11px] font-semibold ${
                            isFocused
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          {model.weeks[idx]}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-5">
                    <span className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                      Organic Reach &amp; Clicks
                    </span>
                    <span className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300">
                      <span className="h-0.5 w-4 border-t-2 border-dashed border-[#5271FF]" />
                      Verified Effort Baseline
                    </span>
                  </div>
                  <span>Hover or click any week</span>
                </div>
              </div>

              {/* Clean Hairline +Gain / -Drop Ledger (Zero Nested Boxes or Neon Pills) */}
              <div className="mt-7 border-t border-slate-200/85 pt-5 dark:border-white/[0.08]">
                <div className="flex items-center justify-between pb-2">
                  <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                    Recent +Gain / -Drop Entries ({model.label})
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Honest drop detection
                  </span>
                </div>

                <div className="divide-y divide-slate-200/80 dark:divide-white/[0.08]">
                  {model.ledger.map((row) => (
                    <div
                      key={row.id}
                      className="flex items-center justify-between gap-4 py-3.5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {row.channel === "GSC" ? (
                          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-slate-100 text-[#4361EE] dark:bg-white/[0.07] dark:text-[#93B4FF]">
                            <Search className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        ) : (
                          <SocialBrandIcon channel={row.channel} size={26} />
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-[13.5px] font-bold text-slate-900 dark:text-white">
                            {row.title}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {row.when} ·{" "}
                            <span
                              className={
                                row.positive
                                  ? "text-slate-600 dark:text-slate-300"
                                  : "font-semibold text-amber-700 dark:text-amber-300"
                              }
                            >
                              {row.note}
                            </span>
                          </p>
                        </div>
                      </div>

                      <span
                        className={`inline-flex shrink-0 items-center gap-0.5 font-mono text-xs font-bold tabular-nums ${
                          row.positive
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {row.positive ? (
                          <ArrowUpRight className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                        ) : (
                          <ArrowDownRight className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
                        )}
                        {row.delta}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT 5 COLUMNS: Dedicated Daily Effort & Consistency Ledger (Human-Designed Heatmap) */}
            <div className="flex flex-col justify-between bg-[#FAFBFD] p-6 sm:p-8 lg:col-span-5 dark:bg-[#0B1120]">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                  Daily Effort Ledger · Separate From Reach
                </p>
                <h3 className="mt-2 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  28-Day Consistency Heatmap
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-400">
                  Tracks real publishing discipline day by day so you see whether traffic moved
                  because of consistent effort or a cadence gap.
                </p>

                {/* Tactile 4×7 Effort Heatmap Grid */}
                <div className="mt-6">
                  <div className="mb-2 grid grid-cols-7 gap-2 text-center font-mono text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                    {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                      <span key={`${d}-${i}`}>{d}</span>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-2">
                    {model.heatmap28.map((lvl, idx) => {
                      const active = hoveredDayIdx === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onMouseEnter={() => setHoveredDayIdx(idx)}
                          onClick={() => setHoveredDayIdx(idx)}
                          aria-label={`Day ${idx + 1}: ${HEATMAP_LEVEL_LABELS[lvl]}`}
                          className={`aspect-square w-full cursor-pointer rounded-lg transition-transform duration-150 ${
                            HEATMAP_CELL_COLORS[lvl]
                          } ${
                            active
                              ? "scale-105 ring-2 ring-slate-900 ring-offset-2 ring-offset-[#FAFBFD] dark:ring-white dark:ring-offset-[#0B1120]"
                              : "hover:scale-105"
                          }`}
                        />
                      );
                    })}
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                    <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                      Day {hoveredDayIdx + 1}
                    </span>
                    <span>{HEATMAP_LEVEL_LABELS[focusedDayLevel]}</span>
                  </div>
                </div>

                {/* Clean Key-Value Effort Summary (Zero Pill Clutter) */}
                <dl className="mt-6 divide-y divide-slate-200/85 border-t border-slate-200/85 dark:divide-white/[0.08] dark:border-white/[0.08]">
                  <div className="flex items-center justify-between py-3.5 text-sm">
                    <dt className="text-slate-500 dark:text-slate-400">Effort Consistency</dt>
                    <dd className="font-mono font-extrabold tabular-nums text-slate-900 dark:text-white">
                      {model.effortAvg}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-3.5 text-sm">
                    <dt className="text-slate-500 dark:text-slate-400">Active Streak</dt>
                    <dd className="font-mono font-extrabold tabular-nums text-slate-900 dark:text-white">
                      {model.streakDays} days
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-3.5 text-sm">
                    <dt className="text-slate-500 dark:text-slate-400">Authority Rank</dt>
                    <dd className="font-bold text-slate-900 dark:text-white">{model.rankTier}</dd>
                  </div>
                  <div className="flex items-center justify-between py-3.5 text-sm">
                    <dt className="text-slate-500 dark:text-slate-400">Public Proof Receipt</dt>
                    <dd className="font-mono text-xs font-bold text-[#4361EE] dark:text-[#93B4FF]">
                      SHA-256 · #CA-9F2A
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Clean Public Proof Website Embed Footer */}
              <div className="mt-6 border-t border-slate-200/85 pt-5 dark:border-white/[0.08]">
                <div className="flex items-start gap-3">
                  <Code2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#4361EE] dark:text-[#93B4FF]"
                    aria-hidden="true"
                  />
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    <strong className="font-bold text-slate-900 dark:text-white">
                      Public Website Proof Embed:
                    </strong>{" "}
                    Publish a live read-only{" "}
                    <code className="font-mono text-slate-800 dark:text-slate-200">
                      &lt;iframe&gt;
                    </code>{" "}
                    of your growth ledger directly on your domain.
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Link
                    href="/studio/growth"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#415FE8]"
                  >
                    <span>Open Growth Tracker</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/social-media-marketing"
                    className="text-xs font-bold text-slate-700 transition hover:text-[#4361EE] dark:text-slate-300 dark:hover:text-[#93B4FF]"
                  >
                    View live public proof →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
