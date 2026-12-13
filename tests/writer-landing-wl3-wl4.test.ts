import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import ReactDOMServer from "react-dom/server";
import { ArticleAiDiffSimulatorV2 } from "../features/writer-landing/v2/ArticleAiDiffSimulatorV2";
import { HybridVisualShowcaseV2 } from "../features/writer-landing/v2/HybridVisualShowcaseV2";
import { CmsEcosystemStripV2 } from "../features/writer-landing/v2/CmsEcosystemStripV2";

test("ArticleAiDiffSimulatorV2 renders interactive scenarios, diff preview, and score badge", () => {
  const html = ReactDOMServer.renderToStaticMarkup(
    React.createElement(ArticleAiDiffSimulatorV2),
  );
  assert.ok(html.includes("article-ai-diff-simulator-v2"));
  assert.ok(html.includes("Apply Example Edit"));
  assert.ok(html.includes("Score 74/100"));
  assert.ok(html.includes("Insert comparison table"));
});

test("HybridVisualShowcaseV2 renders all 3 visual mode tabs and export telemetry", () => {
  const html = ReactDOMServer.renderToStaticMarkup(
    React.createElement(HybridVisualShowcaseV2),
  );
  assert.ok(html.includes("hybrid-visual-showcase-v2"));
  assert.ok(html.includes("Hybrid Infographic"));
  assert.ok(html.includes("AI Featured Banner"));
  assert.ok(html.includes("Editorial Photo"));
  assert.ok(html.includes("1200 × 630 px"));
});

test("CmsEcosystemStripV2 renders all CMS and export stack cards cleanly", () => {
  const html = ReactDOMServer.renderToStaticMarkup(
    React.createElement(CmsEcosystemStripV2),
  );
  assert.ok(html.includes("cms-ecosystem-strip-v2"));
  for (const name of [
    "WordPress",
    "Webflow",
    "Shopify Blog",
    "Sanity CMS",
    "Zapier · Make · n8n",
    "Markdown + Frontmatter",
    "DOCX &amp; Print PDF",
    "Article + FAQ JSON-LD",
  ]) {
    assert.ok(html.includes(name), `Missing CMS ecosystem card: ${name}`);
  }
});
