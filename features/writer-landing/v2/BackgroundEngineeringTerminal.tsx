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
  title: string;
  telemetry: string;
  badge: string;
}

const ENGINE_STEPS: EngineStep[] = [
  {
    id: "sitemap",
    title: "Scanning website sitemap & internal link graph",
    telemetry: "400 URLs indexed · topical clusters & anchor targets mapped",
    badge: "Sitemap",
  },
  {
    id: "brand-dna",
    title: "Extracting Website Brand DNA & editorial voice",
    telemetry: "Audience, tone, core offers & E-E-A-T signals locked",
    badge: "Brand DNA",
  },
  {
    id: "serp",
    title: "Analyzing live Google SERPs & People Also Ask gaps",
    telemetry: "18 NLP entities & 9 high-intent reader questions extracted",
    badge: "Live SERP",
  },
  {
    id: "linking",
    title: "Drafting long-form structure with verified links",
    telemetry: "45-word H2 answer blocks + 6 contextual internal & external citations",
    badge: "Linking",
  },
  {
    id: "visuals",
    title: "Synthesizing inline SVG infographics & 1200×630 cover",
    telemetry: "Custom section diagrams + brand-accented Featured Banner ready",
    badge: "Visuals",
  },
  {
    id: "audit",
    title: "Running readability, NLP & JSON-LD schema audit",
    telemetry: "Content Score 94/100 · Grade 8 readability · FAQ schema validated",
    badge: "QA Pass",
  },
];

const ENGINEERING_PILLARS = [
  {
    icon: Globe,
    title: "Sitemap-Aware Internal Linking",
    body: "Instead of inventing fake URLs, Studio reads your real sitemap and anchors every new article to relevant existing pages.",
  },
  {
    icon: ShieldCheck,
    title: "Grounded External Citations & E-E-A-T",
    body: "Claims are structured around verifiable search sources and answer-first H2 blocks built for Google AI Overviews and LLMs.",
  },
  {
    icon: Layers,
    title: "Multi-Pass Editorial Quality Control",
    body: "Briefing, outlining, drafting, visual generation, and readability scoring run as separate specialized passes—not one rushed prompt.",
  },
];

export function BackgroundEngineeringTerminal() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);
  const [runId, setRunId] = useState(0);

  // Start terminal run when scrolled into view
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
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Step-by-step live log reveal
  useEffect(() => {
    if (!hasStarted) return;
    setCompletedCount(0);
    const interval = window.setInterval(() => {
      setCompletedCount((prev) => {
        if (prev >= ENGINE_STEPS.length) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 620);
    return () => window.clearInterval(interval);
  }, [hasStarted, runId]);

  const isFinished = completedCount >= ENGINE_STEPS.length;

  return (
    <section
      ref={containerRef}
      aria-labelledby="engineering-heading"
      className="my-14 sm:my-20"
    >
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-300">
          <Cpu className="h-3.5 w-3.5" />
          Under the Hood · Background Engineering
        </span>
        <h2
          id="engineering-heading"
          className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-4xl"
        >
          See what happens behind the scenes before a single paragraph is written
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
          High-ranking articles aren&apos;t luck. Studio runs a structured background pipeline that
          analyzes your website, maps internal links, verifies search intent, and audits quality
          automatically.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.9fr)] lg:items-stretch">
        {/* Live Dark Engineering Terminal */}
        <div className="flex flex-col overflow-hidden rounded-2xl border border-indigo-400/25 bg-[#070b16] shadow-[0_28px_80px_-30px_rgba(79,70,229,0.45)]">
          {/* Terminal Title Bar */}
          <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#0b1122] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500/75" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/75" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/75" />
              </div>
              <span className="ml-1 inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-300">
                <Terminal className="h-3.5 w-3.5 text-indigo-400" />
                doitwithai-engine — yourwebsite.com
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setHasStarted(true);
                setRunId((n) => n + 1);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-slate-300 transition hover:border-indigo-400/40 hover:bg-indigo-500/15 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              Replay
            </button>
          </div>

          {/* Terminal Steps Body */}
          <div className="flex-1 space-y-3 p-4 font-mono sm:p-5">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>
                {isFinished
                  ? "Pipeline complete · Article ready in Studio"
                  : "Executing background research & quality pipeline..."}
              </span>
              <span className="text-indigo-300">
                {Math.min(completedCount, ENGINE_STEPS.length)}/{ENGINE_STEPS.length}
              </span>
            </div>

            <div className="space-y-2.5">
              {ENGINE_STEPS.map((step, index) => {
                const done = index < completedCount;
                const active = hasStarted && index === completedCount && !isFinished;
                return (
                  <div
                    key={step.id}
                    className={`rounded-xl border px-3.5 py-2.5 transition-all duration-300 ${
                      done
                        ? "border-emerald-500/25 bg-emerald-500/[0.06]"
                        : active
                          ? "border-indigo-400/45 bg-indigo-500/[0.12]"
                          : "border-white/[0.05] bg-white/[0.015] opacity-45"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                        ) : active ? (
                          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-indigo-300" />
                        ) : (
                          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-slate-700" />
                        )}
                        <span className="font-sans text-xs font-semibold text-slate-100">
                          {step.title}
                        </span>
                      </div>
                      <span className="hidden rounded bg-white/[0.06] px-2 py-0.5 font-sans text-[10px] font-semibold text-slate-300 sm:inline">
                        {step.badge}
                      </span>
                    </div>
                    {(done || active) && (
                      <p className="mt-1 pl-6 text-[11px] text-emerald-300/90">
                        {done ? `✓ ${step.telemetry}` : "Running pass..."}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Terminal Footer */}
          <div className="flex items-center justify-between border-t border-white/[0.08] bg-[#0b1122] px-4 py-2.5 text-[11px]">
            <span className="inline-flex items-center gap-2 font-mono text-emerald-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              {isFinished ? "engine ready · 94/100 score verified" : "engine running..."}
            </span>
            <span className="inline-flex items-center gap-1 text-slate-400">
              <Link2 className="h-3 w-3 text-indigo-300" /> Zero-hallucination links
            </span>
          </div>
        </div>

        {/* Right: 3 Engineering Pillar Cards */}
        <div className="flex flex-col justify-between gap-3.5">
          {ENGINEERING_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="flex-1 rounded-2xl border border-white/[0.08] bg-[#0c1222] p-5 transition hover:border-indigo-400/35"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-400/30 bg-indigo-500/15 text-indigo-300">
                  <Icon className="h-4 w-4" />
                </span>
                <h3 className="mt-3 text-sm font-bold text-white sm:text-base">{pillar.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400 sm:text-sm">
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
