"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Code2,
  FileSearch,
  Gauge,
  Globe,
  Link2,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wrench,
} from "lucide-react";

type WorkbenchId = "on-page" | "technical" | "off-page";

interface WorkbenchMeta {
  id: WorkbenchId;
  label: string;
  shortDesc: string;
  metricBadge: string;
  href: string;
  ctaLabel: string;
  statusText: string;
  icon: React.ComponentType<{ className?: string }>;
}

const WORKBENCHES: WorkbenchMeta[] = [
  {
    id: "on-page",
    label: "On-Page SEO",
    shortDesc: "36-factor audit & AI citation checks",
    metricBadge: "94/100",
    href: "/studio/on-page",
    ctaLabel: "Open On-Page Workbench",
    statusText: "Analyzing /guides/ai-search-seo",
    icon: FileSearch,
  },
  {
    id: "technical",
    label: "Technical SEO",
    shortDesc: "Core Web Vitals, @graph & /llms.txt",
    metricBadge: "0 Errors",
    href: "/studio/technical",
    ctaLabel: "Open Technical Workbench",
    statusText: "Inspecting Core Web Vitals & Schema",
    icon: Gauge,
  },
  {
    id: "off-page",
    label: "Off-Page SEO",
    shortDesc: "Authority radar & outreach drafts",
    metricBadge: "DR 62",
    href: "/studio/off-page",
    ctaLabel: "Open Off-Page Workbench",
    statusText: "Tracking referring domains & outreach",
    icon: Link2,
  },
];

const CYCLE_DURATION_MS = 5600;

/* -------------------------------------------------------------------------- */
/* RIGHT STAGE 1: ON-PAGE SEO WORKBENCH                                       */
/* -------------------------------------------------------------------------- */
function OnPageStage({ reduced }: { reduced: boolean }) {
  const [fixed, setFixed] = useState(reduced);

  useEffect(() => {
    if (reduced) {
      setFixed(true);
      return;
    }
    setFixed(false);
    const timer = window.setTimeout(() => setFixed(true), 1900);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  const score = fixed ? 94 : 91;
  // Circle r = 36 => circumference ≈ 226.2
  const dashOffset = 226.2 * (1 - score / 100);

  return (
    <div className="flex h-full flex-col justify-between gap-5">
      {/* Top Score + SERP Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
        {/* Live Animated Score Ring */}
        <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 sm:col-span-5 dark:border-slate-800 dark:bg-[#09101F]">
          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
            <svg viewBox="0 0 84 84" className="h-20 w-20 -rotate-90">
              <circle
                cx="42"
                cy="42"
                r="36"
                fill="none"
                stroke="currentColor"
                strokeWidth="6.5"
                className="text-slate-200 dark:text-slate-800"
              />
              <motion.circle
                cx="42"
                cy="42"
                r="36"
                fill="none"
                stroke={fixed ? "#10B981" : "#5271FF"}
                strokeWidth="6.5"
                strokeLinecap="round"
                strokeDasharray="226.2"
                initial={{ strokeDashoffset: reduced ? dashOffset : 226.2 * 0.14 }}
                animate={{ strokeDashoffset: dashOffset }}
                transition={{ duration: 0.7, ease: "easeOut" }}
              />
            </svg>
            <div className="absolute text-center">
              <span className="block text-xl leading-none font-black text-slate-900 dark:text-white">
                {score}
              </span>
              <span className="text-[9px] font-bold tracking-wider text-slate-400 uppercase">
                Score
              </span>
            </div>
          </div>

          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-900 dark:text-white">
              On-Page Health
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {fixed ? "All priority checks passed" : "1 quick win detected"}
            </p>
            <span
              className={`mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold transition-colors ${
                fixed
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : "bg-[#5271FF]/15 text-[#4361EE] dark:text-[#9aabff]"
              }`}
            >
              {fixed ? "+3 pts applied" : "Auto-fix ready"}
            </span>
          </div>
        </div>

        {/* SERP Pixel Width & Entity Coverage */}
        <div className="flex flex-col justify-center gap-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 sm:col-span-7 dark:border-slate-800 dark:bg-[#09101F]">
          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                SERP Title Pixel Width
              </span>
              <span className="font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                564 / 600px · Optimal
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <motion.div
                initial={{ width: reduced ? "94%" : "0%" }}
                animate={{ width: "94%" }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="h-full rounded-full bg-gradient-to-r from-[#5271FF] to-emerald-500"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Top-10 SERP Entity Coverage
              </span>
              <span className="font-mono text-[11px] font-bold text-[#4361EE] dark:text-[#9aabff]">
                {fixed ? "96%" : "89%"}
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <motion.div
                animate={{ width: fixed ? "96%" : "89%" }}
                transition={{ duration: 0.55, ease: "easeOut" }}
                className="h-full rounded-full bg-[#5271FF]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Live Diagnostic Checklist with Interactive 1-Click Fix */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-[#0D162A]">
          <div className="flex items-center gap-2.5">
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-emerald-500"
              aria-hidden="true"
            />
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Answer-first H1 &amp; semantic H2–H3 hierarchy
            </span>
          </div>
          <span className="font-mono text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
            PASS
          </span>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-[#0D162A]">
          <div className="flex items-center gap-2.5">
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-emerald-500"
              aria-hidden="true"
            />
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Internal links &amp; anchor diversity (7 contextual links)
            </span>
          </div>
          <span className="font-mono text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
            PASS
          </span>
        </div>

        <div
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 transition-colors duration-300 ${
            fixed
              ? "border-emerald-500/35 bg-emerald-50/70 dark:border-emerald-500/30 dark:bg-emerald-500/10"
              : "border-[#5271FF]/40 bg-[#5271FF]/[0.06] dark:border-[#5271FF]/40 dark:bg-[#5271FF]/10"
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            {fixed ? (
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-emerald-500"
                aria-hidden="true"
              />
            ) : (
              <Wrench
                className="h-4 w-4 shrink-0 text-[#4361EE] dark:text-[#9aabff]"
                aria-hidden="true"
              />
            )}
            <span className="truncate text-xs font-semibold text-slate-900 dark:text-white">
              {fixed
                ? "FAQ block & citation summary injected"
                : "Add FAQ summary block for AI Overviews"}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setFixed((prev) => !prev)}
            className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
              fixed
                ? "bg-emerald-600 text-white hover:bg-emerald-700"
                : "bg-[#5271FF] text-white hover:bg-[#4361EE]"
            }`}
          >
            {fixed ? "Fixed (+3)" : "1-Click Fix"}
          </button>
        </div>
      </div>

      {/* Bottom AI Citation Readiness Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-2.5 dark:border-slate-800 dark:bg-[#09101F]">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-300">
          <Sparkles className="h-3.5 w-3.5 text-[#5271FF]" aria-hidden="true" />
          AI Citation Readiness
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {["Google AI", "ChatGPT", "Perplexity"].map((engine) => (
            <span
              key={engine}
              className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-slate-700 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700"
            >
              <Check className="h-2.5 w-2.5 text-emerald-500" aria-hidden="true" />
              {engine}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* RIGHT STAGE 2: TECHNICAL SEO WORKBENCH                                     */
/* -------------------------------------------------------------------------- */
const TECHNICAL_CWV = [
  { label: "LCP", detail: "Largest Paint", value: "1.1s", pct: 91 },
  { label: "INP", detail: "Interaction", value: "42ms", pct: 95 },
  { label: "CLS", detail: "Layout Shift", value: "0.01", pct: 98 },
  { label: "TTFB", detail: "Server Edge", value: "176ms", pct: 89 },
];

const TECHNICAL_CHECKS = [
  { label: "@graph JSON-LD Schema", detail: "3 linked entities valid" },
  { label: "/llms.txt AI Discovery", detail: "Indexed & crawler ready" },
  { label: "Robots & XML Sitemap", detail: "148 URLs · 0 blocked" },
  { label: "Canonical & HTTPS Lock", detail: "Strict single-host" },
];

function TechnicalStage({ reduced }: { reduced: boolean }) {
  return (
    <div className="flex h-full flex-col justify-between gap-5">
      {/* Core Web Vitals Telemetry Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TECHNICAL_CWV.map((m, idx) => (
          <div
            key={m.label}
            className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-[#09101F]"
          >
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-xs font-extrabold text-slate-900 dark:text-white">
                {m.label}
              </span>
              <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {m.value}
              </span>
            </div>
            <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
              {m.detail}
            </p>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <motion.div
                initial={{ width: reduced ? `${m.pct}%` : "0%" }}
                animate={{ width: `${m.pct}%` }}
                transition={{
                  duration: 0.75,
                  delay: reduced ? 0 : 0.08 + idx * 0.08,
                  ease: "easeOut",
                }}
                className="h-full rounded-full bg-gradient-to-r from-[#5271FF] to-emerald-400"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Crawl Matrix + Live Schema / llms.txt Inspector */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
        <div className="space-y-2 sm:col-span-6">
          {TECHNICAL_CHECKS.map((item, idx) => (
            <motion.div
              key={item.label}
              initial={reduced ? false : { opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: reduced ? 0 : idx * 0.08 }}
              className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-[#0D162A]"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                  {item.label}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  {item.detail}
                </p>
              </div>
              <ShieldCheck
                className="h-4 w-4 shrink-0 text-emerald-500"
                aria-hidden="true"
              />
            </motion.div>
          ))}
        </div>

        {/* High-Contrast Developer Code Inspector */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#0A1020] p-4 font-mono text-[11px] text-slate-200 sm:col-span-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#9aabff]">
              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
              schema.json + llms.txt
            </span>
            <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
              VALID
            </span>
          </div>
          <pre className="mt-3 overflow-x-auto leading-relaxed text-slate-300">
            <code>{`{
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "name": "Acme" },
    { "@type": "Article", "headline": "..." },
    { "@type": "FAQPage", "mainEntity": 4 }
  ]
}`}</code>
          </pre>
          <div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-2.5 text-[10px] text-slate-400">
            <span>/llms.txt · 200 OK</span>
            <span className="text-emerald-400">GPTBot · PerplexityBot ✓</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* RIGHT STAGE 3: OFF-PAGE SEO WORKBENCH                                      */
/* -------------------------------------------------------------------------- */
const VELOCITY_MONTHS = [
  { month: "Jul", count: 19, pct: 40 },
  { month: "Aug", count: 24, pct: 50 },
  { month: "Sep", count: 31, pct: 64 },
  { month: "Oct", count: 36, pct: 75 },
  { month: "Nov", count: 42, pct: 88 },
  { month: "Dec", count: 48, pct: 100 },
];

const BACKLINK_OPPORTUNITIES = [
  {
    domain: "searchengineland.com",
    dr: 91,
    type: "Editorial Citation",
    status: "Outreach Drafted",
  },
  {
    domain: "dev.to/engineering",
    dr: 88,
    type: "Technical Guide",
    status: "Verified Live",
  },
  {
    domain: "indiehackers.com",
    dr: 84,
    type: "Founder Case Study",
    status: "Ready to Send",
  },
];

function OffPageStage({ reduced }: { reduced: boolean }) {
  const [selectedRow, setSelectedRow] = useState(0);

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      {/* Authority KPIs */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-[#09101F]">
          <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Domain Rating
          </p>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl font-black text-slate-900 dark:text-white">
              62
            </span>
            <span className="inline-flex items-center text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="mr-0.5 h-3 w-3" aria-hidden="true" />
              +4
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-[#09101F]">
          <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Referring Domains
          </p>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl font-black text-slate-900 dark:text-white">
              48
            </span>
            <span className="text-[10px] font-bold text-[#4361EE] dark:text-[#9aabff]">
              +18 / 90d
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-[#09101F]">
          <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Dofollow Health
          </p>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl font-black text-slate-900 dark:text-white">
              94%
            </span>
            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
              Clean
            </span>
          </div>
        </div>
      </div>

      {/* Animated 6-Month Backlink Velocity Chart */}
      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#09101F]">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
            Referring Domain Velocity
          </span>
          <span className="font-mono text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
            +152% in 6 months
          </span>
        </div>
        <div className="grid h-24 grid-cols-6 items-end gap-2.5">
          {VELOCITY_MONTHS.map((m, idx) => (
            <div key={m.month} className="flex h-full flex-col items-center justify-end gap-1.5">
              <div className="flex h-full w-full items-end">
                <motion.div
                  initial={{ height: reduced ? `${m.pct}%` : "8%" }}
                  animate={{ height: `${m.pct}%` }}
                  transition={{
                    duration: 0.65,
                    delay: reduced ? 0 : idx * 0.07,
                    ease: "easeOut",
                  }}
                  className={`w-full rounded-t-lg ${
                    idx === VELOCITY_MONTHS.length - 1
                      ? "bg-gradient-to-t from-[#4361EE] to-[#5271FF]"
                      : "bg-[#5271FF]/30 dark:bg-[#5271FF]/40"
                  }`}
                />
              </div>
              <span className="font-mono text-[10px] font-medium text-slate-500 dark:text-slate-400">
                {m.month}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* High-Authority Backlink Radar */}
      <div className="space-y-2">
        {BACKLINK_OPPORTUNITIES.map((item, idx) => {
          const active = idx === selectedRow;
          return (
            <button
              key={item.domain}
              type="button"
              onClick={() => setSelectedRow(idx)}
              className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                active
                  ? "border-[#5271FF]/50 bg-[#5271FF]/[0.06] dark:border-[#5271FF]/50 dark:bg-[#5271FF]/15"
                  : "border-slate-200/80 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#0D162A] dark:hover:border-slate-700"
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="inline-flex h-6 w-11 shrink-0 items-center justify-center rounded-md bg-slate-900 font-mono text-[10px] font-bold text-white dark:bg-slate-800">
                  DR {item.dr}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                    {item.domain}
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    {item.type}
                  </p>
                </div>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                  item.status === "Verified Live"
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "bg-[#5271FF]/15 text-[#4361EE] dark:text-[#9aabff]"
                }`}
              >
                {item.status}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* MAIN COMPONENT — STUDIO SPLIT-PANEL SEO DASHBOARD (LEFT NAV + RIGHT STAGE) */
/* -------------------------------------------------------------------------- */
export default function HomeSeoWorkbenchSimulator() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.25 });
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const activeWorkbench = WORKBENCHES[activeIdx];
  const isAutoPlaying =
    inView && !isPaused && !isHovered && !prefersReducedMotion;

  useEffect(() => {
    if (!isAutoPlaying) return;

    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % WORKBENCHES.length);
    }, CYCLE_DURATION_MS);

    return () => window.clearInterval(timer);
  }, [isAutoPlaying]);

  return (
    <section
      ref={sectionRef}
      id="studio-seo-ecosystem"
      aria-labelledby="studio-ecosystem-heading"
      className="relative"
    >
      {/* Section Header */}
      <div className="mx-auto mb-10 max-w-3xl text-center">
        <p className="text-xs font-bold tracking-[0.14em] text-[#4361EE] uppercase dark:text-[#8fa3ff]">
          SEO Studio Workbenches
        </p>
        <h2
          id="studio-ecosystem-heading"
          className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
        >
          On-Page, Technical &amp; Off-Page SEO — inside one Studio
        </h2>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
          Your connected domain feeds all three workbenches automatically.
          Switch modules on the left—or watch the live workspace cycle through
          real diagnostics.
        </p>
      </div>

      {/* Studio Split-Panel Dashboard Shell */}
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xl shadow-slate-900/[0.05] dark:border-slate-800 dark:bg-[#0B1222]"
      >
        {/* Minimal Studio Workspace Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-slate-50/90 px-5 py-3.5 sm:px-6 dark:border-slate-800 dark:bg-[#080E1C]">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#5271FF]/12 px-2.5 py-1 text-xs font-extrabold text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#9aabff]">
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              SEO Studio
            </span>
            <span className="hidden h-4 w-px bg-slate-300 sm:inline-block dark:bg-slate-700" />
            <span className="inline-flex items-center gap-2 font-mono text-xs font-medium text-slate-600 dark:text-slate-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              acme-cloud.io
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs font-medium text-slate-500 md:inline dark:text-slate-400">
              {activeWorkbench.statusText}
            </span>
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-label={
                isPaused
                  ? "Resume automatic workbench cycling"
                  : "Pause automatic workbench cycling"
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-slate-300 hover:text-slate-950 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-200 dark:hover:border-slate-600"
            >
              {isPaused ? (
                <>
                  <Play className="h-3 w-3" aria-hidden="true" />
                  <span>Play</span>
                </>
              ) : (
                <>
                  <Pause className="h-3 w-3" aria-hidden="true" />
                  <span>Pause</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Left Sidebar Panel + Right Animated Workspace Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* LEFT PANEL: Studio Sidebar Navigation */}
          <aside className="flex flex-col justify-between border-b border-slate-200/80 bg-slate-50/60 p-4 sm:p-5 lg:col-span-4 lg:border-r lg:border-b-0 dark:border-slate-800 dark:bg-[#080E1C]/80">
            <div>
              <p className="mb-3 px-2 font-mono text-[10px] font-bold tracking-[0.14em] text-slate-400 uppercase dark:text-slate-500">
                Workbenches (3)
              </p>

              <div className="space-y-2" role="tablist" aria-label="SEO Workbenches">
                {WORKBENCHES.map((wb, idx) => {
                  const active = idx === activeIdx;
                  const Icon = wb.icon;

                  return (
                    <button
                      key={wb.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveIdx(idx)}
                      className={`group relative w-full overflow-hidden rounded-2xl border p-3.5 text-left transition-all duration-200 ${
                        active
                          ? "border-[#5271FF]/45 bg-white shadow-sm shadow-[#5271FF]/10 dark:border-[#5271FF]/50 dark:bg-[#101A30]"
                          : "border-transparent bg-transparent hover:border-slate-200/90 hover:bg-white/70 dark:hover:border-slate-800 dark:hover:bg-[#0E1629]/70"
                      }`}
                    >
                      {/* Active Brand Blue Left Indicator */}
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute top-3 bottom-3 left-0 w-1 rounded-r-full bg-[#5271FF]"
                        />
                      )}

                      <div className="flex items-start justify-between gap-2.5 pl-1">
                        <div className="flex items-start gap-3">
                          <span
                            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                              active
                                ? "bg-[#5271FF] text-white shadow-xs shadow-[#5271FF]/30"
                                : "bg-slate-200/75 text-slate-600 group-hover:bg-[#5271FF]/12 group-hover:text-[#4361EE] dark:bg-slate-800 dark:text-slate-300 dark:group-hover:bg-[#5271FF]/20 dark:group-hover:text-[#9aabff]"
                            }`}
                          >
                            <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                          </span>
                          <div>
                            <p
                              className={`text-sm font-extrabold ${
                                active
                                  ? "text-slate-950 dark:text-white"
                                  : "text-slate-700 dark:text-slate-200"
                              }`}
                            >
                              {wb.label}
                            </p>
                            <p className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                              {wb.shortDesc}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                            active
                              ? "bg-[#5271FF]/12 text-[#4361EE] dark:bg-[#5271FF]/25 dark:text-[#9aabff]"
                              : "bg-slate-200/70 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                          }`}
                        >
                          {wb.metricBadge}
                        </span>
                      </div>

                      {/* Auto-Advance Progress Line on Active Workbench */}
                      {active && isAutoPlaying && (
                        <motion.span
                          key={`progress-${wb.id}-${activeIdx}`}
                          aria-hidden="true"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{
                            duration: CYCLE_DURATION_MS / 1000,
                            ease: "linear",
                          }}
                          style={{ transformOrigin: "left" }}
                          className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-[#4361EE] to-[#5271FF]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Sidebar CTA */}
            <div className="mt-5 border-t border-slate-200/80 pt-4 dark:border-slate-800">
              <Link
                href={activeWorkbench.href}
                className="flex w-full items-center justify-between rounded-xl bg-gradient-to-r from-[#5271FF] to-[#3B6EF5] px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-[#5271FF]/25 transition hover:opacity-95 active:scale-[0.99]"
              >
                <span>{activeWorkbench.ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </aside>

          {/* RIGHT PANEL: Live Animated Workbench Stage */}
          <div className="flex min-h-[420px] flex-col p-5 sm:p-6 lg:col-span-8 lg:p-7">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {activeWorkbench.label}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activeWorkbench.shortDesc}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Live Sync
              </span>
            </div>

            <div className="flex-1">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeWorkbench.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: "easeOut" }}
                  className="h-full"
                >
                  {activeWorkbench.id === "on-page" && (
                    <OnPageStage reduced={prefersReducedMotion} />
                  )}
                  {activeWorkbench.id === "technical" && (
                    <TechnicalStage reduced={prefersReducedMotion} />
                  )}
                  {activeWorkbench.id === "off-page" && (
                    <OffPageStage reduced={prefersReducedMotion} />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
