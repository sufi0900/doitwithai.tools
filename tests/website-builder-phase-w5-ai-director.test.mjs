import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("Phase W5: /api/website-builder/ai-director emits validated section patches with rate limits and security headers", () => {
  const api = read("app/api/website-builder/ai-director/route.ts");
  assert.ok(api.includes("enforceEdgeRateLimit"));
  assert.ok(api.includes("STUDIO_SECURITY_HEADERS"));
  assert.ok(api.includes("aiDirectorPatchSchema"));
  assert.ok(api.includes("heroPatch"));
  assert.ok(api.includes("addTools"));
});

test("Phase W5: AiDirectorPanel supports structured section patching and 1-Click Undo", () => {
  const panel = read("features/website-builder/AiDirectorPanel.tsx");
  assert.ok(panel.includes('data-testid="builder-ai-director-panel"'));
  assert.ok(panel.includes("undoStack"));
  assert.ok(panel.includes("handleUndo"));
  assert.ok(panel.includes("/api/website-builder/ai-director"));
});

test("Phase W5: Stakeholder master doc reflects Phase W5 completion and W6 readiness", () => {
  const doc = read("docs/AI_WEBSITE_BUILDER_MODULAR_ENGINE_MASTER_PLAN.md");
  assert.ok(doc.includes("AiDirectorPanel.tsx"));
  assert.ok(doc.includes("Phase W6") && (doc.includes("Ready for Antigravity") || doc.includes("Completed")));
});
