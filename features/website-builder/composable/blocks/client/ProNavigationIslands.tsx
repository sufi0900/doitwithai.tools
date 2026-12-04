"use client";

import React, { useEffect, useId, useRef, useState } from "react";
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
  const headerRef = useRef<HTMLElement | null>(null);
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

  useEffect(() => {
    const scope = headerRef.current?.closest(
      "[data-composable-theme-scope]",
    ) as HTMLElement | null;
    if (!scope) return;
    const sync = () => {
      const mode = scope.getAttribute("data-site-theme");
      if (mode === "dark" || mode === "light") {
        setPreviewDark(mode === "dark");
      }
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(scope, {
      attributes: true,
      attributeFilter: ["data-site-theme"],
    });
    return () => observer.disconnect();
  }, []);

  const toggleClosestThemeScope = () => {
    const nextDark = !previewDark;
    setPreviewDark(nextDark);
    const scope =
      (headerRef.current?.closest(
        "[data-composable-theme-scope]",
      ) as HTMLElement | null) ||
      (typeof document !== "undefined"
        ? (document.querySelector(
            "[data-composable-theme-scope]",
          ) as HTMLElement | null)
        : null);
    if (scope) {
      scope.setAttribute("data-site-theme", nextDark ? "dark" : "light");
      scope.classList.toggle("dark", nextDark);
      scope.classList.toggle("light", !nextDark);
    }
  };

  return (
    <header
      ref={headerRef}
      data-testid="mega-header-block"
      style={{
        backgroundColor: "var(--cw-bg, #FFFFFF)",
        color: "var(--cw-text, #0F172A)",
        borderColor: "var(--cw-border, #E2E8F0)",
      }}
      className={`sticky top-0 z-40 w-full border-b backdrop-blur-md transition-colors ${CARD_BORDERS[border]}`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <a
          href="#"
          className="flex min-w-0 items-center gap-2.5 text-sm font-bold tracking-tight sm:text-base"
          style={{ color: "var(--cw-text, inherit)" }}
        >
          <span
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold"
            style={{
              backgroundColor: "var(--cw-accent, #3B5BDB)",
              color: "var(--cw-accent-fg, #FFFFFF)",
            }}
          >
            {brandName.slice(0, 2).toUpperCase()}
          </span>
          <span className="truncate">{brandName}</span>
          {brandBadge ? (
            <span
              className="hidden rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider @xl/site:inline-block"
              style={{
                backgroundColor: "var(--cw-surface-alt, rgba(59,91,219,0.12))",
                color: "var(--cw-accent-text, #3B5BDB)",
              }}
            >
              {brandBadge}
            </span>
          ) : null}
        </a>

        <nav
          id={navId}
          data-wb-desktop-nav="true"
          aria-label={`${brandName} primary navigation`}
          className="hidden items-center gap-1 @4xl/site:flex"
        >
          {navGroups.map((group, idx) => {
            const isOpen = openGroupIndex === idx;
            return (
              <div key={`${group.label}-${idx}`} className="relative">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenGroupIndex(isOpen ? null : idx)}
                  style={{
                    color: isOpen
                      ? "var(--cw-accent-text, #3B5BDB)"
                      : "var(--cw-text-muted, inherit)",
                    backgroundColor: isOpen
                      ? "var(--cw-surface-alt, transparent)"
                      : "transparent",
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition hover:opacity-90"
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
                    style={{
                      backgroundColor: "var(--cw-card, #FFFFFF)",
                      color: "var(--cw-text, #0F172A)",
                      borderColor: "var(--cw-border, #E2E8F0)",
                    }}
                    className={`absolute left-0 top-11 z-50 w-[460px] rounded-2xl border p-4 ${CARD_SHADOWS.elevated}`}
                  >
                    <div className="grid grid-cols-2 gap-2.5">
                      {group.items.map((item, itemIdx) => (
                        <a
                          key={`${item.title}-${itemIdx}`}
                          href={safeHref(item.href)}
                          onClick={() => setOpenGroupIndex(null)}
                          className="group flex items-start gap-3 rounded-xl p-3 transition hover:opacity-90"
                          style={{
                            backgroundColor: "var(--cw-surface-alt, transparent)",
                          }}
                        >
                          <span
                            className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                            style={{
                              backgroundColor: "var(--cw-accent, #3B5BDB)",
                              color: "var(--cw-accent-fg, #FFFFFF)",
                            }}
                          >
                            {renderLucideIcon(item.icon || "layers", "h-4 w-4")}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-1.5 text-xs font-bold">
                              <span className="truncate">{item.title}</span>
                              {item.badge ? (
                                <span
                                  className="rounded px-1.5 py-0.5 text-[9px] font-bold uppercase"
                                  style={{
                                    backgroundColor: "var(--cw-accent, #3B5BDB)",
                                    color: "var(--cw-accent-fg, #FFFFFF)",
                                  }}
                                >
                                  {item.badge}
                                </span>
                              ) : null}
                            </span>
                            <span
                              className="mt-0.5 line-clamp-2 block text-[11px] leading-snug"
                              style={{ color: "var(--cw-text-muted, #64748B)" }}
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
              style={{ color: "var(--cw-text-muted, inherit)" }}
              className="inline-flex h-9 items-center rounded-lg px-3 text-xs font-semibold transition hover:opacity-80"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {showThemeToggle ? (
            <button
              type="button"
              onClick={toggleClosestThemeScope}
              aria-label={
                previewDark ? "Switch to light mode" : "Switch to dark mode"
              }
              style={{
                borderColor: "var(--cw-border, #E2E8F0)",
                color: "var(--cw-text, inherit)",
                backgroundColor: "var(--cw-surface-alt, transparent)",
              }}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border transition hover:opacity-85"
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
              data-wb-secondary-cta="true"
              style={{
                borderColor: "var(--cw-border, #E2E8F0)",
                color: "var(--cw-text, inherit)",
              }}
              className="hidden h-9 items-center rounded-lg border px-3 text-xs font-semibold transition hover:opacity-85 @2xl/site:inline-flex"
            >
              {secondaryCtaLabel}
            </a>
          ) : null}

          {primaryCtaLabel ? (
            <a
              href={safeHref(primaryCtaHref)}
              style={{
                backgroundColor: "var(--cw-accent, #3B5BDB)",
                color: "var(--cw-accent-fg, #FFFFFF)",
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition hover:opacity-90"
            >
              <span className="truncate max-w-[120px] @md/site:max-w-none">
                {primaryCtaLabel}
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
            </a>
          ) : null}

          <button
            type="button"
            data-wb-mobile-trigger="true"
            aria-label={
              mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            style={{
              borderColor: "var(--cw-border, #E2E8F0)",
              color: "var(--cw-text, inherit)",
              backgroundColor: "var(--cw-surface-alt, transparent)",
            }}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border @4xl/site:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden />
            ) : (
              <Menu className="h-4 w-4" aria-hidden />
            )}
          </button>
        </div>
      </div>

      <div
        data-wb-mobile-drawer={mobileMenuOpen ? "open" : "closed"}
        style={{
          backgroundColor: "var(--cw-card, #FFFFFF)",
          color: "var(--cw-text, #0F172A)",
          borderColor: "var(--cw-border, #E2E8F0)",
        }}
        className={`${mobileMenuOpen ? "block" : "hidden"} border-t px-4 py-4 @4xl/site:hidden`}
      >
        <div className="space-y-4">
          {navGroups.map((group, idx) => (
            <div key={`${group.label}-${idx}`} className="space-y-1.5">
              <div
                className="text-[11px] font-bold uppercase tracking-wider"
                style={{ color: "var(--cw-accent-text, #3B5BDB)" }}
              >
                {group.label}
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {group.items.map((item, itemIdx) => (
                  <a
                    key={`${item.title}-${itemIdx}`}
                    href={safeHref(item.href)}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-start gap-2.5 rounded-lg p-2 text-xs transition hover:opacity-85"
                    style={{
                      backgroundColor: "var(--cw-surface-alt, transparent)",
                    }}
                  >
                    <span
                      className="mt-0.5 shrink-0"
                      style={{ color: "var(--cw-accent-text, #3B5BDB)" }}
                    >
                      {renderLucideIcon(item.icon || "layers", "h-4 w-4")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{item.title}</span>
                      <span
                        className="block text-[11px]"
                        style={{ color: "var(--cw-text-muted, #64748B)" }}
                      >
                        {item.description}
                      </span>
                    </span>
                  </a>
                ))}
              </div>
            </div>
          ))}

          {directLinks.length > 0 ? (
            <div
              className="flex flex-wrap gap-2 border-t pt-3"
              style={{ borderColor: "var(--cw-border, #E2E8F0)" }}
            >
              {directLinks.map((link, idx) => (
                <a
                  key={`${link.label}-${idx}`}
                  href={safeHref(link.href)}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    borderColor: "var(--cw-border, #E2E8F0)",
                    color: "var(--cw-text, inherit)",
                  }}
                  className="rounded-lg border px-3 py-1.5 text-xs font-semibold"
                >
                  {link.label}
                </a>
              ))}
            </div>
          ) : null}

          {secondaryCtaLabel ? (
            <div
              className="border-t pt-3"
              style={{ borderColor: "var(--cw-border, #E2E8F0)" }}
            >
              <a
                href={safeHref(secondaryCtaHref || "#")}
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  borderColor: "var(--cw-border, #E2E8F0)",
                  color: "var(--cw-text, inherit)",
                }}
                className="flex h-9 w-full items-center justify-center rounded-lg border text-xs font-semibold"
              >
                {secondaryCtaLabel}
              </a>
            </div>
          ) : null}
        </div>
      </div>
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

  return (
    <section
      data-testid="sticky-docs-sidebar-layout"
      style={{
        backgroundColor: "var(--cw-bg, #FFFFFF)",
        color: "var(--cw-text, #0F172A)",
      }}
      className="px-4 py-14 sm:px-6 sm:py-16"
    >
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          {eyebrow ? (
            <span
              className="text-xs font-bold uppercase tracking-[0.14em]"
              style={{ color: "var(--cw-accent-text, #3B5BDB)" }}
            >
              {eyebrow}
            </span>
          ) : null}
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
            {heading}
          </h2>
          {subheading ? (
            <p
              className="mt-2 text-base leading-relaxed"
              style={{ color: "var(--cw-text-muted, #475569)" }}
            >
              {subheading}
            </p>
          ) : null}
        </div>

        <div
          role="tablist"
          aria-label={heading}
          className="mt-6 flex gap-2 overflow-x-auto pb-2 @4xl/site:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
                style={
                  active
                    ? {
                        backgroundColor: "var(--cw-accent, #3B5BDB)",
                        color: "var(--cw-accent-fg, #FFFFFF)",
                      }
                    : {
                        backgroundColor: "var(--cw-card, #FFFFFF)",
                        color: "var(--cw-text, #0F172A)",
                        borderColor: "var(--cw-border, #E2E8F0)",
                      }
                }
                className="shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold transition"
              >
                {chapter.title}
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid gap-6 @4xl/site:grid-cols-12">
          <aside className="hidden @4xl/site:col-span-4 @4xl/site:block">
            <div
              data-wb-card="true"
              style={{
                backgroundColor: "var(--cw-card, #FFFFFF)",
                borderColor: "var(--cw-border, #E2E8F0)",
              }}
              className={`sticky top-24 space-y-1.5 rounded-2xl border p-3.5 ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
            >
              <div
                className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider"
                style={{ color: "var(--cw-text-subtle, #64748B)" }}
              >
                Documentation Chapters
              </div>
              {chapters.map((chapter, idx) => {
                const active = idx === safeIdx;
                return (
                  <button
                    key={`${chapter.id}-${idx}`}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    style={
                      active
                        ? {
                            backgroundColor: "var(--cw-accent, #3B5BDB)",
                            color: "var(--cw-accent-fg, #FFFFFF)",
                          }
                        : {
                            color: "var(--cw-text, inherit)",
                          }
                    }
                    className="flex w-full flex-col rounded-xl px-3 py-2.5 text-left transition hover:opacity-90"
                  >
                    <span
                      className="text-[10px] font-bold uppercase tracking-wider"
                      style={{
                        color: active
                          ? "var(--cw-accent-fg, #FFFFFF)"
                          : "var(--cw-accent-text, #3B5BDB)",
                        opacity: active ? 0.85 : 1,
                      }}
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

          <div className="@4xl/site:col-span-8">
            {current ? (
              <article
                data-wb-card="true"
                style={{
                  backgroundColor: "var(--cw-card, #FFFFFF)",
                  borderColor: "var(--cw-border, #E2E8F0)",
                }}
                className={`rounded-2xl border p-6 sm:p-8 ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
              >
                <span
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: "var(--cw-accent-text, #3B5BDB)" }}
                >
                  {current.category}
                </span>
                <h3 className="mt-1.5 text-xl font-bold tracking-tight sm:text-2xl">
                  {current.title}
                </h3>
                <p
                  className="mt-3 text-sm leading-relaxed sm:text-base"
                  style={{ color: "var(--cw-text-muted, #475569)" }}
                >
                  {current.summary}
                </p>

                {current.codeSnippet ? (
                  <pre className="mt-5 overflow-x-auto rounded-xl border border-white/10 bg-[#0F1116] p-4 font-mono text-xs leading-relaxed text-slate-200">
                    <code>{current.codeSnippet}</code>
                  </pre>
                ) : null}

                {current.checklist.length > 0 ? (
                  <div
                    className="mt-6 border-t pt-5"
                    style={{ borderColor: "var(--cw-border, #E2E8F0)" }}
                  >
                    <div
                      className="text-xs font-bold uppercase tracking-wider"
                      style={{ color: "var(--cw-text-subtle, #64748B)" }}
                    >
                      Implementation Checklist
                    </div>
                    <ul className="mt-3 space-y-2 text-xs sm:text-sm">
                      {current.checklist.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span
                            className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-bold"
                            style={{
                              backgroundColor: "var(--cw-accent, #3B5BDB)",
                              color: "var(--cw-accent-fg, #FFFFFF)",
                            }}
                          >
                            {idx + 1}
                          </span>
                          <span style={{ color: "var(--cw-text-muted, #475569)" }}>
                            {point}
                          </span>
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
