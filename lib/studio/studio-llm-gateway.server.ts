import { recordLlmTelemetry } from "@/lib/studio/telemetry.server";
import { stripTrackingParams } from "./url-hygiene";
/**
 * Isolated Server-Side LLM Gateway & Rate-Limit Controller for DoItWithAI Studio V2
 * File: lib/studio/studio-llm-gateway.server.ts
 *
 * Strict API Key Isolation Contract:
 *  - Public /tools/* endpoints continue using `lib/ai-tools/gemini.ts` (`GEMINI_API_KEY*`) untouched.
 *  - All heavy Studio, Content Writer, Onboarding Keyword Discovery, SEO Workbenches, and
 *    Studio Brand AI Copilot routes use THIS gateway, prioritizing `STUDIO_GEMINI_API_KEY` and
 *    `AUTONOMOUS_AUTOMATION_GEMINI_KEY` without draining public tool keys.
 *  - Honors `AGENCY_UNLIMITED_TESTING=true` (and `STUDIO_UNLIMITED_TESTING=true`) so preview
 *    deployments never fail when Upstash Redis is absent and never hit Free 1/1 quota locks.
 */

import { createHash } from "node:crypto";
import { Redis } from "@upstash/redis";
import { z } from "zod";
import { geminiTextFormat, type GenerationParams } from "@/lib/ai-tools/gemini";
import { extractJsonText, readBoundedJson } from "@/lib/ai-tools/request-body";
import {
  isModelInCooldown,
  markModelCooldown,
} from "./writer-kv-resilience.server";
import {
  STUDIO_BEDROCK_EDITORIAL_CASCADE,
  STUDIO_BEDROCK_FAST_CASCADE,
  getStudioBedrockKeys,
  getStudioBedrockRegion,
  getStudioBedrockPriority,
  getStudioBedrockModels,
  runStudioBedrockJsonCascade,
} from "./aws-bedrock.server";
import type {
  MultiModelFailoverOptions,
  MultiModelFailoverResult,
} from "@/lib/ai/multi-model-router";

export {
  STUDIO_BEDROCK_EDITORIAL_CASCADE,
  STUDIO_BEDROCK_FAST_CASCADE,
  getStudioBedrockKeys,
  getStudioBedrockRegion,
  getStudioBedrockPriority,
  getStudioBedrockModels,
  runStudioBedrockJsonCascade,
};

export const STUDIO_GEMINI_MODEL_CASCADE = [
  "gemini-flash-lite-latest",
  "gemini-flash-latest",
] as const;

export const STUDIO_EDITORIAL_MODEL_CASCADE = [
  "gemini-flash-latest",
  "gemini-flash-lite-latest",
] as const;

export const STUDIO_GROQ_DEFAULT_MODEL = "openai/gpt-oss-120b";
export const STUDIO_GROQ_MODEL_CASCADE = [
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
] as const;

export const STUDIO_OPENROUTER_DEFAULT_MODEL = "openrouter/free";
export const STUDIO_OPENROUTER_MODEL_CASCADE = [
  "openrouter/free",
  "openai/gpt-oss-120b:free",
  "openai/gpt-oss-20b:free",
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
 * Returns true when Preview / QA unlimited testing mode is enabled via Cloudflare env vars.
 */
export function isStudioUnlimitedTesting(): boolean {
  if (typeof process === "undefined" || !process.env) return false;
  const raw = (
    process.env.AGENCY_UNLIMITED_TESTING ||
    process.env.STUDIO_UNLIMITED_TESTING ||
    ""
  )
    .trim()
    .toLowerCase();
  return raw === "true" || raw === "1" || raw === "yes";
}

/**
 * Resolves strictly isolated Gemini API keys for Studio & Content Writer workloads.
 * Never reads public `GEMINI_API_KEY*` unless `ALLOW_STUDIO_PUBLIC_KEY_FALLBACK=true`.
 */
export function getStudioGeminiKeys(): string[] {
  const keys: string[] = [];
  const add = (candidate: string | undefined) => {
    const clean = cleanSecret(candidate);
    if (clean && !keys.includes(clean)) keys.push(clean);
  };

  if (typeof process !== "undefined" && process.env) {
    add(process.env.STUDIO_GEMINI_API_KEY);
    add(process.env.AUTONOMOUS_AUTOMATION_GEMINI_KEY);
    add(process.env.AGENCY_GEMINI_API_KEY);
    add(process.env.GEMINI_AUTOMATION_API_KEY);
    add(process.env.AUTONOMOUS_AUTOMATION_API_KEY);
    for (const k of splitSecretList(process.env.STUDIO_GEMINI_API_KEYS)) add(k);
    for (const k of splitSecretList(process.env.AUTONOMOUS_AUTOMATION_GEMINI_KEYS)) {
      add(k);
    }

    if (
      keys.length === 0 &&
      String(process.env.ALLOW_STUDIO_PUBLIC_KEY_FALLBACK || "")
        .trim()
        .toLowerCase() === "true"
    ) {
      add(process.env.GEMINI_API_KEY);
      add(process.env.GEMINI_API_KEY_BACKUP);
    }
  }
  return keys;
}

/**
 * Resolves strictly isolated Groq API keys for Studio & Content Writer workloads.
 */
export function getStudioGroqKeys(): string[] {
  const keys: string[] = [];
  const add = (candidate: string | undefined) => {
    const clean = cleanSecret(candidate);
    if (clean && !keys.includes(clean)) keys.push(clean);
  };

  if (typeof process !== "undefined" && process.env) {
    add(process.env.STUDIO_GROQ_API_KEY);
    add(process.env.AUTONOMOUS_AUTOMATION_GROQ_KEY);
    add(process.env.AGENCY_GROQ_API_KEY);
    add(process.env.GROQ_AUTOMATION_API_KEY);
    for (const k of splitSecretList(process.env.AUTONOMOUS_AUTOMATION_GROQ_KEYS)) {
      add(k);
    }
    if (keys.length === 0) {
      add(process.env.GROQ_API_KEY);
    }
  }
  return keys;
}

/**
 * Resolves OpenRouter API keys for Layer 3 Studio & Content Writer fallback.
 */
export function getStudioOpenRouterKeys(): string[] {
  const keys: string[] = [];
  const add = (candidate: string | undefined) => {
    const clean = cleanSecret(candidate);
    if (clean && !keys.includes(clean)) keys.push(clean);
  };

  if (typeof process !== "undefined" && process.env) {
    add(process.env.STUDIO_OPENROUTER_API_KEY);
    add(process.env.AUTONOMOUS_AUTOMATION_OPENROUTER_KEY);
    add(process.env.AGENCY_OPENROUTER_API_KEY);
    for (const k of splitSecretList(process.env.STUDIO_OPENROUTER_API_KEYS)) {
      add(k);
    }
    if (keys.length === 0) {
      add(process.env.OPENROUTER_API_KEY);
    }
  }
  return keys;
}

export function getPreferredStudioGeminiModel(): string {
  if (typeof process !== "undefined" && process.env) {
    const explicit = (
      process.env.STUDIO_GEMINI_MODEL ||
      process.env.AUTONOMOUS_AUTOMATION_GEMINI_MODEL ||
      process.env.AGENCY_GEMINI_MODEL ||
      ""
    ).trim();
    if (explicit) return explicit;
  }
  return STUDIO_GEMINI_MODEL_CASCADE[0];
}

export function isStudioAiConfigured(_model?: string): boolean {
  return (
    getStudioBedrockKeys().length > 0 ||
    getStudioGeminiKeys().length > 0 ||
    getStudioGroqKeys().length > 0 ||
    getStudioOpenRouterKeys().length > 0
  );
}

export function getStudioRuntimeDiagnostics() {
  const bedrockKeys = getStudioBedrockKeys();
  const bedrockPriority = getStudioBedrockPriority();
  const bedrockRegion = getStudioBedrockRegion();
  const geminiKeys = getStudioGeminiKeys();
  const groqKeys = getStudioGroqKeys();
  const openRouterKeys = getStudioOpenRouterKeys();
  const unlimitedTesting = isStudioUnlimitedTesting();
  const bedrockIsPrimary =
    bedrockKeys.length > 0 && bedrockPriority === "primary";
  const bedrockEditorialCascade = getStudioBedrockModels(true);
  const bedrockFastCascade = getStudioBedrockModels(false);
  return {
    unlimitedTesting,
    studioAiConfigured:
      bedrockKeys.length > 0 ||
      geminiKeys.length > 0 ||
      groqKeys.length > 0 ||
      openRouterKeys.length > 0,
    bedrockKeyCount: bedrockKeys.length,
    bedrockPriority,
    bedrockRegion,
    geminiKeyCount: geminiKeys.length,
    groqKeyCount: groqKeys.length,
    openRouterKeyCount: openRouterKeys.length,
    primaryModel: bedrockIsPrimary
      ? bedrockEditorialCascade[0] || STUDIO_BEDROCK_EDITORIAL_CASCADE[0]
      : getPreferredStudioGeminiModel(),
    editorialModel: bedrockIsPrimary
      ? bedrockEditorialCascade[0] || STUDIO_BEDROCK_EDITORIAL_CASCADE[0]
      : STUDIO_EDITORIAL_MODEL_CASCADE[0],
    fastModel: bedrockIsPrimary
      ? bedrockFastCascade[0] || STUDIO_BEDROCK_FAST_CASCADE[0]
      : getPreferredStudioGeminiModel(),
    bedrockEditorialCascade,
    bedrockFastCascade,
    providerLabel: bedrockIsPrimary
      ? "Dedicated Studio AWS Bedrock Gateway (Primary)"
      : geminiKeys.length > 0
        ? "Dedicated Studio Gemini Gateway"
        : groqKeys.length > 0
          ? "Dedicated Studio Groq Gateway"
          : openRouterKeys.length > 0
            ? "Dedicated Studio OpenRouter Gateway"
            : bedrockKeys.length > 0
              ? "Dedicated Studio AWS Bedrock Gateway"
              : "Deterministic Fallback Mode",
  };
}

/* ============================================================================
 * Studio Rate Limiter (Cloudflare Worker Safe + Unlimited Testing Aware)
 * Never throws when Upstash Redis is absent on Preview Workers.
 * ========================================================================== */

type LocalBucket = { count: number; expiresAt: number };
const studioMemoryBuckets = new Map<string, LocalBucket>();
let cachedStudioRedis: Redis | null | undefined;

function getStudioRedis(): Redis | null {
  if (cachedStudioRedis !== undefined) return cachedStudioRedis;
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  cachedStudioRedis = url && token ? new Redis({ url, token }) : null;
  return cachedStudioRedis;
}

function hashClientIp(req: Request): string {
  const cfIp = req.headers.get("cf-connecting-ip")?.trim();
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const raw = cfIp || forwarded || req.headers.get("x-real-ip") || "studio-anon";
  return createHash("sha256").update(raw).digest("hex").slice(0, 20);
}

async function bumpCounter(
  key: string,
  ttlSeconds: number,
): Promise<{ count: number; ttl: number }> {
  const redis = getStudioRedis();
  if (redis) {
    try {
      const count = await redis.incr(key);
      if (count === 1) await redis.expire(key, ttlSeconds);
      return { count, ttl: ttlSeconds };
    } catch {
      // Fall back to Worker isolate memory bucket cleanly
    }
  }

  const now = Date.now();
  const current = studioMemoryBuckets.get(key);
  const next =
    !current || current.expiresAt <= now
      ? { count: 1, expiresAt: now + ttlSeconds * 1000 }
      : { count: current.count + 1, expiresAt: current.expiresAt };

  if (studioMemoryBuckets.size > 4000) {
    for (const [k, v] of studioMemoryBuckets) {
      if (v.expiresAt <= now) studioMemoryBuckets.delete(k);
    }
  }
  studioMemoryBuckets.set(key, next);
  return {
    count: next.count,
    ttl: Math.max(1, Math.ceil((next.expiresAt - now) / 1000)),
  };
}

export async function checkStudioRateLimit(
  req: Request,
  toolSlug: string,
  options: {
    dailyLimit?: number;
    burstLimit?: number;
    refundFailures?: boolean;
  } = {},
): Promise<{
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
  release?: () => Promise<void>;
}> {
  if (isStudioUnlimitedTesting()) {
    return {
      allowed: true,
      remaining: 9999,
      retryAfterSeconds: 0,
      release: async () => {},
    };
  }

  const dailyLimit = Math.max(10, options.dailyLimit ?? 150);
  const burstLimit = Math.max(5, options.burstLimit ?? 25);
  const subject = hashClientIp(req);
  const dayStamp = new Date().toISOString().slice(0, 10);
  const minStamp = Math.floor(Date.now() / 60_000);

  const burstKey = `studio:rl:burst:${toolSlug}:${minStamp}:${subject}`;
  const dayKey = `studio:rl:day:${toolSlug}:${dayStamp}:${subject}`;

  const [burst, daily] = await Promise.all([
    bumpCounter(burstKey, 65),
    bumpCounter(dayKey, 86_400),
  ]);

  if (burst.count > burstLimit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: burst.ttl,
    };
  }
  if (daily.count > dailyLimit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: daily.ttl,
    };
  }

  return {
    allowed: true,
    remaining: Math.max(0, dailyLimit - daily.count),
    retryAfterSeconds: 0,
    release: async () => {
      if (!options.refundFailures) return;
      const existing = studioMemoryBuckets.get(dayKey);
      if (existing && existing.count > 0) {
        existing.count -= 1;
      }
    },
  };
}

/* ============================================================================
 * Core Gemini + Groq Execution Engine (Plug-Compatible with GenerationParams<T>)
 * ========================================================================== */

type StudioInputPart =
  | { type: "input_text"; text: string }
  | { type: "input_image"; image_url: string; detail?: string };

function normalizeParts(content: string | StudioInputPart[]) {
  if (typeof content === "string") return [{ text: content }];
  return content.map((part) => {
    if (part.type === "input_text") return { text: part.text };
    const match =
      /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+=*)$/.exec(
        part.image_url,
      );
    if (!match) throw new Error("INVALID_STUDIO_IMAGE_DATA");
    return { inlineData: { mimeType: match[1], data: match[2] } };
  });
}

function modelSupportsZeroThinkingConfig(model: string): boolean {
  return /gemini-2\.5|flash-lite|flash-latest/i.test(model);
}

export type StudioGenerationOptions = {
  timeout?: number;
  maxRetries?: number;
  temperature?: number;
  profile?: "editorial" | "fast";
  allowThinking?: boolean;
  deadline?: AbortSignal;
  compact?: boolean;
};

const DEFAULT_RETRY_DELAYS_MS = [1500, 3500, 7000];

export function sleepWithSignal(
  ms: number,
  signal?: AbortSignal,
): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  if (signal?.aborted) {
    return Promise.reject(
      signal.reason instanceof Error
        ? signal.reason
        : new DOMException("Aborted", "AbortError"),
    );
  }
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer);
      reject(
        signal?.reason instanceof Error
          ? signal.reason
          : new DOMException("Aborted", "AbortError"),
      );
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

export function classifyStudioGatewayError(error: unknown): {
  errorCode: string;
  httpStatus?: number;
  diagnosticReason: string;
  transient: boolean;
} {
  const raw = error instanceof Error ? error.message : String(error || "Unknown error");
  if (/429|RESOURCE_EXHAUSTED/i.test(raw)) {
    return {
      errorCode: "RATE_LIMIT_429",
      httpStatus: 429,
      diagnosticReason: raw,
      transient: true,
    };
  }
  if (/STUDIO_JSON_TRUNCATED|MAX_TOKENS|length/i.test(raw)) {
    return {
      errorCode: "JSON_TRUNCATED",
      diagnosticReason: raw,
      transient: true,
    };
  }
  if (/STUDIO_JSON_VALIDATION_FAILED|JSON|Unexpected end|SyntaxError/i.test(raw)) {
    return {
      errorCode: "JSON_MALFORMED",
      diagnosticReason: raw,
      transient: true,
    };
  }
  if (/AbortError|TimeoutError|timed out|aborted|408|504|524/i.test(raw)) {
    return {
      errorCode: "TIMEOUT",
      diagnosticReason: raw,
      transient: true,
    };
  }
  const httpMatch = raw.match(/HTTP_(\d{3})/i);
  const status = httpMatch ? Number.parseInt(httpMatch[1]!, 10) : undefined;
  if (status === 413) {
    return {
      errorCode: "PAYLOAD_TOO_LARGE_413",
      httpStatus: 413,
      diagnosticReason: raw,
      transient: true,
    };
  }
  if (status && (status === 408 || status === 429 || status >= 500)) {
    return {
      errorCode: status === 429 ? "RATE_LIMIT_429" : `UPSTREAM_${status}`,
      httpStatus: status,
      diagnosticReason: raw,
      transient: true,
    };
  }
  if (/STUDIO_GEMINI_EMPTY|fetch|network|ECONNRESET|ETIMEDOUT/i.test(raw)) {
    return {
      errorCode: "UPSTREAM_TRANSIENT",
      diagnosticReason: raw,
      transient: true,
    };
  }
  return {
    errorCode: "PROVIDER_UNAVAILABLE",
    diagnosticReason: raw,
    transient: false,
  };
}

export async function runWithExponentialBackoff<T>(
  fn: (attempt: number) => Promise<T>,
  options: {
    delaysMs?: number[];
    signal?: AbortSignal;
    shouldRetry?: (error: unknown, attempt: number) => boolean;
  } = {},
): Promise<T> {
  const delays = options.delaysMs ?? DEFAULT_RETRY_DELAYS_MS;
  const maxAttempts = Math.max(1, delays.length);
  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    options.signal?.throwIfAborted();
    try {
      return await fn(attempt);
    } catch (err) {
      lastErr = err;
      if (options.signal?.aborted) throw err;
      const retryable = options.shouldRetry
        ? options.shouldRetry(err, attempt)
        : classifyStudioGatewayError(err).transient;
      if (!retryable || attempt >= maxAttempts) {
        throw err;
      }
      const delayMs = delays[attempt - 1] ?? 1500;
      await sleepWithSignal(delayMs, options.signal);
    }
  }
  throw lastErr;
}

function parseRetryAfterSeconds(headerVal: string | null): number | undefined {
  if (!headerVal) return undefined;
  const trimmed = headerVal.trim();
  if (!trimmed) return undefined;
  const asNum = Number(trimmed);
  if (Number.isFinite(asNum) && asNum > 0) {
    return Math.min(120, Math.ceil(asNum));
  }
  const dateMs = Date.parse(trimmed);
  if (Number.isFinite(dateMs)) {
    const diffSec = Math.ceil((dateMs - Date.now()) / 1000);
    if (diffSec > 0) return Math.min(120, diffSec);
  }
  return undefined;
}

async function executeStudioGeneration<T>(
  params: GenerationParams<T>,
  options: StudioGenerationOptions = {},
): Promise<{
  output_parsed: T;
  model: string;
  provider: "bedrock" | "gemini" | "groq" | "openrouter";
}> {
  const startedAt = Date.now();
  const bedrockKeys = getStudioBedrockKeys();
  const bedrockPriority = getStudioBedrockPriority();
  const geminiKeys = getStudioGeminiKeys();
  const groqKeys = getStudioGroqKeys();
  const openRouterKeys = getStudioOpenRouterKeys();

  if (
    bedrockKeys.length === 0 &&
    geminiKeys.length === 0 &&
    groqKeys.length === 0 &&
    openRouterKeys.length === 0
  ) {
    throw new Error("STUDIO_AI_NOT_CONFIGURED");
  }

  const isEditorial = options.profile === "editorial";
  const preferred = getPreferredStudioGeminiModel();
  const cascade = isEditorial
    ? STUDIO_EDITORIAL_MODEL_CASCADE
    : STUDIO_GEMINI_MODEL_CASCADE;
  const candidateModels = Array.from(
    new Set([
      ...(isEditorial ? [] : [preferred]),
      ...(params.model && /^gemini-/i.test(params.model) && !isEditorial
        ? [params.model]
        : []),
      ...cascade,
      ...(isEditorial ? [preferred] : []),
    ]),
  ).filter(Boolean);

  // Ensure thinking/JSON formatting never starves output tokens
  const effectiveMaxTokens = Math.min(
    8192,
    Math.max(params.max_output_tokens || 2600, options.compact ? 256 : isEditorial ? 5200 : 4096),
  );
  const timeoutMs = Math.min(Math.max(options.timeout ?? 42_000, 12_000), 55_000);
  const temperature = options.temperature ?? (isEditorial ? 0.58 : 0.35);

  let lastError: Error | null = null;
  const attemptTrace: string[] = [];

  const extractRoleTextForBedrock = (role: "system" | "user") =>
    params.input
      .filter((item) => item.role === role)
      .map((item) =>
        typeof item.content === "string"
          ? item.content
          : item.content
              .map((p) => (p.type === "input_text" ? p.text : ""))
              .join("\n"),
      )
      .filter(Boolean)
      .join("\n\n");

  const runBedrockLayer = async () => {
    const bedrockRes = await runStudioBedrockJsonCascade<T>({
      systemText: extractRoleTextForBedrock("system"),
      userText: extractRoleTextForBedrock("user"),
      jsonSchema: params.text.format.schema,
      parseOutput: (parsedJson) => params.text.format.parse(parsedJson),
      isEditorial,
      maxTokens: effectiveMaxTokens,
      temperature,
      timeoutMs,
      deadline: options.deadline,
      attemptTrace,
      hasOtherProviders:
        geminiKeys.length > 0 || groqKeys.length > 0 || openRouterKeys.length > 0,
    });
    if (!bedrockRes.ok) {
      if ("error" in bedrockRes) lastError = bedrockRes.error;
      return null;
    }
    return {
      output_parsed: bedrockRes.data,
      model: bedrockRes.model,
      provider: "bedrock" as const,
    };
  };

  // Layer 0: Dedicated AWS Bedrock Primary Gateway (when AWS_BEDROCK_PRIORITY=primary)
  if (bedrockKeys.length > 0 && bedrockPriority === "primary") {
    const out = await runBedrockLayer();
    if (out) return out;
  }

  // 1. Dedicated Gemini Key Pool + Model Cascade
  for (let keyIdx = 0; keyIdx < geminiKeys.length; keyIdx++) {
    const activeKey = geminiKeys[keyIdx]!;
    for (let modelIdx = 0; modelIdx < candidateModels.length; modelIdx++) {
      options.deadline?.throwIfAborted();
      const targetModel = candidateModels[modelIdx]!;
      const hasFallbackRemaining =
        modelIdx < candidateModels.length - 1 ||
        keyIdx < geminiKeys.length - 1 ||
        groqKeys.length > 0 ||
        openRouterKeys.length > 0 ||
        (bedrockKeys.length > 0 && bedrockPriority !== "primary");
      if (hasFallbackRemaining && (await isModelInCooldown("gemini", targetModel))) {
        attemptTrace.push(`${targetModel}:cooldown`);
        continue;
      }
      const isPrimaryModel = modelIdx === 0;
      const attemptCount = isPrimaryModel && !options.deadline?.aborted ? 2 : 1;
      let moveNextKey = false;

      const buildRequestBody = (
        useResponseJsonSchema: boolean,
        includeThinkingConfig: boolean,
      ) => {
        const systemParts = params.input
          .filter((item) => item.role === "system")
          .flatMap((item) => normalizeParts(item.content as string | StudioInputPart[]));

        if (!useResponseJsonSchema) {
          systemParts.push({
            text: `CRITICAL OUTPUT CONTRACT: Return ONLY valid raw JSON (no markdown code fences, no prose outside JSON) matching this JSON Schema: ${JSON.stringify(
              params.text.format.schema,
            )}`,
          });
        }

        const useEditorialThinking = isEditorial || Boolean(options.allowThinking);
        const thinkingBudget = useEditorialThinking ? 1024 : 0;

        return JSON.stringify({
          ...(systemParts.length > 0
            ? { systemInstruction: { parts: systemParts } }
            : {}),
          contents: params.input
            .filter((item) => item.role === "user")
            .map((item) => ({
              role: "user",
              parts: normalizeParts(item.content as string | StudioInputPart[]),
            })),
          generationConfig: {
            responseMimeType: "application/json",
            ...(useResponseJsonSchema
              ? { responseJsonSchema: params.text.format.schema }
              : {}),
            ...(includeThinkingConfig && modelSupportsZeroThinkingConfig(targetModel)
              ? { thinkingConfig: { thinkingBudget } }
              : {}),
            candidateCount: 1,
            maxOutputTokens: effectiveMaxTokens,
            temperature,
          },
        });
      };

      const sendRequest = (
        useResponseJsonSchema: boolean,
        includeZeroThinking: boolean,
        abortSignal: AbortSignal,
      ) =>
        fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
            targetModel,
          )}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": activeKey,
            },
            cache: "no-store",
            signal: options.deadline
              ? AbortSignal.any([options.deadline, abortSignal])
              : abortSignal,
            body: buildRequestBody(useResponseJsonSchema, includeZeroThinking),
          },
        );

      for (let attempt = 1; attempt <= attemptCount; attempt++) {
        options.deadline?.throwIfAborted();
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);

        try {
          let response = await sendRequest(true, true, controller.signal);

          // Fallback if model rejects responseJsonSchema or thinkingConfig with HTTP 400
          if (response.status === 400 && !controller.signal.aborted) {
            response = await sendRequest(false, false, controller.signal);
          }

          if (!response.ok) {
            const status = response.status;
            attemptTrace.push(`${targetModel}:HTTP_${status}`);
            lastError = new Error(`STUDIO_GEMINI_HTTP_${status}_${targetModel}`);
            if (status === 401 || status === 403) {
              moveNextKey = true;
              break;
            }
            if (status === 404 || status === 400) {
              break;
            }
            if (status === 429 || status === 502 || status === 503 || status === 504) {
              void markModelCooldown("gemini", targetModel, `HTTP_${status}`, status === 429 ? 60 : 12);
            }
            if (
              !hasFallbackRemaining &&
              (status === 408 || status === 429 || status >= 500) &&
              attempt < attemptCount
            ) {
              const backoffMs = DEFAULT_RETRY_DELAYS_MS[attempt - 1] ?? 1500;
              console.warn(
                `[studio-llm-gateway] transient HTTP ${status} on ${targetModel} (attempt ${attempt}/${attemptCount}); retrying in ${backoffMs}ms`,
              );
              clearTimeout(timer);
              await sleepWithSignal(backoffMs, options.deadline);
              continue;
            }
            break;
          }

          const payload = (await readBoundedJson(response, 600_000)) as {
            candidates?: Array<{
              finishReason?: string;
              content?: { parts?: Array<{ text?: string; thought?: boolean }> };
            }>;
          };

          const candidate = payload.candidates?.[0];
          const finishReason = (candidate?.finishReason || "").toUpperCase();
          if (finishReason === "MAX_TOKENS" || finishReason === "LENGTH") {
            lastError = new Error(`STUDIO_JSON_TRUNCATED_${targetModel}`);
            if (attempt < attemptCount) {
              const backoffMs = DEFAULT_RETRY_DELAYS_MS[attempt - 1] ?? 1500;
              console.warn(
                `[studio-llm-gateway] truncated output (${finishReason}) on ${targetModel}; retrying in ${backoffMs}ms`,
              );
              clearTimeout(timer);
              await sleepWithSignal(backoffMs, options.deadline);
              continue;
            }
            break;
          }

          const text =
            candidate?.content?.parts
              ?.filter((part) => !part.thought)
              .map((part) => part.text || "")
              .join("")
              .trim() || "";

          if (!text) {
            attemptTrace.push(`${targetModel}:empty`);
            lastError = new Error(`STUDIO_GEMINI_EMPTY_${targetModel}`);
            if (attempt < attemptCount) {
              const backoffMs = DEFAULT_RETRY_DELAYS_MS[attempt - 1] ?? 1500;
              clearTimeout(timer);
              await sleepWithSignal(backoffMs, options.deadline);
              continue;
            }
            break;
          }

          try {
            const parsedJson = JSON.parse(extractJsonText(text));
            const validated = params.text.format.parse(parsedJson);
            const usage = (payload as { usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number } }).usageMetadata;
            recordLlmTelemetry({
              provider: "gemini",
              model: targetModel,
              promptTokens: usage?.promptTokenCount,
              completionTokens: usage?.candidatesTokenCount,
              durationMs: Date.now() - startedAt,
              ok: true,
            });
            return {
              output_parsed: validated,
              model: targetModel,
              provider: "gemini",
            };
          } catch (parseErr) {
            attemptTrace.push(`${targetModel}:json_invalid`);
            lastError =
              parseErr instanceof Error
                ? new Error(`STUDIO_JSON_VALIDATION_FAILED: ${parseErr.message}`)
                : new Error("STUDIO_JSON_VALIDATION_FAILED");
            if (isPrimaryModel && attempt < attemptCount) {
              clearTimeout(timer);
              await sleepWithSignal(400, options.deadline);
              continue;
            }
            break;
          }
        } catch (err) {
          lastError = err instanceof Error ? err : new Error("STUDIO_FETCH_FAILED");
          attemptTrace.push(`${targetModel}:err`);
          if (options.deadline?.aborted) throw lastError;
          if (!hasFallbackRemaining && attempt < attemptCount) {
            const backoffMs = DEFAULT_RETRY_DELAYS_MS[attempt - 1] ?? 1500;
            clearTimeout(timer);
            await sleepWithSignal(backoffMs, options.deadline);
            continue;
          }
          break;
        } finally {
          clearTimeout(timer);
        }
      }

      if (moveNextKey) break;
    }
  }

  const callOpenAiCompatibleJson = async (cfg: {
    endpoint: string;
    apiKey: string;
    model: string;
    provider: "groq" | "openrouter";
    label: "groq" | "openrouter";
    maxTokensCap: number;
    extraHeaders?: Record<string, string>;
  }) => {
    options.deadline?.throwIfAborted();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.min(timeoutMs, 18_000));
    try {
      const extractRoleText = (role: "system" | "user") =>
        params.input
          .filter((item) => item.role === role)
          .map((item) =>
            typeof item.content === "string"
              ? item.content
              : item.content
                  .map((p) => (p.type === "input_text" ? p.text : ""))
                  .join("\n"),
          )
          .join("\n\n");

      const response = await fetch(cfg.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${cfg.apiKey}`,
          ...(cfg.extraHeaders || {}),
        },
        cache: "no-store",
        signal: options.deadline
          ? AbortSignal.any([options.deadline, controller.signal])
          : controller.signal,
        body: JSON.stringify({
          model: cfg.model,
          messages: [
            {
              role: "system",
              content: `${extractRoleText("system")}\n\nReturn ONLY valid JSON matching this schema: ${JSON.stringify(
                params.text.format.schema,
              )}`,
            },
            { role: "user", content: extractRoleText("user") },
          ],
          response_format: { type: "json_object" },
          max_completion_tokens: Math.min(
            params.max_output_tokens || effectiveMaxTokens,
            cfg.maxTokensCap,
          ),
          temperature,
        }),
      });

      if (!response.ok) {
        const errorCode = `HTTP_${response.status}`;
        attemptTrace.push(`${cfg.label}:${errorCode}`);
        console.warn(`[studio-llm-gateway] ${cfg.label} fallback HTTP ${response.status} on ${cfg.model}`);
        recordLlmTelemetry({
          provider: cfg.provider,
          model: cfg.model,
          durationMs: Date.now() - startedAt,
          ok: false,
          errorCode,
        });
        const retryAfterSec =
          response.status === 429
            ? parseRetryAfterSeconds(response.headers.get("retry-after"))
            : undefined;
        const err = new Error(
          `STUDIO_${cfg.label.toUpperCase()}_HTTP_${response.status}_${cfg.model}`,
        ) as Error & { retryAfterSeconds?: number };
        if (retryAfterSec !== undefined) err.retryAfterSeconds = retryAfterSec;
        lastError = err;
        if (cfg.provider === "groq" && response.status === 429) {
          void markModelCooldown(
            "groq",
            cfg.model,
            "HTTP_429",
            Math.min(60, Math.max(12, retryAfterSec ?? 25)),
          );
        }
        return null;
      }
      const payload = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
        usage?: { prompt_tokens?: number; completion_tokens?: number };
      };
      const raw = payload.choices?.[0]?.message?.content?.trim() || "";
      if (!raw) {
        attemptTrace.push(`${cfg.label}:empty`);
        lastError = new Error(`STUDIO_${cfg.label.toUpperCase()}_EMPTY_${cfg.model}`);
        return null;
      }
      const validated = params.text.format.parse(
        JSON.parse(extractJsonText(raw)),
      );
      recordLlmTelemetry({
        provider: cfg.provider,
        model: cfg.model,
        promptTokens: payload.usage?.prompt_tokens,
        completionTokens: payload.usage?.completion_tokens,
        durationMs: Date.now() - startedAt,
        ok: true,
      });
      return {
        output_parsed: validated,
        model: cfg.model,
        provider: cfg.provider,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "FAILED";
      attemptTrace.push(`${cfg.label}:${msg.slice(0, 48)}`);
      console.warn(`[studio-llm-gateway] ${cfg.label} fallback error:`, msg);
      lastError = err instanceof Error ? err : new Error(`STUDIO_${cfg.label.toUpperCase()}_FAILED`);
      return null;
    } finally {
      clearTimeout(timer);
    }
  };

  // Layer 1b: AWS Bedrock Fallback (when not configured as primary)
  if (bedrockKeys.length > 0 && bedrockPriority !== "primary") {
    const out = await runBedrockLayer();
    if (out) return out;
  }

  // 2. Groq LPU Fallback (uses STUDIO_GROQ_API_KEY / AUTONOMOUS_AUTOMATION_GROQ_KEY / GROQ_API_KEY)
  const groqModels = Array.from(
    new Set([
      process.env.STUDIO_GROQ_MODEL?.trim() || "",
      ...STUDIO_GROQ_MODEL_CASCADE,
    ]),
  ).filter(Boolean);

  for (let keyIdx = 0; keyIdx < groqKeys.length; keyIdx++) {
    for (let gmIdx = 0; gmIdx < groqModels.length; gmIdx++) {
      const groqModel = groqModels[gmIdx]!;
      const hasGroqAlternative =
        gmIdx < groqModels.length - 1 ||
        keyIdx < groqKeys.length - 1 ||
        openRouterKeys.length > 0;
      if (hasGroqAlternative && (await isModelInCooldown("groq", groqModel))) {
        attemptTrace.push(`groq:${groqModel}:cooldown`);
        continue;
      }
      const out = await callOpenAiCompatibleJson({
        endpoint: "https://api.groq.com/openai/v1/chat/completions",
        apiKey: groqKeys[keyIdx]!,
        model: groqModel,
        provider: "groq",
        label: "groq",
        maxTokensCap: 6000,
      });
      if (out) return out;
      if (/STUDIO_GROQ_HTTP_(401|403)_/i.test(lastError?.message || "")) {
        break;
      }
    }
  }

  // 3. OpenRouter Fallback (uses STUDIO_OPENROUTER_API_KEY / AUTONOMOUS_AUTOMATION_OPENROUTER_KEY / OPENROUTER_API_KEY)
  const openRouterModels = Array.from(
    new Set([
      process.env.STUDIO_OPENROUTER_MODEL?.trim() || "",
      ...STUDIO_OPENROUTER_MODEL_CASCADE,
    ]),
  ).filter(Boolean);

  for (let keyIdx = 0; keyIdx < openRouterKeys.length; keyIdx++) {
    for (const orModel of openRouterModels) {
      const out = await callOpenAiCompatibleJson({
        endpoint: "https://openrouter.ai/api/v1/chat/completions",
        apiKey: openRouterKeys[keyIdx]!,
        model: orModel,
        provider: "openrouter",
        label: "openrouter",
        maxTokensCap: 6000,
        extraHeaders: {
          "HTTP-Referer": "https://doitwithai.tools",
          "X-Title": "Do It With AI Studio",
        },
      });
      if (out) return out;
      if (/STUDIO_OPENROUTER_HTTP_(401|403)_/i.test(lastError?.message || "")) {
        break;
      }
    }
  }

  const baseMessage = lastError?.message || "STUDIO_PROVIDER_UNAVAILABLE";
  const traceSuffix = attemptTrace.length
    ? ` [trace: ${attemptTrace.join(" -> ").slice(0, 300)}]`
    : "";
  const finalErr = new Error(`${baseMessage}${traceSuffix}`) as Error & {
    retryAfterSeconds?: number;
  };
  const retryAfter = (lastError as (Error & { retryAfterSeconds?: number }) | null)
    ?.retryAfterSeconds;
  if (typeof retryAfter === "number" && retryAfter > 0) {
    finalErr.retryAfterSeconds = retryAfter;
  }
  throw finalErr;
}

/**
 * Plug-compatible client factory for `createGenerationHandler` & `createResearchHandler`.
 */
export function getStudioGeminiClient() {
  return {
    generate: executeStudioGeneration,
  };
}

export type StudioGroundedSearchResult = {
  groundedSummary: string;
  searchQueries: string[];
  groundedSources: Array<{
    url: string;
    title: string;
    snippet: string;
  }>;
  provider: "gemini-google-search" | "serper" | "tavily" | "none";
  peopleAlsoAsk?: string[];
  failureReason?: string;
  resolvedCount?: number;
  unresolvedRedirectCount?: number;
};

const GROUNDING_REDIRECT_PATTERN =
  /vertexaisearch\.cloud\.google\.com\/grounding-api-redirect/i;

const GROUNDING_REDIRECT_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

export function isUnresolvedGroundingRedirect(url: string): boolean {
  return GROUNDING_REDIRECT_PATTERN.test(url || "");
}

/**
 * Runs live web research using optional SERP APIs (`SERPER_API_KEY` / `TAVILY_API_KEY`)
 * or Gemini native Google Search Grounding (`tools: [{ google_search: {} }]`)
 * on the isolated Studio Gemini key pool. Never throws on upstream unavailability.
 */
async function resolveGroundingRedirectUri(
  uri: string,
  signal?: AbortSignal,
  maxWaitMs = 3500,
  fetchImpl: typeof fetch = globalThis.fetch,
): Promise<string> {
  if (!isUnresolvedGroundingRedirect(uri)) {
    return uri;
  }
  if (signal?.aborted || maxWaitMs <= 300) {
    return uri;
  }

  const validateLocation = (loc: string | null | undefined, baseHref: string): string | null => {
    const trimmed = loc?.trim();
    if (!trimmed) return null;
    try {
      const parsed = new URL(trimmed, baseHref);
      if (!/^https?:$/i.test(parsed.protocol)) return null;
      if (
        /^(localhost|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|\[?::1\]?|0\.0\.0\.0)/i.test(
          parsed.hostname,
        )
      ) {
        return null;
      }
      return parsed.href;
    } catch {
      return null;
    }
  };

  const probeOnce = async (
    targetUrl: string,
    method: "HEAD" | "GET",
    timeoutMs: number,
  ): Promise<string | null> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.max(350, timeoutMs));
    try {
      const res = await fetchImpl(targetUrl, {
        method,
        redirect: "manual",
        cache: "no-store",
        headers: {
          "User-Agent": GROUNDING_REDIRECT_UA,
          Accept: "text/html,application/xhtml+xml,*/*;q=0.8",
          ...(method === "GET" ? { Range: "bytes=0-0" } : {}),
        },
        signal: signal ? AbortSignal.any([signal, controller.signal]) : controller.signal,
      });
      void res.body?.cancel?.().catch(() => {});
      const loc = validateLocation(res.headers.get("location"), targetUrl);
      if (loc) return loc;
      // Some runtimes auto-resolve despite redirect: manual; check response.url
      if (res.url && res.url !== targetUrl && !isUnresolvedGroundingRedirect(res.url)) {
        return validateLocation(res.url, targetUrl);
      }
      return null;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  };

  let current = uri;
  const perProbeMs = Math.min(2000, Math.max(500, Math.floor(maxWaitMs * 0.45)));
  for (let hop = 0; hop < 2; hop++) {
    if (signal?.aborted) break;
    const headResolved = await probeOnce(current, "HEAD", perProbeMs);
    const nextUrl =
      headResolved ||
      (!signal?.aborted ? await probeOnce(current, "GET", perProbeMs) : null);
    if (!nextUrl) break;
    current = nextUrl;
    if (!isUnresolvedGroundingRedirect(current)) {
      return current;
    }
  }
  return current;
}

export async function executeStudioGroundedSearch(params: {
  query: string;
  brief: string;
  language?: string;
  country?: string;
  timeoutMs?: number;
  requireUsableSources?: boolean;
  signal?: AbortSignal;
  fetchImpl?: typeof fetch;
}): Promise<StudioGroundedSearchResult> {
  const fetchFn = params.fetchImpl ?? globalThis.fetch;
  const query = params.query.trim();
  if (!query) {
    return {
      groundedSummary: "",
      searchQueries: [],
      groundedSources: [],
      provider: "none",
      failureReason: "empty_query",
      resolvedCount: 0,
      unresolvedRedirectCount: 0,
    };
  }

  const perAttemptTimeoutMs = Math.min(Math.max(params.timeoutMs ?? 16_000, 3_000), 18_000);
  const totalDeadlineMs = Math.min(Math.max(params.timeoutMs ?? 16_000, 3_000), 18_000);
  const deadlineMs = Date.now() + totalDeadlineMs;
  const failures: string[] = [];

  // 1. Optional Serper (Google SERP JSON) if configured
  const serperKey = cleanSecret(process.env.SERPER_API_KEY);
  if (serperKey && !params.signal?.aborted && Date.now() < deadlineMs) {
    const controller = new AbortController();
    const remainingMs = Math.max(500, deadlineMs - Date.now());
    const timer = setTimeout(
      () => controller.abort(),
      Math.min(perAttemptTimeoutMs, remainingMs),
    );
    try {
      const res = await fetchFn("https://google.serper.dev/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-KEY": serperKey,
        },
        signal: params.signal
          ? AbortSignal.any([params.signal, controller.signal])
          : controller.signal,
        body: JSON.stringify({
          q: query,
          num: 8,
          ...(params.country ? { gl: params.country.toLowerCase() } : {}),
        }),
      });
      if (res.ok) {
        const json = (await readBoundedJson(res, 250_000)) as {
          organic?: Array<{ link?: string; title?: string; snippet?: string }>;
          peopleAlsoAsk?: Array<{ question?: string; snippet?: string }>;
          answerBox?: { answer?: string; snippet?: string; title?: string };
        };
        const sources = (json.organic || [])
          .filter((item) => item.link && /^https?:\/\//i.test(item.link))
          .slice(0, 8)
          .map((item) => ({
            url: stripTrackingParams(item.link!),
            title: (item.title || item.link!).slice(0, 220),
            snippet: (item.snippet || "").slice(0, 420),
          }));
        const paaLines = (json.peopleAlsoAsk || [])
          .filter((item) => item.question?.trim())
          .slice(0, 6);
        const peopleAlsoAsk = paaLines.map((item) => item.question!.trim().slice(0, 200));
        const answerBox =
          json.answerBox?.answer || json.answerBox?.snippet || "";
        const summary = [
          answerBox ? `Direct SERP Highlight: ${answerBox}` : "",
          ...sources.map((s) => `- ${s.title}: ${s.snippet}`),
          ...(paaLines.length ? ["People Also Ask:", ...paaLines.map((item) => `- ${item.question}: ${item.snippet || ""}`)] : []),
        ]
          .filter(Boolean)
          .join("\n")
          .slice(0, 3500);
        if (sources.length > 0 && (!params.requireUsableSources || sources.some((source) => source.snippet.trim()))) {
          return {
            groundedSummary: summary,
            searchQueries: [query],
            groundedSources: sources,
            provider: "serper",
            peopleAlsoAsk,
            resolvedCount: sources.length,
            unresolvedRedirectCount: 0,
          };
        }
        failures.push("serper:no_usable_sources");
      } else {
        failures.push(`serper:http_${res.status}`);
      }
    } catch (err) {
      failures.push(`serper:${err instanceof Error ? err.name : "error"}`);
      // Fall through to Tavily or Gemini Search Grounding
    } finally {
      clearTimeout(timer);
    }
  }

  // 2. Optional Tavily Search API if configured
  const tavilyKey = cleanSecret(process.env.TAVILY_API_KEY);
  if (tavilyKey && !params.signal?.aborted && Date.now() < deadlineMs) {
    const controller = new AbortController();
    const remainingMs = Math.max(500, deadlineMs - Date.now());
    const timer = setTimeout(
      () => controller.abort(),
      Math.min(perAttemptTimeoutMs, remainingMs),
    );
    try {
      const res = await fetchFn("https://api.tavily.com/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: params.signal
          ? AbortSignal.any([params.signal, controller.signal])
          : controller.signal,
        body: JSON.stringify({
          api_key: tavilyKey,
          query,
          max_results: 8,
          include_answer: true,
        }),
      });
      if (res.ok) {
        const json = (await readBoundedJson(res, 250_000)) as {
          answer?: string;
          results?: Array<{ url?: string; title?: string; content?: string }>;
        };
        const sources = (json.results || [])
          .filter((item) => item.url && /^https?:\/\//i.test(item.url))
          .slice(0, 8)
          .map((item) => ({
            url: stripTrackingParams(item.url!),
            title: (item.title || item.url!).slice(0, 220),
            snippet: (item.content || "").slice(0, 420),
          }));
        const summary = [
          json.answer ? `Search Synthesis: ${json.answer}` : "",
          ...sources.map((s) => `- ${s.title}: ${s.snippet}`),
        ]
          .filter(Boolean)
          .join("\n")
          .slice(0, 3500);
        if (sources.length > 0 && (!params.requireUsableSources || sources.some((source) => source.snippet.trim()))) {
          return {
            groundedSummary: summary,
            searchQueries: [query],
            groundedSources: sources,
            provider: "tavily",
            resolvedCount: sources.length,
            unresolvedRedirectCount: 0,
          };
        }
        failures.push("tavily:no_usable_sources");
      } else {
        failures.push(`tavily:http_${res.status}`);
      }
    } catch (err) {
      failures.push(`tavily:${err instanceof Error ? err.name : "error"}`);
      // Fall through to Gemini Search Grounding
    } finally {
      clearTimeout(timer);
    }
  }

  // 3. Gemini Native Google Search Grounding on Dedicated Studio Key
  const geminiKeys = getStudioGeminiKeys();
  if (geminiKeys.length === 0) {
    return {
      groundedSummary: "",
      searchQueries: [],
      groundedSources: [],
      provider: "none",
      failureReason: failures.length
        ? `${failures.join("; ")}; gemini:no_keys_configured`
        : "no_search_provider_keys_configured",
      resolvedCount: 0,
      unresolvedRedirectCount: 0,
    };
  }

  const groundingModels = ["gemini-2.5-flash", "gemini-2.5-flash-lite"];
  const promptText = `Search the live web for current, authoritative facts, benchmarks, common practitioner questions, and official documentation about: "${query}".
Language context: ${params.language || "English"}.
Brief context: ${params.brief.slice(0, 600)}

Provide a dense, source-grounded research briefing covering:
1. Key current facts, official guidelines, or verified quantitative benchmarks found in top search results.
2. Specific subtopics and edge cases the strongest authoritative articles explain (versus what shallow articles miss).
3. Concrete comparisons or checklists readers look for on this topic.
Cite the exact web findings accurately without inventing numbers or fake URLs.`;

  let totalUnresolvedRedirects = 0;

  for (let keyIdx = 0; keyIdx < geminiKeys.length; keyIdx++) {
    if (params.signal?.aborted || Date.now() >= deadlineMs) break;
    const activeKey = geminiKeys[keyIdx]!;
    for (const targetModel of groundingModels) {
      if (params.signal?.aborted || Date.now() >= deadlineMs) break;
      const remainingMs = deadlineMs - Date.now();
      if (remainingMs <= 300) break;
      const controller = new AbortController();
      const attemptTimeout = Math.min(perAttemptTimeoutMs, remainingMs);
      const timer = setTimeout(() => controller.abort(), attemptTimeout);
      const attemptStartedAt = Date.now();
      try {
        const res = await fetchFn(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
            targetModel,
          )}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": activeKey,
            },
            cache: "no-store",
            signal: params.signal
              ? AbortSignal.any([params.signal, controller.signal])
              : controller.signal,
            body: JSON.stringify({
              contents: [{ role: "user", parts: [{ text: promptText }] }],
              tools: [{ google_search: {} }],
              generationConfig: {
                temperature: 0.2,
                maxOutputTokens: 2400,
              },
            }),
          },
        );
        if (!res.ok) {
          failures.push(`gemini:${targetModel}:http_${res.status}`);
          if (res.status === 401 || res.status === 403) break;
          continue;
        }
        const payload = (await readBoundedJson(res, 600_000)) as {
          usageMetadata?: {
            promptTokenCount?: number;
            candidatesTokenCount?: number;
          };
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string; thought?: boolean }> };
            groundingMetadata?: {
              webSearchQueries?: string[];
              groundingChunks?: Array<{ web?: { uri?: string; title?: string } }>;
              groundingSupports?: Array<{
                segment?: { text?: string };
                groundingChunkIndices?: number[];
              }>;
            };
          }>;
        };
        recordLlmTelemetry({
          provider: "gemini",
          model: targetModel,
          promptTokens:
            payload.usageMetadata?.promptTokenCount ?? Math.ceil(promptText.length / 4),
          completionTokens: payload.usageMetadata?.candidatesTokenCount ?? 0,
          durationMs: Date.now() - attemptStartedAt,
          ok: true,
          action: "grounded-search",
        });
        const candidate = payload.candidates?.[0];
        const summary =
          candidate?.content?.parts
            ?.filter((p) => !p.thought)
            .map((p) => p.text || "")
            .join("")
            .trim() || "";
        const meta = candidate?.groundingMetadata;
        const queriesUsed = (meta?.webSearchQueries || []).filter(Boolean).slice(0, 8);
        const chunks = (meta?.groundingChunks || []).slice(0, 8);
        const supports = meta?.groundingSupports || [];
        const resolvedChunks = await Promise.all(
          chunks.map(async (chunk, chunkIdx) => {
            const rawUri = chunk.web?.uri?.trim();
            if (!rawUri || !/^https?:\/\//i.test(rawUri)) return null;
            const canonicalUri = params.signal?.aborted
              ? rawUri
              : await resolveGroundingRedirectUri(
                  rawUri,
                  params.signal,
                  3_500,
                  fetchFn,
                );
            const title = (chunk.web?.title || canonicalUri || "Web Source").trim();
            const supportText = supports
              .filter((s) => s.groundingChunkIndices?.includes(chunkIdx))
              .map((s) => s.segment?.text || "")
              .join(" ")
              .trim();
            const cleanCanonical = stripTrackingParams(canonicalUri);
            return {
              url: cleanCanonical,
              title: title.slice(0, 220),
              snippet: (supportText || `Live grounded search reference from ${title}`).slice(
                0,
                500,
              ),
            };
          }),
        );
        const allSources: Array<{ url: string; title: string; snippet: string }> = [];
        const seen = new Set<string>();
        for (const item of resolvedChunks) {
          if (!item || seen.has(item.url)) continue;
          seen.add(item.url);
          allSources.push(item);
        }
        const resolvedOnly = allSources.filter(
          (item) => !isUnresolvedGroundingRedirect(item.url),
        );
        const unresolvedCount = allSources.length - resolvedOnly.length;
        totalUnresolvedRedirects += unresolvedCount;

        // Never count unresolved vertexaisearch redirect URLs as usable sources
        const sources = resolvedOnly;
        const hasUsableSnippets = sources.some(
          (source) =>
            source.snippet.trim() &&
            !source.snippet.startsWith("Live grounded search reference"),
        );

        if (
          params.requireUsableSources
            ? sources.length > 0 && hasUsableSnippets
            : summary || sources.length > 0
        ) {
          return {
            groundedSummary: summary.slice(0, 4800),
            searchQueries: queriesUsed.length ? queriesUsed : [query],
            groundedSources: sources.slice(0, 8),
            provider: "gemini-google-search",
            resolvedCount: sources.length,
            unresolvedRedirectCount: unresolvedCount,
            ...(sources.length === 0 && unresolvedCount > 0
              ? {
                  failureReason: `gemini:${targetModel}:all_${unresolvedCount}_redirects_unresolved`,
                }
              : {}),
          };
        }
        failures.push(
          unresolvedCount > 0
            ? `gemini:${targetModel}:redirects_unresolved(${unresolvedCount})`
            : `gemini:${targetModel}:empty_grounding`,
        );
      } catch (err) {
        failures.push(
          `gemini:${targetModel}:${err instanceof Error ? err.name : "error"}`,
        );
        continue;
      } finally {
        clearTimeout(timer);
      }
    }
  }

  return {
    groundedSummary: "",
    searchQueries: [],
    groundedSources: [],
    provider: "none",
    failureReason: failures.join("; ") || "grounded_search_exhausted",
    resolvedCount: 0,
    unresolvedRedirectCount: totalUnresolvedRedirects,
  };
}

/**
 * High-level structured JSON helper for Studio V2 endpoints (Keyword Discovery,
 * On-Page SEO Optimizer, Technical Diagnostics, and Studio Brand AI Copilot).
 */
export async function generateStudioStructured<T extends z.ZodType>(options: {
  schema: T;
  schemaName: string;
  systemPrompt: string;
  userPrompt: string;
  profile?: "editorial" | "fast";
  maxOutputTokens?: number;
  temperature?: number;
  timeoutMs?: number;
  deadline?: AbortSignal;
  compact?: boolean;
}): Promise<{ data: z.infer<T>; provider: string; model: string }> {
  const res = await executeStudioGeneration(
    {
      model: getPreferredStudioGeminiModel(),
      max_output_tokens: options.maxOutputTokens ?? 3200,
      store: false,
      input: [
        { role: "system", content: options.systemPrompt },
        { role: "user", content: options.userPrompt },
      ],
      text: {
        format: geminiTextFormat(options.schema, options.schemaName),
      },
    },
    {
      profile: options.profile ?? "fast",
      timeout: options.timeoutMs ?? 38_000,
      temperature: options.temperature ?? 0.35,
      deadline: options.deadline,
      compact: options.compact,
      allowThinking: options.compact ? false : undefined,
    },
  );
  return {
    data: res.output_parsed,
    provider: res.provider,
    model: res.model,
  };
}

/**
 * Isolated Studio Failover Runner for `app/api/blog-writer/generate/route.ts`
 * Uses ONLY Studio/Automation keys (`AUTONOMOUS_AUTOMATION_GEMINI_KEY` / Groq)
 * and falls back cleanly to `deterministicFallback()` so public tool keys stay untouched.
 */
export async function runStudioModelFailover<T>(
  options: MultiModelFailoverOptions<T>,
): Promise<MultiModelFailoverResult<T>> {
  const startedAt = Date.now();
  const maxTokens = Math.min(8192, Math.max(options.maxOutputTokens ?? 3800, 4096));
  const timeoutMs = Math.min(Math.max(options.timeoutMs ?? 34_000, 12_000), 52_000);
  const parseFn =
    options.parseJson ??
    ((rawText: string) => JSON.parse(extractJsonText(rawText)) as T);

  const bedrockKeys = getStudioBedrockKeys();
  const bedrockPriority = getStudioBedrockPriority();
  const geminiKeys = getStudioGeminiKeys();
  const candidateModels = Array.from(
    new Set([getPreferredStudioGeminiModel(), ...STUDIO_GEMINI_MODEL_CASCADE]),
  ).filter(Boolean);

  const sysInstruction = `${options.systemPrompt}\n\nIMPORTANT: Return ONLY valid raw JSON. Do not wrap in markdown fences or add commentary.`;

  const runBedrockFailover = async (isPrimaryTier: boolean): Promise<MultiModelFailoverResult<T> | null> => {
    const res = await runStudioBedrockJsonCascade<T>({
      systemText: options.systemPrompt,
      userText: options.userPrompt,
      parseOutput: (_parsedJson, rawText) => parseFn(rawText),
      isEditorial: false,
      maxTokens,
      temperature: 0.4,
      timeoutMs,
    });
    if (!res.ok) return null;
    return {
      data: res.data,
      providerUsed: `Studio AWS Bedrock (${res.model}, Key #${res.keyIndex + 1})`,
      tierUsed: isPrimaryTier ? 1 : 2,
      latencyMs: Date.now() - startedAt,
    };
  };

  if (bedrockKeys.length > 0 && bedrockPriority === "primary") {
    const bedrockPrimary = await runBedrockFailover(true);
    if (bedrockPrimary) return bedrockPrimary;
  }

  for (let i = 0; i < geminiKeys.length; i++) {
    const apiKey = geminiKeys[i]!;
    for (const targetModel of candidateModels) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const send = (includeZeroThinking: boolean) =>
          fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
              targetModel,
            )}:generateContent`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": apiKey,
              },
              cache: "no-store",
              signal: controller.signal,
              body: JSON.stringify({
                systemInstruction: { parts: [{ text: sysInstruction }] },
                contents: [{ role: "user", parts: [{ text: options.userPrompt }] }],
                generationConfig: {
                  responseMimeType: "application/json",
                  ...(includeZeroThinking &&
                  modelSupportsZeroThinkingConfig(targetModel)
                    ? { thinkingConfig: { thinkingBudget: 0 } }
                    : {}),
                  candidateCount: 1,
                  maxOutputTokens: maxTokens,
                  temperature: 0.4,
                },
              }),
            },
          );

        let response = await send(true);
        if (response.status === 400 && !controller.signal.aborted) {
          response = await send(false);
        }

        if (response.ok) {
          const payload = (await response.json()) as {
            candidates?: Array<{
              content?: { parts?: Array<{ text?: string; thought?: boolean }> };
            }>;
            usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
          };
          const rawText =
            payload.candidates?.[0]?.content?.parts
              ?.filter((p) => !p.thought)
              .map((p) => p.text || "")
              .join("")
              .trim() || "";

          if (rawText) {
            const latencyMs = Date.now() - startedAt;
            recordLlmTelemetry({
              provider: "gemini",
              model: targetModel,
              promptTokens: payload.usageMetadata?.promptTokenCount,
              completionTokens: payload.usageMetadata?.candidatesTokenCount,
              durationMs: latencyMs,
              ok: true,
            });
            return {
              data: parseFn(rawText),
              providerUsed: `Studio Gemini (${targetModel}, Dedicated Key #${i + 1})`,
              tierUsed: 1,
              latencyMs,
            };
          }
        }
        if (response.status === 401 || response.status === 403) {
          break;
        }
      } catch {
        continue;
      } finally {
        clearTimeout(timer);
      }
    }
  }

  if (bedrockKeys.length > 0 && bedrockPriority !== "primary") {
    const bedrockFallback = await runBedrockFailover(false);
    if (bedrockFallback) return bedrockFallback;
  }

  const groqKeys = getStudioGroqKeys();
  for (let i = 0; i < groqKeys.length; i++) {
    const apiKey = groqKeys[i]!;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          cache: "no-store",
          signal: controller.signal,
          body: JSON.stringify({
            model: STUDIO_GROQ_DEFAULT_MODEL,
            messages: [
              { role: "system", content: sysInstruction },
              { role: "user", content: options.userPrompt },
            ],
            response_format: { type: "json_object" },
            max_completion_tokens: Math.min(maxTokens, 6000),
            temperature: 0.4,
          }),
        },
      );
      if (response.ok) {
        const payload = (await response.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
          usage?: { prompt_tokens?: number; completion_tokens?: number };
        };
        const rawText = payload.choices?.[0]?.message?.content?.trim() || "";
        if (rawText) {
          const latencyMs = Date.now() - startedAt;
          recordLlmTelemetry({
            provider: "groq",
            model: STUDIO_GROQ_DEFAULT_MODEL,
            promptTokens: payload.usage?.prompt_tokens,
            completionTokens: payload.usage?.completion_tokens,
            durationMs: latencyMs,
            ok: true,
          });
          return {
            data: parseFn(rawText),
            providerUsed: `Studio Groq (${STUDIO_GROQ_DEFAULT_MODEL}, Key #${i + 1})`,
            tierUsed: 2,
            latencyMs,
          };
        }
      }
    } catch {
      continue;
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    data: options.deterministicFallback(),
    providerUsed: "Studio Tier 4 · Deterministic Synthesis Fallback",
    tierUsed: 4,
    latencyMs: Date.now() - startedAt,
  };
}
