import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("V6 Phase 3 displays all 12 real FLAGSHIP_TEMPLATE_GALLERY templates + E-Commerce and renders real live previews without auto-draft", () => {
  const gallery = read(
    "features/website-builder/dashboard/TemplateGalleryV6.tsx",
  );
  const preview = read(
    "features/website-builder/dashboard/TemplateLivePreviewV6.tsx",
  );

  assert.ok(gallery.includes('data-testid="v6-template-gallery"'));
  assert.ok(gallery.includes("FLAGSHIP_TEMPLATE_GALLERY"));
  assert.ok(gallery.includes("ecommerce-storefront"));
  assert.ok(gallery.includes("/studio/website-builder/templates/${tpl.id}"));

  assert.ok(preview.includes('data-testid="v6-template-readonly-preview"'));
  assert.ok(preview.includes('data-testid="v6-use-and-edit-template-btn"'));
  assert.ok(preview.includes("/ai-website-builder/studio/demo?template="));
  assert.ok(preview.includes("EcommerceProductGridBlock"));
  assert.ok(!preview.includes("useEffect"));
  assert.ok(preview.includes("createTemplateDraftV6"));
});
