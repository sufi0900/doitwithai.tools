"use client";

import React, { useState } from "react";
import { BarChart3, Layers, Radar, Search } from "lucide-react";

type ResearchMode = "competitors" | "entities";

const COMPETITORS = [
  {
    rank: "#1",
    domain: "revopsweekly.com",
    words: "2,180 words",
    headings: "9 H2s",
    gap: "No transparent seat-pricing comparison table",
  },
  {
    rank: "#2",
    domain: "agencyplaybook.io",
    words: "1,740 words",
    headings: "7 H2s",
    gap: "Outdated 2024 screenshots; skips client portal limits",
  },
  {
    rank: "#3",
    domain: "stackcompare.co",
    words: "2,410 words",
    headings: "11 H2s",
    gap: "Missing migration timeline & CRM onboarding checklist",
  },
];

const DRAFT_ADVANTAGES = [
  {
    title: "Direct 40-Word Comparison Verdict",
    detail: "Answers the commercial query upfront so Google AI Overviews and skimmers get immediate clarity.",
  },
  {
    title: "Side-by-Side Seat Pricing & Client Portal Matrix",
    detail: "Closes the exact structural gap missed by the top two ranking results.",
  },
  {
    title: "Step-by-Step CRM Migration Checklist",
    detail: "Adds actionable operational depth with verified, current 2026 platform limits.",
  },
];

const NLP_ENTITIES = [
  { term: "pipeline automation", covered: true, freq: "4×" },
  { term: "client portal", covered: true, freq: "3×" },
  { term: "seat-based pricing", covered: true, freq: "3×" },
  { term: "retainer tracking", covered: true, freq: "2×" },
  { term: "email sequences", covered: true, freq: "4×" },
  { term: "reporting dashboard", covered: true, freq: "2×" },
  { term: "CRM data migration", covered: true, freq: "3×" },
  { term: "onboarding SLA", covered: true, freq: "2×" },
  { term: "Zapier & webhook sync", covered: true, freq: "2×" },
  { term: "multi-brand permissions", covered: false, freq: "Suggested" },
];

export function SerpCompetitorGapSection() {
  const [mode, setMode] = useState<ResearchMode>("competitors");

  return (
    <section
      aria-labelledby="serp-gap-heading"
      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0F172A] sm:p-8 lg:p-10"
    >
      {/* Header + Mode Switch */}
      <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-[#4361EE] dark:text-[#93B4FF]">
            Live Google SERP Intelligence
          </p>
          <h2
            id="serp-gap-heading"
            className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:text-4xl"
          >
            Out-cover what already ranks with{" "}
            <span className="text-[#5271FF] dark:text-[#93B4FF]">
              live competitor &amp; NLP gap analysis
            </span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
            Before drafting a single paragraph, Studio inspects live top-ranking pages to spot
            missing subtopics, outdated benchmarks, and semantic entities—so your article earns its
            place on page one.
          </p>
        </div>

        <div className="inline-flex rounded-2xl border border-slate-200 bg-slate-50 p-1.5 dark:border-slate-800 dark:bg-[#0B1222]">
          <button
            type="button"
            onClick={() => setMode("competitors")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
              mode === "competitors"
                ? "bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
            <span>Competitor Gaps</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("entities")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
              mode === "entities"
                ? "bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            <Radar className="h-4 w-4" aria-hidden="true" />
            <span>NLP Entity Coverage</span>
          </button>
        </div>
      </div>

      {/* Query Context Strip */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-[#0B1120]">
        <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-800 dark:text-slate-200 sm:text-sm">
          <Search className="h-4 w-4 shrink-0 text-[#5271FF]" aria-hidden="true" />
          <span className="font-mono">best crm for small agencies 2026</span>
        </div>
        <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
          US Desktop SERP · Top 10 Analyzed
        </span>
      </div>

      {/* Mode 1: Competitor Gaps */}
      {mode === "competitors" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Top-Ranking Pages Table */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 dark:border-slate-800 dark:bg-[#0B1120] lg:col-span-7">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Current Top-3 Google Results
              </h3>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Structural weaknesses detected
              </span>
            </div>

            <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
              {COMPETITORS.map((comp) => (
                <div key={comp.domain} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-6 w-8 place-items-center rounded-md bg-slate-200/80 font-mono text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {comp.rank}
                      </span>
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {comp.domain}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      {comp.words} · {comp.headings}
                    </span>
                  </div>
                  <p className="mt-1.5 pl-10 text-xs text-slate-600 dark:text-slate-400">
                    <span className="font-semibold text-amber-700 dark:text-amber-400">
                      Gap found:
                    </span>{" "}
                    {comp.gap}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Your Draft Advantage */}
          <div className="rounded-2xl border border-[#5271FF]/30 bg-[#5271FF]/5 p-5 dark:border-[#5271FF]/40 dark:bg-[#5271FF]/10 lg:col-span-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#3B5BDB] dark:text-[#93B4FF]">
              <Layers className="h-4 w-4" aria-hidden="true" />
              <h3>Built Into Your Draft Outline</h3>
            </div>
            <div className="mt-4 space-y-4">
              {DRAFT_ADVANTAGES.map((adv, index) => (
                <div
                  key={adv.title}
                  className="border-l-2 border-[#5271FF] pl-3.5"
                >
                  <p className="font-mono text-[11px] font-semibold text-[#4361EE] dark:text-[#93B4FF]">
                    Advantage 0{index + 1}
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                    {adv.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {adv.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mode 2: NLP Entity Coverage */}
      {mode === "entities" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 dark:border-slate-800 dark:bg-[#0B1120] lg:col-span-7">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Semantic Entities Extracted from Top 10 Pages
              </h3>
              <span className="font-mono text-xs font-bold text-[#3B5BDB] dark:text-[#93B4FF]">
                9 / 10 Covered
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2.5">
              {NLP_ENTITIES.map((entity) => (
                <div
                  key={entity.term}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
                    entity.covered
                      ? "border-[#5271FF]/30 bg-white text-slate-800 dark:border-[#5271FF]/40 dark:bg-[#0F172A] dark:text-slate-100"
                      : "border-dashed border-amber-500/60 bg-amber-500/10 text-amber-800 dark:text-amber-300"
                  }`}
                >
                  <span>{entity.term}</span>
                  <span
                    className={`font-mono text-[11px] ${
                      entity.covered
                        ? "text-[#4361EE] dark:text-[#93B4FF]"
                        : "text-amber-700 dark:text-amber-300"
                    }`}
                  >
                    {entity.freq}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0B1222] lg:col-span-5">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Topical Depth vs. Page-One Average
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Measures how thoroughly your article covers real concepts searchers expect—without
                keyword stuffing.
              </p>

              <div className="mt-5 space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-900 dark:text-white">Your Studio Draft</span>
                    <span className="font-mono text-[#4361EE] dark:text-[#93B4FF]">92%</span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div className="h-full w-[92%] rounded-full bg-[#5271FF]" />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-600 dark:text-slate-400">Top-10 SERP Average</span>
                    <span className="font-mono text-slate-500 dark:text-slate-400">68%</span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div className="h-full w-[68%] rounded-full bg-slate-400 dark:bg-slate-600" />
                  </div>
                </div>
              </div>
            </div>

            <p className="mt-5 border-t border-slate-200 pt-3.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              Live Google SERP &amp; real-time citation verification included on Pro &amp; Agency.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
