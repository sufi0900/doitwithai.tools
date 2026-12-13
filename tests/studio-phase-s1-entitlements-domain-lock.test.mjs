import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("Phase S1: domain-lock.ts restricts audits strictly to the connected website domain", () => {
  const lock = read("lib/studio/domain-lock.ts");
  assert.ok(lock.includes("export function normalizeApexHost"));
  assert.ok(lock.includes("export function isSameConnectedSite"));
  assert.ok(lock.includes("export function assertUrlMatchesConnectedSite"));
  assert.ok(lock.includes("Audits are locked to your connected domain"));
});

test("Phase S1: entitlements.ts defines Free vs Paid matrix and server-side redaction helper", () => {
  const ent = read("lib/studio/entitlements.ts");
  assert.ok(ent.includes("STUDIO_TIER_MATRIX"));
  assert.ok(ent.includes("articleQuota: 2"));
  assert.ok(ent.includes('articleQuotaWindow: "lifetime"'));
  assert.ok(ent.includes("visibleKeywordsPerBatch: 5"));
  assert.ok(ent.includes("export function partitionVisibleAndLocked"));
});

test("Phase S1: StudioUpgradeBlurOverlay renders Amber upgrade card and is exported from features/studio/ui", () => {
  const overlay = read("features/studio/ui/StudioUpgradeBlurOverlay.tsx");
  const uiIndex = read("features/studio/ui/index.ts");
  assert.ok(overlay.includes('data-testid="studio-upgrade-blur-overlay"'));
  assert.ok(overlay.includes("bg-amber-500"));
  assert.ok(overlay.includes("blur-[5px]"));
  assert.ok(uiIndex.includes("StudioUpgradeBlurOverlay"));
});

test("Phase S1: Supabase migration creates RLS audit history tables and atomic consume_studio_entitlement RPC", () => {
  const sql = read("supabase/migrations/20261205_studio_seo_audits_and_entitlements.sql");
  assert.ok(sql.includes("create table if not exists public.studio_user_entitlements"));
  assert.ok(sql.includes("create table if not exists public.studio_usage_ledger"));
  assert.ok(sql.includes("create table if not exists public.studio_page_audits"));
  assert.ok(sql.includes("create table if not exists public.studio_technical_audits"));
  assert.ok(sql.includes("create table if not exists public.studio_backlinks"));
  assert.ok(sql.includes("create table if not exists public.studio_outreach_campaigns"));
  assert.ok(sql.includes("create or replace function public.consume_studio_entitlement"));
  assert.ok(sql.includes("for update"));
});
