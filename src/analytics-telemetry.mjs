import { accountIdPattern } from "./live-accounts.mjs";

const DATASET_PATTERN = /^[a-zA-Z0-9_]{1,64}$/;
const ACCOUNT_ID_HEX_PATTERN = /^[a-f0-9]{32}$/i;
const CACHE_TTL_MS = 60_000;
const MINUTE_CACHE_TTL_MS = 15_000;
const MAX_CACHE_ENTRIES = 160;

const queryCache = new Map();

function readCache(key, ttlMs = CACHE_TTL_MS, now = Date.now()) {
  const entry = queryCache.get(key);
  if (!entry) return null;
  if (now - entry.at > ttlMs) {
    queryCache.delete(key);
    return null;
  }
  return entry.value;
}

function writeCache(key, value, now = Date.now()) {
  if (queryCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = queryCache.keys().next().value;
    if (oldestKey) queryCache.delete(oldestKey);
  }
  queryCache.set(key, { at: now, value });
}

export function clearTelemetryCache() {
  queryCache.clear();
}

export function readTelemetryConfig(env) {
  const token = typeof env?.CF_ANALYTICS_API_TOKEN === "string" ? env.CF_ANALYTICS_API_TOKEN.trim() : "";
  const accountId = typeof env?.CF_ACCOUNT_ID === "string" ? env.CF_ACCOUNT_ID.trim() : "";
  const dataset = typeof env?.CF_TELEMETRY_DATASET === "string" && env.CF_TELEMETRY_DATASET.trim()
    ? env.CF_TELEMETRY_DATASET.trim()
    : "doitwithai_studio_telemetry";
  if (!token || !ACCOUNT_ID_HEX_PATTERN.test(accountId) || !DATASET_PATTERN.test(dataset)) {
    return null;
  }
  return { token, accountId, dataset };
}

function toNum(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function maxTimestamp(a, b) {
  const sa = String(a || "").trim();
  const sb = String(b || "").trim();
  if (!sa) return sb;
  if (!sb) return sa;
  return sb > sa ? sb : sa;
}

function aggregateByKey(rows, keyField, fallbackKey = "other") {
  const map = new Map();
  for (const row of rows || []) {
    const rawKey = String(row[keyField] || "").trim().toLowerCase() || fallbackKey;
    const entry = map.get(rawKey) || {
      key: rawKey,
      httpRequests: 0,
      llmCalls: 0,
      imageCalls: 0,
      tokens: 0,
      usdMicros: 0,
      lastSeen: "",
    };
    const count = Math.round(toNum(row.total_30d));
    const tokens = Math.round(toNum(row.tokens_30d));
    const usdMicros = Math.round(toNum(row.usd_micros_30d));
    entry.lastSeen = maxTimestamp(entry.lastSeen, row.last_seen);
    if (row.event_type === "http") {
      entry.httpRequests += count;
    } else if (row.event_type === "llm") {
      entry.llmCalls += count;
      entry.tokens += tokens;
      entry.usdMicros += usdMicros;
    } else if (row.event_type === "image") {
      entry.imageCalls += count;
      entry.usdMicros += usdMicros;
    }
    map.set(rawKey, entry);
  }
  return [...map.values()].sort(
    (a, b) => (b.llmCalls + b.imageCalls) - (a.llmCalls + a.imageCalls) || b.tokens - a.tokens || b.httpRequests - a.httpRequests,
  );
}

function aggregateSocialPlatforms(rows) {
  const map = new Map();
  for (const row of rows || []) {
    const raw = String(row.platform_key || "").trim().toLowerCase();
    const platform = raw.startsWith("social:") ? raw.slice("social:".length) : raw;
    if (!platform) continue;
    const entry = map.get(platform) || {
      platform,
      httpRequests: 0,
      llmCalls: 0,
      imageCalls: 0,
      tokens: 0,
      usdMicros: 0,
      lastSeen: "",
    };
    const count = Math.round(toNum(row.total_30d));
    const tokens = Math.round(toNum(row.tokens_30d));
    const usdMicros = Math.round(toNum(row.usd_micros_30d));
    entry.lastSeen = maxTimestamp(entry.lastSeen, row.last_seen);
    if (row.event_type === "http") {
      entry.httpRequests += count;
    } else if (row.event_type === "llm") {
      entry.llmCalls += count;
      entry.tokens += tokens;
      entry.usdMicros += usdMicros;
    } else if (row.event_type === "image") {
      entry.imageCalls += count;
      entry.usdMicros += usdMicros;
    }
    map.set(platform, entry);
  }
  return [...map.values()].sort(
    (a, b) => b.tokens - a.tokens || (b.llmCalls + b.imageCalls) - (a.llmCalls + a.imageCalls) || b.httpRequests - a.httpRequests,
  );
}

function aggregatePublicTools(rows) {
  const map = new Map();
  for (const row of rows || []) {
    const toolSlug = String(row.tool_slug || "").trim().toLowerCase();
    if (!toolSlug) continue;
    const category = String(row.category || "public-tools").trim().toLowerCase() || "public-tools";
    const entry = map.get(toolSlug) || {
      toolSlug,
      category,
      httpRequests: 0,
      llmCalls: 0,
      imageCalls: 0,
      tokens: 0,
      usdMicros: 0,
      lastSeen: "",
    };
    const count = Math.round(toNum(row.total_30d));
    const tokens = Math.round(toNum(row.tokens_30d));
    const usdMicros = Math.round(toNum(row.usd_micros_30d));
    entry.lastSeen = maxTimestamp(entry.lastSeen, row.last_seen);
    if (row.event_type === "http") {
      entry.httpRequests += count;
    } else if (row.event_type === "llm") {
      entry.llmCalls += count;
      entry.tokens += tokens;
      entry.usdMicros += usdMicros;
    } else if (row.event_type === "image") {
      entry.imageCalls += count;
      entry.usdMicros += usdMicros;
    }
    map.set(toolSlug, entry);
  }
  return [...map.values()].sort(
    (a, b) => b.tokens - a.tokens || (b.llmCalls + b.imageCalls) - (a.llmCalls + a.imageCalls) || b.httpRequests - a.httpRequests,
  );
}

function aggregateResources(rows) {
  const map = new Map();
  for (const row of rows || []) {
    const resourceId = String(row.resource_id || "").trim();
    if (!resourceId) continue;
    const category = String(row.category || "other").trim().toLowerCase() || "other";
    const siteId = String(row.site_id || "").trim().toLowerCase();
    const composite = `${resourceId}::${category}::${siteId}`;
    const entry = map.get(composite) || {
      resourceId,
      category,
      siteId,
      httpRequests: 0,
      llmCalls: 0,
      imageCalls: 0,
      tokens: 0,
      usdMicros: 0,
    };
    const count = Math.round(toNum(row.total_30d));
    const tokens = Math.round(toNum(row.tokens_30d));
    const usdMicros = Math.round(toNum(row.usd_micros_30d));
    if (row.event_type === "http") {
      entry.httpRequests += count;
    } else if (row.event_type === "llm") {
      entry.llmCalls += count;
      entry.tokens += tokens;
      entry.usdMicros += usdMicros;
    } else if (row.event_type === "image") {
      entry.imageCalls += count;
      entry.usdMicros += usdMicros;
    }
    map.set(composite, entry);
  }
  return [...map.values()].sort(
    (a, b) => (b.llmCalls + b.imageCalls) - (a.llmCalls + a.imageCalls) || b.tokens - a.tokens || b.httpRequests - a.httpRequests,
  );
}

function aggregateRoutes(rows) {
  const map = new Map();
  for (const row of rows || []) {
    const route = String(row.route || "/");
    const routeGroup = String(row.route_group || "web");
    const key = `${route}::${routeGroup}`;
    const entry = map.get(key) || {
      route,
      routeGroup,
      requests: 0,
      errors: 0,
      totalMs: 0,
    };
    const reqs = Math.round(toNum(row.requests));
    const totalMs = toNum(row.total_ms);
    entry.requests += reqs;
    entry.totalMs += totalMs;
    if (row.status_bucket && row.status_bucket !== "ok") {
      entry.errors += reqs;
    }
    map.set(key, entry);
  }
  return [...map.values()]
    .map((entry) => ({
      route: entry.route,
      routeGroup: entry.routeGroup,
      requests: entry.requests,
      errors: entry.errors,
      avgMs: entry.requests > 0 ? Math.round(entry.totalMs / entry.requests) : 0,
    }))
    .sort((a, b) => b.requests - a.requests)
    .slice(0, 20);
}

function aggregateMinuteTimeline(rows) {
  const map = new Map();
  for (const row of rows || []) {
    const rawMinute = String(row.minute_bucket || "").trim();
    if (!rawMinute) continue;
    const entry = map.get(rawMinute) || {
      minute: rawMinute,
      httpRequests: 0,
      llmCalls: 0,
      imageCalls: 0,
      tokens: 0,
      usdMicros: 0,
    };
    const count = Math.round(toNum(row.total));
    const tokens = Math.round(toNum(row.tokens));
    const usdMicros = Math.round(toNum(row.usd_micros));
    if (row.event_type === "http") {
      entry.httpRequests += count;
    } else if (row.event_type === "llm") {
      entry.llmCalls += count;
      entry.tokens += tokens;
      entry.usdMicros += usdMicros;
    } else if (row.event_type === "image") {
      entry.imageCalls += count;
      entry.usdMicros += usdMicros;
    }
    map.set(rawMinute, entry);
  }
  return [...map.values()]
    .sort((a, b) => b.minute.localeCompare(a.minute))
    .slice(0, 60);
}

function aggregateProviders(rows) {
  const map = new Map();
  for (const r of rows || []) {
    const provider = String(r.provider || "unknown").trim() || "unknown";
    const model = String(r.model || "unknown").trim() || "unknown";
    const key = `${provider.toLowerCase()}::${model.toLowerCase()}`;
    const entry = map.get(key) || {
      provider,
      model,
      calls: 0,
      okCalls: 0,
      errorCalls: 0,
      promptTokens: 0,
      completionTokens: 0,
      totalTokens: 0,
      usdMicros: 0,
      lastSeen: "",
    };
    const calls = Math.round(toNum(r.calls));
    const promptTokens = Math.round(toNum(r.prompt_tokens ?? r.promptTokens));
    const completionTokens = Math.round(toNum(r.completion_tokens ?? r.completionTokens));
    const usdMicros = Math.round(toNum(r.usd_micros ?? r.usdMicros));
    const statusBucket = String(r.status_bucket || "").trim().toLowerCase();
    const isErr = Boolean(statusBucket && statusBucket !== "ok");
    entry.calls += calls;
    if (isErr) entry.errorCalls += calls;
    else entry.okCalls += calls;
    entry.promptTokens += promptTokens;
    entry.completionTokens += completionTokens;
    entry.totalTokens = entry.promptTokens + entry.completionTokens;
    entry.usdMicros += usdMicros;
    entry.lastSeen = maxTimestamp(entry.lastSeen, r.last_seen ?? r.lastSeen);
    map.set(key, entry);
  }
  return [...map.values()].sort(
    (a, b) =>
      String(b.lastSeen || "").localeCompare(String(a.lastSeen || "")) ||
      b.totalTokens - a.totalTokens ||
      b.calls - a.calls,
  );
}

export async function runAnalyticsSql(env, sql, fetchImpl = fetch, options = {}) {
  const cfg = readTelemetryConfig(env);
  if (!cfg) return { configured: false, available: false, rows: [] };

  const ttlMs = typeof options?.ttlMs === "number" ? options.ttlMs : CACHE_TTL_MS;
  const fresh = Boolean(options?.fresh);
  const cacheKey = `${cfg.accountId}:${cfg.dataset}:${sql}`;
  if (!fresh) {
    const cached = readCache(cacheKey, ttlMs);
    if (cached) return cached;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6_000);
  try {
    const response = await fetchImpl(
      `https://api.cloudflare.com/client/v4/accounts/${cfg.accountId}/analytics_engine/sql`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cfg.token}`,
          "Content-Type": "text/plain",
        },
        body: sql,
        signal: controller.signal,
      },
    );
    if (!response.ok) {
      return { configured: true, available: false, rows: [], status: response.status };
    }
    const payload = await response.json();
    const rows = Array.isArray(payload?.data) ? payload.data : [];
    const result = { configured: true, available: true, rows };
    writeCache(cacheKey, result);
    return result;
  } catch {
    return { configured: true, available: false, rows: [] };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchEdgeWorkerRequests(cfg, fetchImpl = fetch, fresh = false) {
  const cacheKey = `cf-graphql-edge:${cfg.accountId}`;
  if (!fresh) {
    const cached = readCache(cacheKey, CACHE_TTL_MS);
    if (cached !== null) return cached;
  }

  const now = new Date();
  const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const query = `query ($accountTag: String!, $dayAgo: Time!, $monthAgo: Time!) {
    viewer {
      accounts(filter: { accountTag: $accountTag }) {
        day: workersInvocationsAdaptive(limit: 1, filter: { datetime_geq: $dayAgo }) {
          sum { requests errors }
        }
        month: workersInvocationsAdaptive(limit: 1, filter: { datetime_geq: $monthAgo }) {
          sum { requests errors }
        }
      }
    }
  }`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5_000);
  try {
    const response = await fetchImpl("https://api.cloudflare.com/client/v4/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query,
        variables: { accountTag: cfg.accountId, dayAgo, monthAgo },
      }),
      signal: controller.signal,
    });
    if (!response.ok) return null;
    const payload = await response.json();
    const acct = payload?.data?.viewer?.accounts?.[0];
    if (!acct) return null;
    const daySum = acct.day?.[0]?.sum;
    const monthSum = acct.month?.[0]?.sum;
    const result = {
      requests24h: Math.round(toNum(daySum?.requests)),
      requests30d: Math.round(toNum(monthSum?.requests)),
      errors30d: Math.round(toNum(monthSum?.errors)),
    };
    writeCache(cacheKey, result);
    return result;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}


export const DEFAULT_FREE_QUOTA_MODELS = [
  {
    provider: "bedrock",
    model: "us.amazon.nova-pro-v1:0",
    label: "AWS Bedrock Nova Pro (Primary Editorial)",
    tierNote: "Paid AWS Credits · 200 RPM / 800K TPM · No RPD cap",
    defaultLimits: { rpm: 200, tpm: 800_000, rpd: null, tpd: null },
  },
  {
    provider: "bedrock",
    model: "us.amazon.nova-lite-v1:0",
    label: "AWS Bedrock Nova Lite (Primary Fast)",
    tierNote: "Paid AWS Credits · 400 RPM / 2M TPM · No RPD cap",
    defaultLimits: { rpm: 400, tpm: 2_000_000, rpd: null, tpd: null },
  },
  {
    provider: "gemini",
    model: "gemini-flash-lite-latest",
    label: "Gemini Flash-Lite (Primary)",
    tierNote: "Free Tier · Resets midnight PT",
    defaultLimits: { rpm: 15, tpm: 250_000, rpd: 1_000, tpd: null },
  },
  {
    provider: "gemini",
    model: "gemini-flash-latest",
    label: "Gemini Flash (Standard)",
    tierNote: "Free Tier · Resets midnight PT",
    defaultLimits: { rpm: 5, tpm: 250_000, rpd: 250, tpd: null },
  },
  {
    provider: "groq",
    model: "openai/gpt-oss-120b",
    label: "Groq GPT-OSS 120B (Fallback 1)",
    tierNote: "Free Tier · 10 RPM / 100 RPD / 8K TPM",
    defaultLimits: { rpm: 10, tpm: 8_000, rpd: 100, tpd: 200_000 },
  },
  {
    provider: "groq",
    model: "openai/gpt-oss-20b",
    label: "Groq GPT-OSS 20B (Fallback 1b)",
    tierNote: "Free Tier · 10 RPM / 100 RPD / 8K TPM",
    defaultLimits: { rpm: 10, tpm: 8_000, rpd: 100, tpd: 200_000 },
  },
  {
    provider: "openrouter",
    model: "openrouter/free",
    label: "OpenRouter Free (Fallback 2)",
    tierNote: "Free Pool · 20 RPM / 50 RPD (1,000 w/ $10+)",
    defaultLimits: { rpm: 20, tpm: null, rpd: 50, tpd: null },
  },
];

export function getPacificDayBounds(nowInput = new Date()) {
  const now = nowInput instanceof Date ? nowInput : new Date(nowInput);
  const nowMs = Number.isNaN(now.getTime()) ? Date.now() : now.getTime();
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const parts = {};
  for (const p of fmt.formatToParts(new Date(nowMs))) {
    if (p.type !== "literal") parts[p.type] = Number(p.value);
  }
  const hour = parts.hour === 24 ? 0 : (parts.hour || 0);
  const minute = parts.minute || 0;
  const second = parts.second || 0;
  const elapsedSec = hour * 3600 + minute * 60 + second;
  const dayStartMs = nowMs - elapsedSec * 1000;
  const nextResetMs = dayStartMs + 24 * 3600 * 1000;
  return {
    dayStartUtcIso: new Date(dayStartMs).toISOString(),
    nextResetUtcIso: new Date(nextResetMs).toISOString(),
    secondsSinceMidnightPt: Math.max(60, Math.min(86_400, elapsedSec || 60)),
  };
}

function inferDefaultLimits(provider, model) {
  const p = String(provider || "").toLowerCase();
  const m = String(model || "").toLowerCase();
  if (p.includes("bedrock") || m.includes("amazon.nova")) {
    if (m.includes("nova-lite") || m.includes("nova-micro")) {
      return { rpm: 400, tpm: 2_000_000, rpd: null, tpd: null };
    }
    return { rpm: 200, tpm: 800_000, rpd: null, tpd: null };
  }
  if (p.includes("gemini") || m.includes("gemini")) {
    if (m.includes("lite")) return { rpm: 15, tpm: 250_000, rpd: 1_000, tpd: null };
    if (m.includes("pro")) return { rpm: 5, tpm: 250_000, rpd: 100, tpd: null };
    return { rpm: 5, tpm: 250_000, rpd: 250, tpd: null };
  }
  if (p.includes("groq")) {
    return { rpm: 10, tpm: 8_000, rpd: 100, tpd: 200_000 };
  }
  if (p.includes("openrouter")) {
    return { rpm: 20, tpm: null, rpd: 50, tpd: null };
  }
  return { rpm: null, tpm: null, rpd: null, tpd: null };
}

export function buildProviderRateLimits(rows1m = [], rowsDay = [], providers30d = [], nowInput = new Date()) {
  const bounds = getPacificDayBounds(nowInput);
  const map = new Map();

  const makeKey = (provider, model) =>
    `${String(provider || "unknown").trim().toLowerCase()}::${String(model || "unknown").trim().toLowerCase()}`;

  for (const seed of DEFAULT_FREE_QUOTA_MODELS) {
    const key = makeKey(seed.provider, seed.model);
    map.set(key, {
      key,
      provider: seed.provider,
      model: seed.model,
      label: seed.label,
      tierNote: seed.tierNote,
      defaultLimits: { ...seed.defaultLimits },
      rpmUsed: 0,
      tpmUsed: 0,
      rpdUsed: 0,
      tpdUsed: 0,
      calls30d: 0,
      okCalls30d: 0,
      errorCalls30d: 0,
      tokens30d: 0,
      errors1m: 0,
      errorsDay: 0,
      rateLimited: false,
      lastSeen: "",
    });
  }

  const ensureEntry = (providerRaw, modelRaw) => {
    const provider = String(providerRaw || "unknown").trim() || "unknown";
    const model = String(modelRaw || "unknown").trim() || "unknown";
    const key = makeKey(provider, model);
    if (!map.has(key)) {
      map.set(key, {
        key,
        provider,
        model,
        label: model,
        tierNote: `${provider} · Live observed model`,
        defaultLimits: inferDefaultLimits(provider, model),
        rpmUsed: 0,
        tpmUsed: 0,
        rpdUsed: 0,
        tpdUsed: 0,
        calls30d: 0,
        okCalls30d: 0,
        errorCalls30d: 0,
        tokens30d: 0,
        errors1m: 0,
        errorsDay: 0,
        rateLimited: false,
        lastSeen: "",
      });
    }
    return map.get(key);
  };

  for (const r of providers30d || []) {
    const entry = ensureEntry(r.provider, r.model);
    const calls = Math.round(toNum(r.calls));
    entry.calls30d += calls;
    if (typeof r.okCalls === "number" || typeof r.errorCalls === "number") {
      entry.okCalls30d += Math.round(toNum(r.okCalls));
      entry.errorCalls30d += Math.round(toNum(r.errorCalls));
    } else if (r.status_bucket && r.status_bucket !== "ok") {
      entry.errorCalls30d += calls;
    } else {
      entry.okCalls30d += calls;
    }
    entry.tokens30d += Math.round(toNum(r.prompt_tokens ?? r.promptTokens) + toNum(r.completion_tokens ?? r.completionTokens));
    entry.lastSeen = maxTimestamp(entry.lastSeen, r.last_seen ?? r.lastSeen);
  }

  for (const r of rowsDay || []) {
    const entry = ensureEntry(r.provider, r.model);
    const calls = Math.round(toNum(r.calls_day));
    const tokens = Math.round(toNum(r.tokens_day));
    const isErr = r.status_bucket && r.status_bucket !== "ok";
    entry.rpdUsed += calls;
    entry.tpdUsed += tokens;
    if (isErr) entry.errorsDay += calls;
    entry.lastSeen = maxTimestamp(entry.lastSeen, r.last_seen);
  }

  for (const r of rows1m || []) {
    const entry = ensureEntry(r.provider, r.model);
    const calls = Math.round(toNum(r.calls_1m));
    const tokens = Math.round(toNum(r.tokens_1m));
    const isErr = r.status_bucket && r.status_bucket !== "ok";
    entry.rpmUsed += calls;
    entry.tpmUsed += tokens;
    if (isErr) entry.errors1m += calls;
    entry.lastSeen = maxTimestamp(entry.lastSeen, r.last_seen);
  }

  const models = Array.from(map.values()).map((entry) => ({
    ...entry,
    rateLimited:
      entry.errors1m > 0 ||
      (entry.defaultLimits.rpm != null && entry.rpmUsed >= entry.defaultLimits.rpm) ||
      (entry.defaultLimits.rpd != null && entry.rpdUsed >= entry.defaultLimits.rpd),
  }));

  return {
    windowDayStartUtc: bounds.dayStartUtcIso,
    nextDailyResetUtc: bounds.nextResetUtcIso,
    models,
  };
}

export async function fetchOverviewTelemetry(env, fetchImpl = fetch, options = {}) {
  const cfg = readTelemetryConfig(env);
  if (!cfg) {
    return {
      configured: false,
      available: false,
      edgeRequests24h: 0,
      edgeRequests30d: 0,
      httpRequests24h: 0,
      httpRequests30d: 0,
      httpErrors30d: 0,
      llmCalls24h: 0,
      llmCalls30d: 0,
      imageCalls24h: 0,
      imageCalls30d: 0,
      llmTokens24h: 0,
      llmTokens30d: 0,
      llmUsdMicros30d: 0,
      byScope: [],
      byCategory: [],
      bySocialPlatform: [],
      byPublicTool: [],
      otherBreakdown: [],
      byProvider: [],
      topRoutes: [],
      recentMinutes: [],
      recentLlmEvents: [],
      rateLimits: buildProviderRateLimits([], [], []),
    };
  }
  const ds = cfg.dataset;
  const fresh = Boolean(options?.fresh);
  const ptBounds = getPacificDayBounds();
  const [
    summary30dRes,
    summary24hRes,
    providersRes,
    routesRes,
    scopeRes,
    categoryRes,
    socialPlatformsRes,
    publicToolsRes,
    otherBreakdownRes,
    recentMinutesRes,
    recentLlmEventsRes,
    provider1mRes,
    providerDayRes,
    edgeRes,
  ] = await Promise.all([
    runAnalyticsSql(
      env,
      `SELECT
        blob1 AS event_type,
        blob7 AS status_bucket,
        SUM(double1 * _sample_interval) AS total_30d,
        SUM((double4 + double5) * _sample_interval) AS tokens_30d,
        SUM(double6 * _sample_interval) AS usd_micros_30d
      FROM ${ds}
      WHERE timestamp >= NOW() - INTERVAL '30' DAY
      GROUP BY event_type, status_bucket
      LIMIT 30`,
      fetchImpl,
      { fresh },
    ),
    runAnalyticsSql(
      env,
      `SELECT
        blob1 AS event_type,
        SUM(double1 * _sample_interval) AS total_24h,
        SUM((double4 + double5) * _sample_interval) AS tokens_24h
      FROM ${ds}
      WHERE timestamp >= NOW() - INTERVAL '1' DAY
      GROUP BY event_type
      LIMIT 10`,
      fetchImpl,
      { fresh, ttlMs: MINUTE_CACHE_TTL_MS },
    ),
    runAnalyticsSql(
      env,
      `SELECT
        blob5 AS provider,
        blob6 AS model,
        blob7 AS status_bucket,
        SUM(double1 * _sample_interval) AS calls,
        SUM(double4 * _sample_interval) AS prompt_tokens,
        SUM(double5 * _sample_interval) AS completion_tokens,
        SUM(double6 * _sample_interval) AS usd_micros,
        MAX(timestamp) AS last_seen
      FROM ${ds}
      WHERE timestamp >= NOW() - INTERVAL '30' DAY AND blob1 IN ('llm', 'image')
      GROUP BY provider, model, status_bucket
      ORDER BY last_seen DESC
      LIMIT 60`,
      fetchImpl,
      { fresh },
    ),
    runAnalyticsSql(
      env,
      `SELECT
        blob4 AS route,
        blob3 AS route_group,
        blob7 AS status_bucket,
        SUM(double1 * _sample_interval) AS requests,
        SUM(double3 * _sample_interval) AS total_ms
      FROM ${ds}
      WHERE timestamp >= NOW() - INTERVAL '30' DAY AND blob1 = 'http'
      GROUP BY route, route_group, status_bucket
      ORDER BY requests DESC
      LIMIT 60`,
      fetchImpl,
      { fresh },
    ),
    runAnalyticsSql(
      env,
      `SELECT
        blob9 AS scope,
        blob1 AS event_type,
        SUM(double1 * _sample_interval) AS total_30d,
        SUM((double4 + double5) * _sample_interval) AS tokens_30d,
        SUM(double6 * _sample_interval) AS usd_micros_30d,
        MAX(timestamp) AS last_seen
      FROM ${ds}
      WHERE timestamp >= NOW() - INTERVAL '30' DAY
      GROUP BY scope, event_type
      LIMIT 30`,
      fetchImpl,
      { fresh },
    ),
    runAnalyticsSql(
      env,
      `SELECT
        blob10 AS category,
        blob1 AS event_type,
        SUM(double1 * _sample_interval) AS total_30d,
        SUM((double4 + double5) * _sample_interval) AS tokens_30d,
        SUM(double6 * _sample_interval) AS usd_micros_30d,
        MAX(timestamp) AS last_seen
      FROM ${ds}
      WHERE timestamp >= NOW() - INTERVAL '30' DAY
      GROUP BY category, event_type
      LIMIT 80`,
      fetchImpl,
      { fresh },
    ),
    runAnalyticsSql(
      env,
      `SELECT
        blob12 AS platform_key,
        blob1 AS event_type,
        SUM(double1 * _sample_interval) AS total_30d,
        SUM((double4 + double5) * _sample_interval) AS tokens_30d,
        SUM(double6 * _sample_interval) AS usd_micros_30d,
        MAX(timestamp) AS last_seen
      FROM ${ds}
      WHERE timestamp >= NOW() - INTERVAL '30' DAY
        AND blob10 IN ('social', 'email')
        AND blob12 LIKE 'social:%'
      GROUP BY platform_key, event_type
      LIMIT 60`,
      fetchImpl,
      { fresh },
    ),
    runAnalyticsSql(
      env,
      `SELECT
        blob12 AS tool_slug,
        blob10 AS category,
        blob1 AS event_type,
        SUM(double1 * _sample_interval) AS total_30d,
        SUM((double4 + double5) * _sample_interval) AS tokens_30d,
        SUM(double6 * _sample_interval) AS usd_micros_30d,
        MAX(timestamp) AS last_seen
      FROM ${ds}
      WHERE timestamp >= NOW() - INTERVAL '30' DAY
        AND blob9 = 'public'
        AND blob12 != ''
      GROUP BY tool_slug, category, event_type
      LIMIT 250`,
      fetchImpl,
      { fresh },
    ),
    runAnalyticsSql(
      env,
      `SELECT
        blob4 AS route,
        blob3 AS route_group,
        blob9 AS scope,
        blob1 AS event_type,
        SUM(double1 * _sample_interval) AS total_30d,
        SUM((double4 + double5) * _sample_interval) AS tokens_30d,
        SUM(double6 * _sample_interval) AS usd_micros_30d,
        MAX(timestamp) AS last_seen
      FROM ${ds}
      WHERE timestamp >= NOW() - INTERVAL '30' DAY
        AND (blob10 = 'other' OR blob10 = '')
      GROUP BY route, route_group, scope, event_type
      ORDER BY total_30d DESC
      LIMIT 30`,
      fetchImpl,
      { fresh },
    ),
    runAnalyticsSql(
      env,
      `SELECT
        toStartOfMinute(timestamp) AS minute_bucket,
        blob1 AS event_type,
        SUM(double1 * _sample_interval) AS total,
        SUM((double4 + double5) * _sample_interval) AS tokens,
        SUM(double6 * _sample_interval) AS usd_micros
      FROM ${ds}
      WHERE timestamp >= NOW() - INTERVAL '60' MINUTE
      GROUP BY minute_bucket, event_type
      ORDER BY minute_bucket DESC
      LIMIT 180`,
      fetchImpl,
      { fresh, ttlMs: MINUTE_CACHE_TTL_MS },
    ),
    runAnalyticsSql(
      env,
      `SELECT
        timestamp,
        blob1 AS event_type,
        blob4 AS action,
        blob5 AS provider,
        blob6 AS model,
        blob7 AS status_bucket,
        blob10 AS category,
        blob12 AS resource_id,
        double3 AS duration_ms,
        double4 AS prompt_tokens,
        double5 AS completion_tokens,
        double6 AS usd_micros
      FROM ${ds}
      WHERE timestamp >= NOW() - INTERVAL '60' MINUTE AND blob1 IN ('llm', 'image')
      ORDER BY timestamp DESC
      LIMIT 50`,
      fetchImpl,
      { fresh, ttlMs: MINUTE_CACHE_TTL_MS },
    ),
    runAnalyticsSql(
      env,
      `SELECT
        blob5 AS provider,
        blob6 AS model,
        blob7 AS status_bucket,
        SUM(double1 * _sample_interval) AS calls_1m,
        SUM((double4 + double5) * _sample_interval) AS tokens_1m,
        MAX(timestamp) AS last_seen
      FROM ${ds}
      WHERE timestamp >= NOW() - INTERVAL '1' MINUTE AND blob1 IN ('llm', 'image')
      GROUP BY provider, model, status_bucket
      LIMIT 40`,
      fetchImpl,
      { fresh, ttlMs: MINUTE_CACHE_TTL_MS },
    ),
    runAnalyticsSql(
      env,
      `SELECT
        blob5 AS provider,
        blob6 AS model,
        blob7 AS status_bucket,
        SUM(double1 * _sample_interval) AS calls_day,
        SUM((double4 + double5) * _sample_interval) AS tokens_day,
        MAX(timestamp) AS last_seen
      FROM ${ds}
      WHERE timestamp >= NOW() - INTERVAL '${ptBounds.secondsSinceMidnightPt}' SECOND AND blob1 IN ('llm', 'image')
      GROUP BY provider, model, status_bucket
      LIMIT 60`,
      fetchImpl,
      { fresh, ttlMs: MINUTE_CACHE_TTL_MS },
    ),
    fetchEdgeWorkerRequests(cfg, fetchImpl, fresh),
  ]);

  let httpRequests24h = 0;
  let httpRequests30d = 0;
  let httpErrors30d = 0;
  let llmCalls24h = 0;
  let llmCalls30d = 0;
  let imageCalls24h = 0;
  let imageCalls30d = 0;
  let llmTokens24h = 0;
  let llmTokens30d = 0;
  let llmUsdMicros30d = 0;

  for (const row of summary30dRes.rows) {
    const count = Math.round(toNum(row.total_30d));
    const isErr = row.status_bucket && row.status_bucket !== "ok";
    if (row.event_type === "http") {
      httpRequests30d += count;
      if (isErr) httpErrors30d += count;
    } else if (row.event_type === "llm") {
      llmCalls30d += count;
      llmTokens30d += Math.round(toNum(row.tokens_30d));
      llmUsdMicros30d += Math.round(toNum(row.usd_micros_30d));
    } else if (row.event_type === "image") {
      imageCalls30d += count;
      llmUsdMicros30d += Math.round(toNum(row.usd_micros_30d));
    }
  }

  for (const row of summary24hRes.rows) {
    const count = Math.round(toNum(row.total_24h));
    if (row.event_type === "http") {
      httpRequests24h += count;
    } else if (row.event_type === "llm") {
      llmCalls24h += count;
      llmTokens24h += Math.round(toNum(row.tokens_24h));
    } else if (row.event_type === "image") {
      imageCalls24h += count;
    }
  }

  const aggregatedProviders = aggregateProviders(providersRes.rows);
  const recentLlmEvents = (recentLlmEventsRes.rows || []).map((r) => {
    const promptTokens = Math.round(toNum(r.prompt_tokens));
    const completionTokens = Math.round(toNum(r.completion_tokens));
    return {
      timestamp: String(r.timestamp || ""),
      eventType: String(r.event_type || "llm"),
      action: String(r.action || ""),
      provider: String(r.provider || "unknown"),
      model: String(r.model || "unknown"),
      status: String(r.status_bucket || "ok"),
      category: String(r.category || "other"),
      resourceId: String(r.resource_id || ""),
      durationMs: Math.round(toNum(r.duration_ms)),
      promptTokens,
      completionTokens,
      totalTokens: promptTokens + completionTokens,
      usdMicros: Math.round(toNum(r.usd_micros)),
    };
  });

  return {
    configured: true,
    available: summary30dRes.available,
    edgeRequests24h: edgeRes?.requests24h ?? 0,
    edgeRequests30d: edgeRes?.requests30d ?? 0,
    httpRequests24h,
    httpRequests30d,
    httpErrors30d,
    llmCalls24h,
    llmCalls30d,
    imageCalls24h,
    imageCalls30d,
    llmTokens24h,
    llmTokens30d,
    llmUsdMicros30d,
    byScope: aggregateByKey(scopeRes.rows, "scope", "studio").map((entry) => ({
      scope: entry.key,
      httpRequests: entry.httpRequests,
      llmCalls: entry.llmCalls,
      imageCalls: entry.imageCalls,
      tokens: entry.tokens,
      usdMicros: entry.usdMicros,
      lastSeen: entry.lastSeen || "",
    })),
    byCategory: aggregateByKey(categoryRes.rows, "category", "other").map((entry) => ({
      category: entry.key,
      httpRequests: entry.httpRequests,
      llmCalls: entry.llmCalls,
      imageCalls: entry.imageCalls,
      tokens: entry.tokens,
      usdMicros: entry.usdMicros,
      lastSeen: entry.lastSeen || "",
    })),
    bySocialPlatform: aggregateSocialPlatforms(socialPlatformsRes.rows),
    byPublicTool: aggregatePublicTools(publicToolsRes.rows),
    otherBreakdown: (otherBreakdownRes.rows || []).map((r) => ({
      route: String(r.route || "/"),
      routeGroup: String(r.route_group || "other"),
      scope: String(r.scope || "system") || "system",
      eventType: String(r.event_type || "http"),
      events: Math.round(toNum(r.total_30d)),
      tokens: Math.round(toNum(r.tokens_30d)),
      usdMicros: Math.round(toNum(r.usd_micros_30d)),
      lastSeen: String(r.last_seen || ""),
    })),
    byProvider: aggregatedProviders,
    topRoutes: aggregateRoutes(routesRes.rows).slice(0, 15),
    recentMinutes: aggregateMinuteTimeline(recentMinutesRes.rows),
    recentLlmEvents,
    rateLimits: buildProviderRateLimits(provider1mRes.rows, providerDayRes.rows, aggregatedProviders),
  };
}

export async function fetchAccountsTelemetryMap(env, fetchImpl = fetch) {
  const cfg = readTelemetryConfig(env);
  if (!cfg) return new Map();
  const ds = cfg.dataset;
  const res = await runAnalyticsSql(
    env,
    `SELECT
      blob2 AS user_id,
      blob1 AS event_type,
      SUM(double1 * _sample_interval) AS total_30d,
      SUM((double4 + double5) * _sample_interval) AS tokens_30d,
      SUM(double6 * _sample_interval) AS usd_micros_30d
    FROM ${ds}
    WHERE timestamp >= NOW() - INTERVAL '30' DAY AND blob2 != 'anonymous'
    GROUP BY user_id, event_type
    LIMIT 1000`,
    fetchImpl,
  );
  const map = new Map();
  for (const row of res.rows) {
    const uid = String(row.user_id || "").toLowerCase();
    if (!accountIdPattern.test(uid)) continue;
    const entry = map.get(uid) || {
      httpRequests30d: 0,
      llmCalls30d: 0,
      imageCalls30d: 0,
      llmTokens30d: 0,
      llmUsdMicros30d: 0,
    };
    if (row.event_type === "http") {
      entry.httpRequests30d = Math.round(toNum(row.total_30d));
    } else if (row.event_type === "llm") {
      entry.llmCalls30d = Math.round(toNum(row.total_30d));
      entry.llmTokens30d = Math.round(toNum(row.tokens_30d));
      entry.llmUsdMicros30d += Math.round(toNum(row.usd_micros_30d));
    } else if (row.event_type === "image") {
      entry.imageCalls30d = Math.round(toNum(row.total_30d));
      entry.llmUsdMicros30d += Math.round(toNum(row.usd_micros_30d));
    }
    map.set(uid, entry);
  }
  return map;
}

export async function fetchAccountTelemetry(env, userId, siteIdOrFetch = null, maybeFetch = fetch, options = {}) {
  const fetchImpl = typeof siteIdOrFetch === "function" ? siteIdOrFetch : maybeFetch;
  const rawSiteId = typeof siteIdOrFetch === "string" ? siteIdOrFetch.trim().toLowerCase() : "";
  const safeSiteId = accountIdPattern.test(rawSiteId) || rawSiteId === "brand-free" ? rawSiteId : "";

  const cfg = readTelemetryConfig(env);
  const safeId = String(userId || "").toLowerCase();
  if (!cfg || !accountIdPattern.test(safeId)) {
    return {
      configured: Boolean(cfg),
      available: false,
      httpRequests24h: 0,
      httpRequests30d: 0,
      httpErrors30d: 0,
      avgHttpMs: 0,
      llmCalls24h: 0,
      llmCalls30d: 0,
      imageCalls24h: 0,
      imageCalls30d: 0,
      llmTokens30d: 0,
      llmUsdMicros30d: 0,
      byScope: [],
      byCategory: [],
      bySite: [],
      byResource: [],
      siteTelemetry: null,
      models: [],
      routes: [],
    };
  }
  const ds = cfg.dataset;
  const fresh = Boolean(options?.fresh);
  const queries = [
    runAnalyticsSql(
      env,
      `SELECT
        blob1 AS event_type,
        blob7 AS status_bucket,
        SUM(double1 * _sample_interval) AS total_30d,
        SUM(double3 * _sample_interval) AS total_ms_30d,
        SUM((double4 + double5) * _sample_interval) AS tokens_30d,
        SUM(double6 * _sample_interval) AS usd_micros_30d
      FROM ${ds}
      WHERE timestamp >= NOW() - INTERVAL '30' DAY AND index1 = '${safeId}'
      GROUP BY event_type, status_bucket
      LIMIT 30`,
      fetchImpl,
      { fresh },
    ),
    runAnalyticsSql(
      env,
      `SELECT
        blob1 AS event_type,
        SUM(double1 * _sample_interval) AS total_24h
      FROM ${ds}
      WHERE timestamp >= NOW() - INTERVAL '1' DAY AND index1 = '${safeId}'
      GROUP BY event_type
      LIMIT 10`,
      fetchImpl,
      { fresh, ttlMs: MINUTE_CACHE_TTL_MS },
    ),
    runAnalyticsSql(
      env,
      `SELECT
        blob5 AS provider,
        blob6 AS model,
        SUM(double1 * _sample_interval) AS calls,
        SUM(double4 * _sample_interval) AS prompt_tokens,
        SUM(double5 * _sample_interval) AS completion_tokens,
        SUM(double6 * _sample_interval) AS usd_micros
      FROM ${ds}
      WHERE timestamp >= NOW() - INTERVAL '30' DAY AND index1 = '${safeId}' AND blob1 IN ('llm', 'image')
      GROUP BY provider, model
      ORDER BY calls DESC
      LIMIT 20`,
      fetchImpl,
      { fresh },
    ),
    runAnalyticsSql(
      env,
      `SELECT
        blob4 AS route,
        blob3 AS route_group,
        blob7 AS status_bucket,
        SUM(double1 * _sample_interval) AS requests,
        SUM(double3 * _sample_interval) AS total_ms
      FROM ${ds}
      WHERE timestamp >= NOW() - INTERVAL '30' DAY AND index1 = '${safeId}' AND blob1 = 'http'
      GROUP BY route, route_group, status_bucket
      ORDER BY requests DESC
      LIMIT 60`,
      fetchImpl,
      { fresh },
    ),
    runAnalyticsSql(
      env,
      `SELECT
        blob9 AS scope,
        blob1 AS event_type,
        SUM(double1 * _sample_interval) AS total_30d,
        SUM((double4 + double5) * _sample_interval) AS tokens_30d,
        SUM(double6 * _sample_interval) AS usd_micros_30d
      FROM ${ds}
      WHERE timestamp >= NOW() - INTERVAL '30' DAY AND index1 = '${safeId}'
      GROUP BY scope, event_type
      LIMIT 30`,
      fetchImpl,
      { fresh },
    ),
    runAnalyticsSql(
      env,
      `SELECT
        blob10 AS category,
        blob1 AS event_type,
        SUM(double1 * _sample_interval) AS total_30d,
        SUM((double4 + double5) * _sample_interval) AS tokens_30d,
        SUM(double6 * _sample_interval) AS usd_micros_30d
      FROM ${ds}
      WHERE timestamp >= NOW() - INTERVAL '30' DAY AND index1 = '${safeId}'
      GROUP BY category, event_type
      LIMIT 60`,
      fetchImpl,
      { fresh },
    ),
    runAnalyticsSql(
      env,
      `SELECT
        blob11 AS site_id,
        blob1 AS event_type,
        SUM(double1 * _sample_interval) AS total_30d,
        SUM((double4 + double5) * _sample_interval) AS tokens_30d,
        SUM(double6 * _sample_interval) AS usd_micros_30d
      FROM ${ds}
      WHERE timestamp >= NOW() - INTERVAL '30' DAY AND index1 = '${safeId}' AND blob11 != ''
      GROUP BY site_id, event_type
      LIMIT 150`,
      fetchImpl,
      { fresh },
    ),
    runAnalyticsSql(
      env,
      `SELECT
        blob12 AS resource_id,
        blob10 AS category,
        blob11 AS site_id,
        blob1 AS event_type,
        SUM(double1 * _sample_interval) AS total_30d,
        SUM((double4 + double5) * _sample_interval) AS tokens_30d,
        SUM(double6 * _sample_interval) AS usd_micros_30d
      FROM ${ds}
      WHERE timestamp >= NOW() - INTERVAL '30' DAY AND index1 = '${safeId}' AND blob12 != ''
      GROUP BY resource_id, category, site_id, event_type
      LIMIT 200`,
      fetchImpl,
      { fresh },
    ),
  ];

  if (safeSiteId) {
    queries.push(
      runAnalyticsSql(
        env,
        `SELECT
          blob10 AS category,
          blob1 AS event_type,
          SUM(double1 * _sample_interval) AS total_30d,
          SUM((double4 + double5) * _sample_interval) AS tokens_30d,
          SUM(double6 * _sample_interval) AS usd_micros_30d
        FROM ${ds}
        WHERE timestamp >= NOW() - INTERVAL '30' DAY AND index1 = '${safeId}' AND blob11 = '${safeSiteId}'
        GROUP BY category, event_type
        LIMIT 60`,
        fetchImpl,
        { fresh },
      ),
      runAnalyticsSql(
        env,
        `SELECT
          blob1 AS event_type,
          SUM(double1 * _sample_interval) AS total_24h
        FROM ${ds}
        WHERE timestamp >= NOW() - INTERVAL '1' DAY AND index1 = '${safeId}' AND blob11 = '${safeSiteId}'
        GROUP BY event_type
        LIMIT 10`,
        fetchImpl,
        { fresh, ttlMs: MINUTE_CACHE_TTL_MS },
      ),
    );
  }

  const [
    summary30dRes,
    summary24hRes,
    modelsRes,
    routesRes,
    scopeRes,
    categoryRes,
    siteRes,
    resourceRes,
    siteCategoryRes,
    site24hRes,
  ] = await Promise.all(queries);

  let httpRequests24h = 0;
  let httpRequests30d = 0;
  let httpErrors30d = 0;
  let httpTotalMs = 0;
  let llmCalls24h = 0;
  let llmCalls30d = 0;
  let imageCalls24h = 0;
  let imageCalls30d = 0;
  let llmTokens30d = 0;
  let llmUsdMicros30d = 0;

  for (const row of summary30dRes.rows) {
    const count = Math.round(toNum(row.total_30d));
    const isErr = row.status_bucket && row.status_bucket !== "ok";
    if (row.event_type === "http") {
      httpRequests30d += count;
      httpTotalMs += toNum(row.total_ms_30d);
      if (isErr) httpErrors30d += count;
    } else if (row.event_type === "llm") {
      llmCalls30d += count;
      llmTokens30d += Math.round(toNum(row.tokens_30d));
      llmUsdMicros30d += Math.round(toNum(row.usd_micros_30d));
    } else if (row.event_type === "image") {
      imageCalls30d += count;
      llmUsdMicros30d += Math.round(toNum(row.usd_micros_30d));
    }
  }

  for (const row of summary24hRes.rows) {
    const count = Math.round(toNum(row.total_24h));
    if (row.event_type === "http") httpRequests24h += count;
    else if (row.event_type === "llm") llmCalls24h += count;
    else if (row.event_type === "image") imageCalls24h += count;
  }

  const avgHttpMs = httpRequests30d > 0 ? Math.round(httpTotalMs / httpRequests30d) : 0;

  const byScope = aggregateByKey(scopeRes.rows, "scope", "studio").map((entry) => ({
    scope: entry.key,
    httpRequests: entry.httpRequests,
    llmCalls: entry.llmCalls,
    imageCalls: entry.imageCalls,
    tokens: entry.tokens,
    usdMicros: entry.usdMicros,
  }));

  const byCategory = aggregateByKey(categoryRes.rows, "category", "other").map((entry) => ({
    category: entry.key,
    httpRequests: entry.httpRequests,
    llmCalls: entry.llmCalls,
    imageCalls: entry.imageCalls,
    tokens: entry.tokens,
    usdMicros: entry.usdMicros,
  }));

  const bySite = aggregateByKey(siteRes.rows, "site_id", "brand-free").map((entry) => ({
    siteId: entry.key,
    httpRequests: entry.httpRequests,
    llmCalls: entry.llmCalls,
    imageCalls: entry.imageCalls,
    tokens: entry.tokens,
    usdMicros: entry.usdMicros,
  }));

  const byResource = aggregateResources(resourceRes.rows);

  let siteTelemetry = null;
  if (safeSiteId && siteCategoryRes) {
    let sHttp24h = 0;
    let sHttp30d = 0;
    let sLlm24h = 0;
    let sLlm30d = 0;
    let sImage24h = 0;
    let sImage30d = 0;
    let sTokens30d = 0;
    let sUsdMicros30d = 0;
    for (const row of siteCategoryRes.rows) {
      if (row.event_type === "http") {
        sHttp30d += Math.round(toNum(row.total_30d));
      } else if (row.event_type === "llm") {
        sLlm30d += Math.round(toNum(row.total_30d));
        sTokens30d += Math.round(toNum(row.tokens_30d));
        sUsdMicros30d += Math.round(toNum(row.usd_micros_30d));
      } else if (row.event_type === "image") {
        sImage30d += Math.round(toNum(row.total_30d));
        sUsdMicros30d += Math.round(toNum(row.usd_micros_30d));
      }
    }
    for (const row of site24hRes?.rows || []) {
      const count = Math.round(toNum(row.total_24h));
      if (row.event_type === "http") sHttp24h += count;
      else if (row.event_type === "llm") sLlm24h += count;
      else if (row.event_type === "image") sImage24h += count;
    }
    siteTelemetry = {
      siteId: safeSiteId,
      httpRequests24h: sHttp24h,
      httpRequests30d: sHttp30d,
      llmCalls24h: sLlm24h,
      llmCalls30d: sLlm30d,
      imageCalls24h: sImage24h,
      imageCalls30d: sImage30d,
      llmTokens30d: sTokens30d,
      llmUsdMicros30d: sUsdMicros30d,
      byCategory: aggregateByKey(siteCategoryRes.rows, "category", "other").map((entry) => ({
        category: entry.key,
        httpRequests: entry.httpRequests,
        llmCalls: entry.llmCalls,
        imageCalls: entry.imageCalls,
        tokens: entry.tokens,
        usdMicros: entry.usdMicros,
      })),
      byResource: byResource.filter((r) => r.siteId === safeSiteId),
    };
  }

  return {
    configured: true,
    available: summary30dRes.available,
    httpRequests24h,
    httpRequests30d,
    httpErrors30d,
    avgHttpMs,
    llmCalls24h,
    llmCalls30d,
    imageCalls24h,
    imageCalls30d,
    llmTokens30d,
    llmUsdMicros30d,
    byScope,
    byCategory,
    bySite,
    byResource,
    siteTelemetry,
    models: modelsRes.rows.map((r) => ({
      provider: String(r.provider || "unknown"),
      model: String(r.model || "unknown"),
      calls: Math.round(toNum(r.calls)),
      promptTokens: Math.round(toNum(r.prompt_tokens)),
      completionTokens: Math.round(toNum(r.completion_tokens)),
      usdMicros: Math.round(toNum(r.usd_micros)),
    })),
    routes: aggregateRoutes(routesRes.rows),
  };
}
