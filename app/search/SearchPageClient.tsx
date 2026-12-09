"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bot,
  Clock,
  Compass,
  FileText,
  FolderDown,
  Loader2,
  Search,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";
import {
  QUICK_ACCESS_ITEMS,
  searchStaticIndex,
} from "@/lib/search/static-index";
import type { GlobalSearchItem, SearchItemType } from "@/lib/search/types";

const RECENT_STORAGE_KEY = "doitwithai_recent_global_searches";
const MAX_RECENT = 6;

type FilterTab =
  | "all"
  | "studio"
  | "tool"
  | "article"
  | "prompt"
  | "resource";

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "studio", label: "Studio & Pages" },
  { id: "tool", label: "Tools" },
  { id: "article", label: "Articles" },
  { id: "prompt", label: "Prompts" },
  { id: "resource", label: "Free Resources" },
];

const POPULAR_SEARCHES = [
  "AI Content Writer",
  "Schema Generator",
  "Core Web Vitals",
  "On-Page SEO",
  "Backlink Radar",
  "AEO",
  "Prompts",
  "Free Resources",
];

function isValidTab(value: string | null): value is FilterTab {
  return (
    value === "all" ||
    value === "studio" ||
    value === "tool" ||
    value === "article" ||
    value === "prompt" ||
    value === "resource"
  );
}

function ItemIcon({ type }: { type: SearchItemType }) {
  switch (type) {
    case "studio":
      return <Sparkles className="h-4 w-4 text-[#5271FF] dark:text-[#9aabff]" />;
    case "tool":
      return <Wrench className="h-4 w-4 text-[#4361EE] dark:text-[#9aabff]" />;
    case "prompt":
      return <FileText className="h-4 w-4 text-purple-600 dark:text-purple-400" />;
    case "article":
      return <BookOpen className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />;
    case "resource":
      return <FolderDown className="h-4 w-4 text-amber-600 dark:text-amber-400" />;
    case "page":
    default:
      return <Compass className="h-4 w-4 text-slate-600 dark:text-slate-300" />;
  }
}

export default function SearchPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);

  const urlQuery = searchParams?.get("q") ?? "";
  const rawUrlTab = searchParams?.get("tab");
  const initialTab: FilterTab = isValidTab(rawUrlTab) ? rawUrlTab : "all";

  const [query, setQuery] = useState(urlQuery);
  const [activeTab, setActiveTab] = useState<FilterTab>(initialTab);
  const [dynamicResults, setDynamicResults] = useState<GlobalSearchItem[]>([]);
  const [loadingDynamic, setLoadingDynamic] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  // Sync if user navigates via browser back/forward or modal
  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    if (isValidTab(rawUrlTab)) {
      setActiveTab(rawUrlTab);
    }
  }, [rawUrlTab]);

  // Load recent searches from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setRecentSearches(
            parsed.filter((s) => typeof s === "string").slice(0, MAX_RECENT)
          );
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Keep URL search params synced cleanly as user types or changes tab
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams();
      const trimmed = query.trim();
      if (trimmed) params.set("q", trimmed);
      if (activeTab !== "all") params.set("tab", activeTab);
      const nextUrl = params.toString() ? `/search?${params.toString()}` : "/search";
      const currentParams = searchParams?.toString() ?? "";
      const currentUrl = currentParams ? `/search?${currentParams}` : "/search";
      if (nextUrl !== currentUrl) {
        router.replace(nextUrl, { scroll: false });
      }
    }, 220);

    return () => window.clearTimeout(timer);
  }, [query, activeTab, router, searchParams]);

  // Debounced Sanity CMS search via /api/global-search
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setDynamicResults([]);
      setLoadingDynamic(false);
      return;
    }

    const controller = new AbortController();
    setLoadingDynamic(true);

    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/global-search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        if (!res.ok) {
          setDynamicResults([]);
          return;
        }
        const json = await res.json();
        setDynamicResults(Array.isArray(json?.results) ? json.results : []);
      } catch (err: unknown) {
        if ((err as { name?: string })?.name !== "AbortError") {
          setDynamicResults([]);
        }
      } finally {
        setLoadingDynamic(false);
      }
    }, 180);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const staticResults = useMemo(() => {
    if (!query.trim()) return [];
    return searchStaticIndex(query, 60);
  }, [query]);

  const combinedResults = useMemo(() => {
    const seen = new Set<string>();
    const merged: GlobalSearchItem[] = [];
    for (const item of [...staticResults, ...dynamicResults]) {
      const key = `${item.href}::${item.title}`;
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(item);
      }
    }
    return merged;
  }, [staticResults, dynamicResults]);

  const filteredResults = useMemo(() => {
    if (activeTab === "all") return combinedResults;
    if (activeTab === "studio") {
      return combinedResults.filter(
        (item) => item.type === "studio" || item.type === "page"
      );
    }
    return combinedResults.filter((item) => item.type === activeTab);
  }, [combinedResults, activeTab]);

  const tabCounts = useMemo(() => {
    const counts: Record<FilterTab, number> = {
      all: combinedResults.length,
      studio: 0,
      tool: 0,
      article: 0,
      prompt: 0,
      resource: 0,
    };
    combinedResults.forEach((item) => {
      if (item.type === "studio" || item.type === "page") {
        counts.studio += 1;
      } else if (item.type in counts) {
        counts[item.type as FilterTab] += 1;
      }
    });
    return counts;
  }, [combinedResults]);

  const trimmedQuery = query.trim();

  const saveRecentSearch = (term: string) => {
    const clean = term.trim();
    if (clean.length < 2) return;
    setRecentSearches((prev) => {
      const next = [clean, ...prev.filter((item) => item !== clean)].slice(
        0,
        MAX_RECENT
      );
      try {
        window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const agentPromptHref = trimmedQuery
    ? `/studio/do-it-ai?prompt=${encodeURIComponent(trimmedQuery)}`
    : "/studio/do-it-ai";

  return (
    <main className="min-h-screen bg-slate-50/70 pb-24 pt-24 sm:pt-28 dark:bg-[#060B18]">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Header & Search Input */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#0B1222]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/25 bg-[#5271FF]/10 px-3 py-1 text-[11px] font-bold tracking-wider text-[#4361EE] uppercase dark:border-[#5271FF]/35 dark:bg-[#5271FF]/15 dark:text-[#9aabff]">
                <Search className="h-3 w-3" aria-hidden="true" />
                Global Site Search
              </span>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                {trimmedQuery
                  ? `Results for "${trimmedQuery}"`
                  : "Search everything on Do It With AI Tools"}
              </h1>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                Instantly find 90+ AI &amp; SEO tools, Studio workbenches, guides,
                prompt packs, and free resources.
              </p>
            </div>
            <div className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-500 sm:inline-flex dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-400">
              <span>Tip: Press</span>
              <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-700 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200">
                ⌘K
              </kbd>
              <span>anywhere</span>
            </div>
          </div>

          {/* Main Search Bar */}
          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-slate-300/90 bg-slate-50/70 px-4 py-3 transition focus-within:border-[#5271FF] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#5271FF]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:focus-within:border-[#5271FF] dark:focus-within:bg-[#080E1C]">
            {loadingDynamic ? (
              <Loader2
                className="h-5 w-5 shrink-0 animate-spin text-[#5271FF]"
                aria-hidden="true"
              />
            ) : (
              <Search
                className="h-5 w-5 shrink-0 text-[#5271FF]"
                aria-hidden="true"
              />
            )}
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tools, Studio workbenches, articles, prompts, or free resources..."
              aria-label="Search Do It With AI Tools"
              className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-base dark:text-white dark:placeholder:text-slate-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setActiveTab("all");
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Popular Suggestions (when empty) */}
          {!trimmedQuery && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                Popular:
              </span>
              {POPULAR_SEARCHES.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => {
                    setQuery(term);
                    saveRecentSearch(term);
                  }}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 transition hover:border-[#5271FF]/50 hover:bg-[#5271FF]/8 hover:text-[#4361EE] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-[#5271FF]/60 dark:hover:text-[#9aabff]"
                >
                  {term}
                </button>
              ))}
            </div>
          )}

          {/* Category Filter Tabs (when searching) */}
          {trimmedQuery.length > 0 && (
            <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-1">
              {FILTER_TABS.map((tab) => {
                const active = activeTab === tab.id;
                const count = tabCounts[tab.id];
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                      active
                        ? "border-[#5271FF] bg-[#5271FF] text-white shadow-sm"
                        : "border-slate-200 bg-white text-slate-600 hover:border-[#5271FF]/45 hover:text-[#4361EE] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Contextual Brand Strategist AI Banner (when searching) */}
        {trimmedQuery.length > 0 && (
          <section className="mt-6">
            <Link
              href={agentPromptHref}
              onClick={() => saveRecentSearch(trimmedQuery)}
              className="group flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#5271FF]/30 bg-gradient-to-r from-[#5271FF]/10 via-white to-sky-500/10 p-5 shadow-xs transition hover:border-[#5271FF] sm:flex-row sm:items-center dark:border-[#5271FF]/35 dark:from-[#5271FF]/20 dark:via-[#0B1222] dark:to-sky-500/10"
            >
              <div className="flex items-start gap-3.5 sm:items-center">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#5271FF] text-white shadow-md shadow-[#5271FF]/25">
                  <Bot className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Ask Brand Strategist AI about &ldquo;{trimmedQuery}&rdquo;
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    Launch directly into /studio/do-it-ai with your query pre-filled
                    and grounded in your Brand DNA.
                  </p>
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#5271FF] px-4 py-2 text-xs font-bold text-white shadow-sm transition group-hover:bg-[#4361EE]">
                Ask AI Agent
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </section>
        )}

        {/* Recent Searches (when empty) */}
        {!trimmedQuery && recentSearches.length > 0 && (
          <section className="mt-8">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Recent Searches
              </h2>
              <button
                type="button"
                onClick={() => {
                  setRecentSearches([]);
                  try {
                    window.localStorage.removeItem(RECENT_STORAGE_KEY);
                  } catch {
                    // ignore
                  }
                }}
                className="text-xs font-semibold text-slate-400 transition hover:text-slate-700 dark:hover:text-slate-200"
              >
                Clear history
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {recentSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQuery(term)}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-[#5271FF]/50 hover:text-[#4361EE] dark:border-slate-800 dark:bg-[#0B1222] dark:text-slate-200"
                >
                  {term}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Results Grid or Quick Access Grid */}
        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              {trimmedQuery
                ? `Matching Results (${filteredResults.length})`
                : "Quick Access — Studio, Tools & Resources"}
            </h2>
            {loadingDynamic && trimmedQuery && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5271FF] dark:text-[#9aabff]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Searching articles &amp; resources...
              </span>
            )}
          </div>

          {trimmedQuery ? (
            filteredResults.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {filteredResults.map((item) => {
                  const CardContent = (
                    <>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50 dark:border-slate-700 dark:bg-slate-900">
                            <ItemIcon type={item.type} />
                          </span>
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {item.badge}
                          </span>
                        </div>
                        {item.external ? (
                          <ArrowUpRight
                            className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-[#5271FF]"
                            aria-hidden="true"
                          />
                        ) : (
                          <ArrowRight
                            className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#5271FF]"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <h3 className="mt-3 text-base font-bold text-slate-900 transition group-hover:text-[#5271FF] dark:text-white dark:group-hover:text-[#9aabff]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {item.description}
                      </p>
                      <p className="mt-3 truncate font-mono text-[11px] text-slate-400 dark:text-slate-500">
                        {item.href}
                      </p>
                    </>
                  );

                  const cardClasses =
                    "group flex flex-col justify-between rounded-2xl border border-slate-200/85 bg-white p-5 shadow-2xs transition hover:border-[#5271FF]/50 hover:shadow-md dark:border-slate-800 dark:bg-[#0B1222] dark:hover:border-[#5271FF]/50";

                  return item.external ? (
                    <a
                      key={item.id}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => saveRecentSearch(trimmedQuery)}
                      className={cardClasses}
                    >
                      {CardContent}
                    </a>
                  ) : (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => saveRecentSearch(trimmedQuery)}
                      className={cardClasses}
                    >
                      {CardContent}
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-[#0B1222]">
                <p className="text-base font-bold text-slate-900 dark:text-white">
                  {loadingDynamic
                    ? `Searching articles & free resources for "${trimmedQuery}"...`
                    : `No direct matches found for "${trimmedQuery}"`}
                </p>
                <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Try a broader keyword, switch to the &ldquo;All&rdquo; tab, or ask
                  the Brand Strategist AI Agent above for a tailored answer.
                </p>
                {activeTab !== "all" && (
                  <button
                    type="button"
                    onClick={() => setActiveTab("all")}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 transition hover:border-[#5271FF]/40 hover:text-[#4361EE] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    Show all categories ({tabCounts.all})
                  </button>
                )}
              </div>
            )
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {QUICK_ACCESS_ITEMS.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200/85 bg-white p-5 shadow-2xs transition hover:border-[#5271FF]/50 hover:shadow-md dark:border-slate-800 dark:bg-[#0B1222] dark:hover:border-[#5271FF]/50"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50 dark:border-slate-700 dark:bg-slate-900">
                        <ItemIcon type={item.type} />
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="mt-3.5 text-sm font-bold text-slate-900 transition group-hover:text-[#5271FF] dark:text-white dark:group-hover:text-[#9aabff]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.description}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#4361EE] dark:text-[#9aabff]">
                    Open
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
