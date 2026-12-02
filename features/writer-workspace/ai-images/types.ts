import { z } from "zod";
import { compositionFormats, compositionSchema, type Composition, type CompositionFormat, type CompositionSource } from "./composition";

export const WRITER_AI_IMAGE_MODES = [
  "editorial-photo",
  "featured-banner",
  "hybrid-infographic",
] as const;

export type WriterAiImageMode = (typeof WRITER_AI_IMAGE_MODES)[number];

export const WRITER_AI_IMAGE_TARGETS = ["featured", "section"] as const;
export type WriterAiImageTarget = (typeof WRITER_AI_IMAGE_TARGETS)[number];

export type WriterAiImageProvider = "cloudflare-free" | "gemini-paid-hold" | "writer-rendered";

export const WRITER_AI_OVERLAY_LAYOUTS = [
  "auto",
  "funnel",
  "timeline",
  "comparison",
  "steps",
  "split-left",
] as const;

export type WriterAiOverlayLayout = Exclude<
  (typeof WRITER_AI_OVERLAY_LAYOUTS)[number],
  "auto"
>;

const requestedLayouts = [...WRITER_AI_OVERLAY_LAYOUTS, "mixed", "statistical", "flowchart"] as const;
export type RequestedOverlayLayout = (typeof requestedLayouts)[number];

export type InfographicStageIconKey =
  | "search"
  | "file-text"
  | "settings"
  | "target"
  | "trending-up"
  | "layers"
  | "zap"
  | "shield";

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
  protocolVersion: "v2-slot-messenger";
  detectedArchetype: WriterAiOverlayLayout;
  slotCount: number;
  visualSkeletonSummary: string;
  textStrategistSource:
    | "gemini-free"
    | "cloudflare-llama-70b"
    | "domain-semantic-synthesizer";
  filledSlotIds: string[];
}

export interface WriterAiImageOverlay {
  layout?: WriterAiOverlayLayout;
  eyebrow?: string;
  headline: string;
  headlineAccent?: string;
  subheading?: string;
  points: string[];
  stages?: WriterAiInfographicStageSlot[];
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
  composition?: {
    format: CompositionFormat;
    sources: CompositionSource[];
    scene?: Composition;
  };
  width: number;
  height: number;
  createdAt: string;
}

export type EditableCompositionRecord = WriterAiImageRecord & {
  composition: NonNullable<WriterAiImageRecord["composition"]> & { scene: Composition };
};

export function isEditableComposition(record?: WriterAiImageRecord | null): record is EditableCompositionRecord {
  return Boolean(record?.composition?.scene && compositionSchema.safeParse(record.composition.scene).success);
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
  compositionFormat?: CompositionFormat;
  includeArtwork?: boolean;
  conceptualOnly?: boolean;
  sourceUrl?: string;
  preferredModel?: "lucid-origin" | "flux-1-schnell";
}

export interface WriterAiImageGenerateResponse {
  ok: true;
  previewOnly?: boolean;
  plan?: { layout: RequestedOverlayLayout; research: boolean };
  notice?: string;
  artDirection?: {
    imagePrompt: string;
    artDirectionSummary: string;
    overlay: WriterAiImageOverlay;
    directorSource:
      | "gemini-free"
      | "cloudflare-llama-70b"
      | "deterministic-director";
  };
  image?: WriterAiImageRecord;
  meta: {
    provider: WriterAiImageProvider;
    modelUsed: string;
    latencyMs: number;
  };
}

let cachedRequestSchema: z.ZodType<WriterAiImageGenerateRequest> | null = null;

/**
 * Lazy Zod schema for POST /api/writer-workspace/generate-image
 * so Cloudflare Worker cold starts avoid top-level schema allocation.
 */
export function getGenerateWriterImageSchema(): z.ZodType<WriterAiImageGenerateRequest> {
  if (cachedRequestSchema) return cachedRequestSchema;

  cachedRequestSchema = z.object({
    articleTitle: z
      .string()
      .trim()
      .min(3, "Article title is required to generate a relevant visual.")
      .max(200),
    sectionHeading: z.string().trim().max(200).optional(),
    sectionSummary: z.string().trim().max(1200).optional(),
    brandAccent: z.string().trim().max(40).optional(),
    target: z.enum(WRITER_AI_IMAGE_TARGETS).default("featured"),
    sectionKey: z.string().trim().max(120).optional(),
    mode: z.enum(WRITER_AI_IMAGE_MODES).default("featured-banner"),
    requestedLayout: z.enum(requestedLayouts).optional(),
    userPrompt: z.string().trim().max(800).optional(),
    previewPromptOnly: z.boolean().optional(),
    compositionFormat: z.enum(compositionFormats).optional(),
    includeArtwork: z.boolean().optional(),
    conceptualOnly: z.boolean().optional(),
    sourceUrl: z.string().trim().max(2048).url().optional(),
    preferredModel: z.enum(["lucid-origin", "flux-1-schnell"]).optional(),
  });

  return cachedRequestSchema;
}
