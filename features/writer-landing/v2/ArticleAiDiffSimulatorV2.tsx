"use client";

import React, { useState } from "react";
import { CheckCircle2, RotateCcw, Sparkles, Wand2 } from "lucide-react";

interface AiEditScenario {
  id: string;
  label: string;
  prompt: string;
  scoreGain: number;
  diffTitle: string;
  diffLines: Array<{ kind: "context" | "add"; text: string }>;
}

const SCENARIOS: AiEditScenario[] = [
  {
    id: "comparison-table",
    label: "Insert comparison table",
    prompt: "Add a comparison table for title tags vs internal links with clear check criteria.",
    scoreGain: 14,
    diffTitle: "Inserted Structured Comparison Table",
    diffLines: [
      { kind: "context", text: "On-page structure helps search crawlers connect related pages cleanly." },
      { kind: "add", text: "+ | Element       | What to verify before publishing                  |" },
      { kind: "add", text: "+ | Title tag     | Unique, descriptive 50–60 char title per URL      |" },
      { kind: "add", text: "+ | Internal link | Natural anchor text matching the target page topic |" },
    ],
  },
  {
    id: "aeo-answer",
    label: "Add AEO direct answer",
    prompt: "Add a 45-word direct answer summary at the top for Google AI Overviews and Perplexity.",
    scoreGain: 11,
    diffTitle: "Inserted 45-Word Direct Answer Callout",
    diffLines: [
      { kind: "context", text: "## What Is AI SEO?" },
      { kind: "add", text: "+ AI SEO aligns technical crawlability, entity structure, and verifiable evidence" },
      { kind: "add", text: "+ so both classic search engines and generative AI assistants can extract," },
      { kind: "add", text: "+ trust, and cite your page accurately." },
    ],
  },
  {
    id: "sitemap-links",
    label: "Match sitemap links",
    prompt: "Insert two relevant internal links from my connected sitemap and add a FAQ schema note.",
    scoreGain: 9,
    diffTitle: "Inserted Sitemap-Matched Internal Links",
    diffLines: [
      { kind: "context", text: "Before shipping, validate your headings and structured data." },
      { kind: "add", text: "+ → Run your URL through [On-Page AI SEO Analyzer](/tools/on-page-ai-seo-analyzer)" },
      { kind: "add", text: "+ → Generate valid FAQPage JSON-LD with [Schema Markup Generator](/tools/schema-markup-generator)" },
    ],
  },
];

export function ArticleAiDiffSimulatorV2({
  className = "",
}: {
  className?: string;
}) {
  const [scenarioId, setScenarioId] = useState<string>(SCENARIOS[0].id);
  const [applied, setApplied] = useState<boolean>(false);

  const active = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];
  const baseScore = 74;
  const currentScore = applied ? baseScore + active.scoreGain : baseScore;

  return (
    <section
      data-testid="article-ai-diff-simulator-v2"
      className={`rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xs dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-100 sm:p-8 ${className}`}
    >
      <div className="grid items-start gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#3B5BDB] dark:text-[#7892FF]">
            SURGICAL ARTICLE AI CO-PILOT
          </span>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
            Ask Article AI to revise any passage with live diff preview
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Select a section, ask for a table, direct answer, or internal links, inspect the highlighted diff in context, and apply or undo in one click.
          </p>

          <div className="mt-5 space-y-2">
            {SCENARIOS.map((item) => {
              const selected = item.id === active.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setScenarioId(item.id);
                    setApplied(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                    selected
                      ? "border-[#3B5BDB] bg-blue-50/50 text-[#1E3A8A] dark:border-[#4F6BFF] dark:bg-[#1B2338] dark:text-white"
                      : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#181C24] dark:text-slate-300"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Wand2 className="h-3.5 w-3.5 text-[#3B5BDB] dark:text-[#7892FF]" aria-hidden />
                    <span>{item.label}</span>
                  </span>
                  <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 tabular-nums dark:text-emerald-300">
                    +{item.scoreGain} pts
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#101319] text-slate-100 dark:border-white/[0.1] lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#14171D] px-4 py-3 text-xs">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[#7892FF]" aria-hidden />
              <span className="font-semibold text-white">Article AI Diff Preview</span>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums transition ${
                applied
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "bg-amber-500/15 text-amber-300"
              }`}
            >
              Score {currentScore}/100 {applied ? `(+${active.scoreGain})` : ""}
            </span>
          </div>

          <div className="space-y-4 p-5">
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-3.5 py-2.5 text-xs text-slate-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Prompt
              </span>
              <p className="mt-1 font-medium text-white">{active.prompt}</p>
            </div>

            <div className="rounded-xl border border-white/[0.08] bg-[#0B0D12] p-4 font-mono text-[11px] leading-relaxed">
              <div className="mb-2 flex items-center justify-between text-[10px] font-sans font-semibold uppercase tracking-wider text-slate-400">
                <span>{active.diffTitle}</span>
                {applied ? (
                  <span className="inline-flex items-center gap-1 text-emerald-400">
                    <CheckCircle2 className="h-3 w-3" aria-hidden />
                    Applied to draft
                  </span>
                ) : (
                  <span>Pending preview</span>
                )}
              </div>

              <div className="space-y-1">
                {active.diffLines.map((line, idx) => (
                  <div
                    key={idx}
                    className={`rounded px-2 py-1 ${
                      line.kind === "add"
                        ? applied
                          ? "bg-emerald-500/20 text-emerald-200"
                          : "bg-emerald-500/10 text-emerald-300/90"
                        : "text-slate-400"
                    }`}
                  >
                    {line.text}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setApplied(true)}
                  disabled={applied}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-4 text-xs font-semibold text-white transition hover:bg-[#324EC2] disabled:opacity-50"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden />
                  <span>{applied ? "Applied to Draft" : "Apply Example Edit"}</span>
                </button>
                {applied ? (
                  <button
                    type="button"
                    onClick={() => setApplied(false)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 px-3 text-xs font-medium text-slate-300 hover:bg-white/10"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                    <span>Undo</span>
                  </button>
                ) : null}
              </div>
              <span className="text-[11px] text-slate-400">
                Reversible in 1 click
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
