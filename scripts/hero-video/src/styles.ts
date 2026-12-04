export const FPS = 60;
export const WIDTH = 1440;
export const HEIGHT = 960;
export const TOTAL_FRAMES = 2862; // 47.7s at 60 timeline frames per second

export const THEME = {
  canvas: "#0B1221",
  canvasElevated: "#0D1528",
  surface: "#0F172A",
  surfaceAlt: "#131D35",
  border: "#1E293B",
  borderStrong: "#2B3B55",
  blue: "#3B6EF5",
  blueBright: "#5271FF",
  blueTint: "rgba(59, 110, 245, 0.14)",
  emerald: "#10B981",
  emeraldTint: "rgba(16, 185, 129, 0.14)",
  amber: "#F59E0B",
  amberTint: "rgba(245, 158, 11, 0.18)",
  red: "#EF4444",
  redTint: "rgba(239, 68, 68, 0.18)",
  textPrimary: "#F8FAFC",
  textSecondary: "#94A3B8",
  textMuted: "#64748B",
} as const;

export const FONT_SANS =
  "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
export const FONT_MONO =
  "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

/** Contiguous editorial beats; cuts happen on workspace actions. */
export const SCENES = {
  s1: { from: 0, duration: 252 },
  s2: { from: 252, duration: 204 },
  s3: { from: 456, duration: 252 },
  s4: { from: 708, duration: 480 },
  s5: { from: 1188, duration: 210 },
  s6: { from: 1398, duration: 330 },
  s7: { from: 1728, duration: 384 },
  s8: { from: 2112, duration: 240 },
  s9: { from: 2352, duration: 510 },
} as const;
