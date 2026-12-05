import assert from "node:assert/strict";
import test from "node:test";
import worker from "../src/worker.mjs";

function request(path, method = "GET", env = { ADMIN_DATA_MODE: "demo" }) {
  return worker.fetch(new Request("https://admin.example" + path, { method }), env);
}

test("the preview fails closed without explicit demo mode", async () => {
  for (const path of ["/", "/dashboard.mjs", "/api/overview"]) {
    assert.equal((await request(path, "GET", {})).status, 503);
    assert.equal((await request(path, "GET", { ADMIN_DATA_MODE: "production" })).status, 503);
  }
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
  const env = { ADMIN_DATA_MODE: "demo", ASSETS: { fetch: () => new Response("asset") } };
  for (const path of ["/", "/dashboard.css", "/dashboard.mjs"]) {
    const response = await request(path, "GET", env);
    assert.equal(await response.text(), "asset");
    assert.equal(response.headers.get("X-Robots-Tag"), "noindex, nofollow");
    assert.match(response.headers.get("Content-Security-Policy"), /frame-ancestors 'none'/);
  }
});
