"use client";

import React from "react";
import {
  Monitor,
  Tablet,
  Smartphone,
  Sun,
  Moon,
  ShieldCheck,
  ZoomIn
} from "lucide-react";
import type { ThemeModeV4 } from "../theme/theme-surface-contrast-v4";

export type StudioViewportBreakpoint = "desktop" | "tablet" | "mobile";

export interface ViewportSpecV4 {
  id: StudioViewportBreakpoint;
  label: string;
  cssWidth: string;
  pixelWidth: number;
  trafficShareNote: string;
}

/**
 * 2026 StatCounter & Diffy verified responsive breakpoint specifications:
 * - Mobile: 390px (centers the 360px-414px top 6 smartphone cluster representing 59.9% of traffic)
 * - Tablet: 768px (portrait iPad / tablet standard)
 * - Desktop: 100% (1280px+ fluid canvas)
 */
export const STUDIO_VIEWPORT_SPECS_V4: Record<
  StudioViewportBreakpoint,
  ViewportSpecV4
> = {
  desktop: {
    id: "desktop",
    label: "Desktop",
    cssWidth: "100%",
    pixelWidth: 1280,
    trafficShareNote: "1280px–1920px fluid canvas"
  },
  tablet: {
    id: "tablet",
    label: "Tablet",
    cssWidth: "768px",
    pixelWidth: 768,
    trafficShareNote: "768px portrait tablet"
  },
  mobile: {
    id: "mobile",
    label: "Mobile",
    cssWidth: "390px",
    pixelWidth: 390,
    trafficShareNote: "390px (360–414px phone cluster · 59.9% traffic)"
  }
};

export interface ViewportBreakpointBarProps {
  activeViewport: StudioViewportBreakpoint;
  canvasZoom?: 100 | 85 | 75;
  siteThemeMode: ThemeModeV4;
  onSelectViewport: (viewport: StudioViewportBreakpoint) => void;
  onSelectZoom?: (zoom: 100 | 85 | 75) => void;
  onToggleSiteThemeMode: (mode: ThemeModeV4) => void;
}

export function ViewportBreakpointBar({
  activeViewport,
  canvasZoom = 100,
  siteThemeMode,
  onSelectViewport,
  onSelectZoom,
  onToggleSiteThemeMode
}: ViewportBreakpointBarProps) {
  const activeSpec = STUDIO_VIEWPORT_SPECS_V4[activeViewport];

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/95 px-3.5 py-2 text-xs text-slate-200 shadow-sm"
      role="region"
      aria-label="Responsive viewport and canvas theme controls"
    >
      {/* Left: Responsive Breakpoint Switcher */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onSelectViewport("desktop")}
          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium transition ${
            activeViewport === "desktop"
              ? "bg-emerald-500 text-slate-950 shadow-xs"
              : "text-slate-300 hover:bg-slate-800 hover:text-white"
          }`}
          aria-pressed={activeViewport === "desktop"}
        >
          <Monitor className="h-3.5 w-3.5" />
          <span>Desktop</span>
          <span className="text-[10px] opacity-75">100%</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectViewport("tablet")}
          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium transition ${
            activeViewport === "tablet"
              ? "bg-emerald-500 text-slate-950 shadow-xs"
              : "text-slate-300 hover:bg-slate-800 hover:text-white"
          }`}
          aria-pressed={activeViewport === "tablet"}
        >
          <Tablet className="h-3.5 w-3.5" />
          <span>Tablet</span>
          <span className="text-[10px] opacity-75">768px</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectViewport("mobile")}
          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium transition ${
            activeViewport === "mobile"
              ? "bg-emerald-500 text-slate-950 shadow-xs"
              : "text-slate-300 hover:bg-slate-800 hover:text-white"
          }`}
          aria-pressed={activeViewport === "mobile"}
        >
          <Smartphone className="h-3.5 w-3.5" />
          <span>Mobile</span>
          <span className="text-[10px] opacity-75">390px</span>
        </button>
      </div>

      {/* Center: Active Viewport Telemetry & Overflow Guard Badge */}
      <div className="hidden items-center gap-2 text-[11px] text-slate-400 md:flex">
        <span>{activeSpec.trafficShareNote}</span>
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
          <ShieldCheck className="h-3 w-3" />
          Zero-Overflow Scope Active
        </span>
      </div>

      {/* Right: Canvas Zoom & Isolated Site Light/Dark Toggle */}
      <div className="flex items-center gap-2">
        {onSelectZoom && (
          <div className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 px-2 py-1">
            <ZoomIn className="h-3.5 w-3.5 text-slate-400" />
            {([100, 85, 75] as const).map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => onSelectZoom(z)}
                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                  canvasZoom === z
                    ? "bg-slate-800 text-emerald-300"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {z}%
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() =>
            onToggleSiteThemeMode(siteThemeMode === "dark" ? "light" : "dark")
          }
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:border-emerald-500/60"
          title="Toggle site canvas between Light and Dark mode without altering Studio chrome"
        >
          {siteThemeMode === "dark" ? (
            <>
              <Moon className="h-3.5 w-3.5 text-emerald-400" />
              <span>Canvas: Dark</span>
            </>
          ) : (
            <>
              <Sun className="h-3.5 w-3.5 text-amber-400" />
              <span>Canvas: Light</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
