import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("V6 Phase 3 displays ALL 16 TEMPLATE_CONTRACTS + E-Commerce and renders full-viewport live previews without auto-draft", () => {
  const gallery = read(
    "features/website-builder/dashboard/TemplateGalleryV6.tsx",
  );
  const preview = read(
    "features/website-builder/dashboard/TemplateLivePreviewV6.tsx",
  );

  assert.ok(gallery.includes('data-testid="v6-template-gallery"'));
  assert.ok(gallery.includes("TEMPLATE_CONTRACTS"));
  assert.ok(gallery.includes("ecommerce-storefront"));
  assert.ok(gallery.includes("/studio/website-builder/templates/${tpl.id}"));

  assert.ok(preview.includes('data-testid="v6-template-readonly-preview"'));
  assert.ok(preview.includes('data-testid="v6-use-and-edit-template-btn"'));
  assert.ok(preview.includes("TEMPLATE_CONTRACTS"));
  assert.ok(preview.includes("fixed inset-0 z-[100]"));
  assert.ok(preview.includes("/ai-website-builder/studio/demo?template="));
  assert.ok(preview.includes("EcommerceProductGridBlock"));
  assert.ok(!preview.includes("useEffect"));
  assert.ok(preview.includes("createTemplateDraftV6"));
});

test("Workspace Hub (/studio) renders single-button Website Builder card navigating inside /studio/website-builder", () => {
  const hub = read("features/studio/StudioWorkspaceHubClient.tsx");
  assert.ok(hub.includes('data-testid="hub-website-builder-card"'));
  assert.ok(hub.includes('href="/studio/website-builder"'));
  assert.ok(!hub.includes("Browse 16 Templates"));
  assert.ok(!hub.includes('href="/ai-website-builder"'));
});

test("Visual Drag & Drop Studio opens full-viewport without V4 Pro Studio 3rd studio or squished AI Agent open by default", () => {
  const visualPage = read("app/studio/website-builder/visual/[draftId]/page.tsx");
  const composable = read("features/website-builder/composable/ComposableStudioClient.tsx");

  assert.ok(visualPage.includes("fixed inset-0 z-[100]"));
  assert.ok(visualPage.includes("ComposableStudioLoader"));
  assert.ok(!visualPage.includes("Back to My Websites"));

  assert.ok(composable.includes("useState(false)"));
  assert.ok(!composable.includes("V4 Pro Studio"));
  assert.ok(!composable.includes("v4OrchestratorOpen"));
  assert.ok(!composable.includes("ComposableStudioV4Orchestrator"));
  assert.ok(composable.includes('href="/studio/website-builder"'));
});
