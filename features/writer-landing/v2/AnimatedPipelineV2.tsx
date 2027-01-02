"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Database,
  Download,
  FileText,
  Globe,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Wand2,
} from "lucide-react";

const WRITING_SUBSTEPS = [
  "Pulls live Google SERP gaps, PAA & Brand Vault RAG",
  "Weaves 60s Expert Interview proof & sitemap links",
  "Drafts every H2/H3 section in your Brand DNA voice",
  "Generates section SVG infographics & 1200×630 cover",
  "Runs exact-number Claim Audit & Email Newsletter",
];

export function AnimatedPipelineV2() {
  const sectionRef = useRef<HTMLElement>(null);
  const [started, setStarted] = useState(false);
  const [tick, setTick] = useState(0);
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
    }, 1150);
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
      className="rounded-[26px] border border-slate-300/85 bg-white p-6 shadow-[0_20px_54px_-24px_rgba(15,23,42,0.16),0_2px_8px_rgba(15,23,42,0.04)] sm:p-8 lg:p-10 dark:border-white/[0.09] dark:bg-[#0F172A] dark:shadow-[0_26px_68px_-24px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.05)]"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.15em] text-[#4361EE] dark:text-[#93B4FF]">
            Step-by-Step Authority Pipeline
          </p>
          <h2
            id="pipeline-heading"
            className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:text-4xl"
          >
            From target keyword to verified, publish-ready article
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            setStarted(true);
            setRunKey((k) => k + 1);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#5271FF]/30 bg-[#5271FF]/10 px-3.5 py-2 text-xs font-bold text-[#4A6CF7] transition hover:bg-[#5271FF]/20 dark:text-[#93B4FF]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Play Again
        </button>
      </div>

      {/* Progress Bar */}
      <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div
          className={`h-full rounded-full transition-all duration-700 ${
            step3Done
              ? "bg-emerald-500"
              : "bg-gradient-to-r from-[#5271FF] to-[#7C9AFF]"
          }`}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* 3 Sequential Columns */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* STEP 1 */}
        <div
          className={`flex flex-col rounded-2xl border p-5 transition-all duration-300 ${
            step1Done
              ? "border-emerald-500/35 bg-emerald-500/[0.03] dark:border-emerald-500/30 dark:bg-emerald-500/[0.05]"
              : tick >= 1
                ? "border-[#5271FF]/70 bg-[#5271FF]/[0.07] dark:bg-[#5271FF]/14"
                : "border-slate-200 bg-slate-50/70 opacity-65 dark:border-slate-800 dark:bg-[#0B101D]/70"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
              <span
                className={`grid h-6 w-6 place-items-center rounded-lg font-mono text-[11px] font-bold ${
                  step1Done
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                    : "bg-[#5271FF]/15 text-[#4A6CF7] dark:text-[#93B4FF]"
                }`}
              >
                1
              </span>
              Choose Topic &amp; Website
            </span>
            {step1Done ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            ) : tick >= 1 ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#5271FF]" />
            ) : null}
          </div>

          <div className="mt-4 flex flex-1 flex-col justify-between space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0B101D]">
            <div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Target Keyword
              </span>
              <p className="mt-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-white">
                {tick >= 1 ? "How to write an SEO content brief" : "Waiting for topic..."}
              </p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-900">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
                  <Globe className="h-3.5 w-3.5 text-[#5271FF]" />
                  northstarops.io
                </span>
                <span
                  className={`font-mono text-[11px] font-bold ${
                    step1Done
                      ? "text-emerald-700 dark:text-emerald-400"
                      : "text-[#4361EE] dark:text-[#93B4FF]"
                  }`}
                >
                  {step1Done ? "✓ Synced" : "Syncing"}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-900">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
                  <Database className="h-3.5 w-3.5 text-[#5271FF]" />
                  Brand Vault + 60s Interview
                </span>
                <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {step1Done ? "3 docs" : "Ready"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* STEP 2 */}
        <div
          className={`flex flex-col rounded-2xl border p-5 transition-all duration-300 ${
            step2Done
              ? "border-emerald-500/35 bg-emerald-500/[0.03] dark:border-emerald-500/30 dark:bg-emerald-500/[0.05]"
              : step2Active
                ? "border-[#5271FF]/70 bg-[#5271FF]/[0.07] dark:bg-[#5271FF]/14"
                : "border-slate-200 bg-slate-50/70 opacity-65 dark:border-slate-800 dark:bg-[#0B101D]/70"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
              <span
                className={`grid h-6 w-6 place-items-center rounded-lg font-mono text-[11px] font-bold ${
                  step2Done
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                    : "bg-[#5271FF]/15 text-[#4A6CF7] dark:text-[#93B4FF]"
                }`}
              >
                2
              </span>
              Research, Write &amp; Verify
            </span>
            {step2Done ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            ) : step2Active ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#5271FF]" />
            ) : null}
          </div>

          <ul className="mt-4 flex-1 space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0B101D]">
            {WRITING_SUBSTEPS.map((label, idx) => {
              const done = idx < substepsDone;
              const working = step2Active && idx === substepsDone;
              return (
                <li
                  key={label}
                  className={`flex items-center gap-2 text-xs ${
                    done
                      ? "font-semibold text-slate-800 dark:text-slate-100"
                      : working
                        ? "font-semibold text-[#4361EE] dark:text-[#93B4FF]"
                        : "text-slate-400 dark:text-slate-500"
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : working ? (
                    <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[#5271FF]" />
                  ) : (
                    <span className="h-2 w-2 shrink-0 rounded-full bg-slate-300 dark:bg-slate-700" />
                  )}
                  <span>{label}</span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* STEP 3 */}
        <div
          className={`flex flex-col rounded-2xl border p-5 transition-all duration-300 ${
            step3Done
              ? "border-emerald-500/40 bg-emerald-500/[0.04] dark:border-emerald-500/35 dark:bg-emerald-500/[0.06]"
              : step3Active
                ? "border-[#5271FF]/70 bg-[#5271FF]/[0.07] dark:bg-[#5271FF]/14"
                : "border-slate-200 bg-slate-50/70 opacity-65 dark:border-slate-800 dark:bg-[#0B101D]/70"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
              <span
                className={`grid h-6 w-6 place-items-center rounded-lg font-mono text-[11px] font-bold ${
                  step3Done
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                    : "bg-[#5271FF]/15 text-[#4A6CF7] dark:text-[#93B4FF]"
                }`}
              >
                3
              </span>
              Score, Polish &amp; Publish
            </span>
            {step3Done ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            ) : step3Active ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#5271FF]" />
            ) : null}
          </div>

          <div className="mt-4 flex flex-1 flex-col justify-between space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0B101D]">
            <div className="space-y-2">
              <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-900">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                  <FileText className="h-3.5 w-3.5 text-[#5271FF] dark:text-[#93B4FF]" />
                  SEO Content Brief Guide
                </span>
                <span
                  className={`font-mono text-xs font-extrabold ${
                    step3Done
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-[#4361EE] dark:text-[#93B4FF]"
                  }`}
                >
                  {step3Done ? "94 / 100" : "Scoring..."}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-slate-200/80 bg-slate-50/70 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-900/60">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  Claim Audit &amp; Meta Fit
                </span>
                <span className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  {step3Done ? "✓ Verified" : "Pending"}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {["WordPress", "HTML", "Markdown", "DOCX", "PDF", "Newsletter"].map((fmt) => (
                <span
                  key={fmt}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11.5px] font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                >
                  {fmt === "Newsletter" ? (
                    <Wand2 className="h-3 w-3 text-[#5271FF]" />
                  ) : (
                    <Download className="h-3 w-3 text-[#5271FF]" />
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
