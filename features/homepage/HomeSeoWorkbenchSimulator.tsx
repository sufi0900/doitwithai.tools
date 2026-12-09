"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  ExternalLink,
  FileSearch,
  Gauge,
  Globe,
  Layers,
  Link2,
  MousePointer2,
  Pause,
  Play,
  Search,
  Sparkles,
  Wrench,
} from "lucide-react";

type WorkbenchIndex = 0 | 1 | 2 | 3;

interface WorkbenchConfig {
  id: "on-page" | "technical" | "off-page" | "keywords";
  step: string;
  label: string;
  shortLabel: string;
  route: string;
  cta: string;
  durationMs: number;
  icon: React.ComponentType<{ className?: string }>;
}

const WORKBENCHES: WorkbenchConfig[] = [
  {
    id: "on-page",
    step: "01",
    label: "On-Page SEO",
    shortLabel: "On-Page",
    route: "/studio/on-page",
    cta: "Open On-Page Workbench",
    durationMs: 7400,
    icon: FileSearch,
  },
  {
    id: "technical",
    step: "02",
    label: "Technical SEO",
    shortLabel: "Technical",
    route: "/studio/technical",
    cta: "Open Technical Workbench",
    durationMs: 7400,
    icon: Gauge,
  },
  {
    id: "off-page",
    step: "03",
    label: "Off-Page SEO",
    shortLabel: "Off-Page",
    route: "/studio/off-page",
    cta: "Open Off-Page Workbench",
    durationMs: 7600,
    icon: Globe,
  },
  {
    id: "keywords",
    step: "04",
    label: "Keyword Planner",
    shortLabel: "Keywords",
    route: "/studio/keywords",
    cta: "Open Keyword Planner",
    durationMs: 7600,
    icon: Layers,
  },
];

function AnimatedCursor({
  x,
  y,
  clicking,
  visible,
}: {
  x: string;
  y: string;
  clicking?: boolean;
  visible: boolean;
}) {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0, left: x, top: y }}
      animate={{
        opacity: visible ? 1 : 0,
        left: x,
        top: y,
        scale: clicking ? 0.84 : 1,
      }}
      transition={{
        left: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
        top: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
        scale: { duration: 0.14 },
        opacity: { duration: 0.2 },
      }}
      className="pointer-events-none absolute z-30"
    >
      <div className="relative">
        {clicking && (
          <motion.span
            initial={{ scale: 0.4, opacity: 0.85 }}
            animate={{ scale: 2.1, opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute -left-2 -top-2 h-6 w-6 rounded-full border-2 border-[#4361EE] bg-[#4361EE]/20"
          />
        )}
        <MousePointer2 className="h-5 w-5 fill-slate-900 text-white drop-shadow-[0_3px_6px_rgba(0,0,0,0.35)] dark:fill-white dark:text-slate-950" />
      </div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* 01. ON-PAGE SEO — FOCUSED URL ENTRY → CLICK → SEQUENTIAL 36-FACTOR AUDIT   */
/* -------------------------------------------------------------------------- */
const ONPAGE_URL = "https://acmecloud.io/guides/saas-seo";

const ONPAGE_CHECKS = [
  {
    label: "Title Pixel Width (568px / 600px)",
    status: "Passed",
    ok: true,
  },
  {
    label: "H1 → H2 → H3 Semantic Hierarchy",
    status: "Passed",
    ok: true,
  },
  {
    label: "Entity Coverage vs Top 10 SERP (92%)",
    status: "Strong",
    ok: true,
  },
  {
    label: "FAQPage Schema on 3 H3 Questions",
    status: "1-Click Fix",
    ok: false,
  },
];

function OnPageStage({ reduced }: { reduced: boolean }) {
  const [typed, setTyped] = useState(reduced ? ONPAGE_URL.length : 0);
  const [phase, setPhase] = useState<"typing" | "clicking" | "scanning" | "done">(
    reduced ? "done" : "typing",
  );
  const [revealed, setRevealed] = useState(reduced ? ONPAGE_CHECKS.length : 0);

  useEffect(() => {
    if (reduced) {
      setTyped(ONPAGE_URL.length);
      setPhase("done");
      setRevealed(ONPAGE_CHECKS.length);
      return;
    }

    setTyped(0);
    setPhase("typing");
    setRevealed(0);

    const timers: number[] = [];
    for (let i = 1; i <= ONPAGE_URL.length; i++) {
      timers.push(window.setTimeout(() => setTyped(i), 180 + i * 36));
    }

    timers.push(window.setTimeout(() => setPhase("clicking"), 1750));
    timers.push(window.setTimeout(() => setPhase("scanning"), 2300));
    timers.push(window.setTimeout(() => setPhase("done"), 3350));
    timers.push(window.setTimeout(() => setRevealed(1), 3550));
    timers.push(window.setTimeout(() => setRevealed(2), 4050));
    timers.push(window.setTimeout(() => setRevealed(3), 4550));
    timers.push(window.setTimeout(() => setRevealed(4), 5050));

    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [reduced]);

  const isCompact = phase === "scanning" || phase === "done";

  return (
    <div className="relative flex h-[396px] w-full flex-col justify-center overflow-hidden rounded-xl border border-slate-200/90 bg-white px-6 py-6 sm:px-8 dark:border-slate-800 dark:bg-[#0E1629]/80">
      {!reduced && (
        <AnimatedCursor
          visible={phase === "typing" || phase === "clicking"}
          x={phase === "clicking" ? "77%" : "46%"}
          y={phase === "clicking" ? "55%" : "53%"}
          clicking={phase === "clicking"}
        />
      )}

      <motion.div
        layout
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        className={`mx-auto w-full max-w-3xl ${isCompact ? "mb-auto" : ""}`}
      >
        <AnimatePresence mode="wait">
          {!isCompact ? (
            <motion.div
              key="onpage-input"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="mx-auto max-w-xl space-y-4 text-center"
            >
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#4361EE]/10 text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#9aabff]">
                <FileSearch className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  Audit any page across 36 On-Page &amp; GEO factors
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Check SERP pixel width, entity depth, internal links, and E-E-A-T
                  signals in one scan.
                </p>
              </div>
              <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200 bg-slate-50/80 p-2 shadow-sm sm:flex-row sm:items-center dark:border-slate-700/80 dark:bg-[#09101F]">
                <div className="flex flex-1 items-center gap-2.5 truncate px-3 py-2 text-left font-mono text-xs text-slate-900 sm:text-sm dark:text-white">
                  <Search
                    className="h-4 w-4 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    {ONPAGE_URL.slice(0, typed) || (
                      <span className="text-slate-400">
                        https://yourdomain.com/page
                      </span>
                    )}
                    {phase === "typing" && (
                      <span className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-[#4361EE] align-middle" />
                    )}
                  </span>
                </div>
                <motion.div
                  animate={{ scale: phase === "clicking" ? 0.94 : 1 }}
                  transition={{ duration: 0.14 }}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#4361EE] px-4 py-2.5 text-xs font-semibold text-white shadow-sm"
                >
                  <span>Analyze Page</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </motion.div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="onpage-results"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="space-y-4"
            >
              {/* Compact Audited URL Bar */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/90 px-4 py-3 dark:border-slate-800 dark:bg-[#09101F]">
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate font-mono text-xs font-semibold text-slate-800 sm:text-sm dark:text-slate-200">
                    acmecloud.io/guides/saas-seo
                  </span>
                  <span
                    className={`shrink-0 text-xs font-semibold ${
                      phase === "done"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-[#4361EE] dark:text-[#9aabff]"
                    }`}
                  >
                    {phase === "done"
                      ? "36 Factors Checked"
                      : "Auditing live DOM & SERP..."}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <motion.div
                    initial={{ width: "10%" }}
                    animate={{ width: phase === "done" ? "100%" : "72%" }}
                    transition={{ duration: 0.9, ease: "easeOut" }}
                    className={`h-full rounded-full ${
                      phase === "done" ? "bg-emerald-500" : "bg-[#4361EE]"
                    }`}
                  />
                </div>
              </div>

              {/* Clip-by-Clip Score + Audit Rows */}
              {phase === "done" && (
                <div className="grid gap-4 md:grid-cols-12">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                    className="flex flex-col items-center justify-center rounded-xl border border-slate-200/90 bg-slate-50/70 p-5 text-center md:col-span-4 dark:border-slate-800 dark:bg-[#09101F]"
                  >
                    <div className="relative flex h-24 w-24 items-center justify-center">
                      <svg viewBox="0 0 80 80" className="h-24 w-24 -rotate-90">
                        <circle
                          cx="40"
                          cy="40"
                          r="33"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="7"
                          className="text-slate-200 dark:text-slate-800"
                        />
                        <motion.circle
                          cx="40"
                          cy="40"
                          r="33"
                          fill="none"
                          stroke="#4361EE"
                          strokeWidth="7"
                          strokeLinecap="round"
                          strokeDasharray="207.3"
                          initial={{ strokeDashoffset: 207.3 }}
                          animate={{ strokeDashoffset: 12.4 }}
                          transition={{ duration: 0.9, ease: "easeOut" }}
                        />
                      </svg>
                      <span className="absolute text-2xl font-black text-slate-900 dark:text-white">
                        94
                      </span>
                    </div>
                    <p className="mt-2 text-xs font-bold text-slate-900 dark:text-white">
                      On-Page Health
                    </p>
                    <p className="mt-0.5 text-[11px] text-emerald-600 dark:text-emerald-400">
                      33 Passed · 3 Quick Wins
                    </p>
                  </motion.div>

                  <div className="space-y-2 md:col-span-8">
                    {ONPAGE_CHECKS.slice(0, revealed).map((row) => (
                      <motion.div
                        key={row.label}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.28 }}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white px-4 py-3 text-xs dark:border-slate-800 dark:bg-[#111B33]/80"
                      >
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {row.label}
                        </span>
                        <span
                          className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                            row.ok
                              ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                              : "bg-amber-500/12 text-amber-700 dark:text-amber-300"
                          }`}
                        >
                          {row.status}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 02. TECHNICAL SEO — FOCUSED SITE INSPECT → CWV GAUGES → SCHEMA & LLMS.TXT  */
/* -------------------------------------------------------------------------- */
const TECH_DOMAIN = "acmecloud.io";

const CWV_METRICS = [
  { label: "LCP (Largest Paint)", val: "1.2s", pct: 88 },
  { label: "INP (Interaction)", val: "48ms", pct: 94 },
  { label: "CLS (Layout Shift)", val: "0.01", pct: 98 },
];

const TECH_CHECKS = [
  {
    icon: Code2,
    title: "JSON-LD @graph Schema",
    detail: "SoftwareApplication + FAQPage + BreadcrumbList",
    badge: "0 Errors",
  },
  {
    icon: Sparkles,
    title: "/llms.txt AI Crawler Manifest",
    detail: "Structured discovery index for ChatGPT, Perplexity & Gemini",
    badge: "Ready",
  },
  {
    icon: Wrench,
    title: "Robots.txt & XML Sitemap",
    detail: "142 canonical URLs · HTTPS / HSTS · Brotli edge cache",
    badge: "Valid",
  },
];

function TechnicalStage({ reduced }: { reduced: boolean }) {
  const [typed, setTyped] = useState(reduced ? TECH_DOMAIN.length : 0);
  const [phase, setPhase] = useState<"typing" | "clicking" | "scanning" | "done">(
    reduced ? "done" : "typing",
  );
  const [revealed, setRevealed] = useState(reduced ? TECH_CHECKS.length : 0);

  useEffect(() => {
    if (reduced) {
      setTyped(TECH_DOMAIN.length);
      setPhase("done");
      setRevealed(TECH_CHECKS.length);
      return;
    }

    setTyped(0);
    setPhase("typing");
    setRevealed(0);

    const timers: number[] = [];
    for (let i = 1; i <= TECH_DOMAIN.length; i++) {
      timers.push(window.setTimeout(() => setTyped(i), 220 + i * 68));
    }

    timers.push(window.setTimeout(() => setPhase("clicking"), 1350));
    timers.push(window.setTimeout(() => setPhase("scanning"), 1900));
    timers.push(window.setTimeout(() => setPhase("done"), 2950));
    timers.push(window.setTimeout(() => setRevealed(1), 3500));
    timers.push(window.setTimeout(() => setRevealed(2), 4150));
    timers.push(window.setTimeout(() => setRevealed(3), 4800));

    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [reduced]);

  const isCompact = phase === "scanning" || phase === "done";

  return (
    <div className="relative flex h-[396px] w-full flex-col justify-center overflow-hidden rounded-xl border border-slate-200/90 bg-white px-6 py-6 sm:px-8 dark:border-slate-800 dark:bg-[#0E1629]/80">
      {!reduced && (
        <AnimatedCursor
          visible={phase === "typing" || phase === "clicking"}
          x={phase === "clicking" ? "76%" : "44%"}
          y={phase === "clicking" ? "55%" : "53%"}
          clicking={phase === "clicking"}
        />
      )}

      <motion.div
        layout
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        className={`mx-auto w-full max-w-3xl ${isCompact ? "mb-auto" : ""}`}
      >
        <AnimatePresence mode="wait">
          {!isCompact ? (
            <motion.div
              key="tech-input"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="mx-auto max-w-xl space-y-4 text-center"
            >
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#4361EE]/10 text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#9aabff]">
                <Gauge className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  Inspect Core Web Vitals, @graph Schema &amp; llms.txt
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Verify performance vitals, structured data, and AI crawler
                  readiness from one place.
                </p>
              </div>
              <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200 bg-slate-50/80 p-2 shadow-sm sm:flex-row sm:items-center dark:border-slate-700/80 dark:bg-[#09101F]">
                <div className="flex flex-1 items-center gap-2.5 px-3 py-2 text-left font-mono text-sm text-slate-900 dark:text-white">
                  <Globe
                    className="h-4 w-4 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <span>
                    {TECH_DOMAIN.slice(0, typed) || (
                      <span className="text-slate-400">yourdomain.com</span>
                    )}
                    {phase === "typing" && (
                      <span className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-[#4361EE] align-middle" />
                    )}
                  </span>
                </div>
                <motion.div
                  animate={{ scale: phase === "clicking" ? 0.94 : 1 }}
                  transition={{ duration: 0.14 }}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#4361EE] px-4 py-2.5 text-xs font-semibold text-white shadow-sm"
                >
                  <span>Inspect Site</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </motion.div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="tech-results"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="space-y-3.5"
            >
              {/* Compact Technical Scan Header */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/90 px-4 py-2.5 dark:border-slate-800 dark:bg-[#09101F]">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs font-semibold text-slate-800 sm:text-sm dark:text-slate-200">
                    acmecloud.io
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      phase === "done"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-[#4361EE] dark:text-[#9aabff]"
                    }`}
                  >
                    {phase === "done"
                      ? "All Technical Checks Passed"
                      : "Running CWV, Schema & Crawl Audit..."}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <motion.div
                    initial={{ width: "12%" }}
                    animate={{ width: phase === "done" ? "100%" : "70%" }}
                    transition={{ duration: 0.85, ease: "easeOut" }}
                    className={`h-full rounded-full ${
                      phase === "done" ? "bg-emerald-500" : "bg-[#4361EE]"
                    }`}
                  />
                </div>
              </div>

              {/* Clip 1: Animated Core Web Vitals Strip */}
              {phase === "done" && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28 }}
                  className="grid grid-cols-3 gap-3"
                >
                  {CWV_METRICS.map((m) => (
                    <div
                      key={m.label}
                      className="rounded-xl border border-slate-200/90 bg-slate-50/80 px-3.5 py-3 dark:border-slate-800 dark:bg-[#09101F]"
                    >
                      <p className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {m.label}
                      </p>
                      <p className="mt-1 text-xl font-black text-slate-900 dark:text-white">
                        {m.val}
                      </p>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <motion.div
                          initial={{ width: "0%" }}
                          animate={{ width: `${m.pct}%` }}
                          transition={{ duration: 0.7, ease: "easeOut" }}
                          className="h-full rounded-full bg-emerald-500"
                        />
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}

              {/* Clip 2: Sequential Schema, llms.txt & Crawl Rows */}
              <div className="space-y-2">
                {TECH_CHECKS.slice(0, revealed).map((item) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.title}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.28 }}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-[#111B33]/80"
                    >
                      <div className="flex items-center gap-3">
                        <Icon
                          className="h-4 w-4 shrink-0 text-[#4361EE] dark:text-[#8fa3ff]"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-xs font-semibold text-slate-900 dark:text-white">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {item.detail}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-md bg-emerald-500/12 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                        {item.badge}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 03. OFF-PAGE SEO — FOCUSED GAP SCAN → REVEAL PLAYS → CLICK DRAFT OUTREACH  */
/* -------------------------------------------------------------------------- */
const OFFPAGE_PLAYS = [
  {
    domain: "saasweekly.io/technical-seo-stack",
    dr: "DR 84",
    type: "Unlinked Mention",
  },
  {
    domain: "cloudops.dev/crawl-budget-benchmarks",
    dr: "DR 79",
    type: "Competitor Link Gap",
  },
  {
    domain: "growthhq.com/b2b-seo-tools",
    dr: "DR 74",
    type: "Resource Page",
  },
];

function OffPageStage({ reduced }: { reduced: boolean }) {
  const [phase, setPhase] = useState<
    "idle" | "clicking-scan" | "scanning" | "list" | "hover-row" | "selected"
  >(reduced ? "selected" : "idle");
  const [revealed, setRevealed] = useState(reduced ? OFFPAGE_PLAYS.length : 0);

  useEffect(() => {
    if (reduced) {
      setPhase("selected");
      setRevealed(OFFPAGE_PLAYS.length);
      return;
    }

    setPhase("idle");
    setRevealed(0);

    const timers: number[] = [];
    timers.push(window.setTimeout(() => setPhase("clicking-scan"), 950));
    timers.push(window.setTimeout(() => setPhase("scanning"), 1450));
    timers.push(window.setTimeout(() => setPhase("list"), 2450));
    timers.push(window.setTimeout(() => setRevealed(1), 2650));
    timers.push(window.setTimeout(() => setRevealed(2), 3150));
    timers.push(window.setTimeout(() => setRevealed(3), 3650));
    timers.push(window.setTimeout(() => setPhase("hover-row"), 4550));
    timers.push(window.setTimeout(() => setPhase("selected"), 5450));

    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [reduced]);

  const isCompact =
    phase === "scanning" ||
    phase === "list" ||
    phase === "hover-row" ||
    phase === "selected";

  return (
    <div className="relative flex h-[396px] w-full flex-col justify-center overflow-hidden rounded-xl border border-slate-200/90 bg-white px-6 py-6 sm:px-8 dark:border-slate-800 dark:bg-[#0E1629]/80">
      {!reduced && (
        <AnimatedCursor
          visible={
            phase === "idle" ||
            phase === "clicking-scan" ||
            phase === "hover-row"
          }
          x={
            phase === "hover-row"
              ? "78%"
              : phase === "clicking-scan"
                ? "76%"
                : "48%"
          }
          y={phase === "hover-row" ? "44%" : "55%"}
          clicking={phase === "clicking-scan"}
        />
      )}

      <motion.div
        layout
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        className={`mx-auto w-full max-w-3xl ${isCompact ? "mb-auto" : ""}`}
      >
        <AnimatePresence mode="wait">
          {!isCompact ? (
            <motion.div
              key="offpage-input"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="mx-auto max-w-xl space-y-4 text-center"
            >
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#4361EE]/10 text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#9aabff]">
                <Link2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  Find competitor backlink gaps &amp; unlinked mentions
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Surface high-authority domains linking to rivals and draft
                  personalized outreach in one click.
                </p>
              </div>
              <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200 bg-slate-50/80 p-2 shadow-sm sm:flex-row sm:items-center dark:border-slate-700/80 dark:bg-[#09101F]">
                <div className="flex flex-1 items-center gap-2 px-3 py-2 text-left font-mono text-xs text-slate-800 sm:text-sm dark:text-slate-200">
                  <span>acmecloud.io</span>
                  <span className="text-slate-400">vs</span>
                  <span className="text-[#4361EE] dark:text-[#9aabff]">
                    competitor.io
                  </span>
                </div>
                <motion.div
                  animate={{ scale: phase === "clicking-scan" ? 0.94 : 1 }}
                  transition={{ duration: 0.14 }}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#4361EE] px-4 py-2.5 text-xs font-semibold text-white shadow-sm"
                >
                  <span>Find Backlink Plays</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </motion.div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="offpage-results"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="space-y-3.5"
            >
              <div className="rounded-xl border border-slate-200 bg-slate-50/90 px-4 py-2.5 dark:border-slate-800 dark:bg-[#09101F]">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs font-semibold text-slate-800 sm:text-sm dark:text-slate-200">
                    acmecloud.io · Off-Page Authority
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      phase === "scanning"
                        ? "text-[#4361EE] dark:text-[#9aabff]"
                        : "text-emerald-600 dark:text-emerald-400"
                    }`}
                  >
                    {phase === "scanning"
                      ? "Scanning competitor referring domains..."
                      : "18 High-DR Plays Found"}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <motion.div
                    initial={{ width: "12%" }}
                    animate={{ width: phase === "scanning" ? "72%" : "100%" }}
                    transition={{ duration: 0.85, ease: "easeOut" }}
                    className={`h-full rounded-full ${
                      phase === "scanning" ? "bg-[#4361EE]" : "bg-emerald-500"
                    }`}
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                {OFFPAGE_PLAYS.slice(0, revealed).map((play, idx) => {
                  const isTarget = idx === 0;
                  const isHovered = isTarget && phase === "hover-row";
                  const isSelected = isTarget && phase === "selected";
                  return (
                    <motion.div
                      key={play.domain}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.28 }}
                      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors ${
                        isSelected
                          ? "border-[#4361EE]/50 bg-[#4361EE]/[0.07] dark:border-[#5271FF]/50 dark:bg-[#5271FF]/14"
                          : isHovered
                            ? "border-slate-300 bg-slate-100/90 dark:border-slate-700 dark:bg-slate-800/70"
                            : "border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#111B33]/80"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate font-mono text-xs font-semibold text-slate-900 dark:text-white">
                          {play.domain}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {play.type}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2.5">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {play.dr}
                        </span>
                        <span
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                            isSelected
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                              : "bg-[#4361EE]/10 text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#9aabff]"
                          }`}
                        >
                          {isSelected ? "Draft Ready ✓" : "Draft Outreach"}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              <AnimatePresence>
                {phase === "selected" && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-4 py-2.5 text-xs dark:bg-emerald-500/10"
                  >
                    <span className="flex items-center gap-2 font-semibold text-emerald-800 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Personalized outreach email drafted for saasweekly.io
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      200 OK Verified
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 04. KEYWORD PLANNER — NEUTRAL LIST → SCROLL → HOVER → CLICK → QUEUE        */
/* -------------------------------------------------------------------------- */
type KwIntent = "Commercial" | "Informational" | "Tool" | "Comparison";

const KW_INTENT_STYLES: Record<KwIntent, string> = {
  Commercial:
    "bg-indigo-500/12 text-indigo-700 border-indigo-500/25 dark:bg-indigo-500/20 dark:text-indigo-300",
  Informational:
    "bg-sky-500/12 text-sky-700 border-sky-500/25 dark:bg-sky-500/20 dark:text-sky-300",
  Tool:
    "bg-emerald-500/12 text-emerald-700 border-emerald-500/25 dark:bg-emerald-500/20 dark:text-emerald-300",
  Comparison:
    "bg-amber-500/12 text-amber-700 border-amber-500/25 dark:bg-amber-500/20 dark:text-amber-300",
};

const PLANNER_KEYWORDS: {
  keyword: string;
  intent: KwIntent;
  volume: string;
  kd: number;
  opportunity: string;
}[] = [
  {
    keyword: "ai content writing studio for seo",
    intent: "Commercial",
    volume: "4.4k",
    kd: 28,
    opportunity: "AI Overview",
  },
  {
    keyword: "36 factor on page seo checklist",
    intent: "Informational",
    volume: "2.9k",
    kd: 19,
    opportunity: "Featured Snippet",
  },
  {
    keyword: "how to optimize for google ai overviews",
    intent: "Informational",
    volume: "9.8k",
    kd: 34,
    opportunity: "Pos #6 → #1",
  },
  {
    keyword: "llms.txt generator for ai search",
    intent: "Tool",
    volume: "6.1k",
    kd: 14,
    opportunity: "High Growth",
  },
  {
    keyword: "serp pixel width meta title checker",
    intent: "Tool",
    volume: "5.2k",
    kd: 22,
    opportunity: "CTR Lift",
  },
  {
    keyword: "surfer seo vs clearscope for saas",
    intent: "Comparison",
    volume: "1.8k",
    kd: 31,
    opportunity: "Commercial Gap",
  },
];

const PLANNER_TARGET_IDX = 3;

function KeywordPlannerStage({
  reduced,
  onUserInteract,
}: {
  reduced: boolean;
  onUserInteract: () => void;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const manualRef = useRef(false);
  const [phase, setPhase] = useState<
    "scrolling" | "hovering" | "clicking" | "selected"
  >(reduced ? "selected" : "scrolling");
  const [selectedIdx, setSelectedIdx] = useState<number | null>(
    reduced ? PLANNER_TARGET_IDX : null,
  );
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const handleManualScroll = useCallback(() => {
    manualRef.current = true;
    onUserInteract();
  }, [onUserInteract]);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;

    if (reduced) {
      el.scrollTop = 76;
      setPhase("selected");
      setSelectedIdx(PLANNER_TARGET_IDX);
      setHoveredIdx(null);
      return;
    }

    el.scrollTop = 0;
    manualRef.current = false;
    setPhase("scrolling");
    setSelectedIdx(null);
    setHoveredIdx(null);

    let rafId = 0;
    const startTime = performance.now();
    const scrollDelay = 300;
    const scrollDuration = 1500;
    const targetScrollTop = 76;

    const animateScroll = (now: number) => {
      if (manualRef.current) return;
      const elapsed = now - startTime - scrollDelay;
      if (elapsed > 0) {
        const t = Math.min(elapsed / scrollDuration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.scrollTop = eased * targetScrollTop;
        if (t >= 1) return;
      }
      rafId = window.requestAnimationFrame(animateScroll);
    };
    rafId = window.requestAnimationFrame(animateScroll);

    const t1 = window.setTimeout(() => {
      if (manualRef.current) return;
      setPhase("hovering");
      setHoveredIdx(PLANNER_TARGET_IDX);
    }, 2200);

    const t2 = window.setTimeout(() => {
      if (manualRef.current) return;
      setPhase("clicking");
    }, 3150);

    const t3 = window.setTimeout(() => {
      if (manualRef.current) return;
      setPhase("selected");
      setHoveredIdx(null);
      setSelectedIdx(PLANNER_TARGET_IDX);
    }, 3550);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [reduced]);

  const activeRow =
    selectedIdx !== null ? PLANNER_KEYWORDS[selectedIdx] : null;

  return (
    <div className="relative flex h-[396px] w-full flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#0E1629]/80">
      {!reduced && (
        <AnimatedCursor
          visible={phase !== "scrolling" && !manualRef.current}
          x={phase === "scrolling" ? "82%" : "48%"}
          y={phase === "scrolling" ? "80%" : "53%"}
          clicking={phase === "clicking"}
        />
      )}

      <div className="grid grid-cols-12 items-center border-b border-slate-200/80 bg-slate-50/90 px-4 py-2.5 text-[11px] font-semibold text-slate-500 dark:border-slate-800 dark:bg-[#09101F] dark:text-slate-400">
        <span className="col-span-5">Keyword Cluster</span>
        <span className="col-span-2">Intent</span>
        <span className="col-span-2 text-right">Volume</span>
        <span className="col-span-1 text-right">KD</span>
        <span className="col-span-2 text-right">Signal</span>
      </div>

      <div
        ref={listRef}
        onWheel={handleManualScroll}
        onTouchStart={handleManualScroll}
        className="flex-1 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800/70"
      >
        {PLANNER_KEYWORDS.map((row, idx) => {
          const isSelected = selectedIdx === idx;
          const isHovered = hoveredIdx === idx && !isSelected;
          return (
            <button
              key={row.keyword}
              type="button"
              onClick={() => {
                manualRef.current = true;
                onUserInteract();
                setSelectedIdx(idx);
                setPhase("selected");
                setHoveredIdx(null);
              }}
              className={`grid w-full grid-cols-12 items-center px-4 py-3.5 text-left transition-colors duration-150 ${
                isSelected
                  ? "bg-[#4361EE]/[0.09] ring-1 ring-inset ring-[#4361EE]/40 dark:bg-[#5271FF]/16 dark:ring-[#5271FF]/50"
                  : isHovered
                    ? "bg-slate-100/90 dark:bg-slate-800/60"
                    : "bg-transparent hover:bg-slate-50 dark:hover:bg-slate-800/40"
              }`}
            >
              <span className="col-span-5 flex items-center gap-2 pr-2 text-[13px] font-medium text-slate-800 dark:text-slate-200">
                {isSelected && (
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-[#4361EE] dark:text-[#8fa3ff]"
                    aria-hidden="true"
                  />
                )}
                <span
                  className={
                    isSelected
                      ? "font-semibold text-slate-950 dark:text-white"
                      : ""
                  }
                >
                  {row.keyword}
                </span>
              </span>
              <span className="col-span-2">
                <span
                  className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${KW_INTENT_STYLES[row.intent]}`}
                >
                  {row.intent}
                </span>
              </span>
              <span className="col-span-2 text-right font-mono text-xs text-slate-600 dark:text-slate-400">
                {row.volume}
              </span>
              <span className="col-span-1 text-right font-mono text-xs text-slate-600 dark:text-slate-400">
                {row.kd}
              </span>
              <span className="col-span-2 text-right text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                {row.opportunity}
              </span>
            </button>
          );
        })}
      </div>

      <AnimatePresence>
        {activeRow && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.25 }}
            className="flex items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-[#09101F]"
          >
            <div className="flex items-center gap-2 truncate">
              <CheckCircle2
                className="h-3.5 w-3.5 shrink-0 text-emerald-500"
                aria-hidden="true"
              />
              <span className="truncate font-semibold text-slate-900 dark:text-white">
                Queued to Content Studio · {activeRow.keyword}
              </span>
            </div>
            <span className="shrink-0 font-mono text-[11px] text-slate-500 dark:text-slate-400">
              {activeRow.volume}/mo · KD {activeRow.kd}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* MAIN COMPONENT                                                             */
/* -------------------------------------------------------------------------- */
export default function HomeSeoWorkbenchSimulator() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.25 });
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [activeIdx, setActiveIdx] = useState<WorkbenchIndex>(0);
  const [isPaused, setIsPaused] = useState(false);

  const current = WORKBENCHES[activeIdx];

  useEffect(() => {
    if (!inView || isPaused || prefersReducedMotion) return;

    const timer = window.setTimeout(() => {
      setActiveIdx((prev) => ((prev + 1) % WORKBENCHES.length) as WorkbenchIndex);
    }, current.durationMs);

    return () => window.clearTimeout(timer);
  }, [activeIdx, current.durationMs, inView, isPaused, prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="studio-seo-ecosystem"
      aria-labelledby="studio-ecosystem-heading"
      className="relative"
    >
      {/* Clean Section Header */}
      <div className="mx-auto mb-10 max-w-3xl text-center">
        <p className="text-xs font-bold tracking-[0.14em] text-[#4361EE] uppercase dark:text-[#8fa3ff]">
          Connected Site SEO Workbenches
        </p>
        <h2
          id="studio-ecosystem-heading"
          className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
        >
          On-Page, Technical, Off-Page &amp; Keyword SEO in one Studio
        </h2>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
          Once your site is connected, run live 36-factor audits, Core Web
          Vitals &amp; schema checks, backlink gap discovery, and keyword
          planning without switching tools.
        </p>
      </div>

      {/* Unified Studio Frame */}
      <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xl shadow-slate-900/[0.04] dark:border-slate-800 dark:bg-[#0B1222]">
        {/* Top Bar: 4 Clean Workbench Tabs + Play/Pause + Direct Route CTA */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-slate-50/90 px-4 py-3 sm:px-6 dark:border-slate-800 dark:bg-[#080E1B]">
          <div
            role="tablist"
            aria-label="SEO Workbenches"
            className="flex flex-wrap items-center gap-1.5"
          >
            {WORKBENCHES.map((wb, idx) => {
              const Icon = wb.icon;
              const active = idx === activeIdx;
              return (
                <button
                  key={wb.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveIdx(idx as WorkbenchIndex)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-[#4361EE] text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/80 dark:hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">{wb.label}</span>
                  <span className="sm:hidden">{wb.shortLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? "Resume workbench demo" : "Pause workbench demo"}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:bg-[#0E1629] dark:text-slate-300 dark:hover:border-slate-700"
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

            <Link
              href={current.route}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#4361EE]/10 px-3 py-1.5 text-xs font-semibold text-[#4361EE] transition hover:bg-[#4361EE] hover:text-white dark:bg-[#5271FF]/20 dark:text-[#9aabff] dark:hover:bg-[#5271FF] dark:hover:text-white"
            >
              <span>{current.cta}</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Clean Single-Focus Animated Stage */}
        <div className="p-4 sm:p-6">
          <AnimatePresence mode="wait">
            {activeIdx === 0 && (
              <motion.div
                key="wb-onpage"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <OnPageStage reduced={prefersReducedMotion} />
              </motion.div>
            )}
            {activeIdx === 1 && (
              <motion.div
                key="wb-technical"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <TechnicalStage reduced={prefersReducedMotion} />
              </motion.div>
            )}
            {activeIdx === 2 && (
              <motion.div
                key="wb-offpage"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <OffPageStage reduced={prefersReducedMotion} />
              </motion.div>
            )}
            {activeIdx === 3 && (
              <motion.div
                key="wb-keywords"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <KeywordPlannerStage
                  reduced={prefersReducedMotion}
                  onUserInteract={() => setIsPaused(true)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
