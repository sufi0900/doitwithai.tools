"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import {
  buildScopedThemeCssVars,
  type ComposableThemePresetId,
} from "./theme-surface-contrast-v4";

export type SiteThemeModePreference = "light" | "dark" | "auto";

/**
 * Isolated theme wrapper for Composable Studio canvas & public `/c/[slug]` sites.
 * Fixes the Tailwind `.dark` ancestor leakage bug by scoping CSS custom properties,
 * `colorScheme`, and `overflow-x-clip` directly to the site container.
 */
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
    () => buildScopedThemeCssVars(presetId as ComposableThemePresetId, resolvedMode) as React.CSSProperties,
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
      }}
      className={`min-h-full w-full overflow-x-clip antialiased transition-colors duration-200 ${
        resolvedMode === "dark" ? "dark" : "light"
      } ${className}`}
    >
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
    { id: "light", label: "Light", icon: <Sun className="h-3.5 w-3.5" aria-hidden /> },
    { id: "dark", label: "Dark", icon: <Moon className="h-3.5 w-3.5" aria-hidden /> },
    { id: "auto", label: "Auto", icon: <Monitor className="h-3.5 w-3.5" aria-hidden /> },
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
