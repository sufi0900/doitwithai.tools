"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  MessageSquare,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react";
import { SocialBrandIcon } from "@/features/studio/SocialBrandIcon";
import { TeammateAvatar } from "@/features/studio/ui/TeammateAvatar";
import s from "./studio-features.module.css";

type ActiveTab = "team-feed" | "growth-tracker";

const TEAM_ROSTER = [
  { name: "Maya", role: "SEO Strategist", avatarKey: "compass", channel: "LinkedIn" },
  { name: "Aria", role: "LinkedIn Lead", avatarKey: "quill", channel: "LinkedIn" },
  { name: "Rex", role: "Claim Auditor", avatarKey: "shield", channel: "X" },
  { name: "Atlas", role: "Growth Analyst", avatarKey: "chart", channel: "YouTube" },
  { name: "Nora", role: "Pinterest Lead", avatarKey: "palette", channel: "Pinterest" },
  { name: "Kai", role: "Substack Editor", avatarKey: "spark", channel: "Substack" },
] as const;

const HEATMAP_INTENSITY = [
  1, 2, 3, 2, 4, 3, 2,
  2, 3, 4, 4, 3, 2, 3,
  3, 4, 4, 3, 4, 4, 2,
  4, 4, 3, 4, 4, 4, 3,
];

const DAILY_LEDGER = [
  {
    day: "Today · Jan 02",
    channel: "Google Search",
    detail: "Non-brand clicks across pillar cluster",
    delta: "+184 clicks",
    positive: true,
  },
  {
    day: "Today · Jan 02",
    channel: "LinkedIn",
    detail: "6-Slide Carousel · Authority Score 94",
    delta: "+312 saves",
    positive: true,
  },
  {
    day: "Yesterday · Jan 01",
    channel: "Pinterest",
    detail: "2:3 Tall SEO Pin · 4-Way Keyword Match",
    delta: "+940 impr.",
    positive: true,
  },
  {
    day: "Dec 31",
    channel: "X (Twitter)",
    detail: "3 days inactive — streak warning triggered",
    delta: "-12% reach",
    positive: false,
  },
];

export function TeamFeedAndGrowthFeatureSection() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("team-feed");

  return (
    <section
      id="team-growth"
      className={`${s.sectionAnchor} py-14 md:py-20`}
      aria-labelledby="team-growth-heading"
    >
      {/* Header + 2-Tab Switcher */}
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className={s.eyebrowPill}>2027 AI Team OS &amp; Verifiable Growth</p>
          <h2 id="team-growth-heading" className={`${s.sectionHeading} mt-2.5`}>
            A Private 22-Specialist AI Marketing Team &amp; Daily Growth Tracker
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            Beyond writing and publishing, Studio gives every connected website a private news feed
            of 22 specialized AI teammates plus a unified GSC &amp; 14-social daily growth ledger
            backed by SHA-256 verifiable embeds.
          </p>
        </div>

        <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xs dark:border-slate-800 dark:bg-[#0F172A]">
          <button
            type="button"
            onClick={() => setActiveTab("team-feed")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
              activeTab === "team-feed"
                ? "bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>22-Agent AI Team Feed</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("growth-tracker")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
              activeTab === "growth-tracker"
                ? "bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            <TrendingUp className="h-4 w-4" aria-hidden="true" />
            <span>Growth &amp; Effort Tracker</span>
          </button>
        </div>
      </div>

      {/* TAB 1: PRIVATE 22-SPECIALIST AI TEAM NEWS FEED OS */}
      {activeTab === "team-feed" ? (
        <div
          key="team-feed"
          className={`${s.panelReveal} ${s.surfaceCard} grid grid-cols-1 gap-8 rounded-[26px] p-6 sm:p-8 lg:grid-cols-12`}
        >
          {/* Left: Capabilities & Unified Tier Gating */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#4361EE] dark:text-[#93B4FF]">
                Private Per-Website News Feed OS
              </p>
              <h3 className="mt-2 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                22 Specialized Teammates Working Exclusively on Your Domain
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Instead of staring at a blank prompt box, open your private site feed. Specialists
                wake up on staggered schedules, debate angles via peer synergy threads, and hand
                you visual-first cards ready to draft or schedule.
              </p>

              {/* Roster Preview */}
              <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#0B1222]">
                <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
                  <span>Active Specialist Roster</span>
                  <span className="font-mono text-emerald-700 dark:text-emerald-400">
                    22 Specialists · 100% Isolated
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {TEAM_ROSTER.map((member) => (
                    <div
                      key={member.name}
                      className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-2.5 py-2 dark:border-slate-800 dark:bg-[#0F172A]"
                    >
                      <TeammateAvatar
                        avatarKey={member.avatarKey}
                        name={member.name}
                        size="sm"
                        isActiveNow
                        showPresenceDot
                      />
                      <div className="min-w-0 leading-tight">
                        <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                          {member.name}
                        </p>
                        <p className="truncate text-[10.5px] text-slate-500 dark:text-slate-400">
                          {member.role}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <ul className="mt-5 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                {[
                  "Concept B 3D visual-first vertical social cards with sensitivity-mapped gradients",
                  "Peer synergy comments where SEO, Claim Audit, and Social agents cross-check ideas",
                  "Unified active-channel gating: Free (2), Starter (3), Pro & Agency (All) on frontend & backend",
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href="/studio/feed"
              prefetch={false}
              className="group inline-flex w-fit items-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#3B5BE8]"
            >
              <span>Open AI Team News Feed</span>
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          {/* Right: Realistic Concept B 3D Vertical Feed Card Preview */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-[#0B1222] lg:col-span-7 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
              <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
                northstarops.io · Private Team News Feed
              </span>
              <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                ✓ 3 Active Channels Synced
              </span>
            </div>

            {/* Concept B Vertical Card */}
            <article className="mx-auto w-full max-w-[520px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-[#11192D]">
              {/* Author Header */}
              <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                <div className="flex items-center gap-2.5">
                  <TeammateAvatar
                    avatarKey="quill"
                    name="Aria"
                    size="md"
                    isActiveNow
                    showPresenceDot
                  />
                  <div className="leading-tight">
                    <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                      Aria · LinkedIn Authority Specialist
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Posted 12m ago · Grounded in Brand Vault + GSC
                    </p>
                  </div>
                </div>
                <SocialBrandIcon channel="LinkedIn" size={26} />
              </div>

              {/* Concept B 3D Gradient Visual Poster */}
              <div className="px-4">
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F1B3D] via-[#1B3168] to-[#0B132B] p-5 text-white shadow-[0_14px_30px_-14px_rgba(15,23,42,0.75)] ring-1 ring-white/10">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#93B4FF]">
                    High-Leverage Opportunity · Striking Distance #11
                  </p>
                  <h4 className="mt-2 text-lg font-extrabold leading-snug tracking-tight">
                    Your &ldquo;Day-3 Activation Email&rdquo; guide gained +410 impressions — ship a
                    6-slide LinkedIn carousel today
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-slate-200">
                    Pulls the verified +31% cohort lift from your Brand Knowledge Vault so you lead
                    with first-hand proof instead of generic SaaS tips.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3 font-mono text-[11px] text-emerald-300">
                    <span>✓ Zero External Link Penalty</span>
                    <span>Effort &amp; CA Score 94/100</span>
                  </div>
                </div>
              </div>

              {/* Peer Synergy Comment */}
              <div className="px-4 py-3.5">
                <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#0B1222]">
                  <TeammateAvatar avatarKey="shield" name="Rex" size="sm" isActiveNow />
                  <div className="min-w-0 text-xs leading-relaxed">
                    <p className="font-bold text-slate-900 dark:text-white">
                      Rex · Claim Verification Auditor{" "}
                      <span className="font-mono text-[10.5px] font-semibold text-emerald-600 dark:text-emerald-400">
                        · Peer Synergy
                      </span>
                    </p>
                    <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                      Verified the +31% figure directly against Q4-Client-Retention-Study.pdf in your
                      vault. Safe to publish without caveats.
                    </p>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-500 dark:text-slate-400">
                    <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                    2 specialist replies
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#4361EE] dark:text-[#93B4FF]">
                    Send to LinkedIn Composer <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </article>
          </div>
        </div>
      ) : (
        /* TAB 2: UNIFIED GROWTH & DAILY EFFORT TRACKER + SHA-256 PUBLIC EMBEDS */
        <div
          key="growth-tracker"
          className={`${s.panelReveal} ${s.surfaceCard} grid grid-cols-1 gap-8 rounded-[26px] p-6 sm:p-8 lg:grid-cols-12`}
        >
          {/* Left: Emerald Growth Chart + 28-Day Consistency Heatmap */}
          <div className="flex flex-col justify-between gap-5 lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-[#0B1222]">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                    Unified Organic + Social Climb (28 Days)
                  </p>
                  <div className="mt-1 flex items-baseline gap-2.5">
                    <span className="font-mono text-2xl font-extrabold text-emerald-600 tabular-nums dark:text-emerald-400">
                      +42.8%
                    </span>
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Verified Impressions &amp; Clicks
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    Growth Curve
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#4361EE] dark:text-[#93B4FF]">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#5271FF]" />
                    Daily Effort
                  </span>
                </div>
              </div>

              {/* Dual-Line Emerald Growth + Indigo Effort SVG */}
              <div className="mt-4 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0F172A]">
                <svg
                  viewBox="0 0 460 140"
                  className="h-auto w-full"
                  role="img"
                  aria-label="Emerald organic growth curve paired with indigo daily publishing effort"
                >
                  <defs>
                    <linearGradient id="featGrowthArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10B981" stopOpacity="0.24" />
                      <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  {[24, 56, 88, 120].map((y) => (
                    <line
                      key={y}
                      x1="10"
                      y1={y}
                      x2="450"
                      y2={y}
                      stroke="#94a3b8"
                      strokeOpacity="0.2"
                      strokeDasharray="3 4"
                    />
                  ))}
                  <path
                    d="M 14 114 C 72 108, 118 96, 174 84 C 232 70, 294 56, 356 36 C 394 26, 424 18, 446 14 L 446 126 L 14 126 Z"
                    fill="url(#featGrowthArea)"
                  />
                  <path
                    d="M 14 118 C 70 112, 126 102, 184 94 C 242 84, 304 72, 364 58 C 400 50, 424 44, 446 40"
                    fill="none"
                    stroke="#5271FF"
                    strokeWidth="2.2"
                    strokeDasharray="5 4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 14 114 C 72 108, 118 96, 174 84 C 232 70, 294 56, 356 36 C 394 26, 424 18, 446 14"
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="3"
                    strokeLinecap="round"
                    className={s.chartLine}
                  />
                  <circle cx="446" cy="14" r="4.5" fill="#10B981" stroke="#ffffff" strokeWidth="1.5" />
                </svg>
              </div>

              {/* 28-Day Semantic Emerald Consistency Heatmap */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    28-Day Publishing Consistency Heatmap
                  </span>
                  <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                    26 / 28 Active Days · Rank: Authority Builder
                  </span>
                </div>
                <div
                  className="mt-2.5 grid grid-cols-7 gap-1.5 sm:grid-cols-[repeat(14,minmax(0,1fr))]"
                  aria-hidden="true"
                >
                  {HEATMAP_INTENSITY.map((level, idx) => (
                    <span
                      key={idx}
                      className={`h-4 rounded-[4px] ${
                        level === 4
                          ? "bg-emerald-500"
                          : level === 3
                            ? "bg-emerald-500/75"
                            : level === 2
                              ? "bg-emerald-500/45"
                              : "bg-slate-200 dark:bg-slate-800"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* 4-Channel SHA-256 Verifiable Embed Strip */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.04] p-4 dark:bg-emerald-500/[0.08]">
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-600 text-white">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                    4-Channel SHA-256 Verifiable Website Embed Pipeline
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                    Embed live public proof badges, iframe widgets, and JSON-LD trust cards on your
                    site with zero API credential exposure.
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                sha256:8f9a…d41e
              </span>
            </div>
          </div>

          {/* Right: Daily +Gain / -Drop Ledger */}
          <div className="flex flex-col justify-between gap-5 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Daily +Gain / -Drop Ledger
                </span>
                <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  Daily Cron Synced
                </span>
              </div>

              <div className="mt-4 space-y-2.5">
                {DAILY_LEDGER.map((row) => (
                  <div
                    key={`${row.day}-${row.channel}`}
                    className={`rounded-xl border border-slate-200 border-l-2 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0B1222] ${
                      row.positive ? "border-l-emerald-500" : "border-l-rose-500"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {row.channel}
                      </span>
                      <span
                        className={`font-mono text-xs font-extrabold tabular-nums ${
                          row.positive
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {row.delta}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{row.detail}</p>
                    <p className="mt-1 font-mono text-[10.5px] text-slate-400 dark:text-slate-500">
                      {row.day}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/studio/growth"
                prefetch={false}
                className="group inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#3B5BE8]"
              >
                <span>Open Growth Tracker</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/social-media-marketing"
                prefetch={false}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4361EE] hover:underline dark:text-[#93B4FF]"
              >
                <span>2027 Social Growth Hub</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
