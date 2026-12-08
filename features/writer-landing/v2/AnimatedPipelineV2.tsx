"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  FileText,
  Globe,
  Loader2,
  RotateCcw,
  Sparkles,
  Wand2,
} from "lucide-react";

const WRITING_SUBSTEPS = [
  "Analyzes top Google SERP & PAA questions",
  "Maps verified sitemap internal links",
  "Writes section drafts in your Brand DNA",
  "Generates inline SVG visuals & 1200×630 banner",
  "Scores NLP coverage & readability live",
];

export function AnimatedPipelineV2() {
  const sectionRef = useRef<HTMLElement>(null);
  const [started, setStarted] = useState(false);
  const [tick, setTick] = useState(0); // 0..8 sequential choreography
  const [runKey, setRunKey] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setStarted(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    setTick(0);
    const interval = window.setInterval(() => {
      setTick((prev) => {
        if (prev >= 8) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 650);
    return () => window.clearInterval(interval);
  }, [started, runKey]);

  const step1Done = tick >= 2;
  const step2Active = tick >= 2 && tick < 7;
  const step2Done = tick >= 7;
  const step3Active = tick === 7;
  const step3Done = tick >= 8;
  const substepsDone = Math.max(0, Math.min(WRITING_SUBSTEPS.length, tick - 2));
  const progressPct = Math.round((tick / 8) * 100);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="pipeline-heading"
      className="rounded-2xl border border-white/[0.09] bg-[#0b1020] p-5 sm:p-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
            Step-by-Step Workflow
          </span>
          <h2
            id="pipeline-heading"
            className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl"
          >
            From target keyword to publish-ready article—one clear step at a time
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            setStarted(true);
            setRunKey((k) => k + 1);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-400/30 bg-indigo-500/15 px-3.5 py-2 text-xs font-semibold text-indigo-100 transition hover:bg-indigo-500/25"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Play Again
        </button>
      </div>

      {/* Unified Brand Indigo Progress Bar */}
      <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-400 transition-all duration-500"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* 3 Sequential Columns */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* STEP 1 */}
        <div
          className={`rounded-2xl border p-5 transition-all duration-300 ${
            step1Done
              ? "border-emerald-500/30 bg-emerald-500/[0.05]"
              : tick >= 1
                ? "border-indigo-400/50 bg-indigo-500/[0.1] shadow-[0_0_28px_-10px_rgba(99,102,241,0.65)]"
                : "border-white/[0.07] bg-[#0e1529]/70 opacity-60"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-bold text-white">
              <span className="grid h-6 w-6 place-items-center rounded-lg bg-indigo-500/20 text-[11px] font-bold text-indigo-300">
                1
              </span>
              Choose Topic &amp; Website
            </span>
            {step1Done ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            ) : tick >= 1 ? (
              <Loader2 className="h-4 w-4 animate-spin text-indigo-300" />
            ) : null}
          </div>

          <div className="mt-4 space-y-2.5 rounded-xl border border-white/[0.07] bg-[#070b16] p-3.5">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Target Keyword
              </span>
              <p className="mt-1 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-white">
                {tick >= 1 ? "How to write an SEO content brief" : "Waiting for topic..."}
              </p>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-200">
                <Globe className="h-3.5 w-3.5 text-indigo-300" />
                acme-saas.io
              </span>
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                {step1Done ? "Connected" : "Syncing"}
              </span>
            </div>
          </div>
        </div>

        {/* STEP 2 */}
        <div
          className={`rounded-2xl border p-5 transition-all duration-300 ${
            step2Done
              ? "border-emerald-500/30 bg-emerald-500/[0.05]"
              : step2Active
                ? "border-indigo-400/50 bg-indigo-500/[0.1] shadow-[0_0_28px_-10px_rgba(99,102,241,0.65)]"
                : "border-white/[0.07] bg-[#0e1529]/70 opacity-60"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-bold text-white">
              <span className="grid h-6 w-6 place-items-center rounded-lg bg-indigo-500/20 text-[11px] font-bold text-indigo-300">
                2
              </span>
              Research, Write &amp; Design
            </span>
            {step2Done ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            ) : step2Active ? (
              <Loader2 className="h-4 w-4 animate-spin text-indigo-300" />
            ) : null}
          </div>

          <ul className="mt-4 space-y-2 rounded-xl border border-white/[0.07] bg-[#070b16] p-3.5">
            {WRITING_SUBSTEPS.map((label, idx) => {
              const done = idx < substepsDone;
              const working = step2Active && idx === substepsDone;
              return (
                <li
                  key={label}
                  className={`flex items-center gap-2 text-xs transition-opacity ${
                    done ? "text-emerald-200" : working ? "text-white" : "text-slate-500"
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  ) : working ? (
                    <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-indigo-300" />
                  ) : (
                    <span className="h-2 w-2 shrink-0 rounded-full bg-slate-700" />
                  )}
                  <span>{label}</span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* STEP 3 */}
        <div
          className={`rounded-2xl border p-5 transition-all duration-300 ${
            step3Done
              ? "border-emerald-500/35 bg-emerald-500/[0.07] shadow-[0_0_28px_-10px_rgba(16,185,129,0.5)]"
              : step3Active
                ? "border-indigo-400/50 bg-indigo-500/[0.1]"
                : "border-white/[0.07] bg-[#0e1529]/70 opacity-60"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-bold text-white">
              <span className="grid h-6 w-6 place-items-center rounded-lg bg-indigo-500/20 text-[11px] font-bold text-indigo-300">
                3
              </span>
              Score, Polish &amp; Export
            </span>
            {step3Done ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            ) : step3Active ? (
              <Loader2 className="h-4 w-4 animate-spin text-indigo-300" />
            ) : null}
          </div>

          <div className="mt-4 space-y-2.5 rounded-xl border border-white/[0.07] bg-[#070b16] p-3.5">
            <div className="flex items-center justify-between rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                <FileText className="h-3.5 w-3.5 text-emerald-300" />
                SEO Content Brief Guide
              </span>
              <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10.5px] font-bold text-emerald-300">
                {step3Done ? "94 / 100" : "Scoring..."}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {["HTML", "Markdown", "DOCX", "PDF", "1200×630 PNG", "Social Kit"].map((fmt) => (
                <span
                  key={fmt}
                  className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 text-[10.5px] font-semibold text-slate-300"
                >
                  {fmt === "Social Kit" ? (
                    <Wand2 className="h-2.5 w-2.5 text-indigo-300" />
                  ) : (
                    <Download className="h-2.5 w-2.5 text-indigo-300" />
                  )}
                  {fmt}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
