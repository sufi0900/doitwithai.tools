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

        {/* Hybrid Visual + Prompt Blueprint Cards (Featured Image + Live Variable Preview) */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visibleGuides.map((guide, index) => (
            <article
              key={guide.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_8px_28px_-16px_rgba(15,23,42,0.14)] transition duration-200 hover:-translate-y-0.5 hover:border-[#5271FF]/55 hover:shadow-[0_18px_40px_-18px_rgba(82,113,255,0.24)] dark:border-slate-800/90 dark:bg-[#101828] dark:shadow-none dark:hover:border-[#5271FF]/55"
            >
              {/* Framed Featured Image Header with Prompt-Studio HUD Overlays */}
              <Link
                href={guide.href}
                className="relative block aspect-[16/9] w-full overflow-hidden border-b border-slate-200/80 bg-[#0D1424] dark:border-white/[0.07]"
              >
                {guide.cover?.src ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={guide.cover.src}
                    alt={guide.cover.alt || guide.title}
                    width={guide.cover.width || 1200}
                    height={guide.cover.height || 675}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#16213E] via-[#1B2A4A] to-[#0D1424]">
                    <Terminal
                      className="h-9 w-9 text-[#8CA3FF]/70"
                      aria-hidden="true"
                    />
                  </div>
                )}

                {/* Subtle Studio Gradient Scrim for Legible Prompt HUD */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090F1E]/90 via-[#090F1E]/25 to-[#090F1E]/35"
                />

                {/* Top Floating Prompt-Pack Bar */}
                <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0B1221]/75 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.07em] text-slate-100 backdrop-blur-md">
                    <Terminal
                      className="h-3 w-3 text-[#8CA3FF]"
                      aria-hidden="true"
                    />
                    <span>
                      {guide.categoryLabel}
                      {index === 0 && activeCategory === "all"
                        ? " · Popular"
                        : ""}
                    </span>
                  </span>
                  <span className="rounded-md border border-[#8CA3FF]/30 bg-[#0B1221]/80 px-2 py-0.5 font-mono text-[10.5px] font-bold tabular-nums text-[#C4D2FF] backdrop-blur-md">
                    {guide.promptCount} prompts
                  </span>
                </div>

                {/* Bottom Floating {{Variable}} Slot Strip (Distinct from Blog Cards) */}
                <div className="absolute inset-x-3 bottom-2.5 flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#5271FF]/90 text-white shadow-sm">
                    <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
                  </span>
                  {guide.inputs.slice(0, 3).map((slot) => (
                    <span
                      key={slot}
                      className="rounded-md border border-white/15 bg-[#0B1221]/80 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#C8D6FF] backdrop-blur-md"
                    >
                      {`{{${slot}}}`}
                    </span>
                  ))}
                </div>
              </Link>

              {/* Card Body: Editorial Clarity + Compact Blueprint Snippet */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="text-base font-bold leading-snug text-slate-900 dark:text-white">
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

                  {/* Sleek Prompt Blueprint Preview Strip */}
                  <div className="mt-3.5 rounded-xl border border-slate-200/80 border-l-2 border-l-[#5271FF] bg-slate-50/90 px-3 py-2.5 dark:border-white/[0.07] dark:border-l-[#6C83FF] dark:bg-[#0B1221]/90">
                    <p className="line-clamp-2 font-mono text-[11px] leading-[1.55] text-slate-600 dark:text-slate-300/90">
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
