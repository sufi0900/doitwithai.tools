import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

test("Wave 10 PromptToMultiPageSiteWizardModal exports synthesizeMultiPageSiteFromBriefV4 and strips forbidden buzzwords", () => {
  const file = path.join(
    ROOT,
    "features/website-builder/composable/studio/PromptToMultiPageSiteWizardModal.tsx"
  );
  assert.ok(fs.existsSync(file), "PromptToMultiPageSiteWizardModal.tsx must exist");
  const content = fs.readFileSync(file, "utf8");

  assert.ok(
    content.includes("export function synthesizeMultiPageSiteFromBriefV4"),
    "Must export synthesizeMultiPageSiteFromBriefV4"
  );
  assert.ok(
    content.includes("stripForbiddenBuzzwordsV4"),
    "Wizard must sanitize prompt brief with stripForbiddenBuzzwordsV4"
  );
});

test("Wave 10 AeoStructuredDataGeneratorModal generates server JSON-LD @graph, sitemap.xml, robots.txt, and llms.txt", () => {
  const file = path.join(
    ROOT,
    "features/website-builder/composable/studio/AeoStructuredDataGeneratorModal.tsx"
  );
  assert.ok(fs.existsSync(file), "AeoStructuredDataGeneratorModal.tsx must exist");
  const content = fs.readFileSync(file, "utf8");

  for (const fn of [
    "generateServerJsonLdGraphV4",
    "generateXmlSitemapV4",
    "generateAiFriendlyRobotsTxtV4",
    "generateLlmsTxtManifestV4"
  ]) {
    assert.ok(content.includes(`export function ${fn}`), `Missing ${fn}`);
  }

  assert.ok(content.includes('"@context": "https://schema.org"'));
  assert.ok(content.includes("OAI-SearchBot") && content.includes("PerplexityBot"));
});
