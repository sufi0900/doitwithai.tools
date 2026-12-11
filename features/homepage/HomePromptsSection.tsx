"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles } from "lucide-react";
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
      { id: "all", label: "All guides", count: summary.libraries.length },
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
              Prompt guides for SEO, content writing, and visual workflows
            </h2>
            <p className="home-description">
              Explore {summary.totalLibraries} interactive prompt blogs with
              live variable briefs, E-E-A-T checklists, and 1-click copy—built
              to pair with our tools and Content Studio.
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

        {/* Prompt Guides Grid (Matches HomeLearning card rhythm) */}
        <div className="home-learning-grid">
          {visibleGuides.map((guide, index) => (
            <article key={guide.id} className="home-learning-card group">
              <Link
                tabIndex={-1}
                aria-hidden
                href={guide.href}
                className="relative block aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-800"
              >
                {guide.cover?.src ? (
                  <Image
                    src={guide.cover.src}
                    alt=""
                    fill
                    sizes="(max-width: 767px) 100vw, 33vw"
                    className="object-cover transition duration-300 motion-safe:group-hover:scale-105"
                  />
                ) : (
                  <Sparkles
                    aria-hidden
                    className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 text-[#5271ff]/50"
                  />
                )}
                <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-slate-950/80 px-2.5 py-1 text-[11px] font-bold tabular-nums text-white backdrop-blur-sm">
                  <Sparkles aria-hidden className="h-3 w-3 text-[#7C9BFF]" />
                  {guide.promptCount} prompts
                </span>
              </Link>

              <div className="flex flex-1 flex-col p-6">
                <p className="home-eyebrow text-xs">
                  {guide.categoryLabel}
                  {index === 0 && activeCategory === "all" ? " / Popular" : ""}
                </p>
                <h3 className="mt-2 text-lg font-bold leading-relaxed text-slate-900 dark:text-white">
                  <Link
                    className="home-focus hover:text-[#5271ff]"
                    href={guide.href}
                  >
                    {guide.title}
                  </Link>
                </h3>
                <p className="mt-3 line-clamp-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                  {guide.overview}
                </p>
                <Link
                  href={guide.href}
                  className="home-text-link mt-auto pt-5"
                >
                  Open prompt guide <ArrowRight aria-hidden className="h-4 w-4" />
                  <span className="sr-only">: {guide.title}</span>
                </Link>
              </div>
            </article>
          ))}
        </div>

        <Link className="home-text-link mt-7" href="/prompts">
          Browse all {summary.totalLibraries} prompt guides (
          {summary.totalPrompts}+ prompts){" "}
          <ArrowRight aria-hidden className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
