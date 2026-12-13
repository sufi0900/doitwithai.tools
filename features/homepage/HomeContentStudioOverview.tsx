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
  Check,
  CheckCircle2,
  Code2,
  ExternalLink,
  FileCheck2,
  Globe,
  Link2,
  MousePointer2,
  Pause,
  Play,
  Share2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

type BeatIndex = 0 | 1 | 2 | 3;
type DraftMode = "authority" | "generic";

interface BeatConfig {
  step: string;
  label: string;
  durationMs: number;
  score: number;
  meters: [number, number, number, number];
}

const BEATS: BeatConfig[] = [
  {
    step: "01",
    label: "Connect Site",
    durationMs: 7400,
    score: 24,
    meters: [24, 0, 0, 0],
  },
  {
    step: "02",
    label: "Pick Keyword",
    durationMs: 7400,
    score: 46,
    meters: [24, 0, 10, 12],
  },
  {
    step: "03",
    label: "Authority Setup",
    durationMs: 7800,
    score: 78,
    meters: [24, 20, 18, 16],
  },
  {
    step: "04",
    label: "Authority Draft",
    durationMs: 9200,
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
}[] = [
  {
    term: "what is crawl budget in seo",
    intent: "Informational",
    vol: "3,100",
    kd: 48,
  },
  {
    term: "screaming frog vs sitebulb for saas",
    intent: "Comparison",
    vol: "1,100",
    kd: 36,
  },
  {
    term: "saas technical seo agency pricing",
    intent: "Transactional",
    vol: "720",
    kd: 54,
  },
  {
    term: "b2b saas log file analysis guide",
    intent: "Informational",
    vol: "880",
    kd: 29,
  },
  {
    term: "technical seo audit checklist for saas",
    intent: "Commercial",
    vol: "1,900",
    kd: 34,
  },
  {
    term: "fix faceted navigation crawl waste",
    intent: "Informational",
    vol: "640",
    kd: 24,
  },
  {
    term: "best technical seo audit tools 2026",
    intent: "Comparison",
    vol: "2,400",
    kd: 51,
  },
  {
    term: "enterprise seo migration checklist",
    intent: "Commercial",
    vol: "1,350",
    kd: 42,
  },
];

const TARGET_KEYWORD_IDX = 4;

const DEMO_DOMAIN = "https://acmecloud.io";

const EXTRACTED_DNA = [
  {
    title: "Brand Voice & Positioning",
    detail: "Direct, operator-first B2B SaaS engineering tone",
    badge: "Synced",
  },
  {
    title: "42 Indexed Sitemap URLs",
    detail: "Mapped automatically for contextual internal links",
    badge: "42 URLs",
  },
  {
    title: "Audience & Product Entities",
    detail: "SaaS growth leads, technical SEOs & DevOps teams",
    badge: "Verified",
  },
];

const PROOF_NOTE =
  "Across 18 SaaS audits, blocking faceted URLs cut wasted Googlebot hits by 41% in 28 days.";

const RULE_CHIPS = [
  { id: "citations", label: "Cite primary docs" },
  { id: "no-fluff", label: "No generic fluff" },
  { id: "table", label: "Include metrics table" },
] as const;

const AUTO_ENGINES = [
  { label: "Auto Internal Links", icon: Link2 },
  { label: "Verified Citations", icon: ShieldCheck },
  { label: "Brand DNA Voice", icon: Sparkles },
  { label: "GEO & Schema", icon: Code2 },
] as const;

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
        left: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
        top: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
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
            transition={{ duration: 0.42 }}
            className="absolute -left-2 -top-2 h-6 w-6 rounded-full border-2 border-[#4361EE] bg-[#4361EE]/20"
          />
        )}
        <MousePointer2 className="h-5 w-5 fill-slate-900 text-white drop-shadow-[0_3px_6px_rgba(0,0,0,0.35)] dark:fill-white dark:text-slate-950" />
      </div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* BEAT 01: CONNECT SITE — FOCUSED ENTRY → CLICK → SEQUENTIAL BRAND DNA       */
/* -------------------------------------------------------------------------- */
function ConnectSiteStage({ reduced }: { reduced: boolean }) {
  // Phase: typing -> clicking -> scanning -> revealed
  const [typedChars, setTypedChars] = useState(reduced ? DEMO_DOMAIN.length : 0);
  const [phase, setPhase] = useState<"typing" | "clicking" | "scanning" | "done">(
    reduced ? "done" : "typing",
  );
  const [revealedCount, setRevealedCount] = useState(reduced ? 3 : 0);

  useEffect(() => {
    if (reduced) {
      setTypedChars(DEMO_DOMAIN.length);
      setPhase("done");
      setRevealedCount(3);
      return;
    }

    setTypedChars(0);
    setPhase("typing");
    setRevealedCount(0);

    const timers: number[] = [];
    // Type domain smoothly (starts at 220ms, ~55ms per char -> finishes ~1.45s)
    for (let i = 1; i <= DEMO_DOMAIN.length; i++) {
      timers.push(window.setTimeout(() => setTypedChars(i), 220 + i * 52));
    }

    // Move cursor & click Connect Site
    timers.push(window.setTimeout(() => setPhase("clicking"), 1750));
    // Transition to compact bar & scan
    timers.push(window.setTimeout(() => setPhase("scanning"), 2350));
    // Mark connected & reveal Brand DNA cards one by one
    timers.push(window.setTimeout(() => setPhase("done"), 3450));
    timers.push(window.setTimeout(() => setRevealedCount(1), 3650));
    timers.push(window.setTimeout(() => setRevealedCount(2), 4350));
    timers.push(window.setTimeout(() => setRevealedCount(3), 5050));

    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [reduced]);

  const isCompact = phase === "scanning" || phase === "done";

  return (
    <div className="relative flex h-[416px] w-full flex-col justify-center overflow-hidden rounded-xl border border-slate-200/90 bg-white px-6 py-6 sm:px-8 dark:border-slate-800 dark:bg-[#0E1629]/80">
      {!reduced && (
        <AnimatedCursor
          visible={phase === "typing" || phase === "clicking"}
          x={phase === "clicking" ? "76%" : "44%"}
          y={phase === "clicking" ? "55%" : "53%"}
          clicking={phase === "clicking"}
        />
      )}

      {/* Stage 1: Focused Website Input (shifts smoothly to top once clicked) */}
      <motion.div
        layout
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className={`mx-auto w-full max-w-xl ${isCompact ? "mb-auto" : ""}`}
      >
        <AnimatePresence mode="wait">
          {!isCompact ? (
            <motion.div
              key="focused-input"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="space-y-4 text-center"
            >
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#4361EE]/10 text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#9aabff]">
                <Globe className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  Connect your website
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  We crawl your sitemap and voice once so every draft sounds like
                  you.
                </p>
              </div>

              <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200 bg-slate-50/80 p-2 shadow-sm sm:flex-row sm:items-center dark:border-slate-700/80 dark:bg-[#09101F]">
                <div className="flex flex-1 items-center gap-2.5 px-3 py-2 text-left font-mono text-sm text-slate-900 dark:text-white">
                  <Globe
                    className="h-4 w-4 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <span>
                    {DEMO_DOMAIN.slice(0, typedChars) || (
                      <span className="text-slate-400">
                        https://yourdomain.com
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
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#4361EE] px-4 py-2.5 text-xs font-semibold text-white shadow-sm"
                >
                  <span>Connect Site</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </motion.div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="connected-bar"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
              className="space-y-4"
            >
              {/* Compact Connected Site Header */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/90 px-4 py-3 dark:border-slate-800 dark:bg-[#09101F]">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        phase === "done"
                          ? "bg-emerald-500"
                          : "animate-pulse bg-[#4361EE]"
                      }`}
                    />
                    <span className="font-mono text-sm font-semibold text-slate-900 dark:text-white">
                      acmecloud.io
                    </span>
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      phase === "done"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-[#4361EE] dark:text-[#9aabff]"
                    }`}
                  >
                    {phase === "done"
                      ? "Brand DNA synced"
                      : "Crawling site & sitemap..."}
                  </span>
                </div>

                {/* Single Clean Scan Progress Bar */}
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <motion.div
                    initial={{ width: "8%" }}
                    animate={{ width: phase === "done" ? "100%" : "74%" }}
                    transition={{ duration: 0.95, ease: "easeOut" }}
                    className={`h-full rounded-full ${
                      phase === "done" ? "bg-emerald-500" : "bg-[#4361EE]"
                    }`}
                  />
                </div>
              </div>

              {/* Sequential Clip-by-Clip Brand DNA Reveal */}
              <div className="space-y-2.5 pt-1">
                {EXTRACTED_DNA.slice(0, revealedCount).map((item) => (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                    className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/90 bg-white px-4 py-3.5 shadow-2xs dark:border-slate-800 dark:bg-[#111B33]/80"
                  >
                    <div className="flex items-center gap-3">
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-emerald-500"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {item.badge}
                    </span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* BEAT 02: PICK KEYWORD — NEUTRAL LIST → SCROLL → HOVER → CLICK → SELECT     */
/* -------------------------------------------------------------------------- */
function PickKeywordStage({ reduced }: { reduced: boolean }) {
  const listRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<
    "scrolling" | "hovering" | "clicking" | "selected"
  >(reduced ? "selected" : "scrolling");
  const [selectedIdx, setSelectedIdx] = useState<number | null>(
    reduced ? TARGET_KEYWORD_IDX : null,
  );
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;

    if (reduced) {
      el.scrollTop = 108;
      setPhase("selected");
      setSelectedIdx(TARGET_KEYWORD_IDX);
      setHoveredIdx(null);
      return;
    }

    el.scrollTop = 0;
    setPhase("scrolling");
    setSelectedIdx(null);
    setHoveredIdx(null);

    let rafId = 0;
    const startTime = performance.now();
    const scrollDelay = 350;
    const scrollDuration = 1650;
    const targetScrollTop = 108;

    const animateScroll = (now: number) => {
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
      setPhase("hovering");
      setHoveredIdx(TARGET_KEYWORD_IDX);
    }, 2350);

    const t2 = window.setTimeout(() => {
      setPhase("clicking");
    }, 3350);

    const t3 = window.setTimeout(() => {
      setPhase("selected");
      setHoveredIdx(null);
      setSelectedIdx(TARGET_KEYWORD_IDX);
    }, 3750);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [reduced]);

  const activeKeyword =
    selectedIdx !== null ? KEYWORDS[selectedIdx] : null;

  return (
    <div className="relative flex h-[416px] w-full flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#0E1629]/80">
      {!reduced && (
        <AnimatedCursor
          visible={phase !== "scrolling"}
          x={phase === "scrolling" ? "84%" : "48%"}
          y={phase === "scrolling" ? "82%" : "52%"}
          clicking={phase === "clicking"}
        />
      )}

      {/* Clean Column Header */}
      <div className="grid grid-cols-12 items-center border-b border-slate-200/80 bg-slate-50/90 px-4 py-2.5 text-[11px] font-semibold text-slate-500 dark:border-slate-800 dark:bg-[#09101F] dark:text-slate-400">
        <span className="col-span-6">Keyword Opportunity</span>
        <span className="col-span-3">Intent</span>
        <span className="col-span-2 text-right">Volume</span>
        <span className="col-span-1 text-right">KD</span>
      </div>

      {/* Scrollable 8-Row Keyword List — ALL rows start 100% neutral */}
      <div
        ref={listRef}
        className="flex-1 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800/70"
      >
        {KEYWORDS.map((kw, idx) => {
          const isSelected = selectedIdx === idx;
          const isRowHovered = hoveredIdx === idx && !isSelected;

          return (
            <button
              key={kw.term}
              type="button"
              onClick={() => {
                setSelectedIdx(idx);
                setPhase("selected");
                setHoveredIdx(null);
              }}
              className={`grid w-full grid-cols-12 items-center px-4 py-3 text-left transition-colors duration-150 ${
                isSelected
                  ? "bg-[#4361EE]/[0.09] ring-1 ring-inset ring-[#4361EE]/40 dark:bg-[#5271FF]/16 dark:ring-[#5271FF]/50"
                  : isRowHovered
                    ? "bg-slate-100/90 dark:bg-slate-800/60"
                    : "bg-transparent hover:bg-slate-50 dark:hover:bg-slate-800/40"
              }`}
            >
              <span className="col-span-6 flex items-center gap-2 pr-2 text-[13px] font-medium text-slate-800 dark:text-slate-200">
                {isSelected && (
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-[#4361EE] dark:text-[#8fa3ff]"
                    aria-hidden="true"
                  />
                )}
                <span className={isSelected ? "font-semibold text-slate-950 dark:text-white" : ""}>
                  {kw.term}
                </span>
              </span>
              <span className="col-span-3">
                <span
                  className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${INTENT_STYLES[kw.intent]}`}
                >
                  {kw.intent}
                </span>
              </span>
              <span className="col-span-2 text-right font-mono text-xs text-slate-600 dark:text-slate-400">
                {kw.vol}
              </span>
              <span className="col-span-1 text-right font-mono text-xs text-slate-600 dark:text-slate-400">
                {kw.kd}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bottom Lock Bar — appears ONLY after keyword is clicked/selected */}
      <AnimatePresence>
        {activeKeyword && (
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
                {activeKeyword.term}
              </span>
            </div>
            <span className="shrink-0 font-mono text-[11px] text-slate-500 dark:text-slate-400">
              {activeKeyword.intent} · {activeKeyword.vol}/mo
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* BEAT 03: AUTHORITY SETUP — CLEAN, CLIP-BY-CLIP STEP-BY-STEP                */
/* -------------------------------------------------------------------------- */
function AuthoritySetupStage({ reduced }: { reduced: boolean }) {
  const [typedLen, setTypedLen] = useState(reduced ? PROOF_NOTE.length : 0);
  const [step, setStep] = useState<1 | 2 | 3>(reduced ? 3 : 1);
  const [activeRules, setActiveRules] = useState<string[]>(
    reduced ? ["citations", "no-fluff"] : [],
  );
  const [cursorTarget, setCursorTarget] = useState<
    "none" | "rule1" | "rule2"
  >("none");
  const [clickingRule, setClickingRule] = useState(false);
  const [readyEngines, setReadyEngines] = useState(reduced ? 4 : 0);

  useEffect(() => {
    if (reduced) {
      setTypedLen(PROOF_NOTE.length);
      setStep(3);
      setActiveRules(["citations", "no-fluff"]);
      setReadyEngines(4);
      return;
    }

    setTypedLen(0);
    setStep(1);
    setActiveRules([]);
    setCursorTarget("none");
    setClickingRule(false);
    setReadyEngines(0);

    const timers: number[] = [];

    // Clip 1: Live typing of first-hand authority proof (~2.4s)
    const stepMs = 26;
    for (let i = 1; i <= PROOF_NOTE.length; i++) {
      timers.push(window.setTimeout(() => setTypedLen(i), 250 + i * stepMs));
    }

    // Clip 2: Compact Step 1 & reveal editorial rules, cursor clicks 2 rules
    timers.push(window.setTimeout(() => setStep(2), 2950));
    timers.push(window.setTimeout(() => setCursorTarget("rule1"), 3350));
    timers.push(window.setTimeout(() => setClickingRule(true), 3900));
    timers.push(
      window.setTimeout(() => {
        setClickingRule(false);
        setActiveRules(["citations"]);
      }, 4120),
    );
    timers.push(window.setTimeout(() => setCursorTarget("rule2"), 4300));
    timers.push(window.setTimeout(() => setClickingRule(true), 4850));
    timers.push(
      window.setTimeout(() => {
        setClickingRule(false);
        setActiveRules(["citations", "no-fluff"]);
        setCursorTarget("none");
      }, 5070),
    );

    // Clip 3: Reveal automated backend authority engines locking in one by one
    timers.push(window.setTimeout(() => setStep(3), 5350));
    timers.push(window.setTimeout(() => setReadyEngines(1), 5650));
    timers.push(window.setTimeout(() => setReadyEngines(2), 6000));
    timers.push(window.setTimeout(() => setReadyEngines(3), 6350));
    timers.push(window.setTimeout(() => setReadyEngines(4), 6700));

    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [reduced]);

  return (
    <div className="relative flex h-[416px] w-full flex-col justify-center overflow-hidden rounded-xl border border-slate-200/90 bg-white px-6 py-6 sm:px-8 dark:border-slate-800 dark:bg-[#0E1629]/80">
      {!reduced && (
        <AnimatedCursor
          visible={cursorTarget !== "none"}
          x={cursorTarget === "rule2" ? "44%" : "22%"}
          y="53%"
          clicking={clickingRule}
        />
      )}

      <div className="mx-auto w-full max-w-xl space-y-4">
        {/* CLIP 1: User First-Hand Proof Input */}
        <motion.div
          layout
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#09101F]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-900 dark:text-white">
              1. Add your first-hand proof
            </span>
            {step >= 2 && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Added
              </span>
            )}
          </div>
          <p className="mt-2 min-h-[42px] rounded-lg border border-slate-200/80 bg-white px-3 py-2.5 text-[13px] leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-[#0E1629] dark:text-slate-200">
            {PROOF_NOTE.slice(0, typedLen)}
            {step === 1 && (
              <span className="ml-0.5 inline-block h-3.5 w-[2px] animate-pulse bg-[#4361EE] align-middle" />
            )}
          </p>
        </motion.div>

        {/* CLIP 2: Editorial Rules (appears only after Clip 1 completes) */}
        <AnimatePresence>
          {step >= 2 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32 }}
              className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#09101F]"
            >
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                2. Set editorial instructions
              </span>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {RULE_CHIPS.map((chip) => {
                  const active = activeRules.includes(chip.id);
                  return (
                    <span
                      key={chip.id}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-200 ${
                        active
                          ? "border-[#4361EE]/50 bg-[#4361EE]/10 text-[#4361EE] dark:border-[#5271FF]/60 dark:bg-[#5271FF]/20 dark:text-[#a8b8ff]"
                          : "border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-[#0E1629] dark:text-slate-400"
                      }`}
                    >
                      {active && <Check className="h-3 w-3" aria-hidden="true" />}
                      {chip.label}
                    </span>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* CLIP 3: Studio Automated Authority Layer (appears only after Clip 2) */}
        <AnimatePresence>
          {step >= 3 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32 }}
              className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#09101F]"
            >
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                3. Automated Studio authority checks
              </span>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {AUTO_ENGINES.map((eng, idx) => {
                  const Icon = eng.icon;
                  const ready = idx < readyEngines;
                  return (
                    <div
                      key={eng.label}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-medium transition-colors duration-200 ${
                        ready
                          ? "border-emerald-500/30 bg-emerald-500/[0.06] text-slate-900 dark:border-emerald-500/35 dark:bg-emerald-500/10 dark:text-white"
                          : "border-slate-200 bg-white text-slate-500 dark:border-slate-800 dark:bg-[#0E1629] dark:text-slate-400"
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <Icon
                          className={`h-3.5 w-3.5 shrink-0 ${
                            ready
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-slate-400"
                          }`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{eng.label}</span>
                      </span>
                      {ready && (
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0 text-emerald-500"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* BEAT 04: AUTHORITY DRAFT — BRISK AUTO-SCROLL + REAL MANUAL SCROLLING       */
/* -------------------------------------------------------------------------- */
function DraftScrollStage({
  mode,
  reduced,
  onUserInteract,
}: {
  mode: DraftMode;
  reduced: boolean;
  onUserInteract: () => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const manualRef = useRef(false);
  const [isManual, setIsManual] = useState(false);

  const takeManualControl = useCallback(() => {
    if (!manualRef.current) {
      manualRef.current = true;
      setIsManual(true);
      onUserInteract();
    }
  }, [onUserInteract]);

  const resumeAutoScroll = useCallback(() => {
    manualRef.current = false;
    setIsManual(false);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    // Reset scroll position when switching between authority/generic
    el.scrollTop = 0;
    manualRef.current = false;
    setIsManual(false);

    if (reduced) return;

    let rafId = 0;
    let lastTime = performance.now();
    const startDelay = 550;
    const startedAt = performance.now();
    // Brisk, readable editorial glide (~76 px/sec)
    const speedPxPerSec = mode === "authority" ? 78 : 64;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;

      if (!manualRef.current && now - startedAt > startDelay) {
        const maxScroll = el.scrollHeight - el.clientHeight;
        if (maxScroll > 0 && el.scrollTop < maxScroll - 1) {
          el.scrollTop = Math.min(el.scrollTop + speedPxPerSec * dt, maxScroll);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [mode, reduced]);

  return (
    <div className="relative flex h-[416px] w-full flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#0E1629]/80">
      {/* Document Chrome Header */}
      <div className="flex items-center justify-between border-b border-slate-200/80 bg-slate-50/95 px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-[#09101F]">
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
              ? "Authority Draft · Ready to Publish"
              : "Generic AI Output"}
          </span>
        </div>

        {isManual ? (
          <button
            type="button"
            onClick={resumeAutoScroll}
            className="inline-flex items-center gap-1 rounded-md bg-slate-200/80 px-2 py-0.5 text-[11px] font-medium text-slate-700 transition hover:bg-slate-300/80 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <Play className="h-2.5 w-2.5" aria-hidden="true" />
            <span>Resume auto-scroll</span>
          </button>
        ) : (
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Auto-scrolling · Scroll freely anytime
          </span>
        )}
      </div>

      {/* Real Native Scrollable Viewport (no scroll-smooth so rAF + wheel are both 60fps) */}
      <div
        ref={scrollRef}
        onWheel={takeManualControl}
        onTouchStart={takeManualControl}
        onPointerDown={takeManualControl}
        className="flex-1 overflow-y-auto px-6 py-5"
      >
        <div className="mx-auto max-w-2xl">
          {mode === "authority" ? (
            <article className="space-y-5 pb-10 text-[14px] leading-relaxed text-slate-700 dark:text-slate-300">
              <header className="space-y-1.5 border-b border-slate-100 pb-4 dark:border-slate-800">
                <h3 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-[22px] sm:leading-snug dark:text-white">
                  Technical SEO Audit Checklist for SaaS: 7 Crawl Fixes That Move
                  Pipeline
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  By AcmeCloud Engineering · 6 min read · SERP Title 568/600px ·
                  Article + FAQ Schema
                </p>
              </header>

              <p>
                Most B2B SaaS sites stall in organic search not from missing blog
                posts, but from faceted app routes burning crawl budget before
                Googlebot reaches commercial pages. Per{" "}
                <span className="inline-flex items-center rounded bg-emerald-500/12 px-1.5 py-0.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                  [1] Google Search Central · Crawl Budget
                </span>
                , consolidating parameterized URLs should precede any new content
                sprint.
              </p>

              <div className="space-y-2.5">
                <h4 className="text-[16px] font-bold text-slate-900 dark:text-white">
                  1. Eliminate Faceted Parameter Crawl Traps
                </h4>
                <p>
                  Filter combinations and session query strings create thousands
                  of near-duplicate URLs. Block non-canonical parameters in{" "}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">
                    robots.txt
                  </code>{" "}
                  and verify canonical tags resolve to clean root paths.
                </p>

                <div className="rounded-lg border-l-2 border-[#4361EE] bg-slate-50/90 px-4 py-3 text-[13px] dark:border-[#5271FF] dark:bg-[#09101F]">
                  <p className="font-semibold text-slate-900 dark:text-white">
                    First-Hand Authority Proof (From Your Setup)
                  </p>
                  <p className="mt-1 text-slate-600 dark:text-slate-300">
                    Across 18 SaaS audits, blocking faceted URLs cut wasted
                    Googlebot hits by{" "}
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
                  Before removing low-traffic pages, inspect raw status codes
                  using our{" "}
                  <span className="inline-flex items-center gap-1 border-b border-dashed border-[#4361EE] font-medium text-[#4361EE] dark:border-[#8fa3ff] dark:text-[#8fa3ff]">
                    <Link2 className="h-3 w-3" aria-hidden="true" />
                    server log file analysis guide
                  </span>{" "}
                  to confirm which templates Googlebot actually crawls daily.
                </p>
              </div>

              <div className="space-y-2.5">
                <h4 className="text-[16px] font-bold text-slate-900 dark:text-white">
                  3. Lock Down Edge Cache &amp; Core Web Vitals
                </h4>
                <div className="overflow-hidden rounded-lg border border-slate-200 text-xs dark:border-slate-800">
                  <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50 px-3 py-2 font-semibold text-slate-600 dark:border-slate-800 dark:bg-[#09101F] dark:text-slate-300">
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
                    How often should a SaaS team run a technical SEO audit?
                  </strong>{" "}
                  Run a full log and indexation audit quarterly, plus automated
                  checks after every major routing or CMS release.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/[0.06] px-3.5 py-2.5 text-xs dark:bg-emerald-500/10">
                <span className="font-semibold text-emerald-800 dark:text-emerald-300">
                  Passed 36/36 on-page, citation &amp; schema checks
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300">
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                  1-click repurpose to 10 channels
                </span>
              </div>
            </article>
          ) : (
            <article className="space-y-5 pb-10 text-[14px] leading-relaxed text-slate-600 dark:text-slate-400">
              <header className="space-y-1.5 border-b border-slate-100 pb-4 dark:border-slate-800">
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200">
                  Unlocking the Power of Technical SEO in Today&apos;s Digital
                  Landscape
                </h3>
                <p className="text-xs text-rose-600 dark:text-rose-400">
                  Generic title · No author entity · Missing schema markup
                </p>
              </header>

              <p>
                In today&apos;s fast-paced digital world, technical SEO is very
                important for SaaS businesses looking to grow online. By
                optimizing your website and following best practices, you can
                delve into better rankings and achieve success.
              </p>

              <div className="rounded-lg border border-rose-200 bg-rose-50/80 px-3.5 py-2.5 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                No first-hand data, no verified sources, and cliché AI phrasing
                — easily skipped by Google &amp; AI Overviews.
              </div>

              <div className="space-y-2">
                <h4 className="text-[16px] font-semibold text-slate-800 dark:text-slate-200">
                  Why Speed Matters
                </h4>
                <p>
                  Website speed is a crucial factor. Make sure your images are
                  compressed and your server responds quickly so users have a
                  great experience on every device.
                </p>
              </div>

              <div className="rounded-lg border border-rose-200 bg-rose-50/80 px-3.5 py-2.5 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                Zero internal links to your sitemap · Generic advice repeated
                across thousands of competing sites.
              </div>
            </article>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* MAIN COMPONENT                                                             */
/* -------------------------------------------------------------------------- */
export default function HomeContentStudioOverview() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.25 });
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [beat, setBeat] = useState<BeatIndex>(0);
  const [mode, setMode] = useState<DraftMode>("authority");
  const [isPaused, setIsPaused] = useState(false);

  const currentBeat = BEATS[beat];
  const displayScore = mode === "generic" ? GENERIC_SCORE : currentBeat.score;
  const displayMeters = mode === "generic" ? GENERIC_METERS : currentBeat.meters;

  // Auto-advance between beats when visible & not paused
  useEffect(() => {
    if (!inView || isPaused || prefersReducedMotion || mode === "generic") {
      return;
    }

    const timer = window.setTimeout(() => {
      setBeat((prev) => ((prev + 1) % BEATS.length) as BeatIndex);
    }, currentBeat.durationMs);

    return () => window.clearTimeout(timer);
  }, [beat, currentBeat.durationMs, inView, isPaused, mode, prefersReducedMotion]);

  const handleSelectBeat = (idx: BeatIndex) => {
    setMode("authority");
    setBeat(idx);
  };

  const handleModeChange = (nextMode: DraftMode) => {
    setMode(nextMode);
    if (nextMode === "generic") {
      setBeat(3);
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="home-studio-heading"
      className="relative"
    >
      {/* Clean Section Header */}
      <div className="mx-auto mb-10 max-w-3xl text-center">
        <p className="text-xs font-bold tracking-[0.14em] text-[#4361EE] uppercase dark:text-[#8fa3ff]">
          AI Content Writing Studio
        </p>
        <h2
          id="home-studio-heading"
          className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
        >
          From your live website to an authority article—step by step
        </h2>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
          Connect your domain once, pick a keyword, inject your real insight, and
          publish drafts backed by verified sources and live internal links.
        </p>
      </div>

      {/* Studio Window */}
      <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xl shadow-slate-900/[0.04] dark:border-slate-800 dark:bg-[#0B1222]">
        {/* Top Navigation Bar: 4 Clean Step Tabs + Play/Pause */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-slate-50/90 px-4 py-3 sm:px-6 dark:border-slate-800 dark:bg-[#080E1B]">
          <div
            role="tablist"
            aria-label="Studio workflow steps"
            className="flex flex-wrap items-center gap-1.5"
          >
            {BEATS.map((item, idx) => {
              const active = mode === "authority" && beat === idx;
              return (
                <button
                  key={item.step}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectBeat(idx as BeatIndex)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-[#4361EE] text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/80 dark:hover:text-white"
                  }`}
                >
                  <span
                    className={`font-mono text-[11px] ${
                      active ? "text-blue-100" : "text-slate-400"
                    }`}
                  >
                    {item.step}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            aria-label={isPaused ? "Resume demo playback" : "Pause demo playback"}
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
        </div>

        {/* Main 2-Column Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Interactive Stage */}
          <div className="p-4 sm:p-6 lg:col-span-8 lg:border-r lg:border-slate-200/80 dark:lg:border-slate-800">
            <AnimatePresence mode="wait">
              {mode === "authority" && beat === 0 && (
                <motion.div
                  key="stage-0"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ConnectSiteStage reduced={prefersReducedMotion} />
                </motion.div>
              )}

              {mode === "authority" && beat === 1 && (
                <motion.div
                  key="stage-1"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <PickKeywordStage reduced={prefersReducedMotion} />
                </motion.div>
              )}

              {mode === "authority" && beat === 2 && (
                <motion.div
                  key="stage-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <AuthoritySetupStage reduced={prefersReducedMotion} />
                </motion.div>
              )}

              {(beat === 3 || mode === "generic") && (
                <motion.div
                  key={`stage-3-${mode}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <DraftScrollStage
                    mode={mode}
                    reduced={prefersReducedMotion}
                    onUserInteract={() => setIsPaused(true)}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Live Authority Score & Comparison Panel */}
          <div className="flex flex-col justify-between bg-slate-50/60 p-5 sm:p-6 lg:col-span-4 dark:bg-[#09101F]/70">
            <div className="space-y-6">
              {/* Clean Mode Switcher */}
              <div className="grid grid-cols-2 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-[#0E1629]">
                <button
                  type="button"
                  onClick={() => handleModeChange("authority")}
                  className={`rounded-lg py-2 text-xs font-semibold transition ${
                    mode === "authority"
                      ? "bg-[#4361EE] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  Authority Studio
                </button>
                <button
                  type="button"
                  onClick={() => handleModeChange("generic")}
                  className={`rounded-lg py-2 text-xs font-semibold transition ${
                    mode === "generic"
                      ? "bg-rose-600 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  Generic AI
                </button>
              </div>

              {/* Live Score Display */}
              <div className="flex items-end justify-between border-b border-slate-200/80 pb-4 dark:border-slate-800">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Content Authority Score
                  </p>
                  <p className="mt-1 text-4xl font-black tracking-tight text-slate-900 dark:text-white">
                    {displayScore}
                    <span className="text-base font-semibold text-slate-400">
                      /100
                    </span>
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    mode === "generic"
                      ? "bg-rose-500/12 text-rose-700 dark:text-rose-300"
                      : displayScore >= 90
                        ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                        : "bg-[#4361EE]/12 text-[#4361EE] dark:text-[#9aabff]"
                  }`}
                >
                  {mode === "generic"
                    ? "Thin / Generic"
                    : displayScore >= 90
                      ? "Publish Ready"
                      : `Step ${currentBeat.step} of 04`}
                </span>
              </div>

              {/* 4 Clean Pillar Meters */}
              <div className="space-y-3.5">
                {METER_LABELS.map((meter, idx) => {
                  const val = displayMeters[idx];
                  const pct = Math.round((val / meter.max) * 100);
                  return (
                    <div key={meter.key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {meter.label}
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {val}/{meter.max}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/90 dark:bg-slate-800">
                        <motion.div
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.45, ease: "easeOut" }}
                          className={`h-full rounded-full ${
                            mode === "generic"
                              ? "bg-rose-500"
                              : pct >= 85
                                ? "bg-emerald-500"
                                : "bg-[#4361EE]"
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Clean Bottom Actions */}
            <div className="mt-6 space-y-2.5 pt-4">
              <Link
                href="/ai-content-writer"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5271FF] to-[#3B6EF5] px-4 py-3 text-sm font-bold text-white shadow-md shadow-[#5271FF]/20 transition hover:opacity-95"
              >
                <span>Open AI Content Studio</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/studio/social"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-[#4361EE]/50 hover:text-[#4361EE] dark:border-slate-800 dark:bg-[#0E1629] dark:text-slate-300 dark:hover:border-[#5271FF]/50 dark:hover:text-[#9aabff]"
              >
                <span>Explore 10-Channel Social Studio</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
