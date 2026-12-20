"use client";

import React, { useEffect, useState } from "react";
import { BarChart3, Globe, Pause, Play, Radar, Search } from "lucide-react";

type ExtractionTab = "gaps" | "entities";

interface SerpResult {
  rank: number;
  domain: string;
  url: string;
  title: string;
  snippet: string;
  words: string;
  headings: number;
  extractedGap: string;
  extractedSource: string;
  addedOutlineSection: string;
}

const SERP_RESULTS: SerpResult[] = [
  {
    rank: 1,
    domain: "revopsweekly.com",
    url: "https://revopsweekly.com › guides › agency-crm",
    title: "11 Best CRMs for Small Agencies in 2026 (Reviewed)",
    snippet:
      "Compare pipeline tracking, client retainers, and automation workflows for boutique service teams...",
    words: "2,180 words",
    headings: 9,
    extractedGap: "No transparent seat-pricing comparison table",
    extractedSource: "2026 SaaS Agency Benchmark Report",
    addedOutlineSection: "H2: Seat Pricing & Retainer Margin Matrix",
  },
  {
    rank: 2,
    domain: "agencyplaybook.io",
    url: "https://agencyplaybook.io › tools › best-crm",
    title: "Small Agency CRM Guide: Setup, Pipelines & Client Portals",
    snippet:
      "How 5-to-25 person agencies organize deal stages, proposals, and recurring billing in one hub...",
    words: "1,740 words",
    headings: 7,
    extractedGap: "Skips client-portal permission limits & guest seats",
    extractedSource: "HubSpot & Pipedrive Public API Docs",
    addedOutlineSection: "H2: Client Portal Access & Multi-Brand Limits",
  },
  {
    rank: 3,
    domain: "stackcompare.co",
    url: "https://stackcompare.co › crm › small-teams",
    title: "Agency CRM Software Compared: Pros, Cons & Integrations",
    snippet:
      "Side-by-side breakdown of Zapier sync, reporting dashboards, and email automation features...",
    words: "2,410 words",
    headings: 11,
    extractedGap: "No step-by-step CRM data migration checklist",
    extractedSource: "G2 Q1 2026 Agency Software Dataset",
    addedOutlineSection: "H2: Zero-Downtime CRM Migration Checklist",
  },
];

const NLP_ENTITIES = [
  { term: "pipeline automation", draftCount: "4×", status: "covered" },
  { term: "client portal", draftCount: "3×", status: "covered" },
  { term: "seat-based pricing", draftCount: "3×", status: "covered" },
  { term: "retainer tracking", draftCount: "2×", status: "covered" },
  { term: "email sequences", draftCount: "4×", status: "covered" },
  { term: "reporting dashboard", draftCount: "2×", status: "covered" },
  { term: "CRM data migration", draftCount: "3×", status: "covered" },
  { term: "onboarding SLA", draftCount: "2×", status: "covered" },
  { term: "webhook & Zapier sync", draftCount: "2×", status: "covered" },
  { term: "multi-brand permissions", draftCount: "Added", status: "boost" },
];

export function SerpCompetitorGapSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoScan, setAutoScan] = useState(true);
  const [tab, setTab] = useState<ExtractionTab>("gaps");

  useEffect(() => {
    if (!autoScan) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SERP_RESULTS.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [autoScan]);

  const activeResult = SERP_RESULTS[activeIndex];

  return (
    <section
      aria-labelledby="serp-gap-heading"
      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0F172A] sm:p-8 lg:p-10"
    >
      <style>{`
        @keyframes serpScanSweep {
          0% { transform: translateY(-100%); opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 1; }
          100% { transform: translateY(420%); opacity: 0; }
        }
        .serp-scan-beam {
          animation: serpScanSweep 2.6s ease-in-out infinite;
        }
      `}</style>

      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-[#4361EE] dark:text-[#93B4FF]">
            Live Google SERP Intelligence
          </p>
          <h2
            id="serp-gap-heading"
            className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:text-4xl"
          >
            Watch Studio scan live Google results to{" "}
            <span className="text-[#5271FF] dark:text-[#93B4FF]">
              extract competitor gaps &amp; NLP entities
            </span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
            Before drafting, Studio crawls current page-one competitors, gathers verifiable external
            sources, and maps missing subtopics and NLP entities directly into your outline.
          </p>
        </div>

        <div className="inline-flex rounded-2xl border border-slate-200 bg-slate-50 p-1.5 dark:border-slate-800 dark:bg-[#0B1222]">
          <button
            type="button"
            onClick={() => setTab("gaps")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
              tab === "gaps"
                ? "bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
            <span>Competitor &amp; Sources</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("entities")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
              tab === "entities"
                ? "bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            <Radar className="h-4 w-4" aria-hidden="true" />
            <span>NLP Entities</span>
          </button>
        </div>
      </div>

      {/* Main Google SERP Scanner + Live Extraction Split */}
      <div className="mt-8 grid items-stretch gap-6 lg:grid-cols-12 lg:gap-7">
        {/* Left: Authentic Google Search Browser Frame with Animated Scan */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0B1120] lg:col-span-7">
          {/* Google Search Header */}
          <div className="border-b border-slate-200 bg-slate-50 px-4 py-3.5 dark:border-slate-800 dark:bg-[#0F172A] sm:px-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-lg font-extrabold tracking-tight" aria-label="Google">
                <span className="text-[#4285F4]">G</span>
                <span className="text-[#EA4335]">o</span>
                <span className="text-[#FBBC05]">o</span>
                <span className="text-[#4285F4]">g</span>
                <span className="text-[#34A853]">l</span>
                <span className="text-[#EA4335]">e</span>
              </span>
              <div className="flex flex-1 items-center justify-between rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                <span className="truncate">best crm for small agencies 2026</span>
                <Search className="h-3.5 w-3.5 shrink-0 text-[#5271FF]" aria-hidden="true" />
              </div>
              <button
                type="button"
                onClick={() => setAutoScan((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-[#5271FF]/50 hover:text-[#4361EE] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              >
                {autoScan ? (
                  <>
                    <Pause className="h-3 w-3" aria-hidden="true" />
                    <span>Live Scan</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3" aria-hidden="true" />
                    <span>Resume</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Scanned SERP Results List */}
          <div className="divide-y divide-slate-200 p-4 dark:divide-slate-800 sm:p-5">
            {SERP_RESULTS.map((result, idx) => {
              const isScanning = idx === activeIndex;
              return (
                <button
                  key={result.domain}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    setAutoScan(false);
                  }}
                  className={`relative block w-full overflow-hidden rounded-xl p-3.5 text-left transition duration-200 ${
                    isScanning
                      ? "bg-[#5271FF]/5 ring-1 ring-[#5271FF]/40 dark:bg-[#5271FF]/15"
                      : "hover:bg-slate-50 dark:hover:bg-slate-900/60"
                  }`}
                >
                  {isScanning && autoScan && (
                    <div
                      aria-hidden="true"
                      className="serp-scan-beam pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-transparent via-[#5271FF]/15 to-transparent"
                    />
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                        #{result.rank}
                      </span>
                      <span className="truncate">{result.url}</span>
                    </div>
                    <span
                      className={`shrink-0 font-mono text-[10px] font-bold ${
                        isScanning
                          ? "text-[#4361EE] dark:text-[#93B4FF]"
                          : "text-slate-400 dark:text-slate-500"
                      }`}
                    >
                      {isScanning ? "Extracting..." : `${result.words} · ${result.headings} H2s`}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-[#1a0dab] dark:text-[#8ab4f8]">
                    {result.title}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {result.snippet}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Live Research Extraction Drawer */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#0B1222] lg:col-span-5">
          {tab === "gaps" ? (
            <>
              <div>
                <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    Live Extraction · Result #{activeResult.rank}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-[#4361EE] dark:text-[#93B4FF]">
                    {activeResult.domain}
                  </span>
                </div>

                <div className="mt-4 space-y-4">
                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F172A]">
                    <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                      Competitor Gap Detected
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                      {activeResult.extractedGap}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Benchmark: {activeResult.words} across {activeResult.headings} H2 sections
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#5271FF]/30 bg-[#5271FF]/5 p-4 dark:border-[#5271FF]/40 dark:bg-[#5271FF]/15">
                    <p className="text-[11px] font-semibold text-[#3B5BDB] dark:text-[#93B4FF]">
                      Added to Your Draft Outline
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                      {activeResult.addedOutlineSection}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F172A]">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      <Globe className="h-3.5 w-3.5 text-[#5271FF]" aria-hidden="true" />
                      <span>Verified External Source Queued</span>
                    </div>
                    <p className="mt-1 text-xs font-bold text-slate-900 dark:text-white">
                      {activeResult.extractedSource}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-3.5 text-xs dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">
                  Click any Google result to inspect
                </span>
                <span className="font-mono font-semibold text-[#4361EE] dark:text-[#93B4FF]">
                  {activeIndex + 1} / {SERP_RESULTS.length}
                </span>
              </div>
            </>
          ) : (
            <>
              <div>
                <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    NLP Semantic Entities Mapped
                  </span>
                  <span className="font-mono text-xs font-bold text-[#4361EE] dark:text-[#93B4FF]">
                    10 / 10
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {NLP_ENTITIES.map((entity) => (
                    <span
                      key={entity.term}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                        entity.status === "boost"
                          ? "border-[#5271FF] bg-[#5271FF]/10 text-[#3B5BDB] dark:bg-[#5271FF]/20 dark:text-[#BFD4FF]"
                          : "border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-200"
                      }`}
                    >
                      <span>{entity.term}</span>
                      <span className="font-mono text-[10px] text-[#4361EE] dark:text-[#93B4FF]">
                        {entity.draftCount}
                      </span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                <div>
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-900 dark:text-white">Your Studio Draft</span>
                    <span className="font-mono text-[#4361EE] dark:text-[#93B4FF]">92%</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div className="h-full w-[92%] rounded-full bg-[#5271FF] transition-all duration-500" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-slate-500 dark:text-slate-400">Page-One Average</span>
                    <span className="font-mono text-slate-500 dark:text-slate-400">68%</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div className="h-full w-[68%] rounded-full bg-slate-400 dark:bg-slate-600" />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
