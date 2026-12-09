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
  ExternalLink,
  Globe,
  Link2,
  MousePointer2,
  Pause,
  Play,
  Share2,
  ShieldCheck,
  Sparkles,
  FileCheck2,
  Lightbulb,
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
    meters: [24, 0, 10, 12],
  },
  {
    step: "03",
    label: "Authority Setup",
    score: 78,
    meters: [24, 20, 18, 16],
  },
  {
    step: "04",
    label: "Authority Draft",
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

type IntentType = "Informational" | "Commercial" | "Transactional" | "Comparison";

const INTENT_STYLES: Record<IntentType, string> = {
  Commercial:
    "bg-indigo-500/12 text-indigo-700 border-indigo-500/25 dark:bg-indigo-500/20 dark:text-indigo-300",
  Informational:
    "bg-sky-500/12 text-sky-700 border-sky-500/25 dark:bg-sky-500/20 dark:text-sky-300",
  Transactional:
    "bg-emerald-500/12 text-emerald-700 border-emerald-500/25 dark:bg-emerald-500/20 dark:text-emerald-300",
  Comparison:
    "bg-amber-500/12 text-amber-700 border-amber-500/25 dark:bg-amber-500/20 dark:text-amber-300",
};

const KEYWORDS: {
  term: string;
  intent: IntentType;
  vol: string;
  kd: number;
  aio: string;
  selected?: boolean;
}[] = [
  {
    term: "what is crawl budget in seo",
    intent: "Informational",
    vol: "3,100",
    kd: 48,
    aio: "Active",
  },
  {
    term: "screaming frog vs sitebulb for saas",
    intent: "Comparison",
    vol: "1,100",
    kd: 36,
    aio: "Active",
  },
  {
    term: "saas technical seo agency pricing",
    intent: "Transactional",
    vol: "720",
    kd: 54,
    aio: "None",
  },
  {
    term: "b2b saas log file analysis guide",
    intent: "Informational",
    vol: "940",
    kd: 29,
    aio: "Opportunity",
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
    term: "programmatic seo index bloat fix",
    intent: "Commercial",
    vol: "1,300",
    kd: 38,
    aio: "Opportunity",
  },
  {
    term: "nextjs core web vitals optimization",
    intent: "Informational",
    vol: "1,850",
    kd: 42,
    aio: "Active",
  },
  {
    term: "enterprise seo audit software",
    intent: "Transactional",
    vol: "1,600",
    kd: 61,
    aio: "Active",
  },
];

const BEAT_DURATIONS_MS: Record<BeatIndex, number> = {
  0: 6200, // Typing -> Connect click -> Analyze -> Brand DNA revealed
  1: 5800, // Auto-scroll list -> Cursor glides to middle row -> Clicks
  2: 6400, // User types authority proof -> Backend authority checks lock in
  3: 9200, // Full article auto-scrolls smoothly from top to bottom
};

const DOMAIN_TARGET = "https://acmecloud.io";
const PROOF_TARGET =
  "Benchmarked 18 B2B SaaS sites: blocking filter params cut wasted Googlebot hits by 41% in 28 days.";

export default function HomeContentStudioOverview() {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: false, amount: 0.25 });
  const prefersReducedMotion = useReducedMotion();

  const [beat, setBeat] = useState<BeatIndex>(0);
  const [mode, setMode] = useState<DraftMode>("authority");
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  // Beat 01 animated sub-phases: typing -> connecting -> analyzed
  const [typedDomain, setTypedDomain] = useState(DOMAIN_TARGET);
  const [connectPhase, setConnectPhase] = useState<
    "typing" | "analyzing" | "synced"
  >("synced");

  // Beat 03 animated typing for user's authority proof
  const [typedProof, setTypedProof] = useState(PROOF_TARGET);
  const [backendReadyCount, setBackendReadyCount] = useState(4);

  // Auto-advance beats when visible, playing, not hovered, and in Authority mode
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

  // Beat 01 Choreography: Type domain -> Click Connect -> Analyze -> Reveal Brand DNA
  useEffect(() => {
    if (beat !== 0 || mode !== "authority") return;

    if (prefersReducedMotion) {
      setTypedDomain(DOMAIN_TARGET);
      setConnectPhase("synced");
      return;
    }

    setTypedDomain("");
    setConnectPhase("typing");

    let charIndex = 0;
    const timers: number[] = [];

    const typeInterval = window.setInterval(() => {
      charIndex += 1;
      setTypedDomain(DOMAIN_TARGET.slice(0, charIndex));
      if (charIndex >= DOMAIN_TARGET.length) {
        window.clearInterval(typeInterval);
        timers.push(
          window.setTimeout(() => {
            setConnectPhase("analyzing");
          }, 350),
        );
        timers.push(
          window.setTimeout(() => {
            setConnectPhase("synced");
          }, 1550),
        );
      }
    }, 55);

    return () => {
      window.clearInterval(typeInterval);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [beat, mode, prefersReducedMotion]);

  // Beat 03 Choreography: Type user's Authority Proof -> Sequentially lock 4 backend authority engines
  useEffect(() => {
    if (beat !== 2 || mode !== "authority") return;

    if (prefersReducedMotion) {
      setTypedProof(PROOF_TARGET);
      setBackendReadyCount(4);
      return;
    }

    setTypedProof("");
    setBackendReadyCount(0);

    let charIndex = 0;
    const timers: number[] = [];

    const typeInterval = window.setInterval(() => {
      charIndex += 3;
      setTypedProof(PROOF_TARGET.slice(0, charIndex));
      if (charIndex >= PROOF_TARGET.length) {
        setTypedProof(PROOF_TARGET);
        window.clearInterval(typeInterval);
      }
    }, 45);

    [1, 2, 3, 4].forEach((n) => {
      timers.push(
        window.setTimeout(() => {
          setBackendReadyCount(n);
        }, 900 + n * 480),
      );
    });

    return () => {
      window.clearInterval(typeInterval);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [beat, mode, prefersReducedMotion]);

  const handleSelectBeat = (idx: BeatIndex) => {
    setBeat(idx);
    setMode("authority");
    setIsPlaying(false);
  };

  const handleToggleMode = (nextMode: DraftMode) => {
    setMode(nextMode);
    if (nextMode === "generic") {
      setIsPlaying(false);
      setBeat(3);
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
      {/* Header Row */}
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
            Connect your site, pick a high-intent keyword, inject your real
            Authority Points alongside automated SEO signals, and watch a
            publish-ready article come together.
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

      {/* Main Product Stage */}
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
          {/* LEFT 65% — Animated Product Simulation Stage */}
          <div className="relative flex min-h-[440px] flex-col justify-center p-5 sm:p-6 lg:col-span-8 lg:h-[468px]">
            <AnimatePresence mode="wait">
              {/* BEAT 01: LIVE ONBOARDING — TYPE DOMAIN -> CLICK CONNECT -> ANALYZE -> BRAND DNA */}
              {mode === "authority" && beat === 0 && (
                <motion.div
                  key="beat-0"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  className="mx-auto w-full max-w-2xl space-y-4"
                >
                  {/* Animated Domain Input + Connect Button */}
                  <div className="relative rounded-xl border border-slate-200 bg-slate-50/90 p-3 dark:border-slate-700/80 dark:bg-[#0A101E]">
                    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                      <div className="flex flex-1 items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 dark:border-slate-700 dark:bg-[#11192C]">
                        <Globe
                          className="h-4 w-4 shrink-0 text-[#4361EE] dark:text-[#8fa3ff]"
                          aria-hidden="true"
                        />
                        <span className="font-mono text-sm font-medium text-slate-900 dark:text-white">
                          {typedDomain}
                          {connectPhase === "typing" && (
                            <span className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-[#4361EE] align-middle" />
                          )}
                        </span>
                      </div>

                      <div className="relative shrink-0">
                        <div
                          className={`inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold text-white transition sm:w-auto ${
                            connectPhase === "synced"
                              ? "bg-emerald-600"
                              : "bg-[#4361EE] dark:bg-[#5271FF]"
                          }`}
                        >
                          {connectPhase === "analyzing" && (
                            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                          )}
                          {connectPhase === "synced" && (
                            <Check className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {connectPhase === "typing"
                              ? "Connect Site"
                              : connectPhase === "analyzing"
                                ? "Analyzing..."
                                : "Site Synced"}
                          </span>
                        </div>

                        {/* Cursor clicking Connect Site */}
                        {connectPhase === "typing" &&
                          typedDomain.length > 14 &&
                          !prefersReducedMotion && (
                            <motion.div
                              initial={{ x: -32, y: 24, opacity: 0 }}
                              animate={{
                                x: 0,
                                y: 0,
                                opacity: 1,
                                scale: [1, 0.88, 1],
                              }}
                              transition={{ duration: 0.45 }}
                              aria-hidden="true"
                              className="pointer-events-none absolute right-2 -bottom-2 z-10 drop-shadow-md"
                            >
                              <MousePointer2 className="h-5 w-5 fill-[#4361EE] text-white" />
                            </motion.div>
                          )}
                      </div>
                    </div>

                    {/* Analyzing Progress Bar */}
                    {connectPhase === "analyzing" && (
                      <div className="mt-3 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-medium text-slate-600 dark:text-slate-400">
                          <span>
                            Crawling sitemap, extracting Brand Voice &amp;
                            mapping internal links...
                          </span>
                          <span className="font-mono text-[#4361EE] dark:text-[#8fa3ff]">
                            Scanning
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                          <motion.div
                            initial={{ width: "8%" }}
                            animate={{ width: "92%" }}
                            transition={{ duration: 1.15, ease: "easeInOut" }}
                            className="h-full rounded-full bg-gradient-to-r from-[#4361EE] to-sky-400"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Extracted Onboarding Brand DNA Surface */}
                  <div className="divide-y divide-slate-200/80 rounded-xl border border-slate-200/90 bg-white dark:divide-slate-800/80 dark:border-slate-800 dark:bg-[#11192C]/70">
                    {[
                      {
                        label: "Brand Voice & Positioning",
                        value: "Engineering-led, concise, zero hype",
                        meta: "Extracted from homepage & product docs",
                      },
                      {
                        label: "Live Sitemap & Internal Links",
                        value: "42 indexed URLs mapped automatically",
                        meta: "/guides/log-file-analysis · /docs/edge-cache",
                      },
                      {
                        label: "Target Audience & Entities",
                        value: "B2B SaaS · Edge Cache · Log Stream",
                        meta: "Saved to Brand DNA vault for every draft",
                      },
                    ].map((row, idx) => {
                      const unlocked = connectPhase === "synced";
                      return (
                        <motion.div
                          key={row.label}
                          animate={{
                            opacity: unlocked ? 1 : 0.4,
                            x: unlocked ? 0 : -4,
                          }}
                          transition={{
                            delay: unlocked ? idx * 0.1 : 0,
                            duration: 0.28,
                          }}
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
                              {row.meta}
                            </p>
                          </div>
                          <CheckCircle2
                            className={`mt-1 h-4 w-4 shrink-0 transition ${
                              unlocked
                                ? "text-emerald-500"
                                : "text-slate-300 dark:text-slate-700"
                            }`}
                            aria-hidden="true"
                          />
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* BEAT 02: PICK KEYWORD — LONGER AUTO-SCROLLING LIST + COLORFUL INTENTS + MIDDLE SELECTION */}
              {mode === "authority" && beat === 1 && (
                <motion.div
                  key="beat-1"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  className="mx-auto w-full max-w-2xl"
                >
                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#11192C]/70">
                    {/* Fixed Table Header */}
                    <div className="grid grid-cols-12 border-b border-slate-200/90 bg-slate-50/95 px-4 py-3 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-[#0A101E] dark:text-slate-400">
                      <span className="col-span-6">Keyword Opportunity</span>
                      <span className="col-span-3">Intent</span>
                      <span className="col-span-2 text-right">Vol</span>
                      <span className="col-span-1 text-right">KD</span>
                    </div>

                    {/* Auto-Scrolling 8-Row Viewport */}
                    <div className="relative h-[332px] overflow-hidden">
                      <motion.div
                        initial={{ y: 0 }}
                        animate={{
                          y: prefersReducedMotion ? -112 : [0, 0, -138],
                        }}
                        transition={{
                          duration: 2.1,
                          times: [0, 0.2, 1],
                          ease: "easeInOut",
                        }}
                        className="divide-y divide-slate-100 dark:divide-slate-800/80"
                      >
                        {KEYWORDS.map((row) => (
                          <div
                            key={row.term}
                            className={`relative grid grid-cols-12 items-center px-4 py-3.5 text-xs transition ${
                              row.selected
                                ? "bg-[#4361EE]/[0.08] dark:bg-[#5271FF]/[0.15]"
                                : ""
                            }`}
                          >
                            <div className="col-span-6 pr-2">
                              <p
                                className={`truncate text-[13px] ${
                                  row.selected
                                    ? "font-bold text-slate-900 dark:text-white"
                                    : "font-medium text-slate-700 dark:text-slate-300"
                                }`}
                              >
                                {row.term}
                              </p>
                              {row.selected && (
                                <motion.span
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  transition={{ delay: 2.55, duration: 0.25 }}
                                  className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#4361EE] px-2 py-0.5 text-[10px] font-semibold text-white dark:bg-[#5271FF]"
                                >
                                  <Check className="h-2.5 w-2.5" />
                                  Selected for Authority Draft
                                </motion.span>
                              )}
                            </div>

                            {/* Colorful Intent Badge */}
                            <div className="col-span-3">
                              <span
                                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${INTENT_STYLES[row.intent]}`}
                              >
                                {row.intent}
                              </span>
                            </div>

                            <span className="col-span-2 text-right font-mono text-[13px] text-slate-700 dark:text-slate-300">
                              {row.vol}
                            </span>
                            <span className="col-span-1 text-right font-mono text-[13px] font-semibold text-slate-700 dark:text-slate-300">
                              {row.kd}
                            </span>

                            {/* Animated Cursor selecting middle row after scroll finishes */}
                            {row.selected && !prefersReducedMotion && (
                              <>
                                <motion.span
                                  initial={{ scale: 0.4, opacity: 0 }}
                                  animate={{
                                    scale: [0.4, 2],
                                    opacity: [0, 0.55, 0],
                                  }}
                                  transition={{
                                    delay: 2.45,
                                    duration: 0.65,
                                    ease: "easeOut",
                                  }}
                                  aria-hidden="true"
                                  className="pointer-events-none absolute top-1/2 left-[40%] h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#4361EE] dark:border-[#8fa3ff]"
                                />
                                <motion.div
                                  initial={{ x: 80, y: 40, opacity: 0 }}
                                  animate={{
                                    x: 0,
                                    y: 0,
                                    opacity: [0, 1, 1, 1],
                                    scale: [1, 1, 0.86, 1],
                                  }}
                                  transition={{
                                    delay: 1.9,
                                    duration: 0.85,
                                    times: [0, 0.55, 0.72, 1],
                                    ease: "easeOut",
                                  }}
                                  aria-hidden="true"
                                  className="pointer-events-none absolute top-1/2 left-[40%] z-10 -translate-x-1/4 -translate-y-1/4 drop-shadow-md"
                                >
                                  <MousePointer2 className="h-5 w-5 fill-[#4361EE] text-white" />
                                </motion.div>
                              </>
                            )}
                          </div>
                        ))}
                      </motion.div>

                      {/* Top & Bottom Scroll Masks */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-white to-transparent dark:from-[#11192C]"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white to-transparent dark:from-[#11192C]"
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* BEAT 03: AUTHORITY SETUP (BEFORE DRAFT) — USER AUTHORITY POINTS + BACKEND AUTHORITY ENGINE */}
              {mode === "authority" && beat === 2 && (
                <motion.div
                  key="beat-2"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  className="mx-auto w-full max-w-2xl space-y-4"
                >
                  {/* Top: User Authority Points & Instructions Prompt Card */}
                  <div className="rounded-xl border border-[#4361EE]/30 bg-white p-4 shadow-xs dark:border-[#5271FF]/35 dark:bg-[#11192C]/80">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                        <Lightbulb
                          className="h-4 w-4 text-amber-500"
                          aria-hidden="true"
                        />
                        <span>Add Your First-Hand Authority Points</span>
                      </div>
                      <span className="rounded-full bg-amber-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                        Guided E-E-A-T Prompt
                      </span>
                    </div>

                    {/* Live Typed User Proof Input */}
                    <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50/90 px-3.5 py-2.5 text-[13px] leading-relaxed text-slate-800 dark:border-slate-700/80 dark:bg-[#0A101E] dark:text-slate-200">
                      <span>{typedProof}</span>
                      {typedProof.length < PROOF_TARGET.length && (
                        <span className="ml-0.5 inline-block h-3.5 w-[2px] animate-pulse bg-[#4361EE] align-middle" />
                      )}
                    </div>

                    {/* User Writing Instructions */}
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="font-medium text-slate-500 dark:text-slate-400">
                        Instructions:
                      </span>
                      {[
                        "Skip generic intros",
                        "Cite Google Search Central",
                        "Add Before/After table",
                      ].map((inst) => (
                        <span
                          key={inst}
                          className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-700 dark:border-slate-700 dark:bg-[#0A101E] dark:text-slate-300"
                        >
                          {inst}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Bottom: Automatic Backend Authority Engine (4 Signals Locking In) */}
                  <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0A101E]">
                    <div className="mb-3 flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900 dark:text-white">
                        Automated Backend Authority Signals
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                        {backendReadyCount}/4 Active
                      </span>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {[
                        {
                          icon: Link2,
                          title: "Auto Internal Linking",
                          desc: "3 crawled URLs queued from acmecloud.io",
                        },
                        {
                          icon: ShieldCheck,
                          title: "Verified Source Citations",
                          desc: "Primary Google Search docs attached",
                        },
                        {
                          icon: Sparkles,
                          title: "Brand DNA Voice Lock",
                          desc: "Engineering-led tone & product facts",
                        },
                        {
                          icon: Code2,
                          title: "GEO & Schema Structure",
                          desc: "42-word AI Overview + Article JSON-LD",
                        },
                      ].map((engine, idx) => {
                        const Icon = engine.icon;
                        const ready = backendReadyCount > idx;
                        return (
                          <motion.div
                            key={engine.title}
                            animate={{
                              opacity: ready ? 1 : 0.45,
                              scale: ready ? 1 : 0.98,
                            }}
                            transition={{ duration: 0.25 }}
                            className={`flex items-start gap-2.5 rounded-lg border px-3 py-2.5 transition ${
                              ready
                                ? "border-emerald-500/30 bg-white dark:border-emerald-500/30 dark:bg-[#11192C]"
                                : "border-slate-200/80 bg-white/60 dark:border-slate-800 dark:bg-[#11192C]/40"
                            }`}
                          >
                            <Icon
                              className={`mt-0.5 h-4 w-4 shrink-0 ${
                                ready
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : "text-slate-400"
                              }`}
                              aria-hidden="true"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                                {engine.title}
                              </p>
                              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                {engine.desc}
                              </p>
                            </div>
                            {ready && (
                              <CheckCircle2
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500"
                                aria-hidden="true"
                              />
                            )}
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* BEAT 04 (FINALE OR GENERIC AI): VIDEO-STYLE AUTO-SCROLLING FULL ARTICLE */}
              {(beat === 3 || mode === "generic") && (
                <motion.div
                  key={`beat-3-${mode}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.24 }}
                  className="relative flex h-[412px] w-full flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#11192C]/70"
                >
                  {/* Document Header Chrome */}
                  <div className="flex items-center justify-between border-b border-slate-200/80 bg-slate-50/95 px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-[#0A101E]">
                    <div className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200">
                      <FileCheck2
                        className={`h-3.5 w-3.5 ${
                          mode === "authority"
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-500"
                        }`}
                        aria-hidden="true"
                      />
                      <span>
                        {mode === "authority"
                          ? "Final Authority Article · Ready to Publish"
                          : "Typical Generic AI Output"}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {isHovered
                        ? "Paused on hover"
                        : "Live scrolling preview"}
                    </span>
                  </div>

                  {/* True 60fps GPU-Animated Auto-Scrolling Article Viewport */}
                  <div className="relative flex-1 overflow-hidden px-6 py-5">
                    <motion.div
                      key={`scroll-${mode}-${isHovered ? "paused" : "auto"}`}
                      initial={{ y: 0 }}
                      animate={
                        prefersReducedMotion || isHovered
                          ? { y: 0 }
                          : { y: [0, 0, mode === "authority" ? -420 : -240] }
                      }
                      transition={{
                        duration: mode === "authority" ? 8.2 : 6.4,
                        times: [0, 0.12, 1],
                        ease: "easeInOut",
                      }}
                      className="mx-auto max-w-2xl"
                    >
                      {mode === "authority" ? (
                        <article className="space-y-5 pb-12 text-[14px] leading-relaxed text-slate-700 dark:text-slate-300">
                          <header className="space-y-1.5 border-b border-slate-100 pb-4 dark:border-slate-800">
                            <h3 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-[22px] sm:leading-snug dark:text-white">
                              Technical SEO Audit Checklist for SaaS: 7 Crawl
                              Fixes That Move Pipeline
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              By AcmeCloud Engineering · 6 min read · SERP Title
                              568/600px · Article + FAQ JSON-LD
                            </p>
                          </header>

                          <p>
                            Most B2B SaaS sites stall in organic search not from
                            missing blog posts, but from faceted app routes
                            burning crawl budget before Googlebot reaches
                            commercial pages. Per{" "}
                            <span className="inline-flex items-center rounded bg-emerald-500/12 px-1.5 py-0.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                              [1] Google Search Central · Crawl Budget
                            </span>
                            , consolidating parameterized URLs should precede
                            any new content sprint.
                          </p>

                          <div className="space-y-2.5">
                            <h4 className="text-[16px] font-bold text-slate-900 dark:text-white">
                              1. Eliminate Faceted Parameter Crawl Traps
                            </h4>
                            <p>
                              Filter combinations and session query strings
                              create thousands of near-duplicate URLs. Block
                              non-canonical parameters in{" "}
                              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">
                                robots.txt
                              </code>{" "}
                              and verify canonical tags resolve to clean root
                              paths.
                            </p>

                            {/* User's First-Hand Authority Point woven directly into the draft */}
                            <div className="rounded-lg border-l-2 border-[#4361EE] bg-slate-50/90 px-4 py-3 text-[13px] dark:border-[#5271FF] dark:bg-[#0A101E]">
                              <p className="font-semibold text-slate-900 dark:text-white">
                                First-Hand Authority Proof (From Your Studio
                                Input)
                              </p>
                              <p className="mt-1 text-slate-600 dark:text-slate-300">
                                Benchmarked across 18 B2B SaaS sites: blocking
                                filter parameters cut wasted Googlebot hits by{" "}
                                <strong className="font-semibold text-slate-900 dark:text-white">
                                  41% in 28 days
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
                              Before deleting low-traffic pages, inspect raw
                              status codes using our{" "}
                              <span className="inline-flex items-center gap-1 border-b border-dashed border-[#4361EE] font-medium text-[#4361EE] dark:border-[#8fa3ff] dark:text-[#8fa3ff]">
                                <Link2 className="h-3 w-3" aria-hidden="true" />
                                server log file analysis guide
                              </span>{" "}
                              to confirm which templates Googlebot actually
                              crawls daily.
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
                        <article className="space-y-5 pb-12 text-[14px] leading-relaxed text-slate-500 dark:text-slate-400">
                          <header className="space-y-1.5 border-b border-rose-200/70 pb-4 dark:border-rose-900/40">
                            <h3 className="text-xl font-bold tracking-tight text-slate-500 sm:text-[22px] sm:leading-snug dark:text-slate-400">
                              The Ultimate Guide to Technical SEO for SaaS in
                              Today’s Fast-Paced Digital Landscape
                            </h3>
                            <p className="text-xs text-rose-600 dark:text-rose-400">
                              Unverified generic draft · Missing brand context,
                              authority proof &amp; internal links
                            </p>
                          </header>

                          <p>
                            <span className="rounded bg-rose-500/10 px-1.5 py-0.5 text-rose-700 line-through decoration-rose-400/70 dark:text-rose-300">
                              In today’s fast-paced digital world, technical SEO
                              is super important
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
                              Website speed is crucial for user experience and
                              SEO success. Studies show that faster websites
                              perform better on search engines.{" "}
                              <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                                No citation · No benchmark
                              </span>
                            </p>
                          </div>

                          <div className="space-y-2">
                            <h4 className="text-[16px] font-semibold text-slate-500 dark:text-slate-400">
                              2. Fix Broken Links and Crawl Issues
                            </h4>
                            <p>
                              You should regularly check your website for broken
                              links and fix them so search engines can crawl
                              your pages effectively.{" "}
                              <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                                Zero internal links
                              </span>
                            </p>
                          </div>

                          <div className="space-y-2">
                            <h4 className="text-[16px] font-semibold text-slate-500 dark:text-slate-400">
                              Conclusion
                            </h4>
                            <p>
                              In conclusion, technical SEO is an essential part
                              of any SaaS marketing strategy. Follow these tips
                              to take your business to the next level!{" "}
                              <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                                Generic AI filler
                              </span>
                            </p>
                          </div>
                        </article>
                      )}
                    </motion.div>

                    {/* Subtle Bottom Fade */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-white to-transparent dark:from-[#11192C]"
                    />
                  </div>

                  {/* Clean Publish Action Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 bg-slate-50/90 px-4 py-2.5 dark:border-slate-800 dark:bg-[#0A101E]">
                    <Link
                      href="/ai-content-writer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#4361EE] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#3651d4] dark:bg-[#5271FF] dark:hover:bg-[#4361EE]"
                    >
                      <span>Write on your site</span>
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

          {/* RIGHT 35% — Mode Switch First, Then Score Ring & 4 Clean Meters */}
          <aside className="flex flex-col justify-between border-t border-slate-200/90 bg-slate-50/70 p-5 sm:p-6 lg:col-span-4 lg:border-t-0 lg:border-l dark:border-slate-800/90 dark:bg-[#0A101E]">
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

              {/* Score Ring */}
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
