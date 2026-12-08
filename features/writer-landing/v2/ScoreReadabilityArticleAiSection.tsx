"use client";

import React, { useState } from "react";
import {
  BookOpen,
  Check,
  CheckCircle2,
  Gauge,
  Link2,
  RotateCcw,
  Sparkles,
  Wand2,
} from "lucide-react";

interface RevisionPreset {
  id: string;
  label: string;
  prompt: string;
  before: string;
  after: string;
  readabilityBefore: string;
  readabilityAfter: string;
  scoreDelta: number;
  tag: string;
}

const REVISION_PRESETS: RevisionPreset[] = [
  {
    id: "aio",
    label: "Tighten for AI Overviews",
    prompt: "Rewrite into a 45-word answer-first lead beneath H2",
    before:
      "When thinking about how to get your website noticed in modern AI search engines, there are many different strategies and content formatting choices that marketers should consider implementing across their blog.",
    after:
      "To earn citations in Google AI Overviews, place a 40–50 word direct answer immediately under every H2, cite a verifiable source, and structure comparisons in clean HTML tables.",
    readabilityBefore: "Grade 12 · Dense",
    readabilityAfter: "Grade 8 · Crisp",
    scoreDelta: 9,
    tag: "GEO / AEO",
  },
  {
    id: "readability",
    label: "Improve Readability",
    prompt: "Split long clauses into scannable, active-voice prose",
    before:
      "The implementation of systematic internal linking methodologies facilitates the distribution of authority metrics throughout domain architectures while simultaneously assisting crawlers.",
    after:
      "Structured internal links pass authority from high-traffic guides to commercial pages—and help Googlebot discover new posts in fewer hops.",
    readabilityBefore: "Grade 14 · Academic",
    readabilityAfter: "Grade 7 · Effortless",
    scoreDelta: 7,
    tag: "Readability",
  },
  {
    id: "links",
    label: "Inject Sitemap Link & Proof",
    prompt: "Anchor to a real sitemap URL and add concrete specificity",
    before:
      "You should regularly audit your on-page SEO elements and make sure your headings and metadata are properly optimized before publishing.",
    after:
      "Run every draft through your On-Page SEO Workbench (/studio/on-page) to verify H1–H3 hierarchy, title CTR width, and FAQPage JSON-LD before publishing.",
    readabilityBefore: "Grade 10 · Generic",
    readabilityAfter: "Grade 8 · Grounded",
    scoreDelta: 8,
    tag: "Internal Links",
  },
];

export function ScoreReadabilityArticleAiSection() {
  const [selectedId, setSelectedId] = useState<string>(REVISION_PRESETS[0].id);
  const [appliedIds, setAppliedIds] = useState<string[]>([]);

  const preset = REVISION_PRESETS.find((p) => p.id === selectedId) ?? REVISION_PRESETS[0];
  const isApplied = appliedIds.includes(preset.id);

  const baseScore = 74;
  const liveScore =
    baseScore +
    REVISION_PRESETS.filter((p) => appliedIds.includes(p.id)).reduce(
      (sum, p) => sum + p.scoreDelta,
      0,
    );

  const toggleApply = (id: string) => {
    setAppliedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <section
      aria-labelledby="score-article-ai-heading"
      className="rounded-2xl border border-white/[0.09] bg-[#0b1020] p-5 sm:p-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-300">
            <Wand2 className="h-3.5 w-3.5" />
            Readability, Live Scoring &amp; Article AI
          </span>
          <h2
            id="score-article-ai-heading"
            className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl"
          >
            Revise with surgical inline diffs—never regenerate the whole article
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Highlight any passage and ask Article AI to tighten readability, sharpen answer density,
            or anchor to a real sitemap URL. Review every change side-by-side and watch your Content
            Score respond immediately.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#070b16] px-4 py-2.5">
          <Gauge className="h-4 w-4 text-emerald-400" />
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Live Score
            </span>
            <span className="text-base font-extrabold text-white">
              {liveScore} <span className="text-xs font-medium text-slate-400">/ 100</span>
            </span>
          </div>
        </div>
      </div>

      {/* Preset Command Pills */}
      <div className="mt-6 flex flex-wrap gap-2">
        {REVISION_PRESETS.map((item) => {
          const active = item.id === selectedId;
          const done = appliedIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? "border-indigo-400/50 bg-indigo-500/20 text-white"
                  : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]"
              }`}
            >
              {done ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
              )}
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.85fr)]">
        {/* Left: Interactive Diff Workbench */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#070b16] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
            <div>
              <span className="text-[10.5px] font-semibold uppercase tracking-wider text-indigo-300">
                Article AI Command · {preset.tag}
              </span>
              <p className="text-xs font-medium text-slate-200">&quot;{preset.prompt}&quot;</p>
            </div>

            <button
              type="button"
              onClick={() => toggleApply(preset.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                isApplied
                  ? "border border-white/15 bg-white/[0.05] text-slate-200 hover:bg-white/10"
                  : "bg-indigo-600 text-white hover:bg-indigo-500"
              }`}
            >
              {isApplied ? (
                <>
                  <RotateCcw className="h-3.5 w-3.5" /> Revert Diff
                </>
              ) : (
                <>
                  <Check className="h-3.5 w-3.5" /> Apply Revision (+{preset.scoreDelta})
                </>
              )}
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {!isApplied && (
              <div className="rounded-xl border border-rose-500/20 bg-rose-500/[0.06] p-3.5">
                <div className="mb-1.5 flex items-center justify-between text-[10.5px] font-semibold text-rose-300">
                  <span>Original Draft</span>
                  <span>{preset.readabilityBefore}</span>
                </div>
                <p className="text-xs leading-relaxed text-rose-100/80 line-through">
                  {preset.before}
                </p>
              </div>
            )}

            <div
              className={`rounded-xl border p-3.5 transition-all ${
                isApplied
                  ? "border-emerald-400/40 bg-emerald-500/[0.11]"
                  : "border-emerald-500/25 bg-emerald-500/[0.06]"
              }`}
            >
              <div className="mb-1.5 flex items-center justify-between text-[10.5px] font-semibold text-emerald-300">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {isApplied ? "Applied to Live Article" : "Suggested Grounded Rewrite"}
                </span>
                <span>{preset.readabilityAfter}</span>
              </div>
              <p className="text-xs leading-relaxed text-emerald-50">{preset.after}</p>
            </div>
          </div>
        </div>

        {/* Right: Quality Signal Telemetry */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0e1529] p-5">
          <div>
            <h3 className="text-sm font-bold text-white">Live Quality Signals</h3>
            <p className="mt-1 text-xs text-slate-400">
              Every edit recalculates readability, entity density, and link coverage in real time.
            </p>

            <div className="mt-4 space-y-3.5">
              {[
                {
                  icon: BookOpen,
                  label: "Readability Clarity",
                  value: appliedIds.includes("readability") ? "Grade 7 · Optimal" : "Grade 10 · Fair",
                  pct: appliedIds.includes("readability") ? 96 : 72,
                },
                {
                  icon: Sparkles,
                  label: "AI Overview Answer Density",
                  value: appliedIds.includes("aio") ? "94% · Ready" : "76% · Needs Lead",
                  pct: appliedIds.includes("aio") ? 94 : 76,
                },
                {
                  icon: Link2,
                  label: "Verified Internal Links",
                  value: appliedIds.includes("links") ? "6 / 6 Mapped" : "3 / 6 Mapped",
                  pct: appliedIds.includes("links") ? 100 : 58,
                },
              ].map((metric) => {
                const Icon = metric.icon;
                return (
                  <div key={metric.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-200">
                        <Icon className="h-3.5 w-3.5 text-indigo-300" />
                        {metric.label}
                      </span>
                      <span className="font-semibold text-emerald-300">{metric.value}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-500"
                        style={{ width: `${metric.pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="mt-5 rounded-xl border border-white/[0.07] bg-[#080d1a] px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-400">
            Click all 3 presets above to see how surgical Article AI edits take a draft from{" "}
            <strong className="text-slate-200">74</strong> to{" "}
            <strong className="text-emerald-300">98 / 100</strong> without losing your voice.
          </p>
        </div>
      </div>
    </section>
  );
}
