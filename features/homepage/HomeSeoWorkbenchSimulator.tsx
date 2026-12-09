"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useInView, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Code2,
  FileSearch,
  Gauge,
  Globe,
  Link2,
  Sparkles,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/* CARD 1: ON-PAGE SEO — LIVE SCORE RING + SERP PIXEL BAR + 1-CLICK FIX       */
/* -------------------------------------------------------------------------- */
function OnPageBentoCard({
  inView,
  reduced,
}: {
  inView: boolean;
  reduced: boolean;
}) {
  const [fixed, setFixed] = useState(reduced);

  useEffect(() => {
    if (reduced || !inView) return;

    // Smoothly loop between 91 (unfixed) and 94 (1-click fix applied)
    const interval = window.setInterval(() => {
      setFixed((prev) => !prev);
    }, 3600);

    return () => window.clearInterval(interval);
  }, [inView, reduced]);

  const score = fixed ? 94 : 91;
  // Circumference = 2 * pi * 34 ≈ 213.6
  const dashOffset = 213.6 * (1 - score / 100);

  return (
    <div className="group flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-6 shadow-lg shadow-slate-900/[0.04] transition duration-200 hover:border-[#5271FF]/45 dark:border-slate-800 dark:bg-[#0D1527]">
      <div>
        {/* Card Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4361EE]/10 text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#9aabff]">
              <FileSearch className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                On-Page SEO
              </h3>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                36-factor live page audit
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Synced
          </span>
        </div>

        {/* Live Score Ring + Summary */}
        <div className="mt-6 flex items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 dark:border-slate-800/80 dark:bg-[#09101F]">
          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
            <svg viewBox="0 0 80 80" className="h-20 w-20 -rotate-90">
              <circle
                cx="40"
                cy="40"
                r="34"
                fill="none"
                stroke="currentColor"
                strokeWidth="6.5"
                className="text-slate-200 dark:text-slate-800"
              />
              <motion.circle
                cx="40"
                cy="40"
                r="34"
                fill="none"
                stroke={fixed ? "#10B981" : "#4361EE"}
                strokeWidth="6.5"
                strokeLinecap="round"
                strokeDasharray="213.6"
                animate={{ strokeDashoffset: dashOffset }}
                transition={{ duration: 0.65, ease: "easeOut" }}
              />
            </svg>
            <span className="absolute text-xl font-black text-slate-900 dark:text-white">
              {score}
            </span>
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  SERP Title Width
                </span>
                <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                  568 / 600px
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div className="h-full w-[94%] rounded-full bg-emerald-500" />
              </div>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Entity coverage <strong className="text-slate-800 dark:text-slate-200">92%</strong> vs Top 10 SERP
            </p>
          </div>
        </div>

        {/* Interactive / Animated 1-Click Fix Row */}
        <button
          type="button"
          onClick={() => setFixed((prev) => !prev)}
          className={`mt-4 flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors duration-200 ${
            fixed
              ? "border-emerald-500/35 bg-emerald-500/[0.06] dark:bg-emerald-500/10"
              : "border-amber-500/35 bg-amber-500/[0.06] dark:bg-amber-500/10"
          }`}
        >
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
              FAQPage Schema on 3 H3s
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {fixed ? "Injected · Score lifted +3 pts" : "Quick win for AI Overviews"}
            </p>
          </div>
          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
              fixed
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                : "bg-amber-500/15 text-amber-800 dark:text-amber-300"
            }`}
          >
            {fixed ? (
              <>
                <Check className="h-3 w-3" aria-hidden="true" />
                Fixed
              </>
            ) : (
              "1-Click Fix"
            )}
          </span>
        </button>
      </div>

      {/* Footer Link */}
      <Link
        href="/studio/on-page"
        className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-[#4361EE] transition hover:gap-2 dark:text-[#9aabff]"
      >
        <span>Open On-Page Workbench</span>
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* CARD 2: TECHNICAL SEO — HIGH-CONTRAST DARK TELEMETRY CENTERPIECE           */
/* -------------------------------------------------------------------------- */
const CWV_BARS = [
  { label: "LCP", detail: "Largest Paint", value: "1.2s", pct: 88 },
  { label: "INP", detail: "Interaction", value: "48ms", pct: 94 },
  { label: "CLS", detail: "Layout Shift", value: "0.01", pct: 98 },
];

function TechnicalBentoCard({
  inView,
  reduced,
}: {
  inView: boolean;
  reduced: boolean;
}) {
  return (
    <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-800 bg-[#0B1120] p-6 text-white shadow-xl shadow-slate-950/25">
      {/* Subtle Brand Blue Top Accent Hairline */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#4361EE] via-[#5271FF] to-sky-400"
      />

      <div>
        {/* Card Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5271FF]/20 text-[#9aabff]">
              <Gauge className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-white">
                Technical SEO
              </h3>
              <p className="text-[11px] font-medium text-slate-400">
                CWV, @graph Schema &amp; llms.txt
              </p>
            </div>
          </div>
          <span className="rounded-full bg-[#5271FF]/20 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#9aabff]">
            0 Errors
          </span>
        </div>

        {/* Live Core Web Vitals Bars */}
        <div className="mt-6 space-y-3 rounded-2xl border border-slate-800/90 bg-[#070C17] p-4">
          {CWV_BARS.map((m, idx) => (
            <div key={m.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2">
                  <span className="font-mono font-bold text-white">
                    {m.label}
                  </span>
                  <span className="text-[11px] text-slate-400">{m.detail}</span>
                </span>
                <span className="font-mono text-xs font-bold text-emerald-400">
                  {m.value}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <motion.div
                  initial={{ width: reduced ? `${m.pct}%` : "0%" }}
                  animate={{ width: inView || reduced ? `${m.pct}%` : "0%" }}
                  transition={{
                    duration: 0.85,
                    delay: reduced ? 0 : 0.15 + idx * 0.14,
                    ease: "easeOut",
                  }}
                  className="h-full rounded-full bg-gradient-to-r from-[#5271FF] to-emerald-400"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Clean Engineering Validation Chips */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white">
              <Code2 className="h-3.5 w-3.5 text-[#8fa3ff]" aria-hidden="true" />
              <span>@graph JSON-LD</span>
            </div>
            <p className="mt-1 text-[10px] text-emerald-400">
              Validated · 3 entities
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white">
              <Sparkles className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
              <span>/llms.txt</span>
            </div>
            <p className="mt-1 text-[10px] text-emerald-400">
              AI Crawler Ready
            </p>
          </div>
        </div>
      </div>

      {/* Footer Link */}
      <Link
        href="/studio/technical"
        className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-[#9aabff] transition hover:gap-2 hover:text-white"
      >
        <span>Open Technical Workbench</span>
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* CARD 3: OFF-PAGE SEO — LIVE HIGH-DR BACKLINK & MENTION RADAR               */
/* -------------------------------------------------------------------------- */
const BACKLINK_PLAYS = [
  {
    domain: "saasweekly.io",
    type: "Unlinked Mention",
    dr: "DR 84",
  },
  {
    domain: "cloudops.dev",
    type: "Competitor Link Gap",
    dr: "DR 79",
  },
  {
    domain: "growthhq.com",
    type: "Resource Directory",
    dr: "DR 74",
  },
];

function OffPageBentoCard({
  inView,
  reduced,
}: {
  inView: boolean;
  reduced: boolean;
}) {
  const [draftedIdx, setDraftedIdx] = useState<number>(0);

  useEffect(() => {
    if (reduced || !inView) return;

    const interval = window.setInterval(() => {
      setDraftedIdx((prev) => (prev + 1) % BACKLINK_PLAYS.length);
    }, 3200);

    return () => window.clearInterval(interval);
  }, [inView, reduced]);

  return (
    <div className="group flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-6 shadow-lg shadow-slate-900/[0.04] transition duration-200 hover:border-[#5271FF]/45 dark:border-slate-800 dark:bg-[#0D1527]">
      <div>
        {/* Card Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4361EE]/10 text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#9aabff]">
              <Globe className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Off-Page SEO
              </h3>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Backlink gaps &amp; outreach
              </p>
            </div>
          </div>
          <span className="rounded-full bg-[#4361EE]/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#9aabff]">
            18 Plays
          </span>
        </div>

        {/* Live High-DR Opportunity Feed */}
        <div className="mt-6 space-y-2.5">
          {BACKLINK_PLAYS.map((play, idx) => {
            const active = idx === draftedIdx;
            return (
              <button
                key={play.domain}
                type="button"
                onClick={() => setDraftedIdx(idx)}
                className={`flex w-full items-center justify-between gap-2.5 rounded-xl border px-3.5 py-3 text-left transition-all duration-200 ${
                  active
                    ? "border-[#4361EE]/45 bg-[#4361EE]/[0.06] dark:border-[#5271FF]/50 dark:bg-[#5271FF]/14"
                    : "border-slate-200/80 bg-slate-50/70 hover:border-slate-300 dark:border-slate-800 dark:bg-[#09101F]"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Link2
                      className={`h-3.5 w-3.5 shrink-0 ${
                        active
                          ? "text-[#4361EE] dark:text-[#9aabff]"
                          : "text-slate-400"
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate font-mono text-xs font-semibold text-slate-900 dark:text-white">
                      {play.domain}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {play.type}
                  </p>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="font-mono text-[10px] font-bold text-slate-600 dark:text-slate-300">
                    {play.dr}
                  </span>
                  {active ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      Drafted
                    </span>
                  ) : (
                    <span className="text-[10px] font-medium text-slate-400">
                      Ready
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer Link */}
      <Link
        href="/studio/off-page"
        className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-[#4361EE] transition hover:gap-2 dark:text-[#9aabff]"
      >
        <span>Open Off-Page Workbench</span>
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* MAIN COMPONENT — 3-COLUMN LIVE DIAGNOSTIC BENTO TRIPTYCH                   */
/* -------------------------------------------------------------------------- */
export default function HomeSeoWorkbenchSimulator() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.25 });
  const prefersReducedMotion = Boolean(useReducedMotion());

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
          Connected Site SEO Suite
        </p>
        <h2
          id="studio-ecosystem-heading"
          className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
        >
          Once connected, optimize On-Page, Technical &amp; Off-Page SEO
        </h2>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
          Your synced domain powers all three SEO workbenches automatically—no
          repeated setup, no separate subscriptions.
        </p>
      </div>

      {/* 3-Column Live Diagnostic Bento Triptych */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <OnPageBentoCard inView={inView} reduced={prefersReducedMotion} />
        <TechnicalBentoCard inView={inView} reduced={prefersReducedMotion} />
        <OffPageBentoCard inView={inView} reduced={prefersReducedMotion} />
      </div>
    </section>
  );
}
