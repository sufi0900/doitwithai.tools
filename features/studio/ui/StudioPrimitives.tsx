"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Download, ExternalLink, Wrench } from "lucide-react";

/**
 * Shared Studio Ecosystem design tokens matching the matte charcoal (#14171D)
 * dark mode and crisp editorial light mode established in /studio/writer.
 */
export const STUDIO_TOKENS = {
  canvas: "min-h-full bg-[#F2F5FA] text-slate-900 dark:bg-[#12161F] dark:text-slate-100",
  container: "mx-auto w-full max-w-[1320px] space-y-6 px-4 py-6 sm:px-6",
  card: "rounded-xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.05),0_8px_22px_-14px_rgba(15,23,42,0.14)] dark:border-white/[0.08] dark:bg-[#181C26] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_12px_28px_-16px_rgba(0,0,0,0.58)]",
  hairline: "border-slate-200/90 dark:border-white/[0.08]",
  primaryBtn:
    "inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3.5 py-2 text-xs font-semibold text-white shadow-[0_1px_2px_rgba(15,23,42,0.14)] transition hover:bg-[#364FC7] dark:bg-[#4F6BFF] dark:hover:bg-[#435EE8]",
  secondaryBtn:
    "inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200/90 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:shadow-none dark:hover:border-white/20 dark:hover:bg-white/[0.08] dark:hover:text-white",
  ghostBtn:
    "inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white",
  input:
    "h-9 w-full rounded-lg border border-slate-200/90 bg-white px-3 text-[13px] text-slate-900 placeholder:text-slate-400 shadow-[0_1px_2px_rgba(15,23,42,0.03)] focus:border-[#3B5BDB] focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/15 dark:border-white/10 dark:bg-[#14171D] dark:text-slate-100 dark:placeholder:text-slate-500 dark:shadow-none dark:focus:border-[#4F6BFF]",
  select:
    "h-9 rounded-lg border border-slate-200/90 bg-white px-2.5 text-[13px] font-medium text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.03)] focus:border-[#3B5BDB] focus:outline-none dark:border-white/10 dark:bg-[#181C26] dark:text-slate-200 dark:shadow-none dark:focus:border-[#4F6BFF]",
} as const;

export function StudioPageCanvas({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`${STUDIO_TOKENS.canvas} ${className}`}>
      <div className={STUDIO_TOKENS.container}>{children}</div>
    </div>
  );
}

export interface StudioPageHeaderProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
}

/**
 * Frameless canvas-first page header: zero eyebrow pills, zero gradient text,
 * crisp 1px bottom hairline separation.
 */
export function StudioPageHeader({
  title,
  subtitle,
  icon,
  meta,
  actions,
}: StudioPageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 border-b border-slate-200 pb-5 dark:border-white/[0.08] sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2.5">
          {icon && (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white dark:border-white/10 dark:bg-[#181C24]">
              {icon}
            </span>
          )}
          <h1 className="text-xl font-semibold tracking-[-0.02em] text-slate-900 dark:text-white sm:text-2xl">
            {title}
          </h1>
          {meta && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              {meta}
            </div>
          )}
        </div>
        {subtitle && (
          <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            {subtitle}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </header>
  );
}

export interface StudioSegmentedTab {
  id: string;
  label: string;
  count?: number;
}

export interface StudioFilterBarProps {
  tabs?: StudioSegmentedTab[];
  activeTabId?: string;
  onTabChange?: (id: string) => void;
  rightControls?: React.ReactNode;
}

/**
 * Unified single-row control bar replacing multi-row stacked filter pills.
 */
export function StudioFilterBar({
  tabs,
  activeTabId,
  onTabChange,
  rightControls,
}: StudioFilterBarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {tabs && tabs.length > 0 ? (
        <div
          role="tablist"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100/80 p-1 dark:border-white/[0.08] dark:bg-[#181C24]"
        >
          {tabs.map((tab) => {
            const active = tab.id === activeTabId;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onTabChange?.(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? "bg-white text-slate-900 shadow-xs dark:bg-white/10 dark:text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                <span>{tab.label}</span>
                {typeof tab.count === "number" && (
                  <span
                    className={`tabular-nums text-[11px] ${
                      active
                        ? "text-slate-500 dark:text-slate-300"
                        : "text-slate-400 dark:text-slate-500"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <div />
      )}
      {rightControls && (
        <div className="flex flex-wrap items-center gap-2">{rightControls}</div>
      )}
    </div>
  );
}

export interface StudioKpiItem {
  label: string;
  value: string | number;
  detail?: string;
  tone?: "neutral" | "success" | "warning";
}

/**
 * Flat 4-column KPI strip with uniform height and tabular numerals.
 */
export function StudioKpiStrip({ items }: { items: StudioKpiItem[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-slate-200/90 bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.05),0_8px_20px_-14px_rgba(15,23,42,0.14)] dark:border-white/[0.08] dark:bg-[#181C26] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_10px_24px_-14px_rgba(0,0,0,0.55)]"
        >
          <p className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
            {item.label}
          </p>
          <p
            className={`mt-1.5 text-2xl font-semibold tracking-tight tabular-nums ${
              item.tone === "success"
                ? "text-emerald-600 dark:text-emerald-400"
                : item.tone === "warning"
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-slate-900 dark:text-white"
            }`}
          >
            {item.value}
          </p>
          {item.detail && (
            <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
              {item.detail}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

export type StudioStatusTone = "success" | "info" | "warning" | "neutral" | "accent";

export function StudioStatusBadge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: StudioStatusTone;
}) {
  const dotClass =
    tone === "success"
      ? "bg-emerald-500"
      : tone === "info"
        ? "bg-[#4F6BFF]"
        : tone === "accent"
          ? "bg-violet-500"
          : tone === "warning"
          ? "bg-amber-500"
          : "bg-slate-400";

  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300">
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

/**
 * Spacious, horizontally scrollable data table shell shared across listing pages.
 */
export function StudioTableShell({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.05),0_8px_22px_-14px_rgba(15,23,42,0.14)] dark:border-white/[0.08] dark:bg-[#181C26] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_12px_28px_-16px_rgba(0,0,0,0.58)] ${className}`}
    >
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}

export interface StudioQuickToolItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

/**
 * Compact header dropdown replacing 5–6 boxed shortcut pills on SEO workbenches.
 */
export function StudioQuickToolsDropdown({
  label = "Quick Tools",
  items,
}: {
  label?: string;
  items: StudioQuickToolItem[];
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!items.length) return null;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={STUDIO_TOKENS.secondaryBtn}
      >
        <Wrench className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
        <span>{label}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 z-40 mt-2 w-60 origin-top-right animate-studioPopoverIn rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl motion-reduce:animate-none dark:border-white/10 dark:bg-[#1E2433]"
        >
          {items.map((item) =>
            item.onClick ? (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  item.onClick?.();
                }}
                className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-white/[0.08] dark:hover:text-white"
              >
                <span className="truncate">{item.label}</span>
                <Wrench className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
              </button>
            ) : (
              <Link
                key={item.href || item.label}
                href={item.href || "#"}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-white/[0.08] dark:hover:text-white"
              >
                <span className="truncate">{item.label}</span>
                <ExternalLink className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
              </Link>
            ),
          )}
        </div>
      )}
    </div>
  );
}

export interface StudioExportOption {
  id: string;
  label: string;
  hint?: string;
  onSelect: () => void;
  disabled?: boolean;
}

/**
 * Single Export dropdown consolidating PNG / SVG / PDF / ZIP / HTML actions.
 */
export function StudioExportMenu({
  label = "Export",
  options,
}: {
  label?: string;
  options: StudioExportOption[];
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={STUDIO_TOKENS.secondaryBtn}
      >
        <Download className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
        <span>{label}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 z-40 mt-2 w-52 origin-top-right animate-studioPopoverIn rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl motion-reduce:animate-none dark:border-white/10 dark:bg-[#1E2433]"
        >
          {options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="menuitem"
              disabled={opt.disabled}
              onClick={() => {
                setOpen(false);
                opt.onSelect();
              }}
              className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 disabled:opacity-40 dark:text-slate-200 dark:hover:bg-white/[0.08] dark:hover:text-white"
            >
              <span>{opt.label}</span>
              {opt.hint && (
                <span className="text-[11px] uppercase text-slate-400">{opt.hint}</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
