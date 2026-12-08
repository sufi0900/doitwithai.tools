"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  CheckCircle2,
  Loader2,
  MousePointer2,
  RotateCcw,
  Send,
  Sparkles,
  Table2,
  Wand2,
} from "lucide-react";

type ArticleAiTarget = "intro" | "table" | "rewrite";
type DemoPhase = "typing" | "thinking" | "proposed" | "cursor-click" | "flying" | "applied";

interface ArticleAiScenario {
  id: ArticleAiTarget;
  stepNumber: string;
  pillLabel: string;
  prompt: string;
  thinkingLabel: string;
  proposedBadge: string;
  summary: string;
  applyButtonLabel: string;
  flyingLabel: string;
  appliedBadge: string;
}

const SCENARIOS: ArticleAiScenario[] = [
  {
    id: "intro",
    stepNumber: "01",
    pillLabel: "Improve Intro",
    prompt: "Improve the intro for Google AI Overviews",
    thinkingLabel: "Sharpening intro hook & 40-word answer lead",
    proposedBadge: "Intro Revision Ready",
    summary:
      "Replaced the generic opening with a direct, citation-ready lead grounded in topical clusters and live search intent.",
    applyButtonLabel: "Apply to Intro",
    flyingLabel: "Pasting improved intro...",
    appliedBadge: "Intro Updated",
  },
  {
    id: "table",
    stepNumber: "02",
    pillLabel: "Insert Table",
    prompt: "Add a comparison table right after the intro",
    thinkingLabel: "Structuring 3-row SEO vs. AI Search comparison table",
    proposedBadge: "Table Block Ready",
    summary:
      "Generated a clean 3-row HTML comparison table contrasting Traditional SEO and AI Overview signals—ready to insert below your intro.",
    applyButtonLabel: "Insert After Intro",
    flyingLabel: "Inserting comparison table...",
    appliedBadge: "Table Inserted",
  },
  {
    id: "rewrite",
    stepNumber: "03",
    pillLabel: "Rewrite Section",
    prompt: "Rewrite the Internal Linking section with concrete steps",
    thinkingLabel: "Rewriting section with sitemap anchor rules & metrics",
    proposedBadge: "Section Rewrite Ready",
    summary:
      "Replaced the vague internal-linking paragraph with a sharp, 3-step blueprint tied to real sitemap URLs and anchor diversity.",
    applyButtonLabel: "Replace Section",
    flyingLabel: "Replacing Internal Linking section...",
    appliedBadge: "Section Rewritten",
  },
];

const INTRO_BEFORE =
  "Many websites publish blog posts on different keywords without a clear plan. Because of this, search engines often have a hard time understanding what the site is actually about.";

const INTRO_AFTER =
  "A topical map organizes every pillar guide, supporting cluster, and internal link around one core entity—giving Google Search and AI Overviews verifiable proof of subject authority from the very first paragraph.";

const LINKING_BEFORE =
  "Internal linking is important for SEO. You should add links between your articles whenever it makes sense so users and search engines can find your other pages easily.";

const LINKING_AFTER =
  "Connect every supporting guide back to its parent pillar using descriptive, non-repetitive anchor text pulled directly from your live sitemap. Aim for 4–6 contextual links per 2,000 words so authority flows cleanly to commercial pages.";

const COMPARISON_ROWS = [
  {
    signal: "Opening Structure",
    seo: "Keyword-matched H1 + intro",
    aio: "40-word direct answer under every H2",
  },
  {
    signal: "Internal Links",
    seo: "Manual links added after drafting",
    aio: "Verified sitemap cluster anchors auto-mapped",
  },
  {
    signal: "Proof & Format",
    seo: "Long text paragraphs",
    aio: "HTML tables, lists & FAQPage JSON-LD",
  },
];

export function ScoreReadabilityArticleAiSection() {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [phase, setPhase] = useState<DemoPhase>("typing");
  const [typedLen, setTypedLen] = useState(0);
  const [dotCount, setDotCount] = useState(1);

  // Track which edits are currently applied to the live article so edits accumulate naturally
  const [introApplied, setIntroApplied] = useState(false);
  const [tableInserted, setTableInserted] = useState(false);
  const [rewriteApplied, setRewriteApplied] = useState(false);
  const [shimmerTarget, setShimmerTarget] = useState<ArticleAiTarget | null>(null);

  const articleRef = useRef<HTMLDivElement>(null);
  const shimmerTimerRef = useRef<number | null>(null);

  const scenario = SCENARIOS[scenarioIdx];
  const dots = ".".repeat(dotCount);

  // Explicit animated ellipsis for thinking state
  useEffect(() => {
    const timer = window.setInterval(() => {
      setDotCount((prev) => (prev % 3) + 1);
    }, 340);
    return () => window.clearInterval(timer);
  }, []);

  // Auto-scroll left article sheet smoothly to keep the active target section visible
  useEffect(() => {
    const el = articleRef.current;
    if (!el) return;
    if (scenario.id === "intro") {
      el.scrollTo({ top: 0, behavior: "smooth" });
    } else if (scenario.id === "table" && (phase === "flying" || phase === "applied")) {
      el.scrollTo({ top: 110, behavior: "smooth" });
    } else if (scenario.id === "rewrite" && (phase === "flying" || phase === "applied")) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [scenario.id, phase]);

  // Full choreographed multi-step loop:
  // typing -> thinking (spinner) -> proposed -> cursor-click -> flying -> applied -> next scenario -> reset
  useEffect(() => {
    if (phase === "typing") {
      if (typedLen < scenario.prompt.length) {
        const t = window.setTimeout(() => {
          setTypedLen((prev) => Math.min(scenario.prompt.length, prev + 2));
        }, 38);
        return () => window.clearTimeout(t);
      }
      const sendT = window.setTimeout(() => setPhase("thinking"), 420);
      return () => window.clearTimeout(sendT);
    }

    if (phase === "thinking") {
      const thinkT = window.setTimeout(() => setPhase("proposed"), 1450);
      return () => window.clearTimeout(thinkT);
    }

    if (phase === "proposed") {
      const cursorT = window.setTimeout(() => setPhase("cursor-click"), 950);
      return () => window.clearTimeout(cursorT);
    }

    if (phase === "cursor-click") {
      const flyT = window.setTimeout(() => setPhase("flying"), 680);
      return () => window.clearTimeout(flyT);
    }

    if (phase === "flying") {
      const landT = window.setTimeout(() => {
        if (scenario.id === "intro") setIntroApplied(true);
        if (scenario.id === "table") setTableInserted(true);
        if (scenario.id === "rewrite") setRewriteApplied(true);
        setShimmerTarget(scenario.id);
        setPhase("applied");
        if (shimmerTimerRef.current) window.clearTimeout(shimmerTimerRef.current);
        shimmerTimerRef.current = window.setTimeout(() => setShimmerTarget(null), 1300);
      }, 760);
      return () => window.clearTimeout(landT);
    }

    // phase === "applied"
    const holdMs = scenarioIdx === SCENARIOS.length - 1 ? 3400 : 2400;
    const nextT = window.setTimeout(() => {
      if (scenarioIdx < SCENARIOS.length - 1) {
        setScenarioIdx((prev) => prev + 1);
        setTypedLen(0);
        setPhase("typing");
      } else {
        // Complete loop: reset cleanly and start again from Step 1
        setIntroApplied(false);
        setTableInserted(false);
        setRewriteApplied(false);
        setScenarioIdx(0);
        setTypedLen(0);
        setPhase("typing");
      }
    }, holdMs);
    return () => window.clearTimeout(nextT);
  }, [phase, typedLen, scenarioIdx, scenario.id, scenario.prompt.length]);

  useEffect(() => {
    return () => {
      if (shimmerTimerRef.current) window.clearTimeout(shimmerTimerRef.current);
    };
  }, []);

  function jumpToScenario(index: number) {
    setScenarioIdx(index);
    setTypedLen(0);
    setPhase("typing");
    setShimmerTarget(null);
    // Keep prior steps applied when jumping forward, reset current & later steps
    setIntroApplied(index > 0);
    setTableInserted(index > 1);
    setRewriteApplied(false);
  }

  function triggerManualApply() {
    if (phase === "applied" || phase === "flying") return;
    setPhase("flying");
  }

  function replayAll() {
    setIntroApplied(false);
    setTableInserted(false);
    setRewriteApplied(false);
    setShimmerTarget(null);
    setScenarioIdx(0);
    setTypedLen(0);
    setPhase("typing");
  }

  // Distinct flight path per target slot (top intro, middle table, bottom section)
  const flyAnimationName =
    scenario.id === "intro"
      ? "diwaArticleFlyIntro"
      : scenario.id === "table"
        ? "diwaArticleFlyTable"
        : "diwaArticleFlyRewrite";

  const appliedCount =
    (introApplied ? 1 : 0) + (tableInserted ? 1 : 0) + (rewriteApplied ? 1 : 0);

  return (
    <section
      aria-labelledby="article-ai-standalone-heading"
      className="rounded-[24px] border border-slate-200/95 bg-white p-5 shadow-[0_18px_48px_-18px_rgba(15,23,42,0.14),0_2px_10px_-2px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/[0.03] dark:border-slate-800 dark:bg-[#111827] dark:shadow-[0_24px_70px_-22px_rgba(0,0,0,0.55)] dark:ring-white/[0.03] sm:p-8"
    >
      <style>{`
        @keyframes diwaArticleAiSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes diwaArticleCursorClick {
          0% { transform: translate(30px, 24px) scale(1); opacity: 0; }
          45% { transform: translate(0px, 0px) scale(1); opacity: 1; }
          72% { transform: translate(0px, 0px) scale(0.84); opacity: 1; }
          100% { transform: translate(0px, 0px) scale(1); opacity: 1; }
        }
        @keyframes diwaArticleFlyIntro {
          0% { transform: translate(230px, 110px) scale(0.92); opacity: 0.95; }
          60% { transform: translate(-20px, -28px) scale(1.04); opacity: 1; }
          100% { transform: translate(-150px, -42px) scale(0.86); opacity: 0; }
        }
        @keyframes diwaArticleFlyTable {
          0% { transform: translate(230px, 40px) scale(0.92); opacity: 0.95; }
          60% { transform: translate(-20px, 26px) scale(1.04); opacity: 1; }
          100% { transform: translate(-150px, 42px) scale(0.86); opacity: 0; }
        }
        @keyframes diwaArticleFlyRewrite {
          0% { transform: translate(230px, -10px) scale(0.92); opacity: 0.95; }
          60% { transform: translate(-20px, 120px) scale(1.04); opacity: 1; }
          100% { transform: translate(-150px, 165px) scale(0.86); opacity: 0; }
        }
        @keyframes diwaArticleShimmer {
          0% { transform: translateX(-115%); }
          100% { transform: translateX(135%); }
        }
        @keyframes diwaTableExpand {
          0% { opacity: 0; transform: translateY(-6px) scale(0.98); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>

      {/* Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#4A6CF7] dark:text-[#93B4FF]">
            <Wand2 className="h-3.5 w-3.5" />
            Article AI · Surgical In-Place Editor
          </span>
          <h2
            id="article-ai-standalone-heading"
            className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
          >
            Prompt any edit—watch it land cleanly in the exact section
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Never regenerate a whole 2,500-word article just to fix one paragraph. Ask Article AI to
            sharpen your intro, insert a comparison table, or rewrite a specific section—then click
            Apply to place it straight into your live draft.
          </p>
        </div>

        <button
          type="button"
          onClick={replayAll}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:border-[#5271FF]/50 hover:text-[#4A6CF7] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:text-[#93B4FF]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Replay All 3 Edits
        </button>
      </div>

      {/* 3 Interactive Scenario Pills */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {SCENARIOS.map((sc, idx) => {
          const isCurrent = idx === scenarioIdx;
          const isDone =
            (sc.id === "intro" && introApplied) ||
            (sc.id === "table" && tableInserted) ||
            (sc.id === "rewrite" && rewriteApplied);
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => jumpToScenario(idx)}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                isCurrent
                  ? "border-[#5271FF] bg-[#5271FF] text-white shadow-md shadow-[#5271FF]/25"
                  : isDone
                    ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-[#5271FF]/45 hover:text-[#4A6CF7] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {isDone && !isCurrent ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <span className="font-mono text-[10.5px] opacity-80">{sc.stepNumber}</span>
              )}
              <span>{sc.pillLabel}</span>
            </button>
          );
        })}

        <span className="ml-auto hidden rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-bold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 sm:inline-flex">
          {appliedCount} / 3 Live Edits Applied
        </span>
      </div>

      {/* Split Live Demo Frame: Left Plain-Paper Article + Right Article AI Copilot */}
      <div className="relative mt-5 grid grid-cols-1 overflow-hidden rounded-2xl border border-slate-200/95 bg-slate-50/50 shadow-inner dark:border-slate-800 dark:bg-[#0B1222] lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)]">
        {/* Flying Revision Card Emerging from Right Panel -> Target Section on Left */}
        {phase === "flying" && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-36 z-40 hidden w-64 rounded-xl border border-[#5271FF] bg-[#5271FF] px-3.5 py-2.5 text-xs font-bold text-white shadow-2xl shadow-[#5271FF]/45 lg:block"
            style={{
              animation: `${flyAnimationName} 0.76s cubic-bezier(0.22, 1, 0.36, 1) forwards`,
            }}
          >
            <span className="inline-flex items-center gap-2">
              {scenario.id === "table" ? <Table2 className="h-4 w-4" /> : <Wand2 className="h-4 w-4" />}
              <span>{scenario.flyingLabel}</span>
            </span>
          </div>
        )}

        {/* LEFT: Live Plain-Paper Article Canvas */}
        <div className="flex flex-col border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0D1425] lg:border-b-0 lg:border-r">
          {/* Document Bar */}
          <div className="flex items-center justify-between border-b border-slate-200/90 bg-slate-50/90 px-5 py-3 dark:border-slate-800 dark:bg-[#0B101D]">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Live Article Draft · 2,410 words
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/25 bg-[#5271FF]/10 px-2.5 py-0.5 text-[10.5px] font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
              <Sparkles className="h-3 w-3" />
              Target:{" "}
              {scenario.id === "intro"
                ? "Intro"
                : scenario.id === "table"
                  ? "After Intro"
                  : "Internal Linking H2"}
            </span>
          </div>

          {/* Scrollable Plain-Paper Article Body */}
          <div
            ref={articleRef}
            className="max-h-[470px] space-y-4 overflow-y-auto scroll-smooth px-5 py-5 sm:px-7 sm:py-6"
          >
            <h3 className="text-lg font-extrabold leading-snug tracking-tight text-slate-900 dark:text-white sm:text-xl">
              How to Build a Complete Topical Map for SEO &amp; AI Search
            </h3>

            {/* SLOT 1: INTRO PARAGRAPH */}
            <div
              className={`relative overflow-hidden rounded-xl px-3.5 py-3 transition-all duration-500 ${
                introApplied
                  ? "border border-emerald-500/40 bg-emerald-500/[0.06] dark:bg-emerald-500/[0.1]"
                  : scenario.id === "intro"
                    ? "border border-[#5271FF]/45 bg-[#5271FF]/[0.05] dark:bg-[#5271FF]/[0.1]"
                    : "border border-transparent bg-transparent"
              }`}
            >
              {shimmerTarget === "intro" && (
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-[#5271FF]/35 to-transparent"
                  style={{ animation: "diwaArticleShimmer 1.15s ease-in-out" }}
                  aria-hidden="true"
                />
              )}
              <div className="mb-1 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Introduction
                </span>
                {introApplied && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                    <Check className="h-2.5 w-2.5" /> Improved by Article AI
                  </span>
                )}
              </div>
              <p className="relative text-xs leading-relaxed text-slate-700 dark:text-slate-200 sm:text-[13.5px]">
                {introApplied ? INTRO_AFTER : INTRO_BEFORE}
              </p>
            </div>

            {/* SLOT 2: DYNAMICALLY INSERTED COMPARISON TABLE */}
            {tableInserted ? (
              <div
                className="relative overflow-hidden rounded-xl border border-[#5271FF]/45 bg-white shadow-sm dark:border-[#5271FF]/50 dark:bg-[#111B33]"
                style={{ animation: "diwaTableExpand 0.45s cubic-bezier(0.22, 1, 0.36, 1)" }}
              >
                {shimmerTarget === "table" && (
                  <div
                    className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-transparent via-[#5271FF]/35 to-transparent"
                    style={{ animation: "diwaArticleShimmer 1.15s ease-in-out" }}
                    aria-hidden="true"
                  />
                )}
                <div className="flex items-center justify-between border-b border-slate-200 bg-[#5271FF]/[0.06] px-3.5 py-2 dark:border-slate-700 dark:bg-[#5271FF]/15">
                  <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#4A6CF7] dark:text-[#93B4FF]">
                    <Table2 className="h-3.5 w-3.5" />
                    SEO vs. AI Search Comparison
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                    <Check className="h-2.5 w-2.5" /> Inserted by Article AI
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[11.5px]">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
                        <th className="px-3 py-2 font-bold">Signal</th>
                        <th className="px-3 py-2 font-bold">Traditional SEO</th>
                        <th className="px-3 py-2 font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                          AI Overviews
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800 dark:text-slate-200">
                      {COMPARISON_ROWS.map((row) => (
                        <tr key={row.signal}>
                          <td className="px-3 py-2 font-semibold text-slate-900 dark:text-white">
                            {row.signal}
                          </td>
                          <td className="px-3 py-2">{row.seo}</td>
                          <td className="px-3 py-2 font-medium text-slate-900 dark:text-blue-100">
                            {row.aio}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              scenario.id === "table" && (
                <div className="rounded-xl border border-dashed border-[#5271FF]/55 bg-[#5271FF]/[0.04] px-3.5 py-2.5 text-center text-[11px] font-semibold text-[#4A6CF7] dark:bg-[#5271FF]/10 dark:text-[#93B4FF]">
                  Insertion point selected — table will land here after the intro
                </div>
              )
            )}

            {/* UNTOUCHED MIDDLE SECTION */}
            <div className="space-y-1.5 px-1">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                1. Map Parent Pillars &amp; Supporting Entities
              </h4>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-[13px]">
                Group every commercial and informational query by search intent before drafting so
                cluster pages reinforce each other instead of cannibalizing rankings.
              </p>
            </div>

            {/* SLOT 3: LOWER SECTION REWRITE */}
            <div
              className={`relative overflow-hidden rounded-xl px-3.5 py-3 transition-all duration-500 ${
                rewriteApplied
                  ? "border border-emerald-500/40 bg-emerald-500/[0.06] dark:bg-emerald-500/[0.1]"
                  : scenario.id === "rewrite"
                    ? "border border-[#5271FF]/45 bg-[#5271FF]/[0.05] dark:bg-[#5271FF]/[0.1]"
                    : "border border-transparent bg-transparent"
              }`}
            >
              {shimmerTarget === "rewrite" && (
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-[#5271FF]/35 to-transparent"
                  style={{ animation: "diwaArticleShimmer 1.15s ease-in-out" }}
                  aria-hidden="true"
                />
              )}
              <div className="mb-1 flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                  2. Internal Linking Architecture
                </h4>
                {rewriteApplied && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                    <Check className="h-2.5 w-2.5" /> Rewritten
                  </span>
                )}
              </div>
              <p className="relative text-xs leading-relaxed text-slate-700 dark:text-slate-200 sm:text-[13.5px]">
                {rewriteApplied ? LINKING_AFTER : LINKING_BEFORE}
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT: Article AI Copilot Panel */}
        <div className="flex flex-col justify-between bg-slate-50/90 p-5 dark:bg-[#0B1222]">
          <div>
            {/* Copilot Header */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/30">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                    Article AI Copilot
                  </p>
                  <p className="text-[10.5px] text-slate-500 dark:text-slate-400">
                    Reads your full draft &amp; Brand DNA
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-[#5271FF]/12 px-2.5 py-0.5 text-[10px] font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                Step {scenarioIdx + 1} / 3
              </span>
            </div>

            {/* Live Prompt & AI Response Stream */}
            <div className="mt-4 space-y-3">
              {/* User Prompt Bubble */}
              {phase === "typing" ? (
                <div className="ml-auto max-w-[90%] rounded-2xl rounded-br-sm border border-[#5271FF]/40 bg-[#5271FF]/10 px-3.5 py-2.5 text-xs font-semibold text-[#4A6CF7] dark:text-[#93B4FF]">
                  {scenario.prompt.slice(0, typedLen)}
                  <span className="ml-0.5 inline-block h-3.5 w-1 bg-[#5271FF] align-middle" />
                </div>
              ) : (
                <div className="ml-auto max-w-[90%] rounded-2xl rounded-br-sm bg-[#5271FF] px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm">
                  {scenario.prompt}
                </div>
              )}

              {/* Thinking Spinner */}
              {phase === "thinking" && (
                <div className="rounded-2xl border border-[#5271FF]/35 bg-white p-3.5 shadow-sm dark:border-[#5271FF]/40 dark:bg-[#111B33]">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#4A6CF7] dark:text-[#93B4FF]">
                    <Loader2
                      className="h-4 w-4 shrink-0 text-[#5271FF]"
                      style={{ animation: "diwaArticleAiSpin 0.85s linear infinite" }}
                    />
                    <span>
                      {scenario.thinkingLabel}
                      {dots}
                    </span>
                  </span>
                </div>
              )}

              {/* Proposed Card + Animated Cursor + Apply Button */}
              {(phase === "proposed" ||
                phase === "cursor-click" ||
                phase === "flying" ||
                phase === "applied") && (
                <div className="rounded-2xl border border-slate-200/95 bg-white p-4 shadow-md shadow-slate-900/[0.06] dark:border-slate-700 dark:bg-[#111B33]">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      {scenario.proposedBadge}
                    </span>
                    <span className="rounded-md bg-[#5271FF]/10 px-2 py-0.5 text-[10px] font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                      In-Place Edit
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                    {scenario.summary}
                  </p>

                  {scenario.id === "table" && (
                    <div className="mt-2.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 font-mono text-[10.5px] text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                      3 columns × 3 rows · Semantic HTML table
                    </div>
                  )}

                  <div className="relative mt-3.5">
                    <button
                      type="button"
                      onClick={triggerManualApply}
                      disabled={phase === "applied"}
                      className={`flex w-full items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white shadow-sm transition ${
                        phase === "applied"
                          ? "bg-emerald-600"
                          : phase === "cursor-click"
                            ? "scale-[0.97] bg-[#3B5BE8] ring-4 ring-[#5271FF]/35"
                            : "bg-[#5271FF] hover:bg-[#4361EE]"
                      }`}
                    >
                      {phase === "applied" ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> {scenario.appliedBadge}
                        </>
                      ) : (
                        <>
                          <Wand2 className="h-3.5 w-3.5" /> {scenario.applyButtonLabel}
                        </>
                      )}
                    </button>

                    {phase === "cursor-click" && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-3 right-8 z-30 drop-shadow-md"
                        style={{ animation: "diwaArticleCursorClick 0.65s ease-out forwards" }}
                      >
                        <MousePointer2 className="h-5 w-5 fill-white text-slate-900" />
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Simulated Prompt Input Bar */}
          <div className="mt-5 flex items-center justify-between gap-2 rounded-xl border border-slate-200/95 bg-white px-3.5 py-2.5 shadow-xs dark:border-slate-700 dark:bg-slate-900">
            <span className="truncate text-xs text-slate-400 dark:text-slate-500">
              Ask Article AI to edit, add a table, or rewrite...
            </span>
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#5271FF] text-white">
              <Send className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
