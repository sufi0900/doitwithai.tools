import { z } from "zod";

export const WRITER_AI_IMAGE_MODES = [
  "featured-banner",
  "hybrid-infographic",
  "editorial-photo",
] as const;

export type WriterAiImageMode = (typeof WRITER_AI_IMAGE_MODES)[number];

export const WRITER_AI_IMAGE_TARGETS = ["featured", "section"] as const;
export type WriterAiImageTarget = (typeof WRITER_AI_IMAGE_TARGETS)[number];

export type WriterAiImageProvider = "cloudflare-free" | "gemini-paid-hold";

export const WRITER_AI_OVERLAY_LAYOUTS = [
  "auto",
  "stats-dashboard",
  "custom-svg",
  "comparison",
  "timeline",
  "steps",
  "funnel",
  "split-left",
] as const;

export type WriterAiOverlayLayout = Exclude<
  (typeof WRITER_AI_OVERLAY_LAYOUTS)[number],
  "auto"
>;

export type RequestedOverlayLayout = (typeof WRITER_AI_OVERLAY_LAYOUTS)[number];

export type InfographicStageIconKey =
  | "search"
  | "file-text"
  | "settings"
  | "target"
  | "trending-up"
  | "layers"
  | "zap"
  | "shield";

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
  heroMetric: string;
  explanation: string;
  accentHex: string;
  chartType: StatCardChartType;
  donutPercent?: number; // 0..100 for donut-ring
  donutCenterValue?: string;
  donutCenterLabel?: string;
  bars?: WriterAiStatBarItem[]; // for dual-bar, stacked-split, before-after
  footnote?: string;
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
  protocolVersion: "v2-slot-messenger" | "v3-universal-research-messenger";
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
}

export interface WriterAiImageOverlay {
  layout?: WriterAiOverlayLayout;
  eyebrow?: string;
  headline: string;
  headlineAccent?: string;
  subheading?: string;
  points: string[];
  stages?: WriterAiInfographicStageSlot[];
  statsCards?: WriterAiStatCard[];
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
  imageDataUrl: string;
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
  target: WriterAiImageTarget;
  sectionKey?: string;
  mode: WriterAiImageMode;
  requestedLayout?: RequestedOverlayLayout;
  userPrompt?: string;
  previewPromptOnly?: boolean;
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
    target: z.enum(WRITER_AI_IMAGE_TARGETS).default("featured"),
    sectionKey: z.string().trim().max(120).optional(),
    mode: z.enum(WRITER_AI_IMAGE_MODES).default("featured-banner"),
    requestedLayout: z.enum(WRITER_AI_OVERLAY_LAYOUTS).optional(),
    userPrompt: z.string().trim().max(800).optional(),
    previewPromptOnly: z.boolean().optional(),
    preferredModel: z.enum(["lucid-origin", "flux-1-schnell"]).optional(),
  });
  return cachedGenerateRequestSchema;
}
