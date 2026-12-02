import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

const V6_DASHBOARD_MODULES = [
  "features/website-builder/dashboard/website-projects-store-v6.ts",
  "features/website-builder/dashboard/WebsiteBuilderDashboardHubV6.tsx",
  "features/website-builder/dashboard/curated-template-blueprints-v6.ts",
  "features/website-builder/dashboard/TemplateGalleryV6.tsx",
  "features/website-builder/dashboard/TemplateLivePreviewV6.tsx",
  "features/website-builder/dashboard/TemplateDraftEditorV6.tsx",
  "features/website-builder/dashboard/VisualBuilderOnboardingV6.tsx",
  "features/website-builder/dashboard/VisualDragDropStudioV6.tsx",
  "features/website-builder/dashboard/PublishedSiteRendererV6.tsx",
];

test("V6 Phase 6 PublishedSiteRendererV6 serves both Template and Visual published sites cleanly", () => {
  const pub = read(
    "features/website-builder/dashboard/PublishedSiteRendererV6.tsx",
  );
  assert.ok(pub.includes('data-testid="v6-published-site-live"'));
  assert.ok(pub.includes('p.status === "published"'));
  assert.ok(pub.includes('project.builderMode === "template"'));
  assert.ok(pub.includes("ComposableSiteThemeScope"));
  assert.ok(pub.includes("ECOMMERCE_MEDIA_BLOCKS_V5"));
});

test("V6 Phase 6 Cloudflare Workers edge safety, zero paid libraries, and bundle size audit across all V6 modules", () => {
  const forbidden = [
    /from\s+["']node:/,
    /from\s+["'](fs|path|child_process|crypto)["']/,
    /from\s+["'](@mui|antd|@chakra-ui|ag-grid-enterprise)["']/,
    /V4 Pro Studio/,
  ];

  let totalBytes = 0;
  for (const rel of V6_DASHBOARD_MODULES) {
    const src = read(rel);
    totalBytes += Buffer.byteLength(src, "utf8");
    for (const pattern of forbidden) {
      assert.ok(
        !pattern.test(src),
        `Forbidden pattern ${pattern} found in ${rel}`,
      );
    }
  }

  assert.ok(
    totalBytes < 160 * 1024,
    `V6 Dashboard footprint ${totalBytes} bytes exceeded 160 KB source budget`,
  );
});
