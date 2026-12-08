"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, ExternalLink, Search, Sparkles } from "lucide-react";

type ShowcaseTab = "google-serp" | "ai-overview";

export function SerpAndAiOverviewShowcase() {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>("google-serp");
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveTab((prev) => (prev === "google-serp" ? "ai-overview" : "google-serp"));
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <section
      aria-labelledby="serp-aio-heading"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="my-14 sm:my-20"
    >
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
          Switch views below to see how Studio structures every article—from pixel-validated meta
          tags and rich sitelinks to 40-word answer blocks designed for AI Overview citations.
        </p>

        {/* 2-Tab Switcher */}
        <div className="mt-6 inline-flex rounded-2xl border border-slate-200 bg-slate-100/90 p-1.5 dark:border-slate-800 dark:bg-[#0D1526]">
          <button
            type="button"
            onClick={() => {
              setPaused(true);
              setActiveTab("google-serp");
            }}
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
            onClick={() => {
              setPaused(true);
              setActiveTab("ai-overview");
            }}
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

      {/* Browser Preview Frame */}
      <div className="mx-auto mt-8 max-w-4xl overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-[0_24px_65px_-22px_rgba(15,23,42,0.16)] dark:border-slate-800 dark:bg-[#0E1628] dark:shadow-[0_28px_80px_-20px_rgba(0,0,0,0.6)]">
        {/* Authentic Google Search Bar Header */}
        <div className="border-b border-slate-200 bg-slate-50/80 px-5 py-4 dark:border-slate-800 dark:bg-[#0B1120]">
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-xl font-extrabold tracking-tight" aria-label="Google">
              <span className="text-[#4285F4]">G</span>
              <span className="text-[#EA4335]">o</span>
              <span className="text-[#FBBC05]">o</span>
              <span className="text-[#4285F4]">g</span>
              <span className="text-[#34A853]">l</span>
              <span className="text-[#EA4335]">e</span>
            </span>
            <div className="flex flex-1 items-center justify-between rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-800 shadow-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 sm:text-sm">
              <span>
                {activeTab === "google-serp"
                  ? "how to build a topical map for seo in 2026"
                  : "what is the best workflow to structure content for ai overviews"}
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
            {/* Highlighted #1 Organic Result Box */}
            <div className="relative rounded-2xl border-2 border-[#5271FF] bg-[#5271FF]/[0.04] p-5 shadow-lg shadow-[#5271FF]/10 dark:bg-[#5271FF]/[0.08]">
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
                    https://yourbrand.com › guides › topical-map-seo-2026
                  </p>
                </div>
              </div>

              <h3 className="mt-2.5 text-lg font-bold leading-snug text-[#1a0dab] dark:text-[#8ab4f8] sm:text-xl">
                How to Build a Complete Topical Map for SEO &amp; AI Search (2026 Guide)
              </h3>
              <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-700 dark:text-slate-300 sm:text-sm">
                Learn the exact 5-step topical map workflow: cluster commercial &amp; informational
                entities, connect real sitemap internal links, and publish citation-ready guides
                with validated JSON-LD schema.
              </p>

              {/* Rich Sitelink Pills */}
              <div className="mt-3.5 flex flex-wrap gap-2">
                {[
                  "Entity Cluster Blueprint",
                  "Internal Linking Matrix",
                  "FAQPage Schema Checklist",
                  "Free Template",
                ].map((link) => (
                  <span
                    key={link}
                    className="rounded-lg border border-[#5271FF]/25 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#4A6CF7] dark:bg-slate-900 dark:text-[#93B4FF]"
                  >
                    {link}
                  </span>
                ))}
              </div>
            </div>

            {/* Muted Competitor Results Below */}
            <div className="mt-6 space-y-5 px-2 opacity-50" aria-hidden="true">
              {[1, 2, 3].map((row) => (
                <div key={row} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-full bg-slate-200 dark:bg-slate-800" />
                    <div className="space-y-1">
                      <div className="h-2.5 w-24 rounded bg-slate-200 dark:bg-slate-800" />
                      <div className="h-2 w-44 rounded bg-slate-200 dark:bg-slate-800" />
                    </div>
                  </div>
                  <div className="h-4 w-3/4 rounded bg-[#5271FF]/25" />
                  <div className="h-3 w-full rounded bg-slate-200 dark:bg-slate-800" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: GOOGLE AI OVERVIEW CITATION */}
        {activeTab === "ai-overview" && (
          <div className="p-5 sm:p-8">
            <div className="relative rounded-2xl border-2 border-[#5271FF] bg-gradient-to-br from-[#5271FF]/[0.06] via-white to-[#5271FF]/[0.03] p-5 shadow-lg shadow-[#5271FF]/10 dark:from-[#5271FF]/15 dark:via-[#0F172A] dark:to-[#0E1628]">
              <span className="absolute -top-3.5 right-4 inline-flex items-center gap-1.5 rounded-full bg-[#5271FF] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-md shadow-[#5271FF]/30">
                <Sparkles className="h-3.5 w-3.5" />
                Your Answer Cited Here
              </span>

              <div className="flex items-center gap-2 text-xs font-extrabold text-[#4A6CF7] dark:text-[#93B4FF]">
                <Sparkles className="h-4 w-4" />
                <span>AI Overview</span>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-5 lg:grid-cols-[1.35fr_0.85fr]">
                {/* Synthesized AI Answer with Inline Citation Pill */}
                <div className="space-y-3 text-xs leading-relaxed text-slate-800 dark:text-slate-200 sm:text-sm">
                  <p>
                    To earn consistent citations in <strong>Google AI Overviews</strong>, structure
                    every article around a single primary entity, open each H2 with a direct{" "}
                    <strong>40-word answer block</strong>, and support claims with verifiable
                    internal links and valid <code className="rounded bg-slate-200/70 px-1 py-0.5 text-[11px] dark:bg-slate-800">FAQPage</code> schema{" "}
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#5271FF]/15 px-2 py-0.5 text-[11px] font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                      yourbrand.com <ExternalLink className="h-2.5 w-2.5" />
                    </span>
                    .
                  </p>
                  <ul className="space-y-1.5 pl-4 text-xs text-slate-700 list-disc dark:text-slate-300">
                    <li>
                      <strong>Lead with concise definitions</strong> before expanding into deep examples.
                    </li>
                    <li>
                      <strong>Pair sections with structured tables</strong> and WCAG-captioned visuals.
                    </li>
                    <li>
                      <strong>Eliminate keyword stuffing</strong> by matching live SERP NLP coverage.
                    </li>
                  </ul>
                </div>

                {/* Featured Source Citation Card */}
                <div className="flex flex-col justify-between rounded-xl border border-[#5271FF]/35 bg-white p-4 shadow-sm dark:bg-[#111B33]">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                      Primary Cited Source · #1
                    </span>
                    <p className="mt-2.5 text-sm font-bold leading-snug text-slate-900 dark:text-white">
                      How to Structure Content for Google AI Overviews (2026)
                    </p>
                    <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-400">
                      Step-by-step entity extraction, 40-word H2 leads, and internal link grounding.
                    </p>
                  </div>
                  <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-2.5 text-[11px] font-bold text-[#4A6CF7] dark:border-slate-800 dark:text-[#93B4FF]">
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-[#5271FF] text-[9px] text-white">
                      YB
                    </span>
                    <span>yourbrand.com</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Muted Organic Result Underneath */}
            <div className="mt-5 space-y-2 px-2 opacity-50" aria-hidden="true">
              <div className="h-2.5 w-36 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-2/3 rounded bg-[#5271FF]/25" />
              <div className="h-3 w-full rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
