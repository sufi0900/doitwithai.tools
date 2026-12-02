import {
  getContrastRatio,
  type ContrastAuditIssue,
} from "./wcag-contrast-audit";

export type ComposableThemePresetId =
  | "cobalt-slate"
  | "editorial-paper"
  | "emerald-fintech"
  | "indigo-studio"
  | "obsidian-noir";

export interface ResolvedSurfacePalette {
  /** Page canvas background */
  bg: string;
  /** Alternating band / secondary surface */
  surfaceAlt: string;
  /** Elevated card / modal surface */
  card: string;
  /** Primary heading & body ink (>= 7:1) */
  text: string;
  /** Secondary body / muted copy (>= 4.5:1) */
  textMuted: string;
  /** Subtle metadata / captions (>= 4.5:1) */
  textSubtle: string;
  /** Hairline structural border */
  border: string;
  /** Primary button / active badge fill */
  accent: string;
  /** Text on top of primary accent fill (>= 4.5:1) */
  accentFg: string;
  /** Readable accent link/eyebrow text on `bg` & `card` (>= 4.5:1) */
  accentText: string;
}

export interface ComposableThemePreset {
  id: ComposableThemePresetId;
  label: string;
  description: string;
  defaultMode: "light" | "dark";
  fontHeading: string;
  fontBody: string;
  light: ResolvedSurfacePalette;
  dark: ResolvedSurfacePalette;
}

/**
 * 5 mathematically WCAG-AA verified Light + Dark presets designed to prevent
 * Tailwind `.dark` ancestor leakage and low-contrast dark-mode text bugs.
 */
export const COMPOSABLE_THEME_PRESETS: Record<
  ComposableThemePresetId,
  ComposableThemePreset
> = {
  "cobalt-slate": {
    id: "cobalt-slate",
    label: "Cobalt Slate",
    description: "Crisp SaaS neutral ramp with high-contrast cobalt primary action.",
    defaultMode: "light",
    fontHeading: "Inter, ui-sans-serif, system-ui, sans-serif",
    fontBody: "Inter, ui-sans-serif, system-ui, sans-serif",
    light: {
      bg: "#FFFFFF",
      surfaceAlt: "#F8FAFC",
      card: "#FFFFFF",
      text: "#0F172A",
      textMuted: "#475569",
      textSubtle: "#526075",
      border: "#E2E8F0",
      accent: "#2B4ACB",
      accentFg: "#FFFFFF",
      accentText: "#2541B2",
    },
    dark: {
      bg: "#11141B",
      surfaceAlt: "#161B24",
      card: "#1B212D",
      text: "#F8FAFC",
      textMuted: "#CBD5E1",
      textSubtle: "#94A3B8",
      border: "#2A3242",
      accent: "#3B5BDB",
      accentFg: "#FFFFFF",
      accentText: "#8BA6FF",
    },
  },
  "editorial-paper": {
    id: "editorial-paper",
    label: "Editorial Paper",
    description: "Warm ivory light surfaces paired with warm charcoal dark mode.",
    defaultMode: "light",
    fontHeading: "Georgia, ui-serif, serif",
    fontBody: "Inter, ui-sans-serif, system-ui, sans-serif",
    light: {
      bg: "#FAF7F2",
      surfaceAlt: "#F2ECE1",
      card: "#FFFFFF",
      text: "#1C1917",
      textMuted: "#44403C",
      textSubtle: "#57534E",
      border: "#E5DDD0",
      accent: "#B45309",
      accentFg: "#FFFFFF",
      accentText: "#92400E",
    },
    dark: {
      bg: "#171513",
      surfaceAlt: "#1F1C19",
      card: "#25221E",
      text: "#FAFAF9",
      textMuted: "#D6D3D1",
      textSubtle: "#A8A29E",
      border: "#36312C",
      accent: "#B45309",
      accentFg: "#FFFFFF",
      accentText: "#FBBF24",
    },
  },
  "emerald-fintech": {
    id: "emerald-fintech",
    label: "Emerald Fintech",
    description: "Trust-first financial & analytics palette with calm slate neutrals.",
    defaultMode: "light",
    fontHeading: "Inter, ui-sans-serif, system-ui, sans-serif",
    fontBody: "Inter, ui-sans-serif, system-ui, sans-serif",
    light: {
      bg: "#FFFFFF",
      surfaceAlt: "#F4FBF8",
      card: "#FFFFFF",
      text: "#0B1F1A",
      textMuted: "#33524A",
      textSubtle: "#44655C",
      border: "#D4EAE2",
      accent: "#047857",
      accentFg: "#FFFFFF",
      accentText: "#065F46",
    },
    dark: {
      bg: "#0E1614",
      surfaceAlt: "#131F1C",
      card: "#192824",
      text: "#ECFDF5",
      textMuted: "#C2DCD3",
      textSubtle: "#8FB3A7",
      border: "#253B35",
      accent: "#047857",
      accentFg: "#FFFFFF",
      accentText: "#34D399",
    },
  },
  "indigo-studio": {
    id: "indigo-studio",
    label: "Indigo Studio",
    description: "Modern AI & developer product palette with cool slate elevation.",
    defaultMode: "dark",
    fontHeading: "Inter, ui-sans-serif, system-ui, sans-serif",
    fontBody: "Inter, ui-sans-serif, system-ui, sans-serif",
    light: {
      bg: "#FFFFFF",
      surfaceAlt: "#F5F7FF",
      card: "#FFFFFF",
      text: "#111827",
      textMuted: "#4B5563",
      textSubtle: "#556070",
      border: "#E0E5F5",
      accent: "#4338CA",
      accentFg: "#FFFFFF",
      accentText: "#3730A3",
    },
    dark: {
      bg: "#10121C",
      surfaceAlt: "#161927",
      card: "#1C2032",
      text: "#F8FAFC",
      textMuted: "#CBD5E1",
      textSubtle: "#9CA8BE",
      border: "#2B314A",
      accent: "#4F46E5",
      accentFg: "#FFFFFF",
      accentText: "#A5B4FC",
    },
  },
  "obsidian-noir": {
    id: "obsidian-noir",
    label: "Obsidian Noir",
    description: "High-craft near-black agency theme (#121214) with crisp monochrome ink.",
    defaultMode: "dark",
    fontHeading: "Inter, ui-sans-serif, system-ui, sans-serif",
    fontBody: "Inter, ui-sans-serif, system-ui, sans-serif",
    light: {
      bg: "#FAFAFA",
      surfaceAlt: "#F1F1F3",
      card: "#FFFFFF",
      text: "#111113",
      textMuted: "#46464C",
      textSubtle: "#57575F",
      border: "#DFDFE4",
      accent: "#18181B",
      accentFg: "#FFFFFF",
      accentText: "#18181B",
    },
    dark: {
      bg: "#121214",
      surfaceAlt: "#18181B",
      card: "#202024",
      text: "#FAFAFA",
      textMuted: "#D4D4D8",
      textSubtle: "#A1A1AA",
      border: "#2E2E34",
      accent: "#FAFAFA",
      accentFg: "#121214",
      accentText: "#E4E4E7",
    },
  },
};

/**
 * Converts a resolved palette into scoped CSS custom properties so user-built
 * composable websites NEVER inherit accidental `.dark` leakage from the Studio shell.
 */
export function buildScopedThemeCssVars(
  presetId: ComposableThemePresetId,
  resolvedMode: "light" | "dark",
): Record<string, string> {
  const preset =
    COMPOSABLE_THEME_PRESETS[presetId] ?? COMPOSABLE_THEME_PRESETS["cobalt-slate"];
  const p = preset[resolvedMode];

  return {
    "--cw-bg": p.bg,
    "--cw-surface-alt": p.surfaceAlt,
    "--cw-card": p.card,
    "--cw-text": p.text,
    "--cw-text-muted": p.textMuted,
    "--cw-text-subtle": p.textSubtle,
    "--cw-border": p.border,
    "--cw-accent": p.accent,
    "--cw-accent-fg": p.accentFg,
    "--cw-accent-text": p.accentText,
    "--cw-font-heading": preset.fontHeading,
    "--cw-font-body": preset.fontBody,
    colorScheme: resolvedMode,
  };
}

/**
 * Audits every preset in both Light and Dark modes against WCAG AA (>= 4.5:1).
 */
export function auditAllThemePresetsWcagAA(): ContrastAuditIssue[] {
  const issues: ContrastAuditIssue[] = [];

  for (const preset of Object.values(COMPOSABLE_THEME_PRESETS)) {
    for (const mode of ["light", "dark"] as const) {
      const p = preset[mode];
      const checks: Array<[string, string, string, number]> = [
        ["text on bg", p.text, p.bg, 4.5],
        ["text on card", p.text, p.card, 4.5],
        ["textMuted on bg", p.textMuted, p.bg, 4.5],
        ["textMuted on surfaceAlt", p.textMuted, p.surfaceAlt, 4.5],
        ["textSubtle on bg", p.textSubtle, p.bg, 4.5],
        ["textSubtle on card", p.textSubtle, p.card, 4.5],
        ["accentFg on accent", p.accentFg, p.accent, 4.5],
        ["accentText on bg", p.accentText, p.bg, 4.5],
        ["accentText on card", p.accentText, p.card, 4.5],
      ];

      for (const [pairName, fg, bg, required] of checks) {
        const ratio = getContrastRatio(fg, bg);
        if (ratio < required) {
          issues.push({
            presetId: preset.id,
            mode,
            pairName,
            foreground: fg,
            background: bg,
            ratio,
            required,
          });
        }
      }
    }
  }

  return issues;
}

/* ============================================================================
 * V4 Semantic Surface & Preset Compatibility Exports (Waves 4–10)
 * ========================================================================== */

export type ThemeModeV4 = "light" | "dark";

export type SurfaceVariantV4 =
  | "crisp-light"
  | "warm-paper"
  | "brand-tint"
  | "slate-dark"
  | "midnight-dark";

export interface ThemePresetModePaletteV4 {
  bgCanvas: string;
  surfaceAlt: string;
  cardBg: string;
  textPrimary: string;
  textMuted: string;
  borderSubtle: string;
  accentPrimary: string;
  accentFg: string;
}

export interface ThemePresetSpecV4 {
  id: string;
  label: string;
  description: string;
  defaultMode: ThemeModeV4;
  modes: {
    light: ThemePresetModePaletteV4;
    dark: ThemePresetModePaletteV4;
  };
}

function toModePaletteV4(p: ResolvedSurfacePalette): ThemePresetModePaletteV4 {
  return {
    bgCanvas: p.bg,
    surfaceAlt: p.surfaceAlt,
    cardBg: p.card,
    textPrimary: p.text,
    textMuted: p.textMuted,
    borderSubtle: p.border,
    accentPrimary: p.accent,
    accentFg: p.accentFg,
  };
}

export const THEME_PRESETS_V4: Record<string, ThemePresetSpecV4> = {
  "obsidian-emerald": {
    id: "obsidian-emerald",
    label: COMPOSABLE_THEME_PRESETS["emerald-fintech"].label,
    description: COMPOSABLE_THEME_PRESETS["emerald-fintech"].description,
    defaultMode: "dark",
    modes: {
      light: toModePaletteV4(COMPOSABLE_THEME_PRESETS["emerald-fintech"].light),
      dark: toModePaletteV4(COMPOSABLE_THEME_PRESETS["emerald-fintech"].dark),
    },
  },
  "cobalt-enterprise": {
    id: "cobalt-enterprise",
    label: COMPOSABLE_THEME_PRESETS["cobalt-slate"].label,
    description: COMPOSABLE_THEME_PRESETS["cobalt-slate"].description,
    defaultMode: "light",
    modes: {
      light: toModePaletteV4(COMPOSABLE_THEME_PRESETS["cobalt-slate"].light),
      dark: toModePaletteV4(COMPOSABLE_THEME_PRESETS["cobalt-slate"].dark),
    },
  },
  "terracotta-editorial": {
    id: "terracotta-editorial",
    label: COMPOSABLE_THEME_PRESETS["editorial-paper"].label,
    description: COMPOSABLE_THEME_PRESETS["editorial-paper"].description,
    defaultMode: "light",
    modes: {
      light: toModePaletteV4(COMPOSABLE_THEME_PRESETS["editorial-paper"].light),
      dark: toModePaletteV4(COMPOSABLE_THEME_PRESETS["editorial-paper"].dark),
    },
  },
  "violet-studio": {
    id: "violet-studio",
    label: COMPOSABLE_THEME_PRESETS["indigo-studio"].label,
    description: COMPOSABLE_THEME_PRESETS["indigo-studio"].description,
    defaultMode: "dark",
    modes: {
      light: toModePaletteV4(COMPOSABLE_THEME_PRESETS["indigo-studio"].light),
      dark: toModePaletteV4(COMPOSABLE_THEME_PRESETS["indigo-studio"].dark),
    },
  },
  "nordic-amber": {
    id: "nordic-amber",
    label: COMPOSABLE_THEME_PRESETS["obsidian-noir"].label,
    description: COMPOSABLE_THEME_PRESETS["obsidian-noir"].description,
    defaultMode: "light",
    modes: {
      light: toModePaletteV4(COMPOSABLE_THEME_PRESETS["obsidian-noir"].light),
      dark: toModePaletteV4(COMPOSABLE_THEME_PRESETS["obsidian-noir"].dark),
    },
  },
};

export interface ResolvedSurfaceClassesV4 {
  sectionClass: string;
  headingClass: string;
  mutedClass: string;
  accentClass: string;
}

export function resolveSurfaceClassesV4(
  _presetId: string = "obsidian-emerald",
  mode: ThemeModeV4 = "light",
  surface: SurfaceVariantV4 = "crisp-light",
): ResolvedSurfaceClassesV4 {
  switch (surface) {
    case "midnight-dark":
      return {
        sectionClass: "bg-[#11141B] text-slate-50 border-b border-slate-800/80",
        headingClass: "text-white",
        mutedClass: "text-slate-300",
        accentClass: "text-emerald-400",
      };
    case "slate-dark":
      return {
        sectionClass: "bg-[#181C26] text-slate-50 border-b border-slate-800/70",
        headingClass: "text-white",
        mutedClass: "text-slate-300",
        accentClass: "text-emerald-400",
      };
    case "warm-paper":
      return {
        sectionClass: "bg-[#FAF7F2] text-stone-900 border-b border-stone-200/80",
        headingClass: "text-stone-950",
        mutedClass: "text-stone-600",
        accentClass: "text-emerald-700",
      };
    case "brand-tint":
      return mode === "dark"
        ? {
            sectionClass: "bg-[#0F1E1A] text-emerald-50 border-b border-emerald-900/60",
            headingClass: "text-white",
            mutedClass: "text-emerald-100/80",
            accentClass: "text-emerald-400",
          }
        : {
            sectionClass: "bg-[#ECFDF5] text-slate-900 border-b border-emerald-200/80",
            headingClass: "text-slate-950",
            mutedClass: "text-slate-700",
            accentClass: "text-emerald-700",
          };
    case "crisp-light":
    default:
      return {
        sectionClass: "bg-white text-slate-900 border-b border-slate-200/80",
        headingClass: "text-slate-950",
        mutedClass: "text-slate-600",
        accentClass: "text-emerald-700",
      };
  }
}

export function getScopedCssVariablesV4(
  presetId: string = "obsidian-emerald",
  mode: ThemeModeV4 = "dark",
): Record<string, string> {
  const preset = THEME_PRESETS_V4[presetId] || THEME_PRESETS_V4["obsidian-emerald"];
  const p = preset.modes[mode];
  return {
    "--cw-bg-canvas": p.bgCanvas,
    "--cw-surface-alt": p.surfaceAlt,
    "--cw-card-bg": p.cardBg,
    "--cw-text-primary": p.textPrimary,
    "--cw-text-muted": p.textMuted,
    "--cw-border-subtle": p.borderSubtle,
    "--cw-accent-primary": p.accentPrimary,
    "--cw-accent-fg": p.accentFg,
  };
}
