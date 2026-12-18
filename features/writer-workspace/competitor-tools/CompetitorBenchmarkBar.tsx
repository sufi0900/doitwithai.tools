"use client";

import React, { useMemo, useState } from "react";
import { BarChart3, CheckCircle2, Loader2, Sparkles, X } from "lucide-react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { invalidateStudioQuotaCache } from "@/lib/billing/use-studio-quota";
import {
  computeSerpBenchmarkComparison,
  type MissingTermsSuggestion,
  type SerpBenchmarkInput,
} from "./serp-benchmark";

export function CompetitorBenchmarkBar({
  articleTitle,
  currentExcerpt,
  missingTerms,
  benchmarkInput,
  onInsertBlock,
  className = "",
}: {
  articleTitle: string;
  currentExcerpt?: string;
  missingTerms: string[];
  benchmarkInput: SerpBenchmarkInput;
  onInsertBlock?: (suggestion: MissingTermsSuggestion) => void;
  className?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestion, setSuggestion] = useState<MissingTermsSuggestion | null>(null);

  const report = useMemo(
    () => computeSerpBenchmarkComparison(benchmarkInput),
    [benchmarkInput],
  );

  const topMissing = useMemo(
    () => missingTerms.map((t) => t.trim()).filter(Boolean).slice(0, 5),
    [missingTerms],
  );

  const handleGenerateFix = async () => {
    if (topMissing.length === 0 || loading) return;
    setLoading(true);
    setError(null);
    try {
      const response = await authorizedWebsiteFetch("/api/writer-workspace/fix-missing-terms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          articleTitle,
          currentExcerpt,
          missingTerms: topMissing,
        }),
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        suggestion?: MissingTermsSuggestion;
      };
      if (!response.ok || !payload.ok || !payload.suggestion) {
        invalidateStudioQuotaCache();
        setError(payload.error || "Could not draft NLP term insertion.");
        return;
      }
      invalidateStudioQuotaCache();
      setSuggestion(payload.suggestion);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Network error generating NLP fix.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      data-testid="competitor-benchmark-bar"
      className={`rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-900 dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-100 ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-bold">
          <BarChart3 className="h-3.5 w-3.5 text-[#3B5BDB] dark:text-[#7892FF]" aria-hidden />
          <span>SERP Competitor Benchmark</span>
        </span>
        <span className="rounded bg-blue-500/10 px-2 py-0.5 text-[10px] font-bold text-[#3B5BDB] tabular-nums dark:text-[#7892FF]">
          {report.overallReadinessPct}% match
        </span>
      </div>

      <div className="mt-3 space-y-2.5">
        {report.metrics.map((metric) => {
          const barColor =
            metric.status === "ahead"
              ? "bg-emerald-500"
              : metric.status === "on-target"
                ? "bg-[#3B5BDB]"
                : "bg-amber-500";
          return (
            <div key={metric.id}>
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  {metric.label}
                </span>
                <span className="tabular-nums text-slate-500 dark:text-slate-400">
                  <strong className="text-slate-900 dark:text-white">
                    {metric.draftValue}
                    {metric.unit === "%" ? "%" : ""}
                  </strong>{" "}
                  / {metric.targetValue}
                  {metric.unit === "%" ? "%" : ""}
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
                <div
                  className={`h-full rounded-full transition-all ${barColor}`}
                  style={{ width: `${metric.fillPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
        {report.topPriorityFix}
      </p>

      {topMissing.length > 0 ? (
        <div className="mt-3 border-t border-slate-200 pt-3 dark:border-white/[0.08]">
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleGenerateFix()}
            className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3 text-[11px] font-semibold text-white transition hover:bg-[#324EC2] disabled:opacity-40"
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                <span>Weaving {topMissing.length} missing terms...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                <span>Fix {topMissing.length} Missing NLP Terms (1-Click)</span>
              </>
            )}
          </button>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="mt-2 text-[11px] font-medium text-rose-500">
          {error}
        </p>
      ) : null}

      {suggestion ? (
        <div className="mt-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3">
          <div className="flex items-start justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
              Ready to Insert ({suggestion.termsIncluded.length} terms)
            </span>
            <button
              type="button"
              onClick={() => setSuggestion(null)}
              aria-label="Dismiss NLP suggestion"
              className="text-slate-400 hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <pre className="mt-2 max-h-36 overflow-y-auto whitespace-pre-wrap font-sans text-[11px] leading-relaxed text-slate-700 dark:text-slate-200">
            {suggestion.markdownBlock}
          </pre>
          {onInsertBlock ? (
            <button
              type="button"
              onClick={() => {
                onInsertBlock(suggestion);
                setSuggestion(null);
              }}
              className="mt-2.5 inline-flex h-7 items-center rounded-md bg-emerald-600 px-3 text-[11px] font-semibold text-white hover:bg-emerald-700"
            >
              Insert into Draft
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
