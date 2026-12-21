import { recordLlmTelemetry } from "@/lib/studio/telemetry.server";
import {
  generateCloudflareWorkersImage,
  readCloudflareRuntimeEnv,
  type AllowedCloudflareFreeImageModelKey,
} from "./cloudflare-image.server";
import type { WriterAiImageEngine, WriterAiImageProvider } from "./types";

export interface MultiProviderImageOutput {
  imageDataUrl: string;
  provider: WriterAiImageProvider;
  modelUsed: string;
  engineLabel: string;
  width: number;
  height: number;
  costUsdEstimate: number;
  attemptedEngines: string[];
  fallbackUsed: boolean;
  fallbackReason?: string;
}

const NANO_BANANA_MODELS = [
  "gemini-2.5-flash-image",
  "gemini-3.1-flash-image-preview",
] as const;

// Stability AI models on AWS Bedrock are hosted primarily in `us-west-2` (Oregon) — NOT `us-east-1`.
// SD 3.5 Large (8B MMDiT) has the strongest typography/text-in-image rendering on AWS Bedrock.
const BEDROCK_STABILITY_IMAGE_MODELS = [
  { id: "stability.sd3-5-large-v1:0", region: "us-west-2", label: "AWS Bedrock — Stable Diffusion 3.5 Large", cost: 0.08 },
  { id: "stability.stable-image-ultra-v1:1", region: "us-west-2", label: "AWS Bedrock — Stable Image Ultra", cost: 0.08 },
  { id: "stability.stable-image-core-v1:1", region: "us-west-2", label: "AWS Bedrock — Stable Image Core", cost: 0.04 },
] as const;

function getGeminiApiKey(): string {
  return readCloudflareRuntimeEnv(["GEMINI_API_KEY", "GOOGLE_API_KEY"]);
}

function getBedrockImageConfig(): { token: string; region: string } {
  return {
    token: readCloudflareRuntimeEnv(["AWS_BEARER_TOKEN_BEDROCK"]),
    region: readCloudflareRuntimeEnv(["AWS_BEDROCK_REGION", "AWS_REGION"]) || "us-east-1",
  };
}

/**
 * Engine 1: Google Gemini Image ("Nano Banana")
 * Excels at text-accurate AI infographics, illustrated editorial heroes, and complex compositions.
 */
export async function generateNanoBananaImage(params: {
  prompt: string;
  aspectRatio?: "16:9" | "1:1" | "4:5";
  timeoutMs?: number;
}): Promise<{
  imageDataUrl: string;
  modelUsed: string;
  engineLabel: string;
  width: number;
  height: number;
  costUsdEstimate: number;
}> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error("Nano Banana (GEMINI_API_KEY) is not configured.");
  }

  const aspectRatio = params.aspectRatio || "16:9";
  const timeoutMs = params.timeoutMs ?? 15_000;
  let lastError = "Nano Banana image generation failed.";

  for (const model of NANO_BANANA_MODELS) {
    const startedAt = Date.now();
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    try {
      const bodyPayload: Record<string, unknown> = {
        contents: [
          {
            role: "user",
            parts: [{ text: params.prompt }],
          },
        ],
        generationConfig: {
          responseModalities: ["IMAGE", "TEXT"],
          ...(model.includes("2.5")
            ? { imageConfig: { aspectRatio } }
            : {}),
        },
      };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyPayload),
        signal: AbortSignal.timeout(timeoutMs),
      });

      const rawText = await res.text();
      if (!res.ok) {
        let errMsg = `HTTP ${res.status}`;
        try {
          const parsedErr = JSON.parse(rawText) as { error?: { message?: string } };
          if (parsedErr.error?.message) errMsg = parsedErr.error.message.slice(0, 180);
        } catch {
          if (rawText) errMsg = rawText.slice(0, 180);
        }
        lastError = `Nano Banana (${model}): ${errMsg}`;
        recordLlmTelemetry({
          provider: "gemini",
          model,
          durationMs: Date.now() - startedAt,
          ok: false,
          action: "image-nano-banana",
          category: "image-gen",
          eventType: "image",
        });
        continue;
      }

      const json = JSON.parse(rawText) as {
        candidates?: Array<{
          content?: {
            parts?: Array<{
              inlineData?: { mimeType?: string; data?: string };
              inline_data?: { mime_type?: string; data?: string };
            }>;
          };
        }>;
      };

      const parts = json.candidates?.[0]?.content?.parts || [];
      const imgPart = parts.find(
        (p) => (p.inlineData?.data && p.inlineData.data.length > 100) || (p.inline_data?.data && p.inline_data.data.length > 100),
      );
      const b64 = imgPart?.inlineData?.data || imgPart?.inline_data?.data || "";
      const mime = imgPart?.inlineData?.mimeType || imgPart?.inline_data?.mime_type || "image/png";

      if (!b64) {
        lastError = `Nano Banana (${model}) returned no image data.`;
        continue;
      }

      recordLlmTelemetry({
        provider: "gemini",
        model,
        durationMs: Date.now() - startedAt,
        ok: true,
        action: "image-nano-banana",
        category: "image-gen",
        eventType: "image",
      });

      return {
        imageDataUrl: `data:${mime};base64,${b64}`,
        modelUsed: model,
        engineLabel: `Nano Banana (${model})`,
        width: aspectRatio === "16:9" ? 1344 : 1024,
        height: aspectRatio === "16:9" ? 768 : 1024,
        costUsdEstimate: 0.039,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      lastError = `Nano Banana (${model}): ${msg}`;
      recordLlmTelemetry({
        provider: "gemini",
        model,
        durationMs: Date.now() - startedAt,
        ok: false,
        action: "image-nano-banana",
        category: "image-gen",
        eventType: "image",
      });
    }
  }

  throw new Error(lastError);
}

/**
 * Engine 2: AWS Bedrock Stability AI Image Suite (Stable Image Ultra -> SD 3.5 Large -> Stable Image Core)
 * Replaces EOL `amazon.nova-canvas-v1:0` (retired Sept 30, 2026) using your existing AWS_BEARER_TOKEN_BEDROCK.
 */
export async function generateNovaCanvasImage(params: {
  prompt: string;
  brandAccentHex?: string;
  width?: number;
  height?: number;
  timeoutMs?: number;
}): Promise<{
  imageDataUrl: string;
  modelUsed: string;
  engineLabel: string;
  width: number;
  height: number;
  costUsdEstimate: number;
}> {
  const { token, region } = getBedrockImageConfig();
  if (!token) {
    throw new Error("AWS Bedrock Image (AWS_BEARER_TOKEN_BEDROCK) is not configured.");
  }

  const width = params.width ?? 1280;
  const height = params.height ?? 720;
  const timeoutMs = params.timeoutMs ?? 12_000;
  const safePrompt = params.prompt.replace(/\s+/g, " ").trim().slice(0, 1200);
  const validHex =
    params.brandAccentHex && /^#[0-9a-f]{6}$/i.test(params.brandAccentHex.trim())
      ? params.brandAccentHex.trim().toUpperCase()
      : null;

  const promptWithBrand = validHex
    ? `${safePrompt} Subtle editorial accent lighting in ${validHex}.`.slice(0, 1200)
    : safePrompt;

  let lastError = "AWS Bedrock image generation failed.";

  for (const modelSpec of BEDROCK_STABILITY_IMAGE_MODELS) {
    const startedAt = Date.now();
    const targetRegion = modelSpec.region || region;
    const endpoint = `https://bedrock-runtime.${targetRegion}.amazonaws.com/model/${encodeURIComponent(modelSpec.id)}/invoke`;
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          prompt: promptWithBrand,
          aspect_ratio: "16:9",
          output_format: "png",
          negative_prompt: "blurry, low quality, distorted faces, watermark, garbled text, misspelled letters",
        }),
        signal: AbortSignal.timeout(timeoutMs),
      });

      const rawText = await res.text();
      if (!res.ok) {
        let errMsg = `HTTP ${res.status}`;
        try {
          const parsed = JSON.parse(rawText) as { message?: string; error?: string };
          errMsg = (parsed.message || parsed.error || errMsg).slice(0, 160);
        } catch {
          if (rawText) errMsg = rawText.slice(0, 160);
        }
        lastError = `${modelSpec.id}: ${errMsg}`;
        recordLlmTelemetry({
          provider: "bedrock",
          model: modelSpec.id,
          durationMs: Date.now() - startedAt,
          ok: false,
          action: "image-bedrock-stability",
          category: "image-gen",
          eventType: "image",
        });
        continue;
      }

      const json = JSON.parse(rawText) as { images?: string[]; error?: string };
      const b64 = json.images?.[0]?.trim();
      if (!b64) {
        lastError = `${modelSpec.id}: empty image response`;
        continue;
      }

      recordLlmTelemetry({
        provider: "bedrock",
        model: modelSpec.id,
        durationMs: Date.now() - startedAt,
        ok: true,
        action: "image-bedrock-stability",
        category: "image-gen",
        eventType: "image",
      });

      return {
        imageDataUrl: `data:image/png;base64,${b64}`,
        modelUsed: modelSpec.id,
        engineLabel: modelSpec.label,
        width,
        height,
        costUsdEstimate: modelSpec.cost,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      lastError = `${modelSpec.id}: ${msg.slice(0, 140)}`;
      recordLlmTelemetry({
        provider: "bedrock",
        model: modelSpec.id,
        durationMs: Date.now() - startedAt,
        ok: false,
        action: "image-bedrock-stability",
        category: "image-gen",
        eventType: "image",
      });
    }
  }

  throw new Error(lastError);
}

/**
 * Resolves the ordered engine cascade:
 * - `auto`: Uses `nano-banana` first only when explicitly enabled via `ENABLE_NANO_BANANA_IMAGES=true`,
 *   otherwise routes straight to `cloudflare-ai` with zero failed hops or fallback latency.
 * - Explicit user choice: puts the selected engine first, then falls back cleanly to Cloudflare AI on failure.
 */
export function resolveImageEngineOrder(
  preferredEngine: WriterAiImageEngine = "auto",
): Array<Exclude<WriterAiImageEngine, "auto">> {
  const nanoBananaEnabled =
    readCloudflareRuntimeEnv(["ENABLE_NANO_BANANA_IMAGES"]).toLowerCase() === "true";
  const defaultOrder: Array<Exclude<WriterAiImageEngine, "auto">> = nanoBananaEnabled
    ? ["nano-banana", "cloudflare-ai"]
    : ["cloudflare-ai"];
  if (preferredEngine === "auto") return defaultOrder;
  return [preferredEngine, ...defaultOrder.filter((e) => e !== preferredEngine)];
}

/**
 * Runs the 3-Engine Multi-Provider Image Cascade (`Nano Banana` -> `Amazon Nova Canvas` -> `Cloudflare AI`).
 */
export async function generateMultiProviderWriterImage(params: {
  prompt: string;
  preferredEngine?: WriterAiImageEngine;
  cloudflareModel?: AllowedCloudflareFreeImageModelKey;
  brandAccentHex?: string;
  width?: number;
  height?: number;
  allowFallback?: boolean;
  excludeEngines?: Array<Exclude<WriterAiImageEngine, "auto">>;
}): Promise<MultiProviderImageOutput> {
  const excludeSet = new Set(params.excludeEngines || []);
  const order = resolveImageEngineOrder(params.preferredEngine || "auto").filter(
    (e) => !excludeSet.has(e),
  );
  const allowFallback = params.allowFallback !== false;
  const enginesToTry = allowFallback ? order : order.slice(0, 1);

  const attemptedEngines: string[] = [];
  const errors: string[] = [];

  for (let i = 0; i < enginesToTry.length; i += 1) {
    const engine = enginesToTry[i]!;
    attemptedEngines.push(engine);
    try {
      if (engine === "nano-banana") {
        const res = await generateNanoBananaImage({
          prompt: params.prompt,
          aspectRatio: "16:9",
        });
        return {
          ...res,
          provider: "nano-banana",
          attemptedEngines,
          fallbackUsed: i > 0,
          ...(i > 0 && errors.length ? { fallbackReason: errors.join(" | ") } : {}),
        };
      }

      if (engine === "nova-canvas") {
        const res = await generateNovaCanvasImage({
          prompt: params.prompt,
          brandAccentHex: params.brandAccentHex,
          width: params.width ?? 1280,
          height: params.height ?? 720,
        });
        return {
          ...res,
          provider: "nova-canvas",
          attemptedEngines,
          fallbackUsed: i > 0,
          ...(i > 0 && errors.length ? { fallbackReason: errors.join(" | ") } : {}),
        };
      }

      const cfRes = await generateCloudflareWorkersImage({
        prompt: params.prompt,
        preferredModel: params.cloudflareModel || "lucid-origin",
        width: 1152,
        height: 640,
      });
      return {
        imageDataUrl: cfRes.imageDataUrl,
        provider: "cloudflare-free",
        modelUsed: cfRes.modelUsed,
        engineLabel: `Cloudflare AI (${cfRes.modelUsed.split("/").pop() || cfRes.modelUsed})`,
        width: cfRes.width,
        height: cfRes.height,
        costUsdEstimate: 0,
        attemptedEngines,
        fallbackUsed: i > 0,
        ...(i > 0 && errors.length ? { fallbackReason: errors.join(" | ") } : {}),
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(`${engine}: ${msg.slice(0, 140)}`);
    }
  }

  throw new Error(
    errors.length > 0
      ? `All image engines failed (${errors.join(" | ")})`
      : "No image generation engine is available.",
  );
}
