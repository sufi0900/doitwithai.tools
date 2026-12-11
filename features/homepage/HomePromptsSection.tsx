"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, SlidersHorizontal, Terminal } from "lucide-react";
import type { PromptShowcaseSummary } from "@/features/prompts/prompt-showcase-data";

export default function HomePromptsSection({
  summary,
}: {
  summary: PromptShowcaseSummary;
}) {
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const categories = useMemo(() => {
    const counts = new Map<string, { label: string; count: number }>();
    for (const lib of summary.libraries) {
      const existing = counts.get(lib.category);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(lib.category, { label: lib.categoryLabel, count: 1 });
      }
    }
    return [
      { id: "all", label: "All libraries", count: summary.libraries.length },
      ...Array.from(counts.entries()).map(([id, meta]) => ({
        id,
        label: meta.label,
        count: meta.count,
      })),
    ];
  }, [summary.libraries]);

  const visibleGuides = useMemo(() => {
    const filtered =
      activeCategory === "all"
        ? summary.libraries
        : summary.libraries.filter((lib) => lib.category === activeCategory);
    return filtered.slice(0, 6);
  }, [summary.libraries, activeCategory]);

  if (summary.libraries.length === 0) return null;

  return (
    <section
      id="prompts"
      aria-labelledby="home-prompts-title"
      className="home-section border-y border-slate-200/70 bg-[#F8FAFF] dark:border-white/[0.06] dark:bg-[#0B1120]"
    >
      <div className="home-shell">
        <div className="home-section-head">
          <div>
            <p className="home-eyebrow">
              Prompt library · {summary.totalPrompts}+ customizable prompts
            </p>
            <h2 id="home-prompts-title" className="home-title">
              Variable-driven prompt packs for SEO, writing, and visual workflows
            </h2>
            <p className="home-description">
              Explore {summary.totalLibraries} interactive prompt libraries with
              live {`{{variable}}`} briefs, E-E-A-T guardrails, and 1-click
              copy—ready for Content Studio or any LLM.
            </p>
          </div>
          <Link className="home-text-link shrink-0" href="/prompts">
            Explore all {summary.totalPrompts}+ prompts{" "}
            <ArrowRight aria-hidden className="h-4 w-4" />
          </Link>
        </div>

        {/* Dynamic Category Filter Pills */}
        <div className="mb-7 flex flex-wrap gap-2">
          {categories.map((cat) => {
            const active = cat.id === activeCategory;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`home-focus inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-[#5271ff] bg-[#5271ff] text-white shadow-sm shadow-[#5271ff]/25"
                    : "border-slate-200/90 bg-white text-slate-700 hover:border-[#5271ff]/50 hover:text-[#5271ff] dark:border-slate-700 dark:bg-[#111827] dark:text-slate-300 dark:hover:text-[#93B4FF]"
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-400"
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Prompt Blueprint Cards — visually distinct from blog cards */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visibleGuides.map((guide, index) => (
            <article
              key={guide.id}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_6px_24px_-14px_rgba(15,23,42,0.12)] transition duration-200 hover:-translate-y-0.5 hover:border-[#5271FF]/55 hover:shadow-[0_14px_34px_-16px_rgba(82,113,255,0.22)] dark:border-slate-800/90 dark:bg-[#101828] dark:shadow-none dark:hover:border-[#5271FF]/55"
            >
              <div>
                {/* Top Prompt Pack Metadata Row */}
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#5271FF]/25 bg-[#5271FF]/10 text-[#5271FF] dark:border-[#5271FF]/30 dark:bg-[#5271FF]/15 dark:text-[#8CA3FF]">
                      <Terminal className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
                      {guide.categoryLabel}
                      {index === 0 && activeCategory === "all"
                        ? " · Popular"
                        : ""}
                    </span>
                  </div>
                  <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums text-slate-700 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-300">
                    {guide.promptCount} prompts
                  </span>
                </div>

                {/* Title & Overview */}
                <h3 className="mt-4 text-base font-bold leading-snug text-slate-900 dark:text-white">
                  <Link
                    className="home-focus transition hover:text-[#5271ff]"
                    href={guide.href}
                  >
                    {guide.title}
                  </Link>
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  {guide.overview}
                </p>

                {/* Mini Prompt Blueprint Preview Box (Signature Differentiator) */}
                <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/90 p-3 dark:border-white/[0.07] dark:bg-[#0B1221]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <SlidersHorizontal
                      className="h-3 w-3 shrink-0 text-[#5271FF]"
                      aria-hidden="true"
                    />
                    {guide.inputs.slice(0, 3).map((slot) => (
                      <span
                        key={slot}
                        className="rounded bg-[#5271FF]/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#3B5BDB] dark:bg-[#5271FF]/20 dark:text-[#9CB3FF]"
                      >
                        {`{{${slot}}}`}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2 line-clamp-2 font-mono text-[11.5px] leading-5 text-slate-600 dark:text-slate-400">
                    {guide.template}
                  </p>
                </div>
              </div>

              {/* Footer Action */}
              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-white/[0.06]">
                <span className="truncate text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                  {guide.tool.name}
                </span>
                <Link
                  href={guide.href}
                  className="home-focus inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#5271FF] transition hover:text-[#3B5BDB] dark:text-[#8CA3FF] dark:hover:text-white"
                >
                  <span>Customize</span>
                  <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                  <span className="sr-only">: {guide.title}</span>
                </Link>
              </div>
            </article>
          ))}
        </div>

        <Link className="home-text-link mt-7" href="/prompts">
          Browse all {summary.totalLibraries} prompt libraries (
          {summary.totalPrompts}+ prompts){" "}
          <ArrowRight aria-hidden className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
