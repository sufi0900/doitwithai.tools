import { z } from "zod";

export const WRITER_AI_IMAGE_MODES = [
  "editorial-photo",
  "featured-banner",
  "hybrid-infographic",
] as const;

export type WriterAiImageMode = (typeof WRITER_AI_IMAGE_MODES)[number];

export const WRITER_AI_IMAGE_TARGETS = ["featured", "section"] as const;
export type WriterAiImageTarget = (typeof WRITER_AI_IMAGE_TARGETS)[number];

export type WriterAiImageProvider = "cloudflare-free" | "gemini-paid-hold";

export type WriterAiOverlayLayout = "split-left" | "comparison" | "steps";

export interface WriterAiComparisonColumn {
  title: string;
  badge?: string;
  points: string[];
}

export interface WriterAiImageOverlay {
  layout?: WriterAiOverlayLayout;
  eyebrow?: string;
  headline: string;
  subheading?: string;
  points: string[];
  comparison?: {
    left: WriterAiComparisonColumn;
    right: WriterAiComparisonColumn;
  };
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
  userPrompt?: string;
  previewPromptOnly?: boolean;
  preferredModel?: "lucid-origin" | "flux-1-schnell";
}

export interface WriterAiImageGenerateResponse {
  ok: true;
  previewOnly?: boolean;
  artDirection: {
    imagePrompt: string;
    artDirectionSummary: string;
    overlay: WriterAiImageOverlay;
    directorSource: "gemini-free" | "deterministic-director";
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
    userPrompt: z.string().trim().max(800).optional(),
    previewPromptOnly: z.boolean().optional(),
    preferredModel: z.enum(["lucid-origin", "flux-1-schnell"]).optional(),
  });

  return cachedRequestSchema;
}
