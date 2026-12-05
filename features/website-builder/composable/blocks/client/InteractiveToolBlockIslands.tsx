"use client";

import { accountLocalStorage } from "@/lib/auth/session-isolation";
import React, { useEffect, useId, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, KeyRound, Play, Search } from "lucide-react";
import type { ComposableCatalogToolSummary } from "../../catalog-bridge";
import {
  CARD_BORDERS,
  CARD_SHADOWS,
  CARD_SURFACES,
  ELEVATED_PANEL_SURFACES,
  GRID_COLS_2_3_4,
  HERO_SUBTEXT,
  HERO_SURFACES,
  MUTED_TEXT,
  SECONDARY_BTN,
  SECTION_SURFACES,
  SUBTLE_META_TEXT,
  renderLucideIcon,
  safeHref,
  type CardBorderVariant,
  type CardShadowVariant,
  type SurfaceVariant,
} from "../../tokens";
import { ToolApiKeyStatusBadge } from "@/features/website-builder/tools/ToolApiKeyStatusBadge";

const BYOK_STORAGE_KEY = "doitwithai-website-builder-byok-key";

function useOptionalByokKey(): [string | null, (next: string | null) => void] {
  const [byokKey, setByokKey] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = accountLocalStorage.getItem(BYOK_STORAGE_KEY);
      if (saved && saved.trim()) {
        setByokKey(saved.trim());
      }
    } catch {
      // Ignore storage access errors in sandboxed iframes
    }
  }, []);

  const updateKey = (next: string | null) => {
    setByokKey(next);
    try {
      if (next && next.trim()) {
        accountLocalStorage.setItem(BYOK_STORAGE_KEY, next.trim());
      } else {
        accountLocalStorage.removeItem(BYOK_STORAGE_KEY);
      }
    } catch {
      // Ignore storage access errors in sandboxed iframes
    }
  };

  return [byokKey, updateKey];
}

export type ToolHubHeroVariant =
  | "matte-search-first"
  | "split-live-mini"
  | "centered-editorial"
  | "bento-quick-launch"
  | "minimal-typographic";

export function ToolHubHeroClient({
  variant,
  eyebrow,
  heading,
  subheading,
  searchPlaceholder,
  primaryCtaLabel,
  primaryCtaHref,
  tools,
}: {
  variant: ToolHubHeroVariant;
  eyebrow: string;
  heading: string;
  subheading: string;
  searchPlaceholder: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  tools: ComposableCatalogToolSummary[];
}) {
  const [query, setQuery] = useState("");
  const [byokKey, saveByokKey] = useOptionalByokKey();
  const inputId = useId();

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tools.slice(0, 6);
    return tools
      .filter(
        (tool) =>
          tool.name.toLowerCase().includes(q) ||
          tool.shortDescription.toLowerCase().includes(q) ||
          tool.category.toLowerCase().includes(q),
      )
      .slice(0, 6);
  }, [query, tools]);

  const surface: SurfaceVariant =
    variant === "matte-search-first" || variant === "bento-quick-launch"
      ? "matte-dark"
      : variant === "minimal-typographic"
        ? "warm-paper"
        : "crisp-light";

  const isCentered = variant === "centered-editorial";
  const isSplit = variant === "split-live-mini";
  const leadTool = filteredTools[0] ?? tools[0];

  return (
    <section
      className={`${HERO_SURFACES[surface]} px-4 py-14 sm:px-6 sm:py-18 lg:px-8`}
    >
      <div className="mx-auto max-w-6xl">
        <div
          className={
            isSplit
              ? "grid items-center gap-10 lg:grid-cols-12"
              : isCentered
                ? "mx-auto max-w-3xl text-center"
                : "max-w-4xl"
          }
        >
          <div className={isSplit ? "lg:col-span-7" : ""}>
            <div
              className={`flex flex-wrap items-center gap-3 ${
                isCentered ? "justify-center" : "justify-between"
              }`}
            >
              {eyebrow ? (
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#3B5BDB] dark:text-[#60A5FA]">
                  {eyebrow}
                </p>
              ) : (
                <span />
              )}
              <ToolApiKeyStatusBadge
                byokKey={byokKey}
                onSaveByokKey={saveByokKey}
              />
            </div>

            <h1 className="mt-4 text-3xl font-bold tracking-[-0.02em] sm:text-5xl sm:leading-[1.1]">
              {heading}
            </h1>

            {subheading ? (
              <p
                className={`mt-4 text-base leading-relaxed sm:text-lg ${HERO_SUBTEXT[surface]} ${
                  isCentered ? "mx-auto max-w-2xl" : "max-w-2xl"
                }`}
              >
                {subheading}
              </p>
            ) : null}

            <div
              className={`mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center ${
                isCentered ? "justify-center" : ""
              }`}
            >
              <div
                className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg border px-3 ${
                  surface === "matte-dark"
                    ? "border-white/15 bg-[#1B2029] text-white"
                    : "border-slate-300 bg-white text-slate-900 dark:border-white/15 dark:bg-[#181C24] dark:text-white"
                }`}
              >
                <label htmlFor={inputId} className="sr-only">
                  {searchPlaceholder}
                </label>
                <Search
                  className="h-4 w-4 shrink-0 text-slate-400"
                  aria-hidden
                />
                <input
                  id={inputId}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                />
              </div>

              <Link
                href={leadTool ? leadTool.href : safeHref(primaryCtaHref)}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#3B5BDB] px-5 text-sm font-semibold text-white transition hover:bg-[#324EC2]"
              >
                <span>{leadTool && query.trim() ? `Open ${leadTool.name}` : primaryCtaLabel}</span>
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>

            {variant !== "minimal-typographic" && filteredTools.length > 0 ? (
              <div
                className={`mt-5 flex flex-wrap gap-2 ${
                  isCentered ? "justify-center" : ""
                }`}
              >
                {filteredTools.map((tool) => (
                  <Link
                    key={tool.slug}
                    href={tool.href}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      surface === "matte-dark"
                        ? "border-white/10 bg-white/[0.04] text-slate-200 hover:border-white/25 hover:bg-white/[0.08]"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
                    }`}
                  >
                    <span>{tool.name}</span>
                    <ArrowRight className="h-3 w-3 opacity-60" aria-hidden />
                  </Link>
                ))}
              </div>
            ) : null}
          </div>

          {isSplit && leadTool ? (
            <div className="lg:col-span-5">
              <div
                className={`rounded-xl p-6 ${ELEVATED_PANEL_SURFACES[surface]} ${CARD_BORDERS.hairline} ${CARD_SHADOWS.elevated}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#3B5BDB] dark:text-[#60A5FA]">
                    {leadTool.category}
                  </span>
                  <span className={`text-xs ${SUBTLE_META_TEXT[surface]}`}>
                    {leadTool.badge}
                  </span>
                </div>
                <h2 className="mt-2.5 text-lg font-semibold">{leadTool.name}</h2>
                <p className={`mt-2 line-clamp-2 text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
                  {leadTool.shortDescription}
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  {leadTool.kpiStats.slice(0, 4).map((stat, idx) => (
                    <div
                      key={`${stat.label}-${idx}`}
                      className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-2.5 dark:border-white/[0.08] dark:bg-white/[0.03]"
                    >
                      <div className="text-sm font-bold tabular-nums">
                        {stat.value}
                      </div>
                      <div className={`text-[11px] ${SUBTLE_META_TEXT[surface]}`}>
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
                <Link
                  href={leadTool.href}
                  className="mt-5 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-[#3B5BDB] px-4 text-sm font-semibold text-white transition hover:bg-[#324EC2]"
                >
                  <span>Open Full Tool Workspace</span>
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export type ToolDirectoryGridVariant =
  | "clean-4-element"
  | "compact-icon-row"
  | "category-buckets"
  | "bento-featured"
  | "searchable-table";

export function ToolDirectoryGridClient({
  variant,
  columns,
  surface,
  border,
  shadow,
  heading,
  subheading,
  showSearch,
  tools,
  categories,
}: {
  variant: ToolDirectoryGridVariant;
  columns: 2 | 3 | 4;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  heading: string;
  subheading: string;
  showSearch: boolean;
  tools: ComposableCatalogToolSummary[];
  categories: Array<{ slug: string; name: string }>;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const searchId = useId();

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tools.filter((tool) => {
      const catMatch =
        activeCategory === "all" || tool.categorySlug === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.shortDescription.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q)
      );
    });
  }, [tools, searchQuery, activeCategory]);

  const cardSurface =
    surface === "matte-dark"
      ? CARD_SURFACES["matte-dark"]
      : ELEVATED_PANEL_SURFACES[surface];

  const groupedByCategory = useMemo(() => {
    const map = new Map<string, ComposableCatalogToolSummary[]>();
    for (const tool of filteredTools) {
      const bucket = map.get(tool.category) ?? [];
      bucket.push(tool);
      map.set(tool.category, bucket);
    }
    return Array.from(map.entries());
  }, [filteredTools]);

  return (
    <section
      id="tools-directory"
      className={`${SECTION_SURFACES[surface]} px-4 py-14 sm:px-6 sm:py-16 lg:px-8`}
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {heading}
            </h2>
            {subheading ? (
              <p className={`mt-2.5 text-base leading-relaxed ${MUTED_TEXT[surface]}`}>
                {subheading}
              </p>
            ) : null}
          </div>
          <span className={`text-xs font-medium tabular-nums ${SUBTLE_META_TEXT[surface]}`}>
            Showing {filteredTools.length} of {tools.length} live tools
          </span>
        </div>

        {showSearch ? (
          <div className="mt-6 space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div
                className={`flex w-full items-center gap-2 rounded-lg border px-3 sm:max-w-sm ${
                  surface === "matte-dark"
                    ? "border-white/15 bg-[#1B2029] text-white"
                    : "border-slate-200 bg-white text-slate-900 dark:border-white/12 dark:bg-[#181C24] dark:text-white"
                }`}
              >
                <label htmlFor={searchId} className="sr-only">
                  Filter tools by name or capability
                </label>
                <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
                <input
                  id={searchId}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter tools by name or task..."
                  className="h-9 w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <button
                  type="button"
                  onClick={() => setActiveCategory("all")}
                  className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    activeCategory === "all"
                      ? "bg-[#3B5BDB] text-white"
                      : surface === "matte-dark"
                        ? "bg-white/[0.06] text-slate-300 hover:bg-white/[0.12]"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/[0.12]"
                  }`}
                >
                  All Tools
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => setActiveCategory(cat.slug)}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      activeCategory === cat.slug
                        ? "bg-[#3B5BDB] text-white"
                        : surface === "matte-dark"
                          ? "bg-white/[0.06] text-slate-300 hover:bg-white/[0.12]"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/[0.12]"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {filteredTools.length === 0 ? (
          <div
            className={`mt-8 rounded-xl p-8 text-center ${cardSurface} ${CARD_BORDERS[border]}`}
          >
            <p className="text-sm font-medium">
              No tools match your current filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveCategory("all");
              }}
              className={`mt-3 inline-flex h-9 items-center rounded-lg px-4 text-xs font-semibold transition ${SECONDARY_BTN[surface]}`}
            >
              Reset filters
            </button>
          </div>
        ) : variant === "compact-icon-row" ? (
          <div className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredTools.map((tool) => (
              <Link
                key={tool.slug}
                href={tool.href}
                className={`group flex items-center justify-between gap-3 rounded-xl px-4 py-3.5 transition hover:border-[#3B5BDB]/60 ${cardSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#3B5BDB]/10 text-[#3B5BDB] dark:bg-[#4F6BFF]/15 dark:text-[#7892FF]">
                    {renderLucideIcon("wrench", "h-4 w-4")}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold group-hover:text-[#3B5BDB] dark:group-hover:text-[#7892FF]">
                      {tool.name}
                    </div>
                    <div className={`truncate text-xs ${SUBTLE_META_TEXT[surface]}`}>
                      {tool.shortDescription}
                    </div>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#3B5BDB] dark:text-[#7892FF]">
                  <span>Open</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </span>
              </Link>
            ))}
          </div>
        ) : variant === "category-buckets" ? (
          <div className="mt-8 space-y-8">
            {groupedByCategory.map(([categoryName, items]) => (
              <div key={categoryName}>
                <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-2 dark:border-white/[0.08]">
                  <h3 className="text-base font-semibold">{categoryName}</h3>
                  <span className={`text-xs tabular-nums ${SUBTLE_META_TEXT[surface]}`}>
                    {items.length} tools
                  </span>
                </div>
                <div className={`grid gap-4 ${GRID_COLS_2_3_4[columns]}`}>
                  {items.map((tool) => (
                    <Link
                      key={tool.slug}
                      href={tool.href}
                      className={`group flex flex-col justify-between rounded-xl p-5 transition hover:border-[#3B5BDB]/60 ${cardSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#3B5BDB]/10 text-[#3B5BDB] dark:text-[#7892FF]">
                            {renderLucideIcon("search", "h-4 w-4")}
                          </span>
                          <h4 className="text-base font-semibold group-hover:text-[#3B5BDB] dark:group-hover:text-[#7892FF]">
                            {tool.name}
                          </h4>
                        </div>
                        <p className={`mt-2.5 line-clamp-2 text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
                          {tool.shortDescription}
                        </p>
                      </div>
                      <div className="mt-4 flex items-center justify-between text-xs">
                        <span className={SUBTLE_META_TEXT[surface]}>{tool.badge}</span>
                        <span className="inline-flex items-center gap-1 font-medium text-[#3B5BDB] dark:text-[#7892FF]">
                          <span>Open</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : variant === "bento-featured" ? (
          <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
            {filteredTools.map((tool, idx) => (
              <Link
                key={tool.slug}
                href={tool.href}
                className={`group flex flex-col justify-between rounded-xl p-6 transition hover:border-[#3B5BDB]/60 ${
                  idx === 0 ? "lg:col-span-2" : ""
                } ${cardSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-medium ${SUBTLE_META_TEXT[surface]}`}>
                      {tool.category}
                    </span>
                    <span className={`text-xs ${SUBTLE_META_TEXT[surface]}`}>
                      {tool.badge}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-lg font-semibold group-hover:text-[#3B5BDB] dark:group-hover:text-[#7892FF]">
                    {tool.name}
                  </h3>
                  <p className={`mt-2 line-clamp-2 text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
                    {tool.shortDescription}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-end text-xs font-semibold text-[#3B5BDB] dark:text-[#7892FF]">
                  <span>Open authentic workspace</span>
                  <ArrowRight className="ml-1 h-3.5 w-3.5" aria-hidden />
                </div>
              </Link>
            ))}
          </div>
        ) : variant === "searchable-table" ? (
          <div className="mt-8">
            <div
              className={`hidden overflow-x-auto rounded-xl md:block ${cardSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
            >
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/[0.08]">
                    <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider">
                      Tool
                    </th>
                    <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider">
                      Summary
                    </th>
                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/[0.08]">
                  {filteredTools.map((tool) => (
                    <tr key={tool.slug}>
                      <td className="px-5 py-3.5 font-semibold whitespace-nowrap">
                        {tool.name}
                      </td>
                      <td className={`px-5 py-3.5 whitespace-nowrap text-xs ${SUBTLE_META_TEXT[surface]}`}>
                        {tool.category}
                      </td>
                      <td className={`px-5 py-3.5 text-xs ${MUTED_TEXT[surface]}`}>
                        {tool.shortDescription}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <Link
                          href={tool.href}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/15 dark:text-slate-200"
                        >
                          <span>Open</span>
                          <ArrowRight className="h-3 w-3" aria-hidden />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 gap-3 md:hidden">
              {filteredTools.map((tool) => (
                <Link
                  key={tool.slug}
                  href={tool.href}
                  className={`flex flex-col gap-2 rounded-xl p-4 ${cardSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold">{tool.name}</span>
                    <span className={`text-[11px] ${SUBTLE_META_TEXT[surface]}`}>
                      {tool.category}
                    </span>
                  </div>
                  <p className={`line-clamp-2 text-xs ${MUTED_TEXT[surface]}`}>
                    {tool.shortDescription}
                  </p>
                  <span className="text-xs font-medium text-[#3B5BDB] dark:text-[#7892FF]">
                    Open tool &rarr;
                  </span>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className={`mt-8 grid gap-4 ${GRID_COLS_2_3_4[columns]}`}>
            {filteredTools.map((tool) => (
              <Link
                key={tool.slug}
                href={tool.href}
                className={`group flex flex-col justify-between rounded-xl p-5 transition hover:border-[#3B5BDB]/60 ${cardSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#3B5BDB]/10 text-[#3B5BDB] dark:bg-[#4F6BFF]/15 dark:text-[#7892FF]">
                      {renderLucideIcon("wrench", "h-4 w-4")}
                    </span>
                    <h3 className="text-base font-semibold leading-snug group-hover:text-[#3B5BDB] dark:group-hover:text-[#7892FF]">
                      {tool.name}
                    </h3>
                  </div>
                  <p className={`mt-3 line-clamp-2 text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
                    {tool.shortDescription}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-200/70 pt-3.5 text-xs dark:border-white/[0.08]">
                  <span className={SUBTLE_META_TEXT[surface]}>{tool.category}</span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#3B5BDB] dark:text-[#7892FF]">
                    <span>Open</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export type SingleToolWorkspaceLayout =
  | "overlapping-card"
  | "split-input-preview"
  | "full-bleed";

export function SingleToolWorkspaceClient({
  layout,
  surface,
  eyebrow,
  heading,
  subheading,
  inputLabel,
  defaultInput,
  runButtonLabel,
  tool,
}: {
  layout: SingleToolWorkspaceLayout;
  surface: SurfaceVariant;
  eyebrow: string;
  heading: string;
  subheading: string;
  inputLabel: string;
  defaultInput: string;
  runButtonLabel: string;
  tool: ComposableCatalogToolSummary;
}) {
  const [inputValue, setInputValue] = useState(defaultInput);
  const [running, setRunning] = useState(false);
  const [previewSummary, setPreviewSummary] = useState<string | null>(null);
  const [previewItems, setPreviewItems] = useState<
    Array<{ title: string; description: string }>
  >([]);
  const [byokKey, saveByokKey] = useOptionalByokKey();
  const fieldId = useId();

  const handleRunPreview = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputValue.trim() || defaultInput || tool.name;
    setRunning(true);
    try {
      const response = await fetch("/api/website-builder/run-tool", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          toolSlug: tool.slug,
          toolTitle: tool.name,
          keyword: cleaned.slice(0, 140),
          content: cleaned,
          ...(byokKey ? { customApiKey: byokKey } : {}),
        }),
      });
      if (response.ok) {
        const data = (await response.json()) as {
          summary?: string;
          items?: Array<{ title?: string; description?: string }>;
        };
        setPreviewSummary(
          data.summary || `Completed analysis for "${cleaned.slice(0, 60)}".`,
        );
        setPreviewItems(
          Array.isArray(data.items)
            ? data.items.slice(0, 3).map((item) => ({
                title: item.title || tool.name,
                description: item.description || "",
              }))
            : [],
        );
      } else {
        setPreviewSummary(
          `Prepared quick workspace check for "${cleaned.slice(0, 60)}". Open the full tool page for the complete interactive studio.`,
        );
        setPreviewItems([]);
      }
    } catch {
      setPreviewSummary(
        `Prepared quick workspace check for "${cleaned.slice(0, 60)}". Open the full tool page for live exports.`,
      );
      setPreviewItems([]);
    } finally {
      setRunning(false);
    }
  };

  const isSplit = layout === "split-input-preview";
  const isFullBleed = layout === "full-bleed";
  const heroSurface: SurfaceVariant = isFullBleed ? surface : "matte-dark";

  return (
    <section className={SECTION_SURFACES[surface]}>
      <div className={`${HERO_SURFACES[heroSurface]} px-4 py-12 sm:px-6 lg:px-8`}>
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#60A5FA]">
              {eyebrow || tool.category}
            </span>
            <ToolApiKeyStatusBadge
              byokKey={byokKey}
              onSaveByokKey={saveByokKey}
            />
          </div>
          <h2 className="mt-3 max-w-4xl text-2xl font-bold tracking-tight sm:text-4xl">
            {heading || tool.name}
          </h2>
          <p className={`mt-3 max-w-2xl text-base leading-relaxed ${HERO_SUBTEXT[heroSurface]}`}>
            {subheading || tool.shortDescription}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {tool.kpiStats.slice(0, 4).map((stat, idx) => (
              <div
                key={`${stat.label}-${idx}`}
                className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3"
              >
                <div className="text-base font-bold tabular-nums">{stat.value}</div>
                <div className={`mt-0.5 text-xs ${SUBTLE_META_TEXT[heroSurface]}`}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div
        className={`mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 ${
          layout === "overlapping-card" ? "-mt-6 pb-14" : "py-10"
        }`}
      >
        <div
          className={`rounded-xl p-6 sm:p-8 ${ELEVATED_PANEL_SURFACES[surface]} ${CARD_BORDERS.hairline} ${CARD_SHADOWS.elevated}`}
        >
          <div className={isSplit ? "grid gap-8 lg:grid-cols-2" : "space-y-6"}>
            <form onSubmit={handleRunPreview} className="space-y-4">
              <label
                htmlFor={fieldId}
                className="block text-sm font-semibold"
              >
                {inputLabel}
              </label>
              <textarea
                id={fieldId}
                rows={4}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className={`w-full rounded-xl border p-3.5 text-sm outline-none focus:border-[#3B5BDB] ${
                  surface === "matte-dark"
                    ? "border-white/15 bg-[#11141B] text-white"
                    : "border-slate-200 bg-slate-50 text-slate-900 dark:border-white/15 dark:bg-[#11141B] dark:text-white"
                }`}
              />

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={running}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#3B5BDB] px-5 text-sm font-semibold text-white transition hover:bg-[#324EC2] disabled:opacity-60"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden />
                  <span>{running ? "Running…" : runButtonLabel}</span>
                </button>

                <Link
                  href={tool.href}
                  className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-sm font-semibold transition ${SECONDARY_BTN[surface]}`}
                >
                  <span>Open Full {tool.name}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </form>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-5 dark:border-white/[0.08] dark:bg-white/[0.03]">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wider text-[#3B5BDB] dark:text-[#60A5FA]">
                <span>Workspace Output Preview</span>
                <span className="inline-flex items-center gap-1 font-normal normal-case text-slate-500 dark:text-slate-400">
                  <KeyRound className="h-3 w-3" aria-hidden />
                  {byokKey ? "Custom Key" : "Platform Default"}
                </span>
              </div>

              {previewSummary ? (
                <div className="mt-3 space-y-3">
                  <p className="text-sm leading-relaxed">{previewSummary}</p>
                  {previewItems.map((item, idx) => (
                    <div
                      key={`${item.title}-${idx}`}
                      className="rounded-lg border border-slate-200 bg-white p-3 dark:border-white/[0.08] dark:bg-[#14171D]"
                    >
                      <div className="flex items-center gap-1.5 text-xs font-semibold">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" aria-hidden />
                        <span>{item.title}</span>
                      </div>
                      {item.description ? (
                        <p className={`mt-1 text-xs ${MUTED_TEXT[surface]}`}>
                          {item.description}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : (
                <p className={`mt-3 text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
                  Enter a topic, URL, or draft above and click{" "}
                  <strong>{runButtonLabel}</strong>, or open{" "}
                  <Link href={tool.href} className="font-semibold text-[#3B5BDB] underline dark:text-[#7892FF]">
                    {tool.href}
                  </Link>{" "}
                  for the full interactive tool workspace.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export interface SyncedWriterPostItem {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  href: string;
}

export type SyncedWriterBlogVariant =
  | "editorial-cards"
  | "magazine-featured"
  | "compact-list";

export function SyncedWriterBlogClient({
  variant,
  columns,
  surface,
  border,
  shadow,
  heading,
  subheading,
  initialPosts,
}: {
  variant: SyncedWriterBlogVariant;
  columns: 2 | 3;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  heading: string;
  subheading: string;
  initialPosts: SyncedWriterPostItem[];
}) {
  const [posts, setPosts] = useState<SyncedWriterPostItem[]>(initialPosts);

  useEffect(() => {
    try {
      const raw = accountLocalStorage.getItem("doitwithai-website-builder-sites-v1");
      if (!raw) return;
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return;

      const discovered: SyncedWriterPostItem[] = [];
      const seen = new Set(initialPosts.map((p) => p.slug));

      for (const siteItem of parsed) {
        const sitePosts = (siteItem as { posts?: unknown[] })?.posts;
        if (!Array.isArray(sitePosts)) continue;
        for (const post of sitePosts) {
          const record = post as Partial<SyncedWriterPostItem> & { publishedAt?: string };
          if (!record?.slug || !record?.title || seen.has(record.slug)) continue;
          seen.add(record.slug);
          discovered.push({
            slug: record.slug,
            title: record.title,
            excerpt: record.excerpt || "Synced editorial guide from AI Content Writer.",
            category: record.category || "AI Content Writer",
            date: record.date || record.publishedAt || "2026",
            readTime: record.readTime || "4 min read",
            href: safeHref(record.href || "/guides"),
          });
          if (discovered.length >= 3) break;
        }
        if (discovered.length >= 3) break;
      }

      if (discovered.length > 0) {
        setPosts([...discovered, ...initialPosts].slice(0, 6));
      }
    } catch {
      // Keep initial SSR posts when storage is unavailable
    }
  }, [initialPosts]);

  const cardSurface =
    surface === "matte-dark"
      ? CARD_SURFACES["matte-dark"]
      : ELEVATED_PANEL_SURFACES[surface];

  return (
    <section
      className={`${SECTION_SURFACES[surface]} px-4 py-14 sm:px-6 sm:py-16 lg:px-8`}
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {heading}
            </h2>
            {subheading ? (
              <p className={`mt-2.5 text-base leading-relaxed ${MUTED_TEXT[surface]}`}>
                {subheading}
              </p>
            ) : null}
          </div>
          <Link
            href="/ai-content-writer"
            className="text-xs font-semibold text-[#3B5BDB] hover:underline dark:text-[#7892FF]"
          >
            Open AI Content Writer &rarr;
          </Link>
        </div>

        {variant === "compact-list" ? (
          <div
            className={`mt-8 divide-y divide-slate-200 rounded-xl dark:divide-white/[0.08] ${cardSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
          >
            {posts.map((post, idx) => (
              <Link
                key={`${post.slug}-${idx}`}
                href={safeHref(post.href)}
                className="flex flex-col gap-2 px-5 py-4 transition hover:bg-slate-50/70 dark:hover:bg-white/[0.03] sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold">{post.title}</div>
                  <p className={`mt-0.5 line-clamp-1 text-xs ${MUTED_TEXT[surface]}`}>
                    {post.excerpt}
                  </p>
                </div>
                <span className={`shrink-0 text-xs whitespace-nowrap ${SUBTLE_META_TEXT[surface]}`}>
                  {post.category} · {post.readTime}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className={`mt-8 grid gap-5 ${GRID_COLS_2_3_4[columns]}`}>
            {posts.map((post, idx) => (
              <Link
                key={`${post.slug}-${idx}`}
                href={safeHref(post.href)}
                className={`group flex flex-col justify-between rounded-xl p-6 transition hover:border-[#3B5BDB]/60 ${
                  variant === "magazine-featured" && idx === 0
                    ? "md:col-span-2"
                    : ""
                } ${cardSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#3B5BDB] dark:text-[#7892FF]">
                      {post.category}
                    </span>
                    <span className={SUBTLE_META_TEXT[surface]}>
                      {post.readTime}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold leading-snug group-hover:text-[#3B5BDB] dark:group-hover:text-[#7892FF]">
                    {post.title}
                  </h3>
                  <p className={`mt-2 line-clamp-2 text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
                    {post.excerpt}
                  </p>
                </div>
                <div className={`mt-5 flex items-center justify-between text-xs ${SUBTLE_META_TEXT[surface]}`}>
                  <span>{post.date}</span>
                  <span className="font-medium text-[#3B5BDB] dark:text-[#7892FF]">
                    Read article &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
