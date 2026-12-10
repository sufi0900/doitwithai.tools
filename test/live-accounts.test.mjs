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
const v2Row = {
  ...row,
  plan: "Pro Creator",
  websitesCount: 2,
  brandProfilesCount: 1,
  articlesCount: 9,
  socialPostsCount: 6,
  llmCalls: 42,
};
const page = { accounts: [row], hasMore: false };
const v2Page = { accounts: [v2Row], hasMore: false, totalMatches: 1 };

test("account reads use v2 directory with separate credential and allowlist fields", async () => {
  const actual = await fetchLiveAccounts(env, 2, { search: "example", sort: "most_active" }, async (url, options) => {
    assert.equal(url, env.ADMIN_SUPABASE_URL + "/rest/v1/rpc/studio_admin_account_directory_v2");
    assert.equal(options.headers["X-Studio-Admin-Directory-Key"], env.ADMIN_DIRECTORY_READ_KEY);
    assert.equal(options.headers["X-Studio-Admin-Read-Key"], undefined);
    assert.equal(options.redirect, "manual");
    assert.deepEqual(JSON.parse(options.body), { p_page: 2, p_search: "example", p_sort: "most_active" });
    return Response.json({ accounts: [{ ...v2Row, raw_user_meta_data: { private: true } }], hasMore: false, totalMatches: 1 });
  });
  assert.deepEqual(actual, v2Page);
  await assert.rejects(fetchLiveAccounts({ ...env, ADMIN_DIRECTORY_READ_KEY: undefined }, 1,
    () => assert.fail("Missing account credential should block outbound request")));
});

test("account directory falls back to v1 when v2 RPC is not yet deployed", async () => {
  const calls = [];
  const actual = await fetchLiveAccounts(env, 2, async (url, options) => {
    calls.push(url);
    if (url.endsWith("/studio_admin_account_directory_v2")) {
      return new Response("Not Found", { status: 404 });
    }
    assert.deepEqual(JSON.parse(options.body), { p_page: 2 });
    return Response.json({ accounts: [{ ...row, raw_user_meta_data: { private: true } }], hasMore: false });
  });
  assert.equal(calls.length, 2);
  assert.deepEqual(actual, page);
});

test("live directory is owner-only, read-only, bounded, and supports search & sort", async () => {
  let calls = 0;
  const worker = createAdminWorker(async (request) => request.headers.has("fixture-owner"), undefined,
    () => assert.fail("Account data should never reach the logger"), async (_env, number, opts) => {
      calls++;
      assert.equal(number, 2);
      if (opts) assert.deepEqual(opts, { search: "alice", sort: "most_active" });
      return page;
    });
  const request = (path, options) => new Request("https://admin.example" + path, options);
  assert.equal((await worker.fetch(request("/api/accounts"), env)).status, 403);
  const owner = { headers: { "fixture-owner": "1" } };
  assert.equal((await worker.fetch(request("/api/accounts?page=0", owner), env)).status, 400);
  assert.equal((await worker.fetch(request("/api/accounts?sort=invalid", owner), env)).status, 400);
  assert.equal((await worker.fetch(request("/api/accounts", { ...owner, method: "POST" }), env)).status, 405);
  assert.equal((await worker.fetch(request("/api/accounts", owner), { ...env, ADMIN_DATA_MODE: "demo" })).status, 404);
  const response = await worker.fetch(request("/api/accounts?page=2&search=alice&sort=most_active", owner), env);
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

test("the account page shell and site API require an authenticated owner", async () => {
  const siteId = "12345678-abcd-4def-8abc-0123456789ab";
  const htmlPath = "https://admin.example/accounts/" + row.id;
  const worker = createAdminWorker(async (req) => req.headers.has("fixture-owner"),
    undefined, undefined, undefined, undefined, async (_env, id, site, pageNumber) => {
      assert.equal(id, row.id);
      assert.equal(site, siteId);
      assert.equal(pageNumber, 2);
      return { ok: true };
    });
  const settings = { ...env, ASSETS: { fetch(request) {
    assert.equal(new URL(request.url).pathname, "/");
    return new Response("private shell");
  } } };
  const owner = { headers: { "fixture-owner": "1" } };
  assert.equal((await worker.fetch(new Request(htmlPath), settings)).status, 403);
  const shell = await worker.fetch(new Request(htmlPath, owner), settings);
  assert.equal(await shell.text(), "private shell");
  assert.equal(shell.headers.get("Cache-Control"), "private, no-store");
  assert.equal(shell.headers.get("Link"), null);
  assert.equal((await worker.fetch(new Request(htmlPath, owner), { ...settings, ADMIN_DATA_MODE: "demo" })).status, 404);
  const api = "https://admin.example/api/account-page?id=" + row.id;
  assert.equal((await worker.fetch(new Request(api), settings)).status, 403);
  assert.equal((await worker.fetch(new Request(api + "&site=bad", owner), settings)).status, 400);
  const result = await worker.fetch(new Request(api + "&site=" + siteId + "&page=2", owner), settings);
  assert.equal(result.headers.get("Cache-Control"), "private, no-store");
  assert.deepEqual(await result.json(), { ok: true });
});

test("site responses validate v2 Brand Profiles, Social Posts, and enriched Articles while stripping raw payloads", async () => {
  const { fetchLiveAccountPage } = await import("../src/live-accounts.mjs");
  const siteId = "12345678-abcd-4def-8abc-0123456789ab";
  const date = "2026-12-05T00:00:00Z";
  const source = {
    profile: { name: "Test", email: null, metadata: "private" }, asOf: date, plan: "Pro Creator",
    workspaceSummary: { websites: 1, brandProfiles: 1, articles: 1, trashedArticles: 0, socialPosts: 1 },
    channels: [{ platform: "LinkedIn", studioDrafts: 1, writerCopies: 3, lastSavedAt: date, raw: "private" }],
    socialPosts: [{
      platform: "LinkedIn",
      title: "Why AI SEO workflows beat manual drafts",
      origin: "studio_draft",
      source: "ai",
      workspaceName: "Growth Brand",
      at: date,
      rawBody: "private",
    }],
    news: [{ title: "News story", status: "draft", at: date, body: "private" }],
    seo: [{ kind: "on-page", at: date, score: 87, report: "private" }],
    website: {
      id: siteId, name: "Growth Brand", domain: null, workspaceType: "brand_profile",
      niche: "B2B SaaS Marketing",
      socialProfiles: [{ platform: "LinkedIn", handle: "@growthbrand", secret: "drop" }],
      urls: 0, articles: 1, keywords: 1,
      onPageAudits: 0, technicalAudits: 0, backlinks: 0, outreach: 0, modelEntries: 2,
    },
    articles: [{
      title: "Article title", status: "written", wordCount: 2150, keyword: "ai seo workflow",
      workspaceName: "Growth Brand", workspaceType: "brand_profile", at: date, body: "private",
    }],
    keywords: [{ keyword: "topic", at: date, raw: "private" }],
  };
  const result = await fetchLiveAccountPage(env, row.id, siteId, 1, async (_url, options) => {
    assert.deepEqual(JSON.parse(options.body), { p_user_id: row.id, p_site_id: siteId, p_page: 1 });
    return Response.json(source);
  });
  assert.equal(result.plan, "Pro Creator");
  assert.equal(result.website.workspaceType, "brand_profile");
  assert.equal(result.website.niche, "B2B SaaS Marketing");
  assert.deepEqual(result.website.socialProfiles, [{ platform: "LinkedIn", handle: "@growthbrand" }]);
  assert.deepEqual(result.socialPosts, [{
    platform: "LinkedIn",
    title: "Why AI SEO workflows beat manual drafts",
    origin: "studio_draft",
    source: "ai",
    workspaceName: "Growth Brand",
    at: date,
  }]);
  assert.deepEqual(result.articles, [{
    title: "Article title", status: "written", wordCount: 2150, keyword: "ai seo workflow",
    workspaceName: "Growth Brand", workspaceType: "brand_profile", at: date,
  }]);
  assert.deepEqual(result.keywords, [{ keyword: "topic", at: date }]);
  assert.equal(result.profile.metadata, undefined);
  assert.equal(result.channels[0].raw, undefined);
  await assert.rejects(fetchLiveAccountPage(env, row.id, row.id, 1, async () => Response.json(source)));
});
