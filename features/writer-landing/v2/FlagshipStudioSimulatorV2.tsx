"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  FileText,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Sparkles,
  TrendingUp,
} from "lucide-react";

export type SimulatorTabId = "brief" | "score" | "calendar" | "visuals";

interface NlpTermChip {
  id: string;
  term: string;
  points: number;
  snippet: string;
}

const NLP_TERMS: NlpTermChip[] = [
  {
    id: "semantic-search",
    term: "semantic search intent",
    points: 7,
    snippet: "Align headings with semantic search intent rather than raw keyword repetition.",
  },
  {
    id: "ai-overviews",
    term: "Google AI Overviews",
    points: 6,
    snippet: "Lead every H2 with a 45-word direct answer formatted for Google AI Overviews.",
  },
  {
    id: "eeat-evidence",
    term: "first-party E-E-A-T data",
    points: 6,
    snippet: "Embed first-party E-E-A-T data, benchmarks, and verifiable source citations.",
  },
  {
    id: "json-ld",
    term: "Article + FAQPage JSON-LD",
    points: 5,
    snippet: "Ship connected Article + FAQPage JSON-LD so crawlers parse entities cleanly.",
  },
  {
    id: "citation-share",
    term: "AI citation share",
    points: 3,
    snippet: "Measure AI citation share alongside classic organic rankings each week.",
  },
];

const SERP_BENCHMARKS = [
  { label: "Word Count", yours: 1840, serpAvg: 1620, unit: "words", pct: 92 },
  { label: "H2 / H3 Depth", yours: 14, serpAvg: 11, unit: "headings", pct: 88 },
  { label: "NLP Entities", yours: 24, serpAvg: 19, unit: "terms", pct: 94 },
  { label: "Visual & Infographic Slots", yours: 4, serpAvg: 2, unit: "visuals", pct: 96 },
];

type CalendarStatus = "Draft" | "Scheduled" | "Published";

interface CalendarCard {
  id: string;
  day: string;
  title: string;
  keyword: string;
  status: CalendarStatus;
}

const INITIAL_CALENDAR: CalendarCard[] = [
  { id: "c1", day: "Mon 18", title: "AI SEO Content Brief Guide", keyword: "ai seo brief", status: "Published" },
  { id: "c2", day: "Tue 19", title: "AEO Citation Checklist 2026", keyword: "aeo checklist", status: "Scheduled" },
  { id: "c3", day: "Thu 21", title: "Internal Linking Audit SOP", keyword: "internal link audit", status: "Draft" },
  { id: "c4", day: "Fri 22", title: "Programmatic Schema Blueprint", keyword: "json-ld graph", status: "Scheduled" },
];

const VELOCITY_POINTS = [
  { week: "W1", count: 2 },
  { week: "W2", count: 4 },
  { week: "W3", count: 5 },
  { week: "W4", count: 7 },
  { week: "W5", count: 9 },
  { week: "W6", count: 12 },
];

const TABS: Array<{ id: SimulatorTabId; label: string; icon: React.ReactNode }> = [
  { id: "score", label: "Live Score & NLP", icon: <BarChart3 className="h-4 w-4" aria-hidden /> },
  { id: "brief", label: "SERP Brief & Writer", icon: <FileText className="h-4 w-4" aria-hidden /> },
  { id: "visuals", label: "Hybrid AI Visuals", icon: <ImageIcon className="h-4 w-4" aria-hidden /> },
  { id: "calendar", label: "Editorial Calendar", icon: <Calendar className="h-4 w-4" aria-hidden /> },
];

export function FlagshipStudioSimulatorV2({
  initialTab = "score",
  className = "",
}: {
  initialTab?: SimulatorTabId;
  className?: string;
}) {
  const [activeTab, setActiveTab] = useState<SimulatorTabId>(initialTab);
  const [addedTerms, setAddedTerms] = useState<string[]>(["semantic-search"]);
  const [visualMode, setVisualMode] = useState<"banner" | "infographic" | "repurpose">("infographic");
  const [calendarItems, setCalendarItems] = useState<CalendarCard[]>(INITIAL_CALENDAR);

  const liveScore = useMemo(() => {
    const bonus = NLP_TERMS.reduce(
      (sum, item) => (addedTerms.includes(item.id) ? sum + item.points : sum),
      0,
    );
    return Math.min(98, 65 + bonus);
  }, [addedTerms]);

  const toggleTerm = (id: string) => {
    setAddedTerms((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const cycleCalendarStatus = (id: string) => {
    const order: CalendarStatus[] = ["Draft", "Scheduled", "Published"];
    setCalendarItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextIdx = (order.indexOf(item.status) + 1) % order.length;
        return { ...item, status: order[nextIdx] };
      }),
    );
  };

  // SVG radial gauge geometry
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (liveScore / 100) * circumference;
  const scoreStroke =
    liveScore >= 85 ? "#10B981" : liveScore >= 75 ? "#3B82F6" : "#F59E0B";

  return (
    <div
      data-testid="flagship-studio-simulator-v2"
      className={`overflow-hidden rounded-2xl border border-white/[0.1] bg-[#14171D] text-slate-100 shadow-2xl ${className}`}
    >
      {/* Window chrome */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#101319] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
          </div>
          <span className="ml-1 text-xs font-semibold text-white">
            Content Writer Studio
          </span>
          <span className="hidden rounded-md bg-white/[0.06] px-2 py-0.5 text-[11px] text-slate-400 sm:inline">
            What Is AI SEO? — Live Draft
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-semibold text-emerald-300 tabular-nums">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Score {liveScore}/100
          </span>
          <span className="hidden text-[11px] text-slate-400 md:inline">
            Interactive preview
          </span>
        </div>
      </div>

      {/* Body: Left tab rail + Right interactive stage */}
      <div className="grid lg:grid-cols-12">
        <nav
          aria-label="Writer Studio simulator views"
          className="flex gap-1.5 overflow-x-auto border-b border-white/[0.08] bg-[#11141B] p-3 lg:col-span-3 lg:flex-col lg:border-b-0 lg:border-r"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-pressed={active}
                className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                  active
                    ? "bg-[#3B5BDB]/20 text-white ring-1 ring-[#4F6BFF]/50"
                    : "text-slate-400 hover:bg-white/[0.05] hover:text-slate-200"
                }`}
              >
                <span className={active ? "text-[#7892FF]" : "text-slate-500"}>
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}

          <div className="mt-auto hidden rounded-xl border border-white/[0.07] bg-white/[0.03] p-3 text-[11px] leading-relaxed text-slate-400 lg:block">
            <div className="font-semibold text-slate-200">Try clicking inside</div>
            <p className="mt-1">
              Click missing NLP terms, switch visual modes, or cycle calendar statuses live.
            </p>
          </div>
        </nav>

        <div className="p-5 sm:p-6 lg:col-span-9">
          {activeTab === "score" ? (
            <div className="grid gap-5 md:grid-cols-12">
              {/* Animated Radial Gauge + Draft Live Preview */}
              <div className="space-y-4 md:col-span-7">
                <div className="flex flex-wrap items-center gap-5 rounded-xl border border-white/[0.08] bg-[#181C24] p-4">
                  <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
                    <svg viewBox="0 0 100 100" className="h-28 w-28 -rotate-90" aria-label={`Live content score ${liveScore} out of 100`}>
                      <circle
                        cx="50"
                        cy="50"
                        r={radius}
                        fill="none"
                        stroke="rgba(255,255,255,0.09)"
                        strokeWidth="8"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r={radius}
                        fill="none"
                        stroke={scoreStroke}
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={dashOffset}
                        style={{ transition: "stroke-dashoffset 450ms ease, stroke 350ms ease" }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-2xl font-extrabold text-white tabular-nums">
                        {liveScore}
                      </span>
                      <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                        / 100
                      </span>
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">
                        Live Content &amp; AEO Score
                      </span>
                      <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                        Target 80+
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                      Click any NLP term on the right to inject it into the draft and watch the score climb in real time.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setAddedTerms(NLP_TERMS.map((t) => t.id))}
                        className="inline-flex h-7 items-center gap-1 rounded-lg bg-[#3B5BDB] px-2.5 text-[11px] font-semibold text-white transition hover:bg-[#324EC2]"
                      >
                        <Sparkles className="h-3 w-3" aria-hidden />
                        <span>Auto-Optimize All</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setAddedTerms([])}
                        className="inline-flex h-7 items-center gap-1 rounded-lg border border-white/15 px-2.5 text-[11px] font-medium text-slate-300 hover:bg-white/10"
                      >
                        <RotateCcw className="h-3 w-3" aria-hidden />
                        <span>Reset</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Live Draft Excerpt Highlighting Inserted Terms */}
                <div className="rounded-xl border border-white/[0.08] bg-[#11141B] p-4">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Live Draft Excerpt
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-white">
                    How AI SEO Structures Pages for Google &amp; Generative Engines
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    Modern technical SEO combines clean crawlability with concise entity-rich answers that both search algorithms and LLMs can verify quickly.
                  </p>
                  {addedTerms.length > 0 ? (
                    <ul className="mt-3 space-y-1.5 border-t border-white/[0.07] pt-3">
                      {NLP_TERMS.filter((t) => addedTerms.includes(t.id)).map((item) => (
                        <li
                          key={item.id}
                          className="flex items-start gap-2 rounded-lg bg-emerald-500/10 px-2.5 py-1.5 text-xs text-emerald-200"
                        >
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden />
                          <span>{item.snippet}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-xs italic text-slate-500">
                      Click any term pill on the right to see live draft injection →
                    </p>
                  )}
                </div>
              </div>

              {/* Clickable NLP Term Pills */}
              <div className="rounded-xl border border-white/[0.08] bg-[#181C24] p-4 md:col-span-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">
                    SERP NLP Terms ({addedTerms.length}/{NLP_TERMS.length})
                  </span>
                  <span className="text-[11px] text-slate-400">Click to inject</span>
                </div>
                <div className="mt-3 space-y-2">
                  {NLP_TERMS.map((item) => {
                    const active = addedTerms.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleTerm(item.id)}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition ${
                          active
                            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                            : "border-white/10 bg-[#11141B] text-slate-200 hover:border-[#4F6BFF]"
                        }`}
                      >
                        <span className="flex items-center gap-2 font-medium">
                          {active ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden />
                          ) : (
                            <Plus className="h-3.5 w-3.5 text-[#7892FF]" aria-hidden />
                          )}
                          <span>{item.term}</span>
                        </span>
                        <span className="shrink-0 text-[11px] font-semibold tabular-nums text-slate-400">
                          +{item.points} pts
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : null}

          {activeTab === "brief" ? (
            <div className="grid gap-5 md:grid-cols-12">
              <div className="rounded-xl border border-white/[0.08] bg-[#181C24] p-4 md:col-span-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">
                    SERP-Grounded Outline Tree
                  </span>
                  <span className="rounded bg-blue-500/15 px-2 py-0.5 text-[10px] font-semibold text-blue-300">
                    Informational · AEO
                  </span>
                </div>
                <ul className="mt-3 space-y-2 text-xs">
                  {[
                    { tag: "H1", text: "What Is AI SEO? Complete Technical Workflow" },
                    { tag: "AEO", text: "45-Word Direct Answer Box (AI Overview Ready)" },
                    { tag: "H2", text: "Core Technologies Behind Semantic Search" },
                    { tag: "H2", text: "5-Step AI SEO Audit & Citation Framework" },
                    { tag: "H2", text: "Schema Markup, Internal Links & FAQ Block" },
                  ].map((row, idx) => (
                    <li
                      key={idx}
                      className="flex items-center gap-2.5 rounded-lg border border-white/[0.06] bg-[#11141B] px-3 py-2"
                    >
                      <span className="w-9 shrink-0 rounded bg-[#3B5BDB]/25 py-0.5 text-center text-[10px] font-bold text-[#93C5FD]">
                        {row.tag}
                      </span>
                      <span className="text-slate-200">{row.text}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#181C24] p-4 md:col-span-6">
                <div className="text-xs font-bold text-white">
                  Your Draft vs. Top-3 SERP Average
                </div>
                <p className="mt-1 text-[11px] text-slate-400">
                  Live structural targets extracted before drafting begins.
                </p>
                <div className="mt-4 space-y-3.5">
                  {SERP_BENCHMARKS.map((metric) => (
                    <div key={metric.label}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-200">{metric.label}</span>
                        <span className="tabular-nums text-slate-400">
                          <strong className="text-white">{metric.yours}</strong> vs {metric.serpAvg} avg
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#3B5BDB] to-[#34D399]"
                          style={{ width: `${metric.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {activeTab === "visuals" ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-white">
                    Hybrid AI Visuals &amp; Multi-Channel Repurposing
                  </h3>
                  <p className="text-xs text-slate-400">
                    AI editorial artwork + crisp typo-free HTML/SVG typography exported at 1200×630 PNG.
                  </p>
                </div>
                <div className="inline-flex rounded-lg border border-white/10 bg-[#11141B] p-1 text-[11px]">
                  {(
                    [
                      ["infographic", "Hybrid Infographic"],
                      ["banner", "AI Banner"],
                      ["repurpose", "Social + Email"],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setVisualMode(id)}
                      className={`rounded-md px-2.5 py-1 font-semibold transition ${
                        visualMode === id
                          ? "bg-[#3B5BDB] text-white"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {visualMode === "repurpose" ? (
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    {
                      tag: "LinkedIn Carousel",
                      title: "5 AI SEO Shifts for 2026",
                      body: "6-slide editable deck generated straight from your H2 sections.",
                    },
                    {
                      tag: "Email Newsletter",
                      title: "Subject: Why Citations Beat Clicks",
                      body: "2-minute reader summary with direct link back to your published post.",
                    },
                    {
                      tag: "X / Social Thread",
                      title: "1/6 — AI Search Playbook",
                      body: "Hook + 4 punchy takeaways + CTA formatted for instant scheduling.",
                    },
                  ].map((card) => (
                    <div
                      key={card.tag}
                      className="rounded-xl border border-white/[0.08] bg-[#181C24] p-4"
                    >
                      <span className="rounded bg-[#3B5BDB]/20 px-2 py-0.5 text-[10px] font-semibold text-[#93C5FD]">
                        {card.tag}
                      </span>
                      <div className="mt-2.5 text-sm font-bold text-white">{card.title}</div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{card.body}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="relative overflow-hidden rounded-xl border border-white/[0.1] bg-gradient-to-br from-[#1B2340] via-[#14171D] to-[#0E2429] p-6">
                  <div className="max-w-lg">
                    <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#7892FF]">
                      {visualMode === "infographic"
                        ? "HYBRID AI INFOGRAPHIC · 0% TYPOS"
                        : "AI FEATURED BANNER · 1200×630 PNG"}
                    </span>
                    <h4 className="mt-2 text-lg font-extrabold tracking-tight text-white sm:text-xl">
                      The AI SEO Playbook: Ranking in Google &amp; AI Search
                    </h4>
                    {visualMode === "banner" ? (
                      <p className="mt-2 text-xs leading-relaxed text-slate-300">
                        Combine semantic briefs, structured schema, and live NLP scoring into one fast publishing workflow.
                      </p>
                    ) : (
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {[
                          "01 · Answer-first H2 summaries",
                          "02 · First-party data & citations",
                          "03 · Connected JSON-LD graph",
                          "04 · 1-click 1200×630 PNG export",
                        ].map((step) => (
                          <div
                            key={step}
                            className="rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs font-medium text-slate-100"
                          >
                            {step}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : null}

          {activeTab === "calendar" ? (
            <div className="grid gap-5 md:grid-cols-12">
              <div className="space-y-2.5 md:col-span-7">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white">Weekly Editorial Queue</span>
                  <span className="text-[11px] text-slate-400">Click status to cycle</span>
                </div>
                {calendarItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#181C24] px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-slate-400">{item.day}</span>
                        <span className="truncate font-semibold text-white">{item.title}</span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        Keyword: {item.keyword}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => cycleCalendarStatus(item.id)}
                      className={`shrink-0 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                        item.status === "Published"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : item.status === "Scheduled"
                            ? "bg-blue-500/15 text-blue-300"
                            : "bg-slate-700/60 text-slate-200"
                      }`}
                    >
                      {item.status}
                    </button>
                  </div>
                ))}
              </div>

              {/* SVG Publishing Velocity Sparkline */}
              <div className="rounded-xl border border-white/[0.08] bg-[#181C24] p-4 md:col-span-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Publishing Velocity</span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                    <TrendingUp className="h-3.5 w-3.5" aria-hidden />
                    6x pace
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-400">
                  Articles drafted &amp; scheduled per week
                </p>

                <svg
                  viewBox="0 0 220 96"
                  className="mt-4 h-28 w-full"
                  aria-label="Weekly publishing velocity chart"
                >
                  <defs>
                    <linearGradient id="velocityFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4F6BFF" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="#4F6BFF" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 10 82 L 50 68 L 90 60 L 130 46 L 170 32 L 210 14 L 210 90 L 10 90 Z"
                    fill="url(#velocityFill)"
                  />
                  <polyline
                    fill="none"
                    stroke="#60A5FA"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points="10,82 50,68 90,60 130,46 170,32 210,14"
                  />
                  {[
                    [10, 82],
                    [50, 68],
                    [90, 60],
                    [130, 46],
                    [170, 32],
                    [210, 14],
                  ].map(([cx, cy], i) => (
                    <circle key={i} cx={cx} cy={cy} r="3.2" fill="#93C5FD" />
                  ))}
                </svg>

                <div className="mt-2 flex justify-between text-[10px] font-medium text-slate-400">
                  {VELOCITY_POINTS.map((p) => (
                    <span key={p.week}>{p.week}</span>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
