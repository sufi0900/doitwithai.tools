"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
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
const MAX_RECENT = 5;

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

export default function GlobalSearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [dynamicResults, setDynamicResults] = useState<GlobalSearchItem[]>([]);
  const [loadingDynamic, setLoadingDynamic] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  useEffect(() => {
    setMounted(true);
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

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 20);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  // Debounced Sanity CMS search via /api/global-search
  useEffect(() => {
    if (!open) return;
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
  }, [query, open]);

  const staticResults = useMemo(() => {
    if (!query.trim()) return [];
    return searchStaticIndex(query, 24);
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
  const visibleList: GlobalSearchItem[] = trimmedQuery
    ? filteredResults
    : QUICK_ACCESS_ITEMS;

  // Reset highlight when list changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query, activeTab, visibleList.length]);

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

  const navigateToItem = (item: GlobalSearchItem) => {
    if (trimmedQuery) {
      saveRecentSearch(trimmedQuery);
    }
    onClose();
    if (item.external) {
      window.open(item.href, "_blank", "noopener,noreferrer");
    } else {
      router.push(item.href);
    }
  };

  const askBrandStrategist = () => {
    if (trimmedQuery) {
      saveRecentSearch(trimmedQuery);
    }
    onClose();
    const target = trimmedQuery
      ? `/studio/do-it-ai?prompt=${encodeURIComponent(trimmedQuery)}`
      : "/studio/do-it-ai";
    router.push(target);
  };

  const openFullSearchPage = () => {
    if (trimmedQuery) {
      saveRecentSearch(trimmedQuery);
    }
    onClose();
    const params = new URLSearchParams();
    if (trimmedQuery) params.set("q", trimmedQuery);
    if (activeTab !== "all") params.set("tab", activeTab);
    const qs = params.toString();
    router.push(qs ? `/search?${qs}` : "/search");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }

    const totalOptions = visibleList.length + (trimmedQuery ? 1 : 0);
    if (totalOptions === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % totalOptions);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + totalOptions) % totalOptions);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selectedIndex < visibleList.length) {
        navigateToItem(visibleList[selectedIndex]);
      } else if (trimmedQuery) {
        askBrandStrategist();
      }
    }
  };

  if (!mounted || !open) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global site search"
      className="fixed inset-0 z-[10050] flex items-start justify-center bg-slate-950/60 px-3 pt-[8vh] backdrop-blur-sm sm:px-6 sm:pt-[11vh]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        onKeyDown={handleKeyDown}
        className="flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-2xl shadow-slate-950/25 dark:border-slate-700/90 dark:bg-[#0B1222]"
      >
        {/* Top Search Input Bar */}
        <div className="flex shrink-0 items-center gap-3 border-b border-slate-200/80 px-4 py-3.5 sm:px-5 dark:border-slate-800">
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
            placeholder="Search 90+ tools, Studio workbenches, articles, prompts, free resources..."
            aria-label="Search Do It With AI Tools"
            className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-base dark:text-white dark:placeholder:text-slate-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              aria-label="Clear search text"
              className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="hidden rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[10px] font-bold text-slate-500 transition hover:border-slate-300 hover:text-slate-800 sm:inline-block dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
          >
            ESC
          </button>
        </div>

        {/* Category Filter Pills (shown when searching) */}
        {trimmedQuery.length > 0 && (
          <div className="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-slate-200/70 bg-slate-50/70 px-4 py-2.5 sm:px-5 dark:border-slate-800/80 dark:bg-[#080E1C]">
            {FILTER_TABS.map((tab) => {
              const active = activeTab === tab.id;
              const count = tabCounts[tab.id];
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold transition ${
                    active
                      ? "border-[#5271FF] bg-[#5271FF] text-white"
                      : "border-slate-200/90 bg-white text-slate-600 hover:border-[#5271FF]/40 hover:text-[#4361EE] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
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

        {/* Scrollable Results / Quick Access Body */}
        <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-4">
          {/* Empty State: Recent Searches */}
          {!trimmedQuery && recentSearches.length > 0 && (
            <div className="mb-4 px-1">
              <div className="mb-2 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  Recent Searches
                </span>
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
                  className="text-[10px] font-semibold text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  Clear
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {recentSearches.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-[#5271FF]/40 hover:text-[#4361EE] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Section Heading */}
          <p className="mb-2 px-2 text-[10px] font-bold tracking-wider text-slate-400 uppercase dark:text-slate-500">
            {trimmedQuery
              ? `Matching Results (${visibleList.length})`
              : "Quick Access"}
          </p>

          {/* Items List */}
          {visibleList.length > 0 ? (
            <div className="space-y-1">
              {visibleList.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => navigateToItem(item)}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition ${
                      isSelected
                        ? "border-[#5271FF]/45 bg-[#5271FF]/[0.07] dark:border-[#5271FF]/50 dark:bg-[#5271FF]/15"
                        : "border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    }`}
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-white shadow-2xs dark:border-slate-700 dark:bg-slate-900">
                        <ItemIcon type={item.type} />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate text-sm font-bold text-slate-900 dark:text-white">
                            {item.title}
                          </span>
                          <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {item.badge}
                          </span>
                        </div>
                        <p className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                          {item.description}
                        </p>
                      </div>
                    </div>
                    <ArrowRight
                      className={`h-4 w-4 shrink-0 transition ${
                        isSelected
                          ? "translate-x-0.5 text-[#5271FF] dark:text-[#9aabff]"
                          : "text-slate-300 dark:text-slate-600"
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-center dark:border-slate-800">
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                {loadingDynamic
                  ? "Searching articles & free resources..."
                  : `No direct matches for "${trimmedQuery}"`}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Try another keyword or ask the Brand Strategist AI Agent below.
              </p>
            </div>
          )}

          {/* Brand Strategist AI Fallback Row */}
          {trimmedQuery.length > 0 && (
            <div className="mt-3 border-t border-slate-200/80 pt-3 dark:border-slate-800">
              <button
                type="button"
                onMouseEnter={() => setSelectedIndex(visibleList.length)}
                onClick={askBrandStrategist}
                className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 text-left transition ${
                  selectedIndex === visibleList.length
                    ? "border-[#5271FF] bg-gradient-to-r from-[#5271FF]/12 to-sky-500/10 dark:bg-[#5271FF]/20"
                    : "border-[#5271FF]/25 bg-[#5271FF]/[0.04] hover:border-[#5271FF]/50 dark:border-[#5271FF]/30 dark:bg-[#5271FF]/10"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#5271FF] text-white shadow-xs">
                    <Bot className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-slate-900 dark:text-white">
                      Ask Brand Strategist AI about &ldquo;{trimmedQuery}&rdquo;
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Pre-fills your query directly inside /studio/do-it-ai
                    </p>
                  </div>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[#5271FF] dark:text-[#9aabff]"
                  aria-hidden="true"
                />
              </button>
            </div>
          )}
        </div>

        {/* Keyboard Hints & Full Search Page Link Footer */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/80 px-4 py-2.5 text-[11px] text-slate-500 sm:px-5 dark:border-slate-800 dark:bg-[#080E1C] dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px] dark:border-slate-700 dark:bg-slate-800">
                ↑↓
              </kbd>
              Navigate
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px] dark:border-slate-700 dark:bg-slate-800">
                ↵
              </kbd>
              Open
            </span>
          </div>
          {trimmedQuery.length > 0 ? (
            <button
              type="button"
              onClick={openFullSearchPage}
              className="inline-flex items-center gap-1 font-bold text-[#4361EE] transition hover:text-[#5271FF] dark:text-[#9aabff] dark:hover:text-white"
            >
              View all results
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={openFullSearchPage}
              className="hidden font-semibold text-slate-500 transition hover:text-[#4361EE] sm:inline-flex sm:items-center sm:gap-1 dark:text-slate-400 dark:hover:text-[#9aabff]"
            >
              Open full search page
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
