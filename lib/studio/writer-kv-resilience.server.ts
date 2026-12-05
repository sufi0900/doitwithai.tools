import { createHash } from "node:crypto";
import {
  readStudioKvJson,
  writeStudioKvJson,
  type StudioKvBinding,
} from "./cloudflare-bindings.server";

/**
 * Writer Engine V4 — Distributed Edge Resilience & Caching Layer
 *
 * Provides two-tier (L1 Worker Isolate Memory + L2 Cloudflare STUDIO_CACHE_KV)
 * primitives designed for hundreds of concurrent users on free-tier LLM/search APIs:
 *
 *  1. Shared Model Health Circuit Breaker (`isModelInCooldown` / `markModelCooldown`)
 *     Prevents multi-user retry storms when a Gemini or Groq model hits HTTP 429/5xx or hangs.
 *  2. Public Domain Link & Brand Voice Cache (6h TTL)
 *     Avoids redundant sitemap/homepage crawling across articles targeting the same site.
 *  3. Public Grounded Topic Search Cache (12h TTL)
 *     Avoids redundant search/grounding subrequests for overlapping keywords.
 *  4. Fast-Fail Per-Model Timeout + Total Step Deadline Decorator (`wrapResilientGatewayClient`)
 *     Ensures Model #1 can NEVER starve fallback models (gemini-2.5-flash-lite / Groq)
 *     of time within the Durable Object alarm budget.
 *
 * Privacy Contract:
 *  - NEVER store private user briefs, drafts, user IDs, or PII in KV caches.
 *  - Only store public model health flags and public domain/SERP metadata.
 */

interface MemoryEntry<T> {
  value: T;
  expiresAt: number;
}

const l1Cooldowns = new Map<string, number>();
const l1Cache = new Map<string, MemoryEntry<unknown>>();
const MAX_L1_ENTRIES = 500;

function pruneL1<T>(map: Map<string, MemoryEntry<T>>) {
  if (map.size <= MAX_L1_ENTRIES) return;
  const now = Date.now();
  for (const [k, v] of map) {
    if (v.expiresAt <= now) map.delete(k);
  }
  if (map.size > MAX_L1_ENTRIES) {
    const firstKey = map.keys().next().value;
    if (firstKey !== undefined) map.delete(firstKey);
  }
}

function sha256Short(input: string): string {
  return createHash("sha256").update(input).digest("hex").slice(0, 24);
}

async function kvGetJson<T>(
  key: string,
  explicitKv?: StudioKvBinding | null,
): Promise<T | null> {
  const now = Date.now();
  const mem = l1Cache.get(key);
  if (mem && mem.expiresAt > now) {
    return mem.value as T;
  }

  try {
    let parsed: T | null = null;
    if (explicitKv && typeof explicitKv.get === "function") {
      const raw = await explicitKv.get(key, "text");
      if (typeof raw === "string" && raw) parsed = JSON.parse(raw) as T;
    } else {
      parsed = await readStudioKvJson<T>(key);
    }
    if (parsed !== null) {
      pruneL1(l1Cache);
      l1Cache.set(key, { value: parsed, expiresAt: now + 120_000 });
    }
    return parsed;
  } catch {
    return null;
  }
}

async function kvPutJson(
  key: string,
  value: unknown,
  ttlSeconds: number,
  explicitKv?: StudioKvBinding | null,
): Promise<void> {
  const safeTtl = Math.max(60, Math.min(86_400, Math.round(ttlSeconds)));
  pruneL1(l1Cache);
  l1Cache.set(key, {
    value,
    expiresAt: Date.now() + Math.min(safeTtl * 1000, 300_000),
  });

  try {
    if (explicitKv && typeof explicitKv.put === "function") {
      await explicitKv.put(key, JSON.stringify(value), {
        expirationTtl: safeTtl,
      });
      return;
    }
    await writeStudioKvJson(key, value, safeTtl);
  } catch {
    // Non-fatal: L1 cache still protects the active isolate.
  }
}

/* ============================================================================
 * 1. Distributed LLM Model Health Circuit Breaker
 * ========================================================================== */

function cooldownKey(provider: string, model: string): string {
  return `writer:llm:cooldown:${provider.toLowerCase()}:${model.toLowerCase()}`;
}

export async function isModelInCooldown(
  provider: "gemini" | "groq",
  model: string,
  explicitKv?: StudioKvBinding | null,
): Promise<boolean> {
  const key = cooldownKey(provider, model);
  const now = Date.now();
  const memUntil = l1Cooldowns.get(key);
  if (memUntil !== undefined) {
    if (memUntil > now) return true;
    l1Cooldowns.delete(key);
  }

  try {
    const stored = await kvGetJson<{ until?: number }>(key, explicitKv);
    if (stored?.until && stored.until > now) {
      l1Cooldowns.set(key, stored.until);
      return true;
    }
  } catch {
    // Fail open: never block inference if KV is unreachable.
  }
  return false;
}

export async function markModelCooldown(
  provider: "gemini" | "groq",
  model: string,
  reason: string,
  cooldownSeconds = 75,
  explicitKv?: StudioKvBinding | null,
): Promise<void> {
  const safeSec = Math.max(60, Math.min(300, Math.round(cooldownSeconds)));
  const key = cooldownKey(provider, model);
  const until = Date.now() + safeSec * 1000;
  l1Cooldowns.set(key, until);

  await kvPutJson(
    key,
    { until, reason: reason.slice(0, 120), markedAt: new Date().toISOString() },
    safeSec,
    explicitKv,
  );
}

/* ============================================================================
 * 2. Public Domain Link & Brand Voice Cache (6h TTL)
 * ========================================================================== */

export interface CachedDomainResearch<TLink = unknown, TVoice = unknown> {
  origin: string;
  links: TLink[];
  warnings: string[];
  brandVoice?: TVoice;
  cachedAt: string;
}

function normalizeOriginKey(rawUrl: string): string | null {
  try {
    const trimmed = rawUrl.trim();
    if (!trimmed) return null;
    const u = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
    return u.origin.toLowerCase();
  } catch {
    return null;
  }
}

export async function getCachedDomainResearch<TLink = unknown, TVoice = unknown>(
  rawSiteUrl: string,
  explicitKv?: StudioKvBinding | null,
): Promise<CachedDomainResearch<TLink, TVoice> | null> {
  const origin = normalizeOriginKey(rawSiteUrl);
  if (!origin) return null;
  const key = `writer:cache:domain:v1:${sha256Short(origin)}`;
  return kvGetJson<CachedDomainResearch<TLink, TVoice>>(key, explicitKv);
}

export async function setCachedDomainResearch<TLink = unknown, TVoice = unknown>(
  rawSiteUrl: string,
  payload: CachedDomainResearch<TLink, TVoice>,
  explicitKv?: StudioKvBinding | null,
): Promise<void> {
  const origin = normalizeOriginKey(rawSiteUrl);
  if (!origin) return;
  const key = `writer:cache:domain:v1:${sha256Short(origin)}`;
  await kvPutJson(key, payload, 21_600, explicitKv);
}

/* ============================================================================
 * 3. Public Grounded Topic Search Cache (12h TTL)
 * ========================================================================== */

export interface CachedTopicSearch<TGrounded = unknown, TWeb = unknown> {
  groundedResult: TGrounded;
  webResult: TWeb;
  cachedAt: string;
}

function normalizeTopicKey(keyword: string, language: string): string | null {
  const kw = keyword.trim().toLowerCase().replace(/\s+/g, " ");
  if (kw.length < 2) return null;
  const lang = (language || "english").trim().toLowerCase();
  return `writer:cache:search:v1:${sha256Short(`${lang}|${kw}`)}`;
}

export async function getCachedTopicSearch<TGrounded = unknown, TWeb = unknown>(
  keyword: string,
  language: string,
  explicitKv?: StudioKvBinding | null,
): Promise<CachedTopicSearch<TGrounded, TWeb> | null> {
  const key = normalizeTopicKey(keyword, language);
  if (!key) return null;
  return kvGetJson<CachedTopicSearch<TGrounded, TWeb>>(key, explicitKv);
}

export async function setCachedTopicSearch<TGrounded = unknown, TWeb = unknown>(
  keyword: string,
  language: string,
  payload: CachedTopicSearch<TGrounded, TWeb>,
  explicitKv?: StudioKvBinding | null,
): Promise<void> {
  const key = normalizeTopicKey(keyword, language);
  if (!key) return;
  await kvPutJson(key, payload, 43_200, explicitKv);
}

/* ============================================================================
 * 4. Hard Deadline Race Helper & Fast-Fail Gateway Decorator
 * ========================================================================== */

export async function withHardTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  label = "operation",
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`${label} timed out after ${timeoutMs}ms`));
    }, timeoutMs);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

/**
 * Wraps any Studio LLM client factory with:
 * - Fast-fail per-model timeout (`16s`) inside a `46s` total step deadline so a slow
 *   `gemini-2.5-flash` thinking call can NEVER starve `gemini-2.5-flash-lite` or Groq.
 * - Automatic `profile: "fast"` (`thinkingBudget: 0`) when the editorial model is in
 *   cooldown or when the caller requests fast-fail mode, eliminating 35–45s thinking stalls.
 * - Shared `STUDIO_CACHE_KV` cooldown recording for HTTP 429/5xx AND model timeouts.
 */
export function wrapResilientGatewayClient<
  TFactory extends () => { generate: (...args: any[]) => Promise<any> },
>(
  factory: TFactory,
  kv?: StudioKvBinding | null,
  totalStepDeadlineMs = 46_000,
  perModelTimeoutMs = 16_000,
): TFactory {
  const wrapped = () => {
    const client = factory();
    return {
      ...client,
      generate: async (params: Record<string, unknown>, options: Record<string, unknown> = {}) => {
        const boundedPerModelTimeout = Math.min(
          Math.max(perModelTimeoutMs, 12_000),
          18_000,
        );
        const deadlineSignal =
          options.deadline instanceof AbortSignal
            ? AbortSignal.any([options.deadline, AbortSignal.timeout(totalStepDeadlineMs)])
            : AbortSignal.timeout(totalStepDeadlineMs);

        const candidateModel = typeof params.model === "string" ? params.model : "";
        let nextParams = params;
        const nextOptions: Record<string, unknown> = {
          ...options,
          timeout: boundedPerModelTimeout,
          deadline: deadlineSignal,
        };

        // If gemini-2.5-flash (editorial thinking model) is in cooldown, switch directly
        // to the fast zero-thinking cascade (gemini-flash-lite-latest -> 2.5-flash-lite -> Groq).
        const editorialCooledDown = await isModelInCooldown("gemini", "gemini-2.5-flash", kv);
        if (editorialCooledDown && nextOptions.profile === "editorial") {
          nextOptions.profile = "fast";
          nextOptions.allowThinking = false;
        }
        if (candidateModel && (await isModelInCooldown("gemini", candidateModel, kv))) {
          nextParams = { ...params, model: "" };
        }

        try {
          return await client.generate(nextParams, nextOptions);
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          const httpMatch = msg.match(/STUDIO_GEMINI_HTTP_(429|502|503|504)_([^\s]+)/i);
          if (httpMatch) {
            void markModelCooldown(
              "gemini",
              httpMatch[2],
              `HTTP_${httpMatch[1]}`,
              httpMatch[1] === "429" ? 90 : 60,
              kv,
            );
          } else if (/abort|timeout|STUDIO_JSON_TRUNCATED/i.test(msg)) {
            void markModelCooldown(
              "gemini",
              nextOptions.profile === "editorial" ? "gemini-2.5-flash" : candidateModel || "gemini-flash-lite-latest",
              "TIMEOUT_OR_TRUNCATED",
              75,
              kv,
            );
          }
          throw err;
        }
      },
    };
  };
  return wrapped as TFactory;
}
