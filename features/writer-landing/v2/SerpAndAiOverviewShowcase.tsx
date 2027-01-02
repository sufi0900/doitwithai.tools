"use client";

import React, { useState } from "react";
import { CheckCircle2, ChevronDown, Link2, Search, Sparkles } from "lucide-react";

type ShowcaseTab = "google-serp" | "ai-overview";

export function SerpAndAiOverviewShowcase() {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>("google-serp");

  return (
    <section aria-labelledby="serp-aio-heading" className="my-14 sm:my-20">
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#4A6CF7] dark:text-[#93B4FF]">
          <Sparkles className="h-3.5 w-3.5" />
          Dual-Channel Search Visibility
        </span>
        <h2
          id="serp-aio-heading"
          className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
        >
          Built to win both the{" "}
          <span className="text-[#5271FF] dark:text-[#93B4FF]">#1 Google Result</span> and{" "}
          <span className="text-[#5271FF] dark:text-[#93B4FF]">AI Overviews</span>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
          Click either view below to see how Studio lifts organic CTR and authority—pairing
          pixel-validated meta tags and rich sitelinks with 40-word answer blocks built for Google
          AI Overviews.
        </p>

        {/* Manual 2-Tab Switcher */}
        <div className="mt-6 inline-flex rounded-2xl border border-slate-300/80 bg-white p-1.5 shadow-sm dark:border-slate-800 dark:bg-[#0D1526]">
          <button
            type="button"
            onClick={() => setActiveTab("google-serp")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
              activeTab === "google-serp"
                ? "bg-[#5271FF] text-white shadow-md shadow-[#5271FF]/25"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            <Search className="h-3.5 w-3.5" />
            Google Search (#1 Result)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("ai-overview")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
              activeTab === "ai-overview"
                ? "bg-[#5271FF] text-white shadow-md shadow-[#5271FF]/25"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Google AI Overview
          </button>
        </div>
      </div>

      {/* Authentic Google Search Browser Frame */}
      <div className="mx-auto mt-8 max-w-4xl overflow-hidden rounded-[22px] border border-slate-300/85 bg-white shadow-[0_24px_60px_-18px_rgba(15,23,42,0.16),0_4px_16px_-4px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/[0.04] dark:border-slate-800 dark:bg-[#0E1628] dark:shadow-[0_28px_80px_-20px_rgba(0,0,0,0.6)] dark:ring-white/[0.03]">
        <div className="border-b border-slate-200 bg-slate-50/90 px-5 py-4 dark:border-slate-800 dark:bg-[#0B1120]">
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-xl font-extrabold tracking-tight" aria-label="Google">
              <span className="text-[#4285F4]">G</span>
              <span className="text-[#EA4335]">o</span>
              <span className="text-[#FBBC05]">o</span>
              <span className="text-[#4285F4]">g</span>
              <span className="text-[#34A853]">l</span>
              <span className="text-[#EA4335]">e</span>
            </span>
            <div className="flex flex-1 items-center justify-between rounded-full border border-slate-300/80 bg-white px-4 py-2 text-xs font-medium text-slate-800 shadow-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 sm:text-sm">
              <span>
                {activeTab === "google-serp"
                  ? "how to build a topical map for seo in 2027"
                  : "how to structure articles for google ai overviews"}
              </span>
              <Search className="h-4 w-4 shrink-0 text-[#5271FF]" />
            </div>
          </div>

          <div className="mt-3 flex gap-5 pl-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span className="border-b-2 border-[#5271FF] pb-1.5 text-[#4A6CF7] dark:text-[#93B4FF]">
              All
            </span>
            <span>Images</span>
            <span>Videos</span>
            <span>News</span>
            <span className="hidden sm:inline">More</span>
          </div>
        </div>

        {/* TAB 1: GOOGLE SEARCH #1 ORGANIC RESULT */}
        {activeTab === "google-serp" && (
          <div className="p-5 sm:p-8">
            <div className="relative rounded-2xl border-2 border-[#5271FF] bg-[#5271FF]/[0.05] p-5 shadow-lg shadow-[#5271FF]/12 dark:bg-[#5271FF]/[0.08]">
              <span className="absolute -top-3.5 right-4 inline-flex items-center gap-1.5 rounded-full bg-[#5271FF] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-md shadow-[#5271FF]/30">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Your Brand Ranks Here · #1
              </span>

              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-[#5271FF] text-xs font-extrabold text-white">
                  YB
                </span>
                <div className="text-xs leading-tight">
                  <p className="font-bold text-slate-900 dark:text-white">YourBrand</p>
                  <p className="text-slate-500 dark:text-slate-400">
                    https://yourbrand.com › guides › topical-map-seo-2027
                  </p>
                </div>
              </div>

              <h3 className="mt-2.5 text-lg font-bold leading-snug text-[#1a0dab] dark:text-[#8ab4f8] sm:text-xl">
                How to Build a Complete Topical Map for SEO &amp; AI Search (2027 Guide)
              </h3>
              <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-700 dark:text-slate-300 sm:text-sm">
                Learn the exact 5-step topical map workflow: cluster commercial &amp; informational
                entities, connect real sitemap internal links, and publish citation-ready guides
                with validated JSON-LD schema.
              </p>

              <div className="mt-3.5 flex flex-wrap gap-2">
                {[
                  "Entity Cluster Blueprint",
                  "Internal Linking Matrix",
                  "FAQPage Schema Checklist",
                  "Free Template",
                ].map((link) => (
                  <span
                    key={link}
                    className="rounded-lg border border-[#5271FF]/30 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#4A6CF7] shadow-2xs dark:bg-slate-900 dark:text-[#93B4FF]"
                  >
                    {link}
                  </span>
                ))}
              </div>
            </div>

            {/* High-Contrast Competitor Result Placeholders (Crisp in Light & Dark Mode) */}
            <div className="mt-6 space-y-5 px-2" aria-hidden="true">
              {[1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="space-y-2 border-t border-slate-200/80 pt-4 first:border-t-0 first:pt-0 dark:border-slate-800/80"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="h-6 w-6 rounded-full bg-slate-300/85 dark:bg-slate-700/80" />
                    <div className="space-y-1">
                      <div className="h-2.5 w-28 rounded-full bg-slate-300/90 dark:bg-slate-700/85" />
                      <div className="h-2 w-48 rounded-full bg-slate-200 dark:bg-slate-800" />
                    </div>
                  </div>
                  <div className="h-4 w-3/4 rounded-md bg-[#5271FF]/30 dark:bg-[#5271FF]/35" />
                  <div className="space-y-1.5">
                    <div className="h-3 w-full rounded bg-slate-300/75 dark:bg-slate-700/70" />
                    <div className="h-3 w-5/6 rounded bg-slate-200/95 dark:bg-slate-800/85" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: AUTHENTIC GOOGLE AI OVERVIEW LAYOUT */}
        {activeTab === "ai-overview" && (
          <div className="p-5 sm:p-8">
            <div className="relative rounded-2xl border border-[#5271FF]/45 bg-gradient-to-b from-[#EEF2FF]/90 via-white to-white p-5 shadow-md dark:border-[#5271FF]/50 dark:from-[#131F3D] dark:via-[#0F172A] dark:to-[#0E1628]">
              <span className="absolute -top-3.5 right-4 inline-flex items-center gap-1.5 rounded-full bg-[#5271FF] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-md shadow-[#5271FF]/30">
                <Sparkles className="h-3.5 w-3.5" />
                Your Answer Cited Here
              </span>

              {/* Google AI Overview Sparkle Header */}
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5 text-[#5271FF]"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 2L14.4 8.6L21 11L14.4 13.4L12 20L9.6 13.4L3 11L9.6 8.6L12 2Z" />
                </svg>
                <span>AI Overview</span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_0.85fr]">
                {/* Left: Authentic Google AI Overview Prose + Inline Link Pills */}
                <div className="space-y-3 text-xs leading-relaxed text-slate-800 dark:text-slate-200 sm:text-[13.5px]">
                  <p>
                    Structuring articles for <strong>Google AI Overviews</strong> requires answering
                    the core query in the first 40 words under each H2, grounding claims in verified
                    entities, and pairing clean internal links with valid{" "}
                    <strong>FAQPage</strong> and <strong>Article</strong> schema{" "}
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#5271FF]/15 align-middle text-[#4A6CF7] dark:text-[#93B4FF]">
                      <Link2 className="h-3 w-3" />
                    </span>
                    .
                  </p>

                  <p className="font-bold text-slate-900 dark:text-white">
                    Key structural signals AI Overviews extract:
                  </p>

                  <ul className="list-disc space-y-2 pl-4 text-slate-700 dark:text-slate-300">
                    <li>
                      <strong>Direct 40-word answer blocks:</strong> Place a crisp definition or
                      step summary immediately beneath each H2 heading{" "}
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#5271FF]/15 align-middle text-[#4A6CF7] dark:text-[#93B4FF]">
                        <Link2 className="h-2.5 w-2.5" />
                      </span>
                      .
                    </li>
                    <li>
                      <strong>Scannable comparison tables &amp; lists:</strong> Structured tables
                      and concise bullet steps outperform walls of prose in AI synthesis.
                    </li>
                    <li>
                      <strong>Topical sitemap reinforcement:</strong> Linking related cluster
                      guides confirms domain-level authority on the entity.
                    </li>
                  </ul>

                  {/* Authentic Google "Show more" Pill */}
                  <div className="pt-2">
                    <div className="flex w-full items-center justify-center gap-1.5 rounded-full border border-slate-300/80 bg-white py-2 text-xs font-semibold text-slate-700 shadow-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                      <span>Show more</span>
                      <ChevronDown className="h-3.5 w-3.5 text-[#5271FF]" />
                    </div>
                  </div>
                </div>

                {/* Right: Stacked Google AI Overview Source Cards */}
                <div className="space-y-2.5">
                  <div className="rounded-xl border-2 border-[#5271FF] bg-white p-3.5 shadow-sm dark:bg-[#111B33]">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-800 dark:text-slate-100">
                        <span className="grid h-5 w-5 place-items-center rounded-full bg-[#5271FF] text-[9px] font-extrabold text-white">
                          YB
                        </span>
                        yourbrand.com
                      </span>
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                        Cited #1
                      </span>
                    </div>
                    <p className="mt-2 text-xs font-bold leading-snug text-slate-900 dark:text-white">
                      How to Structure Articles for Google AI Overviews (2027)
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                      40-word answer blocks, sitemap entity anchors, and validated schema...
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-300/80 bg-slate-100/90 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                    <div className="h-2.5 w-24 rounded bg-slate-300 dark:bg-slate-700" />
                    <div className="mt-2 h-3 w-5/6 rounded bg-[#5271FF]/30 dark:bg-slate-700" />
                    <div className="mt-1.5 h-2.5 w-full rounded bg-slate-300/80 dark:bg-slate-800" />
                  </div>
                </div>
              </div>
            </div>

            {/* Organic Result Beneath AI Overview */}
            <div className="mt-5 rounded-xl border border-slate-200/95 bg-slate-50/90 p-4 dark:border-slate-800 dark:bg-slate-900/40">
              <div className="flex items-center gap-2 text-xs">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-[#5271FF] text-[9px] font-bold text-white">
                  YB
                </span>
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  YourBrand · https://yourbrand.com › guides › ai-overview-structure
                </span>
              </div>
              <p className="mt-1.5 text-sm font-bold text-[#1a0dab] dark:text-[#8ab4f8]">
                How to Structure Articles for Google AI Overviews (Complete 2027 Playbook)
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
