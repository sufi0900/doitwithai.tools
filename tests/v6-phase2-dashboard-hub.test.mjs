import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("V6 Phase 2 Dashboard Hub exposes exactly 2 pathways and unified Draft/Published project store", () => {
  const store = read(
    "features/website-builder/dashboard/website-projects-store-v6.ts",
  );
  const hub = read(
    "features/website-builder/dashboard/WebsiteBuilderDashboardHubV6.tsx",
  );

  assert.ok(store.includes("export interface WebsiteProjectRecordV6"));
  assert.ok(store.includes("CURATED_TEMPLATES_V6"));
  assert.ok(store.includes("createTemplateDraftV6"));
  assert.ok(store.includes("createVisualDraftV6"));
  assert.ok(store.includes("publishWebsiteProjectV6"));
  assert.ok(store.includes('typeof window === "undefined"'));

  assert.ok(hub.includes('data-testid="v6-website-builder-dashboard-hub"'));
  assert.ok(hub.includes('data-testid="v6-pathway-templates"'));
  assert.ok(hub.includes('data-testid="v6-pathway-visual"'));
  assert.ok(hub.includes("/studio/website-builder/templates"));
  assert.ok(hub.includes("/studio/website-builder/new/visual"));
  assert.ok(!hub.includes("V4 Pro Studio"));
});
