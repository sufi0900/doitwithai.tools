import { recordLlmTelemetry } from "@/lib/studio/telemetry.server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

/**
 * Reads runtime variables/secrets from Cloudflare Workers (`getCloudflareContext().env`)
 * first, then falls back cleanly to `process.env` in local Node/dev test environments.
 */
export function readCloudflareRuntimeEnv(keys: string[]): string {
  try {
    const cfEnv = getCloudflareContext().env as
      | Record<string, unknown>
      | undefined;
    if (cfEnv) {
      for (const key of keys) {
        const val = cfEnv[key];
        if (typeof val === "string" && val.trim()) return val.trim();
      }
    }
  } catch {
    // Node dev / unit tests fall back cleanly to process.env.
  }

  for (const key of keys) {
    const val = process.env[key];
    if (typeof val === "string" && val.trim()) return val.trim();
  }
  return "";
}

/**
 * Strict allowlist of Cloudflare-hosted (@cf/...) text-to-image models covered
 * by the 10,000 FREE Neurons/day allocation on Workers Paid.
 * NEVER add `Third-party` partner models here to prevent surprise external billing.
 */
export const ALLOWED_CLOUDFLARE_FREE_IMAGE_MODELS = {
  "lucid-origin": "@cf/leonardo/lucid-origin",
  "flux-1-schnell": "@cf/black-forest-labs/flux-1-schnell",
} as const;

export type AllowedCloudflareFreeImageModelKey =
  keyof typeof ALLOWED_CLOUDFLARE_FREE_IMAGE_MODELS;

export interface CloudflareImageOutput {
  imageDataUrl: string;
  modelUsed: string;
  width: number;
  height: number;
  provider: "cloudflare-free";
}

function arrayBufferToBase64(data: ArrayBuffer | Uint8Array): string {
  const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
  if (typeof Buffer !== "undefined") {
    return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString(
      "base64",
    );
  }
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

interface CloudflareAiBinding {
  run: (model: string, inputs: Record<string, unknown>) => Promise<unknown>;
}

/**
 * Returns the native Cloudflare Workers AI binding (`env.AI`) when deployed on
 * Workers or running inside Miniflare/Wrangler preview, or `null` otherwise.
 */
export function getCloudflareAiBinding(): CloudflareAiBinding | null {
  try {
    const cfEnv = getCloudflareContext().env as
      | Record<string, unknown>
      | undefined;
    const binding = cfEnv?.AI as CloudflareAiBinding | undefined;
    if (binding && typeof binding.run === "function") {
      return binding;
    }
  } catch {
    // Node dev / unit tests fall back cleanly to REST env vars.
  }
  return null;
}

function buildCloudflareImageInputs({
  modelId,
  prompt,
  width,
  height,
}: {
  modelId: string;
  prompt: string;
  width: number;
  height: number;
}): Record<string, unknown> {
  return modelId === ALLOWED_CLOUDFLARE_FREE_IMAGE_MODELS["flux-1-schnell"]
    ? { prompt, steps: 8 }
    : { prompt, width, height };
}

function formatCloudflareImageOutput({
  b64OrDataUrl,
  modelId,
  width,
  height,
  contentTypeHint,
}: {
  b64OrDataUrl: string;
  modelId: string;
  width: number;
  height: number;
  contentTypeHint?: string;
}): CloudflareImageOutput {
  const trimmed = b64OrDataUrl.trim();
  if (!trimmed) {
    throw new Error(`Empty image payload from Cloudflare AI (${modelId}).`);
  }

  const imageDataUrl = trimmed.startsWith("data:")
    ? trimmed
    : `data:${
        contentTypeHint?.includes("jpeg") || trimmed.startsWith("/9j/")
          ? "image/jpeg"
          : contentTypeHint?.includes("webp") || trimmed.startsWith("UklGR")
            ? "image/webp"
            : "image/png"
      };base64,${trimmed}`;

  return {
    imageDataUrl,
    modelUsed: modelId,
    width: modelId.includes("flux-1-schnell") ? 1024 : width,
    height: modelId.includes("flux-1-schnell") ? 1024 : height,
    provider: "cloudflare-free",
  };
}

async function runNativeCloudflareAiBinding({
  ai,
  modelId,
  prompt,
  width,
  height,
}: {
  ai: CloudflareAiBinding;
  modelId: string;
  prompt: string;
  width: number;
  height: number;
}): Promise<CloudflareImageOutput> {
  const inputs = buildCloudflareImageInputs({ modelId, prompt, width, height });
  const result = await ai.run(modelId, inputs);

  if (typeof Response !== "undefined" && result instanceof Response) {
    if (!result.ok) {
      const errText = await result.text().catch(() => "");
      throw new Error(
        `Cloudflare Workers AI (${modelId}) HTTP ${result.status}${
          errText ? `: ${errText.slice(0, 160)}` : ""
        }`,
      );
    }
    const contentType = result.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const json = (await result.json()) as {
        image?: string;
        result?: { image?: string };
        errors?: Array<{ message?: string }>;
      };
      const b64 = (json.image ?? json.result?.image)?.trim();
      if (!b64) {
        throw new Error(
          json.errors?.[0]?.message ||
            `Empty image payload from Cloudflare AI (${modelId}).`,
        );
      }
      return formatCloudflareImageOutput({
        b64OrDataUrl: b64,
        modelId,
        width,
        height,
      });
    }
    const buffer = await result.arrayBuffer();
    return formatCloudflareImageOutput({
      b64OrDataUrl: arrayBufferToBase64(buffer),
      modelId,
      width,
      height,
      contentTypeHint: contentType,
    });
  }

  if (
    result &&
    typeof result === "object" &&
    "getReader" in result &&
    typeof (result as ReadableStream).getReader === "function"
  ) {
    const buffer = await new Response(result as ReadableStream).arrayBuffer();
    return formatCloudflareImageOutput({
      b64OrDataUrl: arrayBufferToBase64(buffer),
      modelId,
      width,
      height,
    });
  }

  if (result instanceof ArrayBuffer || ArrayBuffer.isView(result)) {
    const bytes =
      result instanceof ArrayBuffer
        ? new Uint8Array(result)
        : new Uint8Array(result.buffer, result.byteOffset, result.byteLength);
    return formatCloudflareImageOutput({
      b64OrDataUrl: arrayBufferToBase64(bytes),
      modelId,
      width,
      height,
    });
  }

  if (typeof result === "string") {
    return formatCloudflareImageOutput({
      b64OrDataUrl: result,
      modelId,
      width,
      height,
    });
  }

  if (result && typeof result === "object") {
    const obj = result as {
      image?: string;
      result?: { image?: string };
      errors?: Array<{ message?: string }>;
    };
    const b64 = (obj.image ?? obj.result?.image)?.trim();
    if (b64) {
      return formatCloudflareImageOutput({
        b64OrDataUrl: b64,
        modelId,
        width,
        height,
      });
    }
    if (obj.errors?.[0]?.message) {
      throw new Error(obj.errors[0].message);
    }
  }

  throw new Error(
    `Unexpected output format from Cloudflare Workers AI (${modelId}).`,
  );
}

async function runWithModelFallback(
  preferredModel: AllowedCloudflareFreeImageModelKey,
  runner: (modelId: string) => Promise<CloudflareImageOutput>,
): Promise<CloudflareImageOutput> {
  const primaryKey: AllowedCloudflareFreeImageModelKey =
    preferredModel in ALLOWED_CLOUDFLARE_FREE_IMAGE_MODELS
      ? preferredModel
      : "lucid-origin";
  const fallbackKey: AllowedCloudflareFreeImageModelKey =
    primaryKey === "lucid-origin" ? "flux-1-schnell" : "lucid-origin";

  try {
    return await runner(ALLOWED_CLOUDFLARE_FREE_IMAGE_MODELS[primaryKey]);
  } catch (primaryErr) {
    try {
      return await runner(ALLOWED_CLOUDFLARE_FREE_IMAGE_MODELS[fallbackKey]);
    } catch {
      throw primaryErr;
    }
  }
}

async function runSingleCloudflareModel({
  accountId,
  apiToken,
  modelId,
  prompt,
  width,
  height,
}: {
  accountId: string;
  apiToken: string;
  modelId: string;
  prompt: string;
  width: number;
  height: number;
}): Promise<CloudflareImageOutput> {
  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(
    accountId,
  )}/ai/run/${modelId}`;

  const body = buildCloudflareImageInputs({ modelId, prompt, width, height });

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiToken}`,
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(25_000),
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(
      `Cloudflare Workers AI (${modelId}) HTTP ${response.status}${
        errText ? `: ${errText.slice(0, 160)}` : ""
      }`,
    );
  }

  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    const json = (await response.json()) as {
      success?: boolean;
      result?: { image?: string };
      errors?: Array<{ message?: string }>;
    };
    const b64 = json.result?.image?.trim();
    if (!b64) {
      const msg = json.errors?.[0]?.message || "Empty image payload from Cloudflare AI.";
      throw new Error(msg);
    }
    return formatCloudflareImageOutput({
      b64OrDataUrl: b64,
      modelId,
      width,
      height,
    });
  }

  const buffer = await response.arrayBuffer();
  const b64 = arrayBufferToBase64(buffer);
  const mime = contentType.includes("jpeg") ? "image/jpeg" : "image/png";
  return {
    imageDataUrl: `data:${mime};base64,${b64}`,
    modelUsed: modelId,
    width: modelId.includes("flux-1-schnell") ? 1024 : width,
    height: modelId.includes("flux-1-schnell") ? 1024 : height,
    provider: "cloudflare-free",
  };
}

/**
 * Step 2 of the $0-Extra Hybrid Pipeline:
 * Calls Cloudflare-hosted `@cf/leonardo/lucid-origin` (1152x640 widescreen)
 * with automatic fallback to `@cf/black-forest-labs/flux-1-schnell`.
 */
export async function generateCloudflareWorkersImage({
  prompt,
  preferredModel = "lucid-origin",
  width = 1152,
  height = 640,
}: {
  prompt: string;
  preferredModel?: AllowedCloudflareFreeImageModelKey;
  width?: number;
  height?: number;
}): Promise<CloudflareImageOutput> {
  const startedAt = Date.now();
  const aiBinding = getCloudflareAiBinding();
  try {
    let result: CloudflareImageOutput;
    if (aiBinding) {
      result = await runWithModelFallback(preferredModel, (modelId) =>
        runNativeCloudflareAiBinding({
          ai: aiBinding,
          modelId,
          prompt,
          width,
          height,
        }),
      );
    } else {
      const accountId = readCloudflareRuntimeEnv(["CLOUDFLARE_ACCOUNT_ID"]);
      const apiToken = readCloudflareRuntimeEnv([
        "CLOUDFLARE_AI_API_TOKEN",
        "CLOUDFLARE_API_TOKEN",
      ]);

      if (!accountId || !apiToken) {
        throw new Error(
          "Cloudflare Workers AI credentials missing. Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_AI_API_TOKEN in environment variables.",
        );
      }

      result = await runWithModelFallback(preferredModel, (modelId) =>
        runSingleCloudflareModel({
          accountId,
          apiToken,
          modelId,
          prompt,
          width,
          height,
        }),
      );
    }
    recordLlmTelemetry({
      provider: "cloudflare-ai",
      model: result.modelUsed,
      durationMs: Date.now() - startedAt,
      ok: true,
      action: "cloudflare-image",
      category: "image-gen",
      eventType: "image",
    });
    return result;
  } catch (error) {
    recordLlmTelemetry({
      provider: "cloudflare-ai",
      model: ALLOWED_CLOUDFLARE_FREE_IMAGE_MODELS[preferredModel] || preferredModel,
      durationMs: Date.now() - startedAt,
      ok: false,
      action: "cloudflare-image",
      category: "image-gen",
      eventType: "image",
    });
    throw error;
  }
}
