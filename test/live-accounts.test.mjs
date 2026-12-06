import assert from "node:assert/strict";
import test from "node:test";
import { fetchLiveAccounts } from "../src/live-accounts.mjs";
import { createAdminWorker } from "../src/worker.mjs";

const env = {
  ADMIN_DATA_MODE: "live", ADMIN_HOST: "admin.example", ACCESS_TEAM_URL: "https://owner-test.cloudflareaccess.com",
  ACCESS_AUDIENCE: "a".repeat(64), ACCESS_OWNER_EMAIL: "owner@example.test",
  ADMIN_SUPABASE_URL: "https://example.supabase.co", ADMIN_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
  ADMIN_DIRECTORY_READ_KEY: "b".repeat(64), ADMIN_METRICS_READ_KEY: "c".repeat(64),
};
const row = {
  id: "01234567-89ab-4def-8abc-0123456789ab", name: "Example Person", email: "example@example.test",
  emailVerified: true, providers: ["google"], createdAt: "2026-12-05T00:00:00Z", lastSignedInAt: "2026-12-06T00:00:00Z",
};
const page = { accounts: [row], hasMore: false };

test("account reads use a separate credential and return only allowlisted fields", async () => {
  const actual = await fetchLiveAccounts(env, 2, async (url, options) => {
    assert.equal(url, env.ADMIN_SUPABASE_URL + "/rest/v1/rpc/studio_admin_account_directory_v1");
    assert.equal(options.headers["X-Studio-Admin-Directory-Key"], env.ADMIN_DIRECTORY_READ_KEY);
    assert.equal(options.headers["X-Studio-Admin-Read-Key"], undefined);
    assert.equal(options.redirect, "manual");
    assert.deepEqual(JSON.parse(options.body), { p_page: 2 });
    return Response.json({ accounts: [{ ...row, raw_user_meta_data: { private: true } }], hasMore: false });
  });
  assert.deepEqual(actual, page);
  await assert.rejects(fetchLiveAccounts({ ...env, ADMIN_DIRECTORY_READ_KEY: undefined }, 1,
    () => assert.fail("Missing account credential should block outbound request")));
});

test("live directory is owner-only, read-only, bounded, and uncached", async () => {
  let calls = 0;
  const worker = createAdminWorker(async (request) => request.headers.has("fixture-owner"), undefined,
    () => assert.fail("Account data should never reach the logger"), async (_env, number) => {
      calls++;
      assert.equal(number, 2);
      return page;
    });
  const request = (path, options) => new Request("https://admin.example" + path, options);
  assert.equal((await worker.fetch(request("/api/accounts"), env)).status, 403);
  const owner = { headers: { "fixture-owner": "1" } };
  assert.equal((await worker.fetch(request("/api/accounts?page=0", owner), env)).status, 400);
  assert.equal((await worker.fetch(request("/api/accounts", { ...owner, method: "POST" }), env)).status, 405);
  assert.equal((await worker.fetch(request("/api/accounts", owner), { ...env, ADMIN_DATA_MODE: "demo" })).status, 404);
  const response = await worker.fetch(request("/api/accounts?page=2", owner), env);
  assert.equal(response.headers.get("Cache-Control"), "private, no-store");
  assert.deepEqual(await response.json(), page);
  assert.equal(calls, 1);
});

test("account activity validates the owner, user ID, and response fields", async () => {
  const { fetchLiveAccountActivity } = await import("../src/live-accounts.mjs");
  const input = {
    asOf: "2026-12-06T10:00:00Z", plan: "Free",
    activity: { keywords: { total: 2, today: 1 }, private: { total: 44, today: 1 } },
    builderCredits: {}, models: [],
    titles: [{ title: "Example draft", savedAt: "2026-12-05T00:00:00Z", body: "private" }],
    sites: [{ name: "Site", domain: "example.test", urlCount: 4, payload: "private" }],
  };
  const normalized = await fetchLiveAccountActivity(env, row.id, async (url, options) => {
    assert.ok(url.endsWith("/studio_admin_account_activity_details_v1"));
    assert.deepEqual(JSON.parse(options.body), { p_user_id: row.id });
    assert.equal(options.headers["X-Studio-Admin-Directory-Key"], env.ADMIN_DIRECTORY_READ_KEY);
    return Response.json(input);
  });
  assert.deepEqual(normalized.activity.keywords, { total: 2, today: 1 });
  assert.deepEqual(normalized.activity.technicalAudits, { total: 0, today: 0 });
  assert.equal(normalized.activity.private, undefined);
  assert.equal(normalized.titles[0].body, undefined);
  assert.equal(normalized.sites[0].payload, undefined);
  await assert.rejects(fetchLiveAccountActivity(env, row.id, async () =>
    Response.json({ ...input, activity: { keywords: { total: 0, today: 1 } } })));
  let calls = 0;
  const worker = createAdminWorker(async (req) => req.headers.has("fixture-owner"), undefined, undefined, undefined,
    async (_env, id) => { calls++; assert.equal(id, row.id); return normalized; });
  const route = "https://admin.example/api/account-activity";
  assert.equal((await worker.fetch(new Request(route + "?id=" + row.id), env)).status, 403);
  const owner = { headers: { "fixture-owner": "1" } };
  assert.equal((await worker.fetch(new Request(route + "?id=bad", owner), env)).status, 400);
  assert.equal((await worker.fetch(new Request(route + "?id=" + row.id, { ...owner, method: "POST" }), env)).status, 405);
  const response = await worker.fetch(new Request(route + "?id=" + row.id, owner), env);
  assert.equal(response.headers.get("cache-control"), "private, no-store");
  assert.deepEqual(await response.json(), normalized);
  assert.equal(calls, 1);
});
