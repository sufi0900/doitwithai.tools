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
  Mail,
  PenTool,
  Share2,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { SearchSurfacesMarqueeSection } from "@/features/writer-landing/v2/EditorialFloatingShowcase";

type WorkbenchId = "on-page" | "technical" | "off-page" | "strategy";

interface WorkbenchTab {
  id: WorkbenchId;
  label: string;
  shortLabel: string;
  route: string;
  badge: string;
  headline: string;
  summary: string;
  ctaLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const WORKBENCH_TABS: WorkbenchTab[] = [
  {
    id: "on-page",
    label: "On-Page SEO",
    shortLabel: "On-Page",
    route: "/studio/on-page",
    badge: "36-Factor URL & E-E-A-T Workbench",
    headline: "Audit every page for rankings, SERP pixels, and E-E-A-T gaps",
    summary:
      "Run a live 36-factor URL inspection covering heading hierarchy, title/meta pixel widths, semantic entity coverage, internal link depth, and AI Overview readiness.",
    ctaLabel: "Open On-Page SEO Workbench",
    icon: FileSearch,
  },
  {
    id: "technical",
    label: "Technical SEO",
    shortLabel: "Technical",
    route: "/studio/technical",
    badge: "Core Web Vitals, Crawl & Schema Suite",
    headline: "Fix crawl bottlenecks, speed metrics, and JSON-LD in one place",
    summary:
      "Monitor LCP, INP, and CLS alongside robots.txt, XML sitemaps, canonical tags, indexability checks, and validated @graph structured data.",
    ctaLabel: "Open Technical SEO Workbench",
    icon: Gauge,
  },
  {
    id: "off-page",
    label: "Off-Page & Authority",
    shortLabel: "Off-Page",
    route: "/studio/off-page",
    badge: "Citations, Backlinks & Digital PR",
    headline: "Build authority signals that earn Google links and AI citations",
    summary:
      "Uncover competitor backlink gaps, track brand mentions across Google and AI answer engines, and generate data-backed outreach angles.",
    ctaLabel: "Open Off-Page SEO Workbench",
    icon: Globe,
  },
  {
    id: "strategy",
    label: "Keywords, Planner & Vault",
    shortLabel: "Keywords & Vault",
    route: "/studio/keywords",
    badge: "Topic Clusters + Synced Brand DNA",
    headline: "Turn keyword clusters and Brand DNA into a repeatable roadmap",
    summary:
      "Cluster search intent, schedule briefs inside your editorial planner, and sync your Brand Vault once so every Studio tool writes with your real proof.",
    ctaLabel: "Explore Keywords & Planner",
    icon: Layers,
  },
];

const CREATIVE_STUDIO_CARDS = [
  {
    title: "AI Content Writer Studio",
    badge: "Flagship",
    description:
      "Sync Brand DNA, write E-E-A-T long-form articles, and preview live SERP & readability scores.",
    href: "/ai-content-writer",
    cta: "Explore Content Writer",
    icon: PenTool,
  },
  {
    title: "Social Distribution Studio",
    badge: "10+ Channels",
    description:
      "Turn published articles into native LinkedIn carousels, X threads, and visual hooks automatically.",
    href: "/studio/social",
    cta: "Open Social Studio",
    icon: Share2,
  },
  {
    title: "Email & Newsletter Studio",
    badge: "Brand-Synced",
    description:
      "Transform SEO briefs and product updates into clean, high-converting email sequences in seconds.",
    href: "/studio/email",
    cta: "Open Email Studio",
    icon: Mail,
  },
];

export default function HomeVisualShowcaseBand() {
  const [activeId, setActiveId] = useState<WorkbenchId>("on-page");
  const activeTab =
    WORKBENCH_TABS.find((t) => t.id === activeId) ?? WORKBENCH_TABS[0];

  return (
    <div className="relative border-b border-slate-200/90 bg-[#ebf0f8] py-14 sm:py-20 lg:py-24 dark:border-slate-800/80 dark:bg-[#0B1221]">
      <style>{`
        @keyframes homeStudioPulseBar {
          0%, 100% { opacity: 0.78; }
          50% { opacity: 1; }
        }
        @keyframes homeStudioSheen {
          0% { transform: translateX(-120%) skewX(-16deg); opacity: 0; }
          25% { opacity: 0.22; }
          60% { transform: translateX(240%) skewX(-16deg); opacity: 0; }
          100% { transform: translateX(240%) skewX(-16deg); opacity: 0; }
        }
      `}</style>

      <div className="mx-auto max-w-7xl space-y-16 px-4 sm:space-y-20 sm:px-6 lg:px-8">
        {/* 1. Multi-Engine Discovery Trust Strip */}
        <SearchSurfacesMarqueeSection />

        {/* 2. Interactive 4-Workbench Full SEO & Growth Studio Showcase */}
        <section
          id="studio-seo-ecosystem"
          aria-labelledby="studio-ecosystem-heading"
          className="space-y-8"
        >
          <div className="mx-auto max-w-3xl text-center">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.1em] text-[#4361EE] uppercase dark:text-[#8fa3ff]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Beyond Content Writing · Full SEO &amp; Growth Studio</span>
            </p>
            <h2
              id="studio-ecosystem-heading"
              className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-[38px] lg:leading-[1.15] dark:text-white"
            >
              On-Page, Technical, Off-Page SEO &amp; Strategy — unified in one
              Studio
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-700 dark:text-slate-300">
              Don&apos;t juggle five disconnected SEO subscriptions. Inspect
              each live Studio workbench below before you even sign in.
            </p>
          </div>

          {/* Interactive Workbench Tabs */}
          <div
            role="tablist"
            aria-label="Do It With AI Studio Workbenches"
            className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-2 rounded-2xl border border-slate-300/90 bg-white/90 p-2 shadow-sm dark:border-slate-800 dark:bg-[#0E1525]/95"
          >
            {WORKBENCH_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === activeId;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveId(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all sm:text-sm ${
                    isActive
                      ? "bg-gradient-to-r from-[#5271FF] to-[#3B6EF5] text-white shadow-md shadow-[#5271FF]/25"
                      : "text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Live Studio Browser Frame */}
          <div className="relative overflow-hidden rounded-[28px] border border-slate-300/90 bg-white shadow-[0_24px_64px_-24px_rgba(15,23,42,0.18)] dark:border-slate-800 dark:bg-[#0E1525] dark:shadow-[0_28px_72px_-20px_rgba(0,0,0,0.7)]">
            {/* Subtle traveling glass sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#5271FF]/[0.06] to-transparent dark:via-white/[0.04]"
              style={{ animation: "homeStudioSheen 6.5s ease-in-out infinite" }}
            />

            {/* macOS / Studio Top Chrome */}
            <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/90 bg-slate-50/95 px-5 py-3.5 dark:border-slate-800/90 dark:bg-[#0B1120]">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </div>
                <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-600 dark:border-slate-700/80 dark:bg-[#111827] dark:text-slate-300">
                  doitwithai.tools{activeTab.route}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="hidden items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-700 sm:inline-flex dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                  Live Workbench Preview
                </span>
                <Link
                  href={activeTab.route}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4361EE] transition hover:text-[#2E5CE0] dark:text-[#9aabff] dark:hover:text-white"
                >
                  <span>Open live tool</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Active Workbench Split Stage */}
            <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-12 lg:items-center lg:gap-10">
              {/* Left: Narrative & Action Column */}
              <div className="space-y-5 lg:col-span-5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-[11px] font-bold text-[#4361EE] dark:border-[#5271FF]/40 dark:bg-[#5271FF]/15 dark:text-[#a8b8ff]">
                  {activeTab.badge}
                </span>
                <h3 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                  {activeTab.headline}
                </h3>
                <p className="text-sm leading-relaxed text-slate-700 sm:text-[15px] dark:text-slate-300">
                  {activeTab.summary}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href={activeTab.route}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5271FF] to-[#3B6EF5] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#5271FF]/25 transition hover:opacity-95 active:scale-[0.98]"
                  >
                    <span>{activeTab.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  {activeId === "strategy" && (
                    <Link
                      href="/studio/vault"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-xs font-bold text-slate-800 transition hover:border-[#5271FF] hover:text-[#4361EE] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#5271FF] dark:hover:text-[#9aabff]"
                    >
                      <span>Open Brand Vault</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>

              {/* Right: High-Craft Interactive Visual Mockup per Workbench */}
              <div className="lg:col-span-7">
                {activeId === "on-page" && <OnPagePreviewPanel />}
                {activeId === "technical" && <TechnicalPreviewPanel />}
                {activeId === "off-page" && <OffPagePreviewPanel />}
                {activeId === "strategy" && <StrategyPreviewPanel />}
              </div>
            </div>
          </div>
        </section>

        {/* 3. Compact Content, Social & Email Studio Bridge (Zero Duplication with /ai-content-writer) */}
        <section
          aria-labelledby="creative-studios-bridge-heading"
          className="space-y-6"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold tracking-[0.1em] text-[#4361EE] uppercase dark:text-[#8fa3ff]">
                Publishing &amp; Creative Workspaces
              </p>
              <h3
                id="creative-studios-bridge-heading"
                className="mt-1.5 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white"
              >
                Pair your SEO audits with authority content, social &amp; email
              </h3>
            </div>
            <Link
              href="/ai-content-writer"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4361EE] transition hover:text-[#2E5CE0] dark:text-[#9aabff] dark:hover:text-white"
            >
              <span>See the full AI Content Writer Studio</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {CREATIVE_STUDIO_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.title}
                  href={card.href}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-300/90 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-[#5271FF]/70 hover:shadow-md dark:border-slate-800 dark:bg-[#0E1525] dark:hover:border-[#5271FF]/60"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5271FF]/12 text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#9aabff]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[10px] font-bold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                        {card.badge}
                      </span>
                    </div>
                    <h4 className="mt-4 text-base font-bold text-slate-900 group-hover:text-[#4361EE] dark:text-white dark:group-hover:text-[#9aabff]">
                      {card.title}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
                      {card.description}
                    </p>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#4361EE] dark:text-[#9aabff]">
                    <span>{card.cta}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

function OnPagePreviewPanel() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {/* Score & SERP Pixel Card */}
      <div className="rounded-2xl border border-slate-200/90 bg-slate-50/90 p-5 dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
            36-Factor On-Page Score
          </span>
          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
            Authority Ready
          </span>
        </div>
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
          <div className="min-w-0 flex-1 space-y-2">
            <div>
              <div className="flex justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                <span>SERP Title Width</span>
                <span className="text-emerald-600 dark:text-emerald-400">
                  568 / 600px
                </span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div className="h-full w-[94%] rounded-full bg-gradient-to-r from-[#5271FF] to-emerald-500" />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                <span>Entity Coverage</span>
                <span className="text-[#4361EE] dark:text-[#9aabff]">92%</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div className="h-full w-[92%] rounded-full bg-[#5271FF]" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Heading & E-E-A-T Checks */}
      <div className="rounded-2xl border border-slate-200/90 bg-slate-50/90 p-5 dark:border-slate-800 dark:bg-[#111827]">
        <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
          Live Audit Checks
        </span>
        <ul className="mt-3 space-y-2.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
          {[
            "Single H1 aligned with search intent",
            "Clean H2 → H3 semantic hierarchy",
            "E-E-A-T author & proof signals detected",
            "Internal links & anchor text balanced",
            "AI Overview direct-answer block ready",
          ].map((item) => (
            <li key={item} className="flex items-start gap-2">
              <CheckCircle2
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function TechnicalPreviewPanel() {
  const vitals = [
    { label: "LCP", value: "1.2s", pct: "88%", status: "Good" },
    { label: "INP", value: "48ms", pct: "94%", status: "Good" },
    { label: "CLS", value: "0.01", pct: "98%", status: "Good" },
  ];

  return (
    <div className="space-y-4">
      {/* Core Web Vitals Row */}
      <div className="grid grid-cols-3 gap-3">
        {vitals.map((v) => (
          <div
            key={v.label}
            className="rounded-2xl border border-slate-200/90 bg-slate-50/90 p-4 dark:border-slate-800 dark:bg-[#111827]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                {v.label}
              </span>
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                {v.status}
              </span>
            </div>
            <p className="mt-2 text-lg font-black text-slate-900 sm:text-xl dark:text-white">
              {v.value}
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-emerald-500"
                style={{
                  width: v.pct,
                  animation: "homeStudioPulseBar 2.8s ease-in-out infinite",
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Crawl & Schema Validator */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/90 bg-slate-50/90 p-4 dark:border-slate-800 dark:bg-[#111827]">
          <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
            Crawl &amp; Indexability
          </span>
          <div className="mt-2.5 grid grid-cols-2 gap-2 text-[11px] font-bold">
            {["robots.txt ✓", "sitemap.xml ✓", "Canonical ✓", "HTTPS / TLS ✓"].map(
              (tag) => (
                <span
                  key={tag}
                  className="rounded-lg border border-emerald-300/70 bg-emerald-50 px-2.5 py-1.5 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                >
                  {tag}
                </span>
              ),
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-slate-900 p-4 font-mono text-[11px] text-slate-200 dark:border-slate-800 dark:bg-[#080D1A]">
          <div className="flex items-center justify-between text-[10px] text-emerald-400">
            <span>JSON-LD @graph Validator</span>
            <span>0 Errors</span>
          </div>
          <pre className="mt-2 overflow-x-auto leading-relaxed text-blue-200">
{`{
  "@type": "SoftwareApplication",
  "speakable": ["h1", ".summary"],
  "citationReady": true
}`}
          </pre>
        </div>
      </div>
    </div>
  );
}

function OffPagePreviewPanel() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {/* Authority & AI Citation Signals */}
      <div className="rounded-2xl border border-slate-200/90 bg-slate-50/90 p-5 dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
            AI Citation &amp; Mention Signals
          </span>
          <TrendingUp
            className="h-4 w-4 text-emerald-500"
            aria-hidden="true"
          />
        </div>
        <div className="mt-4 space-y-3">
          {[
            { name: "Google AI Overviews", score: "High Fit", pct: "91%" },
            { name: "Perplexity Citations", score: "Indexed", pct: "86%" },
            { name: "ChatGPT Search", score: "Verified", pct: "84%" },
          ].map((row) => (
            <div key={row.name}>
              <div className="flex justify-between text-xs font-semibold text-slate-800 dark:text-slate-200">
                <span>{row.name}</span>
                <span className="text-[#4361EE] dark:text-[#9aabff]">
                  {row.score}
                </span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#5271FF] to-sky-400"
                  style={{ width: row.pct }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Backlink & Digital PR Opportunities */}
      <div className="rounded-2xl border border-slate-200/90 bg-slate-50/90 p-5 dark:border-slate-800 dark:bg-[#111827]">
        <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
          Authority &amp; Outreach Queue
        </span>
        <div className="mt-3 space-y-2.5">
          {[
            {
              title: "Competitor Backlink Gap",
              meta: "18 referring domains missing",
              pill: "High Impact",
            },
            {
              title: "Unlinked Brand Mentions",
              meta: "7 editorial mentions ready for outreach",
              pill: "Quick Win",
            },
            {
              title: "Original Data Study Pitch",
              meta: "Auto-drafted journalist angle",
              pill: "Digital PR",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-[#0B1221]"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                  {item.title}
                </p>
                <p className="truncate text-[11px] text-slate-600 dark:text-slate-400">
                  {item.meta}
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-[#5271FF]/12 px-2 py-0.5 text-[10px] font-bold text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#9aabff]">
                {item.pill}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StrategyPreviewPanel() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {/* Keyword Clusters */}
      <div className="rounded-2xl border border-slate-200/90 bg-slate-50/90 p-5 dark:border-slate-800 dark:bg-[#111827]">
        <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
          Keyword Clusters &amp; Editorial Queue
        </span>
        <div className="mt-3 flex flex-wrap gap-2">
          {[
            { term: "Technical SEO Checklist", intent: "Info" },
            { term: "AI Overview Optimization", intent: "Guide" },
            { term: "Core Web Vitals Audit", intent: "Tool" },
            { term: "E-E-A-T Content Strategy", intent: "Pillar" },
          ].map((kw) => (
            <span
              key={kw.term}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-800 dark:border-slate-700 dark:bg-[#0B1221] dark:text-slate-200"
            >
              <span>{kw.term}</span>
              <span className="rounded bg-[#5271FF]/15 px-1.5 py-0.5 text-[9px] text-[#4361EE] dark:text-[#9aabff]">
                {kw.intent}
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Synced Brand DNA Vault */}
      <div className="rounded-2xl border border-[#5271FF]/30 bg-gradient-to-br from-[#5271FF]/[0.07] to-transparent p-5 dark:border-[#5271FF]/35 dark:bg-[#111827]">
        <div className="flex items-center gap-2">
          <ShieldCheck
            className="h-4 w-4 text-[#4361EE] dark:text-[#9aabff]"
            aria-hidden="true"
          />
          <span className="text-xs font-bold text-slate-900 dark:text-white">
            Brand DNA Vault · Synced
          </span>
        </div>
        <ul className="mt-3 space-y-2 text-xs font-medium text-slate-700 dark:text-slate-300">
          <li>• Voice &amp; editorial guardrails active across 12 tools</li>
          <li>• Verified product facts &amp; entity graph attached</li>
          <li>• Auto-applied to SEO audits, briefs, email &amp; social</li>
        </ul>
      </div>
    </div>
  );
}
