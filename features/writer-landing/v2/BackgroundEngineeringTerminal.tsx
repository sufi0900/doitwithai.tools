"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Cpu,
  Globe,
  Layers,
  Link2,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Terminal,
} from "lucide-react";

interface EngineStep {
  id: string;
  phase: "Site & SERP" | "Writing & QA";
  title: string;
  telemetry: string;
}

const ENGINE_STEPS: EngineStep[] = [
  { id: "s1", phase: "Site & SERP", title: "Crawling XML sitemap & indexing internal pages", telemetry: "400 URLs indexed · cluster & orphan targets mapped" },
  { id: "s2", phase: "Site & SERP", title: "Extracting Website Brand DNA & editorial voice", telemetry: "Tone, offers, audience & E-E-A-T credentials locked" },
  { id: "s3", phase: "Site & SERP", title: "Auditing Google SEO & AI Overview citation signals", telemetry: "18 NLP entities & 9 unanswered reader questions found" },
  { id: "s4", phase: "Site & SERP", title: "Extracting high-opportunity competitor keyword gaps", telemetry: "6 real sitemap URLs matched to target H2 sections" },
  { id: "s5", phase: "Site & SERP", title: "Architecting search-intent H1–H3 outline", telemetry: "14 structured headings + metadata pixel budget set" },
  { id: "s6", phase: "Writing & QA", title: "Drafting long-form sections with 45-word leads", telemetry: "2,658 words written in your Brand DNA with zero fluff" },
  { id: "s7", phase: "Writing & QA", title: "Injecting contextual internal & external links", telemetry: "6 internal anchors + verifiable external citations added" },
  { id: "s8", phase: "Writing & QA", title: "Generating inline SVG section infographics", telemetry: "4 custom editable diagrams + WCAG alt text created" },
  { id: "s9", phase: "Writing & QA", title: "Rendering 1200×630 Discover Featured Banner", telemetry: "Brand-accented OG / Discover PNG cover ready" },
  { id: "s10", phase: "Writing & QA", title: "Running readability, NLP & JSON-LD schema audit", telemetry: "Content Score 94/100 · Grade 8 · FAQPage JSON-LD valid" },
];

const ENGINEERING_PILLARS = [
  {
    icon: Globe,
    title: "Sitemap-Aware Internal Linking",
    body: "Studio crawls your actual sitemap before drafting and anchors every new pillar to real, relevant pages on your domain.",
  },
  {
    icon: ShieldCheck,
    title: "Grounded External Citations & E-E-A-T",
    body: "Claims are organized around verifiable search sources and concise 45-word H2 leads built for Google AI Overviews.",
  },
  {
    icon: Layers,
    title: "10 Specialized Background Passes",
    body: "Website scanning, SERP gap extraction, drafting, infographic synthesis, and readability QA run sequentially—never one rushed prompt.",
  },
];

export function BackgroundEngineeringTerminal() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);
  const [paused, setPaused] = useState(false);
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setHasStarted(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasStarted || paused) return;
    const interval = window.setInterval(() => {
      setCompletedCount((prev) => {
        if (prev >= ENGINE_STEPS.length) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 1450);
    return () => window.clearInterval(interval);
  }, [hasStarted, paused, runId]);

  const isFinished = completedCount >= ENGINE_STEPS.length;
  const pct = Math.round((completedCount / ENGINE_STEPS.length) * 100);

  return (
    <section
      ref={containerRef}
      aria-labelledby="engineering-heading"
      className="my-14 sm:my-20"
    >
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#4A6CF7] dark:text-[#93B4FF]">
          <Cpu className="h-3.5 w-3.5" />
          Under the Hood · 10-Stage Background Pipeline
        </span>
        <h2
          id="engineering-heading"
          className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
        >
          See what happens behind the scenes—from website scan to finished article
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
          Every article runs through a deep multi-stage engineering pipeline covering sitemap
          analysis, Brand DNA grounding, live SERP research, visual generation, and editorial QA.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.85fr)] lg:items-stretch">
        {/* Live Telemetry Console (Slower Cadence + Pure Brand Blue Progress Bar) */}
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-[#0B101D]"
        >
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-white/10 dark:bg-[#080C17]">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
              </div>
              <span className="ml-1 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                <Terminal className="h-3.5 w-3.5 text-[#5271FF] dark:text-[#7C9AFF]" />
                doitwithai-engine — yourbrand.com
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setHasStarted(true);
                setPaused(false);
                setCompletedCount(0);
                setRunId((n) => n + 1);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#5271FF]/30 bg-[#5271FF]/10 px-2.5 py-1 text-[11px] font-semibold text-[#4A6CF7] transition hover:bg-[#5271FF]/20 dark:text-[#93B4FF]"
            >
              <RotateCcw className="h-3 w-3" />
              Replay
            </button>
          </div>

          {/* 100% Brand Blue Progress Bar */}
          <div className="h-1.5 w-full bg-slate-200 dark:bg-white/10">
            <div
              className="h-full bg-gradient-to-r from-[#5271FF] via-[#4A6CF7] to-[#7C9AFF] transition-all duration-700"
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="grid flex-1 grid-cols-1 gap-2.5 p-4 sm:grid-cols-2 sm:p-5">
            {ENGINE_STEPS.map((step, index) => {
              const done = index < completedCount;
              const active = hasStarted && index === completedCount && !isFinished;
              return (
                <div
                  key={step.id}
                  className={`rounded-xl border px-3.5 py-3 transition-all duration-500 ${
                    done
                      ? "border-[#5271FF]/35 bg-[#5271FF]/[0.05] dark:border-[#5271FF]/40 dark:bg-[#5271FF]/10"
                      : active
                        ? "border-[#5271FF] bg-[#5271FF]/12 shadow-sm shadow-[#5271FF]/15 dark:bg-[#5271FF]/20"
                        : "border-slate-200/80 bg-slate-50/70 opacity-55 dark:border-white/[0.06] dark:bg-white/[0.02]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {done ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#5271FF] dark:text-[#93B4FF]" />
                      ) : active ? (
                        <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[#5271FF] dark:text-[#93B4FF]" />
                      ) : (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-slate-300 dark:bg-slate-600" />
                      )}
                      <span className="line-clamp-1">{step.title}</span>
                    </span>
                  </div>
                  <p className="mt-1 pl-5.5 font-mono text-[10.5px] text-[#4A6CF7] dark:text-[#93B4FF]">
                    {done ? `✓ ${step.telemetry}` : active ? "Analyzing..." : `${step.phase} · Queued`}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-[11px] dark:border-white/10 dark:bg-[#080C17]">
            <span className="inline-flex items-center gap-2 font-mono font-semibold text-[#4A6CF7] dark:text-[#93B4FF]">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#5271FF]" />
              {isFinished
                ? "10/10 passes complete · 94/100 verified"
                : paused
                  ? `Paused at pass ${Math.min(completedCount + 1, 10)} of 10`
                  : `Running pass ${Math.min(completedCount + 1, 10)} of 10...`}
            </span>
            <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
              <Link2 className="h-3 w-3 text-[#5271FF]" /> Real sitemap links
            </span>
          </div>
        </div>

        {/* Right: 3 Engineering Pillar Cards (Light & Dark Parity) */}
        <div className="flex flex-col justify-between gap-3.5">
          {ENGINEERING_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="flex-1 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-[#5271FF]/45 dark:border-slate-800 dark:bg-[#111827]"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#5271FF]/25 bg-[#5271FF]/10 text-[#4A6CF7] dark:text-[#93B4FF]">
                  <Icon className="h-4 w-4" />
                </span>
                <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                  {pillar.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                  {pillar.body}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
