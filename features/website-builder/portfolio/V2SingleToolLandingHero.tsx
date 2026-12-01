"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { AuthenticToolKpiStrip } from "../tools/AuthenticToolKpiStrip";
import type { ToolTransferKpiStat } from "../tools/authentic-tool-transfer-config";
import styles from "./tool-landing-workspace.module.css";

export interface V2SingleToolFaq {
  question: string;
  answer: string;
}

export interface V2SingleToolLandingHeroProps {
  /** Single-string H1 title (prevents missing-space JSX bugs) */
  h1Title: string;
  subtitle: string;
  /** Optional authentic 4-stat KPI strip mirroring `/tools/[slug]` */
  kpiStats?: ToolTransferKpiStat[];
  /** Optional back breadcrumb when opened from a Multi-Tool Directory */
  backLabel?: string;
  onBack?: () => void;
  sampleLabel?: string;
  onSelectSample?: () => void;
  /** Live interactive tool widget rendered overlapping the hero fold */
  children: ReactNode;
  /** Optional clean below-the-fold FAQ accordion */
  faqs?: V2SingleToolFaq[];
}

export function V2SingleToolLandingHero({
  h1Title,
  subtitle,
  kpiStats,
  backLabel,
  onBack,
  sampleLabel,
  onSelectSample,
  children,
  faqs,
}: V2SingleToolLandingHeroProps) {
  const [sampleReady, setSampleReady] = useState(false);
  useEffect(() => setSampleReady(true), []);

  const validFaqs = (faqs ?? []).filter(
    (f) => f.question.trim().length > 0 && f.answer.trim().length > 0
  );

  return (
    <div className="w-full bg-white dark:bg-[#14171D]">
      {/* Matte Charcoal Compact Hero Band */}
      <section className="w-full bg-[#14171D] px-4 pt-5 pb-12 text-white sm:px-8 sm:pt-8 sm:pb-16">
        <div className="mx-auto max-w-4xl">
          {backLabel && onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{backLabel}</span>
            </button>
          ) : null}

          <h1 className="break-words text-[clamp(1.375rem,4.5vw,2.25rem)] font-semibold leading-tight tracking-[-0.02em] text-white [text-wrap:balance]">
            {h1Title}
          </h1>
          {subtitle ? (
            <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-slate-300 sm:text-base [text-wrap:pretty]">
              {subtitle}
            </p>
          ) : null}
        </div>
      </section>

      <section className="relative mx-auto -mt-6 max-w-4xl px-3 pb-8 sm:-mt-9 sm:px-8">
        <div className={`${styles.workspace} rounded-xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#181C24]`}>
          {sampleLabel && onSelectSample && (
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-b border-slate-200 px-3 py-1.5 dark:border-white/10 sm:px-5">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Try a sample:</span>
              <button
                type="button"
                onClick={onSelectSample}
                disabled={!sampleReady}
                className="min-h-8 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-left text-xs font-medium text-slate-700 hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/15 dark:bg-[#14171D] dark:text-slate-200 dark:hover:border-[#8BA3FF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4F6BFF] disabled:opacity-50"
              >
                {sampleLabel}
              </button>
            </div>
          )}
          {kpiStats && kpiStats.length > 0 ? (
            <div className="px-3 pt-4 sm:px-6 sm:pt-5">
              <AuthenticToolKpiStrip stats={kpiStats} />
            </div>
          ) : null}
          {children}
        </div>

        {/* Clean Below-the-Fold FAQ Accordion */}
        {validFaqs.length > 0 ? (
          <div className="mt-10 border-t border-slate-200 pt-8 dark:border-white/[0.08]">
            <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Frequently Asked Questions
            </h2>
            <div className="mt-4 divide-y divide-slate-200 dark:divide-white/[0.08]">
              {validFaqs.map((faq, idx) => (
                <details key={idx} className="group py-3.5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-slate-900 dark:text-slate-100">
                    <span>{faq.question}</span>
                    <span className="text-slate-400 transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
