"use client";

import React, { useEffect, useState } from "react";
import { BarChart3, Globe, Pause, Play, Radar, Search } from "lucide-react";

type ExtractionTab = "gaps" | "entities";

interface SerpResult {
  rank: number;
  domain: string;
  brand: string;
  initials: string;
  url: string;
  title: string;
  snippet: string;
  words: string;
  headings: number;
  extractedGap: string;
  extractedSource: string;
  addedOutlineSection: string;
  outlinePreview: string;
}

const SERP_RESULTS: SerpResult[] = [
  {
    rank: 1,
    domain: "revopsweekly.com",
    brand: "RevOps Weekly",
    initials: "RW",
    url: "https://revopsweekly.com › guides › agency-crm",
    title: "11 Best CRMs for Small Agencies in 2027 (Reviewed)",
    snippet:
      "Compare pipeline tracking, client retainers, and automation workflows for boutique service teams...",
    words: "2,180 words",
    headings: 9,
    extractedGap: "No transparent seat-pricing comparison table",
    extractedSource: "2027 SaaS Agency Benchmark Report",
    addedOutlineSection: "H2: Seat Pricing & Retainer Margin Matrix",
    outlinePreview:
      "Adds a 5-column breakdown comparing per-seat tiers, guest portal fees, and annual billing caps.",
  },
  {
    rank: 2,
    domain: "agencyplaybook.io",
    brand: "Agency Playbook",
    initials: "AP",
    url: "https://agencyplaybook.io › tools › best-crm",
    title: "Small Agency CRM Guide: Setup, Pipelines & Client Portals",
    snippet:
      "How 5-to-25 person agencies organize deal stages, proposals, and recurring billing in one hub...",
    words: "1,740 words",
    headings: 7,
    extractedGap: "Skips client-portal permission limits & guest seats",
    extractedSource: "HubSpot & Pipedrive Public API Docs",
    addedOutlineSection: "H2: Client Portal Access & Multi-Brand Limits",
    outlinePreview:
      "Details role-based client permissions so agencies avoid leaking internal margin notes.",
  },
  {
    rank: 3,
    domain: "stackcompare.co",
    brand: "StackCompare",
    initials: "SC",
    url: "https://stackcompare.co › crm › small-teams",
    title: "Agency CRM Software Compared: Pros, Cons & Integrations",
    snippet:
      "Side-by-side breakdown of Zapier sync, reporting dashboards, and email automation features...",
    words: "2,410 words",
    headings: 11,
    extractedGap: "No step-by-step CRM data migration checklist",
    extractedSource: "G2 Q1 2027 Agency Software Dataset",
    addedOutlineSection: "H2: Zero-Downtime CRM Migration Checklist",
    outlinePreview:
      "Maps field exports, deal-stage mapping, and webhook cutover steps for a 48-hour switch.",
  },
];

interface NlpEntity {
  term: string;
  competitorPresence: string;
  draftCount: string;
  contextSentence: string;
  included: boolean;
}

const INITIAL_ENTITIES: NlpEntity[] = [
  {
    term: "pipeline automation",
    competitorPresence: "9 of 10 top pages",
    draftCount: "4×",
    contextSentence:
      "Automate deal-stage handoffs from proposal signed to project kickoff with zero manual copy-pasting.",
    included: true,
  },
  {
    term: "client portal",
    competitorPresence: "8 of 10 top pages",
    draftCount: "3×",
    contextSentence:
      "Give each retainer client a branded portal for approvals, deliverables, and invoice history.",
    included: true,
  },
  {
    term: "seat-based pricing",
    competitorPresence: "8 of 10 top pages",
    draftCount: "3×",
    contextSentence:
      "Watch for per-seat jumps once your agency crosses 10 active users or adds external collaborators.",
    included: true,
  },
  {
    term: "retainer tracking",
    competitorPresence: "7 of 10 top pages",
    draftCount: "2×",
    contextSentence:
      "Tie recurring monthly retainers directly to deal records so renewal dates never slip.",
    included: true,
  },
  {
    term: "CRM data migration",
    competitorPresence: "6 of 10 top pages",
    draftCount: "3×",
    contextSentence:
      "Clean duplicate contacts and map custom deal fields before importing historical pipelines.",
    included: true,
  },
  {
    term: "onboarding SLA",
    competitorPresence: "5 of 10 top pages",
    draftCount: "2×",
    contextSentence:
      "Trigger automated alerts whenever a newly closed account sits idle past your 48-hour SLA.",
    included: true,
  },
  {
    term: "webhook & Zapier sync",
    competitorPresence: "7 of 10 top pages",
    draftCount: "2×",
    contextSentence:
      "Sync closed-won deals straight to Slack, Stripe, and ClickUp without brittle custom scripts.",
    included: true,
  },
  {
    term: "multi-brand permissions",
    competitorPresence: "4 of 10 top pages",
    draftCount: "Optional",
    contextSentence:
      "Isolate workspace views per client brand so account managers only see assigned pipelines.",
    included: false,
  },
];

export function SerpCompetitorGapSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoScan, setAutoScan] = useState(true);
  const [tab, setTab] = useState<ExtractionTab>("gaps");
  const [entities, setEntities] = useState<NlpEntity[]>(INITIAL_ENTITIES);
  const [selectedEntityTerm, setSelectedEntityTerm] = useState<string>(INITIAL_ENTITIES[0].term);

  useEffect(() => {
    if (!autoScan) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SERP_RESULTS.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [autoScan]);

  const activeResult = SERP_RESULTS[activeIndex];
  const selectedEntity =
    entities.find((e) => e.term === selectedEntityTerm) ?? entities[0];

  const coveredCount = entities.filter((e) => e.included).length;
  const coveragePct = Math.round((coveredCount / entities.length) * 100);

  const toggleEntityInclusion = (term: string) => {
    setEntities((prev) =>
      prev.map((item) =>
        item.term === term
          ? {
              ...item,
              included: !item.included,
              draftCount: !item.included ? "2×" : "Optional",
            }
          : item
      )
    );
  };

  return (
    <section
      aria-labelledby="serp-gap-heading"
      className="rounded-[26px] border border-slate-300/85 bg-white p-6 shadow-[0_20px_54px_-24px_rgba(15,23,42,0.16),0_2px_8px_rgba(15,23,42,0.04)] sm:p-8 lg:p-10 dark:border-white/[0.09] dark:bg-[#0F172A] dark:shadow-[0_26px_68px_-24px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.05)]"
    >
      <style>{`
        @keyframes serpLaserGlide {
          0% { transform: translate3d(0, -100%, 0); opacity: 0; }
          15% { opacity: 1; }
          85% { opacity: 1; }
          100% { transform: translate3d(0, 520%, 0); opacity: 0; }
        }
        .serp-laser-bar {
          animation: serpLaserGlide 2.2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          will-change: transform, opacity;
        }
      `}</style>

      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.15em] text-[#4361EE] dark:text-[#93B4FF]">
            Live Google SERP Intelligence
          </p>
          <h2
            id="serp-gap-heading"
            className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:text-4xl"
          >
            Live Google SERP research that{" "}
            <span className="text-[#5271FF] dark:text-[#93B4FF]">
              uncovers competitor gaps &amp; NLP entities
            </span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
            Before writing, Studio inspects current page-one results to collect verified external
            sources, flag missing competitor sections, and map semantic entities straight into your
            draft outline.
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

      {/* Main Split: Authentic Google SERP Browser + Live Extraction Drawer */}
      <div className="mt-8 grid items-stretch gap-6 lg:grid-cols-12 lg:gap-7">
        {/* Left: Authentic Google Search Browser */}
        <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0B1120] lg:col-span-7">
          {/* Google Search Chrome */}
          <div className="border-b border-slate-200 bg-slate-50 px-4 pt-3.5 pb-2.5 dark:border-slate-800 dark:bg-[#0F172A] sm:px-5">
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
                <span className="truncate">best crm for small agencies 2027</span>
                <Search className="h-3.5 w-3.5 shrink-0 text-[#5271FF]" aria-hidden="true" />
              </div>
              <button
                type="button"
                onClick={() => setAutoScan((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-[#5271FF]/50 hover:text-[#4361EE] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              >
                {autoScan ? (
                  <>
                    <Pause className="h-3 w-3 text-[#5271FF]" aria-hidden="true" />
                    <span>Scanning</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3 text-[#5271FF]" aria-hidden="true" />
                    <span>Resume</span>
                  </>
                )}
              </button>
            </div>
            <div className="mt-2.5 flex items-center gap-4 pl-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              <span className="border-b-2 border-[#5271FF] pb-1 text-[#4361EE] dark:text-[#93B4FF]">
                All
              </span>
              <span>Guides</span>
              <span>News</span>
              <span className="ml-auto font-mono text-[11.5px] text-slate-400">
                US Desktop · Top 10 Parsed
              </span>
            </div>
          </div>

          {/* Scanned Google Results */}
          <div className="flex-1 space-y-2.5 p-4 sm:p-5">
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
                  className={`relative block w-full overflow-hidden rounded-2xl border p-4 text-left transition duration-200 will-change-transform ${
                    isScanning
                      ? "border-[#5271FF] bg-[#5271FF]/5 shadow-sm dark:bg-[#5271FF]/15"
                      : "border-slate-200/80 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#0F172A]/60 dark:hover:border-slate-700"
                  }`}
                >
                  {/* Smooth 60fps GPU Scan Laser */}
                  {isScanning && autoScan && (
                    <div
                      aria-hidden="true"
                      className="serp-laser-bar pointer-events-none absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-transparent via-[#5271FF]/20 to-transparent"
                    >
                      <div className="h-0.5 w-full bg-[#5271FF]/70" />
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11.5px] font-extrabold ${
                          isScanning
                            ? "bg-[#5271FF] text-white"
                            : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                      >
                        {result.initials}
                      </span>
                      <div className="min-w-0 leading-tight">
                        <p className="text-xs font-semibold text-slate-900 dark:text-white">
                          {result.brand}
                        </p>
                        <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {result.url}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[11.5px] font-bold ${
                        isScanning
                          ? "bg-[#5271FF]/15 text-[#3B5BDB] dark:bg-[#5271FF]/30 dark:text-[#BFD4FF]"
                          : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                      }`}
                    >
                      #{result.rank} · {result.headings} H2s
                    </span>
                  </div>

                  <p className="mt-2 text-sm font-bold text-[#1a0dab] dark:text-[#8ab4f8]">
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

        {/* Right: Interactive Research Extraction Drawer */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#0B1222] lg:col-span-5">
          {tab === "gaps" ? (
            <>
              <div>
                <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    Extracted from Result #{activeResult.rank}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-[#4361EE] dark:text-[#93B4FF]">
                    {activeResult.words}
                  </span>
                </div>

                <div className="mt-4 space-y-3.5">
                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F172A]">
                    <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                      Missing Competitor Angle
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                      {activeResult.extractedGap}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#5271FF]/30 bg-[#5271FF]/5 p-4 dark:border-[#5271FF]/40 dark:bg-[#5271FF]/15">
                    <p className="text-[11px] font-semibold text-[#3B5BDB] dark:text-[#93B4FF]">
                      Added to Your Draft Outline
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                      {activeResult.addedOutlineSection}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {activeResult.outlinePreview}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F172A]">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      <Globe className="h-3.5 w-3.5 text-[#5271FF]" aria-hidden="true" />
                      <span>External Citation Queued</span>
                    </div>
                    <p className="mt-1 text-xs font-bold text-slate-900 dark:text-white">
                      {activeResult.extractedSource}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-3.5 text-xs dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">
                  Select any Google result to inspect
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
                    Click Any Entity to Inspect
                  </span>
                  <span className="font-mono text-xs font-bold text-[#4361EE] dark:text-[#93B4FF]">
                    {coveredCount} / {entities.length} Covered
                  </span>
                </div>

                {/* Clickable Entity Tags */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {entities.map((entity) => {
                    const isSelected = entity.term === selectedEntity.term;
                    return (
                      <button
                        key={entity.term}
                        type="button"
                        onClick={() => setSelectedEntityTerm(entity.term)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                          isSelected
                            ? "border-[#5271FF] bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
                            : entity.included
                              ? "border-slate-200 bg-white text-slate-800 hover:border-[#5271FF]/50 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-200"
                              : "border-dashed border-amber-500/60 bg-amber-500/10 text-amber-800 hover:border-amber-500 dark:text-amber-300"
                        }`}
                      >
                        <span>{entity.term}</span>
                        <span
                          className={`font-mono text-[11.5px] ${
                            isSelected
                              ? "text-white/80"
                              : entity.included
                                ? "text-[#4361EE] dark:text-[#93B4FF]"
                                : "text-amber-700 dark:text-amber-300"
                          }`}
                        >
                          {entity.draftCount}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Live Selected Entity Context Card */}
                <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F172A]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {selectedEntity.term}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleEntityInclusion(selectedEntity.term)}
                      className={`rounded-md px-2 py-0.5 text-[11px] font-bold transition ${
                        selectedEntity.included
                          ? "bg-[#5271FF]/15 text-[#3B5BDB] hover:bg-[#5271FF]/25 dark:bg-[#5271FF]/25 dark:text-[#BFD4FF]"
                          : "bg-[#5271FF] text-white hover:bg-[#4361EE]"
                      }`}
                    >
                      {selectedEntity.included ? "Included in Draft" : "+ Include in Draft"}
                    </button>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    Found in {selectedEntity.competitorPresence}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    &ldquo;{selectedEntity.contextSentence}&rdquo;
                  </p>
                </div>
              </div>

              {/* Dynamic Topical Depth Bar */}
              <div className="mt-5 space-y-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
                <div>
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-900 dark:text-white">Your Studio Draft</span>
                    <span className="font-mono text-[#4361EE] tabular-nums dark:text-[#93B4FF]">
                      {coveragePct}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      style={{ width: `${coveragePct}%` }}
                      className="h-full rounded-full bg-[#5271FF] transition-all duration-500 ease-out"
                    />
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
