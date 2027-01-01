import { extractJsonText } from "@/lib/ai-tools/request-body";
import { recordLlmTelemetry } from "@/lib/studio/telemetry.server";
import {
  isModelInCooldown,
  markModelCooldown,
} from "./writer-kv-resilience.server";

export const STUDIO_BEDROCK_EDITORIAL_CASCADE = [
  "us.anthropic.claude-sonnet-4-6",
  "us.amazon.ergo-1.0",
  "us.amazon.nova-pro-v1:0",
] as const;

export const STUDIO_BEDROCK_FAST_CASCADE = [
  "us.amazon.nova-2-lite-v1:0",
  "us.amazon.nova-pro-v1:0",
  "us.amazon.ergo-1.0",
] as const;

function cleanSecret(raw: string | undefined | null): string {
  const trimmed = String(raw || "").trim();
  if (trimmed.length < 12 || trimmed.includes("***") || trimmed.includes("...")) {
    return "";
  }
  return trimmed;
}

function splitSecretList(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((item) => cleanSecret(item))
    .filter(Boolean);
}

/**
 * Resolves Bedrock API keys / bearer tokens from Cloudflare Worker environment variables.
 */
export function getStudioBedrockKeys(): string[] {
  const keys: string[] = [];
  const add = (candidate: string | undefined) => {
    const clean = cleanSecret(candidate);
    if (clean && !keys.includes(clean)) keys.push(clean);
  };

  if (typeof process !== "undefined" && process.env) {
    add(process.env.AWS_BEARER_TOKEN_BEDROCK);
    add(process.env.STUDIO_AWS_BEDROCK_API_KEY);
    add(process.env.AWS_BEDROCK_API_KEY);
    for (const k of splitSecretList(process.env.AWS_BEDROCK_API_KEYS)) {
      add(k);
    }
  }
  return keys;
}

/**
 * Resolves AWS region for Amazon Bedrock Converse runtime calls.
 */
export function getStudioBedrockRegion(): string {
  if (typeof process !== "undefined" && process.env) {
    const raw = (process.env.AWS_BEDROCK_REGION || process.env.AWS_REGION || "").trim();
    if (raw && /^[a-z]{2}(-[a-z]+)+-\d+$/.test(raw)) return raw;
  }
  return "us-east-1";
}

/**
 * Returns "primary" when AWS_BEDROCK_PRIORITY enables primary routing, otherwise "fallback".
 */
export function getStudioBedrockPriority(): "primary" | "fallback" {
  if (typeof process !== "undefined" && process.env) {
    const raw = String(process.env.AWS_BEDROCK_PRIORITY || "")
      .trim()
      .toLowerCase();
    if (raw === "primary" || raw === "first" || raw === "1" || raw === "true") {
      return "primary";
    }
  }
  return "fallback";
}

/**
 * Returns prioritized Bedrock model IDs for editorial or fast Studio workloads.
 */
export function getStudioBedrockModels(isEditorial: boolean): string[] {
  const env: Record<string, string | undefined> =
    typeof process !== "undefined" && process.env ? process.env : {};
  const specific = isEditorial
    ? String(env.AWS_BEDROCK_EDITORIAL_MODEL || "").trim()
    : String(env.AWS_BEDROCK_FAST_MODEL || "").trim();
  const shared = String(env.AWS_BEDROCK_MODEL || "").trim();
  const baseCascade = isEditorial
    ? STUDIO_BEDROCK_EDITORIAL_CASCADE
    : STUDIO_BEDROCK_FAST_CASCADE;

  return Array.from(new Set([specific, shared, ...baseCascade])).filter(Boolean);
}

export interface StudioBedrockCascadeParams<T> {
  systemText: string;
  userText: string;
  jsonSchema?: unknown;
  parseOutput: (parsedJson: unknown, rawText: string) => T;
  isEditorial?: boolean;
  maxTokens?: number;
  temperature?: number;
  timeoutMs?: number;
  deadline?: AbortSignal;
  attemptTrace?: string[];
  hasOtherProviders?: boolean;
}

export type StudioBedrockCascadeResult<T> =
  | {
      ok: true;
      data: T;
      model: string;
      keyIndex: number;
      latencyMs: number;
      cacheReadInputTokens?: number;
      cacheWriteInputTokens?: number;
    }
  | {
      ok: false;
      error: Error;
    };

/**
 * Executes structured JSON generation against Amazon Bedrock Converse REST API
 * using zero-dependency `fetch` (Cloudflare Worker compatible).
 */
export async function runStudioBedrockJsonCascade<T>(
  params: StudioBedrockCascadeParams<T>,
): Promise<StudioBedrockCascadeResult<T>> {
  const keys = getStudioBedrockKeys();
  if (keys.length === 0) {
    return { ok: false, error: new Error("STUDIO_BEDROCK_NOT_CONFIGURED") };
  }

  if (params.hasOtherProviders && (await isModelInCooldown("bedrock", "__auth__"))) {
    params.attemptTrace?.push("bedrock:auth_cooldown");
    return { ok: false, error: new Error("STUDIO_BEDROCK_AUTH_COOLDOWN") };
  }

  const region = getStudioBedrockRegion();
  const isEditorial = Boolean(params.isEditorial);
  const rawModels = getStudioBedrockModels(isEditorial);
  const requestedMaxTokens = Math.max(params.maxTokens || 2600, 256);
  const temperature = Math.min(
    Math.max(params.temperature ?? (isEditorial ? 0.58 : 0.35), 0),
    1,
  );
  const timeoutMs = Math.min(Math.max(params.timeoutMs ?? 38_000, 5_000), 54_000);
  // Reasoning models like us.amazon.ergo-1.0 reserve >=8192 tokens and routinely take 18-30s+.
  // For ALL non-editorial interactive routes (profile: "fast" — Keywords, Copilot, Social, Video Blueprints),
  // ALWAYS prefer low-latency models (nova-2-lite / nova-pro) ahead of slow reasoning models even when
  // AWS_BEDROCK_MODEL is set to an ergo model, so interactive endpoints finish in 5-11s instead of timing out.
  const models =
    !isEditorial && timeoutMs <= 28_000
      ? [
          ...rawModels.filter((m) => !/ergo/i.test(m)),
          ...rawModels.filter((m) => /ergo/i.test(m)),
        ]
      : rawModels;

  const schemaClause = params.jsonSchema
    ? ` matching this JSON Schema: ${JSON.stringify(params.jsonSchema)}`
    : "";
  const systemContract = `${params.systemText}\n\nCRITICAL OUTPUT CONTRACT: Return ONLY valid raw JSON (no markdown code fences, no prose outside JSON)${schemaClause}`;

  let lastError: Error = new Error("STUDIO_BEDROCK_UNAVAILABLE");

  for (let keyIdx = 0; keyIdx < keys.length; keyIdx++) {
    const apiKey = keys[keyIdx]!;
    for (let modelIdx = 0; modelIdx < models.length; modelIdx++) {
      params.deadline?.throwIfAborted();
      const modelId = models[modelIdx]!;
      const hasMoreCandidates =
        modelIdx < models.length - 1 ||
        keyIdx < keys.length - 1 ||
        Boolean(params.hasOtherProviders);

      if (hasMoreCandidates && (await isModelInCooldown("bedrock", modelId))) {
        params.attemptTrace?.push(`bedrock:${modelId}:cooldown`);
        continue;
      }

      const startedAt = Date.now();
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      const signal = params.deadline
        ? AbortSignal.any([params.deadline, controller.signal])
        : controller.signal;

      try {
        const endpoint = `https://bedrock-runtime.${region}.amazonaws.com/model/${encodeURIComponent(
          modelId,
        )}/converse`;

        const isErgoModel = /ergo/i.test(modelId);
        const modelMaxTokensCap = /nova-2|claude|ergo/i.test(modelId) ? 8192 : 5120;
        // Amazon Ergo-1.0 reserves internal reasoning tokens and rejects `temperature` with HTTP 400
        const maxTokens = isErgoModel
          ? Math.max(8192, Math.min(requestedMaxTokens, 16_384))
          : Math.min(requestedMaxTokens, modelMaxTokensCap);

        const inferenceConfig: { maxTokens: number; temperature?: number } = isErgoModel
          ? { maxTokens }
          : { maxTokens, temperature };

        const isClaudeModel = /anthropic\.claude/i.test(modelId);
        // Amazon Bedrock Converse explicit prompt caching: attach cachePoint after stable system prefix
        // on Claude models once the prefix meets the >=1024-token (~3800 chars) minimum cache threshold.
        const systemBlocks: Array<{ text: string } | { cachePoint: { type: "default" } }> =
          isClaudeModel && systemContract.length >= 3_800
            ? [{ text: systemContract }, { cachePoint: { type: "default" } }]
            : [{ text: systemContract }];

        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          cache: "no-store",
          signal,
          body: JSON.stringify({
            system: systemBlocks,
            messages: [
              {
                role: "user",
                content: [{ text: params.userText }],
              },
            ],
            inferenceConfig,
          }),
        });

        const durationMs = Date.now() - startedAt;

        if (!response.ok) {
          const errBody = (await response.text().catch(() => ""))
            .slice(0, 220)
            .replace(/\s+/g, " ")
            .trim();
          const errorCode =
            response.status === 429
              ? "RATE_LIMIT_429"
              : response.status === 401 || response.status === 403
                ? `AUTH_${response.status}`
                : `HTTP_${response.status}`;

          console.warn("[studio-bedrock] HTTP error", {
            modelId,
            region,
            status: response.status,
            errorCode,
            detail: errBody || "(empty response body)",
          });

          params.attemptTrace?.push(`bedrock:${modelId}:${errorCode}`);
          recordLlmTelemetry({
            provider: "bedrock",
            model: modelId,
            durationMs,
            ok: false,
            errorCode,
          });
          lastError = new Error(
            `STUDIO_BEDROCK_${errorCode}_${modelId}${errBody ? `: ${errBody.slice(0, 120)}` : ""}`,
          );

          if (response.status === 401 || response.status === 403) {
            const isModelSpecificAccessDenied =
              response.status === 403 &&
              /access to the model|model.*not.*enabled|use case details|not authorized.*invokemodel/i.test(
                errBody,
              );
            if (isModelSpecificAccessDenied) {
              // Model-specific entitlement denial: cool down ONLY this model so other
              // enabled Bedrock models on the same key can still serve the request.
              void markModelCooldown("bedrock", modelId, errorCode, 300);
              continue;
            }
            void markModelCooldown("bedrock", "__auth__", errorCode, 180);
            for (const m of models) {
              void markModelCooldown("bedrock", m, errorCode, 180);
            }
            break;
          }
          if (
            response.status === 400 ||
            response.status === 404 ||
            response.status === 429 ||
            response.status === 500 ||
            response.status === 503
          ) {
            const cooldownSec =
              response.status === 400 || response.status === 404 ? 300 : 60;
            void markModelCooldown("bedrock", modelId, errorCode, cooldownSec);
          }
          continue;
        }

        const payload = (await response.json()) as {
          output?: {
            message?: {
              content?: Array<{ text?: string }>;
            };
          };
          usage?: {
            inputTokens?: number;
            outputTokens?: number;
            promptTokens?: number;
            completionTokens?: number;
            cacheReadInputTokens?: number;
            cacheWriteInputTokens?: number;
          };
        };

        const promptTokens = payload.usage?.inputTokens ?? payload.usage?.promptTokens;
        const completionTokens =
          payload.usage?.outputTokens ?? payload.usage?.completionTokens;
        const cacheReadInputTokens = payload.usage?.cacheReadInputTokens;
        const cacheWriteInputTokens = payload.usage?.cacheWriteInputTokens;

        const rawText = (payload.output?.message?.content || [])
          .map((part) => (typeof part?.text === "string" ? part.text : ""))
          .join("")
          .trim();

        if (!rawText) {
          params.attemptTrace?.push(`bedrock:${modelId}:empty`);
          recordLlmTelemetry({
            provider: "bedrock",
            model: modelId,
            promptTokens,
            completionTokens,
            durationMs,
            ok: false,
            errorCode: "EMPTY_RESPONSE",
          });
          lastError = new Error(`STUDIO_BEDROCK_EMPTY_${modelId}`);
          continue;
        }

        try {
          const parsedJson = JSON.parse(extractJsonText(rawText));
          const validated = params.parseOutput(parsedJson, rawText);
          recordLlmTelemetry({
            provider: "bedrock",
            model: modelId,
            promptTokens,
            completionTokens,
            durationMs,
            ok: true,
          });
          return {
            ok: true,
            data: validated,
            model: modelId,
            keyIndex: keyIdx,
            latencyMs: durationMs,
            ...(typeof cacheReadInputTokens === "number" ? { cacheReadInputTokens } : {}),
            ...(typeof cacheWriteInputTokens === "number" ? { cacheWriteInputTokens } : {}),
          };
        } catch (parseErr) {
          params.attemptTrace?.push(`bedrock:${modelId}:json_invalid`);
          recordLlmTelemetry({
            provider: "bedrock",
            model: modelId,
            promptTokens,
            completionTokens,
            durationMs,
            ok: false,
            errorCode: "JSON_VALIDATION_FAILED",
          });
          lastError =
            parseErr instanceof Error
              ? new Error(`STUDIO_BEDROCK_JSON_INVALID: ${parseErr.message}`)
              : new Error("STUDIO_BEDROCK_JSON_INVALID");
          continue;
        }
      } catch (err) {
        if (params.deadline?.aborted) throw err;
        const durationMs = Date.now() - startedAt;
        const errorCode = controller.signal.aborted
          ? "TIMEOUT"
          : "NETWORK_ERROR";
        params.attemptTrace?.push(`bedrock:${modelId}:${errorCode}`);
        recordLlmTelemetry({
          provider: "bedrock",
          model: modelId,
          durationMs,
          ok: false,
          errorCode,
        });
        lastError =
          err instanceof Error ? err : new Error("STUDIO_BEDROCK_FETCH_FAILED");
        continue;
      } finally {
        clearTimeout(timer);
      }
    }
  }

  return { ok: false, error: lastError };
}
