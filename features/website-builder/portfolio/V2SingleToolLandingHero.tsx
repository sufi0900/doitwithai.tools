"use client";

import React from "react";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export interface V2SingleToolFaq {
  question: string;
  answer: string;
}

export interface V2SingleToolLandingHeroProps {
  /** Single-string H1 title (prevents missing-space JSX bugs) */
  h1Title: string;
  subtitle: string;
  /** Optional back breadcrumb when opened from a Multi-Tool Directory */
  backLabel?: string;
  onBack?: () => void;
  /** Clickable instant-try sample presets for 0-second TTFV */
  samplePresets?: string[];
  onSelectSample?: (preset: string) => void;
  /** Calm inline privacy reassurance right beside the widget */
  privacyNote?: string;
  /** Live interactive tool widget rendered overlapping the hero fold */
  children: React.ReactNode;
  /** Optional clean below-the-fold FAQ accordion */
  faqs?: V2SingleToolFaq[];
}

/**
 * Phase W3 — V2 Ahrefs / Squoosh Zero-Click Single-Tool Landing Hero.
 * - Matte charcoal (#14171D) compact top band with solid white single-string H1
 * - Crisp white/dark overlapping interactive widget card (-mt-10)
 * - Clickable sample presets for 0-second Time-to-First-Value
 * - Clean hairline FAQ section below the fold
 */
export function V2SingleToolLandingHero({
  h1Title,
  subtitle,
  backLabel,
  onBack,
  samplePresets,
  onSelectSample,
  privacyNote = "Runs instantly in your browser · No signup required",
  children,
  faqs,
}: V2SingleToolLandingHeroProps) {
  const validPresets = (samplePresets ?? []).filter((p) => p.trim().length > 0);
  const validFaqs = (faqs ?? []).filter(
    (f) => f.question.trim().length > 0 && f.answer.trim().length > 0
  );

  return (
    <div className="w-full">
      {/* Matte Charcoal Compact Hero Band */}
      <section className="w-full bg-[#14171D] px-5 pt-9 pb-20 text-white sm:px-8">
        <div className="mx-auto max-w-4xl">
          {backLabel && onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{backLabel}</span>
            </button>
          ) : null}

          <h1 className="text-3xl font-semibold tracking-[-0.02em] text-white sm:text-4xl [text-wrap:balance]">
            {h1Title}
          </h1>
          {subtitle ? (
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base [text-wrap:pretty]">
              {subtitle}
            </p>
          ) : null}
        </div>
      </section>

      {/* Overlapping Crisp Interactive Tool Card */}
      <section className="mx-auto -mt-12 max-w-4xl px-5 pb-10 sm:px-8">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-white/[0.08] dark:bg-[#181C24]">
          {/* Clickable 0-second TTFV sample presets bar */}
          {validPresets.length > 0 && onSelectSample ? (
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50/80 px-5 py-2.5 dark:border-white/[0.08] dark:bg-[#14171D]">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Try a sample:
              </span>
              {validPresets.slice(0, 3).map((preset, idx) => (
                <button
                  key={`${preset}-${idx}`}
                  type="button"
                  onClick={() => onSelectSample(preset)}
                  className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/10 dark:bg-[#181C24] dark:text-slate-300 dark:hover:border-[#4F6BFF] dark:hover:text-[#8BA3FF]"
                >
                  {preset}
                </button>
              ))}
            </div>
          ) : null}

          {/* Live interactive widget body */}
          <div className="p-5 sm:p-6">{children}</div>

          {/* Calm inline privacy reassurance */}
          {privacyNote ? (
            <div className="flex items-center gap-2 border-t border-slate-200 bg-slate-50/60 px-5 py-2.5 text-xs text-slate-500 dark:border-white/[0.08] dark:bg-[#14171D]/80 dark:text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
              <span>{privacyNote}</span>
            </div>
          ) : null}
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
