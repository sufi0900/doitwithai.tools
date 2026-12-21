"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bot,
  CalendarDays,
  FileText,
  Filter,
  Globe,
  Layers,
  LayoutTemplate,
  Library,
  Link2,
  PenTool,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Wand2,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import {
  SEO_WORKBENCHES,
  WORKSPACE_OPS_CARDS,
} from "./studio-features-data";
import s from "./studio-features.module.css";

/* ═══════════════════════════════════════════════════════════════════════════
   1. KEYWORD RESEARCH, TOPIC CLUSTERS & CANNIBALIZATION SHIELD
   ═══════════════════════════════════════════════════════════════════════════ */

type ClusterKey = "all" | "activation" | "retention" | "onboarding";

interface KeywordRow {
  keyword: string;
  cluster: Exclude<ClusterKey, "all">;
  clusterLabel: string;
  volume: string;
  kd: number;
  intent: "Commercial" | "Informational" | "BOFU";
  status: "net-new" | "overlap";
  matchedUrl?: string;
  routeTarget: "Writer" | "Social";
}

const KEYWORD_ROWS: KeywordRow[] = [
  {
    keyword: "b2b saas trial activation benchmarks",
    cluster: "activation",
    clusterLabel: "Trial Activation",
    volume: "2,400",
    kd: 28,
    intent: "Commercial",
    status: "net-new",
    routeTarget: "Writer",
  },
  {
    keyword: "day 3 onboarding email sequence",
    cluster: "activation",
    clusterLabel: "Trial Activation",
    volume: "1,900",
    kd: 22,
    intent: "BOFU",
    status: "net-new",
    routeTarget: "Writer",
  },
  {
    keyword: "product qualified lead scoring model",
    cluster: "activation",
    clusterLabel: "Trial Activation",
    volume: "1,300",
    kd: 34,
    intent: "Commercial",
    status: "net-new",
    routeTarget: "Social",
  },
  {
    keyword: "saas onboarding checklist template",
    cluster: "onboarding",
    clusterLabel: "Onboarding Core",
    volume: "3,600",
    kd: 41,
    intent: "Informational",
    status: "overlap",
    matchedUrl: "/guides/saas-onboarding-checklist",
    routeTarget: "Writer",
  },
  {
    keyword: "reduce b2b trial drop off rate",
    cluster: "retention",
    clusterLabel: "Retention Playbooks",
    volume: "1,650",
    kd: 24,
    intent: "Commercial",
    status: "net-new",
    routeTarget: "Writer",
  },
  {
    keyword: "customer health score formula saas",
    cluster: "retention",
    clusterLabel: "Retention Playbooks",
    volume: "2,900",
    kd: 31,
    intent: "Informational",
    status: "net-new",
    routeTarget: "Social",
  },
  {
    keyword: "b2b churn prevention email examples",
    cluster: "retention",
    clusterLabel: "Retention Playbooks",
    volume: "1,100",
    kd: 19,
    intent: "BOFU",
    status: "net-new",
    routeTarget: "Writer",
  },
  {
    keyword: "interactive product tour best practices",
    cluster: "onboarding",
    clusterLabel: "Onboarding Core",
    volume: "2,100",
    kd: 38,
    intent: "Informational",
    status: "overlap",
    matchedUrl: "/blog/product-tour-playbook",
    routeTarget: "Writer",
  },
];

const CLUSTER_PILLS: Array<{ id: ClusterKey; label: string; count: number }> = [
  { id: "all", label: "All Clusters", count: 8 },
  { id: "activation", label: "Trial Activation", count: 3 },
  { id: "retention", label: "Retention Playbooks", count: 3 },
  { id: "onboarding", label: "Onboarding Core", count: 2 },
];

export function KeywordResearchFeatureSection() {
  const [activeCluster, setActiveCluster] = useState<ClusterKey>("all");
  const [selectedKeyword, setSelectedKeyword] = useState<string>(KEYWORD_ROWS[0].keyword);

  const visibleRows =
    activeCluster === "all"
      ? KEYWORD_ROWS
      : KEYWORD_ROWS.filter((row) => row.cluster === activeCluster);

  const netNewCount = visibleRows.filter((r) => r.status === "net-new").length;
  const overlapCount = visibleRows.filter((r) => r.status === "overlap").length;

  return (
    <section
      id="keyword-research"
      className={`${s.sectionAnchor} py-12 md:py-16`}
      aria-labelledby="kw-research-heading"
    >
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className={s.eyebrowPill}>
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Keyword Research &amp; Topic Clusters</span>
          </div>
          <h2
            id="kw-research-heading"
            className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl"
          >
            Find Net-New Keywords Without Cannibalizing Existing Pages
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            Every generated or pasted keyword is checked against your synced XML sitemap, grouped
            into semantic topic clusters with difficulty and funnel intent, and routed straight to
            Content Writer or Social Studio.
          </p>
        </div>

        <Link
          href="/studio/keywords"
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#3B5BDB]"
        >
          <span>Open Keyword Research</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {/* Visual Cannibalization Shield & Cluster Flow Illustration */}
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-950/60 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-11">
            <div className="md:col-span-3 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#5271FF] dark:bg-blue-950 dark:text-blue-400">
                <Globe className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Synced Sitemap
                </p>
                <p className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">
                  64 Live URLs Indexed
                </p>
              </div>
            </div>

            <div className="hidden md:col-span-1 md:flex items-center justify-center">
              <svg viewBox="0 0 64 16" className="h-4 w-full" aria-hidden="true">
                <line
                  x1="2"
                  y1="8"
                  x2="62"
                  y2="8"
                  stroke="#94a3b8"
                  strokeWidth="1.5"
                  strokeOpacity="0.35"
                />
                <line
                  x1="2"
                  y1="8"
                  x2="62"
                  y2="8"
                  stroke="#5271FF"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  className={s.conduitFlow}
                />
              </svg>
            </div>

            <div className="md:col-span-3 flex items-center gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 p-3 dark:border-blue-900 dark:bg-blue-950/40">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#5271FF] text-white">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#3B5BDB] dark:text-blue-300">
                  Cannibalization Guard
                </p>
                <p className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">
                  {overlapCount} Blocked · {netNewCount} Net-New
                </p>
              </div>
            </div>

            <div className="hidden md:col-span-1 md:flex items-center justify-center">
              <svg viewBox="0 0 64 16" className="h-4 w-full" aria-hidden="true">
                <line
                  x1="2"
                  y1="8"
                  x2="62"
                  y2="8"
                  stroke="#94a3b8"
                  strokeWidth="1.5"
                  strokeOpacity="0.35"
                />
                <line
                  x1="2"
                  y1="8"
                  x2="62"
                  y2="8"
                  stroke="#10b981"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  className={s.conduitFlow}
                />
              </svg>
            </div>

            <div className="md:col-span-3 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                <Layers className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  1-Click Handoff
                </p>
                <p className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">
                  Writer Draft or 10-Ch Social
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Cluster Filter Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-slate-800 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              Topic Clusters:
            </span>
            {CLUSTER_PILLS.map((pill) => {
              const active = activeCluster === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setActiveCluster(pill.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-200 ${
                    active
                      ? "bg-[#5271FF] text-white shadow-sm"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  }`}
                >
                  <span>{pill.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-white text-slate-600 dark:bg-slate-900 dark:text-slate-300"
                    }`}
                  >
                    {pill.count}
                  </span>
                </button>
              );
            })}
          </div>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Domain: <strong className="text-slate-800 dark:text-slate-200">northstarops.io</strong>
          </span>
        </div>

        {/* Standard 8-Row SEO Keyword Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400">
                <th className="px-5 py-3 sm:px-6">Keyword &amp; Cluster</th>
                <th className="px-4 py-3 text-right">Volume</th>
                <th className="px-4 py-3">KD</th>
                <th className="px-4 py-3">Intent</th>
                <th className="px-4 py-3">Sitemap Guard</th>
                <th className="px-5 py-3 text-right sm:px-6">Action</th>
              </tr>
            </thead>
            <tbody key={activeCluster} className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {visibleRows.map((row, idx) => {
                const isSelected = selectedKeyword === row.keyword;
                const kdColor =
                  row.kd <= 25
                    ? "bg-emerald-500"
                    : row.kd <= 35
                    ? "bg-[#5271FF]"
                    : "bg-amber-500";
                return (
                  <tr
                    key={row.keyword}
                    onClick={() => setSelectedKeyword(row.keyword)}
                    style={{ animationDelay: `${idx * 45}ms` }}
                    className={`${s.rowReveal} cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-blue-50/70 dark:bg-blue-950/30"
                        : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    }`}
                  >
                    <td className="px-5 py-3.5 sm:px-6">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {row.keyword}
                        </span>
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          Cluster: {row.clusterLabel}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                      {row.volume}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="w-6 font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
                          {row.kd}
                        </span>
                        <div className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                          <div
                            className={`h-full rounded-full ${kdColor} transition-all duration-700 ease-out`}
                            style={{ width: `${row.kd}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                        {row.intent}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      {row.status === "net-new" ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          Net-New
                        </span>
                      ) : (
                        <div className="flex flex-col gap-0.5">
                          <span className="inline-flex w-fit items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                            <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                            Overlap Blocked
                          </span>
                          <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                            Matches {row.matchedUrl}
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right sm:px-6">
                      {row.status === "net-new" ? (
                        <Link
                          href={row.routeTarget === "Writer" ? "/studio/writer" : "/studio/social"}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#3B5BDB] transition-colors hover:bg-[#5271FF] hover:text-white dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300 dark:hover:bg-[#5271FF] dark:hover:text-white"
                        >
                          <span>Send to {row.routeTarget}</span>
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </Link>
                      ) : (
                        <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                          Update Existing
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   2. INSIDE AI SEO CONTENT WRITER (INLINE EDITOR + READABILITY + SVG STUDIO)
   ═══════════════════════════════════════════════════════════════════════════ */

type WriterTabId = "inline-editor" | "readability" | "infographic";
type InlineActionId = "sharpen" | "data" | "simplify";
type InfographicKind = "roadmap" | "benchmark" | "kpi";

const INLINE_ORIGINAL =
  "Many B2B SaaS companies send a generic welcome email after signup, which often fails to get users to activate their first workflow during the trial period.";

const INLINE_REWRITES: Record<InlineActionId, { label: string; badge: string; text: string }> = {
  sharpen: {
    label: "Sharpen Hook",
    badge: "+22% Hook Clarity",
    text: "Generic welcome emails stall trial momentum. High-converting B2B teams trigger a single-goal Day-3 workflow prompt tied to the user's first activation milestone.",
  },
  data: {
    label: "Add Data",
    badge: "Cited Benchmark",
    text: "Across 140+ B2B SaaS onboarding cohorts, behavioral Day-3 activation emails lift first-workflow completion by 31% compared to static feature tours.",
  },
  simplify: {
    label: "Simplify",
    badge: "Grade 7 · Active",
    text: "Skip generic welcome blasts. Send one clear Day-3 email that guides new trial users to finish their first workflow in under five minutes.",
  },
};

export function WriterDeepDiveFeatureSection() {
  const [activeTab, setActiveTab] = useState<WriterTabId>("inline-editor");

  // Tab 1: Animated Inline AI Editor state
  const [inlineAction, setInlineAction] = useState<InlineActionId>("sharpen");
  const [typedCount, setTypedCount] = useState<number>(0);
  const [acceptedText, setAcceptedText] = useState<string | null>(null);

  // Tab 2: Readability Control state
  const [readingProfile, setReadingProfile] = useState<"executive" | "technical">("executive");
  const [isTightened, setIsTightened] = useState<boolean>(true);

  // Tab 3: Infographic Studio SVG state
  const [infographicKind, setInfographicKind] = useState<InfographicKind>("roadmap");

  const activeRewrite = INLINE_REWRITES[inlineAction];

  useEffect(() => {
    if (activeTab !== "inline-editor" || acceptedText) return;
    setTypedCount(0);
    const fullLength = activeRewrite.text.length;
    const timer = window.setInterval(() => {
      setTypedCount((prev) => {
        if (prev >= fullLength) {
          window.clearInterval(timer);
          return fullLength;
        }
        return prev + 3;
      });
    }, 24);
    return () => window.clearInterval(timer);
  }, [activeTab, inlineAction, acceptedText, activeRewrite.text.length]);

  const clarityScore = isTightened
    ? readingProfile === "executive"
      ? 94
      : 89
    : 66;
  const activeVoicePct = isTightened ? 93 : 71;
  const avgSentenceWords = isTightened
    ? readingProfile === "executive"
      ? 13
      : 16
    : 24;

  return (
    <section
      id="content-writer"
      className={`${s.sectionAnchor} py-12 md:py-16`}
      aria-labelledby="writer-deep-dive-heading"
    >
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className={s.eyebrowPill}>
            <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Inside AI SEO Content Writer</span>
          </div>
          <h2
            id="writer-deep-dive-heading"
            className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl"
          >
            Edit Inline, Control Readability, and Generate Editable SVG Infographics
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            Go far beyond raw text generation. Refine any paragraph with live diff controls, tune
            reading grade and sentence pacing, and drop crisp vector infographics directly into
            your article.
          </p>
        </div>

        <Link
          href="/studio/writer"
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#3B5BDB]"
        >
          <span>Open Content Writer</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Mode Switcher */}
      <div className="mb-5 flex flex-wrap gap-2">
        {(
          [
            { id: "inline-editor", label: "Inline AI Editor", icon: Wand2 },
            { id: "readability", label: "Readability Control", icon: Sliders },
            { id: "infographic", label: "Infographic Studio", icon: LayoutTemplate },
          ] as Array<{ id: WriterTabId; label: string; icon: LucideIcon }>
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
                active
                  ? "border-[#5271FF] bg-[#5271FF] text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-[#5271FF] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-blue-800"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Generous Vertical Stage */}
      <div className="min-h-[420px] rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        {activeTab === "inline-editor" && (
          <div key="inline-editor" className={`${s.panelReveal} grid grid-cols-1 gap-8 lg:grid-cols-12`}>
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Live Article Canvas · Section 02
                  </span>
                  <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-[#3B5BDB] dark:bg-blue-950 dark:text-blue-300">
                    Content Score: 92 / 100
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  Why Day-3 Activation Emails Outperform Feature Tours
                </h3>

                {/* Highlighted Selection or Accepted Paragraph */}
                <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                  {acceptedText ? (
                    <div className={s.panelReveal}>
                      <div className="mb-2 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          Applied to Article
                        </span>
                        <button
                          type="button"
                          onClick={() => setAcceptedText(null)}
                          className="text-xs font-semibold text-[#5271FF] hover:underline"
                        >
                          Reset Demo
                        </button>
                      </div>
                      <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                        {acceptedText}
                      </p>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        <span className="rounded bg-blue-100/90 px-1 py-0.5 text-slate-900 dark:bg-blue-900/60 dark:text-blue-100">
                          {INLINE_ORIGINAL}
                        </span>
                      </p>

                      {/* Floating Studio AI Action Toolbar */}
                      <div className="mt-4 inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                        <span className="px-2 text-[11px] font-bold text-[#5271FF]">
                          Studio AI:
                        </span>
                        {(Object.keys(INLINE_REWRITES) as InlineActionId[]).map((key) => {
                          const item = INLINE_REWRITES[key];
                          const active = inlineAction === key;
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => setInlineAction(key)}
                              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                                active
                                  ? "bg-[#5271FF] text-white"
                                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                              }`}
                            >
                              {item.label}
                            </button>
                          );
                        })}
                      </div>

                      {/* Animated Streaming Rewrite Preview */}
                      <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/60 p-4 dark:border-blue-900/80 dark:bg-blue-950/35">
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#3B5BDB] dark:text-blue-300">
                            Proposed Rewrite · {activeRewrite.badge}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setAcceptedText(activeRewrite.text)}
                              className="rounded-lg bg-[#5271FF] px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-[#3B5BDB]"
                            >
                              Accept Diff
                            </button>
                            <button
                              type="button"
                              onClick={() => setTypedCount(0)}
                              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                            >
                              Replay
                            </button>
                          </div>
                        </div>
                        <p className="min-h-[60px] text-sm font-medium leading-relaxed text-slate-900 dark:text-slate-100">
                          {activeRewrite.text.slice(0, typedCount)}
                          {typedCount < activeRewrite.text.length && (
                            <span
                              className={`${s.caretBlink} ml-0.5 inline-block h-4 w-0.5 align-middle bg-[#5271FF]`}
                              aria-hidden="true"
                            />
                          )}
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950/60">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#5271FF]">
                  Precision Without Re-Rolling
                </p>
                <h4 className="mt-2 text-lg font-bold text-slate-900 dark:text-slate-100">
                  Surgical Edits Grounded in Brand DNA
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Highlight any sentence, H2, or FAQ answer to sharpen hooks, inject verified
                  proof, simplify phrasing, or expand depth while preserving your internal links
                  and heading structure.
                </p>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#5271FF]" />
                    <span>Side-by-side diff approval keeps full editorial control</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#5271FF]" />
                    <span>Automatic sitemap internal link preservation on every edit</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#5271FF]" />
                    <span>Supports 50+ publishing languages including full RTL layouts</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === "readability" && (
          <div key="readability" className={`${s.panelReveal} grid grid-cols-1 gap-8 lg:grid-cols-12`}>
            <div className="lg:col-span-7 flex flex-col justify-between gap-5">
              {/* Interactive Reading Level & Pacing Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setReadingProfile("executive")}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      readingProfile === "executive"
                        ? "bg-[#5271FF] text-white"
                        : "bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300"
                    }`}
                  >
                    Executive · Grade 8
                  </button>
                  <button
                    type="button"
                    onClick={() => setReadingProfile("technical")}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      readingProfile === "technical"
                        ? "bg-[#5271FF] text-white"
                        : "bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300"
                    }`}
                  >
                    Technical · Grade 11
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsTightened((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#3B5BDB] transition-colors hover:bg-[#5271FF] hover:text-white dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isTightened ? "Show Before Pacing Fix" : "Tighten Pacing & Clarity"}</span>
                </button>
              </div>

              {/* Animated Live Metrics */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950/40">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Clarity Score
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-[#5271FF]">
                    {clarityScore}
                    <span className="text-xs font-semibold text-slate-400"> / 100</span>
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-[#5271FF] transition-all duration-700 ease-out"
                      style={{ width: `${clarityScore}%` }}
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950/40">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Active Voice
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                    {activeVoicePct}%
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-700 ease-out"
                      style={{ width: `${activeVoicePct}%` }}
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950/40">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Avg Sentence
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-slate-900 dark:text-slate-100">
                    {avgSentenceWords}
                    <span className="text-xs font-semibold text-slate-400"> words</span>
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-sky-500 transition-all duration-700 ease-out"
                      style={{ width: `${Math.min(100, Math.round((16 / avgSentenceWords) * 80))}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Live Paragraph Preview */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {isTightened
                    ? `Optimized Output (${readingProfile === "executive" ? "Executive Grade 8" : "Technical Grade 11"})`
                    : "Raw Draft With Passive & Dense Sentence Flags"}
                </p>
                {isTightened ? (
                  <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                    {readingProfile === "executive"
                      ? "Send your first activation nudge on Day 3. Link directly to one high-value template so new users see results in minutes—not weeks."
                      : "Trigger a Day-3 webhook email whenever workspace setup stalls past 48 hours. Deep-link the user directly into a pre-configured workflow template to cut time-to-value."}
                  </p>
                ) : (
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    <span className="rounded bg-amber-100 px-1 dark:bg-amber-900/50">
                      An activation nudge should be sent by growth teams on Day 3
                    </span>{" "}
                    so that{" "}
                    <span className="rounded bg-rose-100 px-1 dark:bg-rose-900/50">
                      complicated multi-step onboarding bottlenecks that frequently cause trial
                      abandonment across enterprise accounts can effectively be minimized
                    </span>
                    .
                  </p>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950/60">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#5271FF]">
                  Built-In Editorial Control
                </p>
                <h4 className="mt-2 text-lg font-bold text-slate-900 dark:text-slate-100">
                  Match Your Reader&apos;s Pace—Not Generic AI Prose
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Calibrate reading grade, eliminate passive voice, and break up dense paragraphs
                  before publishing so human readers stay engaged and AI search engines extract
                  clean answers.
                </p>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                    <span>Live readability grade, active voice, and sentence-length telemetry</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                    <span>1-click pacing tightening for executive or technical audiences</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                    <span>Inline highlights flag dense clauses and weak phrasing automatically</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === "infographic" && (
          <div key="infographic" className={`${s.panelReveal} grid grid-cols-1 gap-8 lg:grid-cols-12`}>
            <div className="lg:col-span-7 flex flex-col gap-4">
              {/* Interactive Vector Infographic Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: "roadmap", label: "Process Roadmap SVG" },
                      { id: "benchmark", label: "Benchmark Bar Chart SVG" },
                      { id: "kpi", label: "KPI Metric Matrix SVG" },
                    ] as Array<{ id: InfographicKind; label: string }>
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setInfographicKind(item.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        infographicKind === item.id
                          ? "bg-[#5271FF] text-white"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  SVG · PNG · Embed
                </span>
              </div>

              {/* Actual Crisp Editable SVG Infographic Render */}
              <div
                key={infographicKind}
                className={`${s.panelReveal} overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 p-4 text-white shadow-inner dark:border-slate-800`}
              >
                {infographicKind === "roadmap" && (
                  <svg viewBox="0 0 600 250" className="h-auto w-full" role="img" aria-label="B2B Activation Roadmap Infographic">
                    <rect width="600" height="250" rx="14" fill="#0f172a" />
                    <text x="28" y="34" fill="#93b4ff" fontSize="10" fontWeight="700" letterSpacing="1.4">
                      NORTHSTAR OPS · ACTIVATION PLAYBOOK
                    </text>
                    <text x="28" y="56" fill="#f8fafc" fontSize="16" fontWeight="800">
                      4-Stage B2B Trial-to-Paid Activation Flow
                    </text>
                    <path
                      d="M 80 142 L 520 142"
                      stroke="#5271FF"
                      strokeWidth="3"
                      strokeLinecap="round"
                      className={s.chartLine}
                    />
                    {[
                      { x: 32, step: "01", title: "Day 0", sub: "1-Goal Setup", val: "84% Start" },
                      { x: 170, step: "02", title: "Day 2", sub: "Template Pick", val: "67% Reach" },
                      { x: 308, step: "03", title: "Day 3", sub: "Nudge Email", val: "+31% Lift" },
                      { x: 446, step: "04", title: "Day 7", sub: "Team Invite", val: "3.4× Conv." },
                    ].map((node) => (
                      <g key={node.step}>
                        <rect
                          x={node.x}
                          y="88"
                          width="122"
                          height="132"
                          rx="12"
                          fill="#1e293b"
                          stroke="#334155"
                          strokeWidth="1"
                        />
                        <circle cx={node.x + 24} cy="112" r="12" fill="#5271FF" />
                        <text
                          x={node.x + 24}
                          y="116"
                          textAnchor="middle"
                          fill="#ffffff"
                          fontSize="10"
                          fontWeight="800"
                        >
                          {node.step}
                        </text>
                        <text x={node.x + 44} y="116" fill="#94a3b8" fontSize="11" fontWeight="700">
                          {node.title}
                        </text>
                        <text x={node.x + 14} y="150" fill="#f8fafc" fontSize="12" fontWeight="700">
                          {node.sub}
                        </text>
                        <rect x={node.x + 14} y="168" width="94" height="24" rx="6" fill="#0f172a" />
                        <text
                          x={node.x + 61}
                          y="184"
                          textAnchor="middle"
                          fill="#34d399"
                          fontSize="11"
                          fontWeight="700"
                        >
                          {node.val}
                        </text>
                      </g>
                    ))}
                  </svg>
                )}

                {infographicKind === "benchmark" && (
                  <svg viewBox="0 0 600 250" className="h-auto w-full" role="img" aria-label="Onboarding Benchmark Bar Chart Infographic">
                    <rect width="600" height="250" rx="14" fill="#0f172a" />
                    <text x="28" y="34" fill="#93b4ff" fontSize="10" fontWeight="700" letterSpacing="1.4">
                      BENCHMARK DATA · 140+ SAAS COHORTS
                    </text>
                    <text x="28" y="56" fill="#f8fafc" fontSize="16" fontWeight="800">
                      First-Workflow Completion Rate by Trigger Type
                    </text>
                    {[
                      { y: 84, label: "Behavioral Day-3 Email", pct: "68%", w: 340, color: "#5271FF" },
                      { y: 124, label: "In-App Guided Checklist", pct: "54%", w: 270, color: "#38bdf8" },
                      { y: 164, label: "Interactive Product Tour", pct: "41%", w: 205, color: "#10b981" },
                      { y: 204, label: "Generic Welcome Blast", pct: "23%", w: 115, color: "#64748b" },
                    ].map((bar) => (
                      <g key={bar.label}>
                        <text x="28" y={bar.y + 14} fill="#cbd5e1" fontSize="11.5" fontWeight="600">
                          {bar.label}
                        </text>
                        <rect x="196" y={bar.y} width="350" height="22" rx="6" fill="#1e293b" />
                        <rect x="196" y={bar.y} width={bar.w} height="22" rx="6" fill={bar.color} />
                        <text x={204 + bar.w} y={bar.y + 15} fill="#f8fafc" fontSize="11.5" fontWeight="800">
                          {bar.pct}
                        </text>
                      </g>
                    ))}
                  </svg>
                )}

                {infographicKind === "kpi" && (
                  <svg viewBox="0 0 600 250" className="h-auto w-full" role="img" aria-label="KPI Metric Matrix Infographic">
                    <rect width="600" height="250" rx="14" fill="#0f172a" />
                    <text x="28" y="34" fill="#93b4ff" fontSize="10" fontWeight="700" letterSpacing="1.4">
                      EXECUTIVE SUMMARY · ORGANIC &amp; ACTIVATION IMPACT
                    </text>
                    <text x="28" y="56" fill="#f8fafc" fontSize="16" fontWeight="800">
                      90-Day Content + Onboarding Impact Matrix
                    </text>
                    {[
                      { x: 28, y: 78, kpi: "+31%", label: "Trial Activation Lift", sub: "Day-3 behavioral nudge", accent: "#5271FF" },
                      { x: 308, y: 78, kpi: "4.5%", label: "Avg Search CTR", sub: "Up from 2.9% baseline", accent: "#10b981" },
                      { x: 28, y: 158, kpi: "1.6s", label: "Mobile LCP Speed", sub: "Lightweight inline SVG", accent: "#38bdf8" },
                      { x: 308, y: 158, kpi: "3.4×", label: "Team Expansion", sub: "Multi-seat workspaces", accent: "#f59e0b" },
                    ].map((card) => (
                      <g key={card.label}>
                        <rect
                          x={card.x}
                          y={card.y}
                          width="264"
                          height="66"
                          rx="12"
                          fill="#1e293b"
                          stroke="#334155"
                          strokeWidth="1"
                        />
                        <rect x={card.x + 12} y={card.y + 14} width="4" height="38" rx="2" fill={card.accent} />
                        <text x={card.x + 28} y={card.y + 39} fill="#f8fafc" fontSize="22" fontWeight="800">
                          {card.kpi}
                        </text>
                        <text x={card.x + 104} y={card.y + 29} fill="#f8fafc" fontSize="12" fontWeight="700">
                          {card.label}
                        </text>
                        <text x={card.x + 104} y={card.y + 47} fill="#94a3b8" fontSize="10.5">
                          {card.sub}
                        </text>
                      </g>
                    ))}
                  </svg>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950/60">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#5271FF]">
                  Growing Editable Vector Library
                </p>
                <h4 className="mt-2 text-lg font-bold text-slate-900 dark:text-slate-100">
                  Real Publication-Ready Graphics—Not Blurry AI Text
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Generate roadmaps, comparison tables, benchmark charts, and KPI cards directly
                  from your article data. Every template is an editable vector SVG with crisp
                  typography that adapts to your brand palette.
                </p>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#5271FF]" />
                    <span>Zero garbled text—every label, number, and color is live-editable</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#5271FF]" />
                    <span>Export clean SVG/PNG or embed automatically in WordPress posts</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#5271FF]" />
                    <span>Reuse visuals across Instagram, LinkedIn, Pinterest, and Email</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   3. GOOGLE SEARCH CONSOLE PERFORMANCE UI + WORDPRESS GUTENBERG PUBLISHER
   ═══════════════════════════════════════════════════════════════════════════ */

type GscMetricKey = "clicks" | "impressions" | "ctr" | "position";
type WpSeoPlugin = "Yoast" | "Rank Math" | "AIOSEO";

const GSC_METRICS: Record<
  GscMetricKey,
  { label: string; value: string; delta: string; color: string; path: string }
> = {
  clicks: {
    label: "Total Clicks",
    value: "18.4K",
    delta: "+28%",
    color: "#4285F4",
    path: "M 16 112 C 66 106, 108 92, 160 80 C 212 68, 256 54, 308 38 C 352 26, 382 22, 412 16",
  },
  impressions: {
    label: "Total Impressions",
    value: "412K",
    delta: "+41%",
    color: "#0284C7",
    path: "M 16 122 C 74 114, 126 98, 178 86 C 232 74, 282 62, 332 46 C 368 35, 392 30, 412 24",
  },
  ctr: {
    label: "Average CTR",
    value: "4.5%",
    delta: "+1.1%",
    color: "#0F9D58",
    path: "M 16 96 C 72 94, 122 86, 174 78 C 228 70, 278 66, 330 56 C 368 50, 394 46, 412 42",
  },
  position: {
    label: "Average Position",
    value: "7.2",
    delta: "+3.4",
    color: "#F4B400",
    path: "M 16 104 C 76 96, 128 84, 182 72 C 234 62, 286 52, 336 44 C 372 38, 394 34, 412 30",
  },
};

const GSC_QUERIES = [
  { query: "b2b onboarding email templates", clicks: "2,840", impressions: "51.2K", ctr: "5.5%", pos: "4.1" },
  { query: "saas trial activation playbook", clicks: "1,920", impressions: "38.6K", ctr: "5.0%", pos: "5.3" },
  { query: "reduce saas trial drop off", clicks: "1,410", impressions: "33.4K", ctr: "4.2%", pos: "6.8" },
  { query: "product qualified lead scoring", clicks: "1,180", impressions: "29.1K", ctr: "4.1%", pos: "8.2" },
];

export function IntegrationsSyncFeatureSection() {
  const [activeMetrics, setActiveMetrics] = useState<GscMetricKey[]>(["clicks", "impressions"]);
  const [wpStatus, setWpStatus] = useState<"Draft" | "Live">("Live");
  const [wpPlugin, setWpPlugin] = useState<WpSeoPlugin>("Rank Math");

  const toggleMetric = (key: GscMetricKey) => {
    setActiveMetrics((prev) => {
      if (prev.includes(key)) {
        return prev.length === 1 ? prev : prev.filter((item) => item !== key);
      }
      return [...prev, key];
    });
  };

  return (
    <section
      id="integrations"
      className={`${s.sectionAnchor} py-12 md:py-16`}
      aria-labelledby="integrations-heading"
    >
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className={s.eyebrowPill}>
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Search Console OAuth &amp; WordPress Gutenberg</span>
          </div>
          <h2
            id="integrations-heading"
            className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl"
          >
            Real Google Search Console Data In. 1-Click WordPress Blocks Out.
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            Included starting on the Free plan: sync real GSC queries, clicks, and CTR into Studio,
            then publish finished articles straight to WordPress with Media Library uploads and
            automatic SEO plugin meta sync.
          </p>
        </div>

        <Link
          href="/studio/overview"
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#3B5BDB]"
        >
          <span>Connect Your Site</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        {/* LEFT: Authentic Google Search Console Performance Simulation */}
        <div className="lg:col-span-6 flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-[#4285F4] dark:bg-blue-950">
                <BarChart3 className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  Google Search Console · Performance
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  OAuth Connected · Last 28 Days
                </p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              Live Sync
            </span>
          </div>

          {/* 4 Authentic GSC KPI Toggle Cards (100% Purple-Free) */}
          <div className="grid grid-cols-2 border-b border-slate-200 dark:border-slate-800 sm:grid-cols-4">
            {(Object.keys(GSC_METRICS) as GscMetricKey[]).map((key) => {
              const item = GSC_METRICS[key];
              const isOn = activeMetrics.includes(key);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleMetric(key)}
                  style={isOn ? { backgroundColor: item.color } : undefined}
                  className={`flex flex-col items-start border-r border-slate-200 p-3 text-left transition-all last:border-r-0 dark:border-slate-800 ${
                    isOn
                      ? "text-white"
                      : "bg-white text-slate-700 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70"
                  }`}
                >
                  <span className={`text-[10px] font-semibold ${isOn ? "text-white/90" : "text-slate-500 dark:text-slate-400"}`}>
                    {item.label}
                  </span>
                  <span className="mt-1 font-mono text-lg font-extrabold leading-none">
                    {item.value}
                  </span>
                  <span className={`mt-1 text-[10px] font-bold ${isOn ? "text-white/90" : "text-emerald-600 dark:text-emerald-400"}`}>
                    {item.delta}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Animated SVG Multi-Line Performance Chart */}
          <div className="border-b border-slate-200 bg-slate-50/50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/40">
            <svg
              key={activeMetrics.join("-")}
              viewBox="0 0 430 144"
              className="h-auto w-full"
              role="img"
              aria-label="Google Search Console performance trend chart"
            >
              {[24, 56, 88, 120].map((y) => (
                <line
                  key={y}
                  x1="12"
                  y1={y}
                  x2="418"
                  y2={y}
                  stroke="#94a3b8"
                  strokeOpacity="0.22"
                  strokeDasharray="3 4"
                />
              ))}
              {activeMetrics.map((key) => (
                <path
                  key={key}
                  d={GSC_METRICS[key].path}
                  fill="none"
                  stroke={GSC_METRICS[key].color}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  className={s.chartLine}
                />
              ))}
              <text x="16" y="138" fill="#64748b" fontSize="9.5" fontWeight="600">
                Nov 22
              </text>
              <text x="196" y="138" fill="#64748b" fontSize="9.5" fontWeight="600">
                Dec 06
              </text>
              <text x="382" y="138" fill="#64748b" fontSize="9.5" fontWeight="600">
                Dec 21
              </text>
            </svg>
          </div>

          {/* Bottom Queries Table */}
          <div className="overflow-x-auto px-4 py-3">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="pb-2">Top Queries</th>
                  <th className="pb-2 text-right">Clicks</th>
                  <th className="pb-2 text-right">Impr.</th>
                  <th className="pb-2 text-right">CTR</th>
                  <th className="pb-2 text-right">Pos.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {GSC_QUERIES.map((row) => (
                  <tr key={row.query} className="text-slate-700 dark:text-slate-300">
                    <td className="py-2 pr-2 font-medium text-slate-900 dark:text-slate-100">
                      {row.query}
                    </td>
                    <td className="py-2 text-right font-mono font-semibold text-[#4285F4]">
                      {row.clicks}
                    </td>
                    <td className="py-2 text-right font-mono">{row.impressions}</td>
                    <td className="py-2 text-right font-mono text-emerald-600 dark:text-emerald-400">
                      {row.ctr}
                    </td>
                    <td className="py-2 text-right font-mono">{row.pos}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* CENTER: 60fps Animated Two-Way Conduit */}
        <div className="lg:col-span-1 hidden lg:flex flex-col items-center justify-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#5271FF] text-white shadow-md">
            <RefreshCw className="h-5 w-5" aria-hidden="true" />
          </div>
          <svg viewBox="0 0 64 24" className="h-6 w-full" aria-hidden="true">
            <line x1="2" y1="8" x2="62" y2="8" stroke="#5271FF" strokeWidth="2.2" className={s.conduitFlow} />
            <line x1="2" y1="16" x2="62" y2="16" stroke="#10b981" strokeWidth="2.2" className={s.conduitFlowReverse} />
          </svg>
          <span className="text-center text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Studio Sync
          </span>
        </div>

        {/* RIGHT: WordPress Gutenberg Block Publisher */}
        <div className="lg:col-span-5 flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    WordPress Gutenberg Publisher
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    REST API · Native Blocks &amp; Media
                  </p>
                </div>
              </div>

              {/* Draft vs Live Toggle */}
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800">
                {(["Draft", "Live"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setWpStatus(mode)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors ${
                      wpStatus === mode
                        ? mode === "Live"
                          ? "bg-emerald-600 text-white"
                          : "bg-[#5271FF] text-white"
                        : "text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* Gutenberg Block Outline */}
            <div className="space-y-2.5 p-5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Gutenberg Block Payload
              </p>
              {[
                { block: "core/heading (H1)", detail: "B2B SaaS Trial Activation Playbook (2026)" },
                { block: "core/image · Media Library", detail: "Auto-uploaded Hero Cover + Alt Text" },
                { block: "core/html · Vector Embed", detail: "4-Stage Activation Roadmap SVG" },
                { block: "core/details · FAQ Schema", detail: "5 Direct-Answer FAQ Blocks" },
              ].map((item, idx) => (
                <div
                  key={item.block}
                  style={{ animationDelay: `${idx * 55}ms` }}
                  className={`${s.rowReveal} flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/60`}
                >
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] font-bold text-[#5271FF]">{item.block}</p>
                    <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {item.detail}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                    Ready
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* SEO Plugin Meta Box Sync */}
          <div className="border-t border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Auto Meta Sync
              </span>
              <div className="flex gap-1">
                {(["Yoast", "Rank Math", "AIOSEO"] as WpSeoPlugin[]).map((plugin) => (
                  <button
                    key={plugin}
                    type="button"
                    onClick={() => setWpPlugin(plugin)}
                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold transition-colors ${
                      wpPlugin === plugin
                        ? "bg-[#5271FF] text-white"
                        : "bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300"
                    }`}
                  >
                    {plugin}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <span>{wpPlugin} Focus Keyword</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400">
                  Status: {wpStatus}
                </span>
              </div>
              <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                b2b saas trial activation benchmarks
              </p>
              <p className="mt-1 line-clamp-1 text-[11px] text-slate-500 dark:text-slate-400">
                Slug: /guides/b2b-saas-trial-activation-benchmarks · Meta synced (152 chars)
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   4. 3-PILLAR SEO WORKBENCHES (ANIMATED SVG GAUGE + LIVE AUDIT CHECK FEED)
   ═══════════════════════════════════════════════════════════════════════════ */

export function SeoWorkbenchesFeatureSection() {
  const [activeId, setActiveId] = useState<"on-page" | "technical" | "off-page">("on-page");
  const active = SEO_WORKBENCHES.find((w) => w.id === activeId) ?? SEO_WORKBENCHES[0];

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (active.overallScore / 100) * circumference;

  return (
    <section
      id="seo-workbenches"
      className={`${s.sectionAnchor} py-12 md:py-16`}
      aria-labelledby="seo-workbenches-heading"
    >
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className={s.eyebrowPill}>
            <Activity className="h-3.5 w-3.5" aria-hidden="true" />
            <span>3-Pillar SEO Workbenches</span>
          </div>
          <h2
            id="seo-workbenches-heading"
            className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl"
          >
            On-Page, Technical &amp; Off-Page Audits Locked to Your Domain
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            Switch between 36+ live On-Page &amp; AI citation checks, Mobile/Desktop Core Web
            Vitals and AI bot rules, and Off-Page authority benchmarks with auto-saved URL history.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {SEO_WORKBENCHES.map((wb) => {
            const isActive = wb.id === active.id;
            return (
              <button
                key={wb.id}
                type="button"
                onClick={() => setActiveId(wb.id)}
                className={`rounded-xl border px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? "border-[#5271FF] bg-[#5271FF] text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-[#5271FF] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                {wb.id === "on-page"
                  ? "On-Page SEO"
                  : wb.id === "technical"
                  ? "Technical SEO"
                  : "Off-Page SEO"}
              </button>
            );
          })}
        </div>
      </div>

      <div
        key={active.id}
        className={`${s.panelReveal} grid grid-cols-1 gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8 lg:grid-cols-12`}
      >
        {/* Left Info & Sub-Views */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#5271FF]">
              {active.eyebrow}
            </span>
            <h3 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-slate-50 sm:text-2xl">
              {active.title}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {active.description}
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {active.subViews.map((view) => (
                <span
                  key={view}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                >
                  {view}
                </span>
              ))}
            </div>

            <ul className="mt-5 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
              {active.capabilities.map((cap) => (
                <li key={cap} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#5271FF]" />
                  <span>{cap}</span>
                </li>
              ))}
            </ul>
          </div>

          <Link
            href={active.href}
            className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3B5BDB]"
          >
            <span>{active.ctaLabel}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Right Live Diagnostic Panel with Circular SVG Score Gauge */}
        <div className="lg:col-span-7 flex flex-col gap-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
            <span className="truncate font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
              {active.sampleUrl}
            </span>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              Snapshot Saved
            </span>
          </div>

          {/* Animated SVG Score Gauge + Diagnostic Metric Bars */}
          <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-12">
            <div className="sm:col-span-4 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <svg viewBox="0 0 112 112" className="h-28 w-28" role="img" aria-label={`Overall score ${active.overallScore} out of 100`}>
                <circle
                  cx="56"
                  cy="56"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="9"
                  className="text-slate-100 dark:text-slate-800"
                />
                <circle
                  cx="56"
                  cy="56"
                  r={radius}
                  fill="none"
                  stroke="#5271FF"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  transform="rotate(-90 56 56)"
                  style={{ transition: "stroke-dashoffset 0.75s cubic-bezier(0.22, 1, 0.36, 1)" }}
                />
                <text
                  x="56"
                  y="54"
                  textAnchor="middle"
                  className="fill-slate-900 font-mono text-2xl font-extrabold dark:fill-slate-100"
                >
                  {active.overallScore}
                </text>
                <text
                  x="56"
                  y="72"
                  textAnchor="middle"
                  className="fill-slate-500 text-[10px] font-bold uppercase dark:fill-slate-400"
                >
                  / 100 Score
                </text>
              </svg>
            </div>

            <div className="sm:col-span-8 space-y-3.5">
              {active.metrics.map((metric) => (
                <div key={metric.label}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {metric.label}
                    </span>
                    <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                      {metric.value}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-[#5271FF] transition-all duration-700 ease-out"
                      style={{ width: `${metric.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cascading Live Audit Check Feed */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Live Audit Check Feed
            </p>
            {active.auditChecks.map((check, idx) => (
              <div
                key={check.label}
                style={{ animationDelay: `${idx * 65}ms` }}
                className={`${s.rowReveal} flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      check.status === "pass" ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                  />
                  <span className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {check.label}
                  </span>
                </div>
                <span
                  className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-bold ${
                    check.status === "pass"
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                      : "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                  }`}
                >
                  {check.note}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   5. EDITORIAL PLANNER, PROMPT VAULT, DOIT AI COPILOT & 100+ FREE TOOLS
   ═══════════════════════════════════════════════════════════════════════════ */

const OPS_ICONS: Record<(typeof WORKSPACE_OPS_CARDS)[number]["id"], LucideIcon> = {
  planner: CalendarDays,
  vault: Library,
  copilot: Bot,
  "standalone-tools": Wrench,
};

export function WorkspaceOpsFeatureSection() {
  return (
    <section
      id="workspace-ops"
      className={`${s.sectionAnchor} py-12 md:py-16`}
      aria-labelledby="workspace-ops-heading"
    >
      <div className="mb-8 max-w-2xl">
        <div className={s.eyebrowPill}>
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Workspace Operations &amp; Ecosystem</span>
        </div>
        <h2
          id="workspace-ops-heading"
          className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl"
        >
          Plan Your Calendar, Reuse 950+ Prompts, and Ask DoIt AI
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
          Keep publishing cadence, reusable SEO prompt systems, site-aware strategy, and 100+ free
          browser utilities right beside your drafts.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {WORKSPACE_OPS_CARDS.map((card) => {
          const Icon = OPS_ICONS[card.id];
          return (
            <div
              key={card.id}
              className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-800"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#5271FF] dark:bg-blue-950 dark:text-blue-400">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {card.eyebrow}
                    </span>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {card.badgeText}
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-extrabold text-slate-900 dark:text-slate-100">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {card.description}
                </p>

                <ul className="mt-4 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                  {card.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#5271FF]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-2">
                <Link
                  href={card.href}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#5271FF] transition-colors hover:text-[#3B5BDB]"
                >
                  <span>{card.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   6. CLOSING STUDIO CTA
   ═══════════════════════════════════════════════════════════════════════════ */

export function StudioFeaturesClosingCta() {
  return (
    <section className="pt-8 pb-4" aria-labelledby="closing-cta-heading">
      <div className={s.focalFrame}>
        <div className="rounded-[22px] bg-white px-6 py-10 text-center dark:bg-slate-900 sm:px-10 sm:py-12">
          <h2
            id="closing-cta-heading"
            className="mx-auto max-w-2xl text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl"
          >
            Run Your Entire Organic Search &amp; Social Pipeline in One Connected Studio
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            Connect your domain, Google Search Console, and WordPress in minutes—or start drafting
            right away on the Free plan.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/studio/overview"
              className="inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#3B5BDB]"
            >
              <span>Start Free in Studio</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-800 transition-colors hover:border-blue-300 hover:text-[#5271FF] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <span>Compare Plans</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
