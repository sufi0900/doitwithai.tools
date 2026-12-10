import assert from "node:assert/strict";
import test from "node:test";
import { fetchLiveOverview } from "../src/live-data.mjs";
import { createAdminWorker } from "../src/worker.mjs";

const totals = { accounts: 14, signupsToday: 3, toolRuns: 60 };
const accountActivity = { signedInEver: 12, signedInToday: 2, signedInLastSevenDays: 8 };
const asOf = "2026-12-06T00:12:00+00:00";
const usage = {
  toolBreakdown: [{ id: "meta-title-generator", runs: 36 }],
  agency: { tokenEntries: 12, totalTokens: 1234, jobs: { drafting: 1, approved: 1, published: 4, blocked: 1, other: 2 } },
};
const billing = { recordedEntitlements: 6, planCounts: { free: 10, proCreator: 3, proPlus: 1 } };
const dailySeries = [
  { date: "2026-12-05", signups: 2, signIns: 5 },
  { date: "2026-12-06", signups: 3, signIns: 2 },
];
const studioTotals = {
  websites: 8,
  brandProfiles: 4,
  articles: 25,
  trashedArticles: 2,
  socialDrafts: 19,
  keywords: 110,
  builderProjects: 3,
};
const source = {
  ...totals, asOf, accountActivity: { ...accountActivity, accountId: "private" }, ignored: "never forward upstream fields",
  billing: { ...billing, providerCustomerId: "private", planCounts: { ...billing.planCounts, accountId: "private" } },
  usage: {
    toolBreakdown: [{ ...usage.toolBreakdown[0], userId: "private" }],
    agency: { ...usage.agency, jobs: { ...usage.agency.jobs, content: "private" }, jobRows: ["private"] },
  },
  dailySeries: dailySeries.map((row) => ({ ...row, secret: "ignore" })),
  studioTotals: { ...studioTotals, extra: 999 },
};
const setup = {
  ADMIN_DATA_MODE: "live",
  ADMIN_HOST: "admin.example",
  ACCESS_TEAM_URL: "https://studio-test.cloudflareaccess.com",
  ACCESS_AUDIENCE: "a".repeat(64),
  ACCESS_OWNER_EMAIL: "owner@studio.test",
  ADMIN_SUPABASE_URL: "https://testproject.supabase.co",
  ADMIN_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
  ADMIN_METRICS_READ_KEY: "a".repeat(64),
};

test("live metrics call v5 snapshot with scoped credentials and allowlist fields", async () => {
  const result = await fetchLiveOverview(setup, async (url, init) => {
    assert.equal(url, setup.ADMIN_SUPABASE_URL + "/rest/v1/rpc/studio_admin_live_snapshot_v5");
    assert.equal(init.headers["X-Studio-Admin-Read-Key"], setup.ADMIN_METRICS_READ_KEY);
    assert.equal(init.headers.apikey, setup.ADMIN_SUPABASE_PUBLISHABLE_KEY);
    assert.equal(init.redirect, "manual");
    return Response.json(source);
  });
  assert.deepEqual(result, { mode: "live", totals, asOf, accountActivity, usage, billing, dailySeries, studioTotals });
});

test("live metrics gracefully fall back to v4 when v5 RPC is not yet deployed", async () => {
  const calls = [];
  const v4Source = { ...source };
  delete v4Source.dailySeries;
  delete v4Source.studioTotals;
  const result = await fetchLiveOverview(setup, async (url) => {
    calls.push(url);
    if (url.endsWith("/studio_admin_live_snapshot_v5")) {
      return new Response("Not Found", { status: 404 });
    }
    return Response.json(v4Source);
  });
  assert.equal(calls.length, 2);
  assert.ok(calls[0].endsWith("/studio_admin_live_snapshot_v5"));
  assert.ok(calls[1].endsWith("/studio_admin_live_snapshot_v4"));
  assert.deepEqual(result, { mode: "live", totals, asOf, accountActivity, usage, billing });
});

test("live metrics reject foreign endpoints and invalid statistics", async () => {
  await assert.rejects(fetchLiveOverview({ ...setup, ADMIN_SUPABASE_URL: "https://testproject.supabase.co.bad.example" },
    () => assert.fail("Unexpected outbound request")));
  await assert.rejects(fetchLiveOverview(setup, async () => Response.json({ ...source, signupsToday: -1 })));
});

test("live metrics reject unbounded, malformed, and inconsistent usage aggregates", async () => {
  for (const invalidUsage of [
    { ...usage, toolBreakdown: Array.from({ length: 11 }, (_, i) => ({ id: `tool-${i}`, runs: 1 })) },
    { ...usage, toolBreakdown: [{ id: "account@example.test", runs: 1 }] },
    { ...usage, toolBreakdown: [{ id: "meta-title-generator", runs: 61 }] },
    { ...usage, toolBreakdown: [...usage.toolBreakdown, ...usage.toolBreakdown] },
    { ...usage, agency: { ...usage.agency, jobs: { ...usage.agency.jobs, other: -1 } } },
  ]) {
    await assert.rejects(fetchLiveOverview(setup, async () => Response.json({ ...source, usage: invalidUsage })),
      /Unexpected live metrics response/);
  }
});

test("live metrics preserve empty tool counts and explicit zeroes for recorded activity", async () => {
  const empty = {
    toolBreakdown: [],
    agency: { tokenEntries: 0, totalTokens: 0, jobs: { drafting: 0, approved: 0, published: 0, blocked: 0, other: 0 } },
  };
  const result = await fetchLiveOverview(setup, async () => Response.json({ ...source, usage: empty }));
  assert.deepEqual(result.usage, empty);
});

test("live billing counts reject inconsistent totals and unsupported shapes", async () => {
  for (const invalidBilling of [
    { ...billing, planCounts: { ...billing.planCounts, free: 9 } },
    { ...billing, recordedEntitlements: 3 },
    { ...billing, recordedEntitlements: 15 },
    { ...billing, planCounts: { ...billing.planCounts, proPlus: "1" } },
  ]) {
    await assert.rejects(fetchLiveOverview(setup, async () => Response.json({ ...source, billing: invalidBilling })),
      /Unexpected live metrics response/);
  }
});

test("live billing includes free access even when there are no saved entitlements", async () => {
  const freeOnly = { recordedEntitlements: 0, planCounts: { free: 14, proCreator: 0, proPlus: 0 } };
  const result = await fetchLiveOverview(setup, async () => Response.json({ ...source, billing: freeOnly }));
  assert.deepEqual(result.billing, freeOnly);
});

test("live metrics refuse redirects from the Supabase endpoint", async () => {
  let requests = 0;
  await assert.rejects(fetchLiveOverview(setup, async () => {
    requests++;
    return Response.redirect("https://example.test", 307);
  }), /Live metrics request failed/);
  assert.equal(requests, 1);
});

test("Worker gates live metrics before talking to Supabase and keeps failed reads private", async () => {
  let loads = 0;
  const logs = [];
  const request = new Request("https://admin.example/api/overview?query=private");
  const refused = createAdminWorker(async () => false, () => assert.fail("Unexpected metrics request"),
    () => assert.fail("Unexpected metrics log"));
  const denied = await refused.fetch(request, setup);
  assert.equal(denied.status, 403);
  assert.equal(denied.headers.get("X-Studio-Admin-Reference"), null);

  const owner = createAdminWorker(async () => true, async () => {
    loads++;
    throw new Error("Internal upstream detail");
  }, (event) => logs.push(event));
  const failure = await owner.fetch(request, setup);
  assert.equal(failure.status, 503);
  assert.equal(failure.headers.get("Cache-Control"), "private, no-store");
  assert.deepEqual(await failure.json(), { error: "Live metrics are temporarily unavailable." });
  assert.equal(loads, 1);
  const reference = failure.headers.get("X-Studio-Admin-Reference");
  assert.match(reference, /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/);
  assert.equal(logs.length, 1);
  assert.deepEqual(logs[0], {
    event: "studio_admin_live_overview", reference, outcome: "internal_error", durationMs: logs[0].durationMs,
  });
  assert.ok(Number.isSafeInteger(logs[0].durationMs) && logs[0].durationMs >= 0);
});

test("Worker returns live aggregates and logs a success without metric values", async () => {
  const logs = [];
  const owner = createAdminWorker(async () => true, async () => ({ mode: "live", asOf, totals, accountActivity, usage, billing }),
    (event) => logs.push(event));
  const response = await owner.fetch(new Request("https://admin.example/api/overview?days=30"), setup);
  assert.deepEqual(await response.json(), { mode: "live", asOf, totals, accountActivity, usage, billing });
  assert.equal(logs.length, 1);
  assert.deepEqual(Object.keys(logs[0]).sort(), ["durationMs", "event", "outcome", "reference"]);
  assert.equal(logs[0].outcome, "ok");
});

test("live metrics use fixed outcome codes for upstream failures", async (t) => {
  for (const [mockFetch, code] of [
    [() => { throw new Error("Private upstream detail"); }, "upstream_unavailable"],
    [() => new Response("Private upstream detail", { status: 503 }), "upstream_unavailable"],
    [() => new Response("Private upstream detail", { status: 403 }), "upstream_rejected"],
    [() => new Response("Private upstream detail"), "invalid_snapshot"],
  ]) {
    await assert.rejects(fetchLiveOverview(setup, mockFetch), { code });
  }
  await assert.rejects(fetchLiveOverview({ ...setup, ADMIN_METRICS_READ_KEY: "" }), { code: "not_configured" });
  t.mock.method(AbortSignal, "timeout", () => AbortSignal.abort(new DOMException("Timeout", "TimeoutError")));
  await assert.rejects(fetchLiveOverview(setup, (_url, { signal }) => { signal.throwIfAborted(); }),
    { code: "upstream_timeout" });
});

test("Worker issues a fresh support reference for each recognized upstream failure", async () => {
  const logs = [];
  const owner = createAdminWorker(async () => true,
    () => fetchLiveOverview(setup, async () => new Response("Hidden upstream detail", { status: 401 })),
    (event) => logs.push(event));
  const request = new Request("https://admin.example/api/overview");
  const first = await owner.fetch(request, setup);
  const second = await owner.fetch(request, setup);
  assert.equal(first.status, 503);
  assert.equal(second.status, 503);
  assert.equal(logs[0].reference, first.headers.get("X-Studio-Admin-Reference"));
  assert.equal(logs[1].reference, second.headers.get("X-Studio-Admin-Reference"));
  assert.notEqual(logs[0].reference, logs[1].reference);
  assert.ok(logs.every(({ outcome }) => outcome === "upstream_rejected"));
});

test("live sign-in windows must be valid and bounded by the registered population", async () => {
  for (const invalid of [
    undefined,
    { ...accountActivity, signedInToday: -1 },
    { ...accountActivity, signedInToday: 9 },
    { ...accountActivity, signedInLastSevenDays: 13 },
    { ...accountActivity, signedInEver: 15 },
  ]) {
    await assert.rejects(fetchLiveOverview(setup, async () => Response.json({ ...source, accountActivity: invalid })),
      { code: "invalid_snapshot" });
  }
});
