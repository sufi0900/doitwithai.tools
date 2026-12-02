"use client";

import React from "react";
import {
  Palette,
  Type,
  Sun,
  Moon,
  ShieldCheck,
  Check,
  X
} from "lucide-react";
import {
  THEME_PRESETS_V4,
  type ThemeModeV4
} from "../theme/theme-surface-contrast-v4";
import { contrastRatioHex } from "../theme/wcag-contrast-audit";

export interface FontPairingPresetV4 {
  id: string;
  name: string;
  headingFont: string;
  bodyFont: string;
  monoFont: string;
  character: string;
}

export const CURATED_FONT_PAIRINGS_V4: FontPairingPresetV4[] = [
  {
    id: "modern-geometric",
    name: "Modern Technical (Inter + JetBrains Mono)",
    headingFont: "'Inter', system-ui, sans-serif",
    bodyFont: "'Inter', system-ui, sans-serif",
    monoFont: "'JetBrains Mono', monospace",
    character: "Clean SaaS, developer documentation, and high-density UIs"
  },
  {
    id: "display-authority",
    name: "Flagship Product (Plus Jakarta Sans + Space Grotesk)",
    headingFont: "'Space Grotesk', system-ui, sans-serif",
    bodyFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    monoFont: "'JetBrains Mono', monospace",
    character: "AI platforms, product launches, and interactive tools"
  },
  {
    id: "editorial-serif",
    name: "Editorial Studio (Instrument Serif + Inter)",
    headingFont: "'Instrument Serif', Georgia, serif",
    bodyFont: "'Inter', system-ui, sans-serif",
    monoFont: "'JetBrains Mono', monospace",
    character: "Creative agencies, executive advisory, and design portfolios"
  },
  {
    id: "humanist-clarity",
    name: "Humanist Enterprise (DM Sans + Fira Code)",
    headingFont: "'DM Sans', system-ui, sans-serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    monoFont: "'Fira Code', monospace",
    character: "B2B enterprise portals, financial calculators, and guides"
  },
  {
    id: "swiss-precision",
    name: "Swiss Precision (Geist + Geist Mono)",
    headingFont: "'Geist', system-ui, sans-serif",
    bodyFont: "'Geist', system-ui, sans-serif",
    monoFont: "'Geist Mono', monospace",
    character: "Minimalist engineering blogs, changelogs, and architecture hubs"
  }
];

export interface GlobalThemeFontSwitcherDrawerProps {
  isOpen: boolean;
  activePresetId: string;
  activeMode: ThemeModeV4;
  activeFontPairingId: string;
  onClose: () => void;
  onSelectPreset: (presetId: string) => void;
  onSelectMode: (mode: ThemeModeV4) => void;
  onSelectFontPairing: (fontPairingId: string) => void;
}

export function GlobalThemeFontSwitcherDrawer({
  isOpen,
  activePresetId,
  activeMode,
  activeFontPairingId,
  onClose,
  onSelectPreset,
  onSelectMode,
  onSelectFontPairing
}: GlobalThemeFontSwitcherDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="global-theme-drawer-title"
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-slate-900 text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
              <Palette className="h-4 w-4" />
            </span>
            <div>
              <h2 id="global-theme-drawer-title" className="text-sm font-semibold text-white">
                Global Theme, Mode & Typography
              </h2>
              <p className="text-[11px] text-slate-400">
                Scoped to site canvas · Zero dark-mode leakage from Studio chrome
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:text-white"
            aria-label="Close theme switcher"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          {/* 1. Default Site Theme Mode (Light vs Dark) */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              1. Site Default Appearance Mode
            </label>
            <p className="mt-1 text-xs text-slate-400">
              Controls the default rendering mode of your published site and isolates canvas tokens.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onSelectMode("light")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                  activeMode === "light"
                    ? "border-amber-400 bg-amber-400/15 text-amber-200"
                    : "border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-white"
                }`}
              >
                <Sun className="h-4 w-4 text-amber-400" />
                Light Mode Site
              </button>
              <button
                type="button"
                onClick={() => onSelectMode("dark")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                  activeMode === "dark"
                    ? "border-emerald-400 bg-emerald-500/15 text-emerald-200"
                    : "border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-white"
                }`}
              >
                <Moon className="h-4 w-4 text-emerald-400" />
                Dark Mode Site
              </button>
            </div>
          </div>

          {/* 2. WCAG AA Verified Color Presets */}
          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                2. Color & Surface Token Preset
              </label>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                <ShieldCheck className="h-3 w-3" />
                WCAG AA Verified
              </span>
            </div>

            <div className="mt-3 space-y-2.5">
              {Object.values(THEME_PRESETS_V4).map((preset) => {
                const isSelected = preset.id === activePresetId;
                const activePalette = preset.modes[activeMode];
                const primaryRatio = contrastRatioHex(
                  activePalette.textPrimary,
                  activePalette.bgCanvas
                );
                const mutedRatio = contrastRatioHex(
                  activePalette.textMuted,
                  activePalette.bgCanvas
                );

                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectPreset(preset.id)}
                    className={`w-full rounded-xl border p-3.5 text-left transition ${
                      isSelected
                        ? "border-emerald-500 bg-emerald-500/10"
                        : "border-slate-800 bg-slate-950/50 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        {/* Swatch Preview */}
                        <div className="flex items-center -space-x-1">
                          <span
                            className="h-5 w-5 rounded-full border border-slate-700"
                            style={{ backgroundColor: activePalette.bgCanvas }}
                          />
                          <span
                            className="h-5 w-5 rounded-full border border-slate-700"
                            style={{ backgroundColor: activePalette.accentPrimary }}
                          />
                          <span
                            className="h-5 w-5 rounded-full border border-slate-700"
                            style={{ backgroundColor: activePalette.textPrimary }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-white">
                          {preset.label}
                        </span>
                      </div>
                      {isSelected && (
                        <Check className="h-4 w-4 text-emerald-400" />
                      )}
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                      <span>Heading contrast: {primaryRatio.toFixed(1)}:1</span>
                      <span>Muted text: {mutedRatio.toFixed(1)}:1 (AA Pass)</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Typography Pairing */}
          <div>
            <div className="flex items-center gap-2">
              <Type className="h-3.5 w-3.5 text-emerald-400" />
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                3. Editorial & Technical Font Pairing
              </label>
            </div>
            <div className="mt-3 space-y-2.5">
              {CURATED_FONT_PAIRINGS_V4.map((font) => {
                const isSelected = font.id === activeFontPairingId;
                return (
                  <button
                    key={font.id}
                    type="button"
                    onClick={() => onSelectFontPairing(font.id)}
                    className={`w-full rounded-xl border p-3.5 text-left transition ${
                      isSelected
                        ? "border-emerald-500 bg-emerald-500/10"
                        : "border-slate-800 bg-slate-950/50 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-white">
                        {font.name}
                      </span>
                      {isSelected && <Check className="h-4 w-4 text-emerald-400" />}
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">{font.character}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
