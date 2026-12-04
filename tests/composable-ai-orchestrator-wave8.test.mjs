import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

test("Wave 8 AiSectionRefinerDrawer exports stripForbiddenBuzzwordsV4, refineSectionCopyDeterministicV4, and revision rollback stack", () => {
  const file = path.join(
    ROOT,
    "features/website-builder/composable/studio/AiSectionRefinerDrawer.tsx"
  );
  assert.ok(fs.existsSync(file), "AiSectionRefinerDrawer.tsx must exist");
  const content = fs.readFileSync(file, "utf8");

  assert.ok(
    content.includes("export function stripForbiddenBuzzwordsV4"),
    "Must export stripForbiddenBuzzwordsV4"
  );
  assert.ok(
    content.includes("export function refineSectionCopyDeterministicV4"),
    "Must export refineSectionCopyDeterministicV4"
  );
  assert.ok(
    content.includes("Section Revision Stack"),
    "Must render Section Revision Stack with 1-click Restore"
  );
});

test("Wave 8 ComposableStudioV4Orchestrator wires Waves 1-8 including Undo/Redo stack, Cmd+K Command Palette, and ComposableSiteThemeScope", () => {
  const file = path.join(
    ROOT,
    "features/website-builder/composable/studio/ComposableStudioV4Orchestrator.tsx"
  );
  assert.ok(fs.existsSync(file), "ComposableStudioV4Orchestrator.tsx must exist");
  const content = fs.readFileSync(file, "utf8");

  for (const integratedComponent of [
    "ComposableSiteThemeScope",
    "ComposableBlueprintPickerModal",
    "SectionQuickActionsToolbar",
    "GlobalThemeFontSwitcherDrawer",
    "PageSeoOpenGraphDrawer",
    "ViewportBreakpointBar",
    "PrePublishSiteAuditorDrawer",
    "PortableSiteExporterModal",
    "AiSectionRefinerDrawer"
  ]) {
    assert.ok(
      content.includes(integratedComponent),
      `Orchestrator must integrate ${integratedComponent}`
    );
  }
  assert.ok(
    content.includes("MultiPageRouteManagerBar") || content.includes("handleAddBlankPage"),
    "Orchestrator must support multi-page route management"
  );

  assert.ok(content.includes("handleUndo") && content.includes("handleRedo"));
  assert.ok(content.includes("Quick Command Palette"));
});
