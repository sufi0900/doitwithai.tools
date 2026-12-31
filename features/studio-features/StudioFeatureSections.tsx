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
  Database,
  FileText,
  Filter,
  Globe,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Library,
  Link2,
  Mic,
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
import { SocialBrandIcon } from "@/features/studio/SocialBrandIcon";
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
      className={`${s.sectionAnchor} py-14 md:py-20`}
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
            className={`${s.sectionHeading} mt-3`}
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
          className="group inline-flex w-fit items-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#3B5BDB]"
        >
          <span>Open Keyword Research</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </div>

      <div className={`${s.surfaceCard} overflow-hidden rounded-3xl`}>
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
                <line x1="2" y1="8" x2="62" y2="8" stroke="#94a3b8" strokeWidth="1.5" strokeOpacity="0.35" />
                <line x1="2" y1="8" x2="62" y2="8" stroke="#5271FF" strokeWidth="2.2" strokeLinecap="round" className={s.conduitFlow} />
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
                <line x1="2" y1="8" x2="62" y2="8" stroke="#94a3b8" strokeWidth="1.5" strokeOpacity="0.35" />
                <line x1="2" y1="8" x2="62" y2="8" stroke="#10b981" strokeWidth="2.2" strokeLinecap="round" className={s.conduitFlow} />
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
                    <td className="px-4 py-3.5 text-right font-mono text-xs font-bold text-slate-800 tabular-nums dark:text-slate-200">
                      {row.volume}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="w-6 font-mono text-xs font-bold text-slate-700 tabular-nums dark:text-slate-300">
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
   2. INSIDE AI SEO CONTENT WRITER
      Spacious Left-Control / Right-Live-Article Workspace + AI Photo Studio
   ═══════════════════════════════════════════════════════════════════════════ */

type WriterTabId = "inline-editor" | "readability" | "infographic";
type InlineActionId = "sharpen" | "data" | "simplify" | "expand";
type ReadingLevelId = "executive" | "technical" | "conversational";
type VisualAssetId = "ai-photo-laptop" | "ai-photo-desk" | "svg-roadmap" | "svg-benchmark" | "svg-kpi" | "svg-funnel";

const INLINE_ORIGINAL =
  "Many B2B SaaS companies send a generic welcome email right after signup, which often fails to get trial users to activate their first workflow during the initial evaluation period.";

const INLINE_REWRITES: Record<
  InlineActionId,
  { label: string; sub: string; badge: string; scoreBoost: number; text: string }
> = {
  sharpen: {
    label: "Sharpen Hook",
    sub: "Tighten opening & contrast",
    badge: "+22% Hook Clarity",
    scoreBoost: 4,
    text: "Generic welcome emails stall trial momentum. High-converting B2B teams trigger a single-goal Day-3 workflow prompt tied directly to the user's first activation milestone.",
  },
  data: {
    label: "Add Data & Proof",
    sub: "Inject cohort benchmark",
    badge: "Cited Benchmark",
    scoreBoost: 5,
    text: "Across 140+ B2B SaaS onboarding cohorts, behavioral Day-3 activation emails lift first-workflow completion by 31% compared to static 7-step product tours.",
  },
  simplify: {
    label: "Simplify & Cut Fluff",
    sub: "Shorten to Grade 7 active",
    badge: "Grade 7 · Active",
    scoreBoost: 3,
    text: "Skip generic welcome blasts. Send one clear Day-3 email that guides new trial users to finish their first workflow in under five minutes.",
  },
  expand: {
    label: "Expand Depth",
    sub: "Add tactical execution step",
    badge: "+28 Words · Tactical",
    scoreBoost: 5,
    text: "Generic welcome blasts rarely move activation. Instead, trigger a Day-3 email whenever workspace setup stalls past 48 hours, deep-linking straight to one pre-configured starter template.",
  },
};

const AI_PHOTO_ASSETS: Record<
  "ai-photo-laptop" | "ai-photo-desk",
  { title: string; prompt: string; src: string; alt: string; dimensions: string }
> = {
  "ai-photo-laptop": {
    title: "AI Editorial Cover · Laptop Workspace",
    prompt:
      "Minimalist B2B SaaS founder laptop on a clean oak desk displaying organic growth charts, soft morning window light, editorial photography",
    src: "https://assets.doitwithai.tools/images/writer-landing/studio-featured-cover.jpeg",
    alt: "Open laptop on a clean workspace desk displaying B2B organic SEO growth metrics in natural morning light",
    dimensions: "1152 × 640 · Auto Alt-Text 98/100",
  },
  "ai-photo-desk": {
    title: "AI Editorial Photo · Content Studio Desk",
    prompt:
      "Editorial flat-lay of a modern SaaS strategy workspace with notebook, analytics screen, and crisp natural lighting",
    src: "https://assets.doitwithai.tools/images/writer-landing/ai-photo-studio-result.jpeg",
    alt: "Modern editorial content strategy desk setup photographed in crisp studio daylight",
    dimensions: "1152 × 640 · Auto Alt-Text 96/100",
  },
};

export function WriterDeepDiveFeatureSection() {
  const [activeTab, setActiveTab] = useState<WriterTabId>("inline-editor");

  // Tab 1: Inline AI Editor (Left controls -> Right live full article)
  const [inlineAction, setInlineAction] = useState<InlineActionId>("sharpen");
  const [typedCount, setTypedCount] = useState<number>(0);
  const [acceptedText, setAcceptedText] = useState<string | null>(null);

  // Tab 2: Readability Control (Left controls -> Right live full article)
  const [readingLevel, setReadingLevel] = useState<ReadingLevelId>("executive");
  const [tightenSentences, setTightenSentences] = useState<boolean>(true);
  const [activeVoiceOn, setActiveVoiceOn] = useState<boolean>(true);
  const [showDiagnostics, setShowDiagnostics] = useState<boolean>(true);

  // Tab 3: Infographic Studio + AI Photo Generator
  const [selectedVisual, setSelectedVisual] = useState<VisualAssetId>("ai-photo-laptop");
  const [isGeneratingPhoto, setIsGeneratingPhoto] = useState<boolean>(false);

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
    }, 22);
    return () => window.clearInterval(timer);
  }, [activeTab, inlineAction, acceptedText, activeRewrite.text.length]);

  const handleSelectVisual = (id: VisualAssetId) => {
    setSelectedVisual(id);
    if (id === "ai-photo-laptop" || id === "ai-photo-desk") {
      setIsGeneratingPhoto(true);
      window.setTimeout(() => setIsGeneratingPhoto(false), 850);
    } else {
      setIsGeneratingPhoto(false);
    }
  };

  // Computed Readability Telemetry
  const baseClarity = readingLevel === "conversational" ? 72 : readingLevel === "executive" ? 68 : 62;
  const clarityScore = Math.min(
    98,
    baseClarity + (tightenSentences ? 16 : 0) + (activeVoiceOn ? 10 : 0)
  );
  const activeVoicePct = activeVoiceOn ? 94 : 69;
  const avgSentenceWords = tightenSentences
    ? readingLevel === "conversational"
      ? 11
      : readingLevel === "executive"
      ? 13
      : 16
    : 25;

  const isPhotoSelected =
    selectedVisual === "ai-photo-laptop" || selectedVisual === "ai-photo-desk";

  return (
    <section
      id="content-writer"
      className={`${s.sectionAnchor} py-14 md:py-20`}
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
            className={`${s.sectionHeading} mt-3`}
          >
            Edit Inline, Control Readability, and Generate Visuals Inside One Canvas
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            Drive surgical paragraph rewrites, tune reading level and pacing, generate editorial
            AI photography from article prompts, and insert crisp vector infographics without
            leaving your draft.
          </p>
        </div>

        <Link
          href="/studio/writer"
          className="group inline-flex w-fit items-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#3B5BDB]"
        >
          <span>Open Content Writer</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </div>

      {/* Mode Switcher */}
      <div className="mb-5 flex flex-wrap gap-2">
        {(
          [
            { id: "inline-editor", label: "Inline AI Editor", icon: Wand2 },
            { id: "readability", label: "Readability Control", icon: Sliders },
            { id: "infographic", label: "Infographics & AI Photos", icon: LayoutTemplate },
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

      {/* Spacious Full-Width Workspace Stage (Left Controls · Right Live Article / Visual Canvas) */}
      <div className={`${s.surfaceCard} min-h-[560px] overflow-hidden rounded-3xl`}>
        {/* Studio Editor Top Chrome Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/90 px-4 py-2.5 dark:border-slate-800 dark:bg-[#0B1222] sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
            </div>
            <span className="font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-300">
              saas-trial-activation-playbook.md
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono font-bold text-emerald-700 tabular-nums dark:text-emerald-300">
              SEO Score 96/100
            </span>
            <span className="hidden rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-mono text-slate-600 tabular-nums dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 sm:inline-flex">
              1,840 words
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#5271FF]/10 px-2.5 py-0.5 font-mono font-bold text-[#3B5BDB] dark:bg-[#5271FF]/20 dark:text-[#BFD4FF]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#5271FF]" aria-hidden="true" />
              Brand DNA Active
            </span>
          </div>
        </div>
        {activeTab === "inline-editor" && (
          <div key="inline-editor" className={`${s.panelReveal} grid min-h-[540px] grid-cols-1 lg:grid-cols-12`}>
            {/* LEFT: Dedicated AI Editor Control Panel */}
            <div className="lg:col-span-4 flex flex-col justify-between border-b border-slate-200 bg-slate-50/90 p-5 dark:border-slate-800 dark:bg-slate-950/70 lg:border-b-0 lg:border-r sm:p-6">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#5271FF]">
                    Inline AI Controls
                  </span>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-[#3B5BDB] dark:bg-blue-950 dark:text-blue-300">
                    Section 02 Active
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Pick an editorial action below. Watch the proposed rewrite stream inside the
                  article on the right, then accept or reset.
                </p>

                <div className="mt-4 space-y-2">
                  {(Object.keys(INLINE_REWRITES) as InlineActionId[]).map((key) => {
                    const item = INLINE_REWRITES[key];
                    const active = inlineAction === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          setAcceptedText(null);
                          setInlineAction(key);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-3 text-left transition-all ${
                          active
                            ? "border-[#5271FF] bg-white shadow-sm ring-1 ring-[#5271FF]/20 dark:bg-slate-900"
                            : "border-slate-200 bg-white/70 hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900/50"
                        }`}
                      >
                        <div>
                          <p
                            className={`text-xs font-bold ${
                              active ? "text-[#5271FF]" : "text-slate-900 dark:text-slate-100"
                            }`}
                          >
                            {item.label}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {item.sub}
                          </p>
                        </div>
                        <span
                          className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold ${
                            active
                              ? "bg-[#5271FF] text-white"
                              : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                          }`}
                        >
                          {item.badge}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Diff Apply / Reset Action Bar */}
              <div className="mt-6 space-y-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setAcceptedText(activeRewrite.text)}
                  className="w-full rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#3B5BDB]"
                >
                  {acceptedText ? "Applied to Live Article" : "Accept & Apply to Article"}
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAcceptedText(null);
                      setTypedCount(0);
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  >
                    Replay Stream
                  </button>
                  <button
                    type="button"
                    onClick={() => setAcceptedText(null)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  >
                    Reset Original
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT: Spacious Live Article Document Canvas */}
            <div className="lg:col-span-8 flex flex-col justify-between p-6 sm:p-8">
              <div>
                {/* Document Top Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    <span className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-300">
                      northstarops.io/guides/b2b-onboarding-emails
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      1,840 words
                    </span>
                    <span className="rounded-md bg-blue-50 px-2.5 py-1 font-mono text-[11px] font-bold text-[#3B5BDB] tabular-nums dark:bg-blue-950 dark:text-blue-300">
                      Score: {acceptedText ? 92 + activeRewrite.scoreBoost : 92} / 100
                    </span>
                  </div>
                </div>

                {/* Full Article Format */}
                <article className="mt-5 space-y-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#5271FF]">
                      H1 · Pillar Guide
                    </span>
                    <h3 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 sm:text-2xl">
                      B2B SaaS Trial Activation: Why Day-3 Emails Outperform Product Tours
                    </h3>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Most SaaS teams focus on acquisition traffic while losing over half of their
                    new trial signups within 72 hours. Fixing that gap starts with replacing
                    passive onboarding tours with behavior-triggered prompts.
                  </p>

                  {/* H2 + Live Editable Block */}
                  <div className="pt-1">
                    <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      1. Where Standard Welcome Sequences Break Down
                    </h4>

                    <div
                      className={`mt-2.5 rounded-2xl border p-4 transition-all duration-300 ${
                        acceptedText
                          ? "border-emerald-300 bg-emerald-50/50 dark:border-emerald-900 dark:bg-emerald-950/25"
                          : "border-blue-200 bg-blue-50/40 dark:border-blue-900/80 dark:bg-blue-950/25"
                      }`}
                    >
                      {acceptedText ? (
                        <div className={s.panelReveal}>
                          <div className="mb-2 flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                              Edit Applied · Brand DNA &amp; Internal Links Preserved
                            </span>
                            <span className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                              +{activeRewrite.scoreBoost} Score
                            </span>
                          </div>
                          <p className="text-sm font-medium leading-relaxed text-slate-900 dark:text-slate-100">
                            {acceptedText}
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              Selected Original Paragraph
                            </span>
                            <p className="mt-1 text-sm leading-relaxed text-slate-500 line-through decoration-slate-400/70 dark:text-slate-400">
                              {INLINE_ORIGINAL}
                            </p>
                          </div>
                          <div className="rounded-xl border border-blue-200 bg-white p-3.5 dark:border-blue-900 dark:bg-slate-900">
                            <div className="mb-1.5 flex items-center justify-between">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[#5271FF]">
                                Live Studio AI Proposal · {activeRewrite.label}
                              </span>
                              <span className="font-mono text-[10px] font-bold text-[#3B5BDB] dark:text-blue-300">
                                {activeRewrite.badge}
                              </span>
                            </div>
                            <p className="min-h-[48px] text-sm font-medium leading-relaxed text-slate-900 dark:text-slate-100">
                              {activeRewrite.text.slice(0, typedCount)}
                              {typedCount < activeRewrite.text.length && (
                                <span
                                  className={`${s.caretBlink} ml-0.5 inline-block h-4 w-0.5 align-middle bg-[#5271FF]`}
                                  aria-hidden="true"
                                />
                              )}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Continuation Paragraph */}
                  <div className="pt-1">
                    <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      2. Pairing Sitemap Internal Links With Next-Step CTAs
                    </h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      Every section automatically weaves verified links to your{" "}
                      <span className="font-semibold text-[#5271FF] underline decoration-blue-300 underline-offset-2">
                        SaaS Onboarding Checklist
                      </span>{" "}
                      and{" "}
                      <span className="font-semibold text-[#5271FF] underline decoration-blue-300 underline-offset-2">
                        Customer Health Score Guide
                      </span>{" "}
                      without leaving the editor.
                    </p>
                  </div>
                </article>
              </div>
            </div>
          </div>
        )}

        {activeTab === "readability" && (
          <div key="readability" className={`${s.panelReveal} grid min-h-[540px] grid-cols-1 lg:grid-cols-12`}>
            {/* LEFT: All Readability Control Buttons & Live Telemetry */}
            <div className="lg:col-span-4 flex flex-col justify-between border-b border-slate-200 bg-slate-50/90 p-5 dark:border-slate-800 dark:bg-slate-950/70 lg:border-b-0 lg:border-r sm:p-6">
              <div className="space-y-5">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#5271FF]">
                    Readability Controls
                  </span>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    Adjust target reading level and pacing switches—watch the live article on the
                    right rewrite itself immediately.
                  </p>
                </div>

                {/* Reading Level Selector */}
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Target Audience &amp; Grade
                  </p>
                  {(
                    [
                      { id: "executive", label: "Executive · Grade 8", sub: "Crisp B2B decision-makers" },
                      { id: "technical", label: "Technical · Grade 11", sub: "Engineering & RevOps depth" },
                      { id: "conversational", label: "Conversational · Grade 6", sub: "Fast-scan newsletter cadence" },
                    ] as Array<{ id: ReadingLevelId; label: string; sub: string }>
                  ).map((lvl) => (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => setReadingLevel(lvl.id)}
                      className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                        readingLevel === lvl.id
                          ? "border-[#5271FF] bg-white shadow-sm ring-1 ring-[#5271FF]/20 dark:bg-slate-900"
                          : "border-slate-200 bg-white/70 hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900/50"
                      }`}
                    >
                      <div>
                        <p className={`text-xs font-bold ${readingLevel === lvl.id ? "text-[#5271FF]" : "text-slate-900 dark:text-slate-100"}`}>
                          {lvl.label}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{lvl.sub}</p>
                      </div>
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          readingLevel === lvl.id ? "bg-[#5271FF]" : "bg-slate-300 dark:bg-slate-700"
                        }`}
                      />
                    </button>
                  ))}
                </div>

                {/* Pacing Control Toggles */}
                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Pacing &amp; Clarity Switches
                  </p>
                  {[
                    {
                      label: "Shorten Dense Sentences",
                      on: tightenSentences,
                      toggle: () => setTightenSentences((v) => !v),
                    },
                    {
                      label: "Enforce Active Voice",
                      on: activeVoiceOn,
                      toggle: () => setActiveVoiceOn((v) => !v),
                    },
                    {
                      label: "Show Diagnostic Flags",
                      on: showDiagnostics,
                      toggle: () => setShowDiagnostics((v) => !v),
                    },
                  ].map((ctrl) => (
                    <button
                      key={ctrl.label}
                      type="button"
                      onClick={ctrl.toggle}
                      className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <span>{ctrl.label}</span>
                      <span
                        className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
                          ctrl.on ? "bg-[#5271FF]" : "bg-slate-300 dark:bg-slate-700"
                        }`}
                      >
                        <span
                          className={`h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                            ctrl.on ? "translate-x-4" : "translate-x-0"
                          }`}
                        />
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Compact Telemetry Summary */}
              <div className="mt-5 grid grid-cols-3 gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
                <div className="rounded-xl bg-white p-2.5 text-center dark:bg-slate-900">
                  <p className="text-[10px] font-bold text-slate-500">Clarity</p>
                  <p className="font-mono text-base font-extrabold text-[#5271FF] tabular-nums">{clarityScore}</p>
                </div>
                <div className="rounded-xl bg-white p-2.5 text-center dark:bg-slate-900">
                  <p className="text-[10px] font-bold text-slate-500">Active</p>
                  <p className="font-mono text-base font-extrabold text-emerald-600 tabular-nums dark:text-emerald-400">
                    {activeVoicePct}%
                  </p>
                </div>
                <div className="rounded-xl bg-white p-2.5 text-center dark:bg-slate-900">
                  <p className="text-[10px] font-bold text-slate-500">Avg Len</p>
                  <p className="font-mono text-base font-extrabold text-slate-900 tabular-nums dark:text-slate-100">
                    {avgSentenceWords}w
                  </p>
                </div>
              </div>
            </div>

            {/* RIGHT: Live Updating Article Document */}
            <div className="lg:col-span-8 flex flex-col justify-between p-6 sm:p-8">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Live Article Preview ·{" "}
                    {readingLevel === "executive"
                      ? "Executive Grade 8"
                      : readingLevel === "technical"
                      ? "Technical Grade 11"
                      : "Conversational Grade 6"}
                  </span>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold text-slate-500">Clarity</span>
                      <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-[#5271FF] transition-all duration-700 ease-out"
                          style={{ width: `${clarityScore}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs font-extrabold text-[#5271FF] tabular-nums">
                        {clarityScore}/100
                      </span>
                    </div>
                  </div>
                </div>

                <article
                  key={`${readingLevel}-${tightenSentences}-${activeVoiceOn}`}
                  className={`${s.panelReveal} mt-5 space-y-5`}
                >
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-slate-50 sm:text-2xl">
                    How to Design a Day-3 Activation Nudge That Converts
                  </h3>

                  <div className="space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {tightenSentences && activeVoiceOn ? (
                      <>
                        <p>
                          {readingLevel === "executive"
                            ? "Send your first behavioral nudge on Day 3. Link directly to one high-leverage workflow template so trial users hit their first win in under five minutes."
                            : readingLevel === "technical"
                            ? "Trigger a Day-3 webhook email whenever workspace provisioning stalls past 48 hours. Deep-link the user into a pre-seeded workflow template to compress time-to-first-value."
                            : "Send one short email on Day 3. Give new signups a single button that opens a ready-made template—no long setup checklist needed."}
                        </p>
                        <p>
                          {readingLevel === "executive"
                            ? "Teams that replace multi-step product tours with a single action prompt lift Day-7 retention by 31% and cut onboarding support tickets in half."
                            : readingLevel === "technical"
                            ? "Instrumenting event-driven activation milestones (workspace_created → first_export) lets RevOps isolate drop-off cohorts and automate targeted lifecycle interventions."
                            : "Short, direct nudges work because busy teams want one clear next step, not a 10-minute walkthrough."}
                        </p>
                      </>
                    ) : (
                      <>
                        <p>
                          <span
                            className={
                              showDiagnostics && !activeVoiceOn
                                ? "rounded bg-amber-100 px-1 dark:bg-amber-900/50"
                                : ""
                            }
                          >
                            A behavioral activation email should be sent by your growth team on
                            Day 3
                          </span>{" "}
                          so that{" "}
                          <span
                            className={
                              showDiagnostics && !tightenSentences
                                ? "rounded bg-rose-100 px-1 dark:bg-rose-900/50"
                                : ""
                            }
                          >
                            complicated multi-step onboarding bottlenecks that frequently cause
                            early trial abandonment across mid-market and enterprise SaaS accounts
                            can effectively be reduced before the evaluation window closes
                          </span>
                          .
                        </p>
                        <p>
                          Toggle{" "}
                          <strong className="text-[#5271FF]">Shorten Dense Sentences</strong> and{" "}
                          <strong className="text-[#5271FF]">Enforce Active Voice</strong> on the
                          left to watch Studio tighten this section automatically.
                        </p>
                      </>
                    )}
                  </div>

                  {/* Direct-Answer Summary Callout */}
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#5271FF]">
                      AI Overview Direct-Answer Block
                    </p>
                    <p className="mt-1.5 text-sm font-medium leading-relaxed text-slate-800 dark:text-slate-200">
                      The highest-converting B2B onboarding sequence sends one behavior-triggered
                      Day-3 email linking straight to a pre-built workflow template, lifting
                      first-workflow completion by 31%.
                    </p>
                  </div>
                </article>
              </div>
            </div>
          </div>
        )}

        {activeTab === "infographic" && (
          <div key="infographic" className={`${s.panelReveal} grid min-h-[540px] grid-cols-1 lg:grid-cols-12`}>
            {/* LEFT: AI Photo Prompts + Editable Vector Infographic Controls */}
            <div className="lg:col-span-4 flex flex-col justify-between border-b border-slate-200 bg-slate-50/90 p-5 dark:border-slate-800 dark:bg-slate-950/70 lg:border-b-0 lg:border-r sm:p-6">
              <div className="space-y-5">
                {/* AI Photo Generator Prompts */}
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#5271FF]">
                      <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      AI Editorial Photos
                    </span>
                    <span className="font-mono text-[10px] font-bold text-slate-500">1152×640</span>
                  </div>
                  <div className="mt-2.5 space-y-2">
                    {(["ai-photo-laptop", "ai-photo-desk"] as const).map((id) => {
                      const asset = AI_PHOTO_ASSETS[id];
                      const active = selectedVisual === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => handleSelectVisual(id)}
                          className={`w-full rounded-xl border p-3 text-left transition-all ${
                            active
                              ? "border-[#5271FF] bg-white shadow-sm ring-1 ring-[#5271FF]/20 dark:bg-slate-900"
                              : "border-slate-200 bg-white/70 hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900/50"
                          }`}
                        >
                          <p className={`text-xs font-bold ${active ? "text-[#5271FF]" : "text-slate-900 dark:text-slate-100"}`}>
                            {asset.title}
                          </p>
                          <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                            Prompt: &ldquo;{asset.prompt}&rdquo;
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Growing Editable Vector Infographic Library */}
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#5271FF]">
                      <LayoutTemplate className="h-3.5 w-3.5" aria-hidden="true" />
                      Editable Vector Infographics
                    </span>
                    <span className="font-mono text-[10px] font-bold text-slate-500">SVG + PNG</span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-1 gap-2">
                    {(
                      [
                        { id: "svg-roadmap", label: "4-Stage Activation Roadmap", tag: "Process Flow" },
                        { id: "svg-benchmark", label: "Cohort Benchmark Bar Chart", tag: "Data Visual" },
                        { id: "svg-kpi", label: "Executive KPI Scorecard", tag: "Metric Grid" },
                        { id: "svg-funnel", label: "Before vs. After Funnel Split", tag: "Comparison" },
                      ] as Array<{ id: VisualAssetId; label: string; tag: string }>
                    ).map((item) => {
                      const active = selectedVisual === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectVisual(item.id)}
                          className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                            active
                              ? "border-[#5271FF] bg-white shadow-sm ring-1 ring-[#5271FF]/20 dark:bg-slate-900"
                              : "border-slate-200 bg-white/70 hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900/50"
                          }`}
                        >
                          <span className={`text-xs font-bold ${active ? "text-[#5271FF]" : "text-slate-800 dark:text-slate-200"}`}>
                            {item.label}
                          </span>
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {item.tag}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-5 border-t border-slate-200 pt-4 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                Every photo and vector graphic exports with auto-scored WCAG alt text and embeds
                straight into WordPress Media Library.
              </div>
            </div>

            {/* RIGHT: Spacious High-Craft Visual Canvas */}
            <div className="lg:col-span-8 flex flex-col justify-between p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3.5 dark:border-slate-800">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  {isPhotoSelected
                    ? "Article AI Photo Studio · Live Generation"
                    : "Infographic Studio · Live Vector Preview"}
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="rounded-md bg-blue-50 px-2.5 py-1 font-mono text-[10px] font-bold text-[#3B5BDB] dark:bg-blue-950 dark:text-blue-300">
                    {isPhotoSelected ? "1152 × 640 JPEG/WebP" : "Editable SVG · 2× PNG"}
                  </span>
                  {isPhotoSelected && (
                    <button
                      type="button"
                      onClick={() => handleSelectVisual(selectedVisual)}
                      className="inline-flex items-center gap-1 rounded-md bg-[#5271FF] px-2.5 py-1 text-[10px] font-bold text-white hover:bg-[#3B5BDB]"
                    >
                      <RefreshCw className="h-3 w-3" aria-hidden="true" />
                      Regenerate
                    </button>
                  )}
                </div>
              </div>

              {/* Visual Render Stage */}
              <div className="mt-5 flex flex-1 flex-col justify-center">
                {isPhotoSelected ? (
                  <div className="space-y-3.5">
                    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 aspect-[16/9] dark:border-slate-800">
                      {isGeneratingPhoto ? (
                        <div className={`${s.shimmerBar} flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-900 via-[#132044] to-slate-950 p-6 text-center text-white`}>
                          <div className="h-10 w-10 animate-spin rounded-full border-2 border-blue-400 border-t-transparent" />
                          <p className="text-sm font-bold">
                            Generating 1152×640 Editorial Photo from Article Prompt...
                          </p>
                          <p className="max-w-md text-xs text-slate-400">
                            &ldquo;{AI_PHOTO_ASSETS[selectedVisual].prompt}&rdquo;
                          </p>
                        </div>
                      ) : (
                        <div key={selectedVisual} className={`${s.panelReveal} relative h-full w-full`}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={AI_PHOTO_ASSETS[selectedVisual].src}
                            alt={AI_PHOTO_ASSETS[selectedVisual].alt}
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-950/80 px-3.5 py-2 text-white backdrop-blur-sm">
                            <span className="text-xs font-semibold">
                              {AI_PHOTO_ASSETS[selectedVisual].title}
                            </span>
                            <span className="font-mono text-[10px] font-bold text-emerald-400">
                              {AI_PHOTO_ASSETS[selectedVisual].dimensions}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-950/60">
                      <span className="font-bold text-[#5271FF]">Auto-Generated WCAG Alt Text: </span>
                      <span className="text-slate-700 dark:text-slate-300">
                        {AI_PHOTO_ASSETS[selectedVisual].alt}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div
                    key={selectedVisual}
                    className={`${s.panelReveal} overflow-hidden rounded-2xl border border-slate-200 bg-[#0B1222] p-3 shadow-lg dark:border-slate-700`}
                  >
                    {selectedVisual === "svg-roadmap" && (
                      <svg viewBox="0 0 720 380" className="h-auto w-full" role="img" aria-label="4-Stage Activation Roadmap Infographic">
                        <defs>
                          <linearGradient id="rmBg" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#0f172a" />
                            <stop offset="60%" stopColor="#111c38" />
                            <stop offset="100%" stopColor="#0b1020" />
                          </linearGradient>
                          <linearGradient id="rmAccent" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#5271FF" />
                            <stop offset="100%" stopColor="#38bdf8" />
                          </linearGradient>
                        </defs>
                        <rect width="720" height="380" rx="16" fill="url(#rmBg)" />
                        <circle cx="640" cy="40" r="110" fill="#5271FF" fillOpacity="0.14" />
                        <rect x="32" y="28" width="210" height="24" rx="12" fill="#5271FF" fillOpacity="0.2" />
                        <text x="46" y="44" fill="#93b4ff" fontSize="10.5" fontWeight="800" letterSpacing="1.2">
                          NORTHSTAR OPS · PLAYBOOK 2026
                        </text>
                        <text x="32" y="84" fill="#ffffff" fontSize="24" fontWeight="800">
                          4-Stage B2B Trial-to-Paid Activation Flow
                        </text>
                        <text x="32" y="106" fill="#94a3b8" fontSize="12.5">
                          Benchmark lift across 140+ product-led SaaS workspaces using behavioral nudges
                        </text>

                        <path d="M 96 226 L 624 226" stroke="url(#rmAccent)" strokeWidth="4" strokeLinecap="round" className={s.chartLine} />

                        {[
                          { x: 32, step: "01", day: "DAY 0", title: "1-Goal Setup", desc: "Skip 7-step tours", stat: "84% Start", c: "#5271FF" },
                          { x: 198, step: "02", day: "DAY 2", title: "Starter Kit", desc: "Pre-filled template", stat: "67% Active", c: "#38bdf8" },
                          { x: 364, step: "03", day: "DAY 3", title: "Smart Nudge", desc: "Behavioral trigger", stat: "+31% Lift", c: "#10b981" },
                          { x: 530, step: "04", day: "DAY 7", title: "Team Invite", desc: "Shared workspace", stat: "3.4× Conv.", c: "#f59e0b" },
                        ].map((n) => (
                          <g key={n.step}>
                            <rect x={n.x} y="140" width="154" height="186" rx="16" fill="#16213a" stroke="#28375a" strokeWidth="1.2" />
                            <rect x={n.x} y="140" width="154" height="5" rx="2.5" fill={n.c} />
                            <circle cx={n.x + 28} cy="172" r="14" fill={n.c} />
                            <text x={n.x + 28} y="176" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800">
                              {n.step}
                            </text>
                            <text x={n.x + 50} y="176" fill="#94a3b8" fontSize="11" fontWeight="700" letterSpacing="1">
                              {n.day}
                            </text>
                            <text x={n.x + 16} y="218" fill="#ffffff" fontSize="15" fontWeight="800">
                              {n.title}
                            </text>
                            <text x={n.x + 16} y="238" fill="#cbd5e1" fontSize="11.5">
                              {n.desc}
                            </text>
                            <rect x={n.x + 16} y="274" width="122" height="32" rx="8" fill="#0b1222" />
                            <text x={n.x + 77} y="294" textAnchor="middle" fill={n.c} fontSize="13" fontWeight="800">
                              {n.stat}
                            </text>
                          </g>
                        ))}
                        <text x="32" y="356" fill="#64748b" fontSize="10.5" fontWeight="600">
                          Generated with Do It With AI Infographic Studio · Editable Vector SVG
                        </text>
                        <text x="688" y="356" textAnchor="end" fill="#93b4ff" fontSize="10.5" fontWeight="700">
                          northstarops.io
                        </text>
                      </svg>
                    )}

                    {selectedVisual === "svg-benchmark" && (
                      <svg viewBox="0 0 720 380" className="h-auto w-full" role="img" aria-label="Cohort Benchmark Bar Chart Infographic">
                        <defs>
                          <linearGradient id="bmBg" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#0f172a" />
                            <stop offset="100%" stopColor="#101b36" />
                          </linearGradient>
                          <linearGradient id="barBlue" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#5271FF" />
                            <stop offset="100%" stopColor="#38bdf8" />
                          </linearGradient>
                        </defs>
                        <rect width="720" height="380" rx="16" fill="url(#bmBg)" />
                        <text x="32" y="42" fill="#93b4ff" fontSize="11" fontWeight="800" letterSpacing="1.3">
                          BENCHMARK STUDY · 140+ SAAS COHORTS
                        </text>
                        <text x="32" y="72" fill="#ffffff" fontSize="22" fontWeight="800">
                          First-Workflow Completion Rate by Onboarding Trigger
                        </text>
                        <rect x="536" y="34" width="152" height="34" rx="10" fill="#10b981" fillOpacity="0.18" stroke="#10b981" strokeOpacity="0.45" />
                        <text x="612" y="55" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="800">
                          +195% vs. Baseline
                        </text>

                        {[220, 330, 440, 550, 660].map((x, idx) => (
                          <g key={x}>
                            <line x1={x} y1="108" x2={x} y2="318" stroke="#334155" strokeDasharray="3 4" />
                            <text x={x} y="336" textAnchor="middle" fill="#64748b" fontSize="10.5" fontWeight="700">
                              {idx * 20}%
                            </text>
                          </g>
                        ))}

                        {[
                          { y: 120, label: "Behavioral Day-3 Email", w: 374, pct: "68%", fill: "url(#barBlue)" },
                          { y: 172, label: "In-App Guided Checklist", w: 297, pct: "54%", fill: "#38bdf8" },
                          { y: 224, label: "Interactive Product Tour", w: 225, pct: "41%", fill: "#10b981" },
                          { y: 276, label: "Generic Welcome Blast", w: 126, pct: "23%", fill: "#64748b" },
                        ].map((row) => (
                          <g key={row.label}>
                            <text x="32" y={row.y + 21} fill="#e2e8f0" fontSize="13" fontWeight="700">
                              {row.label}
                            </text>
                            <rect x="220" y={row.y} width="440" height="32" rx="8" fill="#1e293b" />
                            <rect x="220" y={row.y} width={row.w} height="32" rx="8" fill={row.fill} />
                            <text x={232 + row.w} y={row.y + 21} fill="#ffffff" fontSize="13" fontWeight="800">
                              {row.pct}
                            </text>
                          </g>
                        ))}
                        <text x="32" y="362" fill="#64748b" fontSize="10.5">
                          Source: Northstar Ops Onboarding Benchmark · Editable Vector Infographic
                        </text>
                      </svg>
                    )}

                    {selectedVisual === "svg-kpi" && (
                      <svg viewBox="0 0 720 380" className="h-auto w-full" role="img" aria-label="Executive KPI Scorecard Infographic">
                        <rect width="720" height="380" rx="16" fill="#0f172a" />
                        <text x="32" y="42" fill="#93b4ff" fontSize="11" fontWeight="800" letterSpacing="1.3">
                          90-DAY EXECUTIVE SCORECARD · ORGANIC + ACTIVATION
                        </text>
                        <text x="32" y="72" fill="#ffffff" fontSize="22" fontWeight="800">
                          Verified Growth Impact After Studio Rollout
                        </text>
                        {[
                          { x: 32, y: 100, val: "+31%", title: "Trial Activation Lift", sub: "Day-3 behavioral prompt", c: "#5271FF", spark: "M 204 56 L 228 50 L 250 52 L 274 36 L 298 22" },
                          { x: 372, y: 100, val: "4.5%", title: "Average Search CTR", sub: "Up from 2.9% baseline", c: "#10b981", spark: "M 204 54 L 228 48 L 250 44 L 274 34 L 298 24" },
                          { x: 32, y: 230, val: "1.6s", title: "Mobile LCP Speed", sub: "Inline vector SVG embeds", c: "#38bdf8", spark: "M 204 28 L 228 34 L 250 40 L 274 48 L 298 52" },
                          { x: 372, y: 230, val: "3.4×", title: "Team Seat Expansion", sub: "Shared workspace invites", c: "#f59e0b", spark: "M 204 58 L 228 52 L 250 42 L 274 32 L 298 18" },
                        ].map((k) => (
                          <g key={k.title} transform={`translate(${k.x}, ${k.y})`}>
                            <rect width="316" height="112" rx="16" fill="#16213a" stroke="#28375a" strokeWidth="1.2" />
                            <rect x="16" y="20" width="5" height="72" rx="2.5" fill={k.c} />
                            <text x="34" y="54" fill="#ffffff" fontSize="30" fontWeight="800">
                              {k.val}
                            </text>
                            <text x="34" y="78" fill="#e2e8f0" fontSize="13" fontWeight="700">
                              {k.title}
                            </text>
                            <text x="34" y="96" fill="#94a3b8" fontSize="11">
                              {k.sub}
                            </text>
                            <path d={k.spark} fill="none" stroke={k.c} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                          </g>
                        ))}
                        <text x="32" y="364" fill="#64748b" fontSize="10.5">
                          northstarops.io · Exported as Crisp Vector SVG
                        </text>
                      </svg>
                    )}

                    {selectedVisual === "svg-funnel" && (
                      <svg viewBox="0 0 720 380" className="h-auto w-full" role="img" aria-label="Before vs After Funnel Split Infographic">
                        <rect width="720" height="380" rx="16" fill="#0f172a" />
                        <text x="32" y="42" fill="#93b4ff" fontSize="11" fontWeight="800" letterSpacing="1.3">
                          FUNNEL COMPARISON · STATIC TOURS VS. DAY-3 PLAYBOOK
                        </text>
                        <text x="32" y="72" fill="#ffffff" fontSize="22" fontWeight="800">
                          Trial-to-Paid Conversion Lift Across 1,000 Signups
                        </text>

                        {/* Left Column: Before */}
                        <rect x="32" y="100" width="312" height="242" rx="16" fill="#16213a" stroke="#334155" />
                        <text x="52" y="130" fill="#94a3b8" fontSize="12" fontWeight="800">
                          BEFORE · GENERIC WELCOME TOUR
                        </text>
                        {[
                          { y: 152, w: 268, label: "1,000 Signups", val: "100%" },
                          { y: 204, w: 145, label: "410 Day-3 Active", val: "41%" },
                          { y: 256, w: 72, label: "92 Paid Teams", val: "9.2%" },
                        ].map((b) => (
                          <g key={b.label}>
                            <rect x="52" y={b.y} width={b.w} height="34" rx="8" fill="#475569" />
                            <text x="64" y={b.y + 21} fill="#ffffff" fontSize="12" fontWeight="700">
                              {b.label}
                            </text>
                            <text x="322" y={b.y + 21} textAnchor="end" fill="#94a3b8" fontSize="12" fontWeight="700">
                              {b.val}
                            </text>
                          </g>
                        ))}

                        {/* Right Column: After */}
                        <rect x="376" y="100" width="312" height="242" rx="16" fill="#132245" stroke="#5271FF" strokeWidth="1.5" />
                        <text x="396" y="130" fill="#93b4ff" fontSize="12" fontWeight="800">
                          AFTER · BEHAVIORAL DAY-3 SEQUENCE
                        </text>
                        {[
                          { y: 152, w: 268, label: "1,000 Signups", val: "100%", c: "#5271FF" },
                          { y: 204, w: 210, label: "680 Day-3 Active", val: "68%", c: "#38bdf8" },
                          { y: 256, w: 148, label: "184 Paid Teams", val: "18.4%", c: "#10b981" },
                        ].map((b) => (
                          <g key={b.label}>
                            <rect x="396" y={b.y} width={b.w} height="34" rx="8" fill={b.c} />
                            <text x="408" y={b.y + 21} fill="#ffffff" fontSize="12" fontWeight="700">
                              {b.label}
                            </text>
                            <text x="668" y={b.y + 21} textAnchor="end" fill="#34d399" fontSize="12" fontWeight="800">
                              {b.val}
                            </text>
                          </g>
                        ))}
                      </svg>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Authority & Knowledge Vault Architecture Strip */}
      <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0F172A] sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#4361EE] dark:text-[#93B4FF]">
              Authority &amp; Knowledge Vault Architecture
            </p>
            <h3 className="mt-1 text-lg font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-xl">
              Grounded in your private proof—never generic web rewrites
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
            <Link
              href="/studio/overview"
              className="inline-flex items-center gap-1 text-[#4361EE] hover:text-[#3B5BDB] dark:text-[#93B4FF]"
            >
              <span>Open Brand Vault</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/ai-content-writer"
              className="inline-flex items-center gap-1 text-slate-600 hover:text-[#4361EE] dark:text-slate-300 dark:hover:text-[#93B4FF]"
            >
              <span>See Writer Deep-Dive</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Database,
              title: "Brand Knowledge Vault & Selective RAG",
              detail:
                "Upload PDFs, DOCX, URLs, YouTube transcripts & always-on rules per site. Hybrid pgvector + FTS retrieves only exact section matches.",
            },
            {
              icon: Mic,
              title: "60-Second Expert Interview",
              detail:
                "Auto-generated practitioner prompts with native Voice-to-Text plus per-article PDF, URL, video, or image attachments.",
            },
            {
              icon: ImageIcon,
              title: "Vision Proof Images (Placed 1x)",
              detail:
                "Vision AI reads uploaded screenshots and charts, extracts key metrics, and embeds each real proof image once in its matching H3.",
            },
            {
              icon: ShieldCheck,
              title: "Deterministic Claim Audit",
              detail:
                "Cross-checks exact numbers against your Vault, Expert Interview & Research Ledger—flagging unsourced stats before publishing.",
            },
          ].map((card) => {
            const CardIcon = card.icon;
            return (
              <div
                key={card.title}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0B1222]"
              >
                <span className="grid h-8 w-8 place-items-center rounded-lg border border-[#5271FF]/25 bg-[#5271FF]/10 text-[#4361EE] dark:text-[#93B4FF]">
                  <CardIcon className="h-4 w-4" aria-hidden="true" />
                </span>
                <p className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                  {card.title}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {card.detail}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   3. GOOGLE SEARCH CONSOLE PERFORMANCE UI (ORGANIC WAVE GRAPH) + WP PUBLISHER
   ═══════════════════════════════════════════════════════════════════════════ */

type GscMetricKey = "clicks" | "impressions" | "ctr" | "position";
type WpSeoPlugin = "Yoast" | "Rank Math" | "AIOSEO";

// Organic, realistic GSC time-series waves (weekday peaks & weekend dips — never robotic straight lines)
const GSC_METRICS: Record<
  GscMetricKey,
  {
    label: string;
    value: string;
    delta: string;
    color: string;
    path: string;
    areaPath: string;
    peakDot: { cx: number; cy: number };
  }
> = {
  clicks: {
    label: "Total Clicks",
    value: "18.4K",
    delta: "+28%",
    color: "#4285F4",
    path: "M 16 108 L 38 96 L 60 102 L 82 88 L 104 94 L 126 112 L 148 106 L 170 78 L 192 70 L 214 84 L 236 92 L 258 64 L 280 56 L 302 68 L 324 76 L 346 42 L 368 34 L 390 48 L 412 24",
    areaPath:
      "M 16 108 L 38 96 L 60 102 L 82 88 L 104 94 L 126 112 L 148 106 L 170 78 L 192 70 L 214 84 L 236 92 L 258 64 L 280 56 L 302 68 L 324 76 L 346 42 L 368 34 L 390 48 L 412 24 L 412 126 L 16 126 Z",
    peakDot: { cx: 412, cy: 24 },
  },
  impressions: {
    label: "Total Impressions",
    value: "412K",
    delta: "+41%",
    color: "#0284C7",
    path: "M 16 116 L 38 104 L 60 110 L 82 98 L 104 86 L 126 102 L 148 96 L 170 72 L 192 64 L 214 76 L 236 82 L 258 54 L 280 48 L 302 60 L 324 64 L 346 38 L 368 28 L 390 40 L 412 18",
    areaPath:
      "M 16 116 L 38 104 L 60 110 L 82 98 L 104 86 L 126 102 L 148 96 L 170 72 L 192 64 L 214 76 L 236 82 L 258 54 L 280 48 L 302 60 L 324 64 L 346 38 L 368 28 L 390 40 L 412 18 L 412 126 L 16 126 Z",
    peakDot: { cx: 412, cy: 18 },
  },
  ctr: {
    label: "Average CTR",
    value: "4.5%",
    delta: "+1.1%",
    color: "#0F9D58",
    path: "M 16 94 L 38 88 L 60 96 L 82 82 L 104 90 L 126 98 L 148 86 L 170 74 L 192 80 L 214 72 L 236 78 L 258 62 L 280 68 L 302 58 L 324 64 L 346 52 L 368 56 L 390 46 L 412 42",
    areaPath:
      "M 16 94 L 38 88 L 60 96 L 82 82 L 104 90 L 126 98 L 148 86 L 170 74 L 192 80 L 214 72 L 236 78 L 258 62 L 280 68 L 302 58 L 324 64 L 346 52 L 368 56 L 390 46 L 412 42 L 412 126 L 16 126 Z",
    peakDot: { cx: 412, cy: 42 },
  },
  position: {
    label: "Average Position",
    value: "7.2",
    delta: "+3.4",
    color: "#F4B400",
    path: "M 16 102 L 38 92 L 60 98 L 82 86 L 104 80 L 126 92 L 148 84 L 170 76 L 192 66 L 214 74 L 236 68 L 258 58 L 280 62 L 302 52 L 324 58 L 346 46 L 368 42 L 390 48 L 412 34",
    areaPath:
      "M 16 102 L 38 92 L 60 98 L 82 86 L 104 80 L 126 92 L 148 84 L 170 76 L 192 66 L 214 74 L 236 68 L 258 58 L 280 62 L 302 52 L 324 58 L 346 46 L 368 42 L 390 48 L 412 34 L 412 126 L 16 126 Z",
    peakDot: { cx: 412, cy: 34 },
  },
};

const GSC_QUERIES = [
  { query: "b2b onboarding email templates", clicks: "2,840", impressions: "51.2K", ctr: "5.5%", pos: "4.1" },
  { query: "saas trial activation playbook", clicks: "1,920", impressions: "38.6K", ctr: "5.0%", pos: "5.3" },
  { query: "reduce saas trial drop off", clicks: "1,410", impressions: "33.4K", ctr: "4.2%", pos: "6.8" },
  { query: "product qualified lead scoring", clicks: "1,180", impressions: "29.1K", ctr: "4.1%", pos: "8.2" },
];

const GSC_DAILY_POINTS: Array<{
  date: string;
  x: number;
  y: Record<GscMetricKey, number>;
  values: Record<GscMetricKey, string>;
}> = [
  { date: "Nov 22", x: 16, y: { clicks: 108, impressions: 116, ctr: 94, position: 102 }, values: { clicks: "412", impressions: "10.8K", ctr: "3.8%", position: "10.6" } },
  { date: "Nov 24", x: 38, y: { clicks: 96, impressions: 104, ctr: 88, position: 92 }, values: { clicks: "486", impressions: "12.1K", ctr: "4.0%", position: "9.9" } },
  { date: "Nov 26", x: 60, y: { clicks: 102, impressions: 110, ctr: 96, position: 98 }, values: { clicks: "448", impressions: "11.5K", ctr: "3.9%", position: "10.3" } },
  { date: "Nov 28", x: 82, y: { clicks: 88, impressions: 98, ctr: 82, position: 86 }, values: { clicks: "540", impressions: "13.2K", ctr: "4.1%", position: "9.5" } },
  { date: "Nov 30", x: 104, y: { clicks: 94, impressions: 86, ctr: 90, position: 80 }, values: { clicks: "518", impressions: "14.4K", ctr: "3.9%", position: "9.1" } },
  { date: "Dec 02", x: 126, y: { clicks: 112, impressions: 102, ctr: 98, position: 92 }, values: { clicks: "398", impressions: "12.4K", ctr: "3.7%", position: "9.8" } },
  { date: "Dec 04", x: 148, y: { clicks: 106, impressions: 96, ctr: 86, position: 84 }, values: { clicks: "436", impressions: "13.1K", ctr: "4.0%", position: "9.3" } },
  { date: "Dec 06", x: 170, y: { clicks: 78, impressions: 72, ctr: 74, position: 76 }, values: { clicks: "624", impressions: "15.8K", ctr: "4.2%", position: "8.7" } },
  { date: "Dec 08", x: 192, y: { clicks: 70, impressions: 64, ctr: 80, position: 66 }, values: { clicks: "678", impressions: "16.9K", ctr: "4.1%", position: "8.2" } },
  { date: "Dec 10", x: 214, y: { clicks: 84, impressions: 76, ctr: 72, position: 74 }, values: { clicks: "592", impressions: "15.1K", ctr: "4.3%", position: "8.6" } },
  { date: "Dec 11", x: 236, y: { clicks: 92, impressions: 82, ctr: 78, position: 68 }, values: { clicks: "548", impressions: "14.5K", ctr: "4.2%", position: "8.3" } },
  { date: "Dec 13", x: 258, y: { clicks: 64, impressions: 54, ctr: 62, position: 58 }, values: { clicks: "736", impressions: "18.2K", ctr: "4.4%", position: "7.8" } },
  { date: "Dec 14", x: 280, y: { clicks: 56, impressions: 48, ctr: 68, position: 62 }, values: { clicks: "790", impressions: "19.1K", ctr: "4.3%", position: "8.0" } },
  { date: "Dec 15", x: 302, y: { clicks: 68, impressions: 60, ctr: 58, position: 52 }, values: { clicks: "714", impressions: "17.4K", ctr: "4.5%", position: "7.5" } },
  { date: "Dec 16", x: 324, y: { clicks: 76, impressions: 64, ctr: 64, position: 58 }, values: { clicks: "668", impressions: "16.8K", ctr: "4.4%", position: "7.7" } },
  { date: "Dec 18", x: 346, y: { clicks: 42, impressions: 38, ctr: 52, position: 46 }, values: { clicks: "892", impressions: "20.4K", ctr: "4.6%", position: "7.3" } },
  { date: "Dec 19", x: 368, y: { clicks: 34, impressions: 28, ctr: 56, position: 42 }, values: { clicks: "948", impressions: "21.9K", ctr: "4.5%", position: "7.1" } },
  { date: "Dec 20", x: 390, y: { clicks: 48, impressions: 40, ctr: 46, position: 48 }, values: { clicks: "854", impressions: "20.1K", ctr: "4.7%", position: "7.4" } },
  { date: "Dec 21", x: 412, y: { clicks: 24, impressions: 18, ctr: 42, position: 34 }, values: { clicks: "1,024", impressions: "23.6K", ctr: "4.8%", position: "6.8" } },
];

export function IntegrationsSyncFeatureSection() {
  const [activeMetrics, setActiveMetrics] = useState<GscMetricKey[]>(["clicks", "impressions"]);
  const [activeDayIdx, setActiveDayIdx] = useState<number>(GSC_DAILY_POINTS.length - 1);
  const [wpStatus, setWpStatus] = useState<"Draft" | "Live">("Live");
  const [wpPlugin, setWpPlugin] = useState<WpSeoPlugin>("Rank Math");
  const activeDay = GSC_DAILY_POINTS[activeDayIdx] ?? GSC_DAILY_POINTS[GSC_DAILY_POINTS.length - 1];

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
      className={`${s.sectionAnchor} py-14 md:py-20`}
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
            className={`${s.sectionHeading} mt-3`}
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
          className="group inline-flex w-fit items-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#3B5BDB]"
        >
          <span>Connect Your Site</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        {/* LEFT: Authentic Google Search Console Performance Simulation */}
        <div className={`${s.surfaceCard} lg:col-span-6 flex flex-col overflow-hidden rounded-3xl`}>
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
                  OAuth Connected · Daily Search Traffic (28d)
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
                  <span className="mt-1 font-mono text-lg font-extrabold leading-none tabular-nums">
                    {item.value}
                  </span>
                  <span className={`mt-1 text-[10px] font-bold ${isOn ? "text-white/90" : "text-emerald-600 dark:text-emerald-400"}`}>
                    {item.delta}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Realistic Organic Multi-Line Wave Chart with Interactive Day Scrubbing */}
          <div className="border-b border-slate-200 bg-slate-50/50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/40">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-mono font-bold text-slate-700 dark:text-slate-200">
                {activeDay.date}, 2026
              </span>
              <div className="flex flex-wrap items-center gap-2.5 font-mono tabular-nums">
                {activeMetrics.map((key) => (
                  <span key={key} className="inline-flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-100">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: GSC_METRICS[key].color }}
                      aria-hidden="true"
                    />
                    <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                      {GSC_METRICS[key].label.replace("Total ", "").replace("Average ", "")}:
                    </span>
                    <span>{activeDay.values[key]}</span>
                  </span>
                ))}
              </div>
            </div>
            <svg
              key={activeMetrics.join("-")}
              viewBox="0 0 430 148"
              className="h-auto w-full select-none"
              role="img"
              aria-label="Google Search Console daily performance wave chart"
            >
              <defs>
                {activeMetrics.map((key) => (
                  <linearGradient key={key} id={`gscArea-${key}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={GSC_METRICS[key].color} stopOpacity="0.16" />
                    <stop offset="100%" stopColor={GSC_METRICS[key].color} stopOpacity="0.0" />
                  </linearGradient>
                ))}
              </defs>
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
              {/* Subtle area fill for first active metric */}
              {activeMetrics[0] && (
                <path
                  d={GSC_METRICS[activeMetrics[0]].areaPath}
                  fill={`url(#gscArea-${activeMetrics[0]})`}
                />
              )}
              {/* Interactive Vertical Crosshair */}
              <line
                x1={activeDay.x}
                y1="14"
                x2={activeDay.x}
                y2="126"
                stroke="#5271FF"
                strokeOpacity="0.45"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              {activeMetrics.map((key) => (
                <g key={key}>
                  <path
                    d={GSC_METRICS[key].path}
                    fill="none"
                    stroke={GSC_METRICS[key].color}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={s.chartLine}
                  />
                  <circle
                    cx={activeDay.x}
                    cy={activeDay.y[key]}
                    r="6.5"
                    fill={GSC_METRICS[key].color}
                    fillOpacity="0.18"
                  />
                  <circle
                    cx={activeDay.x}
                    cy={activeDay.y[key]}
                    r="3.8"
                    fill={GSC_METRICS[key].color}
                    stroke="#ffffff"
                    strokeWidth="1.6"
                  />
                </g>
              ))}
              {/* Hover/Click Scrubbing Hit Targets */}
              {GSC_DAILY_POINTS.map((pt, idx) => (
                <rect
                  key={pt.date}
                  x={pt.x - 11}
                  y="10"
                  width="22"
                  height="120"
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setActiveDayIdx(idx)}
                  onClick={() => setActiveDayIdx(idx)}
                />
              ))}
              <text x="16" y="142" fill="#64748b" fontSize="9.5" fontWeight="600">
                Nov 22
              </text>
              <text x="132" y="142" fill="#64748b" fontSize="9.5" fontWeight="600">
                Nov 30
              </text>
              <text x="254" y="142" fill="#64748b" fontSize="9.5" fontWeight="600">
                Dec 10
              </text>
              <text x="382" y="142" fill="#64748b" fontSize="9.5" fontWeight="600">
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
                    <td className="py-2 text-right font-mono font-semibold text-[#4285F4] tabular-nums">
                      {row.clicks}
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums">{row.impressions}</td>
                    <td className="py-2 text-right font-mono text-emerald-600 tabular-nums dark:text-emerald-400">
                      {row.ctr}
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums">{row.pos}</td>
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
        <div className={`${s.surfaceCard} lg:col-span-5 flex flex-col justify-between overflow-hidden rounded-3xl`}>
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

      {/* Compact Companion Strip: Direct 1-Click Social Publishing (8 Connected Platforms) */}
      <div className={`${s.surfaceCard} mt-6 rounded-3xl p-6 sm:p-7`}>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              <span>Direct 1-Click Social Publishing · 8 Connected Channels</span>
            </div>
            <h3 className="mt-2.5 text-lg font-extrabold text-slate-900 dark:text-slate-100">
              Publish Posts, Infographics &amp; Vertical Videos Straight From Studio
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Link your social accounts once under Studio Integrations to publish live without a
              separate scheduler. Free includes 1 channel (4/mo), Starter includes 3 (30/mo), and
              Pro &amp; Agency unlock all 8 platforms plus direct YouTube Shorts &amp; TikTok MP4
              uploads.
            </p>
          </div>

          <Link
            href="/studio/integrations"
            className="group inline-flex w-fit shrink-0 items-center gap-2 rounded-xl border border-[#5271FF]/35 bg-[#5271FF]/10 px-4 py-2.5 text-sm font-semibold text-[#3B5BDB] transition hover:bg-[#5271FF] hover:text-white dark:border-[#6E8BFF]/35 dark:bg-[#5271FF]/15 dark:text-[#93B4FF] dark:hover:bg-[#5271FF] dark:hover:text-white"
          >
            <span>Open Integrations</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
          {(
            [
              { channel: "Facebook", label: "Facebook", tag: "Page" },
              { channel: "Instagram", label: "Instagram", tag: "Business" },
              { channel: "Threads", label: "Threads", tag: "Direct" },
              { channel: "LinkedIn", label: "LinkedIn", tag: "Direct" },
              { channel: "Pinterest", label: "Pinterest", tag: "2:3 Pins" },
              { channel: "Bluesky", label: "Bluesky", tag: "Instant" },
              { channel: "YouTube", label: "YouTube", tag: "Shorts · Pro+" },
              { channel: "TikTok", label: "TikTok", tag: "Video · Pro+" },
            ] as const
          ).map((item) => (
            <div
              key={item.channel}
              className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-slate-200/90 bg-slate-50/75 px-3 py-3 text-center dark:border-slate-800 dark:bg-slate-950/60"
            >
              <SocialBrandIcon channel={item.channel} size={18} />
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                {item.label}
              </span>
              <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                {item.tag}
              </span>
            </div>
          ))}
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
      className={`${s.sectionAnchor} py-14 md:py-20`}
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
            className={`${s.sectionHeading} mt-3`}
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
        className={`${s.panelReveal} ${s.surfaceCard} grid grid-cols-1 gap-8 rounded-3xl p-6 sm:p-8 lg:grid-cols-12`}
      >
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
            className="group inline-flex w-fit items-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#3B5BDB]"
          >
            <span>{active.ctaLabel}</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
            <span className="truncate font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
              {active.sampleUrl}
            </span>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              Snapshot Saved
            </span>
          </div>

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
                    <span className="font-mono font-bold text-slate-900 tabular-nums dark:text-slate-100">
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
      className={`${s.sectionAnchor} py-14 md:py-20`}
      aria-labelledby="workspace-ops-heading"
    >
      <div className="mb-8 max-w-2xl">
        <div className={s.eyebrowPill}>
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Workspace Operations &amp; Ecosystem</span>
        </div>
        <h2
          id="workspace-ops-heading"
          className={`${s.sectionHeading} mt-3`}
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
              className={`${s.surfaceCard} group flex flex-col justify-between rounded-3xl p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#5271FF]/45 sm:p-7`}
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
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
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
        <div className="relative overflow-hidden rounded-[23.5px] bg-white px-6 py-12 text-center dark:bg-[#111827] sm:px-10 sm:py-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#5271FF]/10 via-[#5271FF]/5 to-transparent dark:from-[#5271FF]/20"
          />
          <div className="relative z-10">
            <div className={s.eyebrowPill}>
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ready to Ship Faster</span>
            </div>
            <h2
              id="closing-cta-heading"
              className={`${s.sectionHeading} mx-auto mt-4 max-w-2xl`}
            >
              Run Your Entire Organic Search &amp; Social Pipeline in One Connected Studio
            </h2>
            <p className="mx-auto mt-3.5 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              Connect your domain, Google Search Console, and WordPress in minutes—or start drafting
              right away on the Free plan.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href="/studio/overview"
                className="group inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-6 py-3.5 text-sm font-bold text-white shadow-[0_10px_28px_-10px_rgba(82,113,255,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#3B5BDB]"
              >
                <span>Start Free in Studio</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300/90 bg-white px-6 py-3.5 text-sm font-bold text-slate-800 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#5271FF]/55 hover:text-[#5271FF] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              >
                <span>Compare Plans</span>
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>GSC OAuth included on Free</span>
              <span aria-hidden="true">·</span>
              <span>No credit card required</span>
              <span aria-hidden="true">·</span>
              <span>1-click WordPress Gutenberg sync</span>
              <span aria-hidden="true">·</span>
              <Link
                href="/digital-marketing-ai-glossary"
                prefetch={false}
                className="font-semibold text-[#4361EE] underline underline-offset-2 hover:text-[#3B5BDB] dark:text-[#9aabff]"
              >
                Explore the 2027 SEO &amp; AI Glossary
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
