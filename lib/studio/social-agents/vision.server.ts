import "server-only";

import { createHash } from "node:crypto";
import { extractJsonText } from "@/lib/ai-tools/request-body";
import { getStudioCacheKv } from "@/lib/studio/cloudflare-bindings.server";
import {
  getStudioBedrockKeys,
  getStudioBedrockRegion,
} from "@/lib/studio/aws-bedrock.server";
import { getStudioGeminiKeys } from "@/lib/studio/studio-llm-gateway.server";
import { recordLlmTelemetry } from "@/lib/studio/telemetry.server";

export interface VisionImageInput {
  mimeType: "image/webp" | "image/png" | "image/jpeg";
  base64: string;
}

export interface VisionJsonResult<T> {
  ok: true;
  data: T;
  provider: "bedrock_nova" | "gemini_vision" | "kv_cache";
  model: string;
  cached: boolean;
}

export interface VisionJsonFailure {
  ok: false;
  error: string;
}

function normalizeImageFormatForBedrock(
  mimeType: string,
): "webp" | "png" | "jpeg" {
  const m = mimeType.toLowerCase();
  if (m.includes("png")) return "png";
  if (m.includes("webp")) return "webp";
  return "jpeg";
}

function computeVisionCacheKey(
  namespace: string,
  promptHash: string,
  images: VisionImageInput[],
): string {
  const h = createHash("sha256");
  h.update(namespace);
  h.update("|");
  h.update(promptHash);
  for (const img of images) {
    h.update("|");
    h.update(img.mimeType);
    h.update(":");
    h.update(img.base64.slice(0, 64_000));
    h.update(String(img.base64.length));
  }
  return `vision_audit_v1:${namespace}:${h.digest("hex")}`;
}

/**
 * Unified Multimodal Vision JSON Router for Studio Social Audits & External CA Proof Checks:
 *  1. Checks 7-day SHA-256 KV cache first ($0.000 repeat cost!).
 *  2. Primary: AWS Bedrock Converse Multimodal (`us.amazon.nova-pro-v1:0` -> `us.amazon.nova-2-lite-v1:0`)
 *     when Bedrock credentials are configured.
 *  3. Fallback: Isolated Studio Gemini Vision (`gemini-flash-latest` -> `gemini-flash-lite-latest`).
 */
export async function runStudioVisionJsonCascade<T>(params: {
  namespace: string;
  route: string;
  systemPrompt: string;
  userPrompt: string;
  images: VisionImageInput[];
  parseOutput: (parsed: unknown) => T;
  maxTokens?: number;
}): Promise<VisionJsonResult<T> | VisionJsonFailure> {
  const boundedImages = params.images.slice(0, 6);
  if (boundedImages.length === 0) {
    return { ok: false, error: "No valid visual frames provided." };
  }

  const promptHash = createHash("sha256")
    .update(`${params.systemPrompt}\n${params.userPrompt}`)
    .digest("hex")
    .slice(0, 16);
  const cacheKey = computeVisionCacheKey(params.namespace, promptHash, boundedImages);

  // 1. Check 7-day SHA-256 KV Cache ($0.000 repeat)
  try {
    const kv = await getStudioCacheKv();
    if (kv) {
      const cached = await kv.get(cacheKey, "json");
      if (cached) {
        try {
          const parsed = params.parseOutput(cached);
          return {
            ok: true,
            data: parsed,
            provider: "kv_cache",
            model: "sha256-kv-cache",
            cached: true,
          };
        } catch {
          // ignore stale cache schema
        }
      }
    }
  } catch {
    // non-fatal
  }

  const saveCache = async (rawObj: unknown) => {
    try {
      const kv = await getStudioCacheKv();
      if (kv) {
        await kv.put(cacheKey, JSON.stringify(rawObj), {
          expirationTtl: 60 * 60 * 24 * 7,
        });
      }
    } catch {
      // non-fatal
    }
  };

  const maxTokens = Math.min(Math.max(params.maxTokens || 1400, 300), 2200);

  // 2. Primary: AWS Bedrock Converse Multimodal (Amazon Nova Pro / Nova 2 Lite)
  const bedrockKeys = getStudioBedrockKeys();
  if (bedrockKeys.length > 0) {
    const region = getStudioBedrockRegion();
    const apiKey = bedrockKeys[0]!;
    const models = ["us.amazon.nova-pro-v1:0", "us.amazon.nova-2-lite-v1:0"];

    for (const model of models) {
      const started = Date.now();
      try {
        const contentBlocks: Array<Record<string, unknown>> = [
          { text: params.userPrompt },
          ...boundedImages.map((img) => ({
            image: {
              format: normalizeImageFormatForBedrock(img.mimeType),
              source: { bytes: img.base64 },
            },
          })),
        ];

        const res = await fetch(
          `https://bedrock-runtime.${region}.amazonaws.com/model/${encodeURIComponent(model)}/converse`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              system: [{ text: params.systemPrompt }],
              messages: [{ role: "user", content: contentBlocks }],
              inferenceConfig: { maxTokens, temperature: 0.25 },
            }),
            signal: AbortSignal.timeout(24_000),
          },
        );

        if (!res.ok) continue;
        const json = (await res.json()) as {
          output?: { message?: { content?: Array<{ text?: string }> } };
          usage?: { inputTokens?: number; outputTokens?: number };
        };
        const text = (json.output?.message?.content || [])
          .map((c) => c.text || "")
          .join("\n")
          .trim();
        if (!text) continue;

        const rawJson = JSON.parse(extractJsonText(text));
        const validated = params.parseOutput(rawJson);
        await saveCache(rawJson);
        recordLlmTelemetry({
          routeGroup: params.route,
          provider: "bedrock",
          model,
          ok: true,
          durationMs: Date.now() - started,
          promptTokens: json.usage?.inputTokens,
          completionTokens: json.usage?.outputTokens,
          category: "social",
        });
        return {
          ok: true,
          data: validated,
          provider: "bedrock_nova",
          model,
          cached: false,
        };
      } catch {
        // try next model / fallback
      }
    }
  }

  // 3. Fallback: Isolated Studio Gemini Vision
  const geminiKeys = getStudioGeminiKeys();
  if (geminiKeys.length > 0) {
    const models = ["gemini-flash-latest", "gemini-flash-lite-latest"];
    for (const model of models) {
      for (const key of geminiKeys.slice(0, 2)) {
        const started = Date.now();
        try {
          const parts: Array<Record<string, unknown>> = [
            { text: `${params.systemPrompt}\n\n${params.userPrompt}` },
            ...boundedImages.map((img) => ({
              inline_data: {
                mime_type: img.mimeType,
                data: img.base64,
              },
            })),
          ];

          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [{ role: "user", parts }],
                generationConfig: {
                  temperature: 0.25,
                  maxOutputTokens: maxTokens,
                  responseMimeType: "application/json",
                },
              }),
              signal: AbortSignal.timeout(22_000),
            },
          );
          if (!res.ok) {
            if (res.status === 404) break;
            continue;
          }
          const json = (await res.json()) as {
            candidates?: Array<{
              content?: { parts?: Array<{ text?: string }> };
            }>;
            usageMetadata?: {
              promptTokenCount?: number;
              candidatesTokenCount?: number;
            };
          };
          const text = (json.candidates?.[0]?.content?.parts || [])
            .map((p) => p.text || "")
            .join("\n")
            .trim();
          if (!text) continue;

          const rawJson = JSON.parse(extractJsonText(text));
          const validated = params.parseOutput(rawJson);
          await saveCache(rawJson);
          recordLlmTelemetry({
            routeGroup: params.route,
            provider: "gemini",
            model,
            ok: true,
            durationMs: Date.now() - started,
            promptTokens: json.usageMetadata?.promptTokenCount,
            completionTokens: json.usageMetadata?.candidatesTokenCount,
            category: "social",
          });
          return {
            ok: true,
            data: validated,
            provider: "gemini_vision",
            model,
            cached: false,
          };
        } catch {
          // continue fallback
        }
      }
    }
  }

  return {
    ok: false,
    error: "No multimodal vision model was available for this audit.",
  };
}
