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
  "gemini-2.0-flash-exp-image-generation",
] as const;

const NOVA_CANVAS_MODEL_ID = "amazon.nova-canvas-v1:0";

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
 * Engine 2: Amazon Nova Canvas (`amazon.nova-canvas-v1:0` on AWS Bedrock)
 * High-craft photorealistic photography and editorial visuals with native brand hex palette conditioning.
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
    throw new Error("Amazon Nova Canvas (AWS_BEARER_TOKEN_BEDROCK) is not configured.");
  }

  // Nova Canvas requires dimensions divisible by 16 (1280x720 is clean 16:9)
  const width = params.width ?? 1280;
  const height = params.height ?? 720;
  const timeoutMs = params.timeoutMs ?? 15_000;
  const safePrompt = params.prompt.replace(/\s+/g, " ").trim().slice(0, 1000);
  const validHex =
    params.brandAccentHex && /^#[0-9a-f]{6}$/i.test(params.brandAccentHex.trim())
      ? params.brandAccentHex.trim().toUpperCase()
      : null;

  const endpoint = `https://bedrock-runtime.${region}.amazonaws.com/model/${encodeURIComponent(NOVA_CANVAS_MODEL_ID)}/invoke`;

  const tryInvoke = async (useColorGuided: boolean) => {
    const startedAt = Date.now();
    const payload = useColorGuided && validHex
      ? {
          taskType: "COLOR_GUIDED_GENERATION",
          colorGuidedGenerationParams: {
            text: safePrompt,
            negativeText: "blurry, low quality, distorted faces, watermark, garbled text",
            colors: [validHex],
          },
          imageGenerationConfig: {
            numberOfImages: 1,
            width,
            height,
            quality: "standard",
            cfgScale: 7.5,
          },
        }
      : {
          taskType: "TEXT_IMAGE",
          textToImageParams: {
            text: safePrompt,
            negativeText: "blurry, low quality, distorted faces, watermark, garbled text",
          },
          imageGenerationConfig: {
            numberOfImages: 1,
            width,
            height,
            quality: "standard",
            cfgScale: 7.5,
          },
        };

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(timeoutMs),
    });

    const rawText = await res.text();
    if (!res.ok) {
      let errMsg = `HTTP ${res.status}`;
      try {
        const parsed = JSON.parse(rawText) as { message?: string; error?: string };
        errMsg = (parsed.message || parsed.error || errMsg).slice(0, 180);
      } catch {
        if (rawText) errMsg = rawText.slice(0, 180);
      }
      recordLlmTelemetry({
        provider: "bedrock",
        model: NOVA_CANVAS_MODEL_ID,
        durationMs: Date.now() - startedAt,
        ok: false,
        action: "image-nova-canvas",
        category: "image-gen",
        eventType: "image",
      });
      throw new Error(`Amazon Nova Canvas: ${errMsg}`);
    }

    const json = JSON.parse(rawText) as { images?: string[]; error?: string };
    const b64 = json.images?.[0]?.trim();
    if (!b64) {
      throw new Error(json.error || "Amazon Nova Canvas returned an empty image.");
    }

    recordLlmTelemetry({
      provider: "bedrock",
      model: NOVA_CANVAS_MODEL_ID,
      durationMs: Date.now() - startedAt,
      ok: true,
      action: "image-nova-canvas",
      category: "image-gen",
      eventType: "image",
    });

    return {
      imageDataUrl: `data:image/png;base64,${b64}`,
      modelUsed: NOVA_CANVAS_MODEL_ID,
      engineLabel: "Amazon Nova Canvas (AWS Bedrock)",
      width,
      height,
      costUsdEstimate: 0.04,
    };
  };

  if (validHex) {
    try {
      return await tryInvoke(true);
    } catch {
      // Fall back to standard TEXT_IMAGE if COLOR_GUIDED_GENERATION is unsupported or rejected
    }
  }
  return tryInvoke(false);
}

/**
 * Resolves the ordered engine cascade:
 * - `auto`: Nano Banana (highest intelligence) -> Amazon Nova Canvas (AWS Bedrock) -> Cloudflare Workers AI
 * - Explicit user choice: puts the selected engine first, then falls back cleanly to remaining engines on failure.
 */
export function resolveImageEngineOrder(
  preferredEngine: WriterAiImageEngine = "auto",
): Array<Exclude<WriterAiImageEngine, "auto">> {
  const defaultOrder: Array<Exclude<WriterAiImageEngine, "auto">> = [
    "nano-banana",
    "nova-canvas",
    "cloudflare-ai",
  ];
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
}): Promise<MultiProviderImageOutput> {
  const order = resolveImageEngineOrder(params.preferredEngine || "auto");
  const allowFallback = params.allowFallback !== false;
  const enginesToTry = allowFallback ? order : [order[0]!];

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
          ...(i > 0 && errors.length ? { fallbackReason: errors[0] } : {}),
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
          ...(i > 0 && errors.length ? { fallbackReason: errors[0] } : {}),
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
        ...(i > 0 && errors.length ? { fallbackReason: errors[0] } : {}),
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
