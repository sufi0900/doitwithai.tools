"use client";
import { useState, useDeferredValue, useMemo } from "react";
import Link from "next/link";
import { Search, ArrowRight, Download, Laptop, CheckCircle2 } from "lucide-react";
import { categories, tools } from "@/features/tool-catalog/catalog";
import ToolCard from "@/features/tool-catalog/ToolCard";
import { homepage } from "./content";

export default function HomeToolFinder() {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [category, setCategory] = useState("all");
  const active = useMemo(
    () => categories.filter((c) => tools.some((t) => t.categories.includes(c.slug))),
    [],
  );
  const searching = !!deferredQuery.trim() || category !== "all";
  const matched = useMemo(
    () =>
      searching
        ? tools.filter(
            (t) =>
              (category === "all" || t.categories.includes(category)) &&
              `${t.name} ${t.description} ${t.tags.join(" ")}`
                .toLowerCase()
                .includes(deferredQuery.trim().toLowerCase()),
          )
        : homepage.featuredToolSlugs
            .map((slug) => tools.find((t) => t.slug === slug))
            .filter(Boolean),
    [searching, category, deferredQuery],
  );

  return (
    <section
      id="featured-tools"
      aria-labelledby="home-tools-title"
      className="home-section border-b border-slate-200/90 bg-white dark:border-slate-800/80 dark:bg-[#0B1221]"
    >
      <div className="home-shell">
        <div className="home-section-head">
          <div>
            <p className="home-eyebrow">Quick Wins · No Sign-Up Required</p>
            <h2 id="home-tools-title" className="home-title">
              Start with 100+ free SEO &amp; content tools — online or offline
            </h2>
            <p className="home-description">
              Need a fast check before opening the full Studio? Compare SERP
              pixel widths, cluster keywords, validate JSON-LD schema, or
              download portable offline packs to run locally on your PC.
            </p>
          </div>
          <Link className="home-text-link shrink-0" href="/tools">
            Browse all 100+ tools <ArrowRight aria-hidden className="h-4 w-4" />
          </Link>
        </div>

        <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-slate-300/90 bg-slate-50/90 p-4 dark:border-slate-700/80 dark:bg-[#111827] lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <label htmlFor="home-tool-search" className="sr-only">
              Search AI tools
            </label>
            <Search
              aria-hidden
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
            />
            <input
              id="home-tool-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Try titles, schema, outlines, or readability"
              className="min-h-12 w-full rounded-xl border border-slate-300 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 outline-none focus:border-[#5271ff] focus:ring-2 focus:ring-[#5271ff]/25 dark:border-slate-700 dark:bg-[#0B1221] dark:text-white"
            />
          </div>
          <div
            role="group"
            aria-label="Filter tools by category"
            className="flex flex-wrap gap-2"
          >
            {[{ slug: "all", name: "All tools" }, ...active].map((c) => (
              <button
                key={c.slug}
                type="button"
                aria-pressed={category === c.slug}
                onClick={() => setCategory(c.slug)}
                className={`min-h-11 rounded-lg px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300 ${
                  category === c.slug
                    ? "bg-[#5271ff] text-white shadow-xs"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0B1221] dark:text-slate-200 dark:hover:bg-slate-800"
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        <p className="sr-only" role="status">
          {matched.length} tools shown
        </p>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {matched.map((t) => (
            <ToolCard key={t!.id} tool={t!} headingLevel={3} homepage />
          ))}
        </div>

        {!matched.length && (
          <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-600">
            <p className="text-slate-600 dark:text-slate-300">
              No tools match your search. Try another term or browse all tools.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("all");
              }}
              className="home-text-link mt-4"
            >
              Clear filters
            </button>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {active.map((c) => (
            <Link
              key={c.slug}
              href={`/tools/categories/${c.slug}`}
              className="home-text-link"
            >
              Explore {c.name.toLowerCase()} tools{" "}
              <ArrowRight aria-hidden className="h-3 w-3" />
            </Link>
          ))}
        </div>

        {/* Integrated Visual Portable Offline & Embed Pack Window */}
        <div className="mt-10 rounded-3xl border border-slate-300/90 bg-[#f4f7fc] p-6 shadow-[0_16px_42px_-20px_rgba(15,23,42,0.16)] sm:p-8 dark:border-slate-800 dark:bg-[#111827] dark:shadow-[0_20px_48px_-22px_rgba(0,0,0,0.7)]">
          <div className="grid gap-7 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-[11px] font-bold tracking-wide text-[#4361EE] uppercase dark:border-[#5271FF]/40 dark:bg-[#5271FF]/20 dark:text-[#a8b8ff]">
                <Laptop className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Portable Offline &amp; Embed Apps</span>
              </div>
              <h3 className="mt-3 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                Download &amp; run 100+ AI SEO tools locally on your PC — or embed on your site
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                Every tool exports as a 1-click <code>.ZIP</code> bundle containing{" "}
                <code>Run-Tool.html</code>, React TSX code, and a setup guide—with zero
                terminal commands and built-in Cloud API or BYOK support.
              </p>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#5271FF]" aria-hidden="true" />
                  Zero installation
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#5271FF]" aria-hidden="true" />
                  WordPress, Webflow &amp; Shopify embed-ready
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#5271FF]" aria-hidden="true" />
                  Gemini &amp; OpenAI BYOK
                </span>
              </div>
              <div className="mt-6">
                <Link
                  href="/tools/downloadable-ai-tools"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#3B6EF5] px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-[#2E5CE0]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Browse &amp; Download 100+ Portable Tools</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Right Visual Package Window Preview */}
            <div className="min-w-0 lg:col-span-5">
              <div className="rounded-2xl border border-slate-300/90 bg-white p-4 shadow-md dark:border-slate-700/80 dark:bg-[#0B1120]">
                <div className="flex items-center justify-between border-b border-slate-200/90 pb-2.5 dark:border-slate-800">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    <span className="ml-1.5 font-mono text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                      Run-Tool.html
                    </span>
                  </div>
                  <span className="rounded-full bg-[#5271FF]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#b4c2ff]">
                    PORTABLE WEB APP
                  </span>
                </div>

                <div className="mt-3.5 space-y-2.5 font-mono text-xs">
                  <div className="rounded-xl border border-slate-200/90 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/90">
                    <p className="break-all text-[11px] font-bold text-[#4361EE] dark:text-[#9aabff]">
                      📦 on-page-ai-seo-analyzer-portable-pack.zip
                    </p>
                    <ul className="mt-2 space-y-1 text-[11px] text-slate-700 dark:text-slate-400">
                      <li>├── 📄 Run-Tool.html (Full Interactive App)</li>
                      <li>├── 📄 USER-MANUAL.md (Setup &amp; API Guide)</li>
                      <li>├── ⚛️ React-Component.tsx (Next.js / Tailwind)</li>
                      <li>└── 📝 Vibe-Coding-Prompts.md</li>
                    </ul>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-2 text-[11px] dark:border-slate-800 dark:bg-slate-900/90">
                    <span className="font-sans text-slate-600 dark:text-slate-400">
                      Cloud API + BYOK:
                    </span>
                    <span className="font-sans font-bold text-emerald-600 dark:text-emerald-400">
                      ● Active Out-of-the-Box
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
