import assert from "node:assert/strict";
import test from "node:test";
import { exportJWK, generateKeyPair, SignJWT } from "jose";
import { createAccessVerifier } from "../src/access.mjs";
import worker, { createAdminWorker } from "../src/worker.mjs";

const env = {
  ADMIN_DATA_MODE: "demo",
  ADMIN_HOST: "admin.example",
  ACCESS_TEAM_URL: "https://studio-test.cloudflareaccess.com",
  ACCESS_AUDIENCE: "a".repeat(64),
  ACCESS_OWNER_EMAIL: "Owner@studio.test",
  ASSETS: { fetch: () => new Response("dashboard asset") },
};
const { publicKey, privateKey } = await generateKeyPair("RS256", { extractable: true });
const key = { ...await exportJWK(publicKey), kid: "test-key", alg: "RS256", use: "sig" };

function sign(claims, signer = privateKey) {
  const now = Math.floor(Date.now() / 1000);
  return new SignJWT({
    sub: "verified-owner",
    email: "owner@studio.test",
    iss: env.ACCESS_TEAM_URL,
    aud: [env.ACCESS_AUDIENCE],
    exp: now + 300,
    type: "app",
    ...claims,
  }).setProtectedHeader({ alg: "RS256", kid: "test-key" }).sign(signer);
}

const vault = createAdminWorker(createAccessVerifier(async (url) => {
  assert.equal(String(url), env.ACCESS_TEAM_URL + "/cdn-cgi/access/certs");
  return Response.json({ keys: [key] });
}));

function request(path, token, origin = "https://admin.example") {
  const headers = token ? { "Cf-Access-Jwt-Assertion": token } : {};
  return new Request(origin + path, { headers });
}

test("hosted Worker stays disabled until a supported mode and valid Access settings are present", async () => {
  for (const bindings of [{}, { ...env, ACCESS_TEAM_URL: "https://example.org" }, { ...env, ADMIN_DATA_MODE: "unsupported" }]) {
    const response = await worker.fetch(request("/api/overview"), bindings);
    assert.equal(response.status, 503);
    assert.equal(response.headers.get("Cache-Control"), "private, no-store");
  }
});

test("HTML, assets, and API require the signed application token on the admin origin", async () => {
  const ownerToken = await sign();
  for (const path of ["/", "/dashboard.css", "/dashboard.mjs", "/api/overview"]) {
    const denied = await vault.fetch(request(path), env);
    assert.equal(denied.status, 403);
    assert.equal((await vault.fetch(request(path, ownerToken, "https://alternate.example"), env)).status, 403);
    const response = await vault.fetch(request(path, ownerToken), env);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("Cache-Control"), "private, no-store");
    if (path === "/api/overview") assert.equal((await response.json()).mode, "demo");
  }

  const spoof = new Request("https://admin.example/api/overview", {
    headers: { "Cf-Access-Authenticated-User-Email": "owner@studio.test" },
  });
  assert.equal((await vault.fetch(spoof, env)).status, 403);
});

test("other identities, invalid claims, and forged signatures cannot read the dashboard", async () => {
  const otherKey = (await generateKeyPair("RS256")).privateKey;
  const now = Math.floor(Date.now() / 1000);
  const tokens = await Promise.all([
    sign({ email: "other@studio.test" }),
    sign({ iss: "https://other-team.cloudflareaccess.com" }),
    sign({ aud: ["b".repeat(64)] }),
    sign({ exp: now - 1 }),
    sign({ nbf: now + 300 }),
    sign({ exp: undefined }),
    sign({ sub: "" }),
    sign({ type: "org" }),
    sign({}, otherKey),
  ]);
  for (const token of [...tokens, "invalid-token"]) {
    assert.equal((await vault.fetch(request("/api/overview", token), env)).status, 403);
  }
});

test("the hosted Worker denies access when the key service is unavailable", async () => {
  const offlineWorker = createAdminWorker(createAccessVerifier(async () => {
    throw new Error("JWKS endpoint unavailable");
  }));
  const result = await offlineWorker.fetch(request("/api/overview", await sign()), env);
  assert.equal(result.status, 403);
  assert.deepEqual(await result.json(), { error: "Owner access required." });
});

test("initial metrics preload is limited to the authenticated live dashboard document", async () => {
  const live = { ...env, ADMIN_DATA_MODE: "live" };
  const owner = await sign();
  const withoutPreload = [
    [request("/"), live],
    [request("/", owner, "https://alternate.example"), live],
    [request("/", await sign({ email: "other@studio.test" })), live],
    [request("/", owner), env],
    [request("/dashboard.mjs", owner), live],
    [new Request("https://admin.example/", { method: "HEAD", headers: { "Cf-Access-Jwt-Assertion": owner } }), live],
    [request("/", owner), { ...live, ASSETS: { fetch: () => new Response(null, { status: 404 }) } }],
  ];
  for (const [req, bindings] of withoutPreload) {
    const response = await vault.fetch(req, bindings);
    assert.equal(response.headers.get("Link"), null);
  }
  const response = await vault.fetch(request("/", owner), live);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Cache-Control"), "private, no-store");
  assert.equal(response.headers.get("Link"), '</api/overview?days=7>; rel=preload; as=fetch; crossorigin=anonymous');
});
