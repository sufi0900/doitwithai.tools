import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function walkTsFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkTsFiles(full, out);
    else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) out.push(full);
  }
  return out;
}

test("System Security Audit: zero dangerouslySetInnerHTML, eval, new Function, or SSR browser-global crashes across all 25 V4 source files", () => {
  const files = walkTsFiles(path.join(ROOT, "features/website-builder/composable"));
  assert.ok(files.length >= 25, `Expected at least 25 V4 TS/TSX files, found ${files.length}`);

  for (const fp of files) {
    const src = fs.readFileSync(fp, "utf8");
    const rel = path.relative(ROOT, fp);
    const normalizedRel = rel.replace(/\\/g, "/");
    const isSanitizedFormEmbed =
      normalizedRel === "features/website-builder/composable/blocks/form-blocks.tsx" &&
      src.includes("sanitizeEmbedHtml");
    assert.ok(
      isSanitizedFormEmbed || !src.includes("dangerouslySetInnerHTML"),
      `Security violation in ${rel}: dangerouslySetInnerHTML`,
    );
    assert.ok(!/\beval\s*\(/.test(src), `Security violation in ${rel}: eval()`);
    assert.ok(!src.includes("new Function("), `Security violation in ${rel}: new Function()`);

    const isClient = src.trimStart().startsWith('"use client"') || src.trimStart().startsWith("'use client'");
    if (!isClient) {
      assert.ok(
        !/\b(window|document|localStorage|sessionStorage)\.[a-zA-Z_$]/.test(src),
        `SSR crash risk in server module ${rel}: references browser global`,
      );
    }
  }
});

test("System XSS Hardening: HTML5 exporter, XML sitemap, and Server JSON-LD escape untrusted characters", () => {
  const exporterSrc = fs.readFileSync(
    path.join(ROOT, "features/website-builder/composable/studio/PortableSiteExporterModal.tsx"),
    "utf8"
  );
  assert.ok(exporterSrc.includes("export function escapeHtmlV4"), "HTML exporter must escape HTML entities");
  assert.ok(exporterSrc.includes("escapeHtmlV4(page.seoTitle"), "Title must be HTML-escaped");

  const aeoSrc = fs.readFileSync(
    path.join(ROOT, "features/website-builder/composable/studio/AeoStructuredDataGeneratorModal.tsx"),
    "utf8"
  );
  assert.ok(aeoSrc.includes("export function escapeXmlV4"), "XML sitemap must escape XML entities");
  assert.ok(aeoSrc.includes("\\u003c"), "JSON-LD must escape '<' to prevent </script> breakout XSS");
});

test("System Performance & Runtime Integrity: Orchestrator lazy-loads all heavy drawers and uses renderV4BlockSafe for uniform Wave 2-9 rendering", () => {
  const extSrc = fs.readFileSync(
    path.join(ROOT, "features/website-builder/composable/v4-unified-extension.ts"),
    "utf8"
  );
  assert.ok(extSrc.includes("export function renderV4BlockSafe"), "Must export renderV4BlockSafe");
  assert.ok(extSrc.includes("export const V4_PUCK_RENDER_REGISTRY"), "Must export uniform V4_PUCK_RENDER_REGISTRY");

  const orchSrc = fs.readFileSync(
    path.join(ROOT, "features/website-builder/composable/studio/ComposableStudioV4Orchestrator.tsx"),
    "utf8"
  );
  assert.ok(orchSrc.includes("lazy(() =>"), "Orchestrator must code-split heavy drawers/modals with React.lazy");
  assert.ok(orchSrc.includes("<Suspense fallback={null}>"), "Orchestrator must wrap lazy modals in Suspense");
  assert.ok(orchSrc.includes("renderV4BlockSafe(block.type"), "Orchestrator must render all V4 blocks via renderV4BlockSafe");
});
