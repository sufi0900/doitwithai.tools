import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("V6 Phase 4 Template Draft Studio supports custom pages, dynamic cards, card image uploads, and publish slug", () => {
  const editor = read(
    "features/website-builder/dashboard/TemplateDraftEditorV6.tsx",
  );

  assert.ok(editor.includes('data-testid="v6-template-draft-editor"'));
  assert.ok(editor.includes('data-testid="v6-add-page-btn"'));
  assert.ok(editor.includes('data-testid="v6-add-card-btn"'));
  assert.ok(editor.includes('data-testid="v6-publish-btn"'));
  assert.ok(editor.includes("MediaSlotField"));
  assert.ok(editor.includes("saveWebsiteProjectV6"));
  assert.ok(editor.includes("publishWebsiteProjectV6"));
  assert.ok(editor.includes("<TemplateDocumentCanvasV6"));
  const canvas = read("features/website-builder/dashboard/TemplateDocumentCanvasV6.tsx");
  assert.ok(canvas.includes("<ComposableSiteThemeScope"));
  assert.ok(canvas.includes("onChangeImage(card.id, url)"));
});
