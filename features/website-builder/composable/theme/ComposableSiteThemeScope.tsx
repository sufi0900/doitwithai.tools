"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import {
  buildScopedThemeCssVars,
  type ComposableThemePresetId,
} from "./theme-surface-contrast-v4";

export type SiteThemeModePreference = "light" | "dark" | "auto";

/**
 * Isolated theme & `@container` responsive wrapper for Composable Studio canvas
 * and public `/c/[slug]` sites.
 *
 * V5 Phase 1 Upgrades:
 * 1. Establishes a CSS Container Query context (`container-type: inline-size`)
 *    so Mobile (390px) and Tablet (768px) Studio previews trigger real mobile
 *    navigation (hamburger menu + slide-down drawer) instead of compressing desktop links.
 * 2. Enforces 100% semantic `--cw-*` surface/ink/accent tokens across all child
 *    sections and headers so toggling Canvas Light/Dark or Brand Palette updates
 *    every block instantaneously with zero stuck-dark sections.
 */
const SCOPED_V5_CANVAS_CSS = `
[data-composable-theme-scope] {
  container-type: inline-size;
  container-name: site;
}

/* Container-query responsive navigation: collapses desktop nav into hamburger menu below 896px */
[data-composable-theme-scope] [data-wb-desktop-nav] {
  display: flex;
}
[data-composable-theme-scope] [data-wb-mobile-trigger] {
  display: none;
}
[data-composable-theme-scope] [data-wb-mobile-drawer] {
  display: none;
}
[data-composable-theme-scope] [data-wb-secondary-cta] {
  display: inline-flex;
}

@container site (max-width: 895px) {
  [data-composable-theme-scope] [data-wb-desktop-nav] {
    display: none !important;
  }
  [data-composable-theme-scope] [data-wb-mobile-trigger] {
    display: inline-flex !important;
  }
  [data-composable-theme-scope] [data-wb-mobile-drawer="open"] {
    display: block !important;
  }
  [data-composable-theme-scope] [data-wb-secondary-cta] {
    display: none !important;
  }
}

/* Guarantee Light Mode overrides legacy hardcoded dark section surfaces cleanly */
[data-composable-theme-scope][data-site-theme="light"] section,
[data-composable-theme-scope][data-site-theme="light"] footer {
  background-color: var(--cw-bg) !important;
  color: var(--cw-text) !important;
  border-color: var(--cw-border) !important;
}
[data-composable-theme-scope][data-site-theme="light"] section:nth-of-type(even) {
  background-color: var(--cw-surface-alt) !important;
}
[data-composable-theme-scope][data-site-theme="light"] article,
[data-composable-theme-scope][data-site-theme="light"] [data-wb-card] {
  background-color: var(--cw-card) !important;
  color: var(--cw-text) !important;
  border-color: var(--cw-border) !important;
}

/* Guarantee Dark Mode uses scoped palette tokens consistently */
[data-composable-theme-scope][data-site-theme="dark"] section,
[data-composable-theme-scope][data-site-theme="dark"] footer {
  background-color: var(--cw-bg) !important;
  color: var(--cw-text) !important;
  border-color: var(--cw-border) !important;
}
[data-composable-theme-scope][data-site-theme="dark"] section:nth-of-type(even) {
  background-color: var(--cw-surface-alt) !important;
}
[data-composable-theme-scope][data-site-theme="dark"] article,
[data-composable-theme-scope][data-site-theme="dark"] [data-wb-card] {
  background-color: var(--cw-card) !important;
  color: var(--cw-text) !important;
  border-color: var(--cw-border) !important;
}

/* Apply scoped heading font cleanly */
[data-composable-theme-scope] h1,
[data-composable-theme-scope] h2,
[data-composable-theme-scope] h3 {
  font-family: var(--cw-font-heading, inherit);
}
`;

export function ComposableSiteThemeScope({
  presetId = "cobalt-slate",
  mode = "light",
  className = "",
  children,
}: {
  presetId?: ComposableThemePresetId | string;
  mode?: SiteThemeModePreference;
  className?: string;
  children: React.ReactNode;
}) {
  const [systemDark, setSystemDark] = useState(false);

  useEffect(() => {
    if (mode !== "auto" || typeof window === "undefined" || !window.matchMedia) {
      return;
    }
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemDark(mq.matches);
    const handler = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [mode]);

  const resolvedMode: "light" | "dark" =
    mode === "auto" ? (systemDark ? "dark" : "light") : mode;

  const styleVars = useMemo(
    () =>
      buildScopedThemeCssVars(
        presetId as ComposableThemePresetId,
        resolvedMode,
      ) as React.CSSProperties,
    [presetId, resolvedMode],
  );

  return (
    <div
      data-composable-theme-scope={presetId}
      data-site-theme={resolvedMode}
      style={{
        ...styleVars,
        backgroundColor: "var(--cw-bg)",
        color: "var(--cw-text)",
        fontFamily: "var(--cw-font-body)",
        containerType: "inline-size",
      }}
      className={`@container/site min-h-full w-full overflow-x-clip antialiased transition-colors duration-200 ${
        resolvedMode === "dark" ? "dark" : "light"
      } ${className}`}
    >
      <style dangerouslySetInnerHTML={{ __html: SCOPED_V5_CANVAS_CSS }} />
      {children}
    </div>
  );
}

/**
 * Clean 3-way Light / Dark / Auto toggle for Studio preview toolbar or public site header.
 */
export function SiteThemeModeToggle({
  value,
  onChange,
  className = "",
}: {
  value: SiteThemeModePreference;
  onChange: (next: SiteThemeModePreference) => void;
  className?: string;
}) {
  const options: Array<{
    id: SiteThemeModePreference;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      id: "light",
      label: "Light",
      icon: <Sun className="h-3.5 w-3.5" aria-hidden />,
    },
    {
      id: "dark",
      label: "Dark",
      icon: <Moon className="h-3.5 w-3.5" aria-hidden />,
    },
    {
      id: "auto",
      label: "Auto",
      icon: <Monitor className="h-3.5 w-3.5" aria-hidden />,
    },
  ];

  return (
    <div
      role="group"
      aria-label="Website color mode"
      className={`inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs dark:border-white/10 dark:bg-[#101319] ${className}`}
    >
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.id)}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-semibold transition ${
              active
                ? "bg-[#3B5BDB] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
