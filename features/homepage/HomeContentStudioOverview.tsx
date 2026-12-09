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
  ExternalLink,
  Globe,
  Link2,
  MousePointer2,
  Pause,
  Play,
  Share2,
} from "lucide-react";

type BeatIndex = 0 | 1 | 2 | 3;
type DraftMode = "authority" | "generic";

interface BeatConfig {
  step: string;
  label: string;
  score: number;
  meters: [number, number, number, number];
}

const BEATS: BeatConfig[] = [
  {
    step: "01",
    label: "Connect Site",
    score: 24,
    meters: [24, 0, 0, 0],
  },
  {
    step: "02",
    label: "Pick Keyword",
    score: 46,
    meters: [24, 8, 6, 8],
  },
  {
    step: "03",
    label: "Authority Draft",
    score: 86,
    meters: [24, 22, 21, 19],
  },
  {
    step: "04",
    label: "Authority Check",
    score: 94,
    meters: [24, 24, 23, 23],
  },
];

const METER_LABELS = [
  { key: "brand", label: "Brand DNA Grounding", max: 25 },
  { key: "eeat", label: "E-E-A-T Proof & Citations", max: 25 },
  { key: "links", label: "Site-Aware Internal Links", max: 25 },
  { key: "geo", label: "GEO & Schema Structure", max: 25 },
] as const;

const GENERIC_METERS: [number, number, number, number] = [9, 8, 6, 18];
const GENERIC_SCORE = 41;

const KEYWORDS = [
  {
    term: "saas technical seo guide",
    intent: "Informational",
    vol: "1,900",
    kd: 52,
    aio: "Active",
    selected: false,
  },
  {
    term: "technical seo audit checklist for saas",
    intent: "Commercial",
    vol: "2,400",
    kd: 34,
    aio: "Opportunity",
    selected: true,
  },
  {
    term: "crawl budget optimization b2b",
    intent: "Informational",
    vol: "880",
    kd: 29,
    aio: "Active",
    selected: false,
  },
  {
    term: "programmatic seo index bloat fix",
    intent: "Commercial",
    vol: "1,300",
    kd: 38,
    aio: "Opportunity",
    selected: false,
  },
];

const BEAT_DURATIONS_MS: Record<BeatIndex, number> = {
  0: 4600,
  1: 4800,
  2: 8800, // Longer window so the full article auto-scrolls smoothly
  3: 5200,
};

export default function HomeContentStudioOverview() {
  const containerRef = useRef<HTMLDivElement>(null);
  const articleScrollRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: false, amount: 0.25 });
  const prefersReducedMotion = useReducedMotion();

  const [beat, setBeat] = useState<BeatIndex>(0);
  const [mode, setMode] = useState<DraftMode>("authority");
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  // Auto-advance beats when in view, playing, not hovered, and in Authority mode
  useEffect(() => {
    if (
      prefersReducedMotion ||
      !isInView ||
      !isPlaying ||
      isHovered ||
      mode === "generic"
    ) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setBeat((prev) => (((prev + 1) % 4) as BeatIndex));
    }, BEAT_DURATIONS_MS[beat]);

    return () => window.clearTimeout(timeout);
  }, [beat, isInView, isPlaying, isHovered, mode, prefersReducedMotion]);

  // Smooth auto-scroll on Beat 3 (Authority Draft) so visitors see the full article
  useEffect(() => {
    const el = articleScrollRef.current;
    if (!el) return;

    el.scrollTop = 0;

    if (
      prefersReducedMotion ||
      !isInView ||
      isHovered ||
      (beat !== 2 && mode !== "generic")
    ) {
      return;
    }

    let rafId = 0;
    let startTime = 0;
    const delayMs = 700;
    const pixelsPerSecond = 34;

    const tick = (now: number) => {
      if (!startTime) startTime = now;
      const elapsed = now - startTime;
      if (elapsed > delayMs) {
        const maxScroll = el.scrollHeight - el.clientHeight;
        if (maxScroll > 0) {
          const nextTop = ((elapsed - delayMs) / 1000) * pixelsPerSecond;
          el.scrollTop = Math.min(nextTop, maxScroll);
          if (el.scrollTop >= maxScroll) return;
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [beat, mode, isInView, isHovered, prefersReducedMotion]);

  const handleSelectBeat = (idx: BeatIndex) => {
    setBeat(idx);
    setMode("authority");
    setIsPlaying(false);
  };

  const handleToggleMode = (nextMode: DraftMode) => {
    setMode(nextMode);
    if (nextMode === "generic") {
      setIsPlaying(false);
      if (beat !== 2) setBeat(2);
    }
  };

  const activeConfig = BEATS[beat];
  const displayScore = mode === "generic" ? GENERIC_SCORE : activeConfig.score;
  const displayMeters =
    mode === "generic" ? GENERIC_METERS : activeConfig.meters;

  const ringRadius = 28;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (displayScore / 100) * ringCircumference;

  return (
    <section
      ref={containerRef}
      id="content-writing-studio"
      aria-labelledby="home-content-studio-heading"
      className="space-y-6"
    >
      {/* Header Row — Clean, Direct, Zero Fluff */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-[#4361EE] uppercase dark:text-[#8fa3ff]">
            AI Content Writing Studio
          </p>
          <h2
            id="home-content-studio-heading"
            className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-[36px] lg:leading-[1.14] dark:text-white"
          >
            From connected website to high-authority article
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-slate-400">
            Connect your domain, pick a target keyword, and see how Authority
            Points replace generic AI filler with cited, internally linked
            articles built to rank.
          </p>
        </div>

        <Link
          href="/ai-content-writer"
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-[#4361EE] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3651d4] active:scale-[0.98] lg:self-auto dark:bg-[#5271FF] dark:hover:bg-[#4361EE]"
        >
          <span>Launch Content Studio</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Main Product Stage — Crisp 1px Frame, Zero Dead Space */}
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="overflow-hidden rounded-2xl border border-slate-200/95 bg-white shadow-[0_20px_56px_-28px_rgba(15,23,42,0.16)] dark:border-slate-800 dark:bg-[#0D1424] dark:shadow-[0_24px_64px_-24px_rgba(0,0,0,0.75)]"
      >
        {/* Top 4-Step Progress Rail */}
        <div className="flex items-stretch border-b border-slate-200/90 bg-slate-50/80 dark:border-slate-800/90 dark:bg-[#0A101E]">
          <div
            role="tablist"
            aria-label="Authority article workflow steps"
            className="grid flex-1 grid-cols-2 sm:grid-cols-4"
          >
            {BEATS.map((item, index) => {
              const idx = index as BeatIndex;
              const isActive = beat === idx && mode === "authority";
              const isDone = beat > idx && mode === "authority";

              return (
                <button
                  key={item.step}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectBeat(idx)}
                  className={`group relative flex items-center gap-2.5 border-r border-slate-200/80 px-4 py-3.5 text-left transition last:border-r-0 dark:border-slate-800/80 ${
                    isActive
                      ? "bg-white dark:bg-[#0D1424]"
                      : "hover:bg-white/60 dark:hover:bg-[#111A2E]/60"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                      isActive
                        ? "bg-[#4361EE] text-white dark:bg-[#5271FF]"
                        : isDone
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                          : "bg-slate-200/80 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {isDone ? (
                      <Check className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      item.step
                    )}
                  </span>
                  <span
                    className={`truncate text-xs font-semibold sm:text-[13px] ${
                      isActive
                        ? "text-slate-900 dark:text-white"
                        : "text-slate-600 group-hover:text-slate-900 dark:text-slate-400 dark:group-hover:text-slate-200"
                    }`}
                  >
                    {item.label}
                  </span>

                  {/* Active Progress Line */}
                  {isActive && (
                    <span className="absolute inset-x-0 bottom-0 h-[2px] overflow-hidden bg-slate-200 dark:bg-slate-800">
                      <motion.span
                        key={`progress-${idx}-${isPlaying && !isHovered}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{
                          duration:
                            isPlaying && !isHovered && !prefersReducedMotion
                              ? BEAT_DURATIONS_MS[idx] / 1000
                              : 0.25,
                          ease: "linear",
                        }}
                        style={{ transformOrigin: "left" }}
                        className="block h-full w-full bg-[#4361EE] dark:bg-[#5271FF]"
                      />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              if (mode === "generic") setMode("authority");
              setIsPlaying((p) => !p);
            }}
            aria-label={isPlaying ? "Pause simulation" : "Play simulation"}
            title={isPlaying ? "Pause autoplay" : "Resume autoplay"}
            className="flex shrink-0 items-center justify-center border-l border-slate-200/80 px-4 text-slate-500 transition hover:bg-white hover:text-slate-900 dark:border-slate-800/80 dark:text-slate-400 dark:hover:bg-[#111A2E] dark:hover:text-white"
          >
            {isPlaying && mode === "authority" ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Balanced 65% / 35% Grid */}
        <div className="grid lg:grid-cols-12">
          {/* LEFT 65% — Clean Single-Focus Canvas */}
          <div className="relative flex min-h-[430px] flex-col justify-center p-5 sm:p-7 lg:col-span-8 lg:h-[456px]">
            <AnimatePresence mode="wait">
              {/* BEAT 1: CONNECT SITE — 1 CLEAR FOCAL POINT, ZERO CLUTTER */}
              {mode === "authority" && beat === 0 && (
                <motion.div
                  key="beat-0"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: "easeOut" }}
                  className="mx-auto w-full max-w-2xl space-y-5"
                >
                  {/* Focal Domain Input Bar */}
                  <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50/90 px-4 py-3.5 dark:border-slate-700/80 dark:bg-[#0A101E]">
                    {!prefersReducedMotion && (
                      <motion.span
                        aria-hidden="true"
                        initial={{ x: "-100%" }}
                        animate={{ x: "220%" }}
                        transition={{
                          duration: 2.2,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] w-1/2 bg-gradient-to-r from-transparent via-[#4361EE] to-transparent"
                      />
                    )}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#4361EE]/10 text-[#4361EE] dark:bg-[#5271FF]/15 dark:text-[#8fa3ff]">
                          <Globe className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="font-mono text-sm font-semibold text-slate-900 dark:text-white">
                            https://acmecloud.io
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Connected website · Sitemap &amp; brand voice synced
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Connected
                      </span>
                    </div>
                  </div>

                  {/* Unified 3-Row Sync Summary (No Nested Cards) */}
                  <div className="divide-y divide-slate-200/80 rounded-xl border border-slate-200/90 bg-white dark:divide-slate-800/80 dark:border-slate-800 dark:bg-[#11192C]/70">
                    {[
                      {
                        label: "Brand Voice",
                        value: "Direct, engineering-led, zero hype",
                        detail: "Applied to every heading and paragraph",
                      },
                      {
                        label: "Live URLs Indexed",
                        value: "42 pages mapped for internal links",
                        detail: "/guides/log-file-analysis · /docs/edge-cache",
                      },
                      {
                        label: "Product Entities",
                        value: "Edge Cache · Log Stream · Zero-Downtime Deploy",
                        detail: "Grounded facts—no hallucinated features",
                      },
                    ].map((row, idx) => (
                      <motion.div
                        key={row.label}
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 * idx, duration: 0.25 }}
                        className="flex items-start justify-between gap-4 px-4 py-3.5"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            {row.label}
                          </p>
                          <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                            {row.value}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                            {row.detail}
                          </p>
                        </div>
                        <CheckCircle2
                          className="mt-1 h-4 w-4 shrink-0 text-emerald-500"
                          aria-hidden="true"
                        />
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* BEAT 2: PICK KEYWORD — CLEAN TABLE + ANIMATED CURSOR */}
              {mode === "authority" && beat === 1 && (
                <motion.div
                  key="beat-1"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: "easeOut" }}
                  className="mx-auto w-full max-w-2xl"
                >
                  <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#11192C]/70">
                    {/* Table Header */}
                    <div className="grid grid-cols-12 border-b border-slate-200/80 bg-slate-50/90 px-4 py-3 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-[#0A101E] dark:text-slate-400">
                      <span className="col-span-6">Target Keyword</span>
                      <span className="col-span-2 text-right">Volume</span>
                      <span className="col-span-2 text-right">KD</span>
                      <span className="col-span-2 text-right">AI Overview</span>
                    </div>

                    {/* Rows */}
                    <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {KEYWORDS.map((row) => (
                        <div
                          key={row.term}
                          className={`relative grid grid-cols-12 items-center px-4 py-4 text-xs transition ${
                            row.selected
                              ? "bg-[#4361EE]/[0.07] dark:bg-[#5271FF]/[0.13]"
                              : ""
                          }`}
                        >
                          <div className="col-span-6 pr-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`text-[13px] ${
                                  row.selected
                                    ? "font-semibold text-slate-900 dark:text-white"
                                    : "font-medium text-slate-700 dark:text-slate-300"
                                }`}
                              >
                                {row.term}
                              </span>
                              {row.selected && (
                                <motion.span
                                  initial={{ opacity: 0, scale: 0.9 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  transition={{ delay: 0.85, duration: 0.2 }}
                                  className="inline-flex items-center gap-1 rounded-full bg-[#4361EE] px-2 py-0.5 text-[10px] font-semibold text-white dark:bg-[#5271FF]"
                                >
                                  <Check className="h-2.5 w-2.5" />
                                  Brief locked
                                </motion.span>
                              )}
                            </div>
                            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                              {row.intent}
                            </p>
                          </div>
                          <span className="col-span-2 text-right font-mono text-[13px] text-slate-700 dark:text-slate-300">
                            {row.vol}
                          </span>
                          <span className="col-span-2 text-right font-mono text-[13px] font-semibold text-slate-700 dark:text-slate-300">
                            {row.kd}
                          </span>
                          <span
                            className={`col-span-2 text-right text-xs font-semibold ${
                              row.selected
                                ? "text-emerald-700 dark:text-emerald-400"
                                : "text-slate-500 dark:text-slate-400"
                            }`}
                          >
                            {row.aio}
                          </span>

                          {/* Animated Cursor + Click Ripple */}
                          {row.selected && !prefersReducedMotion && (
                            <>
                              <motion.span
                                initial={{ scale: 0.4, opacity: 0 }}
                                animate={{
                                  scale: [0.4, 1.9],
                                  opacity: [0, 0.5, 0],
                                }}
                                transition={{
                                  delay: 0.72,
                                  duration: 0.65,
                                  ease: "easeOut",
                                }}
                                aria-hidden="true"
                                className="pointer-events-none absolute top-1/2 left-[44%] h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#4361EE] dark:border-[#8fa3ff]"
                              />
                              <motion.div
                                initial={{ x: -64, y: 26, opacity: 0 }}
                                animate={{
                                  x: 0,
                                  y: 0,
                                  opacity: 1,
                                  scale: [1, 1, 0.88, 1],
                                }}
                                transition={{
                                  duration: 0.88,
                                  times: [0, 0.65, 0.8, 1],
                                  ease: "easeOut",
                                }}
                                aria-hidden="true"
                                className="pointer-events-none absolute top-1/2 left-[44%] z-10 -translate-x-1/4 -translate-y-1/4 drop-shadow-md"
                              >
                                <MousePointer2 className="h-5 w-5 fill-[#4361EE] text-white" />
                              </motion.div>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* BEAT 3 (OR GENERIC AI): AUTO-SCROLLING FULL EDITORIAL ARTICLE */}
              {(beat === 2 || mode === "generic") && (
                <motion.div
                  key={`beat-2-${mode}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  className="relative flex h-[400px] w-full flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#11192C]/60"
                >
                  {/* Subtle Top Bar inside Document */}
                  <div className="flex items-center justify-between border-b border-slate-200/80 bg-slate-50/90 px-4 py-2 text-xs text-slate-500 dark:border-slate-800 dark:bg-[#0A101E] dark:text-slate-400">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {mode === "authority"
                        ? "acmecloud.io / Technical SEO Audit Checklist"
                        : "Generic AI Prompt Output"}
                    </span>
                    <span className="text-[11px]">
                      {isHovered
                        ? "Scroll paused · reading"
                        : "Auto-scrolling full draft"}
                    </span>
                  </div>

                  {/* Scrollable Full Article Viewport */}
                  <div
                    ref={articleScrollRef}
                    className="relative flex-1 overflow-y-auto px-6 py-5 scroll-smooth"
                  >
                    {mode === "authority" ? (
                      <article className="mx-auto max-w-2xl space-y-5 pb-10 text-[14px] leading-relaxed text-slate-700 dark:text-slate-300">
                        <header className="space-y-1.5 border-b border-slate-100 pb-4 dark:border-slate-800">
                          <h3 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-[22px] sm:leading-snug dark:text-white">
                            Technical SEO Audit Checklist for SaaS: 7 Crawl Fixes
                            That Move Pipeline
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            By AcmeCloud Engineering · 6 min read · Verified
                            against live site graph
                          </p>
                        </header>

                        <p>
                          Most B2B SaaS sites stall in organic search not from
                          missing blog posts, but from faceted app routes burning
                          crawl budget before Googlebot reaches commercial pages.
                          Per{" "}
                          <span className="inline-flex items-center rounded bg-emerald-500/12 px-1.5 py-0.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                            [1] Google Search Central · Crawl Budget
                          </span>
                          , consolidating parameterized URLs should precede any
                          new content sprint.
                        </p>

                        <div className="space-y-2.5">
                          <h4 className="text-[16px] font-bold text-slate-900 dark:text-white">
                            1. Eliminate Faceted Parameter Crawl Traps
                          </h4>
                          <p>
                            Filter combinations and session query strings create
                            thousands of near-duplicate URLs. Block non-canonical
                            parameters in{" "}
                            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">
                              robots.txt
                            </code>{" "}
                            and verify canonical tags resolve to clean root paths.
                          </p>

                          {/* First-Hand E-E-A-T Proof Callout */}
                          <div className="rounded-lg border-l-2 border-[#4361EE] bg-slate-50/90 px-4 py-3 text-[13px] dark:border-[#5271FF] dark:bg-[#0A101E]">
                            <p className="font-semibold text-slate-900 dark:text-white">
                              First-hand benchmark (18 B2B SaaS domains)
                            </p>
                            <p className="mt-1 text-slate-600 dark:text-slate-300">
                              Pruning filter parameters and orphan docs cut
                              wasted Googlebot hits by{" "}
                              <strong className="font-semibold text-slate-900 dark:text-white">
                                41% within 28 days
                              </strong>{" "}
                              and lifted commercial-page impressions by 26%.
                            </p>
                          </div>
                        </div>

                        <div className="space-y-2.5">
                          <h4 className="text-[16px] font-bold text-slate-900 dark:text-white">
                            2. Audit Server Logs Before Pruning Pages
                          </h4>
                          <p>
                            Before deleting low-traffic pages, inspect raw status
                            codes using our{" "}
                            <span className="inline-flex items-center gap-1 border-b border-dashed border-[#4361EE] font-medium text-[#4361EE] dark:border-[#8fa3ff] dark:text-[#8fa3ff]">
                              <Link2 className="h-3 w-3" aria-hidden="true" />
                              server log file analysis guide
                            </span>{" "}
                            to confirm which templates Googlebot actually crawls
                            daily.
                          </p>
                        </div>

                        <div className="space-y-2.5">
                          <h4 className="text-[16px] font-bold text-slate-900 dark:text-white">
                            3. Lock Down Edge Cache &amp; Core Web Vitals
                          </h4>
                          <div className="overflow-hidden rounded-lg border border-slate-200 text-xs dark:border-slate-800">
                            <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50 px-3 py-2 font-semibold text-slate-600 dark:border-slate-800 dark:bg-[#0A101E] dark:text-slate-300">
                              <span>Metric</span>
                              <span>Before Fix</span>
                              <span>After 28 Days</span>
                            </div>
                            <div className="divide-y divide-slate-100 dark:divide-slate-800">
                              <div className="grid grid-cols-3 px-3 py-2">
                                <span className="font-medium text-slate-800 dark:text-slate-200">
                                  Crawl Waste
                                </span>
                                <span className="text-slate-500">38%</span>
                                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                                  11%
                                </span>
                              </div>
                              <div className="grid grid-cols-3 px-3 py-2">
                                <span className="font-medium text-slate-800 dark:text-slate-200">
                                  TTFB (p75)
                                </span>
                                <span className="text-slate-500">640 ms</span>
                                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                                  145 ms
                                </span>
                              </div>
                              <div className="grid grid-cols-3 px-3 py-2">
                                <span className="font-medium text-slate-800 dark:text-slate-200">
                                  Indexed Core Pages
                                </span>
                                <span className="text-slate-500">62%</span>
                                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                                  98%
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                          <h4 className="text-[15px] font-bold text-slate-900 dark:text-white">
                            Quick FAQ (AI Overview Block)
                          </h4>
                          <p className="text-[13px]">
                            <strong className="text-slate-900 dark:text-white">
                              How often should a SaaS team run a technical SEO
                              audit?
                            </strong>{" "}
                            Run a full log and indexation audit quarterly, plus
                            automated checks after every major routing or CMS
                            release.
                          </p>
                        </div>
                      </article>
                    ) : (
                      /* GENERIC AI SCROLLABLE COMPARISON */
                      <article className="mx-auto max-w-2xl space-y-5 pb-10 text-[14px] leading-relaxed text-slate-500 dark:text-slate-400">
                        <header className="space-y-1.5 border-b border-rose-200/70 pb-4 dark:border-rose-900/40">
                          <h3 className="text-xl font-bold tracking-tight text-slate-500 sm:text-[22px] sm:leading-snug dark:text-slate-400">
                            The Ultimate Guide to Technical SEO for SaaS in
                            Today’s Fast-Paced Digital Landscape
                          </h3>
                          <p className="text-xs text-rose-600 dark:text-rose-400">
                            Unverified generic draft · Missing brand context,
                            citations &amp; internal links
                          </p>
                        </header>

                        <p>
                          <span className="rounded bg-rose-500/10 px-1.5 py-0.5 text-rose-700 line-through decoration-rose-400/70 dark:text-rose-300">
                            In today’s fast-paced digital world, technical SEO is
                            super important
                          </span>{" "}
                          <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                            Cliché opener
                          </span>{" "}
                          for SaaS businesses looking to unlock growth and
                          leverage best practices. By ensuring your website is
                          fast and user-friendly, you can boost your search
                          rankings.
                        </p>

                        <div className="space-y-2">
                          <h4 className="text-[16px] font-semibold text-slate-500 dark:text-slate-400">
                            1. Make Sure Your Website Loads Fast
                          </h4>
                          <p>
                            Website speed is crucial for user experience and SEO
                            success. Studies show that faster websites perform
                            better on search engines.{" "}
                            <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                              Unverified claim · No citation
                            </span>
                          </p>
                        </div>

                        <div className="space-y-2">
                          <h4 className="text-[16px] font-semibold text-slate-500 dark:text-slate-400">
                            2. Fix Broken Links and Crawl Issues
                          </h4>
                          <p>
                            You should regularly check your website for broken
                            links and fix them so search engines can crawl your
                            pages effectively.{" "}
                            <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                              Zero internal links · No site data
                            </span>
                          </p>
                        </div>

                        <div className="space-y-2">
                          <h4 className="text-[16px] font-semibold text-slate-500 dark:text-slate-400">
                            Conclusion
                          </h4>
                          <p>
                            In conclusion, technical SEO is an essential part of
                            any SaaS marketing strategy. Follow these tips to
                            take your business to the next level!{" "}
                            <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                              Generic AI filler
                            </span>
                          </p>
                        </div>
                      </article>
                    )}
                  </div>

                  {/* Subtle Bottom Fade Mask */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white to-transparent dark:from-[#11192C]"
                  />
                </motion.div>
              )}

              {/* BEAT 4: PRE-PUBLISH READINESS SHEET — TIGHT, ZERO EMPTY SPACE */}
              {mode === "authority" && beat === 3 && (
                <motion.div
                  key="beat-3"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: "easeOut" }}
                  className="mx-auto w-full max-w-2xl space-y-4"
                >
                  {/* Realistic Google SERP Card */}
                  <div className="rounded-xl border border-slate-200/90 bg-white p-4 dark:border-slate-800 dark:bg-[#11192C]/70">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold text-[#4361EE] dark:bg-slate-800 dark:text-[#8fa3ff]">
                          A
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          acmecloud.io › guides › technical-seo-audit-checklist
                        </span>
                      </div>
                      <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                        568 / 600px
                      </span>
                    </div>
                    <p className="mt-2 text-[17px] font-semibold text-[#1a0dab] dark:text-[#8ab4f8]">
                      Technical SEO Audit Checklist for SaaS (7 Crawl Fixes)
                    </p>
                    <p className="mt-1 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
                      Fix faceted crawl traps, orphan docs, and slow edge cache
                      headers with a benchmarked 7-step SaaS technical SEO
                      checklist.
                    </p>
                  </div>

                  {/* Single Unified 3-Row Verification Ledger */}
                  <div className="divide-y divide-slate-200/80 rounded-xl border border-slate-200/90 bg-slate-50/60 dark:divide-slate-800/80 dark:border-slate-800 dark:bg-[#0A101E]">
                    {[
                      {
                        item: "Structured Data",
                        detail: "Article + FAQPage JSON-LD validated",
                      },
                      {
                        item: "Internal Links",
                        detail: "3 verified URLs from acmecloud.io wired",
                      },
                      {
                        item: "AI Overview Block",
                        detail: "42-word direct answer & FAQ snippet ready",
                      },
                    ].map((check) => (
                      <div
                        key={check.item}
                        className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 text-emerald-500"
                            aria-hidden="true"
                          />
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {check.item}
                          </span>
                          <span className="hidden text-slate-500 sm:inline dark:text-slate-400">
                            — {check.detail}
                          </span>
                        </div>
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                          Passed
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Clean Action Row */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <Link
                      href="/ai-content-writer"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#4361EE] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#3651d4] dark:bg-[#5271FF] dark:hover:bg-[#4361EE]"
                    >
                      <span>Run this workflow on your site</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>

                    <Link
                      href="/studio/social"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-[#4361EE] dark:text-slate-400 dark:hover:text-[#8fa3ff]"
                    >
                      <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Repurpose to 10 channels</span>
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* RIGHT 35% — Mode Switch First, Then Score Ring & 4 Clean Meters */}
          <aside className="flex flex-col justify-between border-t border-slate-200/90 bg-slate-50/70 p-5 sm:p-6 lg:col-span-4 lg:border-t-0 lg:border-l dark:border-slate-800/90 dark:bg-[#0A101E]">
            {/* Top: Authority Studio vs. Generic AI Toggle (Hero Interactive Control) */}
            <div>
              <div className="grid grid-cols-2 rounded-xl border border-slate-200 bg-white p-1 text-xs font-semibold shadow-2xs dark:border-slate-800 dark:bg-[#11192C]">
                <button
                  type="button"
                  onClick={() => handleToggleMode("authority")}
                  className={`rounded-lg px-3 py-2 transition ${
                    mode === "authority"
                      ? "bg-[#4361EE] text-white shadow-xs dark:bg-[#5271FF]"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  Authority Studio
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleMode("generic")}
                  className={`rounded-lg px-3 py-2 transition ${
                    mode === "generic"
                      ? "bg-rose-600 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  Generic AI
                </button>
              </div>

              {/* Score Ring + Clean Title */}
              <div className="mt-6 flex items-center justify-between gap-4 border-b border-slate-200/80 pb-5 dark:border-slate-800/80">
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {mode === "generic"
                      ? "Generic AI Score"
                      : "Authority Score"}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {mode === "generic"
                      ? "Thin copy · fails E-E-A-T"
                      : "Verified against Brand DNA"}
                  </p>
                </div>

                <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
                  <svg
                    className="-rotate-90 h-16 w-16"
                    viewBox="0 0 68 68"
                    aria-hidden="true"
                  >
                    <circle
                      cx="34"
                      cy="34"
                      r={ringRadius}
                      fill="none"
                      strokeWidth="5"
                      className="stroke-slate-200 dark:stroke-slate-800"
                    />
                    <motion.circle
                      cx="34"
                      cy="34"
                      r={ringRadius}
                      fill="none"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      animate={{ strokeDashoffset: ringOffset }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                      className={
                        mode === "generic"
                          ? "stroke-rose-500"
                          : displayScore >= 80
                            ? "stroke-emerald-500"
                            : "stroke-[#4361EE] dark:stroke-[#5271FF]"
                      }
                    />
                  </svg>
                  <span className="absolute font-mono text-base font-extrabold text-slate-900 dark:text-white">
                    {displayScore}
                  </span>
                </div>
              </div>

              {/* 4 Clean Authority Point Meters */}
              <div className="mt-5 space-y-4">
                {METER_LABELS.map((meter, idx) => {
                  const val = displayMeters[idx];
                  const pct = Math.round((val / meter.max) * 100);
                  return (
                    <div key={meter.key}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {meter.label}
                        </span>
                        <span className="font-mono font-semibold text-slate-900 dark:text-white">
                          {val}/{meter.max}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/90 dark:bg-slate-800">
                        <motion.div
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.45, ease: "easeOut" }}
                          className={`h-full rounded-full ${
                            mode === "generic"
                              ? "bg-rose-500/80"
                              : val >= 20
                                ? "bg-emerald-500"
                                : "bg-[#4361EE] dark:bg-[#5271FF]"
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Subtle Footer Caption */}
            <p className="mt-6 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              {mode === "generic"
                ? "Toggle back to Authority Studio to compare cited, site-aware drafting."
                : "Click Generic AI above anytime to compare output quality live."}
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
