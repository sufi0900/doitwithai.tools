"use client";

import React, { useEffect, useId, useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  Menu,
  Moon,
  Sun,
  X,
} from "lucide-react";
import {
  CARD_BORDERS,
  CARD_SHADOWS,
  CARD_SURFACES,
  ELEVATED_PANEL_SURFACES,
  MUTED_TEXT,
  SECTION_SURFACES,
  SUBTLE_META_TEXT,
  renderLucideIcon,
  safeHref,
  type CardBorderVariant,
  type CardShadowVariant,
  type IconKey,
  type SurfaceVariant,
} from "../../tokens";

export interface MegaNavMenuItem {
  title: string;
  description: string;
  href: string;
  badge?: string;
  icon?: IconKey;
}

export interface MegaNavGroup {
  label: string;
  items: MegaNavMenuItem[];
}

export function MegaHeaderBlockClient({
  surface,
  border,
  brandName,
  brandBadge,
  navGroups,
  directLinks,
  primaryCtaLabel,
  primaryCtaHref,
  secondaryCtaLabel,
  secondaryCtaHref,
  showThemeToggle = true,
}: {
  surface: SurfaceVariant;
  border: CardBorderVariant;
  brandName: string;
  brandBadge?: string;
  navGroups: MegaNavGroup[];
  directLinks: Array<{ label: string; href: string }>;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  showThemeToggle?: boolean;
}) {
  const [openGroupIndex, setOpenGroupIndex] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [previewDark, setPreviewDark] = useState(surface === "matte-dark");
  const navId = useId();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenGroupIndex(null);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const toggleClosestThemeScope = () => {
    const nextDark = !previewDark;
    setPreviewDark(nextDark);
    if (typeof document !== "undefined") {
      const scope = document.querySelector("[data-composable-theme-scope]");
      if (scope instanceof HTMLElement) {
        scope.setAttribute("data-site-theme", nextDark ? "dark" : "light");
        scope.classList.toggle("dark", nextDark);
        scope.classList.toggle("light", !nextDark);
      }
    }
  };

  const panelSurface =
    surface === "matte-dark"
      ? CARD_SURFACES["matte-dark"]
      : ELEVATED_PANEL_SURFACES[surface];

  return (
    <header
      data-testid="mega-header-block"
      className={`sticky top-0 z-40 w-full backdrop-blur-md transition-colors ${SECTION_SURFACES[surface]} ${CARD_BORDERS[border]}`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <a
          href="#"
          className="flex min-w-0 items-center gap-2.5 text-sm font-bold tracking-tight sm:text-base"
        >
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#3B5BDB] text-xs font-extrabold text-white">
            {brandName.slice(0, 2).toUpperCase()}
          </span>
          <span className="truncate">{brandName}</span>
          {brandBadge ? (
            <span className="hidden rounded-md bg-[#3B5BDB]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#3B5BDB] dark:bg-[#7892FF]/15 dark:text-[#7892FF] sm:inline-block">
              {brandBadge}
            </span>
          ) : null}
        </a>

        {/* Desktop Mega Navigation */}
        <nav
          id={navId}
          aria-label={`${brandName} primary navigation`}
          className="hidden items-center gap-1 lg:flex"
        >
          {navGroups.map((group, idx) => {
            const isOpen = openGroupIndex === idx;
            return (
              <div key={`${group.label}-${idx}`} className="relative">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenGroupIndex(isOpen ? null : idx)}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition ${
                    isOpen
                      ? "bg-[#3B5BDB]/10 text-[#3B5BDB] dark:bg-white/10 dark:text-white"
                      : `${MUTED_TEXT[surface]} hover:bg-slate-100 dark:hover:bg-white/[0.06]`
                  }`}
                >
                  <span>{group.label}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden
                  />
                </button>

                {isOpen ? (
                  <div
                    role="menu"
                    className={`absolute left-0 top-11 z-50 w-[480px] rounded-2xl p-4 ${panelSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS.elevated}`}
                  >
                    <div className="grid grid-cols-2 gap-2.5">
                      {group.items.map((item, itemIdx) => (
                        <a
                          key={`${item.title}-${itemIdx}`}
                          href={safeHref(item.href)}
                          onClick={() => setOpenGroupIndex(null)}
                          className="group flex items-start gap-3 rounded-xl p-3 transition hover:bg-slate-100/80 dark:hover:bg-white/[0.06]"
                        >
                          <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#3B5BDB]/10 text-[#3B5BDB] dark:bg-[#7892FF]/15 dark:text-[#7892FF]">
                            {renderLucideIcon(item.icon || "layers", "h-4 w-4")}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-1.5 text-xs font-bold">
                              <span className="truncate">{item.title}</span>
                              {item.badge ? (
                                <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                                  {item.badge}
                                </span>
                              ) : null}
                            </span>
                            <span
                              className={`mt-0.5 line-clamp-2 block text-[11px] leading-snug ${SUBTLE_META_TEXT[surface]}`}
                            >
                              {item.description}
                            </span>
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}

          {directLinks.map((link, idx) => (
            <a
              key={`${link.label}-${idx}`}
              href={safeHref(link.href)}
              className={`inline-flex h-9 items-center rounded-lg px-3 text-xs font-semibold transition ${MUTED_TEXT[surface]} hover:bg-slate-100 dark:hover:bg-white/[0.06]`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions + Theme Toggle + Mobile Drawer Button */}
        <div className="flex items-center gap-2">
          {showThemeToggle ? (
            <button
              type="button"
              onClick={toggleClosestThemeScope}
              aria-label={previewDark ? "Switch to light mode" : "Switch to dark mode"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/10"
            >
              {previewDark ? (
                <Sun className="h-4 w-4" aria-hidden />
              ) : (
                <Moon className="h-4 w-4" aria-hidden />
              )}
            </button>
          ) : null}

          {secondaryCtaLabel ? (
            <a
              href={safeHref(secondaryCtaHref || "#")}
              className={`hidden h-9 items-center rounded-lg border border-slate-200 px-3.5 text-xs font-semibold transition hover:bg-slate-100 dark:border-white/15 dark:hover:bg-white/10 sm:inline-flex`}
            >
              {secondaryCtaLabel}
            </a>
          ) : null}

          {primaryCtaLabel ? (
            <a
              href={safeHref(primaryCtaHref)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3.5 text-xs font-semibold text-white transition hover:bg-[#324EC2]"
            >
              <span>{primaryCtaLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          ) : null}

          <button
            type="button"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 lg:hidden dark:border-white/15"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden />
            ) : (
              <Menu className="h-4 w-4" aria-hidden />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Full-Width Drawer (390px overflow-safe) */}
      {mobileMenuOpen ? (
        <div
          className={`border-t border-slate-200 px-4 py-4 lg:hidden dark:border-white/[0.08] ${panelSurface}`}
        >
          <div className="space-y-4">
            {navGroups.map((group, idx) => (
              <div key={`${group.label}-${idx}`} className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#3B5BDB] dark:text-[#7892FF]">
                  {group.label}
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {group.items.map((item, itemIdx) => (
                    <a
                      key={`${item.title}-${itemIdx}`}
                      href={safeHref(item.href)}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-start gap-2.5 rounded-lg p-2 text-xs hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                    >
                      <span className="mt-0.5 text-[#3B5BDB] dark:text-[#7892FF]">
                        {renderLucideIcon(item.icon || "layers", "h-4 w-4")}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{item.title}</span>
                        <span className={`block text-[11px] ${SUBTLE_META_TEXT[surface]}`}>
                          {item.description}
                        </span>
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            ))}

            {directLinks.length > 0 ? (
              <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-3 dark:border-white/[0.08]">
                {directLinks.map((link, idx) => (
                  <a
                    key={`${link.label}-${idx}`}
                    href={safeHref(link.href)}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold dark:border-white/10"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </header>
  );
}

export interface DocsChapterItem {
  id: string;
  category: string;
  title: string;
  summary: string;
  codeSnippet?: string;
  checklist: string[];
}

export function StickyDocsSidebarLayoutClient({
  surface,
  border,
  shadow,
  eyebrow,
  heading,
  subheading,
  chapters,
}: {
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  eyebrow: string;
  heading: string;
  subheading: string;
  chapters: DocsChapterItem[];
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const safeIdx = activeIdx < chapters.length ? activeIdx : 0;
  const current = chapters[safeIdx] ?? chapters[0];

  const panelSurface =
    surface === "matte-dark"
      ? CARD_SURFACES["matte-dark"]
      : ELEVATED_PANEL_SURFACES[surface];

  return (
    <section
      data-testid="sticky-docs-sidebar-layout"
      className={`${SECTION_SURFACES[surface]} px-4 py-14 sm:px-6 sm:py-16 lg:px-8`}
    >
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          {eyebrow ? (
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#3B5BDB] dark:text-[#7892FF]">
              {eyebrow}
            </span>
          ) : null}
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
            {heading}
          </h2>
          {subheading ? (
            <p className={`mt-2 text-base leading-relaxed ${MUTED_TEXT[surface]}`}>
              {subheading}
            </p>
          ) : null}
        </div>

        {/* Mobile horizontal pill bar (<1024px) */}
        <div
          role="tablist"
          aria-label={heading}
          className="mt-6 flex gap-2 overflow-x-auto pb-2 lg:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {chapters.map((chapter, idx) => {
            const active = idx === safeIdx;
            return (
              <button
                key={`${chapter.id}-${idx}`}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveIdx(idx)}
                className={`shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-[#3B5BDB] text-white"
                    : "border border-slate-200 bg-white/80 text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300"
                }`}
              >
                {chapter.title}
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Desktop 240px-260px Sticky Chapter Rail */}
          <aside className="hidden lg:col-span-4 lg:block">
            <div
              className={`sticky top-24 space-y-1.5 rounded-2xl p-3.5 ${panelSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
            >
              <div className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Documentation Chapters
              </div>
              {chapters.map((chapter, idx) => {
                const active = idx === safeIdx;
                return (
                  <button
                    key={`${chapter.id}-${idx}`}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`flex w-full flex-col rounded-xl px-3 py-2.5 text-left transition ${
                      active
                        ? "bg-[#3B5BDB] text-white"
                        : "hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                    }`}
                  >
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider ${
                        active ? "text-blue-200" : "text-[#3B5BDB] dark:text-[#7892FF]"
                      }`}
                    >
                      {chapter.category}
                    </span>
                    <span className="mt-0.5 text-xs font-semibold">
                      {chapter.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Active Chapter Reader Pane */}
          <div className="lg:col-span-8">
            {current ? (
              <article
                className={`rounded-2xl p-6 sm:p-8 ${panelSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
              >
                <span className="text-xs font-bold uppercase tracking-wider text-[#3B5BDB] dark:text-[#7892FF]">
                  {current.category}
                </span>
                <h3 className="mt-1.5 text-xl font-bold tracking-tight sm:text-2xl">
                  {current.title}
                </h3>
                <p className={`mt-3 text-sm leading-relaxed sm:text-base ${MUTED_TEXT[surface]}`}>
                  {current.summary}
                </p>

                {current.codeSnippet ? (
                  <pre className="mt-5 overflow-x-auto rounded-xl border border-white/10 bg-[#0F1116] p-4 font-mono text-xs leading-relaxed text-slate-200">
                    <code>{current.codeSnippet}</code>
                  </pre>
                ) : null}

                {current.checklist.length > 0 ? (
                  <div className="mt-6 border-t border-slate-200 pt-5 dark:border-white/[0.08]">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Implementation Checklist
                    </div>
                    <ul className="mt-3 space-y-2 text-xs sm:text-sm">
                      {current.checklist.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#3B5BDB]/15 text-[11px] font-bold text-[#3B5BDB] dark:text-[#7892FF]">
                            {idx + 1}
                          </span>
                          <span className={MUTED_TEXT[surface]}>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </article>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
