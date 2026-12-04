import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("Phase V3.2 Pillar 1: seo-audit-history.ts stores rich Ahrefs card metrics (wordCount, internalLinksCount, missingLinksCount, schemaCount)", () => {
  const store = read("lib/studio/seo-audit-history.ts");
  assert.ok(store.includes("export interface StudioAnalyzerControlProps"));
  assert.ok(store.includes("wordCount?: number"));
  assert.ok(store.includes("internalLinksCount?: number"));
  assert.ok(store.includes("missingLinksCount?: number"));
  assert.ok(store.includes("schemaCount?: number"));
  assert.ok(store.includes("export function deleteLocalAuditSnapshot"));
});

test("Phase V3.2 Pillar 1: StudioOnPageV3Workspace renders Ahrefs horizontal card, semicircular Health Arc, overflow-visible single scroll, and clean underline tabs", () => {
  const ui = read("features/studio/StudioOnPageV3Workspace.tsx");
  assert.ok(ui.includes("function AhrefsHealthArc"));
  assert.ok(ui.includes("overflow-visible"));
  assert.ok(ui.includes("On-Page Audit"));
  assert.ok(ui.includes("Sitemap Links &amp; AI Rewrites"));
  assert.ok(ui.includes("Page-Type-Safe Metadata &amp; GEO Rewrite Diff"));
  assert.ok(ui.includes("Missing Sitemap Internal Link Opportunities"));
  assert.ok(ui.includes("hideInputCard: true"));
  assert.ok(ui.includes("Re-Audit Live"));
});

test("Phase V3.2 Pillar 1: on-page-v2 API forbids returning unchanged titles/descriptions verbatim", () => {
  const api = read("app/api/studio/on-page-v2/route.ts");
  assert.ok(api.includes("NEVER return currentTitle, currentMetaDescription, or currentH1 verbatim"));
});
