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
  assert.ok(preview.includes("getTemplate(templateSlug)"));
  assert.ok(preview.includes("fixed inset-0 z-[100]"));
  assert.ok(preview.includes("<TemplateStudioPreview"));
  assert.ok(preview.includes("previewDevice={viewport}"));
  assert.ok(preview.includes("<TemplateDocumentCanvasV6"));
  const storefront = read("features/website-builder/dashboard/StorefrontTemplateHome.tsx");
  assert.ok(storefront.includes("<EcommerceProductGridBlock"));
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

test("Puck Visual Studio wires Theme, SEO, Pre-Publish Audit, and Export drawers directly onto the live Puck document", () => {
  const composable = read("features/website-builder/composable/ComposableStudioClient.tsx");
  assert.ok(composable.includes('data-testid="puck-drawer-theme-btn"'));
  assert.ok(composable.includes('data-testid="puck-drawer-seo-btn"'));
  assert.ok(composable.includes('data-testid="puck-drawer-audit-btn"'));
  assert.ok(composable.includes('data-testid="puck-drawer-export-btn"'));
  assert.ok(composable.includes("GlobalThemeFontSwitcherDrawer"));
  assert.ok(composable.includes("PageSeoOpenGraphDrawer"));
  assert.ok(composable.includes("PrePublishSiteAuditorDrawer"));
  assert.ok(composable.includes("PortableSiteExporterModal"));
  assert.ok(!composable.includes("V4 Pro Studio"));
});

test("Founder Hub documentation dashboard mounts WebsiteBuilderV6BlueprintSection behind FounderLoginGate", () => {
  const pageSrc = read("app/founder-hub/page.tsx");
  const sectionSrc = read(
    "features/founder-hub/WebsiteBuilderV6BlueprintSection.tsx",
  );
  const dataSrc = read("lib/founder-hub/website-builder-v6-blueprint.ts");
  const docSrc = read(
    "docs/AI_WEBSITE_BUILDER_V6_GRAND_CONSOLIDATION_BLUEPRINT.md",
  );

  assert.match(pageSrc, /WebsiteBuilderV6BlueprintSection/);
  assert.match(pageSrc, /FounderLoginGate/);
  assert.match(pageSrc, /GrandBlogWriterBlueprintSection/);
  assert.match(sectionSrc, /website-builder-v6-blueprint-section/);
  assert.match(dataSrc, /GlobalThemeFontSwitcherDrawer/);
  assert.match(dataSrc, /PageSeoOpenGraphDrawer/);
  assert.match(dataSrc, /PrePublishSiteAuditorDrawer/);
  assert.match(dataSrc, /PortableSiteExporterModal/);
  assert.match(docSrc, /AI Website Builder V5–V6 Grand Consolidation Blueprint/);
});
