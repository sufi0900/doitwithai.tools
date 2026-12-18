import assert from "node:assert/strict";
import test from "node:test";
import {
  encryptProviderKeySecret,
  fetchLiveMonetizationOverview,
  setLiveUserPlan,
  adjustLiveUserQuota,
  deleteLiveUser,
  saveLiveAiKey,
  toggleLiveAiKey,
} from "../src/live-monetization.mjs";
import { createAdminWorker } from "../src/worker.mjs";

const validEnv = {
  ADMIN_DATA_MODE: "live",
  ADMIN_HOST: "admin.doitwithai.tools",
  ACCESS_TEAM_URL: "https://doitwithai.cloudflareaccess.com",
  ACCESS_AUDIENCE: "b".repeat(64),
  ACCESS_OWNER_EMAIL: "owner@doitwithai.tools",
  ADMIN_SUPABASE_URL: "https://xsxrriejjnxjkbffwdxh.supabase.co",
  ADMIN_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test_key_12345",
  ADMIN_DIRECTORY_READ_KEY: "a".repeat(64),
  STUDIO_KEY_VAULT_SECRET: "super-strong-vault-secret-2026",
};

const sampleUuid = "11111111-2222-3333-4444-555555555555";

test("encryptProviderKeySecret produces a valid v1 AES-256-GCM envelope and decrypts cleanly", async () => {
  const plaintext = "AIzaSy-test-key-value-999";
  const envelope = await encryptProviderKeySecret(plaintext, validEnv.STUDIO_KEY_VAULT_SECRET);
  assert.match(envelope, /^v1:[A-Za-z0-9+/=]+:[A-Za-z0-9+/=]+$/);

  const [, ivB64, cipherB64] = envelope.split(":");
  const iv = Uint8Array.from(atob(ivB64), (c) => c.charCodeAt(0));
  const cipher = Uint8Array.from(atob(cipherB64), (c) => c.charCodeAt(0));
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(validEnv.STUDIO_KEY_VAULT_SECRET));
  const key = await crypto.subtle.importKey("raw", digest, { name: "AES-GCM" }, false, ["decrypt"]);
  const decrypted = new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, cipher));
  assert.equal(decrypted, plaintext);
});

test("fetchLiveMonetizationOverview degrades gracefully when migration is not applied (404)", async () => {
  const result = await fetchLiveMonetizationOverview(validEnv, async () => new Response("Not Found", { status: 404 }));
  assert.equal(result.configured, false);
  assert.equal(result.migrationRequired, true);
  assert.deepEqual(result.aiKeys, []);
});

test("setLiveUserPlan and adjustLiveUserQuota validate inputs and forward X-Studio-Admin-Directory-Key", async () => {
  const calls = [];
  const mockFetch = async (url, init) => {
    calls.push({ url, headers: init.headers, body: JSON.parse(init.body) });
    return Response.json({ ok: true });
  };

  await setLiveUserPlan(validEnv, { userId: sampleUuid, planTier: "unlimited", note: "Founder testing" }, mockFetch);
  await adjustLiveUserQuota(validEnv, { userId: sampleUuid, resetMonthly: true, bonusArticles: 5, bonusVisuals: 15 }, mockFetch);

  assert.equal(calls.length, 2);
  assert.match(calls[0].url, /\/rest\/v1\/rpc\/studio_admin_set_user_plan_v1$/);
  assert.equal(calls[0].headers["X-Studio-Admin-Directory-Key"], validEnv.ADMIN_DIRECTORY_READ_KEY);
  assert.equal(calls[0].body.p_plan_tier, "unlimited");
  assert.match(calls[1].url, /\/rest\/v1\/rpc\/studio_admin_adjust_user_quota_v1$/);
  assert.equal(calls[1].body.p_bonus_articles, 5);

  await assert.rejects(() => setLiveUserPlan(validEnv, { userId: "not-a-uuid", planTier: "pro" }, mockFetch));
  await assert.rejects(() => setLiveUserPlan(validEnv, { userId: sampleUuid, planTier: "enterprise_fake" }, mockFetch));
});

test("saveLiveAiKey encrypts API key before sending to Supabase RPC and toggleLiveAiKey validates status", async () => {
  const calls = [];
  const mockFetch = async (url, init) => {
    calls.push({ url, body: JSON.parse(init.body) });
    return Response.json({ ok: true, id: sampleUuid, status: "active" });
  };

  await saveLiveAiKey(
    validEnv,
    { provider: "gemini", lane: "paid_lane", label: "Gemini Paid #1", apiKey: "AIzaSy-secret-key-1234", priority: 5 },
    mockFetch,
  );
  await toggleLiveAiKey(validEnv, { keyId: sampleUuid, status: "paused" }, mockFetch);

  assert.equal(calls.length, 2);
  assert.match(calls[0].body.p_encrypted_secret, /^v1:/);
  assert.ok(!calls[0].body.p_encrypted_secret.includes("AIzaSy-secret-key-1234"));
  assert.equal(calls[1].body.p_status, "paused");
});

test("Worker enforces owner access and input validation on /api/monetization/* routes", async () => {
  const worker = createAdminWorker(
    async () => true,
    async () => ({}),
    () => {},
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    {
      loadOverview: async () => ({ configured: true, tiers: { pro: 2 } }),
      loadUserBilling: async () => ({ userId: sampleUuid, entitlement: { planTier: "pro" } }),
      setPlan: async (_env, body) => ({ ok: true, tier: body.planTier }),
      adjustQuota: async () => ({ ok: true }),
      deleteUser: async (_env, body) => ({ ok: true, userId: body.userId, clearDomainUsage: body.clearDomainUsage !== false }),
      saveAiKey: async () => ({ ok: true, id: sampleUuid }),
      toggleAiKey: async () => ({ ok: true, status: "paused" }),
    },
  );

  const okOverview = await worker.fetch(new Request("https://admin.doitwithai.tools/api/monetization/overview"), validEnv);
  assert.equal(okOverview.status, 200);

  const badPlan = await worker.fetch(
    new Request("https://admin.doitwithai.tools/api/monetization/set-plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: sampleUuid, planTier: "invalid_tier" }),
    }),
    validEnv,
  );
  assert.equal(badPlan.status, 400);

  const okPlan = await worker.fetch(
    new Request("https://admin.doitwithai.tools/api/monetization/set-plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: sampleUuid, planTier: "pro" }),
    }),
    validEnv,
  );
  assert.equal(okPlan.status, 200);
  assert.deepEqual(await okPlan.json(), { ok: true, tier: "pro" });

  const badDelete = await worker.fetch(
    new Request("https://admin.doitwithai.tools/api/monetization/delete-user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: sampleUuid, confirm: "nope" }),
    }),
    validEnv,
  );
  assert.equal(badDelete.status, 400);

  const okDelete = await worker.fetch(
    new Request("https://admin.doitwithai.tools/api/monetization/delete-user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: sampleUuid, confirm: "DELETE", clearDomainUsage: true }),
    }),
    validEnv,
  );
  assert.equal(okDelete.status, 200);
  assert.deepEqual(await okDelete.json(), { ok: true, userId: sampleUuid, clearDomainUsage: true });
});

test("deleteLiveUser validates UUID and forwards X-Studio-Admin-Directory-Key", async () => {
  const calls = [];
  const mockFetch = async (url, init) => {
    calls.push({ url, headers: init.headers, body: JSON.parse(init.body) });
    return Response.json({ ok: true, deletedUserId: sampleUuid });
  };

  await deleteLiveUser(validEnv, { userId: sampleUuid, clearDomainUsage: true, cancelCreemSub: false }, mockFetch);
  assert.equal(calls.length, 1);
  assert.match(calls[0].url, /\/rest\/v1\/rpc\/studio_admin_delete_user_v1$/);
  assert.equal(calls[0].headers["X-Studio-Admin-Directory-Key"], validEnv.ADMIN_DIRECTORY_READ_KEY);
  assert.deepEqual(calls[0].body, {
    p_target_user_id: sampleUuid,
    p_clear_domain_usage: true,
  });

  await assert.rejects(() => deleteLiveUser(validEnv, { userId: "bad-uuid" }, mockFetch));
});
