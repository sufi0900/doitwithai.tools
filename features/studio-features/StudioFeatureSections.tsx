"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Bot,
  CalendarCheck2,
  FilePenLine,
  FileSearch,
  Globe,
  KeyRound,
  LayoutGrid,
  Link2,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SEO_WORKBENCHES, WORKSPACE_OPS_CARDS } from "./studio-features-data";
import s from "./studio-features.module.css";

/* ── Section 3: Interactive Sitemap-Aware Keyword & Cluster Engine ───────── */

type KeywordFilter = "all" | "net-new" | "overlap";

interface SampleKeyword {
  keyword: string;
  intent: string;
  funnel: "TOFU" | "MOFU" | "BOFU";
  kd: number;
  status: "net-new" | "overlap";
  matchedUrl?: string;
  cluster: string;
}

const SAMPLE_KEYWORDS: SampleKeyword[] = [
  {
    keyword: "day 3 saas activation email template",
    intent: "Commercial",
    funnel: "BOFU",
    kd: 24,
    status: "net-new",
    cluster: "Trial Activation",
  },
  {
    keyword: "how to reduce first month saas churn",
    intent: "Informational",
    funnel: "MOFU",
    kd: 31,
    status: "net-new",
    cluster: "Retention Playbooks",
  },
  {
    keyword: "b2b saas onboarding checklist",
    intent: "Informational",
    funnel: "TOFU",
    kd: 38,
    status: "overlap",
    matchedUrl: "/guides/saas-onboarding-checklist",
    cluster: "Onboarding Core",
  },
  {
    keyword: "lifecycle email triggers for agencies",
    intent: "Comparison",
    funnel: "MOFU",
    kd: 19,
    status: "net-new",
    cluster: "Trial Activation",
  },
];

export function KeywordResearchFeatureSection() {
  const [filter, setFilter] = useState<KeywordFilter>("all");
  const [selectedKw, setSelectedKw] = useState<string>(SAMPLE_KEYWORDS[0].keyword);
  const [handoffTarget, setHandoffTarget] = useState<"writer" | "social">("writer");

  const visibleKeywords =
    filter === "all"
      ? SAMPLE_KEYWORDS
      : SAMPLE_KEYWORDS.filter((k) => k.status === filter);

  const activeKw =
    SAMPLE_KEYWORDS.find((k) => k.keyword === selectedKw) ?? SAMPLE_KEYWORDS[0];

  return (
    <section
      id="keyword-research"
      className={`${s.sectionAnchor} mt-16 sm:mt-24`}
      aria-labelledby="keyword-research-heading"
    >
      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-10 dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex flex-col justify-between gap-5 border-b border-slate-200/80 pb-6 lg:flex-row lg:items-end dark:border-slate-800">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#5271FF]/25 bg-[#5271FF]/10 px-3 py-1 text-xs font-bold text-[#4361EE] dark:border-[#7c9aff]/30 dark:bg-[#5271FF]/20 dark:text-[#b4c6ff]">
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              AI Keyword Discovery Engine
            </span>
            <h2
              id="keyword-research-heading"
              className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
            >
              Keyword Research &amp; Topic Clusters—Without Cannibalization
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              Every generated or pasted keyword is checked against your synced XML sitemap before
              you write, flagging net-new wins vs. existing page overlap and routing winners to
              Writer or Social Studio in one click.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/studio/keywords"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#3B5BE8]"
            >
              <span>Open Keyword Research</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/tools/keyword-research-tool"
              prefetch={false}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 transition-colors hover:border-[#5271FF]/50 hover:text-[#4361EE] dark:border-slate-700 dark:bg-[#0F1523] dark:text-slate-200 dark:hover:text-[#93b4ff]"
            >
              <span>Try Free Keyword Tool</span>
              <ArrowRight className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="mt-7 grid items-stretch gap-6 lg:grid-cols-12">
          {/* Left: Interactive Sitemap Diff Table */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0B1222] lg:col-span-7 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                Live Sitemap Diff Check · 64 Indexed URLs
              </span>
              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-[#0F172A]">
                {(
                  [
                    { id: "all", label: "All (4)" },
                    { id: "net-new", label: "Net-New (3)" },
                    { id: "overlap", label: "Overlap (1)" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFilter(item.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                      filter === item.id
                        ? "bg-[#5271FF] text-white"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              {visibleKeywords.map((row) => {
                const isSelected = row.keyword === activeKw.keyword;
                return (
                  <button
                    key={row.keyword}
                    type="button"
                    onClick={() => setSelectedKw(row.keyword)}
                    className={`flex w-full flex-col gap-2 rounded-xl border p-3.5 text-left transition sm:flex-row sm:items-center sm:justify-between ${
                      isSelected
                        ? "border-[#5271FF] bg-white shadow-sm ring-1 ring-[#5271FF]/25 dark:bg-[#0F172A]"
                        : "border-slate-200/80 bg-white/80 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0F172A]/70"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-extrabold text-slate-900 dark:text-white sm:text-sm">
                        {row.keyword}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {row.cluster} · {row.intent} · KD {row.kd}
                        {row.matchedUrl ? ` · Matches ${row.matchedUrl}` : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                        {row.funnel}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold ${
                          row.status === "net-new"
                            ? "bg-[#5271FF]/15 text-[#3B5BDB] dark:bg-[#5271FF]/25 dark:text-[#BFD4FF]"
                            : "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                        }`}
                      >
                        {row.status === "net-new" ? "Net-New" : "Overlap Guard"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: 1-Click Handoff Drawer */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#0B1222] lg:col-span-5">
            <div>
              <p className="font-mono text-[11px] font-bold text-[#4361EE] dark:text-[#93B4FF]">
                Selected Keyword Action
              </p>
              <h3 className="mt-1.5 text-base font-extrabold text-slate-900 dark:text-white">
                {activeKw.keyword}
              </h3>

              <div className="mt-4 inline-flex w-full rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-[#0F172A]">
                <button
                  type="button"
                  onClick={() => setHandoffTarget("writer")}
                  className={`flex-1 rounded-lg py-2 text-xs font-bold transition ${
                    handoffTarget === "writer"
                      ? "bg-[#5271FF] text-white"
                      : "text-slate-600 dark:text-slate-300"
                  }`}
                >
                  Send to Content Writer
                </button>
                <button
                  type="button"
                  onClick={() => setHandoffTarget("social")}
                  className={`flex-1 rounded-lg py-2 text-xs font-bold transition ${
                    handoffTarget === "social"
                      ? "bg-[#5271FF] text-white"
                      : "text-slate-600 dark:text-slate-300"
                  }`}
                >
                  Generate Social Posts
                </button>
              </div>

              <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-300">
                {handoffTarget === "writer" ? (
                  <>
                    <p className="font-bold text-slate-900 dark:text-white">
                      Pre-fills Brief &amp; Sitemap Links
                    </p>
                    <p className="mt-1">
                      Carries cluster context ({activeKw.cluster}), {activeKw.intent.toLowerCase()}{" "}
                      intent, and {activeKw.funnel} CTA angle directly into the Writer outline.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-bold text-slate-900 dark:text-white">
                      Direct Multi-Channel Campaign
                    </p>
                    <p className="mt-1">
                      Generates LinkedIn, X, Instagram, and TikTok assets directly from this
                      keyword using your saved Brand DNA—no full article required.
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-3.5 text-xs dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">
                Supports Seed Angles &amp; Bulk Manual Paste
              </span>
              <span className="font-mono font-bold text-[#4361EE] dark:text-[#93B4FF]">
                {activeKw.status === "net-new" ? "Safe to Target" : "Update Existing"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Section 4: Interactive 3-Mode Writer, Readability & Infographic Studio ─ */

type WriterMode = "diff" | "readability" | "infographics";

export function WriterDeepDiveFeatureSection() {
  const [mode, setMode] = useState<WriterMode>("diff");

  return (
    <section
      id="content-writer"
      className={`${s.sectionAnchor} mt-16 sm:mt-24`}
      aria-labelledby="writer-deep-dive-heading"
    >
      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-10 dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#5271FF] dark:text-[#7c9aff]">
              Inside the AI SEO Content Writer
            </p>
            <h2
              id="writer-deep-dive-heading"
              className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
            >
              Inline AI Diff Edits, 4-Color Readability &amp; 25 SVG Infographics
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              Draft, polish, and illustrate inside one distraction-free workspace grounded in your
              Brand DNA, live sitemap links, and real SERP competitor benchmarks.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/studio/writer"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#3B5BE8]"
            >
              <FilePenLine className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open Content Writer</span>
            </Link>
            <Link
              href="/ai-content-writer"
              prefetch={false}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 transition-colors hover:border-[#5271FF]/50 hover:text-[#4361EE] dark:border-slate-700 dark:bg-[#0F1523] dark:text-slate-200 dark:hover:text-[#93b4ff]"
            >
              <span>Full Writer Showcase</span>
              <ArrowRight className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* 3-Mode Interactive Switcher */}
        <div className="mt-7 flex flex-wrap gap-2">
          {(
            [
              { id: "diff", label: "Inline AI Diff Editor", icon: FilePenLine },
              { id: "readability", label: "4-Color Readability", icon: SlidersHorizontal },
              { id: "infographics", label: "25-Template Infographic Studio", icon: LayoutGrid },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
                  active
                    ? "border-[#5271FF] bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-[#5271FF]/50 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-300"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Live Mode Stage */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#0B1222] sm:p-6">
          {mode === "diff" && (
            <div className="grid gap-5 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-7">
                <p className="font-mono text-[11px] font-bold text-[#4361EE] dark:text-[#93B4FF]">
                  Highlight Any Paragraph → Review Inline Diff
                </p>
                <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed dark:border-slate-800 dark:bg-[#0F172A]">
                  <p className="text-slate-400 line-through">
                    Many B2B software companies struggle with onboarding emails because they send
                    too many generic product updates during the first week.
                  </p>
                  <p className="mt-2.5 rounded-lg bg-[#5271FF]/10 p-2.5 font-medium text-slate-900 dark:bg-[#5271FF]/20 dark:text-white">
                    Most trial drop-off happens before a workspace connects its first integration.
                    Trigger Day-3 check-ins from real account activity instead of fixed feature
                    tours.
                  </p>
                </div>
              </div>
              <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F172A] lg:col-span-5">
                <div>
                  <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                    Preserves Links &amp; Structure
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    Accept or reject targeted sentence rewrites without losing internal sitemap
                    anchors, heading hierarchy, or citations. Supports 50+ languages including RTL.
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-2 font-mono text-[11px] font-bold">
                  <span className="rounded-lg bg-[#5271FF] px-3 py-1.5 text-white">Accept Diff</span>
                  <span className="rounded-lg border border-slate-200 px-3 py-1.5 text-slate-600 dark:border-slate-700 dark:text-slate-300">
                    Keep Original
                  </span>
                </div>
              </div>
            </div>
          )}

          {mode === "readability" && (
            <div className="grid gap-5 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-7">
                <p className="font-mono text-[11px] font-bold text-[#4361EE] dark:text-[#93B4FF]">
                  Built-In 4-Color Editor Highlight Layers
                </p>
                <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm leading-7 text-slate-700 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-300">
                  <span className="rounded bg-rose-500/20 px-1 text-slate-900 dark:text-rose-100">
                    Long multi-clause sentences that stall mobile readers
                  </span>{" "}
                  and{" "}
                  <span className="rounded bg-amber-400/25 px-1 text-slate-900 dark:text-amber-100">
                    dense technical blocks
                  </span>{" "}
                  are flagged alongside{" "}
                  <span className="rounded bg-emerald-500/20 px-1 text-emerald-950 dark:text-emerald-100">
                    passive voice constructions
                  </span>{" "}
                  and{" "}
                  <span className="rounded bg-sky-500/20 px-1 text-sky-950 dark:text-sky-100">
                    wordy phrases
                  </span>{" "}
                  right inside your draft.
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5 lg:col-span-5">
                {[
                  { label: "Very Hard", dot: "bg-rose-500" },
                  { label: "Hard to Read", dot: "bg-amber-400" },
                  { label: "Passive Voice", dot: "bg-emerald-500" },
                  { label: "Simpler Phrase", dot: "bg-sky-500" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-xs font-bold text-slate-900 dark:border-slate-800 dark:bg-[#0F172A] dark:text-white"
                  >
                    <span className={`h-2.5 w-2.5 rounded-full ${item.dot}`} aria-hidden="true" />
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {mode === "infographics" && (
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                {
                  name: "Process Roadmap SVG",
                  spec: "Editable Vector · Brand Palette",
                  desc: "Turn multi-step H2 sections into clean horizontal or vertical workflow diagrams.",
                },
                {
                  name: "Comparison Matrix Card",
                  spec: "1200×630 & 4:5 Social Ready",
                  desc: "Convert feature comparisons into scannable visual tables ready for blog + LinkedIn.",
                },
                {
                  name: "AI Editorial Photography",
                  spec: "1152×640 + WCAG Alt Text",
                  desc: "Generate article-matched featured covers and inline visuals with auto-scored alt text.",
                },
              ].map((card) => (
                <div
                  key={card.name}
                  className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F172A]"
                >
                  <p className="font-mono text-[10px] font-bold text-[#4361EE] dark:text-[#93B4FF]">
                    {card.spec}
                  </p>
                  <p className="mt-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
                    {card.name}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {card.desc}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ── Section 5: Dedicated 1-Click WordPress Publishing & GSC Sync ────────── */

export function IntegrationsSyncFeatureSection() {
  const [publishMode, setPublishMode] = useState<"draft" | "live">("draft");

  return (
    <section
      id="integrations"
      className={`${s.sectionAnchor} mt-16 sm:mt-24`}
      aria-labelledby="integrations-heading"
    >
      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-10 dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#5271FF] dark:text-[#7c9aff]">
              Native Publishing &amp; Search Telemetry
            </p>
            <h2
              id="integrations-heading"
              className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
            >
              Google Search Console Sync &amp; 1-Click WordPress Gutenberg Push
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              Pull real queries, clicks, and CTR straight from Google Search Console OAuth—then
              publish finished articles directly into WordPress as native Gutenberg blocks with
              automatic Media Library uploads and Yoast, Rank Math, or AIOSEO meta sync.
            </p>
          </div>

          <Link
            href="/studio/integrations"
            prefetch={false}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#3B5BE8]"
          >
            <span>Open Integrations</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Two-Way Sync Architecture */}
        <div className="mt-8 grid items-center gap-5 lg:grid-cols-11">
          {/* Left: Google Search Console OAuth Inbound */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-[#0B1222] lg:col-span-5">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[#5271FF]" aria-hidden="true" />
                <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                  Google Search Console OAuth
                </span>
              </div>
              <span className="rounded-full bg-[#5271FF]/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#3B5BDB] dark:bg-[#5271FF]/25 dark:text-[#BFD4FF]">
                Inbound Live
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {[
                { query: "b2b onboarding emails", pos: "#6.4", ctr: "3.1% CTR", tag: "Striking Distance" },
                { query: "saas trial activation rate", pos: "#9.2", ctr: "1.8% CTR", tag: "Meta Refresh" },
                { query: "agency crm migration", pos: "No Page", ctr: "0 Clicks", tag: "Net-New Gap" },
              ].map((item) => (
                <div
                  key={item.query}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-[#0F172A]"
                >
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">{item.query}</p>
                    <p className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                      Avg Pos {item.pos} · {item.ctr}
                    </p>
                  </div>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {item.tag}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Center: 60fps Animated Two-Way Conduit */}
          <div className="hidden flex-col items-center justify-center gap-2 lg:col-span-1 lg:flex" aria-hidden="true">
            <svg viewBox="0 0 80 44" fill="none" className="h-11 w-full">
              <line x1="0" y1="12" x2="80" y2="12" stroke="#5271FF" strokeWidth="2.5" className={s.conduitFlow} />
              <line x1="0" y1="32" x2="80" y2="32" stroke="#5271FF" strokeWidth="2.5" className={s.conduitFlowReverse} />
            </svg>
            <span className="font-mono text-[10px] font-bold text-[#4361EE] dark:text-[#93B4FF]">
              SYNC
            </span>
          </div>

          {/* Right: 1-Click WordPress Gutenberg Outbound */}
          <div className="rounded-2xl border border-[#5271FF]/35 bg-slate-50/80 p-5 dark:border-[#5271FF]/40 dark:bg-[#0B1222] lg:col-span-5">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Send className="h-4 w-4 text-[#5271FF]" aria-hidden="true" />
                <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                  WordPress Gutenberg Publisher
                </span>
              </div>
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-[#0F172A]">
                <button
                  type="button"
                  onClick={() => setPublishMode("draft")}
                  className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold transition ${
                    publishMode === "draft"
                      ? "bg-[#5271FF] text-white"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  Draft
                </button>
                <button
                  type="button"
                  onClick={() => setPublishMode("live")}
                  className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold transition ${
                    publishMode === "live"
                      ? "bg-[#5271FF] text-white"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  Live
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs dark:border-slate-800 dark:bg-[#0F172A]">
                <p className="font-mono text-[10px] font-bold text-[#4361EE] dark:text-[#93B4FF]">
                  Status: {publishMode === "draft" ? "Queued as WordPress Draft" : "Published Live to Site"}
                </p>
                <p className="mt-1 font-bold text-slate-900 dark:text-white">
                  Native Gutenberg Blocks + Auto Media Library Upload
                </p>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  Featured cover, inline infographics, and WCAG alt text uploaded automatically.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {["Yoast SEO Sync", "Rank Math Sync", "AIOSEO Sync", "Included on Free Plan"].map(
                  (pill) => (
                    <span
                      key={pill}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-[10px] font-bold text-slate-700 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-300"
                    >
                      {pill}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Section 7: Interactive 3-Pillar SEO Workbenches ─────────────────────── */

const WORKBENCH_ICONS: Record<string, LucideIcon> = {
  "on-page": FileSearch,
  technical: ShieldCheck,
  "off-page": Link2,
};

export function SeoWorkbenchesFeatureSection() {
  const [activeId, setActiveId] = useState<"on-page" | "technical" | "off-page">("on-page");
  const activeWb = SEO_WORKBENCHES.find((wb) => wb.id === activeId) ?? SEO_WORKBENCHES[0];
  const ActiveIcon = WORKBENCH_ICONS[activeWb.id] || FileSearch;

  return (
    <section
      id="seo-workbenches"
      className={`${s.sectionAnchor} mt-16 sm:mt-24`}
      aria-labelledby="seo-workbenches-heading"
    >
      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-10 dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#5271FF] dark:text-[#7c9aff]">
              3-Pillar Live SEO Workbenches
            </p>
            <h2
              id="seo-workbenches-heading"
              className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
            >
              Audit On-Page, Technical &amp; Off-Page SEO on Your Domain
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              Every workbench locks to your connected domain, pulls URLs straight from your synced
              sitemap, auto-saves snapshots, and prioritizes fixes.
            </p>
          </div>

          <div className="inline-flex rounded-2xl border border-slate-200 bg-slate-50 p-1.5 dark:border-slate-800 dark:bg-[#0B1222]">
            {SEO_WORKBENCHES.map((wb) => {
              const Icon = WORKBENCH_ICONS[wb.id] || FileSearch;
              const active = wb.id === activeWb.id;
              const shortLabel =
                wb.id === "on-page" ? "On-Page" : wb.id === "technical" ? "Technical" : "Off-Page";
              return (
                <button
                  key={wb.id}
                  type="button"
                  onClick={() => setActiveId(wb.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                    active
                      ? "bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-7 grid items-stretch gap-6 lg:grid-cols-12">
          {/* Left: Active Workbench Details */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-[#0B1222] lg:col-span-6">
            <div>
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#5271FF] text-white">
                  <ActiveIcon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-mono text-[11px] font-bold text-[#4361EE] dark:text-[#93B4FF]">
                    {activeWb.eyebrow}
                  </p>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {activeWb.title}
                  </h3>
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {activeWb.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {activeWb.subViews.map((sub) => (
                  <span
                    key={sub}
                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-300"
                  >
                    {sub}
                  </span>
                ))}
              </div>

              <ul className="mt-5 space-y-2 border-t border-slate-200 pt-4 dark:border-slate-800">
                {activeWb.capabilities.map((cap) => (
                  <li
                    key={cap}
                    className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
                  >
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#5271FF]"
                      aria-hidden="true"
                    />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 border-t border-slate-200 pt-4 dark:border-slate-800">
              <Link
                href={activeWb.href}
                prefetch={false}
                className="inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#3B5BE8]"
              >
                <span>{activeWb.ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right: Live Diagnostic Meters + Auto-Saved Snapshot */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0F172A] lg:col-span-6">
            <div>
              <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  <Globe className="h-3.5 w-3.5 text-[#5271FF]" aria-hidden="true" />
                  {activeWb.sampleUrl}
                </span>
                <span className="font-mono text-[10px] font-bold text-[#4361EE] dark:text-[#93B4FF]">
                  Snapshot Saved
                </span>
              </div>

              <div className="mt-5 space-y-4">
                {activeWb.metrics.map((metric) => (
                  <div key={metric.label}>
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-700 dark:text-slate-300">{metric.label}</span>
                      <span className="font-mono text-slate-900 tabular-nums dark:text-white">
                        {metric.value}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        style={{ width: `${metric.score}%` }}
                        className="h-full rounded-full bg-[#5271FF] transition-all duration-500 ease-out"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-xs dark:border-slate-800 dark:bg-[#0B1222]">
              <p className="font-bold text-slate-900 dark:text-white">
                Auto-Restore URL History
              </p>
              <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-400">
                Every audit saves cleanly under your connected website profile so you can compare
                before-and-after improvements without re-entering URLs.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Section 8: Balanced 2x2 Workspace Ops & Ecosystem Tools ─────────────── */

const OPS_ICONS: Record<string, LucideIcon> = {
  planner: CalendarCheck2,
  vault: BookOpen,
  copilot: Bot,
  "standalone-tools": Wrench,
};

export function WorkspaceOpsFeatureSection() {
  return (
    <section
      id="workspace-ops"
      className={`${s.sectionAnchor} mt-16 sm:mt-24`}
      aria-labelledby="workspace-ops-heading"
    >
      <div className="max-w-3xl">
        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#5271FF] dark:text-[#7c9aff]">
          Planning, Prompts, Copilot &amp; Open Tools
        </p>
        <h2
          id="workspace-ops-heading"
          className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
        >
          Built-In Operations &amp; Ecosystem Tools That Keep Teams Shipping
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          Coordinate campaigns on an Editorial Planner, customize 950+ SEO prompts with live
          variables, work with DoIt AI, and access 100+ free browser utilities anytime.
        </p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {WORKSPACE_OPS_CARDS.map((card) => {
          const Icon = OPS_ICONS[card.id] || Wrench;
          return (
            <article
              key={card.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition-all hover:border-[#5271FF]/45 hover:shadow-md dark:border-slate-800 dark:bg-[#111827] dark:hover:border-[#7c9aff]/45"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5271FF]/10 text-[#5271FF] dark:bg-[#5271FF]/20 dark:text-[#93b4ff]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#5271FF] dark:text-[#7c9aff]">
                        {card.eyebrow}
                      </p>
                      <h3 className="text-base font-extrabold text-slate-900 sm:text-lg dark:text-white">
                        {card.title}
                      </h3>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {card.badgeText}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {card.description}
                </p>

                <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800/80">
                  {card.points.map((pt) => (
                    <li
                      key={pt}
                      className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
                    >
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#5271FF]"
                        aria-hidden="true"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-3.5 dark:border-slate-800/80">
                <Link
                  href={card.href}
                  prefetch={false}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5271FF] transition-colors hover:text-[#3B5BE8] dark:text-[#93b4ff] dark:hover:text-white"
                >
                  <span>{card.ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

/* ── Section 9: Brand-Blue Closing CTA ───────────────────────────────────── */

export function StudioFeaturesClosingCta() {
  return (
    <section
      className="mt-16 sm:mt-24"
      aria-labelledby="studio-closing-cta-heading"
    >
      <div className="overflow-hidden rounded-3xl border border-[#5271FF]/30 bg-gradient-to-br from-[#5271FF] via-[#4361EE] to-[#3B5BDB] p-8 text-white shadow-xl shadow-[#5271FF]/20 sm:p-12">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 font-mono text-xs font-bold text-white">
              Ready Inside Your Browser
            </span>
            <h2
              id="studio-closing-cta-heading"
              className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-4xl"
            >
              Launch Your Connected AI SEO Workflow Today
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-blue-100 sm:text-base">
              Connect your domain in seconds or start directly with Quick Article mode. Research
              net-new topics, write grounded articles, publish to WordPress in one click, and
              distribute across 10 social channels from one place.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/studio"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-extrabold text-[#3B5BDB] shadow-md transition-all hover:-translate-y-0.5 hover:bg-slate-50"
            >
              <span>Launch Studio</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/tools"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              <span>Browse 100+ Free Tools</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
