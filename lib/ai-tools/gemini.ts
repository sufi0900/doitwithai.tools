import { recordLlmTelemetry } from "@/lib/studio/telemetry.server";
import { z } from "zod";
import { randomUUID } from "node:crypto";
import { compactOutputSchema } from "./compact-schema";
import { readBoundedJson, extractJsonText, safeStderrLog } from "./request-body";
import {
  generateOpenRouter,
  getOpenRouterModel,
  isOpenRouterConfigured,
  OpenRouterError,
} from "./openrouter";
import {
  generateGroq,
  getGroqModel,
  isGroqConfigured,
  GroqError,
} from "./groq";
import { getActiveRequestByokKey } from "./request-byok";

export const DEFAULT_GEMINI_MODEL = "gemini-flash-lite-latest";
export const GEMINI_MODEL_CASCADE = [
  "gemini-flash-lite-latest",
  "gemini-flash-latest",
] as const;

export function getGeminiModel(tool?: string) {
  const override = tool ? process.env[`GEMINI_${tool}_MODEL`]?.trim() : "";
  return override || process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
}
export function getGeminiApiKeys(): string[] {
  const keys: string[] = [];
  const requestByok = getActiveRequestByokKey();
  if (requestByok && requestByok.startsWith("AIza")) {
    keys.push(requestByok);
  }
  const primary = process.env.GEMINI_API_KEY?.trim();
  if (primary && !keys.includes(primary)) keys.push(primary);
  const rawList = process.env.GEMINI_API_KEYS?.trim();
  if (rawList) {
    for (const k of rawList.split(",")) {
      const clean = k.trim();
      if (clean && !keys.includes(clean)) keys.push(clean);
    }
  }
  for (let i = 2; i <= 10; i++) {
    const k = process.env[`GEMINI_API_KEY_${i}`]?.trim();
    if (k && !keys.includes(k)) keys.push(k);
  }
  const backup = process.env.GEMINI_API_KEY_BACKUP?.trim();
  if (backup && !keys.includes(backup)) keys.push(backup);
  const googleGenAi = process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim();
  if (googleGenAi && !keys.includes(googleGenAi)) keys.push(googleGenAi);
  const googleApiKey = process.env.GOOGLE_API_KEY?.trim();
  if (googleApiKey && !keys.includes(googleApiKey)) keys.push(googleApiKey);
  return keys;
}

export function isGeminiConfigured(model: string) {
  return Boolean(
    typeof model === "string" &&
    getGeminiApiKeys().length > 0 &&
    /^[a-zA-Z0-9][a-zA-Z0-9._-]{1,80}$/.test(model),
  );
}
export function geminiTextFormat<T extends z.ZodType>(
  schema: T,
  name: string,
  options: { compact?: boolean } = {},
) {
  const json = z.toJSONSchema(schema, { target: "draft-07" });
  delete json.$schema;
  return {
    name,
    schema: options.compact ? compactOutputSchema(json) : json,
    parse: (value: unknown): z.infer<T> => schema.parse(value),
  };
}
type Format<T> = {
  name?: string;
  schema: Record<string, unknown>;
  parse: (value: unknown) => T;
};
type Part =
  | { type: "input_text"; text: string }
  | { type: "input_image"; image_url: string; detail?: string };
export type GenerationParams<T> = {
  model: string;
  max_output_tokens: number;
  store?: false;
  input: Array<{ role: "system" | "user"; content: string | Part[] }>;
  text: { format: Format<T> };
};
export class GeminiError extends Error {
  readonly requestId = randomUUID();
  constructor(
    public readonly status: number,
    public readonly code: string,
    public readonly upstreamStatus?: number,
    public readonly providerStatus?: string,
    public readonly finishReason?: string,
    public failures?: { gemini: string; groq: string },
  ) {
    super(code);
  }
}
// Never expose arbitrary provider messages, which can contain submitted material.
async function providerStatus(response: Response) {
  const allowed = new Set([
    "INVALID_ARGUMENT",
    "FAILED_PRECONDITION",
    "PERMISSION_DENIED",
    "UNAUTHENTICATED",
    "NOT_FOUND",
    "RESOURCE_EXHAUSTED",
    "INTERNAL",
    "UNAVAILABLE",
    "DEADLINE_EXCEEDED",
    "CANCELLED",
    "UNKNOWN",
  ]);
  try {
    const body = (await readBoundedJson(response, 16_000)) as {
      error?: { status?: unknown; message?: unknown };
    };
    const status = body?.error?.status;
    const message = body?.error?.message;
    return {
      status:
        typeof status === "string" && allowed.has(status) ? status : undefined,
      // Classify locally; never retain, return or log the provider message.
      schemaRejected:
        typeof message === "string" &&
        /response_?json_?schema|response_?schema|too many states|schema.{0,100}(?:complex|unsupported|invalid)|(?:complex|unsupported|invalid).{0,100}schema/i.test(
          message,
        ),
    };
  } catch {
    return { status: undefined, schemaRejected: false };
  }
}
function parts(content: string | Part[]) {
  if (typeof content === "string") return [{ text: content }];
  return content.map((part) => {
    if (part.type === "input_text") return { text: part.text };
    const match =
      /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+=*)$/.exec(
        part.image_url,
      );
    if (!match) throw new GeminiError(422, "INVALID_IMAGE");
    return { inlineData: { mimeType: match[1], data: match[2] } };
  });
}
async function generateGemini<T>(
  params: GenerationParams<T>,
  options: { timeout?: number; maxRetries?: number } = {},
) {
  if (!isGeminiConfigured(params.model))
    throw new GeminiError(503, "AI_NOT_CONFIGURED");

  const keys = getGeminiApiKeys();
  const candidateModels = /^gemini-/i.test(params.model)
    ? Array.from(new Set([params.model, ...GEMINI_MODEL_CASCADE]))
    : [params.model];
  let lastFailure: GeminiError | null = null;

  for (let keyIdx = 0; keyIdx < keys.length; keyIdx++) {
    const activeKey = keys[keyIdx];
    const controller = new AbortController();
    const timer = setTimeout(
      () => controller.abort(),
      Math.min(options.timeout ?? 45_000, 50_000),
    );
    try {
      for (let modelIdx = 0; modelIdx < candidateModels.length; modelIdx++) {
        const targetModel = candidateModels[modelIdx];
        const send = (jsonMode: boolean) =>
          fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:generateContent`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": activeKey,
              },
              cache: "no-store",
              signal: controller.signal,
              body: JSON.stringify({
                systemInstruction: {
                  parts: params.input
                    .filter((item) => item.role === "system")
                    .flatMap((item) => parts(item.content))
                    .concat(
                      jsonMode
                        ? [
                            {
                              text: `Return only valid JSON matching this output contract. All values must pass these checks: ${JSON.stringify(params.text.format.schema)}`,
                            },
                          ]
                        : [],
                    ),
                },
                contents: params.input
                  .filter((item) => item.role === "user")
                  .map((item) => ({ role: "user", parts: parts(item.content) })),
                generationConfig: {
                  responseMimeType: "application/json",
                  ...(!jsonMode
                    ? { responseJsonSchema: params.text.format.schema }
                    : {}),
                  candidateCount: 1,
                  maxOutputTokens: params.max_output_tokens,
                },
              }),
            },
          );
        let response = await send(false);
        let rejection: Awaited<ReturnType<typeof providerStatus>> | undefined;
        if (response.status === 400) {
          rejection = await providerStatus(response);
          // Retry once in JSON mode without responseJsonSchema for any tool when schema is rejected.
          if (rejection.schemaRejected && !controller.signal.aborted) {
            safeStderrLog({
              event: "ai_schema_json_mode_retry",
              model: targetModel,
              format: params.text.format.name || "unnamed",
            });
            response = await send(true);
            rejection = undefined;
          }
        }
        if (!response.ok) {
          const upstream = response.status;
          const provider = rejection || (await providerStatus(response));
          const failure = (status: number, code: string) =>
            new GeminiError(status, code, upstream, provider.status);

          if (upstream === 404 && modelIdx + 1 < candidateModels.length) {
            safeStderrLog({
              event: "gemini_model_cascade",
              fromModel: targetModel,
              toModel: candidateModels[modelIdx + 1],
              upstreamStatus: upstream,
            });
            lastFailure = failure(503, "PROVIDER_MODEL_UNAVAILABLE");
            continue;
          }

          // Rotate keys if quota exhausted, auth failed, or model unavailable on this key and more keys exist
          if (
            (upstream === 429 ||
              upstream === 503 ||
              upstream === 401 ||
              upstream === 403 ||
              upstream === 404) &&
            keyIdx + 1 < keys.length
          ) {
            safeStderrLog({
              event: "gemini_key_rotation",
              fromKeyIdx: keyIdx,
              toKeyIdx: keyIdx + 1,
              upstreamStatus: upstream,
            });
            lastFailure = failure(
              upstream === 429 ? 429 : 503,
              upstream === 429
                ? "PROVIDER_RATE_LIMITED"
                : upstream === 404
                  ? "PROVIDER_MODEL_UNAVAILABLE"
                  : "PROVIDER_UNAVAILABLE",
            );
            break;
          }

          if (upstream === 400) throw failure(502, "PROVIDER_BAD_REQUEST");
          if (upstream === 429) throw failure(429, "PROVIDER_RATE_LIMITED");
          if (upstream === 401 || upstream === 403)
            throw failure(503, "PROVIDER_AUTH_FAILED");
          if (upstream === 404) throw failure(503, "PROVIDER_MODEL_UNAVAILABLE");
          if (upstream === 500) throw failure(502, "PROVIDER_INTERNAL_ERROR");
          if (upstream === 503) throw failure(503, "PROVIDER_UNAVAILABLE");
          throw failure(502, "PROVIDER_FAILED");
        }
        const payload = (await readBoundedJson(response, 500_000)) as {
          promptFeedback?: { blockReason?: string };
          usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
          candidates?: Array<{
            finishReason?: string;
            content?: { parts?: Array<{ text?: string; thought?: boolean }> };
          }>;
        };
        recordLlmTelemetry({
          provider: "gemini",
          model: targetModel,
          promptTokens: payload.usageMetadata?.promptTokenCount,
          completionTokens: payload.usageMetadata?.candidatesTokenCount,
          ok: true,
        });
        const candidate = payload.candidates?.[0];
        const blockedReasons = new Set([
          "SAFETY",
          "RECITATION",
          "BLOCKLIST",
          "PROHIBITED_CONTENT",
          "SPII",
          "IMAGE_SAFETY",
          "IMAGE_PROHIBITED_CONTENT",
        ]);
        if (candidate?.finishReason === "MAX_TOKENS")
          throw new GeminiError(
            502,
            "OUTPUT_LIMIT_REACHED",
            response.status,
            undefined,
            "MAX_TOKENS",
          );
        const blockReason =
          candidate?.finishReason || payload.promptFeedback?.blockReason;
        if (blockReason && blockedReasons.has(blockReason))
          throw new GeminiError(
            422,
            "OUTPUT_BLOCKED",
            response.status,
            undefined,
            blockReason,
          );
        if (candidate?.finishReason !== "STOP")
          throw new GeminiError(
            502,
            "INCOMPLETE_OUTPUT",
            response.status,
            undefined,
            "OTHER_OR_MISSING",
          );
        const text = candidate.content?.parts
          ?.filter((part) => !part.thought)
          .map((part) => part.text || "")
          .join("");
        if (!text) throw new GeminiError(502, "EMPTY_OUTPUT");
        try {
          return {
            output_parsed: params.text.format.parse(
              JSON.parse(extractJsonText(text)),
            ),
            model: targetModel,
          };
        } catch {
          throw new GeminiError(502, "MODEL_OUTPUT_INVALID");
        }
      }
    } catch (cause) {
      const failure =
        cause instanceof GeminiError
          ? cause
          : new GeminiError(
              controller.signal.aborted ? 504 : 502,
              controller.signal.aborted
                ? "PROVIDER_TIMEOUT"
                : "PROVIDER_CONNECTION_FAILED",
            );
      // Record only safe failure categories, never keys, prompts, or generated content.
      safeStderrLog({
        event: "ai_provider_failure",
        code: failure.code,
        status: failure.status,
        upstreamStatus: failure.upstreamStatus,
        providerStatus: failure.providerStatus,
        finishReason: failure.finishReason,
        requestId: failure.requestId,
        inputMode: params.input.some(
          (item) =>
            Array.isArray(item.content) &&
            item.content.some((part) => part.type === "input_image"),
        )
          ? "image"
          : "text",
        model: params.model,
      });
      if (
        !(cause instanceof GeminiError) &&
        !controller.signal.aborted &&
        keyIdx + 1 < keys.length
      ) {
        lastFailure = failure;
        continue;
      }
      throw failure;
    } finally {
      clearTimeout(timer);
    }
  }
  if (lastFailure) throw lastFailure;
  throw new GeminiError(502, "PROVIDER_FAILED");
}

export function isAiConfigured(model: string, image = false) {
  return (
    isGeminiConfigured(model) ||
    isGroqConfigured(image) ||
    (!image && isOpenRouterConfigured())
  );
}

type GenerationResult<T> = {
  output_parsed: T;
  provider?: "gemini" | "groq" | "openrouter" | "bedrock";
  model?: string;
};
async function generate<T>(
  params: GenerationParams<T>,
  options: { timeout?: number; maxRetries?: number } = {},
): Promise<GenerationResult<T>> {
  // Validate image transport locally before trying either provider.
  for (const input of params.input) parts(input.content);
  const image = params.input.some(
    (item) =>
      Array.isArray(item.content) &&
      item.content.some((part) => part.type === "input_image"),
  );
  const traceId = randomUUID();
  const startedAt = Date.now();
  const trace = (
    provider: "gemini" | "groq" | "openrouter",
    state: "started" | "succeeded" | "failed" | "skipped",
    code?: string,
  ) => {
    safeStderrLog({
      event: "ai_provider_attempt",
      traceId,
      provider,
      state,
      code,
      elapsedMs: Date.now() - startedAt,
      model:
        provider === "gemini"
          ? params.model
          : provider === "groq"
            ? getGroqModel(image)
            : getOpenRouterModel(),
    });
  };
  if (!isGroqConfigured(image)) {
    trace("groq", "skipped", "AI_NOT_CONFIGURED");
    trace(
      "gemini",
      isGeminiConfigured(params.model) ? "started" : "skipped",
      isGeminiConfigured(params.model) ? undefined : "AI_NOT_CONFIGURED",
    );
    try {
      const result = await generateGemini(params, options);
      trace("gemini", "succeeded");
      return {
        output_parsed: result.output_parsed,
        provider: "gemini",
        model: result.model || params.model,
      };
    } catch (cause) {
      if (!(cause instanceof GeminiError)) throw cause;
      trace("gemini", "failed", cause.code);
      if (
        !image &&
        isOpenRouterConfigured() &&
        !["OUTPUT_BLOCKED", "INVALID_IMAGE"].includes(cause.code)
      ) {
        try {
          trace("openrouter", "started");
          const orResult = await generateOpenRouter(
            params,
            options.timeout ?? 25000,
          );
          trace("openrouter", "succeeded");
          return {
            output_parsed: orResult.output_parsed,
            provider: "openrouter",
            model: orResult.model || getOpenRouterModel(),
          };
        } catch (orCause) {
          trace(
            "openrouter",
            "failed",
            orCause instanceof OpenRouterError ? orCause.code : "PROVIDER_FAILED",
          );
        }
      }
      const failure = cause;
      failure.failures = { gemini: cause.code, groq: "NOT_CONFIGURED" };
      safeStderrLog({
        event: "ai_generation_failed",
        traceId,
        requestId: failure.requestId,
        ...failure.failures,
      });
      throw failure;
    }
  }
  const total = Math.max(1, Math.min(options.timeout ?? 45000, 50000));
  const deadline = Date.now() + total;
  let firstFailure: GeminiError;
  trace(
    "gemini",
    isGeminiConfigured(params.model) ? "started" : "skipped",
    isGeminiConfigured(params.model) ? undefined : "AI_NOT_CONFIGURED",
  );
  try {
    const result = await generateGemini(params, {
      ...options,
      timeout: Math.max(1, Math.min(25000, Math.floor(total * 0.55))),
    });
    trace("gemini", "succeeded");
    return {
      output_parsed: result.output_parsed,
      provider: "gemini",
      model: result.model || params.model,
    };
  } catch (cause) {
    if (!(cause instanceof GeminiError)) throw cause;
    // A provider refusal is not a service outage. Preserve the existing refusal behavior.
    if (["OUTPUT_BLOCKED", "INVALID_IMAGE"].includes(cause.code)) throw cause;
    trace("gemini", "failed", cause.code);
    firstFailure = cause;
  }
  const remaining = deadline - Date.now();
  if (remaining <= 0) throw new GeminiError(504, "PROVIDER_TIMEOUT");
  safeStderrLog({
    event: "ai_provider_fallback",
    from: "gemini",
    to: "groq",
    code: firstFailure.code,
  });
  try {
    trace("groq", "started");
    const result = await generateGroq(params, remaining, image);
    trace("groq", "succeeded");
    return { ...result, provider: "groq", model: getGroqModel(image) };
  } catch (cause) {
    const failure =
      cause instanceof GroqError
        ? cause
        : new GroqError(502, "PROVIDER_FAILED");
    trace("groq", "failed", failure.code);
    if (
      !image &&
      isOpenRouterConfigured() &&
      failure.code !== "OUTPUT_BLOCKED"
    ) {
      const remainingForOpenRouter = deadline - Date.now();
      if (remainingForOpenRouter > 1500) {
        try {
          trace("openrouter", "started");
          const orResult = await generateOpenRouter(
            params,
            remainingForOpenRouter,
          );
          trace("openrouter", "succeeded");
          return {
            output_parsed: orResult.output_parsed,
            provider: "openrouter",
            model: orResult.model || getOpenRouterModel(),
          };
        } catch (orCause) {
          trace(
            "openrouter",
            "failed",
            orCause instanceof OpenRouterError ? orCause.code : "PROVIDER_FAILED",
          );
        }
      }
    }
    const finalFailure = new GeminiError(
      failure.code === "OUTPUT_BLOCKED" ? 422 : failure.status,
      failure.code === "OUTPUT_BLOCKED"
        ? "OUTPUT_BLOCKED"
        : "ALL_PROVIDERS_FAILED",
      undefined,
      undefined,
      undefined,
      { gemini: firstFailure.code, groq: failure.code },
    );
    safeStderrLog({
      event: "ai_provider_failure",
      requestId: finalFailure.requestId,
      traceId,
      gemini: firstFailure.code,
      provider: "groq",
      code: failure.code,
      model: getGroqModel(image),
    });
    throw finalFailure;
  }
}
// One stateless client allows handler tests to replace generation without exposing credentials.
const client = { generate };
export function getGeminiClient() {
  return client;
}
export function geminiFailure(error: unknown) {
  if (!(error instanceof GeminiError)) return null;
  const messages: Record<string, string> = {
    PROVIDER_BAD_REQUEST:
      "Gemini rejected the request. The site owner needs to check the model, input format, and output schema.",
    PROVIDER_INTERNAL_ERROR:
      "Gemini returned an internal processing error. Your input is preserved. Try again later.",
    PROVIDER_UNAVAILABLE:
      "Gemini is temporarily unavailable. Your input is preserved. Please try again later.",
    MODEL_OUTPUT_INVALID:
      "The AI returned a draft that failed this tool's checks. Try a smaller or more focused request.",
    PROVIDER_TIMEOUT:
      "The AI request timed out. Your previous draft is preserved. Try a smaller request.",
    PROVIDER_CONNECTION_FAILED:
      "The AI provider could not be reached. Your previous draft is preserved. Please try again later.",
    INCOMPLETE_OUTPUT:
      "Gemini stopped before returning a complete draft. Your input is preserved. Please try again later.",
    OUTPUT_LIMIT_REACHED:
      "Gemini reached this request's output limit before finishing. Your input is preserved. Try a smaller request.",
    OUTPUT_BLOCKED:
      "The AI provider blocked this request or response. Review the supplied material. Your input is preserved.",
    EMPTY_OUTPUT:
      "The AI returned no draft. Please try a more focused request.",
    PROVIDER_FAILED:
      "The AI provider could not complete the request. Please try again later.",
    PROVIDER_RATE_LIMITED:
      "Gemini's current quota is exhausted. Try again later or review your Google AI Studio limits.",
    PROVIDER_AUTH_FAILED:
      "Gemini rejected the API credentials. The site owner needs to check the key and project access.",
    PROVIDER_MODEL_UNAVAILABLE:
      "The selected Gemini model is unavailable. The site owner needs to check GEMINI_MODEL.",
    AI_NOT_CONFIGURED:
      "The generator has not been connected to an AI provider yet.",
    ALL_PROVIDERS_FAILED:
      "The AI providers could not return a valid result. Your input is preserved. Please try again later.",
  };
  return messages[error.code]
    ? {
        message: `${messages[error.code]}${error.failures ? ` Gemini: ${error.failures.gemini}. Groq: ${error.failures.groq}.` : ""} Reference: ${error.requestId}`,
        status: error.status,
        code: error.code,
      }
    : null;
}
