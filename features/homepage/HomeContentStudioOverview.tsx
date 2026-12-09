"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Database,
  FileText,
  Globe,
  Send,
  Sparkles,
} from "lucide-react";

type StageId = "brand-dna" | "eeat-draft" | "serp-geo" | "publish";

const STAGES: {
  id: StageId;
  step: string;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "brand-dna",
    step: "01",
    label: "Sync Brand DNA",
    desc: "Pull voice, product facts, proof points, and live sitemap URLs into every draft automatically.",
    icon: Database,
  },
  {
    id: "eeat-draft",
    step: "02",
    label: "Write E-E-A-T Drafts",
    desc: "Generate structured authority articles scored live on 90-pt Core SEO + 10-pt E-E-A-T signals.",
    icon: FileText,
  },
  {
    id: "serp-geo",
    step: "03",
    label: "SERP & AI Citations",
    desc: "Validate pixel-exact titles, 40-word AI Overview answer blocks, and entity coverage before export.",
    icon: Globe,
  },
  {
    id: "publish",
    step: "04",
    label: "1-Click Publish & Repurpose",
    desc: "Ship clean HTML/Markdown, JSON-LD schema, email digests, and 10+ social assets from one brief.",
    icon: Send,
  },
];

export default function HomeContentStudioOverview() {
  const [activeStage, setActiveStage] = useState<StageId>("eeat-draft");

  return (
    <section
      id="content-writing-studio"
      aria-labelledby="home-content-studio-heading"
      className="space-y-8"
    >
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.1em] text-[#4361EE] uppercase dark:text-[#8fa3ff]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Flagship AI Content Writing Studio</span>
          </p>
          <h2
            id="home-content-studio-heading"
            className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-[38px] lg:leading-[1.15] dark:text-white"
          >
            From Brand DNA to E-E-A-T authority articles — in one visual Studio
          </h2>
        </div>

        <Link
          href="/ai-content-writer"
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-gradient-to-r from-[#5271FF] to-[#3B6EF5] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#5271FF]/25 transition hover:opacity-95 active:scale-[0.98] lg:self-auto"
        >
          <span>Explore AI Content Writer Studio</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Unified Visual Studio Container */}
      <div className="relative overflow-hidden rounded-[28px] border border-slate-300/90 bg-white shadow-[0_24px_64px_-24px_rgba(15,23,42,0.16)] dark:border-slate-800 dark:bg-[#0E1525] dark:shadow-[0_28px_72px_-20px_rgba(0,0,0,0.72)]">
        {/* Top Window Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/90 bg-slate-50/95 px-5 py-3.5 dark:border-slate-800/90 dark:bg-[#0B1120]">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </div>
            <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-600 dark:border-slate-700/80 dark:bg-[#111827] dark:text-slate-300">
              doitwithai.tools/studio/writer
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-bold">
            <span className="rounded-full bg-[#5271FF]/12 px-2.5 py-1 text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#9aabff]">
              Brand DNA Synced
            </span>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-emerald-700 dark:text-emerald-300">
              SEO 94/100 · E-E-A-T 9.4/10
            </span>
          </div>
        </div>

        {/* Split Stage */}
        <div className="grid lg:grid-cols-12">
          {/* Left: 4-Stage Interactive Pipeline Selector */}
          <div className="border-b border-slate-200/80 bg-slate-50/50 p-5 sm:p-6 lg:col-span-4 lg:border-r lg:border-b-0 dark:border-slate-800/80 dark:bg-[#0B1120]/60">
            <p className="mb-3 text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Click a stage to inspect
            </p>
            <div className="space-y-2.5">
              {STAGES.map((stage) => {
                const Icon = stage.icon;
                const isActive = stage.id === activeStage;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setActiveStage(stage.id)}
                    className={`w-full rounded-2xl border p-4 text-left transition-all ${
                      isActive
                        ? "border-[#5271FF]/70 bg-white shadow-sm ring-1 ring-[#5271FF]/20 dark:border-[#5271FF]/60 dark:bg-[#111827]"
                        : "border-transparent bg-transparent hover:border-slate-200 hover:bg-white/70 dark:hover:border-slate-800 dark:hover:bg-[#111827]/60"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          isActive
                            ? "bg-gradient-to-br from-[#5271FF] to-[#3B6EF5] text-white shadow-sm shadow-[#5271FF]/30"
                            : "bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <span className="font-mono text-[10px] font-bold text-[#4361EE] dark:text-[#9aabff]">
                          STEP {stage.step}
                        </span>
                        <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                          {stage.label}
                        </p>
                      </div>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {stage.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Live Unified Studio Canvas */}
          <div className="p-5 sm:p-7 lg:col-span-8">
            {/* Stage 1: Brand DNA */}
            {activeStage === "brand-dna" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold tracking-wide text-slate-900 uppercase dark:text-white">
                    Active Brand DNA Profile · Synced Across All Drafts
                  </span>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    142 Sitemap URLs Indexed
                  </span>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4 dark:border-slate-800 dark:bg-[#111827]">
                    <p className="text-[11px] font-bold text-[#4361EE] uppercase dark:text-[#9aabff]">
                      Voice &amp; Authority Rules
                    </p>
                    <ul className="mt-2.5 space-y-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                        Direct, data-backed tone — zero filler intros
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                        First-hand product metrics &amp; real screenshots
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                        40-word answer box under every core H2
                      </li>
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4 dark:border-slate-800 dark:bg-[#111827]">
                    <p className="text-[11px] font-bold text-[#4361EE] uppercase dark:text-[#9aabff]">
                      Auto-Injected Internal Links
                    </p>
                    <div className="mt-2.5 space-y-2 font-mono text-[11px]">
                      {[
                        "/studio/on-page → 36-factor URL audit",
                        "/studio/technical → Core Web Vitals & Schema",
                        "/tools/meta-length → SERP pixel checker",
                      ].map((row) => (
                        <div
                          key={row}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-700 dark:border-slate-700/80 dark:bg-[#0B1221] dark:text-slate-300"
                        >
                          {row}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Stage 2: E-E-A-T Draft Editor */}
            {activeStage === "eeat-draft" && (
              <div className="grid gap-4 xl:grid-cols-12">
                {/* Editor Document Mockup */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-5 xl:col-span-7 dark:border-slate-800 dark:bg-[#111827]">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      H1 · Authority Guide Draft
                    </span>
                    <span className="rounded-md bg-[#5271FF]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#4361EE] dark:text-[#9aabff]">
                      2,480 words · Grade 8
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-extrabold text-slate-900 dark:text-white">
                    How to Optimize Content for Google &amp; AI Overviews in 2027
                  </h3>
                  <div className="mt-3 rounded-xl border border-[#5271FF]/30 bg-[#5271FF]/[0.07] p-3 text-xs leading-relaxed text-slate-700 dark:border-[#5271FF]/35 dark:bg-[#5271FF]/10 dark:text-slate-200">
                    <span className="mb-1 inline-block rounded bg-[#5271FF] px-1.5 py-0.5 text-[9px] font-bold text-white uppercase">
                      AI Citation Answer Box
                    </span>
                    <p>
                      Pages that pair semantic H2 answer blocks with validated
                      JSON-LD `@graph` schema and verified first-party metrics
                      earn 3.2× more AI Overview citations than generic long-form
                      drafts.
                    </p>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] font-bold">
                    {[
                      "Entity: E-E-A-T ✓",
                      "Entity: JSON-LD @graph ✓",
                      "Entity: SERP Pixel Width ✓",
                      "Internal Links: 6 ✓",
                    ].map((chip) => (
                      <span
                        key={chip}
                        className="rounded-md border border-emerald-300/70 bg-emerald-50 px-2 py-0.5 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Live Score Sidebar */}
                <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/90 p-5 xl:col-span-5 dark:border-slate-800 dark:bg-[#111827]">
                  <div>
                    <span className="text-xs font-bold text-slate-500 uppercase dark:text-slate-400">
                      Live Studio Scoring
                    </span>
                    <div className="mt-4 flex items-center gap-4">
                      <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
                        <svg viewBox="0 0 80 80" className="h-20 w-20 -rotate-90">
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
                        <span className="absolute text-lg font-black text-slate-900 dark:text-white">
                          94
                        </span>
                      </div>
                      <div className="space-y-1.5 text-xs">
                        <p className="font-bold text-slate-900 dark:text-white">
                          Core SEO: 85 / 90
                        </p>
                        <p className="font-bold text-emerald-600 dark:text-emerald-400">
                          E-E-A-T Proof: 9 / 10
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Ready for Google &amp; AI Search
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 border-t border-slate-200 pt-3 text-[11px] font-semibold dark:border-slate-800">
                    <div className="flex justify-between text-slate-700 dark:text-slate-300">
                      <span>Readability</span>
                      <span className="text-emerald-600 dark:text-emerald-400">
                        Optimal (74)
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-700 dark:text-slate-300">
                      <span>Keyword Cannibalization</span>
                      <span className="text-emerald-600 dark:text-emerald-400">
                        None Detected
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Stage 3: SERP & AI Citations */}
            {activeStage === "serp-geo" && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-[#111827]">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-slate-500 dark:text-slate-400">
                      Google Desktop SERP Pixel Preview
                    </span>
                    <span className="text-emerald-600 dark:text-emerald-400">
                      Title: 568px / 600px · Meta: 152 chars
                    </span>
                  </div>
                  <div className="mt-3 space-y-1">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      https://doitwithai.tools › guides › ai-overview-seo
                    </p>
                    <p className="text-base font-bold text-[#1a0dab] dark:text-[#8ab4f8]">
                      AI Studio to Write Authority Content and Win SEO | Do It
                      With AI
                    </p>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      Meet the authority-first AI Studio built for 2027. Sync
                      your Brand DNA to write E-E-A-T content that ranks on
                      Google and earns AI citations.
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    { engine: "Google AI Overviews", status: "Citation Ready · 94%" },
                    { engine: "Perplexity Search", status: "Structured Facts ✓" },
                    { engine: "ChatGPT Search", status: "Entity Grounded ✓" },
                  ].map((item) => (
                    <div
                      key={item.engine}
                      className="rounded-xl border border-slate-200 bg-slate-50/90 p-3.5 dark:border-slate-800 dark:bg-[#111827]"
                    >
                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                        {item.engine}
                      </p>
                      <p className="mt-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                        {item.status}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Stage 4: 1-Click Publish & Repurpose */}
            {activeStage === "publish" && (
              <div className="grid gap-3.5 sm:grid-cols-2">
                {[
                  {
                    title: "Clean HTML / Markdown + JSON-LD",
                    detail: "Copy semantic markup with Article + FAQPage schema embedded.",
                    tag: "CMS Ready",
                  },
                  {
                    title: "10-Channel Social Pack",
                    detail: "LinkedIn carousel, X thread, YouTube script, and Reddit teardown.",
                    tag: "Social Studio",
                  },
                  {
                    title: "Newsletter Email Digest",
                    detail: "Subject line variants, preview text, and CTA block synced to Brand DNA.",
                    tag: "Email Studio",
                  },
                  {
                    title: "Saved to Brand Vault",
                    detail: "Indexed automatically for future internal linking and Do It AI queries.",
                    tag: "Vault Sync",
                  },
                ].map((box) => (
                  <div
                    key={box.title}
                    className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4 dark:border-slate-800 dark:bg-[#111827]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                        {box.title}
                      </p>
                      <span className="rounded-full bg-[#5271FF]/12 px-2 py-0.5 text-[10px] font-bold text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#9aabff]">
                        {box.tag}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {box.detail}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
