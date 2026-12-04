import assert from "node:assert/strict";
import test from "node:test";
import { GET as getBillingQuota } from "../app/api/billing/quota/route";
import { POST as postAgent } from "../app/api/website-builder/composable/agent/route";
import { POST as postGenerate } from "../app/api/website-builder/composable/generate/route";
import { resetComposableRateLimitStore } from "../features/website-builder/composable/ai/rate-limiter";
import { getDemoComposableSiteDocument } from "../features/website-builder/composable/schema";

function jsonRequest(url: string, body: unknown, headers: Record<string, string> = {}) {
  return new Request(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-real-ip": "203.0.113.42",
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

test("POST /api/website-builder/composable/generate enforces Free allowance, confirmation, and rate limits", async () => {
  resetComposableRateLimitStore();

  // 1. First Free draft succeeds (0 credits) and emits RateLimit headers
  const firstDraft = await postGenerate(
    jsonRequest(
      "https://composable.example/api/website-builder/composable/generate",
      {
        prompt: "Build an AI SEO tools directory site called MetricPulse",
        deterministicOnly: true,
        planTier: "free",
        freeInitialDraftsUsed: 0,
      },
      { "x-real-ip": "198.51.100.10" },
    ),
  );
  assert.equal(firstDraft.status, 200);
  assert.ok(firstDraft.headers.get("X-RateLimit-Limit"));
  assert.ok(firstDraft.headers.get("Cache-Control")?.includes("no-store"));
  const firstJson = await firstDraft.json();
  assert.equal(firstJson.ok, true);
  assert.equal(firstJson.meta.creditsCost, 0);
  assert.ok(firstJson.site.pages.length >= 1);

  // 2. Second Free draft is gated with 402 + upgradeRecommended
  const secondDraft = await postGenerate(
    jsonRequest(
      "https://composable.example/api/website-builder/composable/generate",
      {
        prompt: "Build another AI SEO site called SecondSite",
        deterministicOnly: true,
        planTier: "free",
        freeInitialDraftsUsed: 1,
      },
      { "x-real-ip": "198.51.100.11" },
    ),
  );
  assert.equal(secondDraft.status, 402);
  const secondJson = await secondDraft.json();
  assert.equal(secondJson.code, "insufficient_credits");
  assert.equal(secondJson.upgradeRecommended, true);

  // 3. Pro Creator unconfirmed 3-credit generate pauses for confirmation (409)
  const unconfirmed = await postGenerate(
    jsonRequest(
      "https://composable.example/api/website-builder/composable/generate",
      {
        prompt: "Build a multi-page SaaS analytics product website for MetricPulse",
        deterministicOnly: true,
        planTier: "pro_creator",
        creditsUsedThisMonth: 10,
        confirmedByUser: false,
      },
      { "x-real-ip": "198.51.100.12" },
    ),
  );
  assert.equal(unconfirmed.status, 409);
  const unconfirmedJson = await unconfirmed.json();
  assert.equal(unconfirmedJson.requiresConfirmation, true);
  assert.equal(unconfirmedJson.creditsRequired, 3);

  // 4. Pro Creator confirmed 3-credit generate succeeds and returns debited remaining credits
  const confirmed = await postGenerate(
    jsonRequest(
      "https://composable.example/api/website-builder/composable/generate",
      {
        prompt: "Build a multi-page SaaS analytics product website for MetricPulse",
        deterministicOnly: true,
        planTier: "pro_creator",
        creditsUsedThisMonth: 10,
        confirmedByUser: true,
      },
      { "x-real-ip": "198.51.100.13" },
    ),
  );
  assert.equal(confirmed.status, 200);
  const confirmedJson = await confirmed.json();
  assert.equal(confirmedJson.meta.creditsCost, 3);
  assert.equal(confirmedJson.meta.remainingCredits, 87);

  // 5. Burst rate-limiter blocks excessive Free requests with 429 + Retry-After
  for (let i = 0; i < 3; i++) {
    const okRes = await postGenerate(
      jsonRequest(
        "https://composable.example/api/website-builder/composable/generate",
        {
          prompt: "Build a focused SEO checklist landing page",
          deterministicOnly: true,
          planTier: "free",
          freeInitialDraftsUsed: 0,
        },
        { "x-real-ip": "198.51.100.99" },
      ),
    );
    assert.equal(okRes.status, 200);
  }
  const rateLimited = await postGenerate(
    jsonRequest(
      "https://composable.example/api/website-builder/composable/generate",
      {
        prompt: "Build a focused SEO checklist landing page",
        deterministicOnly: true,
        planTier: "free",
        freeInitialDraftsUsed: 0,
      },
      { "x-real-ip": "198.51.100.99" },
    ),
  );
  assert.equal(rateLimited.status, 429);
  assert.ok(Number(rateLimited.headers.get("Retry-After")) > 0);
});

test("POST /api/website-builder/composable/agent keeps 0-token shortcuts free on Free plan while gating LLM edits", async () => {
  resetComposableRateLimitStore();
  const site = getDemoComposableSiteDocument();

  // 0-token deterministic shortcut works unconditionally even on Free tier with 0 credits
  const shortcutRes = await postAgent(
    jsonRequest(
      "https://composable.example/api/website-builder/composable/agent",
      {
        instruction: "switch to dark mode",
        site,
        activePageSlug: "home",
        planTier: "free",
      },
      { "x-real-ip": "198.51.100.55" },
    ),
  );
  assert.equal(shortcutRes.status, 200);
  const shortcutJson = await shortcutRes.json();
  assert.equal(shortcutJson.ok, true);
  assert.equal(shortcutJson.meta.source, "deterministic-shortcut");
  assert.equal(shortcutJson.meta.creditsCost, 0);
  assert.equal(shortcutJson.site.theme.mode, "dark");

  // Paid LLM instruction on Free tier returns 402 Upgrade required
  const paidBlocked = await postAgent(
    jsonRequest(
      "https://composable.example/api/website-builder/composable/agent",
      {
        instruction: "Rewrite our entire hero value proposition specifically for enterprise fintech CFOs",
        site,
        activePageSlug: "home",
        planTier: "free",
        deterministicOnly: true,
      },
      { "x-real-ip": "198.51.100.56" },
    ),
  );
  assert.equal(paidBlocked.status, 402);
  const blockedJson = await paidBlocked.json();
  assert.equal(blockedJson.code, "insufficient_credits");
  assert.equal(blockedJson.upgradeRecommended, true);
});

test("GET /api/billing/quota exposes unified composableCredits policy", async () => {
  const response = await getBillingQuota(
    new Request("https://composable.example/api/billing/quota?tier=pro_creator"),
  );
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.tier, "pro_creator");
  assert.ok(data.composableCredits);
  assert.equal(data.composableCredits.actionCosts.prompt_to_site_generate, 3);
  assert.equal(data.composableCredits.actionCosts.deterministic_shortcut, 0);
});
