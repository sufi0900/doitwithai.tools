"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  FileSearch,
  Globe,
  Layers,
  RotateCcw,
  Send,
  Sparkles,
} from "lucide-react";

interface PipelineStage {
  step: number;
  tag: string;
  title: string;
  subtitle: string;
  metricLabel: string;
  metricValue: string;
  bullets: string[];
}

const STAGES: PipelineStage[] = [
  {
    step: 1,
    tag: "01 · INPUT",
    title: "Enter a topic or existing URL",
    subtitle:
      "Start fresh from a target keyword or paste a live URL to refresh an underperforming post.",
    metricLabel: "Brief setup",
    metricValue: "73 languages",
    bullets: [
      "Target keyword: \"AI SEO content workflow\"",
      "Optional URL refresh mode preserves existing winners",
      "Works standalone or connected to your sitemap",
    ],
  },
  {
    step: 2,
    tag: "02 · RESEARCH",
    title: "Extract SERP terms & AEO outline",
    subtitle:
      "Pull real search headings, NLP entities, reader questions, and citation gaps before drafting.",
    metricLabel: "Terms mapped",
    metricValue: "24 NLP entities",
    bullets: [
      "Answer-first H2/H3 outline built for AI Overviews",
      "4/4 AI citation readiness checks pre-wired",
      "Internal link candidates matched from your site",
    ],
  },
  {
    step: 3,
    tag: "03 · PUBLISH",
    title: "Draft, score & ship visuals",
    subtitle:
      "Refine with live Content Score, attach Hybrid AI Visuals, and export straight to your CMS.",
    metricLabel: "Target score",
    metricValue: "92 / 100",
    bullets: [
      "Live radial Content Score + Article AI co-pilot",
      "1200×630 AI Featured Banner & Hybrid Infographic",
      "Clean HTML, Markdown, DOCX/PDF, JSON-LD & Webhook",
    ],
  },
];

export function AnimatedPipelineV2({
  className = "",
}: {
  className?: string;
}) {
  const [activeStep, setActiveStep] = useState<number>(3);
  const [playing, setPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (!playing) return;
    if (activeStep >= 3) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setActiveStep((prev) => Math.min(3, prev + 1));
    }, 950);
    return () => window.clearTimeout(timer);
  }, [activeStep, playing]);

  const handleReplay = () => {
    setActiveStep(1);
    setPlaying(true);
  };

  const progressPct = activeStep === 1 ? 33 : activeStep === 2 ? 67 : 100;

  return (
    <section
      data-testid="animated-pipeline-v2"
      className={`rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xs dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-100 sm:p-8 ${className}`}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#3B5BDB] dark:text-[#7892FF]">
            END-TO-END EDITORIAL ENGINE
          </span>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
            From topic to a finished, citation-ready page
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Follow one article from keyword input through SERP extraction, live scoring, and multi-channel publishing.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReplay}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold text-slate-800 transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/15 dark:bg-white/[0.05] dark:text-slate-100 dark:hover:border-[#7892FF]"
        >
          <RotateCcw className={`h-3.5 w-3.5 ${playing ? "animate-spin" : ""}`} aria-hidden />
          <span>{playing ? "Playing..." : "Replay workflow"}</span>
        </button>
      </div>

      {/* Animated Progress Track */}
      <div className="mt-6">
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          <span>Stage {activeStep} of 3</span>
          <span className="tabular-nums text-[#3B5BDB] dark:text-[#7892FF]">
            {progressPct}% complete
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#3B5BDB] via-[#6366F1] to-[#10B981] transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* 3 Stepped Cards */}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {STAGES.map((stage) => {
          const isReached = activeStep >= stage.step;
          const isCurrent = activeStep === stage.step;
          const Icon =
            stage.step === 1 ? Globe : stage.step === 2 ? FileSearch : Send;

          return (
            <button
              key={stage.step}
              type="button"
              onClick={() => {
                setPlaying(false);
                setActiveStep(stage.step);
              }}
              aria-pressed={isCurrent}
              className={`flex flex-col rounded-2xl border p-5 text-left transition duration-300 ${
                isCurrent
                  ? "border-[#3B5BDB] bg-blue-50/40 shadow-sm dark:border-[#4F6BFF] dark:bg-[#1A2030]"
                  : isReached
                    ? "border-slate-200 bg-slate-50/70 dark:border-white/[0.1] dark:bg-[#181C24]"
                    : "border-slate-200/70 bg-slate-50/30 opacity-60 dark:border-white/[0.06] dark:bg-[#11141B]"
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#3B5BDB] dark:text-[#7892FF]">
                  <Icon className="h-3.5 w-3.5" aria-hidden />
                  {stage.tag}
                </span>
                <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 tabular-nums dark:bg-emerald-500/15 dark:text-emerald-300">
                  {stage.metricValue}
                </span>
              </div>

              <h3 className="mt-3 text-base font-bold tracking-tight">
                {stage.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {stage.subtitle}
              </p>

              <ul className="mt-4 space-y-2 border-t border-slate-200 pt-3.5 text-xs dark:border-white/[0.08]">
                {stage.bullets.map((bullet, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        isReached
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-slate-400 dark:text-slate-600"
                      }`}
                      aria-hidden
                    />
                    <span className="text-slate-700 dark:text-slate-200">{bullet}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto flex items-center gap-1.5 pt-4 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {stage.step === 3 ? (
                  <Sparkles className="h-3.5 w-3.5 text-[#3B5BDB] dark:text-[#7892FF]" aria-hidden />
                ) : (
                  <Layers className="h-3.5 w-3.5" aria-hidden />
                )}
                <span>{stage.metricLabel}: {stage.metricValue}</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
