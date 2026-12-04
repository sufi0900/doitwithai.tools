import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("Phase W1: section-schema.ts defines all 4 tool modes, nested navbar dropdowns, and global/local payment methods", () => {
  const schema = read("lib/website-builder/section-schema.ts");
  assert.ok(schema.includes('"built-in"'));
  assert.ok(schema.includes('"custom-approved"'));
  assert.ok(schema.includes('"external-directory"'));
  assert.ok(schema.includes('"storefront-product"'));
  assert.ok(schema.includes("NavbarDropdownChild"));
  assert.ok(schema.includes('"whatsapp-order"'));
  assert.ok(schema.includes('"local-bank-transfer"'));
  assert.ok(schema.includes("BuilderBlogPostRecord"));
});

test("Phase W1: preset-registry.ts removes portfolio leakage and provides section reorder/toggle helpers", () => {
  const preset = read("lib/website-builder/preset-registry.ts");
  assert.ok(preset.includes("export function createDefaultMultiToolBlueprint"));
  assert.ok(preset.includes("export function reorderSiteSections"));
  assert.ok(preset.includes("export function toggleSiteSection"));
  assert.ok(!preset.includes("Profile portrait"));
  assert.ok(!preset.includes("Save this portfolio"));
});

test("Phase W1: Supabase migration creates JSON template catalog, builder_site_posts, and custom tool submission queue with RLS", () => {
  const sql = read("supabase/migrations/20261206_website_builder_modular_engine.sql");
  assert.ok(sql.includes("create table if not exists public.builder_templates"));
  assert.ok(sql.includes("create table if not exists public.builder_block_presets"));
  assert.ok(sql.includes("create table if not exists public.builder_site_posts"));
  assert.ok(sql.includes("create table if not exists public.builder_custom_tool_submissions"));
  assert.ok(sql.includes("enable row level security"));
});

test("Phase W1: Stakeholder master plan documentation exists in docs/", () => {
  const doc = read("docs/AI_WEBSITE_BUILDER_MODULAR_ENGINE_MASTER_PLAN.md");
  assert.ok(doc.includes("Zero-Bloat Scaling Architecture"));
  assert.ok(doc.includes("Intent A"));
  assert.ok(doc.includes("Intent D"));
  assert.ok(doc.includes("builder_site_posts"));
});
