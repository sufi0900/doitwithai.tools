"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, ExternalLink, Sparkles } from "lucide-react";

export interface DirectAnswerAnalysis {
  excerpt: string;
  wordCount: number;
  status: "optimal" | "too-short" | "too-long";
  guidance: string;
}

/**
 * Extracts the best lead Direct Answer paragraph for AI Overview / Perplexity
 * citation readiness checks (ideal window: 35-65 words).
 */
export function extractDirectAnswerCandidate(
  articleText: string,
  fallbackSummary = "",
): DirectAnswerAnalysis {
  const plain = articleText
    .replace(/<[^>]+>/g, "\n")
    .replace(/^#+\s.*$/gm, "")
    .trim();

  const paragraphs = plain
    .split(/\n{2,}/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter((p) => p.length >= 30);

  const excerpt = paragraphs[0] || fallbackSummary.trim() || "Add a crisp 40–60 word opening answer below your H1 so AI engines can quote your page directly.";
  const wordCount = excerpt.split(/\s+/).filter(Boolean).length;

  if (wordCount >= 35 && wordCount <= 65) {
    return {
      excerpt,
      wordCount,
      status: "optimal",
      guidance: "Optimal 35–65 word window for Google AI Overviews & Perplexity extraction.",
    };
  }
  if (wordCount < 35) {
    return {
      excerpt,
      wordCount,
      status: "too-short",
      guidance: "Slightly brief — expand to 40–55 words with a concrete definition and mechanism.",
    };
  }
  return {
    excerpt: `${excerpt.split(/\s+/).slice(0, 62).join(" ")}...`,
    wordCount,
    status: "too-long",
    guidance: "Lead paragraph is long — tighten the first answer block to ~45–60 words for clean citation.",
  };
}

export function AiCitationSnippetPreview({
  articleTitle,
  articleText,
  metaDescription = "",
  domainLabel = "doitwithai.tools",
  slug = "ai-seo-guide",
  className = "",
}: {
  articleTitle: string;
  articleText: string;
  metaDescription?: string;
  domainLabel?: string;
  slug?: string;
  className?: string;
}) {
  const [engine, setEngine] = useState<"ai-overview" | "perplexity" | "chatgpt">("ai-overview");

  const analysis = useMemo(
    () => extractDirectAnswerCandidate(articleText, metaDescription),
    [articleText, metaDescription],
  );

  return (
    <section
      data-testid="ai-citation-snippet-preview"
      className={`rounded-2xl border border-slate-200 bg-white p-5 text-xs text-slate-900 dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-100 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#3B5BDB] dark:text-[#7892FF]" aria-hidden />
          <h3 className="text-sm font-bold">AI Search Citation Preview (AEO / GEO)</h3>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-[11px] dark:border-white/10 dark:bg-[#101319]">
          {(
            [
              ["ai-overview", "Google AI Overview"],
              ["perplexity", "Perplexity"],
              ["chatgpt", "ChatGPT Search"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setEngine(id)}
              className={`rounded-md px-2.5 py-1 font-semibold transition ${
                engine === id
                  ? "bg-[#3B5BDB] text-white"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/[0.08] dark:bg-[#101319]">
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#3B5BDB] dark:text-[#7892FF]">
          <span>
            {engine === "ai-overview"
              ? "AI Overview · Cited Answer"
              : engine === "perplexity"
                ? "Perplexity · Source [1]"
                : "ChatGPT Search · Inline Citation"}
          </span>
          <span className="tabular-nums text-slate-500 dark:text-slate-400">
            {analysis.wordCount} words
          </span>
        </div>

        <p className="mt-2.5 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
          {analysis.excerpt}{" "}
          <span className="inline-flex items-center rounded bg-[#3B5BDB]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#3B5BDB] dark:text-[#93C5FD]">
            {engine === "perplexity" ? "[1]" : domainLabel}
          </span>
        </p>

        <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-white/[0.08] dark:bg-[#181C24]">
          <div className="min-w-0">
            <div className="truncate font-semibold text-slate-900 dark:text-white">
              {articleTitle || "Untitled Guide"}
            </div>
            <div className="truncate text-[10px] text-slate-500 dark:text-slate-400">
              https://{domainLabel}/{slug}
            </div>
          </div>
          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden />
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-[11px]">
        <CheckCircle2
          className={`h-3.5 w-3.5 shrink-0 ${
            analysis.status === "optimal"
              ? "text-emerald-500"
              : "text-amber-500"
          }`}
          aria-hidden
        />
        <span className="text-slate-600 dark:text-slate-300">{analysis.guidance}</span>
      </div>
    </section>
  );
}
