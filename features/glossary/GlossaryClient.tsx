"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Filter,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  COMPETENCY_LEVEL_META,
  GLOSSARY_ALPHABET,
  GLOSSARY_CANONICAL_URL,
  GLOSSARY_CATEGORIES,
  GLOSSARY_FAQS,
  GLOSSARY_PDF_PATH,
  PRIMARY_SOURCES,
  getGlossaryLetterKey,
  type CompetencyLevel,
  type GlossaryCategoryId,
  type GlossaryTerm,
} from "@/lib/glossary";

type PresetId =
  | "all"
  | "top20"
  | "highlights2027"
  | "seo-ai-search"
  | "ai-rag-mcp"
  | "analytics-paid";

const ROLE_PRESETS: Array<{
  id: PresetId;
  label: string;
  description: string;
}> = [
  {
    id: "all",
    label: "All Terms",
    description: "Full 11-category 2027 reference",
  },
  {
    id: "top20",
    label: "Top 20 Beginner Essentials",
    description: "Start here first",
  },
  {
    id: "highlights2027",
    label: "2027 Standout Terms",
    description: "MCP, AEO/GEO, SPF/DKIM, PLG, SSR vs. CSR",
  },
  {
    id: "seo-ai-search",
    label: "SEO & AI Search",
    description: "Technical SEO, AEO, GEO, E-E-A-T, Schema",
  },
  {
    id: "ai-rag-mcp",
    label: "LLMs, RAG, Agents & MCP",
    description: "Modern AI & builder systems",
  },
  {
    id: "analytics-paid",
    label: "Analytics & Economics",
    description: "GSC, GA4, UTMs, CAC, LTV, ROAS",
  },
];

const LEVEL_BADGE_STYLES: Record<CompetencyLevel, string> = {
  essential:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-300",
  working:
    "border-[#5271FF]/30 bg-[#5271FF]/10 text-[#4361EE] dark:border-[#5271FF]/40 dark:bg-[#5271FF]/15 dark:text-[#9aabff]",
  advanced:
    "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:border-violet-400/35 dark:bg-violet-500/15 dark:text-violet-300",
  watchlist:
    "border-amber-500/35 bg-amber-500/10 text-amber-800 dark:border-amber-400/35 dark:bg-amber-500/15 dark:text-amber-300",
};

const ORIGIN_LABELS: Record<NonNullable<GlossaryTerm["termOrigin"]>, string> = {
  official: "Official Term",
  practitioner: "Practitioner Label",
  standard: "Web / Open Standard",
  legacy: "Legacy Name",
};

function trackPdfAction(action: "download" | "view") {
  try {
    const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void })
      .gtag;
    if (typeof gtag === "function") {
      gtag("event", `glossary_pdf_${action}`, {
        event_category: "glossary_field_guide",
        event_label: "2027_digital_marketing_ai_glossary_pdf",
      });
    }
  } catch {
    // Non-blocking analytics
  }
}

export function GlossaryPdfCtaButtons({
  compact = false,
}: {
  compact?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <a
        href={`${GLOSSARY_PDF_PATH}?download=1`}
        onClick={() => trackPdfAction("download")}
        className={`inline-flex items-center gap-2 rounded-xl bg-[#5271FF] font-bold text-white shadow-sm transition hover:bg-[#4361EE] ${
          compact ? "px-3.5 py-2 text-xs" : "px-4 py-2.5 text-sm"
        }`}
      >
        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Download Free 39-Page PDF</span>
      </a>
      <a
        href={GLOSSARY_PDF_PATH}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackPdfAction("view")}
        className={`inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white font-semibold text-slate-800 transition hover:border-[#5271FF]/60 hover:text-[#4361EE] dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200 dark:hover:border-[#5271FF]/60 dark:hover:text-[#9aabff] ${
          compact ? "px-3 py-2 text-xs" : "px-4 py-2.5 text-sm"
        }`}
      >
        <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>View PDF</span>
      </a>
    </div>
  );
}

interface GlossaryExplorerProps {
  terms: GlossaryTerm[];
}

export function GlossaryExplorer({ terms }: GlossaryExplorerProps) {
  const [query, setQuery] = useState("");
  const [preset, setPreset] = useState<PresetId>("all");
  const [selectedCategory, setSelectedCategory] = useState<
    GlossaryCategoryId | "all"
  >("all");
  const [selectedLevel, setSelectedLevel] = useState<CompetencyLevel | "all">(
    "all",
  );
  const [selectedLetter, setSelectedLetter] = useState<string | "all">("all");
  const [showAzBar, setShowAzBar] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const termMap = useMemo(() => {
    const map = new Map<string, GlossaryTerm>();
    for (const item of terms) map.set(item.slug, item);
    return map;
  }, [terms]);

  const termsByCategory = useMemo(() => {
    const grouped = new Map<GlossaryCategoryId, GlossaryTerm[]>();
    for (const cat of GLOSSARY_CATEGORIES) {
      grouped.set(cat.id, []);
    }
    for (const item of terms) {
      grouped.get(item.category)?.push(item);
    }
    return grouped;
  }, [terms]);

  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    for (const item of terms) {
      set.add(getGlossaryLetterKey(item.term));
    }
    return set;
  }, [terms]);

  const matchingSlugSet = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matched = new Set<string>();

    for (const item of terms) {
      if (preset === "top20" && !item.isTop20) continue;
      if (preset === "highlights2027" && !item.is2027Highlight) continue;
      if (
        preset === "seo-ai-search" &&
        item.category !== "seo-fundamentals" &&
        item.category !== "ai-search-aeo-geo" &&
        item.category !== "content-ux-cro"
      ) {
        continue;
      }
      if (
        preset === "ai-rag-mcp" &&
        item.category !== "ai-llm-foundations" &&
        item.category !== "chatbots-rag-agents" &&
        item.category !== "apis-web-builder"
      ) {
        continue;
      }
      if (
        preset === "analytics-paid" &&
        item.category !== "analytics-measurement" &&
        item.category !== "paid-economics" &&
        item.category !== "strategy-business"
      ) {
        continue;
      }

      if (selectedCategory !== "all" && item.category !== selectedCategory) {
        continue;
      }
      if (selectedLevel !== "all" && item.level !== selectedLevel) {
        continue;
      }
      if (
        selectedLetter !== "all" &&
        getGlossaryLetterKey(item.term) !== selectedLetter
      ) {
        continue;
      }

      if (q) {
        const haystack =
          `${item.term} ${item.fullForm} ${item.meaning} ${item.whyItMatters} ${item.practicalStep || ""}`.toLowerCase();
        if (!haystack.includes(q)) continue;
      }

      matched.add(item.slug);
    }

    return matched;
  }, [terms, query, preset, selectedCategory, selectedLevel, selectedLetter]);

  const hasActiveFilter =
    query.trim().length > 0 ||
    preset !== "all" ||
    selectedCategory !== "all" ||
    selectedLevel !== "all" ||
    selectedLetter !== "all";

  const clearAllFilters = () => {
    setQuery("");
    setPreset("all");
    setSelectedCategory("all");
    setSelectedLevel("all");
    setSelectedLetter("all");
  };

  const handleJumpToTerm = (slug: string) => {
    if (!matchingSlugSet.has(slug)) {
      clearAllFilters();
    }
    requestAnimationFrame(() => {
      const el = document.getElementById(`term-${slug}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        window.history.replaceState(null, "", `#term-${slug}`);
      }
    });
  };

  const handleCopyAnchor = async (slug: string) => {
    const shareUrl = `${GLOSSARY_CANONICAL_URL}#term-${slug}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedSlug(slug);
      setTimeout(() => {
        setCopiedSlug((prev) => (prev === slug ? null : prev));
      }, 1800);
    } catch {
      window.history.replaceState(null, "", `#term-${slug}`);
    }
  };

  return (
    <section
      id="glossary-explorer"
      aria-label="Interactive 2027 Digital Marketing, SEO and AI Glossary Explorer"
      className="scroll-mt-24 space-y-6"
    >
      {/* Executive Sticky Control Bar */}
      <div className="sticky top-[78px] z-30 rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-md backdrop-blur-xl dark:border-slate-800 dark:bg-[#0D1527]/95 sm:p-5">
        {/* Search Input + Quick Controls */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="glossary-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${terms.length} acronyms & terms (e.g., AEO, MCP, RAG, GA4, INP, ROAS, SPF, ChatGPT)...`}
              aria-label="Search glossary terms and acronyms"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#5271FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5271FF]/20 dark:border-slate-700 dark:bg-[#0B1222] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#5271FF] dark:focus:bg-[#0B1222]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search query"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Level Filter Select */}
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-200">
              <Filter className="h-3.5 w-3.5 text-[#5271FF]" aria-hidden="true" />
              <label htmlFor="glossary-level-select" className="sr-only">
                Filter by competency level
              </label>
              <select
                id="glossary-level-select"
                value={selectedLevel}
                onChange={(e) =>
                  setSelectedLevel(e.target.value as CompetencyLevel | "all")
                }
                className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none dark:text-slate-100"
              >
                <option value="all" className="bg-white dark:bg-[#0B1222]">
                  All Levels
                </option>
                <option value="essential" className="bg-white dark:bg-[#0B1222]">
                  Essential
                </option>
                <option value="working" className="bg-white dark:bg-[#0B1222]">
                  Working Knowledge
                </option>
                <option value="advanced" className="bg-white dark:bg-[#0B1222]">
                  Advanced
                </option>
                <option value="watchlist" className="bg-white dark:bg-[#0B1222]">
                  Watchlist / 2027
                </option>
              </select>
            </div>

            {/* Optional A-Z Shortcut Toggle */}
            <button
              type="button"
              onClick={() => setShowAzBar((v) => !v)}
              aria-expanded={showAzBar}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                showAzBar || selectedLetter !== "all"
                  ? "border-[#5271FF]/50 bg-[#5271FF]/10 text-[#4361EE] dark:border-[#5271FF]/50 dark:bg-[#5271FF]/20 dark:text-[#9aabff]"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-300"
              }`}
            >
              <span>A–Z Lookup</span>
              {selectedLetter !== "all" && (
                <span className="rounded bg-[#5271FF] px-1.5 py-0.5 text-[10px] text-white">
                  {selectedLetter}
                </span>
              )}
            </button>

            <span className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold tabular-nums text-slate-700 dark:border-slate-800 dark:bg-[#0B1222] dark:text-slate-300">
              Showing {matchingSlugSet.size} / {terms.length}
            </span>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-500/15 dark:border-rose-400/35 dark:text-rose-300"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Role / Goal Presets Row */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {ROLE_PRESETS.map((item) => {
            const active = preset === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setPreset(item.id);
                  if (item.id !== "all") {
                    setSelectedCategory("all");
                  }
                }}
                title={item.description}
                className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                  active
                    ? "border-[#5271FF] bg-[#5271FF] text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:border-[#5271FF]/40 hover:text-[#4361EE] dark:border-slate-700/90 dark:bg-[#0B1222] dark:text-slate-300 dark:hover:border-[#5271FF]/50 dark:hover:text-[#9aabff]"
                }`}
              >
                {item.id === "all" ? `All ${terms.length} Terms` : item.label}
              </button>
            );
          })}
        </div>

        {/* Category-First Filter Chips (11 Modern 2027 Work Areas) */}
        <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
              selectedCategory === "all"
                ? "border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900"
                : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0B1222] dark:text-slate-300"
            }`}
          >
            All 11 Areas
          </button>
          {GLOSSARY_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            const catTerms = termsByCategory.get(cat.id) || [];
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setPreset("all");
                }}
                className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                  active
                    ? "border-[#5271FF] bg-[#5271FF]/15 font-bold text-[#4361EE] dark:border-[#5271FF] dark:bg-[#5271FF]/25 dark:text-[#b4c2ff]"
                    : "border-slate-200 bg-white text-slate-600 hover:border-[#5271FF]/40 hover:text-slate-900 dark:border-slate-800 dark:bg-[#0B1222] dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {String(cat.order).padStart(2, "0")}. {cat.shortTitle}{" "}
                <span className="opacity-65">({catTerms.length})</span>
              </button>
            );
          })}
        </div>

        {/* Optional Quick-Jump A-Z Utility Filter */}
        {showAzBar && (
          <div className="mt-3 flex flex-wrap items-center gap-1 border-t border-slate-200/80 pt-3 dark:border-slate-800">
            <span className="mr-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Quick Filter:
            </span>
            <button
              type="button"
              onClick={() => setSelectedLetter("all")}
              className={`rounded-md border px-2 py-1 text-[11px] font-bold transition ${
                selectedLetter === "all"
                  ? "border-[#5271FF] bg-[#5271FF] text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-[#5271FF]/50 dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-300"
              }`}
            >
              All
            </button>
            {GLOSSARY_ALPHABET.map((letter) => {
              const hasEntries = availableLetters.has(letter);
              const active = selectedLetter === letter;
              return (
                <button
                  key={letter}
                  type="button"
                  disabled={!hasEntries}
                  onClick={() =>
                    setSelectedLetter(active ? "all" : letter)
                  }
                  className={`min-w-[26px] rounded-md border px-1.5 py-1 text-[11px] font-bold transition ${
                    active
                      ? "border-[#5271FF] bg-[#5271FF] text-white"
                      : hasEntries
                        ? "border-slate-200 bg-white text-slate-700 hover:border-[#5271FF]/50 hover:text-[#4361EE] dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-200"
                        : "cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300 dark:border-slate-800/60 dark:bg-slate-900/40 dark:text-slate-600"
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Empty Search State */}
      {matchingSlugSet.size === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#111827]">
          <p className="text-base font-bold text-slate-900 dark:text-white">
            No glossary terms match &ldquo;{query}&rdquo; with your current filters.
          </p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Try searching an acronym like <code className="font-mono">AEO</code>,{" "}
            <code className="font-mono">MCP</code>,{" "}
            <code className="font-mono">RAG</code>,{" "}
            <code className="font-mono">GA4</code>, or reset active filters.
          </p>
          <button
            type="button"
            onClick={clearAllFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#5271FF] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#4361EE]"
          >
            Reset All Filters
          </button>
        </div>
      )}

      {/* 11 Category-First Sections — All 369 Terms Rendered in SSR HTML */}
      <div className="space-y-12">
        {GLOSSARY_CATEGORIES.map((category) => {
          const catTerms = termsByCategory.get(category.id) || [];
          const visibleCount = catTerms.filter((t) =>
            matchingSlugSet.has(t.slug),
          ).length;

          return (
            <section
              key={category.id}
              id={`category-${category.id}`}
              hidden={visibleCount === 0}
              className="scroll-mt-36 space-y-5"
            >
              {/* Category Header Card (Uniform 1px border) */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-[#111827] sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#5271FF]/25 bg-[#5271FF]/10 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#4361EE] dark:border-[#5271FF]/35 dark:bg-[#5271FF]/15 dark:text-[#9aabff]">
                    <span>
                      Area {String(category.order).padStart(2, "0")} of{" "}
                      {GLOSSARY_CATEGORIES.length}
                    </span>
                  </span>
                  <span className="text-xs font-bold tabular-nums text-slate-500 dark:text-slate-400">
                    {visibleCount === catTerms.length
                      ? `${catTerms.length} terms`
                      : `${visibleCount} of ${catTerms.length} matching`}
                  </span>
                </div>

                <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {category.title}
                </h2>
                <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {category.summary}
                </p>
                <p className="mt-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Core question:{" "}
                  <span className="text-slate-700 dark:text-slate-200">
                    {category.coreQuestion}
                  </span>
                </p>
                {category.editorialNote && (
                  <p className="mt-3 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 text-xs leading-relaxed text-slate-600 dark:border-slate-700/80 dark:bg-[#0B1222] dark:text-slate-300">
                    <strong className="text-slate-900 dark:text-white">
                      Editorial Note:{" "}
                    </strong>
                    {category.editorialNote}
                  </p>
                )}
              </div>

              {/* 2-Column Responsive Term Cards */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {catTerms.map((entry) => {
                  const isVisible = matchingSlugSet.has(entry.slug);
                  const isCopied = copiedSlug === entry.slug;

                  return (
                    <article
                      key={entry.slug}
                      id={`term-${entry.slug}`}
                      hidden={!isVisible}
                      className="group scroll-mt-36 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#5271FF]/45 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-[#5271FF]/50"
                    >
                      <div>
                        {/* Card Top Row: Term Title + Badges + Copy Link */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                              {entry.term}
                            </h3>
                            <p className="mt-0.5 text-xs font-semibold text-[#4361EE] dark:text-[#9aabff]">
                              {entry.fullForm}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleCopyAnchor(entry.slug)}
                            aria-label={`Copy direct link to ${entry.term}`}
                            title="Copy direct link to this definition"
                            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-500 transition hover:border-[#5271FF]/50 hover:text-[#4361EE] dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-400 dark:hover:text-[#9aabff]"
                          >
                            {isCopied ? (
                              <>
                                <Check
                                  className="h-3 w-3 text-emerald-500"
                                  aria-hidden="true"
                                />
                                <span className="text-emerald-600 dark:text-emerald-400">
                                  Copied
                                </span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" aria-hidden="true" />
                                <span className="hidden sm:inline">Link</span>
                              </>
                            )}
                          </button>
                        </div>

                        {/* Metadata Pills Row */}
                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${LEVEL_BADGE_STYLES[entry.level]}`}
                          >
                            {COMPETENCY_LEVEL_META[entry.level].shortLabel}
                          </span>
                          {entry.termOrigin && (
                            <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300">
                              {ORIGIN_LABELS[entry.termOrigin]}
                            </span>
                          )}
                          {entry.isTop20 && (
                            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:border-emerald-400/35 dark:text-emerald-300">
                              Top 20 Start Here
                            </span>
                          )}
                          {entry.is2027Highlight && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-2 py-0.5 text-[10px] font-bold text-[#4361EE] dark:border-[#5271FF]/40 dark:text-[#b4c2ff]">
                              <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                              2027 Key
                            </span>
                          )}
                        </div>

                        {/* 3-Layer Body */}
                        <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                          {entry.meaning}
                        </p>

                        <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          <strong className="font-bold text-slate-800 dark:text-slate-200">
                            Why it matters:{" "}
                          </strong>
                          {entry.whyItMatters}
                        </p>

                        {entry.practicalStep && (
                          <p className="mt-2 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-2 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-[#0B1222] dark:text-slate-300">
                            <strong className="font-bold text-[#4361EE] dark:text-[#9aabff]">
                              What to do next:{" "}
                            </strong>
                            {entry.practicalStep}
                          </p>
                        )}
                      </div>

                      {/* Card Footer: Related Term Chips + Verified Internal Tool/Guide CTA */}
                      {(entry.relatedSlugs?.length || entry.internalLink) && (
                        <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-3 dark:border-slate-800/80">
                          {entry.relatedSlugs && entry.relatedSlugs.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Related:
                              </span>
                              {entry.relatedSlugs.map((relSlug) => {
                                const relItem = termMap.get(relSlug);
                                if (!relItem) return null;
                                return (
                                  <button
                                    key={relSlug}
                                    type="button"
                                    onClick={() => handleJumpToTerm(relSlug)}
                                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-600 transition hover:border-[#5271FF]/50 hover:text-[#4361EE] dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-300 dark:hover:text-[#9aabff]"
                                  >
                                    {relItem.term}
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {entry.internalLink && (
                            <Link
                              href={entry.internalLink.href}
                              prefetch={false}
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4361EE] transition hover:underline dark:text-[#9aabff]"
                            >
                              <span>
                                {entry.internalLink.kind === "tool"
                                  ? "Try Free Tool:"
                                  : entry.internalLink.kind === "study"
                                    ? "Read Research:"
                                    : entry.internalLink.kind === "prompt"
                                      ? "Open Prompts:"
                                      : entry.internalLink.kind === "studio"
                                        ? "Explore Studio:"
                                        : "Read Guide:"}{" "}
                                {entry.internalLink.label}
                              </span>
                              <ArrowRight
                                className="h-3.5 w-3.5 shrink-0"
                                aria-hidden="true"
                              />
                            </Link>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}

export function GlossaryFaqAccordion() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {GLOSSARY_FAQS.map((faq, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div
            key={faq.question}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827]"
          >
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-slate-900 transition hover:bg-slate-50/70 dark:text-white dark:hover:bg-slate-900/50 sm:text-base"
            >
              <span>{faq.question}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                  isOpen ? "rotate-180 text-[#5271FF]" : ""
                }`}
                aria-hidden="true"
              />
            </button>
            <div
              hidden={!isOpen}
              className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300"
            >
              {faq.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function GlossarySourcesDrawer() {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <BookOpen className="h-4 w-4 text-[#5271FF]" aria-hidden="true" />
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            Primary Documentation &amp; Research Sources ({PRIMARY_SOURCES.length})
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-[#5271FF]/50 hover:text-[#4361EE] dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-200"
        >
          <span>{open ? "Hide Sources" : "Inspect Primary Sources"}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
        Every platform rule, model snapshot, protocol status, and measurement definition in this guide was verified against official primary documentation (Google Search Central, GA4, OpenAI, Anthropic, Google Cloud, MCP Specification, OWASP, C2PA, and the European Commission).
      </p>

      <div hidden={!open} className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-2">
        {PRIMARY_SOURCES.map((src) => (
          <a
            key={src.id}
            href={src.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 transition hover:border-[#5271FF]/50 hover:bg-white dark:border-slate-800 dark:bg-[#0B1222] dark:hover:bg-slate-900"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#4361EE] dark:text-[#9aabff]">
                <span>
                  [{src.id}] {src.publisher}
                </span>
                <ExternalLink className="h-3 w-3 shrink-0 opacity-70" aria-hidden="true" />
              </div>
              <p className="mt-1 text-xs font-extrabold text-slate-900 group-hover:text-[#4361EE] dark:text-white dark:group-hover:text-[#9aabff]">
                {src.title}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                {src.note}
              </p>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
