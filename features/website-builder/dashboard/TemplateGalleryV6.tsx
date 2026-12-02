"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Eye, LayoutTemplate } from "lucide-react";
import { CURATED_TEMPLATES_V6 } from "./website-projects-store-v6";

export function TemplateGalleryV6() {
  const categories = useMemo(() => {
    const unique = Array.from(new Set(CURATED_TEMPLATES_V6.map((t) => t.category)));
    return ["All", ...unique];
  }, []);

  const [activeCategory, setActiveCategory] = useState("All");

  const visibleTemplates = useMemo(() => {
    if (activeCategory === "All") return CURATED_TEMPLATES_V6;
    return CURATED_TEMPLATES_V6.filter((t) => t.category === activeCategory);
  }, [activeCategory]);

  return (
    <div
      data-testid="v6-template-gallery"
      className="mx-auto max-w-6xl px-4 py-8 text-slate-100 sm:px-6 lg:px-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <Link
            href="/studio/website-builder"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to My Websites</span>
          </Link>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-white">
            Curated Website Templates
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Click any template to inspect its live read-only preview first — no draft is created until you click{" "}
            <strong className="text-slate-200">Use &amp; Edit This Template</strong>.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#10141D] px-3 py-1.5 text-xs font-semibold text-slate-300">
          <LayoutTemplate className="h-3.5 w-3.5 text-sky-400" />
          <span>{CURATED_TEMPLATES_V6.length} Templates Ready</span>
        </span>
      </div>

      {/* Category Filter */}
      <div className="mt-6 flex flex-wrap gap-2">
        {categories.map((cat) => {
          const active = cat === activeCategory;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? "border-sky-500 bg-[#3B5BDB] text-white"
                  : "border-white/10 bg-[#10141D] text-slate-300 hover:border-white/25 hover:text-white"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Template Grid */}
      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {visibleTemplates.map((tpl) => (
          <article
            key={tpl.slug}
            className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#10141D] p-5 transition hover:border-sky-500/50"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-sky-300">
                  {tpl.category}
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  {tpl.pagesCount} Pages
                </span>
              </div>

              <h2 className="mt-3 text-base font-bold text-white">{tpl.name}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {tpl.tagline}
              </p>

              <ul className="mt-3 space-y-1 text-[11px] text-slate-300">
                {tpl.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-3.5">
              <span className="truncate font-mono text-[10px] text-slate-500">
                /templates/{tpl.slug}
              </span>
              <Link
                href={`/studio/website-builder/templates/${tpl.slug}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#3B5BDB] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#324EC2]"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Live Preview</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
