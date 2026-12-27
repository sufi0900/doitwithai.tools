import assert from "node:assert/strict";
import test from "node:test";
import { exportJWK, generateKeyPair, SignJWT } from "jose";
import { createAccessVerifier } from "../src/access.mjs";
import worker from "../src/local-worker.mjs";
import { createAdminWorker } from "../src/worker.mjs";

function request(path, method = "GET", env = {}) {
  return worker.fetch(new Request("http://127.0.0.1" + path, { method }), env);
}

test("the local demo refuses non-loopback hostnames", async () => {
  const response = await worker.fetch(new Request("https://admin.example/api/overview"), {});
  assert.equal(response.status, 403);
});

test("returns consistent totals for all supported ranges", async () => {
  let previousTotal = 0;
  for (const days of [7, 14, 30]) {
    const response = await request("/api/overview?days=" + days);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("Cache-Control"), "private, no-store");
    const result = await response.json();
    assert.equal(result.mode, "demo");
    assert.equal(result.activity.length, days);
    assert.equal(result.activity.at(-1).date, result.datasetDate);
    assert.equal(result.totals.signInsToday, result.activity.at(-1).signIns);
    assert.equal(result.totals.signupsToday, result.accounts.filter((user) => user.joined === result.datasetDate).length);
    assert.equal(result.totals.paidAccounts, result.accounts.filter((user) => user.access === "Paid").length);
    assert.equal(result.totals.toolRuns, result.tools.reduce((total, tool) => total + tool.runs, 0));
    assert.ok(result.totals.toolRuns > previousTotal);
    assert.ok(result.accounts.every((user) => user.emailHost.endsWith(".test") && !Object.hasOwn(user, "email")));
    previousTotal = result.totals.toolRuns;
  }
});

test("rejects unsupported dates, writes, and unknown routes", async () => {
  assert.equal((await request("/api/overview?days=365")).status, 400);
  const write = await request("/api/overview", "POST");
  assert.equal(write.status, 405);
  assert.equal(write.headers.get("Allow"), "GET");
  assert.equal((await request("/api/entitlements")).status, 404);
  assert.equal((await request("/test/worker.test.mjs")).status, 404);
});

test("all dashboard assets go through the Worker and receive private headers", async () => {
  const env = { ASSETS: { fetch: () => new Response("asset") } };
  for (const path of ["/", "/dashboard.css", "/dashboard.mjs", "/founder-hub.css", "/founder-hub.mjs", "/founder-hub/core.json", "/portfolio-hub.mjs", "/portfolio-hub/data.json"]) {
    const response = await request(path, "GET", env);
    assert.equal(await response.text(), "asset");
    assert.equal(response.headers.get("X-Robots-Tag"), "noindex, nofollow");
    assert.match(response.headers.get("Content-Security-Policy"), /frame-ancestors 'none'/);
  }
});

test("Founder Hub assets require authenticated owner Access JWT and return 403 unauthenticated", async () => {
  const { publicKey, privateKey } = await generateKeyPair("RS256", { extractable: true });
  const jwk = { ...await exportJWK(publicKey), kid: "fh-key", alg: "RS256", use: "sig" };
  const adminEnv = {
    ADMIN_DATA_MODE: "demo",
    ADMIN_HOST: "admin.example",
    ACCESS_TEAM_URL: "https://studio-test.cloudflareaccess.com",
    ACCESS_AUDIENCE: "b".repeat(64),
    ACCESS_OWNER_EMAIL: "owner@studio.test",
    ASSETS: { fetch: () => new Response("founder asset") },
  };
  const guarded = createAdminWorker(createAccessVerifier(async () => Response.json({ keys: [jwk] })));
  const ownerJwt = await new SignJWT({
    sub: "owner-1",
    email: "owner@studio.test",
    iss: adminEnv.ACCESS_TEAM_URL,
    aud: [adminEnv.ACCESS_AUDIENCE],
    exp: Math.floor(Date.now() / 1000) + 300,
    type: "app",
  }).setProtectedHeader({ alg: "RS256", kid: "fh-key" }).sign(privateKey);

  for (const path of [
    "/founder-hub.css",
    "/founder-hub.mjs",
    "/founder-hub/core.json",
    "/founder-hub/pinterest-growth.json",
    "/founder-hub/contentgrit.json",
    "/founder-hub/contentgrit/v8-agency-os.md",
    "/founder-hub/workbook-core.json",
    "/founder-hub/workbook-large.json",
    "/portfolio-hub.mjs",
    "/portfolio-hub/data.json",
  ]) {
    const blocked = await guarded.fetch(new Request("https://admin.example" + path), adminEnv);
    assert.equal(blocked.status, 403);

    const allowed = await guarded.fetch(
      new Request("https://admin.example" + path, {
        headers: { "Cf-Access-Jwt-Assertion": ownerJwt },
      }),
      adminEnv,
    );
    assert.equal(allowed.status, 200);
    assert.equal(await allowed.text(), "founder asset");
    assert.equal(allowed.headers.get("X-Robots-Tag"), "noindex, nofollow");
  }
});
