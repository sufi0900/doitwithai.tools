import { accountIdPattern } from "./live-accounts.mjs";

const DATASET_PATTERN = /^[a-zA-Z0-9_]{1,64}$/;
const ACCOUNT_ID_HEX_PATTERN = /^[a-f0-9]{32}$/i;
const CACHE_TTL_MS = 60_000;
const MAX_CACHE_ENTRIES = 100;

const queryCache = new Map();

function readCache(key, now = Date.now()) {
  const entry = queryCache.get(key);
  if (!entry) return null;
  if (now - entry.at > CACHE_TTL_MS) {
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

export async function runAnalyticsSql(env, sql, fetchImpl = fetch) {
  const cfg = readTelemetryConfig(env);
  if (!cfg) return { configured: false, available: false, rows: [] };

  const cacheKey = `${cfg.accountId}:${cfg.dataset}:${sql}`;
  const cached = readCache(cacheKey);
  if (cached) return cached;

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

export async function fetchOverviewTelemetry(env, fetchImpl = fetch) {
  const cfg = readTelemetryConfig(env);
  if (!cfg) {
    return {
      configured: false,
      available: false,
      httpRequests24h: 0,
      httpRequests30d: 0,
      httpErrors30d: 0,
      llmCalls24h: 0,
      llmCalls30d: 0,
      llmTokens30d: 0,
      llmUsdMicros30d: 0,
      byProvider: [],
      topRoutes: [],
    };
  }
  const ds = cfg.dataset;
  const [summaryRes, providersRes, routesRes] = await Promise.all([
    runAnalyticsSql(
      env,
      `SELECT
        blob1 AS event_type,
        SUM(double1 * _sample_interval) AS total_30d,
        SUM(IF(timestamp >= NOW() - INTERVAL '1' DAY, double1 * _sample_interval, 0)) AS total_24h,
        SUM(IF(blob7 != 'ok', double1 * _sample_interval, 0)) AS errors_30d,
        SUM((double4 + double5) * _sample_interval) AS tokens_30d,
        SUM(double6 * _sample_interval) AS usd_micros_30d
      FROM ${ds}
      WHERE timestamp >= NOW() - INTERVAL '30' DAY
      GROUP BY event_type
      LIMIT 10`,
      fetchImpl,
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
      WHERE timestamp >= NOW() - INTERVAL '30' DAY AND blob1 = 'llm'
      GROUP BY provider, model
      ORDER BY calls DESC
      LIMIT 15`,
      fetchImpl,
    ),
    runAnalyticsSql(
      env,
      `SELECT
        blob4 AS route,
        blob3 AS route_group,
        SUM(double1 * _sample_interval) AS requests,
        SUM(IF(blob7 != 'ok', double1 * _sample_interval, 0)) AS errors,
        SUM(double3 * _sample_interval) / GREATEST(SUM(double1 * _sample_interval), 1) AS avg_ms
      FROM ${ds}
      WHERE timestamp >= NOW() - INTERVAL '30' DAY AND blob1 = 'http'
      GROUP BY route, route_group
      ORDER BY requests DESC
      LIMIT 12`,
      fetchImpl,
    ),
  ]);

  let httpRequests24h = 0;
  let httpRequests30d = 0;
  let httpErrors30d = 0;
  let llmCalls24h = 0;
  let llmCalls30d = 0;
  let llmTokens30d = 0;
  let llmUsdMicros30d = 0;

  for (const row of summaryRes.rows) {
    if (row.event_type === "http") {
      httpRequests30d = Math.round(toNum(row.total_30d));
      httpRequests24h = Math.round(toNum(row.total_24h));
      httpErrors30d = Math.round(toNum(row.errors_30d));
    } else if (row.event_type === "llm") {
      llmCalls30d = Math.round(toNum(row.total_30d));
      llmCalls24h = Math.round(toNum(row.total_24h));
      llmTokens30d = Math.round(toNum(row.tokens_30d));
      llmUsdMicros30d = Math.round(toNum(row.usd_micros_30d));
    }
  }

  return {
    configured: true,
    available: summaryRes.available,
    httpRequests24h,
    httpRequests30d,
    httpErrors30d,
    llmCalls24h,
    llmCalls30d,
    llmTokens30d,
    llmUsdMicros30d,
    byProvider: providersRes.rows.map((r) => ({
      provider: String(r.provider || "unknown"),
      model: String(r.model || "unknown"),
      calls: Math.round(toNum(r.calls)),
      promptTokens: Math.round(toNum(r.prompt_tokens)),
      completionTokens: Math.round(toNum(r.completion_tokens)),
      usdMicros: Math.round(toNum(r.usd_micros)),
    })),
    topRoutes: routesRes.rows.map((r) => ({
      route: String(r.route || "/"),
      routeGroup: String(r.route_group || "web"),
      requests: Math.round(toNum(r.requests)),
      errors: Math.round(toNum(r.errors)),
      avgMs: Math.round(toNum(r.avg_ms)),
    })),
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
      llmTokens30d: 0,
      llmUsdMicros30d: 0,
    };
    if (row.event_type === "http") {
      entry.httpRequests30d = Math.round(toNum(row.total_30d));
    } else if (row.event_type === "llm") {
      entry.llmCalls30d = Math.round(toNum(row.total_30d));
      entry.llmTokens30d = Math.round(toNum(row.tokens_30d));
      entry.llmUsdMicros30d = Math.round(toNum(row.usd_micros_30d));
    }
    map.set(uid, entry);
  }
  return map;
}

export async function fetchAccountTelemetry(env, userId, fetchImpl = fetch) {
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
      llmTokens30d: 0,
      llmUsdMicros30d: 0,
      models: [],
      routes: [],
    };
  }
  const ds = cfg.dataset;
  const [summaryRes, modelsRes, routesRes] = await Promise.all([
    runAnalyticsSql(
      env,
      `SELECT
        blob1 AS event_type,
        SUM(double1 * _sample_interval) AS total_30d,
        SUM(IF(timestamp >= NOW() - INTERVAL '1' DAY, double1 * _sample_interval, 0)) AS total_24h,
        SUM(IF(blob7 != 'ok', double1 * _sample_interval, 0)) AS errors_30d,
        SUM(double3 * _sample_interval) / GREATEST(SUM(double1 * _sample_interval), 1) AS avg_ms,
        SUM((double4 + double5) * _sample_interval) AS tokens_30d,
        SUM(double6 * _sample_interval) AS usd_micros_30d
      FROM ${ds}
      WHERE timestamp >= NOW() - INTERVAL '30' DAY AND index1 = '${safeId}'
      GROUP BY event_type
      LIMIT 10`,
      fetchImpl,
    ),
    runAnalyticsSql(
      env,
      `SELECT
        blob5 AS provider,
        blob6 AS model,
        SUM(double1 * _sample_interval) AS calls,
        SUM(IF(timestamp >= NOW() - INTERVAL '1' DAY, double1 * _sample_interval, 0)) AS calls_24h,
        SUM(double4 * _sample_interval) AS prompt_tokens,
        SUM(double5 * _sample_interval) AS completion_tokens,
        SUM(double6 * _sample_interval) AS usd_micros
      FROM ${ds}
      WHERE timestamp >= NOW() - INTERVAL '30' DAY AND index1 = '${safeId}' AND blob1 = 'llm'
      GROUP BY provider, model
      ORDER BY calls DESC
      LIMIT 20`,
      fetchImpl,
    ),
    runAnalyticsSql(
      env,
      `SELECT
        blob4 AS route,
        blob3 AS route_group,
        SUM(double1 * _sample_interval) AS requests,
        SUM(IF(blob7 != 'ok', double1 * _sample_interval, 0)) AS errors,
        SUM(double3 * _sample_interval) / GREATEST(SUM(double1 * _sample_interval), 1) AS avg_ms
      FROM ${ds}
      WHERE timestamp >= NOW() - INTERVAL '30' DAY AND index1 = '${safeId}' AND blob1 = 'http'
      GROUP BY route, route_group
      ORDER BY requests DESC
      LIMIT 20`,
      fetchImpl,
    ),
  ]);

  let httpRequests24h = 0;
  let httpRequests30d = 0;
  let httpErrors30d = 0;
  let avgHttpMs = 0;
  let llmCalls24h = 0;
  let llmCalls30d = 0;
  let llmTokens30d = 0;
  let llmUsdMicros30d = 0;

  for (const row of summaryRes.rows) {
    if (row.event_type === "http") {
      httpRequests30d = Math.round(toNum(row.total_30d));
      httpRequests24h = Math.round(toNum(row.total_24h));
      httpErrors30d = Math.round(toNum(row.errors_30d));
      avgHttpMs = Math.round(toNum(row.avg_ms));
    } else if (row.event_type === "llm") {
      llmCalls30d = Math.round(toNum(row.total_30d));
      llmCalls24h = Math.round(toNum(row.total_24h));
      llmTokens30d = Math.round(toNum(row.tokens_30d));
      llmUsdMicros30d = Math.round(toNum(row.usd_micros_30d));
    }
  }

  return {
    configured: true,
    available: summaryRes.available,
    httpRequests24h,
    httpRequests30d,
    httpErrors30d,
    avgHttpMs,
    llmCalls24h,
    llmCalls30d,
    llmTokens30d,
    llmUsdMicros30d,
    models: modelsRes.rows.map((r) => ({
      provider: String(r.provider || "unknown"),
      model: String(r.model || "unknown"),
      calls: Math.round(toNum(r.calls)),
      calls24h: Math.round(toNum(r.calls_24h)),
      promptTokens: Math.round(toNum(r.prompt_tokens)),
      completionTokens: Math.round(toNum(r.completion_tokens)),
      usdMicros: Math.round(toNum(r.usd_micros)),
    })),
    routes: routesRes.rows.map((r) => ({
      route: String(r.route || "/"),
      routeGroup: String(r.route_group || "web"),
      requests: Math.round(toNum(r.requests)),
      errors: Math.round(toNum(r.errors)),
      avgMs: Math.round(toNum(r.avg_ms)),
    })),
  };
}
