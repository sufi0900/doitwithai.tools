"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Copy,
  Layers3,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Wand2,
} from "lucide-react";
import type {
  PromptShowcaseItem,
  PromptShowcaseSummary,
} from "@/features/prompts/prompt-showcase-data";

const AUTO_CYCLE_MS = 10500;
const TYPE_CHARS_PER_TICK = 2;
const TYPE_TICK_MS = 28;

interface PromptSegment {
  text: string;
  isVar: boolean;
  isFilled: boolean;
}

function buildPromptSegments(
  template: string,
  values: Record<string, string>,
  showValues: boolean,
): { segments: PromptSegment[]; totalChars: number } {
  const parts = template.split(/(\{\{[^}]+\}\})/g);
  const segments: PromptSegment[] = [];
  let totalChars = 0;

  for (const part of parts) {
    if (!part) continue;
    const match = part.match(/^\{\{([^}]+)\}\}$/);
    if (!match) {
      segments.push({ text: part, isVar: false, isFilled: false });
      totalChars += part.length;
    } else {
      const key = match[1].trim();
      const filled = (values[key] || "").trim();
      const isFilled = Boolean(showValues && filled);
      const display = isFilled ? filled : `{{${key}}}`;
      segments.push({ text: display, isVar: true, isFilled });
      totalChars += display.length;
    }
  }

  return { segments, totalChars };
}

function renderTypedPrompt(
  segments: PromptSegment[],
  visibleChars: number,
  isTyping: boolean,
) {
  let remaining = visibleChars;
  const nodes: React.ReactNode[] = [];

  for (let i = 0; i < segments.length; i += 1) {
    if (remaining <= 0) break;
    const seg = segments[i];
    const slice =
      remaining >= seg.text.length ? seg.text : seg.text.slice(0, remaining);
    remaining -= slice.length;

    if (!seg.isVar) {
      nodes.push(<React.Fragment key={i}>{slice}</React.Fragment>);
    } else {
      nodes.push(
        <span
          key={i}
          className={`rounded px-1 py-0.5 font-medium transition-colors ${
            seg.isFilled
              ? "bg-[#5271FF]/15 text-[#3B5BDB] dark:bg-[#5271FF]/25 dark:text-[#A5BDFF]"
              : "bg-slate-200/80 font-mono text-[12px] text-slate-800 dark:bg-white/10 dark:text-slate-200"
          }`}
        >
          {slice}
        </span>,
      );
    }
  }

  if (isTyping) {
    nodes.push(
      <span
        key="typing-cursor"
        aria-hidden="true"
        className="ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[2px] animate-pulse rounded-full bg-[#5271FF]"
      />,
    );
  }

  return nodes;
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
    () => summary.libraries.slice(0, 4),
    [summary.libraries],
  );
  const [activeId, setActiveId] = useState<string>(
    featured[0]?.id || summary.libraries[0]?.id || "",
  );
  const [showFilledValues, setShowFilledValues] = useState(true);
  const [customValues, setCustomValues] = useState<
    Record<string, Record<string, string>>
  >({});
  const [copied, setCopied] = useState(false);

  // Auto-cycling & smooth writing effect state
  const [autoPlay, setAutoPlay] = useState(true);
  const [isPausedByInteraction, setIsPausedByInteraction] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [typedChars, setTypedChars] = useState<number>(99999);
  const [cycleProgress, setCycleProgress] = useState<number>(0);
  const skipTypewriterRef = useRef(false);

  const activeItem: PromptShowcaseItem | undefined = useMemo(
    () =>
      summary.libraries.find((lib) => lib.id === activeId) ||
      featured[0] ||
      summary.libraries[0],
    [summary.libraries, featured, activeId],
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const activeValues: Record<string, string> = useMemo(
    () => ({
      ...(activeItem?.example || {}),
      ...(activeItem ? customValues[activeItem.id] || {} : {}),
    }),
    [activeItem, customValues],
  );

  const { segments, totalChars } = useMemo(() => {
    if (!activeItem) return { segments: [], totalChars: 0 };
    return buildPromptSegments(
      activeItem.template,
      activeValues,
      showFilledValues,
    );
  }, [activeItem, activeValues, showFilledValues]);

  // Smooth fast writing/typewriter effect whenever active prompt switches
  useEffect(() => {
    if (!activeItem) return;
    if (reducedMotion || skipTypewriterRef.current) {
      skipTypewriterRef.current = false;
      setTypedChars(totalChars);
      return;
    }

    setTypedChars(0);
    let current = 0;
    const timer = window.setInterval(() => {
      current = Math.min(totalChars, current + TYPE_CHARS_PER_TICK);
      setTypedChars(current);
      if (current >= totalChars) {
        window.clearInterval(timer);
      }
    }, TYPE_TICK_MS);

    return () => window.clearInterval(timer);
  }, [activeItem?.id, reducedMotion]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep typedChars synced when user edits variables inline
  useEffect(() => {
    if (skipTypewriterRef.current) {
      skipTypewriterRef.current = false;
      setTypedChars(totalChars);
    }
  }, [totalChars]);

  // Infinite smooth auto-cycling across featured prompt libraries
  useEffect(() => {
    if (
      !autoPlay ||
      isPausedByInteraction ||
      reducedMotion ||
      featured.length <= 1
    ) {
      setCycleProgress(0);
      return;
    }

    const start = Date.now();
    const tick = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, (elapsed / AUTO_CYCLE_MS) * 100);
      setCycleProgress(pct);
      if (elapsed >= AUTO_CYCLE_MS) {
        window.clearInterval(tick);
        setActiveId((prevId) => {
          const idx = featured.findIndex((item) => item.id === prevId);
          const nextIdx = idx === -1 ? 0 : (idx + 1) % featured.length;
          return featured[nextIdx].id;
        });
        setCopied(false);
      }
    }, 80);

    return () => window.clearInterval(tick);
  }, [activeId, autoPlay, isPausedByInteraction, reducedMotion, featured]);

  if (!activeItem) return null;

  const hasCustomEdits = Boolean(
    customValues[activeItem.id] &&
      Object.keys(customValues[activeItem.id]).length > 0,
  );
  const isTyping = !reducedMotion && typedChars < totalChars;

  const handleSelectLibrary = (id: string) => {
    skipTypewriterRef.current = false;
    setActiveId(id);
    setCopied(false);
    setCycleProgress(0);
  };

  const handleFieldChange = (field: string, value: string) => {
    skipTypewriterRef.current = true;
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
    skipTypewriterRef.current = true;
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
      className="relative overflow-hidden rounded-[24px] border border-slate-300/80 bg-white p-5 shadow-[0_18px_46px_-18px_rgba(15,23,42,0.14),0_2px_10px_-2px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/[0.03] dark:border-slate-800 dark:bg-[#111827] dark:shadow-none sm:p-8"
    >
      {/* Subtle ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#5271FF]/10 blur-3xl dark:bg-[#5271FF]/15"
      />

      <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.12fr)] lg:items-start">
        {/* Left Column: Value Proposition & Dynamic Stats */}
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#4A6CF7] dark:text-[#93B4FF]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#5271FF] opacity-65" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#5271FF]" />
            </span>
            {summary.totalPrompts}+ Customizable Prompts ·{" "}
            {summary.totalLibraries} Libraries
          </span>

          <h2
            id="prompt-vault-heading"
            className="mt-3.5 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
          >
            Want hands-on control? Customize{" "}
            <span className="text-[#5271FF]">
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
                  Continuously expanding vault ({summary.totalPrompts} live
                  today)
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
              className="inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-[#5271FF]/25 transition hover:bg-[#3B5BDB]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Browse All {summary.totalPrompts}+ Prompts</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href={activeItem.href}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300/90 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 transition hover:border-[#5271FF] hover:text-[#5271FF] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#8CA3FF] dark:hover:text-[#93B4FF]"
            >
              <span>Open {activeItem.shortTitle}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Right Column: Auto-Cycling + Interactive Prompt Customizer with Live Writing Effect */}
        <div
          onMouseEnter={() => setIsPausedByInteraction(true)}
          onMouseLeave={() => setIsPausedByInteraction(false)}
          onFocusCapture={() => setIsPausedByInteraction(true)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setIsPausedByInteraction(false);
            }
          }}
          className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-[#0B1120] sm:p-5"
        >
          {/* Featured Tabs + Auto-Cycle Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="Featured prompt libraries"
              className="flex flex-wrap gap-1.5"
            >
              {featured.map((item) => {
                const isActive = item.id === activeItem.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectLibrary(item.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all duration-200 ${
                      isActive
                        ? "border-[#5271FF] bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/20"
                        : "border-slate-200/90 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-white"
                    }`}
                  >
                    <span>{item.shortTitle}</span>
                  </button>
                );
              })}
            </div>

            {!reducedMotion && (
              <button
                type="button"
                onClick={() => setAutoPlay((v) => !v)}
                aria-label={
                  autoPlay ? "Pause auto-switching prompts" : "Resume auto-switching prompts"
                }
                title={autoPlay ? "Pause auto-switch" : "Resume auto-switch"}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200/90 bg-white text-slate-500 transition hover:border-[#5271FF]/50 hover:text-[#5271FF] dark:border-slate-800 dark:bg-[#111827] dark:text-slate-400 dark:hover:text-[#93B4FF]"
              >
                {autoPlay ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              </button>
            )}
          </div>

          {/* Streamlined Prompt Card with Top Auto-Cycle Progress Bar */}
          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-sm transition-all duration-300 dark:border-white/[0.08] dark:bg-[#111827]">
            {/* Subtle Live Cycle Progress Line */}
            <div
              aria-hidden="true"
              className="h-[2px] w-full bg-slate-100 dark:bg-white/[0.05]"
            >
              <div
                className="h-full bg-gradient-to-r from-[#5271FF] to-[#38BDF8] transition-[width] duration-100 ease-linear"
                style={{
                  width:
                    autoPlay && !isPausedByInteraction && !reducedMotion
                      ? `${cycleProgress}%`
                      : "0%",
                }}
              />
            </div>

            {/* Minimal Header */}
            <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 px-4 py-3 dark:border-white/[0.07]">
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                  {activeItem.shortTitle}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {activeItem.promptCount} customizable prompts
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    skipTypewriterRef.current = true;
                    setShowFilledValues((v) => !v);
                  }}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-[#5271FF]/60 hover:text-[#5271FF] dark:border-white/10 dark:bg-slate-900 dark:text-slate-300"
                >
                  {showFilledValues ? "Show {{Slots}}" : "Fill Example"}
                </button>
                {hasCustomEdits && (
                  <button
                    type="button"
                    onClick={handleResetFields}
                    title="Reset custom inputs"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-500 transition hover:text-slate-800 dark:border-white/10 dark:bg-slate-900 dark:text-slate-400"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>

            {/* Spacious 2-Input Variable Strip */}
            <div className="grid grid-cols-1 gap-3 border-b border-slate-200/70 bg-slate-50/50 px-4 py-3.5 dark:border-white/[0.06] dark:bg-slate-950/35 sm:grid-cols-2">
              {activeItem.inputs.slice(0, 2).map((field) => (
                <label key={`${activeItem.id}-${field}`} className="block">
                  <span className="block font-mono text-[11.5px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {field}
                  </span>
                  <input
                    type="text"
                    value={activeValues[field] ?? ""}
                    onChange={(e) => handleFieldChange(field, e.target.value)}
                    placeholder={`Enter ${field.toLowerCase()}...`}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#5271FF] focus:outline-none dark:border-white/10 dark:bg-[#0D1422] dark:text-white"
                  />
                </label>
              ))}
            </div>

            {/* Smooth Typewriter / Writing-Effect Prompt Preview */}
            <div className="min-h-[124px] px-4 py-4 sm:px-5">
              <p className="text-[13.5px] leading-7 text-slate-700 dark:text-slate-200">
                {renderTypedPrompt(segments, typedChars, isTyping)}
              </p>
            </div>

            {/* Clean Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/60 px-4 py-3 dark:border-white/[0.07] dark:bg-white/[0.02]">
              <button
                type="button"
                onClick={() => void handleCopyPrompt()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#5271FF] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#3B5BDB]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-200" />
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
                href={activeItem.href}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#5271FF] transition hover:underline dark:text-[#93B4FF]"
              >
                <span>See all {activeItem.promptCount} prompts</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Interactive Strip: All Published Prompt Libraries */}
      <div className="relative mt-6 border-t border-slate-200/80 pt-5 dark:border-white/[0.08]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
            Click any library to preview ({summary.totalLibraries} live ·{" "}
            {summary.totalPrompts} prompts)
          </p>
          <Link
            href="/prompts"
            className="text-xs font-semibold text-[#5271FF] hover:underline dark:text-[#93B4FF]"
          >
            View full workbench →
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          {summary.libraries.map((lib) => {
            const isSelected = lib.id === activeItem.id;
            return (
              <button
                key={lib.id}
                type="button"
                onClick={() => handleSelectLibrary(lib.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                  isSelected
                    ? "border-[#5271FF] bg-[#5271FF]/10 text-[#3B5BDB] dark:border-[#7C9BFF]/60 dark:bg-[#5271FF]/20 dark:text-[#93B4FF]"
                    : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-white dark:border-white/[0.08] dark:bg-slate-900/60 dark:text-slate-300 dark:hover:border-slate-700"
                }`}
              >
                <span>{lib.shortTitle}</span>
                <span className="rounded bg-white px-1.5 py-0.5 text-[11.5px] font-bold tabular-nums text-slate-500 shadow-sm dark:bg-white/10 dark:text-slate-300">
                  {lib.promptCount}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
