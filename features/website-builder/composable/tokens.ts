import React, { type ReactElement } from "react";
import {
  BarChart3,
  CheckCircle2,
  Code2,
  Cpu,
  FileText,
  Globe,
  Layers,
  Search,
  ShieldCheck,
  Wand2,
  Wrench,
  Zap,
} from "lucide-react";

export type SurfaceVariant = "crisp-light" | "matte-dark" | "warm-paper";
export type CardBorderVariant = "none" | "hairline" | "solid";
export type CardShadowVariant = "none" | "soft" | "elevated";
export type AccentVariant = "cobalt" | "emerald" | "indigo" | "amber" | "rose";
export type ContainerWidthVariant = "narrow" | "standard" | "wide";
export type PaddingVariant = "compact" | "standard" | "spacious";
export type IconKey =
  | "wrench"
  | "sparkles"
  | "search"
  | "bar-chart"
  | "layers"
  | "shield"
  | "zap"
  | "file-text"
  | "globe"
  | "check-circle"
  | "cpu"
  | "code";

export const SURFACE_SELECT_OPTIONS: Array<{ label: string; value: SurfaceVariant }> = [
  { label: "Crisp Light", value: "crisp-light" },
  { label: "Matte Dark", value: "matte-dark" },
  { label: "Warm Paper", value: "warm-paper" },
];

export const BORDER_SELECT_OPTIONS: Array<{ label: string; value: CardBorderVariant }> = [
  { label: "Hairline (1px)", value: "hairline" },
  { label: "None", value: "none" },
  { label: "Solid (2px)", value: "solid" },
];

export const SHADOW_SELECT_OPTIONS: Array<{ label: string; value: CardShadowVariant }> = [
  { label: "Soft", value: "soft" },
  { label: "None", value: "none" },
  { label: "Elevated", value: "elevated" },
];

export const ACCENT_SELECT_OPTIONS: Array<{ label: string; value: AccentVariant }> = [
  { label: "Cobalt", value: "cobalt" },
  { label: "Emerald", value: "emerald" },
  { label: "Indigo", value: "indigo" },
  { label: "Amber", value: "amber" },
  { label: "Rose", value: "rose" },
];

export const ICON_SELECT_OPTIONS: Array<{ label: string; value: IconKey }> = [
  { label: "Wrench", value: "wrench" },
  { label: "Search", value: "search" },
  { label: "Analytics", value: "bar-chart" },
  { label: "Layers", value: "layers" },
  { label: "Shield", value: "shield" },
  { label: "Zap", value: "zap" },
  { label: "Document", value: "file-text" },
  { label: "Globe", value: "globe" },
  { label: "Check", value: "check-circle" },
  { label: "Processor", value: "cpu" },
  { label: "Code", value: "code" },
  { label: "Transform", value: "sparkles" },
];

export const SECTION_SURFACES: Record<SurfaceVariant, string> = {
  "crisp-light":
    "bg-white text-slate-900 dark:bg-[#0F1116] dark:text-slate-100",
  "matte-dark":
    "bg-[#14171D] text-slate-100 border-y border-white/[0.06]",
  "warm-paper":
    "bg-[#FAF7F2] text-slate-900 dark:bg-[#181614] dark:text-stone-100",
};

export const HERO_SURFACES: Record<SurfaceVariant, string> = {
  "matte-dark":
    "bg-[#14171D] text-slate-100 border-b border-white/[0.08]",
  "crisp-light":
    "bg-white text-slate-900 border-b border-slate-200 dark:bg-[#14171D] dark:text-slate-100 dark:border-white/[0.08]",
  "warm-paper":
    "bg-[#FAF7F2] text-slate-900 border-b border-stone-200 dark:bg-[#1B1917] dark:text-stone-100 dark:border-white/[0.08]",
};

export const HERO_SUBTEXT: Record<SurfaceVariant, string> = {
  "matte-dark": "text-slate-300",
  "crisp-light": "text-slate-600 dark:text-slate-300",
  "warm-paper": "text-stone-600 dark:text-stone-300",
};

export const MUTED_TEXT: Record<SurfaceVariant, string> = {
  "crisp-light": "text-slate-600 dark:text-slate-300",
  "matte-dark": "text-slate-300",
  "warm-paper": "text-stone-600 dark:text-stone-300",
};

export const SUBTLE_META_TEXT: Record<SurfaceVariant, string> = {
  "crisp-light": "text-slate-500 dark:text-slate-400",
  "matte-dark": "text-slate-400",
  "warm-paper": "text-stone-500 dark:text-stone-400",
};

export const SECONDARY_BTN: Record<SurfaceVariant, string> = {
  "matte-dark":
    "border border-white/20 text-slate-100 hover:bg-white/[0.08]",
  "crisp-light":
    "border border-slate-300 text-slate-800 hover:bg-slate-100 dark:border-white/20 dark:text-slate-100 dark:hover:bg-white/[0.08]",
  "warm-paper":
    "border border-stone-300 text-stone-800 hover:bg-stone-200/60 dark:border-white/20 dark:text-stone-100 dark:hover:bg-white/[0.08]",
};

export const CARD_SURFACES: Record<SurfaceVariant, string> = {
  "crisp-light":
    "bg-slate-50/70 text-slate-900 dark:bg-[#181C24] dark:text-slate-100",
  "matte-dark": "bg-[#1B2029] text-slate-100",
  "warm-paper":
    "bg-white text-slate-900 dark:bg-[#211E1B] dark:text-stone-100",
};

export const ELEVATED_PANEL_SURFACES: Record<SurfaceVariant, string> = {
  "crisp-light":
    "bg-white text-slate-900 dark:bg-[#181C24] dark:text-slate-100",
  "matte-dark": "bg-[#1B2029] text-slate-100",
  "warm-paper":
    "bg-white text-slate-900 dark:bg-[#211E1B] dark:text-stone-100",
};

export const CARD_BORDERS: Record<CardBorderVariant, string> = {
  none: "border border-transparent",
  hairline: "border border-slate-200 dark:border-white/[0.09]",
  solid: "border-2 border-slate-300 dark:border-white/20",
};

export const CARD_SHADOWS: Record<CardShadowVariant, string> = {
  none: "shadow-none",
  soft: "shadow-sm",
  elevated: "shadow-lg",
};

export const CTA_VARIANTS: Record<"cobalt" | "matte-dark" | "crisp-light", string> = {
  cobalt: "bg-[#2563EB] text-white",
  "matte-dark": "bg-[#14171D] text-white border border-white/10",
  "crisp-light":
    "bg-slate-100 text-slate-900 border border-slate-200 dark:bg-[#181C24] dark:text-slate-100 dark:border-white/10",
};

export const ACCENT_SOLID_BTN: Record<AccentVariant, string> = {
  cobalt: "bg-[#3B5BDB] text-white hover:bg-[#324EC2]",
  emerald: "bg-emerald-600 text-white hover:bg-emerald-700",
  indigo: "bg-indigo-600 text-white hover:bg-indigo-700",
  amber: "bg-amber-600 text-white hover:bg-amber-700",
  rose: "bg-rose-600 text-white hover:bg-rose-700",
};

export const ACCENT_SOFT_BADGE: Record<AccentVariant, string> = {
  cobalt: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
  emerald: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  indigo: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
  amber: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  rose: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
};

export const GRID_COLS_2_3_4: Record<2 | 3 | 4, string> = {
  2: "grid-cols-1 md:grid-cols-2",
  3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
};

export const CONTAINER_MAX_WIDTH: Record<ContainerWidthVariant, string> = {
  narrow: "max-w-3xl",
  standard: "max-w-6xl",
  wide: "max-w-7xl",
};

export const SECTION_PADDING: Record<PaddingVariant, string> = {
  compact: "py-10 sm:py-12",
  standard: "py-14 sm:py-16",
  spacious: "py-18 sm:py-24",
};

export function pickSurface(
  raw: unknown,
  fallback: SurfaceVariant = "crisp-light",
): SurfaceVariant {
  return typeof raw === "string" && raw in SECTION_SURFACES
    ? (raw as SurfaceVariant)
    : fallback;
}

export function pickBorder(
  raw: unknown,
  fallback: CardBorderVariant = "hairline",
): CardBorderVariant {
  return typeof raw === "string" && raw in CARD_BORDERS
    ? (raw as CardBorderVariant)
    : fallback;
}

export function pickShadow(
  raw: unknown,
  fallback: CardShadowVariant = "soft",
): CardShadowVariant {
  return typeof raw === "string" && raw in CARD_SHADOWS
    ? (raw as CardShadowVariant)
    : fallback;
}

export function pickAccent(
  raw: unknown,
  fallback: AccentVariant = "cobalt",
): AccentVariant {
  return typeof raw === "string" && raw in ACCENT_SOLID_BTN
    ? (raw as AccentVariant)
    : fallback;
}

export function pickColumns(
  raw: unknown,
  fallback: 2 | 3 | 4 = 3,
): 2 | 3 | 4 {
  const num = typeof raw === "number" ? raw : Number(raw);
  if (num === 2 || num === 3 || num === 4) return num;
  return fallback;
}

export function safeHref(raw: unknown): string {
  if (typeof raw !== "string") return "#";
  const value = raw.trim();
  if (!value) return "#";
  if (
    value.startsWith("/") ||
    value.startsWith("#") ||
    value.startsWith("https://") ||
    value.startsWith("http://") ||
    value.startsWith("mailto:")
  ) {
    return value;
  }
  return "#";
}

export function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

export function asBoolean(value: unknown, fallback = false): boolean {
  return typeof value === "boolean" ? value : fallback;
}

export function asArray<T>(value: unknown, fallback: T[] = []): T[] {
  return Array.isArray(value) ? (value as T[]) : fallback;
}

const ICON_COMPONENTS = {
  search: Search,
  "bar-chart": BarChart3,
  layers: Layers,
  shield: ShieldCheck,
  zap: Zap,
  "file-text": FileText,
  globe: Globe,
  "check-circle": CheckCircle2,
  cpu: Cpu,
  code: Code2,
  sparkles: Wand2,
  wrench: Wrench,
} as const;

export function renderLucideIcon(
  iconKey: unknown,
  className = "h-4 w-4",
): ReactElement {
  const Icon =
    typeof iconKey === "string" && iconKey in ICON_COMPONENTS
      ? ICON_COMPONENTS[iconKey as keyof typeof ICON_COMPONENTS]
      : Wrench;
  return React.createElement(Icon, { className, "aria-hidden": true });
}

export function safeRender(
  blockName: string,
  fn: () => ReactElement,
): ReactElement {
  try {
    return fn();
  } catch {
    return React.createElement(
      "section",
      {
        "data-block-fallback": "server",
        "data-block-type": blockName,
        className:
          "mx-auto my-3 max-w-5xl rounded-xl border border-slate-200 bg-slate-50 px-6 py-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400",
      },
      "Section temporarily unavailable.",
    );
  }
}
