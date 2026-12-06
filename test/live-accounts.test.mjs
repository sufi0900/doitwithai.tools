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
