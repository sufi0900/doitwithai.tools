import { z } from "zod";

export const WRITER_AI_IMAGE_MODES = [
  "featured-banner",
  "ai-poster",
  "ai-infographic",
  "hybrid-infographic",
  "editorial-photo",
] as const;

export type WriterAiImageMode = (typeof WRITER_AI_IMAGE_MODES)[number];

export const WRITER_AI_IMAGE_TARGETS = ["featured", "section"] as const;
export type WriterAiImageTarget = (typeof WRITER_AI_IMAGE_TARGETS)[number];

export const WRITER_AI_IMAGE_ENGINES = [
  "auto",
  "nano-banana",
  "nova-canvas",
  "cloudflare-ai",
] as const;
export type WriterAiImageEngine = (typeof WRITER_AI_IMAGE_ENGINES)[number];

export const HERO_STYLE_PRESETS = [
  "ai-illustrated-hero",
  "editorial-photo-overlay",
  "brand-gradient-typography",
  "executive-split",
  "minimal-accent-banner",
] as const;
export type HeroStylePreset = (typeof HERO_STYLE_PRESETS)[number];

export type WriterAiImageProvider =
  | "nano-banana"
  | "nova-canvas"
  | "cloudflare-free"
  | "vector-brand-surface"
  | "gemini-paid-hold";

export const WRITER_AI_OVERLAY_LAYOUTS = [
  "auto",
  "stats-dashboard",
  "pillar-anatomy",
  "process-flow",
  "checklist",
  "comparison",
  "timeline",
  "funnel",
  "custom-svg",
  "steps",
  "split-left",
] as const;

export type WriterAiOverlayLayout = Exclude<
  (typeof WRITER_AI_OVERLAY_LAYOUTS)[number],
  "auto"
>;

export type RequestedOverlayLayout = (typeof WRITER_AI_OVERLAY_LAYOUTS)[number];

export const INFOGRAPHIC_SURFACE_PRESETS = [
  "obsidian-dark",
  "editorial-white",
  "warm-paper",
  "midnight-navy",
  "soft-slate",
] as const;

export type InfographicSurfacePreset =
  (typeof INFOGRAPHIC_SURFACE_PRESETS)[number];

export type InfographicStageIconKey =
  | "search"
  | "file-text"
  | "settings"
  | "target"
  | "trending-up"
  | "layers"
  | "zap"
  | "shield"
  | "cpu"
  | "globe"
  | "bar-chart"
  | "check-circle"
  | "compass"
  | "database"
  | "code"
  | "sparkles"
  | "users"
  | "lock"
  | "rocket"
  | "award"
  | "book-open"
  | "link"
  | "lightbulb"
  | "activity";

export type StatCardChartType =
  | "donut-ring"
  | "dual-bar"
  | "stacked-split"
  | "before-after";

export interface WriterAiStatBarItem {
  label: string;
  valueText: string;
  percent: number; // 0..100 normalized bar fill
  colorHex?: string;
}

export interface WriterAiStatCard {
  id: string;
  cardNumber: number;
  title: string;
  subtitle: string;
  sourceBadge: string;
  heroMetric: string; // Strictly concise (<= 11 chars) to prevent multi-line overflow
  explanation: string;
  accentHex: string;
  chartType: StatCardChartType;
  donutPercent?: number; // 0..100 for donut-ring
  donutCenterValue?: string;
  donutCenterLabel?: string; // Strictly concise (<= 10 chars) to prevent SVG ring clipping
  bars?: WriterAiStatBarItem[];
  footnote?: string;
}

export interface WriterAiPillarColumn {
  id: string;
  title: string;
  badge: string;
  summary: string;
  bullets: string[];
  iconKey: InfographicStageIconKey;
  colorHex: string;
}

export interface WriterAiChecklistItem {
  id: string;
  title: string;
  detail: string;
  priority: "High Impact" | "Quick Win" | "Core";
  category: string;
}

export interface WriterAiInfographicStageSlot {
  slotId: string;
  stepNumber: number;
  title: string;
  tag?: string;
  detail: string;
  metricBadge?: string;
  iconKey: InfographicStageIconKey;
  colorHex: string;
}

export interface WriterAiComparisonColumn {
  title: string;
  badge?: string;
  points: string[];
}

export interface VisualMessengerProtocolTrace {
  protocolVersion:
    | "v2-slot-messenger"
    | "v3-universal-research-messenger"
    | "v4-clean-vector-studio";
  detectedArchetype: WriterAiOverlayLayout;
  slotCount: number;
  visualSkeletonSummary: string;
  textStrategistSource:
    | "gemini-search-grounded"
    | "gemini-free"
    | "cloudflare-llama-70b"
    | "domain-semantic-synthesizer";
  filledSlotIds: string[];
  webResearchGrounded?: boolean;
  researchSourceCount?: number;
  researchStatus?: "live-web-grounded" | "ai-synthesis" | "fallback";
}

export interface WriterAiImageOverlay {
  layout?: WriterAiOverlayLayout;
  surfacePreset?: InfographicSurfacePreset;
  brandAccentHex?: string;
  eyebrow?: string;
  headline: string;
  headlineAccent?: string;
  subheading?: string;
  points: string[];
  stages?: WriterAiInfographicStageSlot[];
  statsCards?: WriterAiStatCard[];
  pillarColumns?: WriterAiPillarColumn[];
  checklistItems?: WriterAiChecklistItem[];
  strategicPivotBadge?: {
    label: string;
    value: string;
  };
  keyTakeaway?: string;
  sourcesLine?: string;
  customSvg?: string;
  comparison?: {
    left: WriterAiComparisonColumn;
    right: WriterAiComparisonColumn;
  };
  messengerTrace?: VisualMessengerProtocolTrace;
  altText: string;
  theme: "dark" | "light";
}

export interface WriterAiImageRecord {
  id: string;
  target: WriterAiImageTarget;
  sectionKey?: string;
  mode: WriterAiImageMode;
  provider: WriterAiImageProvider;
  modelUsed: string;
  engineLabel?: string;
  fallbackUsed?: boolean;
  fallbackReason?: string;
  imageDataUrl: string; // Empty string "" for clean brand-surface infographics (zero muddy AI diffusion)
  promptUsed: string;
  artDirectionSummary: string;
  overlay?: WriterAiImageOverlay;
  width: number;
  height: number;
  createdAt: string;
}

export interface WriterAiImageGenerateRequest {
  articleTitle: string;
  sectionHeading?: string;
  sectionSummary?: string;
  brandAccent?: string;
  surfacePreset?: InfographicSurfacePreset;
  heroStylePreset?: HeroStylePreset;
  useAiBackdrop?: boolean;
  target: WriterAiImageTarget;
  sectionKey?: string;
  mode: WriterAiImageMode;
  requestedLayout?: RequestedOverlayLayout;
  userPrompt?: string;
  previewPromptOnly?: boolean;
  preferredEngine?: WriterAiImageEngine;
  preferredModel?: "lucid-origin" | "flux-1-schnell";
}

export interface WriterAiImageGenerateResponse {
  ok: true;
  artDirection: {
    imagePrompt: string;
    artDirectionSummary: string;
    overlay: WriterAiImageOverlay;
    directorSource:
      | "gemini-search-grounded"
      | "gemini-free"
      | "cloudflare-llama-70b"
      | "deterministic-director";
  };
  image?: WriterAiImageRecord;
  meta: {
    provider: WriterAiImageProvider;
    modelUsed?: string;
    engineLabel?: string;
    attemptedEngines?: string[];
    fallbackUsed?: boolean;
    fallbackReason?: string;
    costUsdEstimate: number;
    generatedAt: string;
  };
}

let cachedGenerateRequestSchema: z.ZodType<WriterAiImageGenerateRequest> | null =
  null;

/**
 * Lazy-initialized Zod schema (required for Cloudflare Workers cold-start safety).
 */
export function getGenerateWriterImageSchema(): z.ZodType<WriterAiImageGenerateRequest> {
  if (cachedGenerateRequestSchema) return cachedGenerateRequestSchema;
  cachedGenerateRequestSchema = z.object({
    articleTitle: z.string().trim().min(3).max(220),
    sectionHeading: z.string().trim().max(200).optional(),
    sectionSummary: z.string().trim().max(1200).optional(),
    brandAccent: z.string().trim().max(40).optional(),
    surfacePreset: z.enum(INFOGRAPHIC_SURFACE_PRESETS).optional(),
    heroStylePreset: z.enum(HERO_STYLE_PRESETS).optional(),
    useAiBackdrop: z.boolean().optional(),
    target: z.enum(WRITER_AI_IMAGE_TARGETS).default("featured"),
    sectionKey: z.string().trim().max(120).optional(),
    mode: z.enum(WRITER_AI_IMAGE_MODES).default("featured-banner"),
    requestedLayout: z.enum(WRITER_AI_OVERLAY_LAYOUTS).optional(),
    userPrompt: z.string().trim().max(800).optional(),
    previewPromptOnly: z.boolean().optional(),
    preferredEngine: z.enum(WRITER_AI_IMAGE_ENGINES).optional(),
    preferredModel: z.enum(["lucid-origin", "flux-1-schnell"]).optional(),
  });
  return cachedGenerateRequestSchema;
}
