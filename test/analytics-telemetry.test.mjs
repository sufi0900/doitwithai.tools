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

test("fetchOverviewTelemetry aggregates HTTP and LLM rows and caches queries", async () => {
  clearTelemetryCache();
  let calls = 0;
  const mockFetch = async (_url, opts) => {
    calls += 1;
    const sql = String(opts.body);
    if (sql.includes("GROUP BY event_type")) {
      return new Response(JSON.stringify({
        data: [
          { event_type: "http", total_30d: 420, total_24h: 35, errors_30d: 4, tokens_30d: 0, usd_micros_30d: 0 },
          { event_type: "llm", total_30d: 88, total_24h: 12, errors_30d: 1, tokens_30d: 145000, usd_micros_30d: 52000 },
        ],
      }));
    }
    if (sql.includes("GROUP BY provider, model")) {
      return new Response(JSON.stringify({
        data: [{ provider: "gemini", model: "gemini-2.5-flash", calls: 88, prompt_tokens: 100000, completion_tokens: 45000, usd_micros: 52000 }],
      }));
    }
    return new Response(JSON.stringify({
      data: [{ route: "/api/studio/social-generate", route_group: "studio-api", requests: 120, errors: 1, avg_ms: 412 }],
    }));
  };

  const first = await fetchOverviewTelemetry(validEnv, mockFetch);
  assert.equal(first.configured, true);
  assert.equal(first.available, true);
  assert.equal(first.httpRequests30d, 420);
  assert.equal(first.llmCalls30d, 88);
  assert.equal(first.llmTokens30d, 145000);
  assert.equal(first.byProvider.length, 1);
  assert.equal(first.topRoutes.length, 1);
  assert.equal(calls, 3);

  // Second call hits 60s cache
  const second = await fetchOverviewTelemetry(validEnv, mockFetch);
  assert.equal(second.httpRequests30d, 420);
  assert.equal(calls, 3);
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

test("fetchAccountsTelemetryMap indexes valid users cleanly", async () => {
  clearTelemetryCache();
  const uid = "b5131c1d-f42d-4b8f-a100-873a5a26cd90";
  const map = await fetchAccountsTelemetryMap(validEnv, async () =>
    new Response(JSON.stringify({
      data: [
        { user_id: uid, event_type: "http", total_30d: 95, tokens_30d: 0, usd_micros_30d: 0 },
        { user_id: uid, event_type: "llm", total_30d: 14, tokens_30d: 32000, usd_micros_30d: 11500 },
      ],
    })),
  );
  assert.deepEqual(map.get(uid), {
    httpRequests30d: 95,
    llmCalls30d: 14,
    llmTokens30d: 32000,
    llmUsdMicros30d: 11500,
  });
});
