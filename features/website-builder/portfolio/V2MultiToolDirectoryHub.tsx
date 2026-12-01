"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Search, SlidersHorizontal, Wrench } from "lucide-react";
import { projectsForPresentation } from "../domain/opportunity";
import type { SiteDocument } from "../domain/site-document";

export interface V2DirectoryToolCardItem {
  id: string;
  href?: string;
  title: string;
  description: string;
  category?: string;
  keywords?: string[];
}

export interface V2MultiToolDirectoryHubProps {
  title: string;
  subtitle: string;
  tools: V2DirectoryToolCardItem[];
  onOpenTool?: (tool: V2DirectoryToolCardItem) => void;
  showUtilityProof?: boolean;
  /** Optional Studio-only customize callback (renders subtle hover cue only in Studio) */
  isStudioMode?: boolean;
  onCustomizeTool?: (tool: V2DirectoryToolCardItem) => void;
  searchPlaceholder?: string;
}

/**
 * Phase W3 — V2 Ahrefs / Raycast / TinyWow Multi-Tool Directory Hub.
 * - Compact matte charcoal (#14171D) hero with keyboard-accessible `/` search
 * - Single-row category strip (max 6–8 buckets, zero tag soup)
 * - Clean 4-element tool cards with quiet `Open Tool →` cue (zero 6-blue-button walls)
 */
export function V2MultiToolDirectoryHub({
  title,
  subtitle,
  tools,
  onOpenTool,
  showUtilityProof = false,
  isStudioMode = false,
  onCustomizeTool,
  searchPlaceholder = "Search tools by name, task, or category...",
}: V2MultiToolDirectoryHubProps) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const view = searchInputRef.current?.ownerDocument.defaultView;
    if (!view) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey && !e.defaultPrevented && !isTyping) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    view.addEventListener("keydown", onKeyDown);
    return () => view.removeEventListener("keydown", onKeyDown);
  }, []);

  const categories = useMemo(() => {
    const unique = new Set<string>();
    for (const tool of tools) {
      if (tool.category && tool.category.trim()) {
        unique.add(tool.category.trim());
      }
    }
    return ["All", ...Array.from(unique).slice(0, 7)];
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
        (tool.category ?? "").toLowerCase().includes(q) ||
        tool.keywords?.some((keyword) => keyword.toLowerCase().includes(q))
      );
    });
  }, [tools, query, activeCategory]);

  const cardActionClass = "mt-4 inline-flex items-center gap-1 self-start text-xs font-medium text-slate-700 after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-[#4F6BFF] group-hover:text-[#3B5BDB] dark:text-slate-300 dark:group-hover:text-[#8BA3FF]";

  return (
    <div data-tool-directory className="w-full min-w-0 bg-white dark:bg-[#14171D]">
      {/* Compact Matte Charcoal Hub Hero */}
      <section className="w-full bg-[#14171D] px-5 pt-10 pb-12 text-white sm:px-8">
        <div className="mx-auto max-w-5xl">
          <h1 className="max-w-3xl break-words text-[clamp(1.75rem,5vw,2.75rem)] font-semibold leading-tight tracking-[-0.02em] text-white [text-wrap:balance]">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base [text-wrap:pretty]">
              {subtitle}
            </p>
          ) : null}

          {/* Keyboard-accessible `/` search bar */}
          <div className="mt-6 max-w-xl">
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                aria-label="Search tools"
                className="h-11 w-full rounded-xl border border-white/12 bg-[#1B202A] pl-10 pr-12 text-sm text-white placeholder:text-slate-400 outline-none transition-colors focus:border-[#4F6BFF]"
              />
              <kbd className="pointer-events-none absolute right-3 hidden rounded border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[11px] text-slate-400 sm:inline-block">
                /
              </kbd>
            </div>
          </div>

          {/* Single horizontal scrollable category strip */}
          {categories.length > 1 ? (
            <div
              role="group"
              aria-label="Tool categories"
              className="mt-5 flex items-center gap-2 overflow-x-auto pb-1"
            >
              {categories.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveCategory(cat)}
                    className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "bg-white text-[#14171D]"
                        : "border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08] hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          ) : null}
          {showUtilityProof && tools.length > 0 && (
            <p className="mt-4 text-[11px] font-medium leading-snug text-slate-300 sm:text-xs">
              {tools.length} Free Browser {tools.length === 1 ? "Tool" : "Tools"} · Instant Results · Zero Signup
            </p>
          )}
        </div>
      </section>

      {/* Clean 4-Element Tool Grid */}
      <section className="mx-auto max-w-5xl px-5 py-8 sm:px-8">
        {filteredTools.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white px-6 py-10 text-center dark:border-white/[0.08] dark:bg-[#181C24]">
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              {tools.length ? "No tools match your filters." : "No tools are available yet."}
            </p>
            {tools.length > 0 && (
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
            )}
          </div>
        ) : (
          <div data-tool-grid className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredTools.map((tool) => {
              const openLabel = `${tool.title} · Open Tool`;
              const cue = <>Open Tool <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></>;

              return (
                <article
                  key={tool.id}
                  className="group relative flex min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#181C24] dark:hover:border-white/20"
                >
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                      <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    {tool.category && <span className="truncate font-medium">{tool.category}</span>}
                  </div>
                  <h2 className="mt-3.5 break-words text-base font-semibold tracking-tight text-slate-900 group-hover:text-[#3B5BDB] dark:text-slate-100 dark:group-hover:text-[#8BA3FF]">
                    {tool.title}
                  </h2>
                  <p className="mt-1.5 mb-auto line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {tool.description}
                  </p>
                  {tool.href ? (
                    <a href={tool.href} aria-label={openLabel} className={cardActionClass}>{cue}</a>
                  ) : (
                    <button type="button" aria-label={openLabel} onClick={() => onOpenTool?.(tool)} className={cardActionClass}>
                      {cue}
                    </button>
                  )}
                  {isStudioMode && onCustomizeTool && (
                    <button
                      type="button"
                      aria-label={`Customize ${tool.title}`}
                      onClick={() => onCustomizeTool(tool)}
                      className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 opacity-0 transition-opacity hover:border-[#3B5BDB] hover:text-[#3B5BDB] group-hover:opacity-100 focus-visible:opacity-100 dark:border-white/15 dark:bg-[#14171D] dark:text-slate-300"
                    >
                      <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
                      Customize
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export function toFlagshipToolCardItems(document: SiteDocument, publicBasePath?: string): V2DirectoryToolCardItem[] {
  const source = publicBasePath ? projectsForPresentation(document) : document.content.projects;
  return source.map((tool) => ({
    id: tool.id,
    title: tool.title,
    description: tool.summary,
    keywords: tool.technologies,
    category: (tool.role || "Utility").replace(/^TOOL\s*\d+\s*[·•-]\s*/i, "").trim(),
    href: publicBasePath ? `${publicBasePath}/projects/${tool.caseStudySlug || tool.id}` : undefined,
  }));
}

export function V2WebsiteToolDirectory({
  document,
  publicBasePath,
  homepage = false,
  onOpenTool,
  onCustomizeTool,
}: {
  document: SiteDocument;
  publicBasePath?: string;
  homepage?: boolean;
  onOpenTool?: (id: string) => void;
  onCustomizeTool?: (id: string) => void;
}) {
  const tools = toFlagshipToolCardItems(document, publicBasePath);

  return (
    <V2MultiToolDirectoryHub
      title={homepage ? document.identity.name : "Tools"}
      subtitle={homepage ? document.identity.intro || document.identity.role : "Find a tool by name, task, or category."}
      tools={tools}
      showUtilityProof={homepage}
      isStudioMode={Boolean(onCustomizeTool) && !publicBasePath}
      onOpenTool={onOpenTool && ((tool) => onOpenTool(tool.id))}
      onCustomizeTool={onCustomizeTool && ((tool) => onCustomizeTool(tool.id))}
    />
  );
}
