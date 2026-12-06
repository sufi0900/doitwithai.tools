import assert from "node:assert/strict";
import test from "node:test";
import { fetchLiveOverview } from "../src/live-data.mjs";
import { createAdminWorker } from "../src/worker.mjs";

const totals = { accounts: 14, signupsToday: 3, toolRuns: 60 };
const asOf = "2026-12-06T00:12:00+00:00";
const usage = {
  toolBreakdown: [{ id: "meta-title-generator", runs: 36 }],
  agency: { tokenEntries: 12, totalTokens: 1234, jobs: { drafting: 1, approved: 1, published: 4, blocked: 1, other: 2 } },
};
const billing = { recordedEntitlements: 6, planCounts: { free: 10, proCreator: 3, proPlus: 1 } };
const source = {
  ...totals, asOf, ignored: "never forward upstream fields",
  billing: { ...billing, providerCustomerId: "private", planCounts: { ...billing.planCounts, accountId: "private" } },
  usage: {
    toolBreakdown: [{ ...usage.toolBreakdown[0], userId: "private" }],
    agency: { ...usage.agency, jobs: { ...usage.agency.jobs, content: "private" }, jobRows: ["private"] },
  },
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

test("live metrics send only the scoped credential to the expected Supabase endpoint", async () => {
  const result = await fetchLiveOverview(setup, async (url, init) => {
    assert.equal(url, setup.ADMIN_SUPABASE_URL + "/rest/v1/rpc/studio_admin_live_snapshot_v3");
    assert.equal(init.headers["X-Studio-Admin-Read-Key"], setup.ADMIN_METRICS_READ_KEY);
    assert.equal(init.headers.apikey, setup.ADMIN_SUPABASE_PUBLISHABLE_KEY);
    assert.equal(init.redirect, "manual");
    return Response.json(source);
  });
  assert.deepEqual(result, { mode: "live", totals, asOf, usage, billing });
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
  const request = new Request("https://admin.example/api/overview");
  const refused = createAdminWorker(async () => false, () => assert.fail("Unexpected metrics request"));
  assert.equal((await refused.fetch(request, setup)).status, 403);

  const owner = createAdminWorker(async () => true, async () => {
    loads++;
    throw new Error("Internal upstream detail");
  });
  const failure = await owner.fetch(request, setup);
  assert.equal(failure.status, 503);
  assert.equal(failure.headers.get("Cache-Control"), "private, no-store");
  assert.deepEqual(await failure.json(), { error: "Live metrics are temporarily unavailable." });
  assert.equal(loads, 1);
});

test("Worker returns live aggregates with no fictional records", async () => {
  const owner = createAdminWorker(async () => true, async () => ({ mode: "live", asOf, totals, usage, billing }));
  const response = await owner.fetch(new Request("https://admin.example/api/overview?days=30"), setup);
  assert.deepEqual(await response.json(), { mode: "live", asOf, totals, usage, billing });
});
