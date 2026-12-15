import test from "node:test";
import assert from "node:assert/strict";
import {
  clearTelemetryCache,
  fetchAccountsTelemetryMap,
  fetchAccountTelemetry,
  buildProviderRateLimits,
  fetchOverviewTelemetry,
  getPacificDayBounds,
  readTelemetryConfig,
} from "../src/analytics-telemetry.mjs";

const validEnv = {
  CF_ACCOUNT_ID: "18b7de348166fbd780e7698d3b8a1e72",
  CF_ANALYTICS_API_TOKEN: "cf_test_token_123",
  CF_TELEMETRY_DATASET: "doitwithai_studio_telemetry",
};

test("readTelemetryConfig returns null when token or account ID is missing or invalid", () => {
  assert.equal(readTelemetryConfig({}), null);
  assert.equal(readTelemetryConfig({ CF_ACCOUNT_ID: "bad", CF_ANALYTICS_API_TOKEN: "abc" }), null);
  assert.deepEqual(readTelemetryConfig(validEnv), {
    token: "cf_test_token_123",
    accountId: "18b7de348166fbd780e7698d3b8a1e72",
    dataset: "doitwithai_studio_telemetry",
  });
});

test("fetchOverviewTelemetry aggregates pure WAE SQL (30d, 24h, models, routes, scope, category, recentMinutes, Edge) and caches queries", async () => {
  clearTelemetryCache();
  let calls = 0;
  const mockFetch = async (url, opts) => {
    calls += 1;
    if (String(url).includes("/graphql")) {
      return new Response(JSON.stringify({
        data: {
          viewer: {
            accounts: [{
              day: [{ sum: { requests: 1200, errors: 3 } }],
              month: [{ sum: { requests: 25000, errors: 45 } }],
            }],
          },
        },
      }));
    }
    const sql = String(opts.body);
    assert.equal(sql.includes("IF("), false, "Must never use unsupported IF() in WAE SQL");
    assert.equal(sql.includes("GREATEST("), false, "Must never use unsupported GREATEST() in WAE SQL");

    if (sql.includes("GROUP BY event_type, status_bucket")) {
      return new Response(JSON.stringify({
        data: [
          { event_type: "http", status_bucket: "ok", total_30d: 416, tokens_30d: 0, usd_micros_30d: 0 },
          { event_type: "http", status_bucket: "5xx", total_30d: 4, tokens_30d: 0, usd_micros_30d: 0 },
          { event_type: "llm", status_bucket: "ok", total_30d: 88, tokens_30d: 145000, usd_micros_30d: 52000 },
          { event_type: "image", status_bucket: "ok", total_30d: 14, tokens_30d: 0, usd_micros_30d: 0 },
        ],
      }));
    }
    if (sql.includes("AS total_24h")) {
      return new Response(JSON.stringify({
        data: [
          { event_type: "http", total_24h: 35, tokens_24h: 0 },
          { event_type: "llm", total_24h: 12, tokens_24h: 18500 },
          { event_type: "image", total_24h: 3, tokens_24h: 0 },
        ],
      }));
    }
    if (sql.includes("AS calls_1m")) {
      return new Response(JSON.stringify({
        data: [{ provider: "gemini", model: "gemini-flash-lite-latest", status_bucket: "ok", calls_1m: 3, tokens_1m: 9400, last_seen: "2026-12-12 11:20:00" }],
      }));
    }
    if (sql.includes("AS calls_day")) {
      return new Response(JSON.stringify({
        data: [
          { provider: "gemini", model: "gemini-flash-lite-latest", status_bucket: "ok", calls_day: 24, tokens_day: 68000, last_seen: "2026-12-12 11:20:00" },
          { provider: "groq", model: "openai/gpt-oss-120b", status_bucket: "ok", calls_day: 6, tokens_day: 14500, last_seen: "2026-12-12 11:18:00" },
        ],
      }));
    }
    if (sql.includes("GROUP BY provider, model")) {
      return new Response(JSON.stringify({
        data: [
          {
            provider: "gemini",
            model: "gemini-2.5-flash",
            status_bucket: "ok",
            calls: 88,
            prompt_tokens: 100000,
            completion_tokens: 45000,
            usd_micros: 52000,
            last_seen: "2026-12-15 12:10:00",
          },
          {
            provider: "bedrock",
            model: "us.amazon.nova-lite-v1:0",
            status_bucket: "403",
            calls: 24,
            prompt_tokens: 0,
            completion_tokens: 0,
            usd_micros: 0,
            last_seen: "2026-12-15 12:15:00",
          },
        ],
      }));
    }
    if (sql.includes("WHERE timestamp >= NOW() - INTERVAL '60' MINUTE AND blob1 IN ('llm', 'image')")) {
      return new Response(JSON.stringify({
        data: [
          {
            timestamp: "2026-12-15 12:15:00",
            event_type: "llm",
            provider: "bedrock",
            model: "us.amazon.nova-lite-v1:0",
            route: "/api/writer-workspace/generate",
            status_code: 403,
            status_bucket: "403",
            duration_ms: 706,
            prompt_tokens: 0,
            completion_tokens: 0,
            usd_micros: 0,
          },
          {
            timestamp: "2026-12-15 12:14:00",
            event_type: "llm",
            provider: "groq",
            model: "openai/gpt-oss-120b",
            route: "/api/writer-workspace/generate",
            status_code: 200,
            status_bucket: "ok",
            duration_ms: 1420,
            prompt_tokens: 1200,
            completion_tokens: 450,
            usd_micros: 340,
          },
        ],
      }));
    }
    if (sql.includes("GROUP BY scope, event_type")) {
      return new Response(JSON.stringify({
        data: [
          { scope: "studio", event_type: "llm", total_30d: 70, tokens_30d: 120000, usd_micros_30d: 44000 },
          { scope: "public", event_type: "llm", total_30d: 18, tokens_30d: 25000, usd_micros_30d: 8000 },
        ],
      }));
    }
    if (sql.includes("GROUP BY category, event_type")) {
      return new Response(JSON.stringify({
        data: [
          { category: "articles", event_type: "llm", total_30d: 50, tokens_30d: 90000, usd_micros_30d: 35000, last_seen: "2026-12-12 09:50:00" },
          { category: "public-ai-agent", event_type: "llm", total_30d: 18, tokens_30d: 25000, usd_micros_30d: 8000, last_seen: "2026-12-12 10:00:00" },
        ],
      }));
    }
    if (sql.includes("GROUP BY platform_key, event_type")) {
      return new Response(JSON.stringify({
        data: [
          { platform_key: "social:linkedin", event_type: "http", total_30d: 4, tokens_30d: 0, usd_micros_30d: 0, last_seen: "2026-12-12 09:40:00" },
          { platform_key: "social:linkedin", event_type: "llm", total_30d: 4, tokens_30d: 9200, usd_micros_30d: 1800, last_seen: "2026-12-12 09:40:05" },
          { platform_key: "social:x", event_type: "llm", total_30d: 2, tokens_30d: 4100, usd_micros_30d: 750, last_seen: "2026-12-12 09:55:00" },
        ],
      }));
    }
    if (sql.includes("GROUP BY tool_slug, category, event_type")) {
      return new Response(JSON.stringify({
        data: [
          { tool_slug: "keyword-research", category: "public-tools", event_type: "http", total_30d: 12, tokens_30d: 0, usd_micros_30d: 0, last_seen: "2026-12-12 09:30:00" },
          { tool_slug: "keyword-research", category: "public-tools", event_type: "llm", total_30d: 10, tokens_30d: 21000, usd_micros_30d: 4200, last_seen: "2026-12-12 09:30:03" },
        ],
      }));
    }
    if (sql.includes("GROUP BY route, route_group, scope, event_type")) {
      return new Response(JSON.stringify({
        data: [
          { route: "/api/studio/runtime", route_group: "studio-api", scope: "system", event_type: "http", total_30d: 18, tokens_30d: 0, usd_micros_30d: 0, last_seen: "2026-12-12 09:58:07" },
        ],
      }));
    }
    if (sql.includes("toStartOfMinute(timestamp)")) {
      return new Response(JSON.stringify({
        data: [
          { minute_bucket: "2026-12-11 15:20:00", event_type: "http", total: 14, tokens: 0, usd_micros: 0 },
          { minute_bucket: "2026-12-11 15:20:00", event_type: "llm", total: 4, tokens: 8200, usd_micros: 3100 },
          { minute_bucket: "2026-12-11 15:19:00", event_type: "image", total: 2, tokens: 0, usd_micros: 0 },
        ],
      }));
    }
    return new Response(JSON.stringify({
      data: [
        { route: "/api/studio/social-generate", route_group: "studio-api", status_bucket: "ok", requests: 119, total_ms: 48790 },
        { route: "/api/studio/social-generate", route_group: "studio-api", status_bucket: "5xx", requests: 1, total_ms: 650 },
      ],
    }));
  };

  const first = await fetchOverviewTelemetry(validEnv, mockFetch);
  assert.equal(first.configured, true);
  assert.equal(first.available, true);
  assert.equal(first.edgeRequests30d, 25000);
  assert.equal(first.edgeRequests24h, 1200);
  assert.equal(first.httpRequests30d, 420);
  assert.equal(first.httpRequests24h, 35);
  assert.equal(first.httpErrors30d, 4);
  assert.equal(first.llmCalls30d, 88);
  assert.equal(first.llmCalls24h, 12);
  assert.equal(first.imageCalls30d, 14);
  assert.equal(first.imageCalls24h, 3);
  assert.equal(first.llmTokens30d, 145000);
  assert.equal(first.llmTokens24h, 18500);
  assert.equal(first.byScope.length, 2);
  assert.equal(first.byCategory.length, 2);
  assert.equal(first.byProvider.length, 2);
  const geminiProvider = first.byProvider.find((item) => item.provider === "gemini");
  const bedrockProvider = first.byProvider.find((item) => item.provider === "bedrock");
  assert.equal(geminiProvider?.okCalls, 88);
  assert.equal(geminiProvider?.errorCalls, 0);
  assert.equal(geminiProvider?.totalTokens, 145000);
  assert.equal(geminiProvider?.lastSeen, "2026-12-15 12:10:00");
  assert.equal(bedrockProvider?.okCalls, 0);
  assert.equal(bedrockProvider?.errorCalls, 24);
  assert.equal(bedrockProvider?.totalTokens, 0);
  assert.equal(bedrockProvider?.lastSeen, "2026-12-15 12:15:00");
  assert.equal(first.recentLlmEvents.length, 2);
  assert.equal(first.recentLlmEvents[0].provider, "bedrock");
  assert.equal(first.recentLlmEvents[1].promptTokens, 1200);
  assert.equal(first.recentLlmEvents[1].completionTokens, 450);
  assert.equal(first.topRoutes.length, 1);
  assert.equal(first.topRoutes[0].requests, 120);
  assert.equal(first.topRoutes[0].errors, 1);
  assert.equal(first.topRoutes[0].avgMs, 412);
  assert.equal(first.recentMinutes.length, 2);
  assert.equal(first.recentMinutes[0].minute, "2026-12-11 15:20:00");
  assert.equal(first.recentMinutes[0].httpRequests, 14);
  assert.equal(first.recentMinutes[0].llmCalls, 4);
  assert.equal(first.recentMinutes[0].tokens, 8200);
  assert.equal(first.byCategory[0].lastSeen, "2026-12-12 09:50:00");
  assert.equal(first.bySocialPlatform.length, 2);
  assert.equal(first.bySocialPlatform[0].platform, "linkedin");
  assert.equal(first.bySocialPlatform[0].tokens, 9200);
  assert.equal(first.bySocialPlatform[0].lastSeen, "2026-12-12 09:40:05");
  assert.equal(first.byPublicTool.length, 1);
  assert.equal(first.byPublicTool[0].toolSlug, "keyword-research");
  assert.equal(first.byPublicTool[0].llmCalls, 10);
  assert.equal(first.otherBreakdown.length, 1);
  assert.equal(first.otherBreakdown[0].route, "/api/studio/runtime");
  assert.equal(calls, 14);

  // Second call hits cache
  const second = await fetchOverviewTelemetry(validEnv, mockFetch);
  assert.equal(second.httpRequests30d, 420);
  assert.equal(second.edgeRequests30d, 25000);
  assert.equal(calls, 14);

  // fresh: true bypasses cache
  await fetchOverviewTelemetry(validEnv, mockFetch, { fresh: true });
  assert.equal(calls, 28);
});

test("fetchAccountTelemetry rejects invalid UUIDs and fails open on upstream error", async () => {
  clearTelemetryCache();
  const invalid = await fetchAccountTelemetry(validEnv, "not-a-uuid", async () => {
    throw new Error("should not be called");
  });
  assert.equal(invalid.available, false);

  const failed = await fetchAccountTelemetry(
    validEnv,
    "b5131c1d-f42d-4b8f-a100-873a5a26cd90",
    async () => new Response("error", { status: 500 }),
  );
  assert.equal(failed.configured, true);
  assert.equal(failed.available, false);
  assert.equal(failed.httpRequests30d, 0);
});

test("fetchAccountTelemetry returns siteTelemetry, byScope, byCategory, bySite, and byResource when siteId is provided", async () => {
  clearTelemetryCache();
  const uid = "b5131c1d-f42d-4b8f-a100-873a5a26cd90";
  const sid = "a1111111-f42d-4b8f-a100-873a5a26cd90";
  const mockFetch = async (_url, opts) => {
    const sql = String(opts.body);
    assert.equal(sql.includes("IF("), false, "Must never use unsupported IF() in WAE SQL");
    assert.equal(sql.includes("GREATEST("), false, "Must never use unsupported GREATEST() in WAE SQL");

    if (sql.includes("GROUP BY event_type, status_bucket")) {
      return new Response(JSON.stringify({
        data: [
          { event_type: "http", status_bucket: "ok", total_30d: 140, total_ms_30d: 29400, tokens_30d: 0, usd_micros_30d: 0 },
          { event_type: "llm", status_bucket: "ok", total_30d: 26, total_ms_30d: 0, tokens_30d: 64000, usd_micros_30d: 21000 },
          { event_type: "image", status_bucket: "ok", total_30d: 4, total_ms_30d: 0, tokens_30d: 0, usd_micros_30d: 0 },
        ],
      }));
    }
    if (sql.includes("blob11 = '" + sid + "'") && sql.includes("AS total_24h")) {
      return new Response(JSON.stringify({
        data: [
          { event_type: "http", total_24h: 12 },
          { event_type: "llm", total_24h: 5 },
        ],
      }));
    }
    if (sql.includes("AS total_24h")) {
      return new Response(JSON.stringify({
        data: [
          { event_type: "http", total_24h: 22 },
          { event_type: "llm", total_24h: 5 },
          { event_type: "image", total_24h: 1 },
        ],
      }));
    }
    if (sql.includes("GROUP BY scope, event_type")) {
      return new Response(JSON.stringify({
        data: [
          { scope: "studio", event_type: "llm", total_30d: 22, tokens_30d: 58000, usd_micros_30d: 19000 },
          { scope: "public", event_type: "llm", total_30d: 4, tokens_30d: 6000, usd_micros_30d: 2000 },
        ],
      }));
    }
    if (sql.includes("blob11 = '" + sid + "'")) {
      return new Response(JSON.stringify({
        data: [
          { category: "articles", event_type: "llm", total_30d: 15, tokens_30d: 42000, usd_micros_30d: 14000 },
          { category: "social", event_type: "llm", total_30d: 7, tokens_30d: 16000, usd_micros_30d: 5000 },
        ],
      }));
    }
    if (sql.includes("GROUP BY site_id, event_type")) {
      return new Response(JSON.stringify({
        data: [{ site_id: sid, event_type: "llm", total_30d: 22, tokens_30d: 58000, usd_micros_30d: 19000 }],
      }));
    }
    if (sql.includes("GROUP BY resource_id, category, site_id, event_type")) {
      return new Response(JSON.stringify({
        data: [{ resource_id: "proj_art_42", category: "articles", site_id: sid, event_type: "llm", total_30d: 9, tokens_30d: 28000, usd_micros_30d: 9500 }],
      }));
    }
    return new Response(JSON.stringify({ data: [] }));
  };

  const res = await fetchAccountTelemetry(validEnv, uid, sid, mockFetch);
  assert.equal(res.available, true);
  assert.equal(res.httpRequests30d, 140);
  assert.equal(res.avgHttpMs, 210);
  assert.equal(res.llmCalls30d, 26);
  assert.equal(res.llmCalls24h, 5);
  assert.equal(res.imageCalls30d, 4);
  assert.equal(res.byScope.length, 2);
  assert.equal(res.bySite.length, 1);
  assert.equal(res.bySite[0].siteId, sid);
  assert.equal(res.byResource.length, 1);
  assert.equal(res.byResource[0].resourceId, "proj_art_42");
  assert.ok(res.siteTelemetry);
  assert.equal(res.siteTelemetry.llmCalls30d, 22);
  assert.equal(res.siteTelemetry.httpRequests24h, 12);
  assert.equal(res.siteTelemetry.byCategory.length, 2);
  assert.equal(res.siteTelemetry.byResource.length, 1);
});

test("fetchAccountsTelemetryMap indexes valid users cleanly", async () => {
  clearTelemetryCache();
  const uid = "b5131c1d-f42d-4b8f-a100-873a5a26cd90";
  const map = await fetchAccountsTelemetryMap(validEnv, async () =>
    new Response(JSON.stringify({
      data: [
        { user_id: uid, event_type: "http", total_30d: 95, tokens_30d: 0, usd_micros_30d: 0 },
        { user_id: uid, event_type: "llm", total_30d: 14, tokens_30d: 32000, usd_micros_30d: 11500 },
        { user_id: uid, event_type: "image", total_30d: 3, tokens_30d: 0, usd_micros_30d: 0 },
      ],
    })),
  );
  assert.deepEqual(map.get(uid), {
    httpRequests30d: 95,
    llmCalls30d: 14,
    imageCalls30d: 3,
    llmTokens30d: 32000,
    llmUsdMicros30d: 11500,
  });
});

test("getPacificDayBounds computes valid midnight PT window and 24h next reset", () => {
  const sample = new Date("2026-12-12T12:30:00Z"); // 04:30:00 PST
  const bounds = getPacificDayBounds(sample);
  assert.equal(bounds.secondsSinceMidnightPt, 4 * 3600 + 30 * 60);
  const startMs = new Date(bounds.dayStartUtcIso).getTime();
  const nextMs = new Date(bounds.nextResetUtcIso).getTime();
  assert.equal(nextMs - startMs, 24 * 3600 * 1000);
});

test("buildProviderRateLimits seeds default Free models and merges live 1m, daily PT, and 30d counts", () => {
  const rl = buildProviderRateLimits(
    [
      { provider: "gemini", model: "gemini-flash-lite-latest", status_bucket: "ok", calls_1m: 4, tokens_1m: 12000, last_seen: "2026-12-12 11:20:00" },
      { provider: "groq", model: "openai/gpt-oss-120b", status_bucket: "429", calls_1m: 1, tokens_1m: 0, last_seen: "2026-12-12 11:20:05" },
    ],
    [
      { provider: "gemini", model: "gemini-flash-lite-latest", status_bucket: "ok", calls_day: 42, tokens_day: 118000, last_seen: "2026-12-12 11:20:00" },
      { provider: "groq", model: "openai/gpt-oss-120b", status_bucket: "ok", calls_day: 18, tokens_day: 52000, last_seen: "2026-12-12 11:19:00" },
    ],
    [
      { provider: "gemini", model: "gemini-flash-lite-latest", calls: 300, prompt_tokens: 400000, completion_tokens: 150000 },
    ],
    new Date("2026-12-12T12:30:00Z"),
  );
  assert.ok(rl.models.length >= 5);
  const lite = rl.models.find((m) => m.model === "gemini-flash-lite-latest");
  assert.ok(lite);
  assert.equal(lite.rpmUsed, 4);
  assert.equal(lite.tpmUsed, 12000);
  assert.equal(lite.rpdUsed, 42);
  assert.equal(lite.tpdUsed, 118000);
  assert.equal(lite.calls30d, 300);
  assert.equal(lite.tokens30d, 550000);
  assert.equal(lite.rateLimited, false);

  const groq = rl.models.find((m) => m.model === "openai/gpt-oss-120b");
  assert.ok(groq);
  assert.equal(groq.errors1m, 1);
  assert.equal(groq.rateLimited, true);
  assert.equal(groq.defaultLimits.rpd, 100);
  assert.equal(groq.defaultLimits.tpm, 8000);

  const novaPro = rl.models.find((m) => m.provider === "bedrock" && m.model === "us.amazon.nova-pro-v1:0");
  assert.ok(novaPro);
  assert.equal(novaPro.defaultLimits.rpm, 200);
  assert.equal(novaPro.defaultLimits.tpm, 800000);
  const novaLite = rl.models.find((m) => m.provider === "bedrock" && m.model === "us.amazon.nova-lite-v1:0");
  assert.ok(novaLite);
  assert.equal(novaLite.defaultLimits.rpm, 400);
  assert.equal(novaLite.defaultLimits.tpm, 2000000);
});
