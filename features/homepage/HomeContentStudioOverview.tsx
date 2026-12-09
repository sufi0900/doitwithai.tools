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
  BookOpen,
  Check,
  Code2,
  ExternalLink,
  Globe,
  Link2,
  MousePointer2,
  Pause,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  AlertTriangle,
  Share2,
} from "lucide-react";

type BeatIndex = 0 | 1 | 2 | 3;
type DraftMode = "authority" | "generic";

interface BeatConfig {
  step: string;
  label: string;
  shortDesc: string;
  score: number;
  meters: [number, number, number, number];
  statusNote: string;
}

const BEATS: BeatConfig[] = [
  {
    step: "01",
    label: "Connect Site",
    shortDesc: "Brand DNA & live URLs",
    score: 24,
    meters: [24, 0, 0, 0],
    statusNote: "42 live URLs & voice profile indexed from acmecloud.io",
  },
  {
    step: "02",
    label: "Pick Keyword",
    shortDesc: "Intent & AI Overview signal",
    score: 46,
    meters: [24, 8, 6, 8],
    statusNote: "Target locked: technical seo audit checklist for saas (KD 34)",
  },
  {
    step: "03",
    label: "Authority Draft",
    shortDesc: "Citations, proof & links",
    score: 86,
    meters: [24, 22, 21, 19],
    statusNote: "E-E-A-T proof block, primary citation & 3 internal links wired",
  },
  {
    step: "04",
    label: "Authority Check",
    shortDesc: "Schema & publish ready",
    score: 94,
    meters: [24, 24, 23, 23],
    statusNote: "Ready to ship: 568px SERP title, Article + FAQ JSON-LD valid",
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

const CRAWLED_URLS = [
  { path: "/guides/log-file-analysis", topic: "Server log crawl waste" },
  { path: "/docs/edge-cache-headers", topic: "TTFB & Core Web Vitals" },
  { path: "/case-studies/index-pruning", topic: "41% crawl efficiency gain" },
];

const BEAT_DURATION_MS = 5200;

export default function HomeContentStudioOverview() {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: false, amount: 0.25 });
  const prefersReducedMotion = useReducedMotion();

  const [beat, setBeat] = useState<BeatIndex>(0);
  const [mode, setMode] = useState<DraftMode>("authority");
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  // Auto-advance choreography when visible, playing, not hovered, and in Authority mode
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

    const timer = window.setInterval(() => {
      setBeat((prev) => (((prev + 1) % 4) as BeatIndex));
    }, BEAT_DURATION_MS);

    return () => window.clearInterval(timer);
  }, [isInView, isPlaying, isHovered, mode, prefersReducedMotion]);

  const handleSelectBeat = (idx: BeatIndex) => {
    setBeat(idx);
    setMode("authority");
    setIsPlaying(false);
  };

  const handleToggleMode = (nextMode: DraftMode) => {
    setMode(nextMode);
    if (nextMode === "generic") {
      setIsPlaying(false);
      if (beat < 2) setBeat(2);
    }
  };

  const activeConfig = BEATS[beat];
  const displayScore = mode === "generic" ? GENERIC_SCORE : activeConfig.score;
  const displayMeters =
    mode === "generic" ? GENERIC_METERS : activeConfig.meters;

  const ringRadius = 26;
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
      {/* Section Header — Tight, Editorial, Zero Fluff */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#4361EE] uppercase dark:text-[#8fa3ff]">
            AI Content Writing Studio · Authority Pipeline
          </p>
          <h2
            id="home-content-studio-heading"
            className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-[36px] lg:leading-[1.14] dark:text-white"
          >
            From connected website to high-authority article
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-slate-400">
            Watch how a connected domain, one target keyword, and live Authority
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

      {/* Main Fixed-Height Choreographed Stage */}
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="overflow-hidden rounded-2xl border border-slate-200/95 bg-white shadow-[0_20px_56px_-28px_rgba(15,23,42,0.18)] dark:border-slate-800 dark:bg-[#0D1424] dark:shadow-[0_24px_64px_-24px_rgba(0,0,0,0.75)]"
      >
        {/* Top 4-Beat Progress Rail */}
        <div className="flex items-stretch border-b border-slate-200/90 bg-slate-50/90 dark:border-slate-800/90 dark:bg-[#0A101E]">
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
                  className={`group relative flex flex-col justify-center border-r border-slate-200/80 px-4 py-3 text-left transition last:border-r-0 dark:border-slate-800/80 ${
                    isActive
                      ? "bg-white dark:bg-[#0D1424]"
                      : "hover:bg-white/60 dark:hover:bg-[#111A2E]/60"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-mono text-[11px] font-bold ${
                        isActive
                          ? "text-[#4361EE] dark:text-[#8fa3ff]"
                          : isDone
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-slate-400 dark:text-slate-500"
                      }`}
                    >
                      {isDone ? "✓" : item.step}
                    </span>
                    <span
                      className={`text-xs font-semibold sm:text-[13px] ${
                        isActive
                          ? "text-slate-900 dark:text-white"
                          : "text-slate-600 group-hover:text-slate-900 dark:text-slate-400 dark:group-hover:text-slate-200"
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>
                  <span className="mt-0.5 hidden truncate text-[11px] text-slate-500 sm:block dark:text-slate-500">
                    {item.shortDesc}
                  </span>

                  {/* Active Progress Underline */}
                  {isActive && (
                    <span className="absolute inset-x-0 bottom-0 h-[2px] overflow-hidden bg-slate-200 dark:bg-slate-800">
                      <motion.span
                        key={`progress-${idx}-${isPlaying && !isHovered}`}
                        initial={{ scaleX: 0 }}
                        animate={{
                          scaleX:
                            isPlaying && !isHovered && !prefersReducedMotion
                              ? 1
                              : 1,
                        }}
                        transition={{
                          duration:
                            isPlaying && !isHovered && !prefersReducedMotion
                              ? BEAT_DURATION_MS / 1000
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

          {/* Play / Pause Toggle */}
          <button
            type="button"
            onClick={() => {
              if (mode === "generic") setMode("authority");
              setIsPlaying((p) => !p);
            }}
            aria-label={isPlaying ? "Pause simulation" : "Play simulation"}
            title={isPlaying ? "Pause autoplay" : "Resume autoplay"}
            className="flex shrink-0 items-center justify-center border-l border-slate-200/80 px-3.5 text-slate-500 transition hover:bg-white hover:text-slate-900 dark:border-slate-800/80 dark:text-slate-400 dark:hover:bg-[#111A2E] dark:hover:text-white"
          >
            {isPlaying && mode === "authority" ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Balanced 65% / 35% Bento Grid — Fixed Density, Zero Dead Space */}
        <div className="grid lg:grid-cols-12">
          {/* LEFT 65% — Morphing Workspace Canvas */}
          <div className="relative flex min-h-[450px] flex-col justify-between p-5 sm:p-6 lg:col-span-8 lg:min-h-[470px]">
            <AnimatePresence mode="wait">
              {/* BEAT 1: CONNECT WEBSITE & BRAND DNA */}
              {mode === "authority" && beat === 0 && (
                <motion.div
                  key="beat-0"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: "easeOut" }}
                  className="flex flex-1 flex-col justify-between gap-4"
                >
                  {/* Connected Domain Header Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-[#0A101E]">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4361EE]/10 text-[#4361EE] dark:bg-[#5271FF]/15 dark:text-[#8fa3ff]">
                        <Globe className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="font-mono text-xs font-semibold text-slate-900 dark:text-white">
                          https://acmecloud.io
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Sitemap synced · 42 live pages mapped for internal
                          links
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Connected
                    </span>
                  </div>

                  {/* Two-Column Brand DNA Extraction Surface */}
                  <div className="grid flex-1 gap-4 sm:grid-cols-2">
                    {/* Voice & Product Entities */}
                    <div className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-4 dark:border-slate-800 dark:bg-[#11192C]">
                      <div>
                        <p className="font-mono text-[10px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                          Extracted Brand Voice
                        </p>
                        <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
                          Direct, engineering-led, zero hype
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          Prioritizes concrete latency benchmarks, real server
                          log examples, and concise decision tables over generic
                          intros.
                        </p>
                      </div>

                      <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                        <p className="font-mono text-[10px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                          Verified Product Entities
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[11px]">
                          {[
                            "Edge Cache",
                            "Log Stream",
                            "Zero-Downtime Deploy",
                          ].map((entity) => (
                            <span
                              key={entity}
                              className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-slate-700 dark:border-slate-700/80 dark:bg-[#0A101E] dark:text-slate-300"
                            >
                              {entity}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Crawled Internal Link Graph */}
                    <div className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-4 dark:border-slate-800 dark:bg-[#11192C]">
                      <div>
                        <div className="flex items-center justify-between">
                          <p className="font-mono text-[10px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                            Internal Link Graph Ready
                          </p>
                          <Link2
                            className="h-3.5 w-3.5 text-[#4361EE] dark:text-[#8fa3ff]"
                            aria-hidden="true"
                          />
                        </div>
                        <div className="mt-3 space-y-2">
                          {CRAWLED_URLS.map((u, i) => (
                            <motion.div
                              key={u.path}
                              initial={{ opacity: 0, x: -6 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.12 * i, duration: 0.25 }}
                              className="rounded-lg border border-slate-100 bg-slate-50/90 px-3 py-2 dark:border-slate-800 dark:bg-[#0A101E]"
                            >
                              <p className="font-mono text-[11px] font-medium text-[#4361EE] dark:text-[#8fa3ff]">
                                {u.path}
                              </p>
                              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                {u.topic}
                              </p>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                      <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
                        Auto-matched to headings during drafting—never invented
                        URLs.
                      </p>
                    </div>
                  </div>

                  {/* Bottom Step Context Bar */}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
                    <span>
                      Step 1 grounds every future draft in your real domain.
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSelectBeat(1)}
                      className="inline-flex items-center gap-1 font-semibold text-[#4361EE] hover:underline dark:text-[#8fa3ff]"
                    >
                      <span>Next: Pick Keyword</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* BEAT 2: KEYWORD DISCOVERY & ANIMATED CURSOR CLICK */}
              {mode === "authority" && beat === 1 && (
                <motion.div
                  key="beat-1"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: "easeOut" }}
                  className="relative flex flex-1 flex-col justify-between gap-4"
                >
                  {/* Search / Filter Bar */}
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 dark:border-slate-800 dark:bg-[#0A101E]">
                    <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                      <Search
                        className="h-3.5 w-3.5 text-slate-400"
                        aria-hidden="true"
                      />
                      <span className="font-mono">
                        topic: technical seo · domain: acmecloud.io
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      4 high-intent gaps
                    </span>
                  </div>

                  {/* Keyword Table with Animated Cursor Click on Row #2 */}
                  <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#11192C]">
                    <div className="grid grid-cols-12 border-b border-slate-200/80 bg-slate-50/80 px-4 py-2 font-mono text-[10px] font-semibold tracking-wider text-slate-500 uppercase dark:border-slate-800 dark:bg-[#0A101E] dark:text-slate-400">
                      <span className="col-span-6">Keyword</span>
                      <span className="col-span-2 text-right">Volume</span>
                      <span className="col-span-2 text-right">KD</span>
                      <span className="col-span-2 text-right">AI Overview</span>
                    </div>

                    <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {KEYWORDS.map((row) => (
                        <div
                          key={row.term}
                          className={`relative grid grid-cols-12 items-center px-4 py-3 text-xs transition ${
                            row.selected
                              ? "bg-[#4361EE]/[0.07] dark:bg-[#5271FF]/[0.12]"
                              : "bg-transparent"
                          }`}
                        >
                          <div className="col-span-6 pr-2">
                            <p
                              className={`font-medium ${
                                row.selected
                                  ? "font-semibold text-slate-900 dark:text-white"
                                  : "text-slate-700 dark:text-slate-300"
                              }`}
                            >
                              {row.term}
                            </p>
                            <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                              {row.intent}
                            </p>
                          </div>
                          <span className="col-span-2 text-right font-mono text-slate-700 dark:text-slate-300">
                            {row.vol}
                          </span>
                          <span className="col-span-2 text-right font-mono font-semibold text-slate-700 dark:text-slate-300">
                            {row.kd}
                          </span>
                          <span
                            className={`col-span-2 text-right font-mono text-[11px] font-semibold ${
                              row.selected
                                ? "text-emerald-700 dark:text-emerald-400"
                                : "text-slate-500 dark:text-slate-400"
                            }`}
                          >
                            {row.aio}
                          </span>

                          {/* Animated Click Ripple & Cursor on Selected Row */}
                          {row.selected && !prefersReducedMotion && (
                            <>
                              <motion.span
                                initial={{ scale: 0.4, opacity: 0 }}
                                animate={{
                                  scale: [0.4, 1.8],
                                  opacity: [0, 0.5, 0],
                                }}
                                transition={{
                                  delay: 0.75,
                                  duration: 0.65,
                                  ease: "easeOut",
                                }}
                                aria-hidden="true"
                                className="pointer-events-none absolute top-1/2 left-[42%] h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#4361EE] dark:border-[#8fa3ff]"
                              />
                              <motion.div
                                initial={{ x: -70, y: 28, opacity: 0 }}
                                animate={{
                                  x: 0,
                                  y: 0,
                                  opacity: 1,
                                  scale: [1, 1, 0.88, 1],
                                }}
                                transition={{
                                  duration: 0.9,
                                  times: [0, 0.65, 0.8, 1],
                                  ease: "easeOut",
                                }}
                                aria-hidden="true"
                                className="pointer-events-none absolute top-1/2 left-[42%] z-10 -translate-x-1/4 -translate-y-1/4 text-slate-900 drop-shadow-md dark:text-white"
                              >
                                <MousePointer2 className="h-5 w-5 fill-[#4361EE] text-white" />
                              </motion.div>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Locked Brief Summary Strip */}
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.55, duration: 0.3 }}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#4361EE]/25 bg-[#4361EE]/[0.05] px-4 py-2.5 text-xs dark:border-[#5271FF]/30 dark:bg-[#5271FF]/10"
                  >
                    <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200">
                      <Check
                        className="h-3.5 w-3.5 text-[#4361EE] dark:text-[#8fa3ff]"
                        aria-hidden="true"
                      />
                      <span>
                        Brief locked:{" "}
                        <strong className="font-semibold">
                          technical seo audit checklist for saas
                        </strong>{" "}
                        · 7 H2 sections · 3 internal links queued
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectBeat(2)}
                      className="inline-flex items-center gap-1 font-semibold text-[#4361EE] hover:underline dark:text-[#8fa3ff]"
                    >
                      <span>Generate Draft</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </motion.div>
                </motion.div>
              )}

              {/* BEAT 3 (OR GENERIC COMPARISON): LIVE AUTHORITY ARTICLE CANVAS */}
              {(beat === 2 || mode === "generic") && (
                <motion.div
                  key={`beat-2-${mode}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.26, ease: "easeOut" }}
                  className="flex flex-1 flex-col justify-between gap-4"
                >
                  {mode === "authority" ? (
                    <>
                      {/* Editorial Document Header */}
                      <div className="border-b border-slate-100 pb-3 dark:border-slate-800/80">
                        <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-slate-500 uppercase dark:text-slate-400">
                          <span>H1 · Authority Article Draft</span>
                          <span className="text-emerald-700 dark:text-emerald-400">
                            4 Authority Signals Locked
                          </span>
                        </div>
                        <h3 className="mt-1.5 text-lg font-bold tracking-tight text-slate-900 sm:text-xl dark:text-white">
                          Technical SEO Audit Checklist for SaaS: 7 Crawl Fixes
                          That Move Pipeline
                        </h3>
                      </div>

                      {/* Real Editorial Body with Inline Authority Signals */}
                      <div className="space-y-3.5 text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
                        {/* Signal 1: Direct Answer + Primary Citation */}
                        <motion.p
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.08 }}
                        >
                          Most B2B SaaS sites lose organic growth not from thin
                          copy, but from faceted app routes burning crawl budget
                          before Googlebot reaches commercial pages. Per{" "}
                          <span className="inline-flex items-center gap-1 rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-emerald-800 dark:text-emerald-300">
                            [1] Google Search Central · Crawl Budget
                          </span>
                          , consolidating parameterized URLs should precede any
                          new content sprint.
                        </motion.p>

                        {/* Signal 2: First-Hand Proof Callout (E-E-A-T) */}
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.2 }}
                          className="rounded-xl border-l-2 border-[#4361EE] bg-slate-50/90 px-4 py-3 dark:border-[#5271FF] dark:bg-[#0A101E]"
                        >
                          <p className="font-mono text-[10px] font-semibold tracking-wider text-[#4361EE] uppercase dark:text-[#8fa3ff]">
                            First-Hand Benchmark · E-E-A-T Proof
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                            Across 18 SaaS domains (40k–250k URLs), blocking
                            filter parameters and fixing orphan docs cut wasted
                            Googlebot hits by{" "}
                            <strong className="font-semibold text-slate-900 dark:text-white">
                              41% in 28 days
                            </strong>{" "}
                            and lifted product-page impressions by 26%.
                          </p>
                        </motion.div>

                        {/* Signal 3: Site-Aware Internal Link */}
                        <motion.p
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.32 }}
                        >
                          Start by auditing raw status codes in your{" "}
                          <span className="inline-flex items-center gap-1 border-b border-dashed border-[#4361EE] font-medium text-[#4361EE] dark:border-[#8fa3ff] dark:text-[#8fa3ff]">
                            <Link2 className="h-3 w-3" aria-hidden="true" />
                            server log file analysis guide
                          </span>{" "}
                          <span className="font-mono text-[10px] text-slate-400">
                            (/guides/log-file-analysis)
                          </span>
                          , then verify cache headers on high-intent landing
                          templates.
                        </motion.p>
                      </div>

                      {/* Bottom Strip */}
                      <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
                        <span>
                          Every claim is grounded in Brand DNA, sources, or
                          crawled URLs.
                        </span>
                        <button
                          type="button"
                          onClick={() => handleSelectBeat(3)}
                          className="inline-flex items-center gap-1 font-semibold text-[#4361EE] hover:underline dark:text-[#8fa3ff]"
                        >
                          <span>Next: SERP & Publish</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </>
                  ) : (
                    /* GENERIC AI COMPARISON VIEW */
                    <>
                      <div className="border-b border-rose-200/80 pb-3 dark:border-rose-900/50">
                        <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-rose-600 uppercase dark:text-rose-400">
                          <span className="inline-flex items-center gap-1.5">
                            <AlertTriangle
                              className="h-3 w-3"
                              aria-hidden="true"
                            />
                            Typical Generic AI Output
                          </span>
                          <span>Fails E-E-A-T & AI Overviews</span>
                        </div>
                        <h3 className="mt-1.5 text-lg font-bold tracking-tight text-slate-500 sm:text-xl dark:text-slate-400">
                          The Ultimate Guide to Technical SEO for SaaS in Today’s
                          Digital Landscape
                        </h3>
                      </div>

                      <div className="space-y-3.5 text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
                        <p>
                          <span className="rounded bg-rose-500/10 px-1 text-rose-700 line-through decoration-rose-400/70 dark:text-rose-300">
                            In today’s fast-paced digital world, technical SEO
                            is super important
                          </span>{" "}
                          for SaaS businesses looking to unlock growth and
                          leverage best practices. By ensuring your website is
                          fast and user-friendly, you can boost your rankings.
                        </p>

                        <div className="rounded-xl border border-dashed border-rose-300/80 bg-rose-50/60 px-4 py-3 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/25 dark:text-rose-300">
                          <p className="font-mono text-[10px] font-semibold uppercase">
                            Why this doesn’t rank
                          </p>
                          <ul className="mt-1.5 space-y-1">
                            <li>
                              • Zero brand voice or real product entities from
                              your site
                            </li>
                            <li>
                              • Zero primary-source citations or first-hand
                              benchmarks
                            </li>
                            <li>
                              • Zero internal links to your existing pages
                            </li>
                          </ul>
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
                        <span>
                          Switch back to see how Authority Studio fixes every
                          gap.
                        </span>
                        <button
                          type="button"
                          onClick={() => handleToggleMode("authority")}
                          className="inline-flex items-center gap-1 font-semibold text-[#4361EE] hover:underline dark:text-[#8fa3ff]"
                        >
                          <span>View Authority Draft</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </>
                  )}
                </motion.div>
              )}

              {/* BEAT 4: SERP PREVIEW, SCHEMA & PUBLISH HANDOFF */}
              {mode === "authority" && beat === 3 && (
                <motion.div
                  key="beat-3"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: "easeOut" }}
                  className="flex flex-1 flex-col justify-between gap-4"
                >
                  {/* Pixel-Checked SERP Preview */}
                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#11192C]">
                    <div className="flex items-center justify-between font-mono text-[10px] text-slate-500 uppercase dark:text-slate-400">
                      <span>Google SERP Preview · Pixel Checked</span>
                      <span className="text-emerald-700 dark:text-emerald-400">
                        568px / 600px · No Truncation
                      </span>
                    </div>
                    <p className="mt-2.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      acmecloud.io › guides › technical-seo-audit-checklist-saas
                    </p>
                    <p className="mt-1 text-[16px] font-semibold text-[#1a0dab] dark:text-[#8ab4f8]">
                      Technical SEO Audit Checklist for SaaS (7 Crawl Fixes)
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      Fix faceted crawl traps, orphan docs, and slow edge cache
                      headers with a benchmarked 7-step SaaS technical SEO
                      checklist.
                    </p>
                  </div>

                  {/* Structured Readiness Grid (2 Clean Cards, No Clutter) */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#0A101E]">
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                        <Code2
                          className="h-4 w-4 text-[#4361EE] dark:text-[#8fa3ff]"
                          aria-hidden="true"
                        />
                        <span>Schema.org JSON-LD Validated</span>
                      </div>
                      <p className="mt-1.5 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                        Article + FAQPage + Author entity graph embedded
                        automatically.
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#0A101E]">
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                        <BookOpen
                          className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                        <span>Export & Distribution Ready</span>
                      </div>
                      <p className="mt-1.5 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                        Clean Markdown / HTML + 1-click handoff to 10 social &
                        email channels.
                      </p>
                    </div>
                  </div>

                  {/* Direct Actionable Handoff Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800/80">
                    <Link
                      href="/ai-content-writer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#4361EE] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#3651d4] dark:bg-[#5271FF] dark:hover:bg-[#4361EE]"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Run this workflow on your site</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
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

          {/* RIGHT 35% — Persistent Live Authority Points Panel (Always Anchored & Balanced) */}
          <aside className="flex flex-col justify-between border-t border-slate-200/90 bg-slate-50/75 p-5 sm:p-6 lg:col-span-4 lg:border-t-0 lg:border-l dark:border-slate-800/90 dark:bg-[#0A101E]">
            {/* Score Header + Animated Ring */}
            <div>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                    Authority Points
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                    {mode === "generic"
                      ? "Generic AI Baseline"
                      : "Live Article Score"}
                  </p>
                </div>

                {/* SVG Ring Gauge */}
                <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
                  <svg
                    className="-rotate-90 h-16 w-16"
                    viewBox="0 0 64 64"
                    aria-hidden="true"
                  >
                    <circle
                      cx="32"
                      cy="32"
                      r={ringRadius}
                      fill="none"
                      strokeWidth="5"
                      className="stroke-slate-200 dark:stroke-slate-800"
                    />
                    <motion.circle
                      cx="32"
                      cy="32"
                      r={ringRadius}
                      fill="none"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      animate={{ strokeDashoffset: ringOffset }}
                      transition={{ duration: 0.55, ease: "easeOut" }}
                      className={
                        mode === "generic"
                          ? "stroke-rose-500"
                          : displayScore >= 80
                            ? "stroke-emerald-500"
                            : "stroke-[#4361EE] dark:stroke-[#5271FF]"
                      }
                    />
                  </svg>
                  <span className="absolute font-mono text-sm font-extrabold text-slate-900 dark:text-white">
                    {displayScore}
                  </span>
                </div>
              </div>

              {/* 4 Sequential Authority Point Meters */}
              <div className="mt-5 space-y-3.5">
                {METER_LABELS.map((meter, idx) => {
                  const val = displayMeters[idx];
                  const pct = Math.round((val / meter.max) * 100);
                  return (
                    <div key={meter.key}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {meter.label}
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-slate-900 dark:text-white">
                          {val}/{meter.max}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/90 dark:bg-slate-800">
                        <motion.div
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.5, ease: "easeOut" }}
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

              {/* Live Status Note */}
              <div className="mt-5 flex items-start gap-2 rounded-lg border border-slate-200/80 bg-white px-3 py-2.5 text-[11px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-[#11192C] dark:text-slate-400">
                <ShieldCheck
                  className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                    mode === "generic"
                      ? "text-rose-500"
                      : "text-emerald-600 dark:text-emerald-400"
                  }`}
                  aria-hidden="true"
                />
                <span>
                  {mode === "generic"
                    ? "Generic prompts lack domain context, real citations, and internal link targets."
                    : activeConfig.statusNote}
                </span>
              </div>
            </div>

            {/* Interactive Comparison Switch — Generic AI vs. Authority Studio */}
            <div className="mt-5 border-t border-slate-200/80 pt-4 dark:border-slate-800/80">
              <p className="mb-2 font-mono text-[10px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Compare Output Quality
              </p>
              <div className="grid grid-cols-2 rounded-lg border border-slate-200 bg-white p-1 text-xs font-semibold dark:border-slate-800 dark:bg-[#11192C]">
                <button
                  type="button"
                  onClick={() => handleToggleMode("authority")}
                  className={`rounded-md px-2.5 py-1.5 transition ${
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
                  className={`rounded-md px-2.5 py-1.5 transition ${
                    mode === "generic"
                      ? "bg-rose-600 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  Generic AI
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
