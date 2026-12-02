import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("V6 Phase 3 provides fixed-URL read-only template previews that only clone to draft on explicit click", () => {
  const blueprints = read(
    "features/website-builder/dashboard/curated-template-blueprints-v6.ts",
  );
  const gallery = read(
    "features/website-builder/dashboard/TemplateGalleryV6.tsx",
  );
  const preview = read(
    "features/website-builder/dashboard/TemplateLivePreviewV6.tsx",
  );

  for (const slug of [
    "multi-tool-directory",
    "ecommerce-storefront",
    "single-tool-website",
    "portfolio-personal-brand",
    "authority-blog-newsletter",
    "startup-saas-product",
  ]) {
    assert.ok(blueprints.includes(`"${slug}"`), `Missing blueprint for ${slug}`);
  }

  assert.ok(gallery.includes('data-testid="v6-template-gallery"'));
  assert.ok(gallery.includes("/studio/website-builder/templates/${tpl.slug}"));

  assert.ok(preview.includes('data-testid="v6-template-readonly-preview"'));
  assert.ok(preview.includes('data-testid="v6-use-and-edit-template-btn"'));
  assert.ok(!preview.includes("useEffect"));
  assert.ok(preview.includes("createTemplateDraftV6"));
  assert.ok(preview.includes("/studio/website-builder/edit/${draft.id}"));
});
