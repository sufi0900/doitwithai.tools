"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Search,
  SlidersHorizontal,
  Sparkles,
  Wrench,
} from "lucide-react";
import type { V2DirectoryToolCardItem } from "./V2MultiToolDirectoryHub";

export interface FlagshipMultiToolHeroShowcaseProps {
  brandName?: string;
  title: string;
  subtitle: string;
  tools: V2DirectoryToolCardItem[];
  onOpenTool: (tool: V2DirectoryToolCardItem) => void;
  /** Optional quick-try launch callback when visitor submits inline hero widget */
  onQuickLaunchTool?: (tool: V2DirectoryToolCardItem, sampleQuery: string) => void;
  /** Only true inside locked Studio Edit mode (never true in Demo or Preview mode) */
  isStudioEditMode?: boolean;
  onCustomizeTool?: (tool: V2DirectoryToolCardItem) => void;
}

/**
 * Phase V2-4 — Flagship Ahrefs / Raycast Multi-Tool Website Hero & Directory.
 *
 * Upgrades the bare text-only Multi-Tool hero into an engaging flagship hub:
 * - Matte charcoal (#14171D) hero with solid white single-string H1
 * - Inline Quick-Try Utility Bar (pick any pre-loaded tool + sample input -> Launch)
 * - Keyboard-accessible `/` search + single-row category filter tabs with exact counts
 * - Clean 4-element tool cards (Customize button strictly hidden outside Studio Edit mode)
 */
export function FlagshipMultiToolHeroShowcase({
  brandName = "DoItWithAI Tools Hub",
  title,
  subtitle,
  tools,
  onOpenTool,
  onQuickLaunchTool,
  isStudioEditMode = false,
  onCustomizeTool,
}: FlagshipMultiToolHeroShowcaseProps) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [selectedQuickToolId, setSelectedQuickToolId] = useState<string>(
    tools[0]?.id ?? ""
  );
  const [quickInput, setQuickInput] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (tools.length > 0 && !tools.some((t) => t.id === selectedQuickToolId)) {
      setSelectedQuickToolId(tools[0].id);
    }
  }, [tools, selectedQuickToolId]);

  useEffect(() => {
    const view = searchInputRef.current?.ownerDocument?.defaultView ?? window;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;
      if (e.key === "/" && !isTyping) {
        e.preventDefault();
        e.stopPropagation();
        searchInputRef.current?.focus();
      }
    };
    view.addEventListener("keydown", onKeyDown);
    return () => view.removeEventListener("keydown", onKeyDown);
  }, []);

  const categoryBuckets = useMemo(() => {
    const counts = new Map<string, number>();
    for (const tool of tools) {
      const cat = (tool.category ?? "").trim();
      if (cat) {
        counts.set(cat, (counts.get(cat) ?? 0) + 1);
      }
    }
    const entries = Array.from(counts.entries())
      .slice(0, 7)
      .map(([name, count]) => ({ name, count }));
    return [{ name: "All", count: tools.length }, ...entries];
  }, [tools]);

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools.filter((tool) => {
      const matchesCat =
        activeCategory === "All" ||
        (tool.category ?? "").trim() === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        tool.title.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        (tool.category ?? "").toLowerCase().includes(q)
      );
    });
  }, [tools, query, activeCategory]);

  const selectedQuickTool =
    tools.find((t) => t.id === selectedQuickToolId) ?? tools[0];

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedQuickTool) return;
    if (onQuickLaunchTool && quickInput.trim()) {
      onQuickLaunchTool(selectedQuickTool, quickInput.trim());
    } else {
      onOpenTool(selectedQuickTool);
    }
  };

  return (
    <div className="w-full">
      {/* Flagship Matte Charcoal Hero */}
      <section className="w-full border-b border-white/[0.08] bg-[#14171D] px-5 pt-10 pb-14 text-white sm:px-8 sm:pt-14 sm:pb-16">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span className="font-medium text-slate-300">{brandName}</span>
            <span className="tabular-nums">
              {tools.length} Interactive Browser Tools · Instant Results · Zero Signup
            </span>
          </div>

          <h1 className="mt-3 max-w-3xl text-3xl font-semibold tracking-[-0.02em] text-white sm:text-5xl sm:leading-[1.1] [text-wrap:balance]">
            {title}
          </h1>

          {subtitle ? (
            <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base [text-wrap:pretty]">
              {subtitle}
            </p>
          ) : null}

          {/* Ahrefs-Style Inline Quick-Launch Shortcut Widget */}
          {selectedQuickTool ? (
            <form
              onSubmit={handleQuickSubmit}
              className="mt-7 flex flex-col gap-2 rounded-xl border border-white/12 bg-[#181C24] p-2.5 sm:flex-row sm:items-center"
            >
              <label htmlFor="flagship-quick-tool" className="sr-only">
                Select tool to launch
              </label>
              <select
                id="flagship-quick-tool"
                value={selectedQuickTool.id}
                onChange={(e) => setSelectedQuickToolId(e.target.value)}
                className="h-10 shrink-0 rounded-lg border border-white/10 bg-[#14171D] px-3 text-xs font-medium text-slate-200 outline-none focus:border-[#4F6BFF] sm:max-w-[240px]"
              >
                {tools.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                placeholder={`Enter a topic, URL, or keyword for ${selectedQuickTool.title}...`}
                className="h-10 min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-3 text-sm text-white placeholder:text-slate-400 outline-none focus:border-white/15"
              />

              <button
                type="submit"
                className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#4F6BFF] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#3F5AEF]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Run Tool Free</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
          ) : null}

          {/* Search & Category Filter Row */}
          <div className="mt-6 flex flex-col justify-between gap-4 border-t border-white/[0.08] pt-5 md:flex-row md:items-center">
            <div className="relative w-full md:max-w-sm">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter directory by name or task..."
                aria-label="Filter tools directory"
                className="h-9 w-full rounded-lg border border-white/10 bg-[#1B202A] pl-9 pr-9 text-xs text-white placeholder:text-slate-400 outline-none transition-colors focus:border-[#4F6BFF]"
              />
              <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-slate-400 sm:inline-block">
                /
              </kbd>
            </div>

            {categoryBuckets.length > 1 ? (
              <div
                role="tablist"
                aria-label="Tool categories"
                className="flex items-center gap-1.5 overflow-x-auto pb-1"
              >
                {categoryBuckets.map((bucket) => {
                  const active = activeCategory === bucket.name;
                  return (
                    <button
                      key={bucket.name}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveCategory(bucket.name)}
                      className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? "bg-white text-[#14171D]"
                          : "border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08] hover:text-white"
                      }`}
                    >
                      <span>{bucket.name}</span>
                      <span className="ml-1.5 text-[10px] tabular-nums opacity-70">
                        {bucket.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Clean 4-Element Tool Grid */}
      <section className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
        {filteredTools.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white px-6 py-10 text-center dark:border-white/[0.08] dark:bg-[#181C24]">
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              No tools match &ldquo;{query}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveCategory("All");
              }}
              className="mt-2 text-xs font-medium text-[#3B5BDB] hover:underline dark:text-[#8BA3FF]"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredTools.map((tool) => (
              <div
                key={tool.id}
                className="group relative flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#181C24] dark:hover:border-white/20"
              >
                {isStudioEditMode && onCustomizeTool ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onCustomizeTool(tool);
                    }}
                    className="absolute top-3.5 right-3.5 inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white/95 px-2 py-1 text-[11px] font-medium text-slate-600 opacity-90 transition-opacity hover:opacity-100 hover:border-[#3B5BDB] hover:text-[#3B5BDB] focus:opacity-100 dark:border-white/12 dark:bg-[#14171D] dark:text-slate-300 dark:hover:border-[#4F6BFF] dark:hover:text-[#8BA3FF]"
                  >
                    <SlidersHorizontal className="h-3 w-3" />
                    <span>Customize</span>
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={() => onOpenTool(tool)}
                  className="flex flex-1 flex-col text-left focus:outline-none"
                >
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                      <Wrench className="h-3.5 w-3.5" />
                    </span>
                    {tool.category ? (
                      <span className="truncate font-medium">
                        {tool.category}
                      </span>
                    ) : null}
                  </div>

                  <h2 className="mt-3.5 text-base font-semibold tracking-tight text-slate-900 group-hover:text-[#3B5BDB] dark:text-slate-100 dark:group-hover:text-[#8BA3FF]">
                    {tool.title}
                  </h2>

                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {tool.description}
                  </p>

                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-slate-700 transition-colors group-hover:text-[#3B5BDB] dark:text-slate-300 dark:group-hover:text-[#8BA3FF]">
                    Open Tool
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
