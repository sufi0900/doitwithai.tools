"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  FileCheck2,
  Globe,
  Send,
  Sparkles,
  XCircle,
} from "lucide-react";

const WORKFLOW_STEPS = [
  {
    id: "sync",
    number: "01",
    shortLabel: "Sync Brand DNA",
    title: "Connect your website, Brand DNA, and author authority once",
    description:
      "Import your live sitemap, product offers, tone of voice, and author credentials so the Studio already knows your business before you write a single word.",
    href: "/studio",
    cta: "Connect Your Site Free",
    Icon: Globe,
    genericPitfall:
      "Re-pasting brand context, URLs, and tone instructions into every blank AI chat tab.",
    studioAdvantage:
      "Automatic Brand DNA profile + live sitemap URLs woven into every brief, draft, and post.",
    highlights: [
      "Live sitemap URL indexing",
      "Author E-E-A-T profile memory",
      "Consistent brand tone & offers",
    ],
  },
  {
    id: "research",
    number: "02",
    shortLabel: "Research & Audit",
    title: "Uncover real search intent and live SERP gaps before drafting",
    description:
      "Cluster low-competition keywords, inspect competitor headings, and run live On-Page & Technical SEO audits so every topic starts with verifiable search demand.",
    href: "/studio",
    cta: "Open SEO Workbenches",
    Icon: Compass,
    genericPitfall:
      "Guessing article angles from static LLM memory with outdated or fabricated search data.",
    studioAdvantage:
      "Live SERP research, People Also Ask extraction, and 36-factor URL audits in one workspace.",
    highlights: [
      "Keyword clustering & intent",
      "Live SERP & PAA breakdown",
      "Technical & schema checks",
    ],
  },
  {
    id: "write",
    number: "03",
    shortLabel: "Write & Score",
    title: "Draft E-E-A-T articles with live scoring, visuals, and human review",
    description:
      "Turn your brief into a structured, publish-ready draft scored on a 90-point Core SEO + 10-point E-E-A-T rubric—complete with AI photography, SVG infographics, and inline diffs.",
    href: "/ai-content-writer",
    cta: "Try AI Content Writer",
    Icon: FileCheck2,
    genericPitfall:
      "Generic 1-click AI drafts that fail E-E-A-T checks, lack visuals, and need heavy rewriting.",
    studioAdvantage:
      "Real-time SEO + E-E-A-T score, realistic AI visuals, and 1-click Article AI revision diffs.",
    highlights: [
      "90-pt SEO + 10-pt E-E-A-T score",
      "AI photos & editable SVG charts",
      "Desktop & mobile SERP previews",
    ],
  },
  {
    id: "distribute",
    number: "04",
    shortLabel: "Publish Everywhere",
    title: "Export clean assets and repurpose across 10+ channels in one click",
    description:
      "Publish clean HTML or Markdown with validated metadata and schema, then spin up LinkedIn posts, X threads, YouTube/TikTok scripts, and newsletters grounded in the same source.",
    href: "/studio",
    cta: "Launch Distribution Studio",
    Icon: Send,
    genericPitfall:
      "Leaving great articles buried on your blog because social repurposing takes hours of manual work.",
    studioAdvantage:
      "1-click multi-channel kits that keep your claims, stats, and brand voice aligned everywhere.",
    highlights: [
      "10+ social & video formats",
      "Clean HTML, Markdown & Docs export",
      "Zero copy-paste drift across channels",
    ],
  },
];

export default function HomeAuthorityWorkflow() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = WORKFLOW_STEPS[activeIndex];
  const ActiveIcon = current.Icon;

  return (
    <section
      id="authority-workflow"
      aria-labelledby="authority-workflow-title"
      className="relative border-b border-slate-200/90 bg-white py-16 sm:py-20 lg:py-24 dark:border-slate-800/80 dark:bg-[#0B1221]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Header */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.1em] text-[#4361EE] uppercase dark:text-[#8fa3ff]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>The Authority-First Workflow</span>
          </p>
          <h2
            id="authority-workflow-title"
            className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-[36px] lg:leading-[1.15] dark:text-white"
          >
            From Brand DNA to multi-channel authority in four connected steps
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-700 dark:text-slate-300">
            Generic AI tools stop at a rough draft. Do It With AI connects your site
            context, live search signals, human review, and distribution into one
            repeatable system.
          </p>
        </div>

        {/* 4-Step Selector Bar */}
        <div
          role="tablist"
          aria-label="Authority-first workflow steps"
          className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {WORKFLOW_STEPS.map((step, idx) => {
            const StepIcon = step.Icon;
            const isActive = idx === activeIndex;
            return (
              <button
                key={step.id}
                type="button"
                role="tab"
                id={`workflow-tab-${step.id}`}
                aria-selected={isActive}
                aria-controls={`workflow-panel-${step.id}`}
                onClick={() => setActiveIndex(idx)}
                className={`group flex items-center gap-3.5 rounded-2xl border p-4 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5271FF] ${
                  isActive
                    ? "border-[#5271FF] bg-[#5271FF]/[0.07] shadow-[0_12px_28px_-14px_rgba(82,113,255,0.38)] dark:border-[#5271FF]/80 dark:bg-[#5271FF]/15"
                    : "border-slate-300/90 bg-slate-50/70 hover:border-slate-400 hover:bg-white dark:border-slate-800 dark:bg-[#111827] dark:hover:border-slate-700"
                }`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
                    isActive
                      ? "bg-[#5271FF] text-white shadow-sm"
                      : "bg-white text-slate-700 ring-1 ring-slate-200 dark:bg-[#0B1221] dark:text-slate-300 dark:ring-slate-700"
                  }`}
                >
                  <StepIcon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span
                    className={`block font-mono text-[11px] font-bold tracking-wider uppercase ${
                      isActive
                        ? "text-[#4361EE] dark:text-[#9aabff]"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    Step {step.number}
                  </span>
                  <span className="mt-0.5 block truncate text-sm font-bold text-slate-900 dark:text-white">
                    {step.shortLabel}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Step Detail & Contrast Panel */}
        <div
          id={`workflow-panel-${current.id}`}
          role="tabpanel"
          aria-labelledby={`workflow-tab-${current.id}`}
          className="mt-6 rounded-3xl border border-slate-300/90 bg-[#f6f9fe] p-6 shadow-[0_18px_48px_-22px_rgba(15,23,42,0.18)] sm:p-8 lg:p-10 dark:border-slate-800 dark:bg-[#111827] dark:shadow-[0_22px_50px_-24px_rgba(0,0,0,0.7)]"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-xs font-bold text-[#4361EE] dark:border-[#5271FF]/40 dark:bg-[#5271FF]/20 dark:text-[#a8b8ff]">
                <ActiveIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  Step {current.number} · {current.shortLabel}
                </span>
              </div>

              <h3 className="mt-4 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                {current.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
                {current.description}
              </p>

              <ul className="mt-5 flex flex-wrap gap-2.5">
                {current.highlights.map((item) => (
                  <li
                    key={item}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300/90 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-[#0B1221] dark:text-slate-200"
                  >
                    <CheckCircle2
                      className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6">
                <Link
                  href={current.href}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#3B6EF5] px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-[#2E5CE0]"
                >
                  <span>{current.cta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Right Contrast Cards: Generic AI vs. Authority-First Studio */}
            <div className="space-y-4 lg:col-span-6">
              <div className="rounded-2xl border border-rose-200/90 bg-white p-5 shadow-xs dark:border-rose-500/25 dark:bg-[#0B1221]">
                <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-rose-700 uppercase dark:text-rose-400">
                  <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Generic Blank AI Prompt</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {current.genericPitfall}
                </p>
              </div>

              <div className="rounded-2xl border border-[#5271FF]/45 bg-white p-5 shadow-[0_12px_28px_-14px_rgba(82,113,255,0.28)] dark:border-[#5271FF]/50 dark:bg-[#0E172C]">
                <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-[#4361EE] uppercase dark:text-[#9aabff]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Do It With AI Studio</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed font-medium text-slate-900 dark:text-slate-100">
                  {current.studioAdvantage}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
