export const FPS = 60;
export const WIDTH = 1440;
export const HEIGHT = 960;
export const TOTAL_FRAMES = 2316; // 38.6s @ 60fps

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

/** Exact storyboard frame ranges (60fps) with smooth 12-frame crossfade/zoom overlaps */
export const SCENES = {
  s1: { from: 0, duration: 264 },       // 0.0s - 4.4s (overlaps into s2 at 252)
  s2: { from: 252, duration: 204 },     // 4.2s - 7.6s (overlaps into s3 at 444)
  s3: { from: 444, duration: 252 },     // 7.4s - 11.6s (overlaps into s4 at 684)
  s4: { from: 684, duration: 396 },     // 11.4s - 18.0s (overlaps into s5 at 1068)
  s5: { from: 1068, duration: 192 },    // 17.8s - 21.0s (overlaps into s6 at 1248)
  s6: { from: 1248, duration: 228 },    // 20.8s - 24.6s (overlaps into s7 at 1464)
  s7: { from: 1464, duration: 252 },    // 24.4s - 28.6s (overlaps into s8 at 1704)
  s8: { from: 1704, duration: 252 },    // 28.4s - 32.6s (overlaps into s9 at 1944)
  s9: { from: 1944, duration: 372 },    // 32.4s - 38.6s (9A 1944-2130, 9B 2116-2316)
} as const;
