import test from "node:test";
import assert from "node:assert/strict";
import {
  clearTelemetryCache,
  fetchAccountsTelemetryMap,
  fetchAccountTelemetry,
  fetchOverviewTelemetry,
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

test("fetchOverviewTelemetry aggregates HTTP, LLM, Image, Scope, Category, and Edge rows and caches queries", async () => {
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
    if (sql.includes("GROUP BY event_type")) {
      return new Response(JSON.stringify({
        data: [
          { event_type: "http", total_30d: 420, total_24h: 35, errors_30d: 4, tokens_30d: 0, usd_micros_30d: 0 },
          { event_type: "llm", total_30d: 88, total_24h: 12, errors_30d: 1, tokens_30d: 145000, usd_micros_30d: 52000 },
          { event_type: "image", total_30d: 14, total_24h: 3, errors_30d: 0, tokens_30d: 0, usd_micros_30d: 0 },
        ],
      }));
    }
    if (sql.includes("GROUP BY provider, model")) {
      return new Response(JSON.stringify({
        data: [{ provider: "gemini", model: "gemini-2.5-flash", calls: 88, prompt_tokens: 100000, completion_tokens: 45000, usd_micros: 52000 }],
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
          { category: "articles", event_type: "llm", total_30d: 50, tokens_30d: 90000, usd_micros_30d: 35000 },
          { category: "public-ai-agent", event_type: "llm", total_30d: 18, tokens_30d: 25000, usd_micros_30d: 8000 },
        ],
      }));
    }
    return new Response(JSON.stringify({
      data: [{ route: "/api/studio/social-generate", route_group: "studio-api", requests: 120, errors: 1, avg_ms: 412 }],
    }));
  };

  const first = await fetchOverviewTelemetry(validEnv, mockFetch);
  assert.equal(first.configured, true);
  assert.equal(first.available, true);
  assert.equal(first.edgeRequests30d, 25000);
  assert.equal(first.edgeRequests24h, 1200);
  assert.equal(first.httpRequests30d, 420);
  assert.equal(first.llmCalls30d, 88);
  assert.equal(first.imageCalls30d, 14);
  assert.equal(first.llmTokens30d, 145000);
  assert.equal(first.byScope.length, 2);
  assert.equal(first.byCategory.length, 2);
  assert.equal(first.byProvider.length, 1);
  assert.equal(first.topRoutes.length, 1);
  assert.equal(calls, 6);

  // Second call hits 60s cache
  const second = await fetchOverviewTelemetry(validEnv, mockFetch);
  assert.equal(second.httpRequests30d, 420);
  assert.equal(second.edgeRequests30d, 25000);
  assert.equal(calls, 6);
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
    if (sql.includes("GROUP BY event_type")) {
      return new Response(JSON.stringify({
        data: [
          { event_type: "http", total_30d: 140, total_24h: 22, errors_30d: 0, avg_ms: 210, tokens_30d: 0, usd_micros_30d: 0 },
          { event_type: "llm", total_30d: 26, total_24h: 5, errors_30d: 0, avg_ms: 0, tokens_30d: 64000, usd_micros_30d: 21000 },
          { event_type: "image", total_30d: 4, total_24h: 1, errors_30d: 0, avg_ms: 0, tokens_30d: 0, usd_micros_30d: 0 },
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
          { category: "articles", event_type: "llm", total_30d: 15, total_24h: 3, tokens_30d: 42000, usd_micros_30d: 14000 },
          { category: "social", event_type: "llm", total_30d: 7, total_24h: 2, tokens_30d: 16000, usd_micros_30d: 5000 },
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
  assert.equal(res.llmCalls30d, 26);
  assert.equal(res.imageCalls30d, 4);
  assert.equal(res.byScope.length, 2);
  assert.equal(res.bySite.length, 1);
  assert.equal(res.bySite[0].siteId, sid);
  assert.equal(res.byResource.length, 1);
  assert.equal(res.byResource[0].resourceId, "proj_art_42");
  assert.ok(res.siteTelemetry);
  assert.equal(res.siteTelemetry.llmCalls30d, 22);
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
