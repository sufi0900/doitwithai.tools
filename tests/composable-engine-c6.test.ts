import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  COMPOSABLE_PLAN_POLICIES,
  evaluateComposableCreditAccess,
  normalizeComposablePlanTier,
} from "../features/website-builder/composable/ai/credit-policy";
import {
  buildRateLimitHeaders,
  checkComposableRateLimit,
  resetComposableRateLimitStore,
} from "../features/website-builder/composable/ai/rate-limiter";

test("Free tier allows initial draft + unlimited manual/shortcut edits while gating paid LLM agent edits", () => {
  assert.equal(COMPOSABLE_PLAN_POLICIES.free.monthlyCredits, 0);
  assert.equal(COMPOSABLE_PLAN_POLICIES.pro_creator.monthlyCredits, 100);
  assert.equal(COMPOSABLE_PLAN_POLICIES.pro_plus.monthlyCredits, 400);

  const manual = evaluateComposableCreditAccess({
    planTier: "free",
    action: "manual_visual_edit",
    creditsUsedThisMonth: 0,
  });
  assert.equal(manual.allowed, true);
  assert.equal(manual.creditsRequired, 0);

  const shortcut = evaluateComposableCreditAccess({
    planTier: "free",
    action: "deterministic_shortcut",
    creditsUsedThisMonth: 0,
  });
  assert.equal(shortcut.allowed, true);
  assert.equal(shortcut.creditsRequired, 0);

  const firstDraft = evaluateComposableCreditAccess({
    planTier: "free",
    action: "prompt_to_site_generate",
    creditsUsedThisMonth: 0,
    freeInitialDraftsUsed: 0,
  });
  assert.equal(firstDraft.allowed, true);
  assert.equal(firstDraft.creditsRequired, 0);

  const secondDraft = evaluateComposableCreditAccess({
    planTier: "free",
    action: "prompt_to_site_generate",
    creditsUsedThisMonth: 0,
    freeInitialDraftsUsed: 1,
  });
  assert.equal(secondDraft.allowed, false);
  assert.equal(secondDraft.upgradeRecommended, true);

  const agentEdit = evaluateComposableCreditAccess({
    planTier: "free",
    action: "agent_section_edit",
    creditsUsedThisMonth: 0,
  });
  assert.equal(agentEdit.allowed, false);
  assert.equal(agentEdit.upgradeRecommended, true);
});

test("Pro Creator and Pro Plus enforce credit balances and pause-and-confirm safeguards", () => {
  assert.equal(normalizeComposablePlanTier("pro"), "pro_creator");
  assert.equal(normalizeComposablePlanTier("agency"), "pro_plus");
  assert.equal(normalizeComposablePlanTier("unknown"), "free");

  // Normal 1-credit edit on Pro Creator succeeds immediately
  const normal = evaluateComposableCreditAccess({
    planTier: "pro_creator",
    action: "agent_section_edit",
    creditsUsedThisMonth: 10,
  });
  assert.equal(normal.allowed, true);
  assert.equal(normal.remainingAfter, 89);
  assert.equal(normal.requiresConfirmation, false);

  // High-cost 3-credit full site generate triggers pause-and-confirm unless confirmed
  const highCostUnconfirmed = evaluateComposableCreditAccess({
    planTier: "pro_creator",
    action: "prompt_to_site_generate",
    creditsUsedThisMonth: 10,
    confirmedByUser: false,
  });
  assert.equal(highCostUnconfirmed.allowed, false);
  assert.equal(highCostUnconfirmed.requiresConfirmation, true);

  const highCostConfirmed = evaluateComposableCreditAccess({
    planTier: "pro_creator",
    action: "prompt_to_site_generate",
    creditsUsedThisMonth: 10,
    confirmedByUser: true,
  });
  assert.equal(highCostConfirmed.allowed, true);
  assert.equal(highCostConfirmed.remainingAfter, 87);

  // Low balance triggers pause-and-confirm
  const lowBalance = evaluateComposableCreditAccess({
    planTier: "pro_creator",
    action: "agent_section_edit",
    creditsUsedThisMonth: 92,
    confirmedByUser: false,
  });
  assert.equal(lowBalance.allowed, false);
  assert.equal(lowBalance.requiresConfirmation, true);

  // Exhausted balance blocks cleanly
  const exhausted = evaluateComposableCreditAccess({
    planTier: "pro_plus",
    action: "agent_multi_tool_batch",
    creditsUsedThisMonth: 399,
  });
  assert.equal(exhausted.allowed, false);
  assert.equal(exhausted.requiresConfirmation, false);
});

test("per-user sliding-window rate limiter blocks bursts and resets after window", () => {
  resetComposableRateLimitStore();
  const t0 = 1_700_000_000_000;

  for (let i = 0; i < 3; i += 1) {
    const res = checkComposableRateLimit("user-free-1", "free", t0 + i * 1000);
    assert.equal(res.allowed, true);
  }

  const blocked = checkComposableRateLimit("user-free-1", "free", t0 + 4000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds > 0);

  const headers = buildRateLimitHeaders(blocked);
  assert.equal(headers["X-RateLimit-Limit"], "3");
  assert.equal(headers["X-RateLimit-Remaining"], "0");
  assert.ok(Number(headers["Retry-After"]) > 0);

  // After 10-minute window passes, requests succeed again
  const recovered = checkComposableRateLimit(
    "user-free-1",
    "free",
    t0 + 10 * 60 * 1000 + 5000,
  );
  assert.equal(recovered.allowed, true);
});

test("Supabase credit ledger migration defines table, RLS policy, and atomic debit RPC", () => {
  const sqlPath = path.resolve(
    process.cwd(),
    "supabase/migrations/20261202_composable_ai_credits.sql",
  );
  const sql = fs.readFileSync(sqlPath, "utf8");
  assert.ok(sql.includes("composable_ai_credit_ledger"));
  assert.ok(sql.includes("enable row level security"));
  assert.ok(sql.includes("debit_composable_ai_credits"));
  assert.ok(sql.includes("pg_advisory_xact_lock"));
});
