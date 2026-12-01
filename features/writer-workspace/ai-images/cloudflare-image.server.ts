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

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(buffer).toString("base64");
  }
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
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

  const body =
    modelId === ALLOWED_CLOUDFLARE_FREE_IMAGE_MODELS["flux-1-schnell"]
      ? { prompt, steps: 8 }
      : { prompt, width, height };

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
    const mime = b64.startsWith("/9j/") ? "image/jpeg" : "image/png";
    return {
      imageDataUrl: `data:${mime};base64,${b64}`,
      modelUsed: modelId,
      width: modelId.includes("flux-1-schnell") ? 1024 : width,
      height: modelId.includes("flux-1-schnell") ? 1024 : height,
      provider: "cloudflare-free",
    };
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

  const primaryKey: AllowedCloudflareFreeImageModelKey =
    preferredModel in ALLOWED_CLOUDFLARE_FREE_IMAGE_MODELS
      ? preferredModel
      : "lucid-origin";
  const fallbackKey: AllowedCloudflareFreeImageModelKey =
    primaryKey === "lucid-origin" ? "flux-1-schnell" : "lucid-origin";

  try {
    return await runSingleCloudflareModel({
      accountId,
      apiToken,
      modelId: ALLOWED_CLOUDFLARE_FREE_IMAGE_MODELS[primaryKey],
      prompt,
      width,
      height,
    });
  } catch (primaryErr) {
    try {
      return await runSingleCloudflareModel({
        accountId,
        apiToken,
        modelId: ALLOWED_CLOUDFLARE_FREE_IMAGE_MODELS[fallbackKey],
        prompt,
        width,
        height,
      });
    } catch {
      throw primaryErr;
    }
  }
}
