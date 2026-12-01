import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import ReactDOMServer from "react-dom/server";
import { AnimatedPipelineV2 } from "../features/writer-landing/v2/AnimatedPipelineV2";
import { CitationBenchmarkChartV2 } from "../features/writer-landing/v2/CitationBenchmarkChartV2";

test("AnimatedPipelineV2 renders all 3 stages, Replay control, and progress bar", () => {
  const html = ReactDOMServer.renderToStaticMarkup(
    React.createElement(AnimatedPipelineV2),
  );
  assert.ok(html.includes("animated-pipeline-v2"));
  assert.ok(html.includes("Replay workflow"));
  assert.ok(html.includes("Enter a topic or existing URL"));
  assert.ok(html.includes("Extract SERP terms &amp; AEO outline"));
  assert.ok(html.includes("Draft, score &amp; ship visuals"));
  assert.ok(html.includes("92 / 100"));
});

test("CitationBenchmarkChartV2 renders all 5 workflow dimensions and visual graph controls", () => {
  const html = ReactDOMServer.renderToStaticMarkup(
    React.createElement(CitationBenchmarkChartV2),
  );
  assert.ok(html.includes("citation-benchmark-chart-v2"));
  assert.ok(html.includes("Visual Graph"));
  assert.ok(html.includes("Breakdown"));
  for (const dim of [
    "SERP &amp; NLP Term Coverage",
    "AI Citation Readiness (AEO)",
    "Sitemap Internal Linking",
    "Editorial Readability &amp; Tables",
    "Featured Visuals &amp; Infographics",
  ]) {
    assert.ok(html.includes(dim), `Missing benchmark dimension: ${dim}`);
  }
});
