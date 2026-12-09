"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FileSearch,
  Gauge,
  Globe,
  Layers,
  Search,
  Sparkles,
} from "lucide-react";

type WorkbenchKey = "on-page" | "technical" | "off-page" | "keywords";

const WORKBENCH_META: Record<
  WorkbenchKey,
  {
    label: string;
    shortLabel: string;
    route: string;
    cta: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  "on-page": {
    label: "On-Page SEO",
    shortLabel: "On-Page",
    route: "/studio/on-page",
    cta: "Open On-Page Workbench",
    icon: FileSearch,
  },
  technical: {
    label: "Technical SEO",
    shortLabel: "Technical",
    route: "/studio/technical",
    cta: "Open Technical Workbench",
    icon: Gauge,
  },
  "off-page": {
    label: "Off-Page SEO",
    shortLabel: "Off-Page",
    route: "/studio/off-page",
    cta: "Open Off-Page Workbench",
    icon: Globe,
  },
  keywords: {
    label: "Keywords & Planner",
    shortLabel: "Keywords",
    route: "/studio/keywords",
    cta: "Open Keyword Workspace",
    icon: Layers,
  },
};

const ONPAGE_TOOLS = [
  { id: "analyzer", label: "36-Factor On-Page Analyzer", badge: "94/100" },
  { id: "eeat", label: "E-E-A-T Quality Auditor", badge: "9.4/10" },
  { id: "links", label: "Internal Link Finder", badge: "6 Found" },
  { id: "geo", label: "GEO Citation Readiness", badge: "High Fit" },
  { id: "readability", label: "Readability Scorer", badge: "Grade 8" },
] as const;

const TECHNICAL_TOOLS = [
  { id: "cwv", label: "Core Web Vitals Checker", badge: "All Good" },
  { id: "schema", label: "@graph Schema Builder", badge: "0 Errors" },
  { id: "llms", label: "llms.txt AI Crawler Builder", badge: "2027 Ready" },
  { id: "robots", label: "robots.txt Generator", badge: "Valid" },
  { id: "sitemap", label: "XML Sitemap Builder", badge: "142 URLs" },
  { id: "faq", label: "FAQ Schema Validator", badge: "Passed" },
] as const;

const OFFPAGE_TOOLS = [
  { id: "gap", label: "Competitor Backlink Gap", badge: "18 Gaps" },
  { id: "verify", label: "Backlink Verifier", badge: "200 OK" },
  { id: "mentions", label: "Brand Mentions", badge: "7 Unlinked" },
  { id: "pr", label: "Digital PR Planner", badge: "3 Angles" },
  { id: "outreach", label: "Outreach Email Builder", badge: "Drafted" },
  { id: "anchors", label: "Anchor Text Analyzer", badge: "Natural" },
] as const;

const KEYWORD_ROWS = [
  {
    keyword: "ai content writing studio for seo",
    type: "new-ideas",
    intent: "Commercial",
    kd: 28,
    volume: "4.4k",
    aiOpp: "AI Overview",
    status: "Ready",
  },
  {
    keyword: "36 factor on page seo checklist",
    type: "new-ideas",
    intent: "Informational",
    kd: 19,
    volume: "2.9k",
    aiOpp: "Featured Snippet",
    status: "Queued",
  },
  {
    keyword: "llms.txt generator for ai search",
    type: "new-ideas",
    intent: "Tool",
    kd: 14,
    volume: "6.1k",
    aiOpp: "High Growth",
    status: "Ready",
  },
  {
    keyword: "how to optimize for google ai overviews",
    type: "existing-gaps",
    intent: "Guide",
    kd: 34,
    volume: "9.8k",
    aiOpp: "Pos #6 → #1",
    status: "Refresh",
  },
  {
    keyword: "serp pixel width meta title checker",
    type: "existing-gaps",
    intent: "Tool",
    kd: 22,
    volume: "5.2k",
    aiOpp: "CTR Lift",
    status: "Refresh",
  },
];

export default function HomeSeoWorkbenchSimulator() {
  const [workbench, setWorkbench] = useState<WorkbenchKey>("on-page");
  const [onPageTool, setOnPageTool] =
    useState<(typeof ONPAGE_TOOLS)[number]["id"]>("analyzer");
  const [techTool, setTechTool] =
    useState<(typeof TECHNICAL_TOOLS)[number]["id"]>("cwv");
  const [offPageTool, setOffPageTool] =
    useState<(typeof OFFPAGE_TOOLS)[number]["id"]>("gap");
  const [kwTab, setKwTab] = useState<"new-ideas" | "existing-gaps">("new-ideas");

  const meta = WORKBENCH_META[workbench];

  return (
    <section
      id="studio-seo-ecosystem"
      aria-labelledby="studio-ecosystem-heading"
      className="space-y-8"
    >
      {/* Section Heading */}
      <div className="mx-auto max-w-3xl text-center">
        <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.1em] text-[#4361EE] uppercase dark:text-[#8fa3ff]">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Interactive Studio Simulation · Beyond Content Writing</span>
        </p>
        <h2
          id="studio-ecosystem-heading"
          className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-[38px] lg:leading-[1.15] dark:text-white"
        >
          Inspect the live On-Page, Technical, Off-Page &amp; Keyword workbenches
        </h2>
        <p className="mt-3 text-base leading-relaxed text-slate-700 dark:text-slate-300">
          Switch workbenches below and click individual sub-tools inside the
          left Studio drawer to preview the exact workflows waiting inside your
          workspace.
        </p>
      </div>

      {/* Top Workbench Tabs */}
      <div
        role="tablist"
        aria-label="Studio SEO Workbenches"
        className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-2 rounded-2xl border border-slate-300/90 bg-white/95 p-2 shadow-sm dark:border-slate-800 dark:bg-[#0E1525]"
      >
        {(Object.keys(WORKBENCH_META) as WorkbenchKey[]).map((key) => {
          const item = WORKBENCH_META[key];
          const Icon = item.icon;
          const active = key === workbench;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setWorkbench(key)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all sm:text-sm ${
                active
                  ? "bg-gradient-to-r from-[#5271FF] to-[#3B6EF5] text-white shadow-md shadow-[#5271FF]/25"
                  : "text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{item.label}</span>
              <span className="sm:hidden">{item.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Full-Width Authentic Studio Application Frame */}
      <div className="overflow-hidden rounded-[28px] border border-slate-300/90 bg-white shadow-[0_24px_64px_-24px_rgba(15,23,42,0.18)] dark:border-slate-800 dark:bg-[#0E1525] dark:shadow-[0_28px_72px_-20px_rgba(0,0,0,0.72)]">
        {/* Studio Browser Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/90 bg-slate-50/95 px-5 py-3.5 dark:border-slate-800/90 dark:bg-[#0B1120]">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </div>
            <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-600 dark:border-slate-700/80 dark:bg-[#111827] dark:text-slate-300">
              doitwithai.tools{meta.route}
            </span>
          </div>

          <Link
            href={meta.route}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#5271FF]/12 px-3 py-1.5 text-xs font-bold text-[#4361EE] transition hover:bg-[#5271FF] hover:text-white dark:bg-[#5271FF]/20 dark:text-[#9aabff] dark:hover:bg-[#5271FF] dark:hover:text-white"
          >
            <span>{meta.cta}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* 1. ON-PAGE WORKBENCH */}
        {workbench === "on-page" && (
          <div className="grid lg:grid-cols-12">
            {/* Real Left Sub-Nav Drawer */}
            <aside className="border-b border-slate-200/80 bg-slate-50/60 p-4 lg:col-span-4 lg:border-r lg:border-b-0 xl:col-span-3 dark:border-slate-800/80 dark:bg-[#0B1120]/70">
              <p className="mb-2.5 px-2 text-[10px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                On-Page Engines (5)
              </p>
              <div className="space-y-1.5">
                {ONPAGE_TOOLS.map((tool) => {
                  const active = tool.id === onPageTool;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => setOnPageTool(tool.id)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition ${
                        active
                          ? "bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
                          : "text-slate-700 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800/80"
                      }`}
                    >
                      <span className="truncate">{tool.label}</span>
                      <span
                        className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] ${
                          active
                            ? "bg-white/20 text-white"
                            : "bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                        }`}
                      >
                        {tool.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Right Interactive Stage */}
            <div className="p-5 sm:p-6 lg:col-span-8 xl:col-span-9">
              {/* Simulated URL Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-[#111827]">
                <div className="flex items-center gap-2 font-mono text-xs text-slate-700 dark:text-slate-300">
                  <Search className="h-3.5 w-3.5 text-[#5271FF]" />
                  <span>https://yourbrand.com/guides/ai-seo-strategy</span>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  Audited · 36 Factors Checked
                </span>
              </div>

              <div className="mt-5">
                {onPageTool === "analyzer" && (
                  <div className="grid gap-4 md:grid-cols-12">
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50/90 p-5 text-center md:col-span-4 dark:border-slate-800 dark:bg-[#111827]">
                      <div className="relative flex h-24 w-24 items-center justify-center">
                        <svg viewBox="0 0 80 80" className="h-24 w-24 -rotate-90">
                          <circle
                            cx="40"
                            cy="40"
                            r="33"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="7"
                            className="text-slate-200 dark:text-slate-800"
                          />
                          <circle
                            cx="40"
                            cy="40"
                            r="33"
                            fill="none"
                            stroke="#5271FF"
                            strokeWidth="7"
                            strokeLinecap="round"
                            strokeDasharray="207.3"
                            strokeDashoffset="12.4"
                          />
                        </svg>
                        <span className="absolute text-2xl font-black text-slate-900 dark:text-white">
                          94
                        </span>
                      </div>
                      <p className="mt-2 text-xs font-bold text-slate-900 dark:text-white">
                        On-Page Health Score
                      </p>
                      <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                        33 Passed · 3 Quick Wins
                      </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4 md:col-span-8 dark:border-slate-800 dark:bg-[#111827]">
                      <div className="space-y-2.5 text-xs">
                        {[
                          {
                            check: "Title Pixel Width (568px / 600px)",
                            status: "Passed",
                            ok: true,
                          },
                          {
                            check: "H1 → H2 → H3 Semantic Hierarchy",
                            status: "Passed",
                            ok: true,
                          },
                          {
                            check: "Entity Coverage vs Top 10 SERP (92%)",
                            status: "Strong",
                            ok: true,
                          },
                          {
                            check: "Missing FAQPage Schema on 3 H3 questions",
                            status: "Fix Ready",
                            ok: false,
                          },
                        ].map((row) => (
                          <div
                            key={row.check}
                            className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-[#0B1221]"
                          >
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              {row.check}
                            </span>
                            <span
                              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                row.ok
                                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                  : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                              }`}
                            >
                              {row.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {onPageTool === "eeat" && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {[
                      { pillar: "Experience", score: "9.5/10", note: "Original benchmark data & real workflow examples detected." },
                      { pillar: "Expertise", score: "9.2/10", note: "Verified author bio + topical entity depth across 18 sub-concepts." },
                      { pillar: "Authoritativeness", score: "9.4/10", note: "Primary source citations and structured Person/Organization schema." },
                      { pillar: "Trustworthiness", score: "9.6/10", note: "Updated 2027 timestamps, clear methodology, zero hallucinated stats." },
                    ].map((e) => (
                      <div
                        key={e.pillar}
                        className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4 dark:border-slate-800 dark:bg-[#111827]"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                            {e.pillar}
                          </span>
                          <span className="rounded-full bg-[#5271FF]/15 px-2 py-0.5 text-[11px] font-bold text-[#4361EE] dark:text-[#9aabff]">
                            {e.score}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                          {e.note}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {onPageTool === "links" && (
                  <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50/90 dark:border-slate-800 dark:bg-[#111827]">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase dark:border-slate-800 dark:text-slate-400">
                        <tr>
                          <th className="px-4 py-2.5">Suggested Anchor Text</th>
                          <th className="px-4 py-2.5">Target Sitemap URL</th>
                          <th className="px-4 py-2.5">Relevance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                        {[
                          { anchor: "Core Web Vitals checker", url: "/studio/technical", score: "98%" },
                          { anchor: "E-E-A-T authority framework", url: "/ai-content-writer", score: "95%" },
                          { anchor: "SERP pixel width guide", url: "/tools/meta-length", score: "91%" },
                        ].map((row) => (
                          <tr key={row.url} className="bg-white/70 dark:bg-[#0B1221]/50">
                            <td className="px-4 py-2.5 font-bold text-slate-900 dark:text-white">
                              {row.anchor}
                            </td>
                            <td className="px-4 py-2.5 font-mono text-[11px] text-[#4361EE] dark:text-[#9aabff]">
                              {row.url}
                            </td>
                            <td className="px-4 py-2.5 font-bold text-emerald-600 dark:text-emerald-400">
                              {row.score}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {onPageTool === "geo" && (
                  <div className="rounded-2xl border border-[#5271FF]/30 bg-[#5271FF]/[0.06] p-5 dark:border-[#5271FF]/35 dark:bg-[#111827]">
                    <p className="text-xs font-extrabold text-[#4361EE] uppercase dark:text-[#9aabff]">
                      AI Overview &amp; Perplexity Citation Readiness · 93/100
                    </p>
                    <ul className="mt-3 space-y-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                        Concise 40–55 word direct answers positioned directly below H2s
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                        Comparison tables and factual lists cleanly parseable by LLM crawlers
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                        SpeakableSpecification + Author Entity schema validated
                      </li>
                    </ul>
                  </div>
                )}

                {onPageTool === "readability" && (
                  <div className="grid gap-3 sm:grid-cols-3">
                    {[
                      { label: "Flesch Reading Ease", val: "74 / 100", note: "Clear & scannable" },
                      { label: "Avg Sentence Length", val: "14.2 words", note: "Optimal rhythm" },
                      { label: "Passive Voice", val: "3.1%", note: "Active authority tone" },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4 dark:border-slate-800 dark:bg-[#111827]"
                      >
                        <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                          {stat.label}
                        </p>
                        <p className="mt-1.5 text-xl font-black text-slate-900 dark:text-white">
                          {stat.val}
                        </p>
                        <p className="mt-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                          {stat.note}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 2. TECHNICAL WORKBENCH */}
        {workbench === "technical" && (
          <div className="grid lg:grid-cols-12">
            <aside className="border-b border-slate-200/80 bg-slate-50/60 p-4 lg:col-span-4 lg:border-r lg:border-b-0 xl:col-span-3 dark:border-slate-800/80 dark:bg-[#0B1120]/70">
              <p className="mb-2.5 px-2 text-[10px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Technical Engines (6)
              </p>
              <div className="space-y-1.5">
                {TECHNICAL_TOOLS.map((tool) => {
                  const active = tool.id === techTool;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => setTechTool(tool.id)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition ${
                        active
                          ? "bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
                          : "text-slate-700 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800/80"
                      }`}
                    >
                      <span className="truncate">{tool.label}</span>
                      <span
                        className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] ${
                          active
                            ? "bg-white/20 text-white"
                            : "bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                        }`}
                      >
                        {tool.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </aside>

            <div className="p-5 sm:p-6 lg:col-span-8 xl:col-span-9">
              {techTool === "cwv" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { label: "LCP (Largest Paint)", val: "1.2s", pct: "88%" },
                      { label: "INP (Interaction)", val: "48ms", pct: "94%" },
                      { label: "CLS (Layout Shift)", val: "0.01", pct: "98%" },
                    ].map((v) => (
                      <div
                        key={v.label}
                        className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4 dark:border-slate-800 dark:bg-[#111827]"
                      >
                        <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                          {v.label}
                        </p>
                        <p className="mt-1.5 text-2xl font-black text-slate-900 dark:text-white">
                          {v.val}
                        </p>
                        <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full bg-emerald-500"
                            style={{ width: v.pct }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 text-xs font-bold sm:grid-cols-4">
                    {["HTTPS / HSTS ✓", "Brotli Edge ✓", "Canonical Valid ✓", "Zero Render-Block ✓"].map(
                      (pill) => (
                        <div
                          key={pill}
                          className="rounded-xl border border-emerald-300/70 bg-emerald-50 px-3 py-2 text-center text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                        >
                          {pill}
                        </div>
                      ),
                    )}
                  </div>
                </div>
              )}

              {techTool === "schema" && (
                <div className="rounded-2xl border border-slate-800 bg-[#080D1A] p-5 font-mono text-xs text-blue-200">
                  <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-2 text-[11px] text-emerald-400">
                    <span>Validated JSON-LD @graph Output</span>
                    <span>0 Errors · 0 Warnings</span>
                  </div>
                  <pre className="overflow-x-auto leading-relaxed">
{`{
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "SoftwareApplication", "name": "Do It With AI Studio", "applicationCategory": "BusinessApplication" },
    { "@type": "SpeakableSpecification", "cssSelector": ["h1", ".ai-answer-box"] },
    { "@type": "BreadcrumbList", "itemListElement": ["Home", "Studio", "Technical SEO"] }
  ]
}`}
                  </pre>
                </div>
              )}

              {techTool === "llms" && (
                <div className="rounded-2xl border border-slate-800 bg-[#080D1A] p-5 font-mono text-xs text-slate-200">
                  <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-2 text-[11px] text-[#8fa3ff]">
                    <span>/llms.txt · AI Crawler Discovery Manifest</span>
                    <span>Ready to Deploy</span>
                  </div>
                  <pre className="overflow-x-auto leading-relaxed">
{`# Do It With AI — Official AI Crawler Index
> Authority-first AI Content & SEO Studio for Google and AI Search.

## Primary Workbenches
- [AI Content Writer](/ai-content-writer): Brand DNA & E-E-A-T authoring
- [On-Page SEO](/studio/on-page): 36-factor URL & SERP pixel audits
- [Technical SEO](/studio/technical): Core Web Vitals, @graph & llms.txt`}
                  </pre>
                </div>
              )}

              {(techTool === "robots" ||
                techTool === "sitemap" ||
                techTool === "faq") && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-5 dark:border-slate-800 dark:bg-[#111827]">
                  <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                    {TECHNICAL_TOOLS.find((t) => t.id === techTool)?.label} — Ready
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    Generate, validate, and export production-ready crawl directives,
                    XML sitemaps, and rich FAQPage structured data synced with your
                    active domain inside `/studio/technical`.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. OFF-PAGE WORKBENCH */}
        {workbench === "off-page" && (
          <div className="grid lg:grid-cols-12">
            <aside className="border-b border-slate-200/80 bg-slate-50/60 p-4 lg:col-span-4 lg:border-r lg:border-b-0 xl:col-span-3 dark:border-slate-800/80 dark:bg-[#0B1120]/70">
              <p className="mb-2.5 px-2 text-[10px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Off-Page Engines (6)
              </p>
              <div className="space-y-1.5">
                {OFFPAGE_TOOLS.map((tool) => {
                  const active = tool.id === offPageTool;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => setOffPageTool(tool.id)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition ${
                        active
                          ? "bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
                          : "text-slate-700 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800/80"
                      }`}
                    >
                      <span className="truncate">{tool.label}</span>
                      <span
                        className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] ${
                          active
                            ? "bg-white/20 text-white"
                            : "bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                        }`}
                      >
                        {tool.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </aside>

            <div className="p-5 sm:p-6 lg:col-span-8 xl:col-span-9">
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50/90 dark:border-slate-800 dark:bg-[#111827]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase dark:border-slate-800 dark:text-slate-400">
                    <tr>
                      <th className="px-4 py-3">Authority Domain / Opportunity</th>
                      <th className="px-4 py-3">DR</th>
                      <th className="px-4 py-3">Signal Type</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                    {[
                      { domain: "searchenginejournal.com", dr: "91", type: "Competitor Citation Gap", status: "Pitch Ready" },
                      { domain: "indiehackers.com/post", dr: "83", type: "Unlinked Brand Mention", status: "Quick Win" },
                      { domain: "producthunt.com/stories", dr: "90", type: "Digital PR Benchmark", status: "Outreach Queued" },
                      { domain: "contentmarketinginstitute.com", dr: "87", type: "Original Study Reference", status: "High Impact" },
                    ].map((row) => (
                      <tr key={row.domain} className="bg-white/75 dark:bg-[#0B1221]/50">
                        <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                          {row.domain}
                        </td>
                        <td className="px-4 py-3 font-mono font-bold text-[#4361EE] dark:text-[#9aabff]">
                          {row.dr}
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                          {row.type}
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 4. KEYWORDS & PLANNER WORKBENCH */}
        {workbench === "keywords" && (
          <div className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-[#111827]">
                {[
                  { id: "new-ideas" as const, label: "New Keyword Ideas (3)" },
                  { id: "existing-gaps" as const, label: "Existing Ranking Gaps (2)" },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setKwTab(t.id)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                      kwTab === t.id
                        ? "bg-[#5271FF] text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Click any keyword to launch a Brand-DNA brief
              </span>
            </div>

            <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50/90 dark:border-slate-800 dark:bg-[#111827]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase dark:border-slate-800 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Target Keyword</th>
                    <th className="px-4 py-3">Intent</th>
                    <th className="px-4 py-3">Volume</th>
                    <th className="px-4 py-3">KD</th>
                    <th className="px-4 py-3">SERP / AI Opportunity</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                  {KEYWORD_ROWS.filter((r) => r.type === kwTab).map((row) => (
                    <tr key={row.keyword} className="bg-white/80 dark:bg-[#0B1221]/50">
                      <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                        {row.keyword}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {row.intent}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-slate-700 dark:text-slate-300">
                        {row.volume}
                      </td>
                      <td className="px-4 py-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {row.kd}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-[#5271FF]/12 px-2.5 py-0.5 text-[10px] font-bold text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#9aabff]">
                          {row.aiOpp}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/studio/writer?keyword=${encodeURIComponent(row.keyword)}`}
                          className="inline-flex items-center gap-1 font-bold text-[#4361EE] hover:underline dark:text-[#9aabff]"
                        >
                          <span>Write Brief</span>
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
