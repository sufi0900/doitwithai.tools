import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("Phase V3.1 Pillar 1: seo-audit-history.ts exports StudioAnalyzerControlProps, Auto-Restore, deleteLocalAuditSnapshot, and cloud sync", () => {
  const store = read("lib/studio/seo-audit-history.ts");
  assert.ok(store.includes("export interface StudioAnalyzerControlProps"));
  assert.ok(store.includes("export function readLocalAuditHistory"));
  assert.ok(store.includes("export function saveLocalAuditSnapshot"));
  assert.ok(store.includes("export function deleteLocalAuditSnapshot"));
  assert.ok(store.includes("await browserAccounts()"));
  assert.ok(store.includes("FREE_VISIBLE_HISTORY_CARDS = 5"));
});

test("Phase V3.1 Pillar 1: StudioOnPageV3Workspace uses a single Sitemap Combobox, single Analyze Page CTA, hidden AnalyzerClient input card, and contextual Re-Audit Live", () => {
  const ui = read("features/studio/StudioOnPageV3Workspace.tsx");
  assert.ok(ui.includes('import AnalyzerClient from "@/features/on-page-analyzer/AnalyzerClient"'));
  assert.ok(ui.includes("hideInputCard: true"));
  assert.ok(ui.includes("studioControl={studioControl}"));
  assert.ok(ui.includes("Analyze Page"));
  assert.ok(ui.includes('data-testid="active-audit-context-bar"'));
  assert.ok(ui.includes("Re-Audit Live"));
  assert.ok(ui.includes("handleRemoveHistoryCard"));
  assert.ok(ui.includes("StudioUpgradeBlurOverlay"));
});

test("Phase V3.1 Pillar 1: on-page-v2 API forbids returning unchanged titles/descriptions verbatim", () => {
  const api = read("app/api/studio/on-page-v2/route.ts");
  assert.ok(api.includes("NEVER return currentTitle, currentMetaDescription, or currentH1 verbatim"));
});
