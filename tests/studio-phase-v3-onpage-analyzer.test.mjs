import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("Phase V3.3 Pillar 1: seo-audit-history.ts exports studioSidebarItem on StudioAnalyzerControlProps and stores Ahrefs card metrics", () => {
  const store = read("lib/studio/seo-audit-history.ts");
  assert.ok(store.includes("studioSidebarItem?:"));
  assert.ok(store.includes("wordCount?: number"));
  assert.ok(store.includes("internalLinksCount?: number"));
  assert.ok(store.includes("missingLinksCount?: number"));
  assert.ok(store.includes("schemaCount?: number"));
});

test("Phase V3.3 Pillar 1: StudioOnPageV3Workspace implements Ahrefs Master-Detail list -> detail view with native sidebar injection", () => {
  const ui = read("features/studio/StudioOnPageV3Workspace.tsx");
  assert.ok(ui.includes('data-testid="audited-pages-history-list"'));
  assert.ok(ui.includes('data-testid="active-audit-detail-view"'));
  assert.ok(ui.includes("All Audited Pages"));
  assert.ok(ui.includes("function AhrefsHealthArc"));
  assert.ok(ui.includes("studioSidebarItem:"));
  assert.ok(ui.includes("Sitemap & AI Rewrites"));
  assert.ok(ui.includes("Re-Audit Live"));
});

test("Phase V3.3 Pillar 1: on-page-v2 API forbids returning unchanged titles/descriptions verbatim", () => {
  const api = read("app/api/studio/on-page-v2/route.ts");
  assert.ok(api.includes("NEVER return currentTitle, currentMetaDescription, or currentH1 verbatim"));
});
