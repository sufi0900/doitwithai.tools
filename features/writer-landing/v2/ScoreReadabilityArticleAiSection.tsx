"use client";

import React, { useState } from "react";
import {
  Check,
  CheckCircle2,
  RotateCcw,
  Send,
  Sparkles,
  Table2,
  Undo2,
  Wand2,
} from "lucide-react";

type ArticleAiTarget = "intro" | "table" | "rewrite";

interface ArticleAiScenario {
  id: ArticleAiTarget;
  stepNumber: string;
  pillLabel: string;
  targetLabel: string;
  prompt: string;
  summary: string;
  beforeSnippet?: string;
  afterSnippet: string;
  applyButtonLabel: string;
  appliedBadge: string;
}

const SCENARIOS: ArticleAiScenario[] = [
  {
    id: "intro",
    stepNumber: "01",
    pillLabel: "Improve Intro",
    targetLabel: "Introduction",
    prompt: "Sharpen the intro with a direct 40-word answer lead for Google AI Overviews.",
    summary:
      "Replaces the vague opening with an entity-first lead grounded in topical clusters and verifiable proof.",
    beforeSnippet:
      "Many websites publish blog posts on different keywords without a clear plan. Because of this, search engines often have a hard time understanding what the site is actually about.",
    afterSnippet:
      "A topical map organizes every pillar guide, supporting cluster, and internal link around one core entity—giving Google Search and AI Overviews verifiable proof of subject authority from the very first paragraph.",
    applyButtonLabel: "Apply to Intro",
    appliedBadge: "Intro Updated",
  },
  {
    id: "table",
    stepNumber: "02",
    pillLabel: "Insert Table",
    targetLabel: "After Intro",
    prompt: "Insert a concise comparison table contrasting Traditional SEO vs. AI Overview signals.",
    summary:
      "Builds a clean 3-row semantic HTML table ready to insert directly below your opening section.",
    afterSnippet:
      "3 columns × 3 rows · Opening Structure, Internal Links, and Proof & Schema formatting.",
    applyButtonLabel: "Insert Table Block",
    appliedBadge: "Table Inserted",
  },
  {
    id: "rewrite",
    stepNumber: "03",
    pillLabel: "Rewrite Section",
    targetLabel: "Internal Linking H2",
    prompt: "Rewrite the Internal Linking section with concrete sitemap anchor rules and target counts.",
    summary:
      "Replaces generic linking advice with an actionable blueprint tied to live sitemap URLs and anchor diversity.",
    beforeSnippet:
      "Internal linking is important for SEO. You should add links between your articles whenever it makes sense so users and search engines can find your other pages easily.",
    afterSnippet:
      "Connect every supporting guide back to its parent pillar using descriptive, non-repetitive anchor text pulled directly from your live sitemap. Aim for 4–6 contextual links per 2,000 words so authority flows cleanly to commercial pages.",
    applyButtonLabel: "Replace Section",
    appliedBadge: "Section Rewritten",
  },
];

const COMPARISON_ROWS = [
  {
    signal: "Opening Structure",
    seo: "Keyword-matched H1 + intro",
    aio: "40-word direct answer under every H2",
  },
  {
    signal: "Internal Links",
    seo: "Manual links added after drafting",
    aio: "Verified sitemap cluster anchors auto-mapped",
  },
  {
    signal: "Proof & Format",
    seo: "Long text paragraphs",
    aio: "HTML tables, lists & FAQPage JSON-LD",
  },
];

export function ScoreReadabilityArticleAiSection() {
  const [selectedId, setSelectedId] = useState<ArticleAiTarget>("intro");
  const [applied, setApplied] = useState<Record<ArticleAiTarget, boolean>>({
    intro: true,
    table: false,
    rewrite: false,
  });

  const scenario = SCENARIOS.find((sc) => sc.id === selectedId) ?? SCENARIOS[0];
  const isCurrentApplied = applied[scenario.id];
  const appliedCount = Object.values(applied).filter(Boolean).length;
  const allApplied = appliedCount === SCENARIOS.length;

  const toggleApply = (id: ArticleAiTarget) => {
    setApplied((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const applyAll = () => setApplied({ intro: true, table: true, rewrite: true });
  const resetAll = () => setApplied({ intro: false, table: false, rewrite: false });

  return (
    <section
      aria-labelledby="article-ai-standalone-heading"
      className="rounded-[26px] border border-slate-300/85 bg-white p-6 shadow-[0_20px_54px_-24px_rgba(15,23,42,0.16),0_2px_8px_rgba(15,23,42,0.04)] sm:p-8 lg:p-10 dark:border-white/[0.09] dark:bg-[#0F172A] dark:shadow-[0_26px_68px_-24px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.05)]"
    >
      {/* Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.15em] text-[#4361EE] dark:text-[#93B4FF]">
            Article AI · Surgical Inline Diff Editor
          </p>
          <h2
            id="article-ai-standalone-heading"
            className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:text-4xl"
          >
            Prompt any edit—review the exact diff and apply it in place
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
            Never regenerate a full 2,500-word article just to sharpen one paragraph. Inspect
            targeted before/after revisions for any section, insert structured HTML tables, and
            accept or undo every change in one click.
          </p>
        </div>

        <button
          type="button"
          onClick={allApplied ? resetAll : applyAll}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:border-[#5271FF]/50 hover:text-[#4A6CF7] dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-200 dark:hover:text-[#93B4FF]"
        >
          {allApplied ? (
            <>
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset All Edits</span>
            </>
          ) : (
            <>
              <Wand2 className="h-3.5 w-3.5 text-[#5271FF]" />
              <span>Apply All 3 Edits</span>
            </>
          )}
        </button>
      </div>

      {/* 3 Interactive Scenario Tabs */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {SCENARIOS.map((sc) => {
          const isCurrent = sc.id === selectedId;
          const isDone = applied[sc.id];
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => setSelectedId(sc.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                isCurrent
                  ? "border-[#5271FF] bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
                  : isDone
                    ? "border-emerald-500/35 bg-emerald-500/[0.08] text-emerald-700 dark:text-emerald-300"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-[#5271FF]/45 hover:text-[#4A6CF7] dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-300"
              }`}
            >
              {isDone && !isCurrent ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <span className="font-mono text-[11px] opacity-80">{sc.stepNumber}</span>
              )}
              <span>{sc.pillLabel}</span>
            </button>
          );
        })}

        <span className="ml-auto hidden font-mono text-xs font-semibold text-slate-500 dark:text-slate-400 sm:inline-flex">
          {appliedCount} / 3 Edits Applied
        </span>
      </div>

      {/* Split Live Workbench: Left Plain-Paper Article + Right Inline Diff Copilot */}
      <div className="mt-5 grid grid-cols-1 overflow-hidden rounded-2xl border border-slate-200/95 bg-slate-50/50 dark:border-slate-800 dark:bg-[#0B1222] lg:grid-cols-[minmax(0,1.22fr)_minmax(0,0.88fr)]">
        {/* LEFT: Live Plain-Paper Article Canvas */}
        <div className="flex flex-col border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0D1425] lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between border-b border-slate-200/90 bg-slate-50/90 px-5 py-3 dark:border-slate-800 dark:bg-[#0B101D]">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Live Article Draft · 2,410 words
            </span>
            <span className="font-mono text-xs font-semibold text-[#4361EE] dark:text-[#93B4FF]">
              Target: {scenario.targetLabel}
            </span>
          </div>

          <div className="space-y-4 px-5 py-5 sm:px-7 sm:py-6">
            <h3 className="text-lg font-extrabold leading-snug tracking-tight text-slate-900 dark:text-white sm:text-xl">
              How to Build a Complete Topical Map for SEO &amp; AI Search
            </h3>

            {/* SLOT 1: INTRO PARAGRAPH */}
            <div
              onClick={() => setSelectedId("intro")}
              className={`cursor-pointer rounded-xl border px-4 py-3 transition ${
                selectedId === "intro"
                  ? applied.intro
                    ? "border-emerald-500/45 bg-emerald-500/[0.05] dark:bg-emerald-500/[0.09]"
                    : "border-[#5271FF]/55 bg-[#5271FF]/[0.05] dark:bg-[#5271FF]/[0.1]"
                  : applied.intro
                    ? "border-emerald-500/25 bg-emerald-500/[0.02]"
                    : "border-transparent hover:border-slate-200 dark:hover:border-slate-800"
              }`}
            >
              <div className="mb-1 flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Introduction
                </span>
                {applied.intro && (
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    <Check className="h-3 w-3" /> Improved
                  </span>
                )}
              </div>
              <p className="text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-200">
                {applied.intro ? SCENARIOS[0].afterSnippet : SCENARIOS[0].beforeSnippet}
              </p>
            </div>

            {/* SLOT 2: COMPARISON TABLE */}
            {applied.table ? (
              <div
                onClick={() => setSelectedId("table")}
                className={`cursor-pointer overflow-hidden rounded-xl border bg-white transition dark:bg-[#111B33] ${
                  selectedId === "table"
                    ? "border-emerald-500/50 ring-1 ring-emerald-500/25"
                    : "border-slate-200 dark:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3.5 py-2 dark:border-slate-700 dark:bg-[#0F172A]">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#4361EE] dark:text-[#93B4FF]">
                    <Table2 className="h-3.5 w-3.5" />
                    SEO vs. AI Search Comparison
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    <Check className="h-3 w-3" /> Inserted
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
                        <th className="px-3 py-2 font-bold">Signal</th>
                        <th className="px-3 py-2 font-bold">Traditional SEO</th>
                        <th className="px-3 py-2 font-bold text-[#4361EE] dark:text-[#93B4FF]">
                          AI Overviews
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800 dark:text-slate-200">
                      {COMPARISON_ROWS.map((row) => (
                        <tr key={row.signal}>
                          <td className="px-3 py-2 font-semibold text-slate-900 dark:text-white">
                            {row.signal}
                          </td>
                          <td className="px-3 py-2">{row.seo}</td>
                          <td className="px-3 py-2 font-medium text-slate-900 dark:text-blue-100">
                            {row.aio}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              selectedId === "table" && (
                <div className="rounded-xl border border-dashed border-[#5271FF]/55 bg-[#5271FF]/[0.04] px-4 py-3 text-center text-xs font-semibold text-[#4361EE] dark:bg-[#5271FF]/10 dark:text-[#93B4FF]">
                  Insertion anchor ready — click &ldquo;Insert Table Block&rdquo; to place the
                  comparison table here
                </div>
              )
            )}

            {/* UNTOUCHED MIDDLE SECTION */}
            <div className="space-y-1.5 px-1">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                1. Map Parent Pillars &amp; Supporting Entities
              </h4>
              <p className="text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
                Group every commercial and informational query by search intent before drafting so
                cluster pages reinforce each other instead of cannibalizing rankings.
              </p>
            </div>

            {/* SLOT 3: LOWER SECTION REWRITE */}
            <div
              onClick={() => setSelectedId("rewrite")}
              className={`cursor-pointer rounded-xl border px-4 py-3 transition ${
                selectedId === "rewrite"
                  ? applied.rewrite
                    ? "border-emerald-500/45 bg-emerald-500/[0.05] dark:bg-emerald-500/[0.09]"
                    : "border-[#5271FF]/55 bg-[#5271FF]/[0.05] dark:bg-[#5271FF]/[0.1]"
                  : applied.rewrite
                    ? "border-emerald-500/25 bg-emerald-500/[0.02]"
                    : "border-transparent hover:border-slate-200 dark:hover:border-slate-800"
              }`}
            >
              <div className="mb-1 flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                  2. Internal Linking Architecture
                </h4>
                {applied.rewrite && (
                  <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    <Check className="h-3 w-3" /> Rewritten
                  </span>
                )}
              </div>
              <p className="text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-200">
                {applied.rewrite ? SCENARIOS[2].afterSnippet : SCENARIOS[2].beforeSnippet}
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT: Article AI Copilot & Inline Diff Review Panel */}
        <div className="flex flex-col justify-between bg-slate-50/90 p-5 dark:bg-[#0B1222]">
          <div>
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/30">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                    Article AI Copilot
                  </p>
                  <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
                    Reads full draft, Brand DNA &amp; sitemap
                  </p>
                </div>
              </div>
              <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
                Edit {scenario.stepNumber} / 03
              </span>
            </div>

            <div className="mt-4 space-y-3.5">
              {/* Prompt Instruction */}
              <div className="rounded-xl border border-[#5271FF]/30 bg-[#5271FF]/[0.07] px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-slate-900 dark:bg-[#5271FF]/15 dark:text-white">
                <span className="mr-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#4361EE] dark:text-[#93B4FF]">
                  Prompt:
                </span>
                {scenario.prompt}
              </div>

              {/* Clean Diff Card */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#111B33]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    {isCurrentApplied ? `✓ ${scenario.appliedBadge}` : "Proposed Inline Diff"}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    In-Place Edit
                  </span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {scenario.summary}
                </p>

                {scenario.beforeSnippet && (
                  <div className="mt-3 rounded-lg border border-rose-500/20 bg-rose-500/[0.05] px-3 py-2 text-[11.5px] leading-relaxed text-rose-800/80 line-through dark:bg-rose-500/[0.08] dark:text-rose-200/75">
                    {scenario.beforeSnippet}
                  </div>
                )}

                <div className="mt-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/[0.06] px-3 py-2 text-[12px] leading-relaxed text-slate-800 dark:bg-emerald-500/[0.1] dark:text-emerald-100">
                  {scenario.afterSnippet}
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleApply(scenario.id)}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-bold transition ${
                      isCurrentApplied
                        ? "border border-slate-200 bg-slate-50 text-slate-700 hover:border-rose-500/40 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:text-rose-300"
                        : "bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25 hover:bg-[#4361EE]"
                    }`}
                  >
                    {isCurrentApplied ? (
                      <>
                        <Undo2 className="h-3.5 w-3.5" /> Undo Edit
                      </>
                    ) : (
                      <>
                        <Wand2 className="h-3.5 w-3.5" /> {scenario.applyButtonLabel}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Prompt Bar */}
          <div className="mt-5 flex items-center justify-between gap-2 rounded-xl border border-slate-200/95 bg-white px-3.5 py-2.5 shadow-xs dark:border-slate-700 dark:bg-slate-900">
            <span className="truncate text-xs text-slate-400 dark:text-slate-500">
              Highlight any section to edit, add a table, or tighten tone...
            </span>
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#5271FF] text-white">
              <Send className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
