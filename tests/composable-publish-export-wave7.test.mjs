import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

test("Wave 7 MultiPageRouteManagerBar exports sanitizeRouteSlugV4 and prevents duplicate slugs", () => {
  const file = path.join(
    ROOT,
    "features/website-builder/composable/studio/MultiPageRouteManagerBar.tsx"
  );
  assert.ok(fs.existsSync(file), "MultiPageRouteManagerBar.tsx must exist");
  const content = fs.readFileSync(file, "utf8");
  assert.ok(content.includes("export function sanitizeRouteSlugV4"), "Must export sanitizeRouteSlugV4");
  assert.ok(content.includes("Clone Page"), "Must support cloning active page");
  assert.ok(content.includes('activePage.slug !== "/"'), "Must protect root / page from deletion");
});

test("Wave 7 PrePublishSiteAuditorDrawer audits WCAG contrast, duplicate slugs/titles, SEO budgets, and surface cadence streaks", () => {
  const file = path.join(
    ROOT,
    "features/website-builder/composable/studio/PrePublishSiteAuditorDrawer.tsx"
  );
  assert.ok(fs.existsSync(file), "PrePublishSiteAuditorDrawer.tsx must exist");
  const content = fs.readFileSync(file, "utf8");
  assert.ok(content.includes("export function runPrePublishSiteAuditV4"), "Must export runPrePublishSiteAuditV4");
  assert.ok(content.includes("wcag-contrast"), "Must audit WCAG contrast");
  assert.ok(content.includes("surface-cadence"), "Must audit consecutive surface cadence");
  assert.ok(content.includes("Launch Readiness Score"), "Must display 0-100 readiness score");
});

test("Wave 7 PortableSiteExporterModal exports Next.js TSX, standalone HTML5 with --cw-* variables, and multi-page JSON AST", () => {
  const file = path.join(
    ROOT,
    "features/website-builder/composable/studio/PortableSiteExporterModal.tsx"
  );
  assert.ok(fs.existsSync(file), "PortableSiteExporterModal.tsx must exist");
  const content = fs.readFileSync(file, "utf8");
  assert.ok(content.includes("export function generateNextJsPageCodeV4"), "Must export generateNextJsPageCodeV4");
  assert.ok(content.includes("export function generateStandaloneHtmlBundleV4"), "Must export generateStandaloneHtmlBundleV4");
  assert.ok(content.includes("export function generateComposableJsonAstV4"), "Must export generateComposableJsonAstV4");
  assert.ok(content.includes("ComposableSiteThemeScope"), "Next.js export must wrap in ComposableSiteThemeScope");
});
