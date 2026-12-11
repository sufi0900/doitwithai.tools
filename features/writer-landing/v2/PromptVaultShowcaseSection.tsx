"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Layers3,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Wand2,
} from "lucide-react";
import type {
  PromptShowcaseItem,
  PromptShowcaseSummary,
} from "@/features/prompts/prompt-showcase-data";

function renderHighlightedPrompt(
  template: string,
  values: Record<string, string>,
  showValues: boolean,
) {
  const parts = template.split(/(\{\{[^}]+\}\})/g);
  return parts.map((part, idx) => {
    const match = part.match(/^\{\{([^}]+)\}\}$/);
    if (!match) {
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    }
    const key = match[1].trim();
    const filled = (values[key] || "").trim();
    const display = showValues && filled ? filled : `{{${key}}}`;
    return (
      <span
        key={idx}
        className={`mx-0.5 inline-block rounded-md border px-1.5 py-0.5 font-mono text-[11.5px] font-semibold transition-all duration-300 ${
          showValues && filled
            ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300"
            : "border-[#5271FF]/40 bg-[#5271FF]/15 text-[#3B5BDB] dark:border-[#7B96FF]/40 dark:bg-[#5271FF]/20 dark:text-[#A5BDFF]"
        }`}
      >
        {display}
      </span>
    );
  });
}

function buildCopyText(
  template: string,
  values: Record<string, string>,
  showValues: boolean,
): string {
  if (!showValues) return template;
  return template.replace(/\{\{([^}]+)\}\}/g, (raw, key: string) => {
    const filled = (values[key.trim()] || "").trim();
    return filled || raw;
  });
}

export function PromptVaultShowcaseSection({
  summary,
}: {
  summary: PromptShowcaseSummary;
}) {
  const featured = useMemo(
    () => summary.libraries.slice(0, 6),
    [summary.libraries],
  );
  const [activeId, setActiveId] = useState<string>(
    featured[0]?.id || summary.libraries[0]?.id || "",
  );
  const [paused, setPaused] = useState(false);
  const [showFilledValues, setShowFilledValues] = useState(true);
  const [customValues, setCustomValues] = useState<
    Record<string, Record<string, string>>
  >({});
  const [copied, setCopied] = useState(false);

  const activeItem: PromptShowcaseItem | undefined = useMemo(
    () =>
      summary.libraries.find((lib) => lib.id === activeId) ||
      featured[0] ||
      summary.libraries[0],
    [summary.libraries, featured, activeId],
  );

  // Gentle auto-cycle across the 6 featured libraries; pauses on hover, focus, or manual edit
  useEffect(() => {
    if (paused || featured.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveId((prev) => {
        const idx = featured.findIndex((item) => item.id === prev);
        const nextIdx = idx === -1 ? 0 : (idx + 1) % featured.length;
        return featured[nextIdx].id;
      });
    }, 5500);
    return () => window.clearInterval(timer);
  }, [paused, featured]);

  useEffect(() => {
    setCopied(false);
  }, [activeId]);

  if (!activeItem) return null;

  const activeValues: Record<string, string> = {
    ...activeItem.example,
    ...(customValues[activeItem.id] || {}),
  };

  const hasCustomEdits = Boolean(
    customValues[activeItem.id] &&
      Object.keys(customValues[activeItem.id]).length > 0,
  );

  const handleFieldChange = (field: string, value: string) => {
    setPaused(true);
    setShowFilledValues(true);
    setCustomValues((prev) => ({
      ...prev,
      [activeItem.id]: {
        ...(prev[activeItem.id] || {}),
        [field]: value,
      },
    }));
  };

  const handleResetFields = () => {
    setCustomValues((prev) => {
      const next = { ...prev };
      delete next[activeItem.id];
      return next;
    });
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(
        buildCopyText(activeItem.template, activeValues, showFilledValues),
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      aria-labelledby="prompt-vault-heading"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative overflow-hidden rounded-[24px] border border-slate-300/80 bg-white p-5 shadow-[0_18px_46px_-18px_rgba(15,23,42,0.14),0_2px_10px_-2px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/[0.03] dark:border-slate-800 dark:bg-[#111827] dark:shadow-none sm:p-8"
    >
      {/* Subtle ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#5271FF]/10 blur-3xl dark:bg-[#5271FF]/15"
      />

      <div className="relative grid grid-cols-1 gap-7 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.18fr)] lg:items-start">
        {/* Left Column: Value Proposition & Dynamic Stats */}
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#4A6CF7] dark:text-[#93B4FF]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#5271FF] opacity-65" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#5271FF]" />
            </span>
            {summary.totalPrompts}+ Customizable Prompts · {summary.totalLibraries} Libraries
          </span>

          <h2
            id="prompt-vault-heading"
            className="mt-3.5 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
          >
            Want hands-on control? Customize{" "}
            <span className="text-[#4A6CF7] dark:text-[#7C9BFF]">
              {summary.totalPrompts}+ SEO &amp; content prompts
            </span>
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Studio automates the heavy lifting, and whenever you want custom
            direction—for Author Prompts, Article AI edits, repurposing, or
            external LLMs—plug into our living library of variable-driven
            prompts.
          </p>

          {/* 3 Compact Value Pillars */}
          <div className="mt-5 space-y-2.5">
            <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-white/[0.07] dark:bg-slate-900/60">
              <SlidersHorizontal className="mt-0.5 h-4 w-4 shrink-0 text-[#5271FF]" />
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  Live {`{{variable}}`} brief injection
                </p>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  Fill your topic, audience, or proof once—every prompt in the
                  guide updates automatically for 1-click copy.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-white/[0.07] dark:bg-slate-900/60">
              <Wand2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  Built for Studio Author Prompts &amp; Article AI
                </p>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  Every template includes E-E-A-T guardrails and pairs directly
                  with our companion SEO, writing, and visual studios.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-white/[0.07] dark:bg-slate-900/60">
              <Layers3 className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  Continuously expanding vault ({summary.totalPrompts} live today)
                </p>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  New workflow packs and prompts roll out across all{" "}
                  {summary.totalLibraries} guides—free to customize and reuse.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/prompts"
              className="inline-flex items-center gap-2 rounded-xl bg-[#4A6CF7] px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-[#4A6CF7]/25 transition hover:bg-[#3B5BDB]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Browse All {summary.totalPrompts}+ Prompts</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href={activeItem.href}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300/90 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 transition hover:border-[#4A6CF7] hover:text-[#4A6CF7] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#7C9BFF] dark:hover:text-[#93B4FF]"
            >
              <span>Open {activeItem.shortTitle}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Right Column: Live Interactive Animated Prompt Builder Preview */}
        <div className="rounded-2xl border border-slate-200/90 bg-slate-50/80 p-4 dark:border-white/[0.08] dark:bg-[#0B1120] sm:p-5">
          {/* Interactive Featured Library Switcher */}
          <div className="flex flex-wrap items-center gap-1.5">
            {featured.map((item) => {
              const isActive = item.id === activeItem.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveId(item.id);
                    setPaused(true);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-all ${
                    isActive
                      ? "border-[#5271FF] bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
                      : "border-slate-300/80 bg-white text-slate-700 hover:border-[#5271FF]/50 hover:text-[#3B5BDB] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-[#93B4FF]"
                  }`}
                >
                  <span>{item.shortTitle}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-400"
                    }`}
                  >
                    {item.promptCount}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Live Prompt Card */}
          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-white/[0.08] dark:bg-[#111827]">
            {/* Card Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-slate-50/70 px-4 py-2.5 dark:border-white/[0.07] dark:bg-white/[0.02]">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Live Prompt Customizer · {activeItem.categoryLabel}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowFilledValues((v) => !v)}
                  className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10.5px] font-semibold text-slate-600 transition hover:border-[#5271FF] hover:text-[#4A6CF7] dark:border-white/10 dark:bg-slate-900 dark:text-slate-300"
                >
                  {showFilledValues ? "Show {{Slots}}" : "Fill Example"}
                </button>
                {hasCustomEdits && (
                  <button
                    type="button"
                    onClick={handleResetFields}
                    title="Reset custom inputs"
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10.5px] font-semibold text-slate-500 transition hover:text-slate-800 dark:border-white/10 dark:bg-slate-900 dark:text-slate-400"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* Editable Variable Pills */}
            <div className="grid grid-cols-1 gap-2 border-b border-slate-200/70 bg-slate-50/40 px-4 py-3 dark:border-white/[0.06] dark:bg-slate-950/30 sm:grid-cols-3">
              {activeItem.inputs.slice(0, 3).map((field) => (
                <label key={`${activeItem.id}-${field}`} className="block">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {`{{${field}}}`}
                  </span>
                  <input
                    type="text"
                    value={activeValues[field] ?? ""}
                    onFocus={() => setPaused(true)}
                    onChange={(e) => handleFieldChange(field, e.target.value)}
                    placeholder={`Enter ${field.toLowerCase()}...`}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#5271FF] focus:outline-none dark:border-white/10 dark:bg-[#0D1422] dark:text-white"
                  />
                </label>
              ))}
            </div>

            {/* Rendered Live Prompt */}
            <div className="px-4 py-4">
              <p className="text-[13px] leading-7 text-slate-800 dark:text-slate-200">
                {renderHighlightedPrompt(
                  activeItem.template,
                  activeValues,
                  showFilledValues,
                )}
              </p>

              {/* Guardrail Checks */}
              {activeItem.checks.length > 0 && (
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {activeItem.checks.slice(0, 3).map((chk, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[10.5px] font-medium text-slate-600 dark:bg-white/[0.06] dark:text-slate-300"
                    >
                      <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                      {chk}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Card Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 bg-slate-50/70 px-4 py-2.5 dark:border-white/[0.07] dark:bg-white/[0.02]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyPrompt()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-[11.5px] font-semibold text-white transition hover:bg-[#4A6CF7] dark:bg-[#4A6CF7] dark:hover:bg-[#3B5BDB]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-300" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Prompt</span>
                    </>
                  )}
                </button>
                <Link
                  href={activeItem.tool.href}
                  className="hidden text-[11px] font-semibold text-slate-500 transition hover:text-[#4A6CF7] dark:text-slate-400 dark:hover:text-[#93B4FF] sm:inline-flex sm:items-center sm:gap-1"
                >
                  <span>Pairs with {activeItem.tool.name}</span>
                </Link>
              </div>

              <Link
                href={activeItem.href}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#4A6CF7] transition hover:underline dark:text-[#93B4FF]"
              >
                <span>See all {activeItem.promptCount} prompts</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Dynamic Strip: All Published Prompt Libraries */}
      <div className="relative mt-6 border-t border-slate-200/80 pt-5 dark:border-white/[0.08]">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
            All {summary.totalLibraries} Live Prompt Libraries ({summary.totalPrompts} total prompts)
          </p>
          <Link
            href="/prompts"
            className="text-xs font-semibold text-[#4A6CF7] hover:underline dark:text-[#93B4FF]"
          >
            View full workbench →
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          {summary.libraries.map((lib) => {
            const isSelected = lib.id === activeItem.id;
            return (
              <Link
                key={lib.id}
                href={lib.href}
                onMouseEnter={() => {
                  setActiveId(lib.id);
                  setPaused(true);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                  isSelected
                    ? "border-[#5271FF]/60 bg-[#5271FF]/10 text-[#3B5BDB] dark:border-[#7C9BFF]/50 dark:bg-[#5271FF]/15 dark:text-[#93B4FF]"
                    : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-[#5271FF]/40 hover:bg-white dark:border-white/[0.08] dark:bg-slate-900/60 dark:text-slate-300 dark:hover:border-[#7C9BFF]/40"
                }`}
              >
                <span>{lib.shortTitle}</span>
                <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-slate-500 shadow-sm dark:bg-white/10 dark:text-slate-300">
                  {lib.promptCount}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
