import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import React from "react";
import ReactDOMServer from "react-dom/server";
import {
  COMPOSABLE_BLOCK_CATEGORIES,
  REGISTERED_COMPOSABLE_BLOCK_TYPES,
  getDemoComposableSiteDocument,
  sanitizePuckData,
  validateComposableSiteDocument,
} from "../features/website-builder/composable/schema";
import { composableRenderConfig } from "../features/website-builder/composable/registry";
import { composableEditorConfig } from "../features/website-builder/composable/editor-config";
import {
  resolveSafeVideoEmbedUrl,
  sanitizeEmbedHtml,
} from "../features/website-builder/composable/sanitize-html";

function renderBlock(blockType: string, props: Record<string, unknown>): string {
  const component =
    composableRenderConfig.components[
      blockType as keyof typeof composableRenderConfig.components
    ];
  assert.ok(component, `Missing renderer for ${blockType}`);
  const RenderFn = component.render as React.ComponentType<Record<string, unknown>>;
  return ReactDOMServer.renderToStaticMarkup(React.createElement(RenderFn, props));
}

test("44 core blocks across 7 Puck categories + 3 compat blocks (47 total) are registered identically", () => {
  const coreCount =
    COMPOSABLE_BLOCK_CATEGORIES.layout.length +
    COMPOSABLE_BLOCK_CATEGORIES.heroes.length +
    COMPOSABLE_BLOCK_CATEGORIES.marketing.length +
    COMPOSABLE_BLOCK_CATEGORIES.mediaInteractive.length +
    COMPOSABLE_BLOCK_CATEGORIES.dataCharts.length +
    COMPOSABLE_BLOCK_CATEGORIES.formsConversion.length +
    COMPOSABLE_BLOCK_CATEGORIES.toolWebsite.length;

  assert.equal(coreCount, 44, "Expected exact 44-block core registry across 7 categories");
  assert.equal(REGISTERED_COMPOSABLE_BLOCK_TYPES.length, 47, "Expected 44 core + 3 starter compat blocks");

  assert.equal(composableEditorConfig.categories?.toolWebsite?.components?.length, 6);
  assert.equal(composableEditorConfig.categories?.heroes?.components?.length, 5);
  assert.equal(composableEditorConfig.categories?.marketing?.components?.length, 10);
  assert.equal(composableEditorConfig.categories?.layout?.components?.length, 6);
  assert.equal(composableEditorConfig.categories?.dataCharts?.components?.length, 6);
  assert.equal(composableEditorConfig.categories?.mediaInteractive?.components?.length, 6);
  assert.equal(composableEditorConfig.categories?.formsConversion?.components?.length, 5);
  assert.equal(composableEditorConfig.categories?.other?.visible, false);

  for (const blockType of REGISTERED_COMPOSABLE_BLOCK_TYPES) {
    assert.ok(blockType in composableRenderConfig.components, `Missing ${blockType} in render config`);
    assert.ok(blockType in composableEditorConfig.components, `Missing ${blockType} in editor config`);
  }
});

test("all 47 registered blocks render cleanly with empty props {} and zero fallback errors", () => {
  for (const blockType of REGISTERED_COMPOSABLE_BLOCK_TYPES) {
    const html = renderBlock(blockType, {});
    assert.ok(html.length > 0, `Expected non-empty HTML for ${blockType}`);
    assert.ok(
      !html.includes("data-block-fallback"),
      `Unexpected error boundary fallback on ${blockType} with empty props`,
    );
  }
});

test("sanitizeEmbedHtml removes dangerous tags/attributes while keeping safe formatting", () => {
  const dirty = `
    <h3>Verified Summary</h3>
    <script>alert('xss')</script>
    <style>body { display: none; }</style>
    <iframe src="https://evil.example"></iframe>
    <p onclick="alert(1)" style="color:red">Clean paragraph with <a href="javascript:alert(2)">Bad</a> and <a href="https://doitwithai.tools/tools" target="_blank">Safe Link</a>.</p>
    <img src="x" onerror="alert(3)" />
  `;
  const clean = sanitizeEmbedHtml(dirty);

  assert.ok(clean.includes("<h3>Verified Summary</h3>"));
  assert.ok(clean.includes("<p>Clean paragraph"));
  assert.ok(clean.includes('href="#"'));
  assert.ok(clean.includes('href="https://doitwithai.tools/tools" target="_blank" rel="noopener noreferrer"'));
  assert.ok(!clean.includes("<script"));
  assert.ok(!clean.includes("<iframe"));
  assert.ok(!clean.includes("<style"));
  assert.ok(!clean.includes("onclick"));
  assert.ok(!clean.includes("onerror"));
  assert.ok(!clean.includes("javascript:"));
});

test("resolveSafeVideoEmbedUrl restricts video iframes to YouTube, Vimeo, and Loom only", () => {
  const ytWatch = resolveSafeVideoEmbedUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
  assert.equal(ytWatch?.provider, "YouTube");
  assert.equal(ytWatch?.embedUrl, "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");

  const ytShort = resolveSafeVideoEmbedUrl("https://youtu.be/dQw4w9WgXcQ");
  assert.equal(ytShort?.embedUrl, "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");

  const vimeo = resolveSafeVideoEmbedUrl("https://vimeo.com/76979871");
  assert.equal(vimeo?.provider, "Vimeo");
  assert.equal(vimeo?.embedUrl, "https://player.vimeo.com/video/76979871");

  const loom = resolveSafeVideoEmbedUrl("https://www.loom.com/share/abcd1234efgh5678");
  assert.equal(loom?.provider, "Loom");
  assert.equal(loom?.embedUrl, "https://www.loom.com/embed/abcd1234efgh5678");

  assert.equal(resolveSafeVideoEmbedUrl("https://evil.example/embed/123"), null);
  assert.equal(resolveSafeVideoEmbedUrl("javascript:alert(1)"), null);
  assert.equal(resolveSafeVideoEmbedUrl("not a url"), null);
});

test("DynamicDataLoaders enforces dynamic ssr:false isolation for heavy chart and table libs", () => {
  const loaderPath = path.resolve(
    process.cwd(),
    "features/website-builder/composable/blocks/client/DynamicDataLoaders.tsx",
  );
  const loaderSource = fs.readFileSync(loaderPath, "utf8");
  assert.ok(loaderSource.includes('"use client"'));
  assert.ok(loaderSource.includes("ssr: false"));
  assert.ok(loaderSource.includes("SortableDataGridImpl"));
  assert.ok(loaderSource.includes("RechartsBlocksImpl"));
  assert.ok(loaderSource.includes("EChartsBlocksImpl"));

  const dataBlocksPath = path.resolve(
    process.cwd(),
    "features/website-builder/composable/blocks/data-blocks.tsx",
  );
  const dataBlocksSource = fs.readFileSync(dataBlocksPath, "utf8");
  assert.ok(!dataBlocksSource.includes('from "@tanstack/react-table"'));
  assert.ok(!dataBlocksSource.includes('from "recharts"'));
  assert.ok(!dataBlocksSource.includes('from "echarts'));
});

test("getDemoComposableSiteDocument validates lazily with all 5 pages including Data & Forms", () => {
  const demo = getDemoComposableSiteDocument();
  const validated = validateComposableSiteDocument(demo);
  assert.deepEqual(
    validated.pages.map((p) => p.slug),
    ["home", "tools", "showcase", "data", "about"],
  );

  const dataPage = validated.pages.find((p) => p.slug === "data");
  assert.ok(dataPage, "Missing data demo page");
  const blockTypes = new Set(dataPage.data.content.map((b) => b.type));
  assert.ok(blockTypes.has("SortableDataGrid"));
  assert.ok(blockTypes.has("BarLineAreaChart"));
  assert.ok(blockTypes.has("PieDonutChart"));
  assert.ok(blockTypes.has("FunnelChartBlock"));
  assert.ok(blockTypes.has("HeatmapChartBlock"));
  assert.ok(blockTypes.has("KpiMetricStrip"));
  assert.ok(blockTypes.has("ContactLeadForm"));
  assert.ok(blockTypes.has("CustomHtmlEmbed"));

  const cleaned = sanitizePuckData(dataPage.data);
  assert.equal(cleaned.content.length, dataPage.data.content.length);
});
