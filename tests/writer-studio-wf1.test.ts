import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import ReactDOMServer from "react-dom/server";
import {
  buildDeterministicTermInsertions,
  computeSerpBenchmarkComparison,
} from "../features/writer-workspace/competitor-tools/serp-benchmark";
import { CompetitorBenchmarkBar } from "../features/writer-workspace/competitor-tools/CompetitorBenchmarkBar";

test("computeSerpBenchmarkComparison flags behind metrics and calculates readiness accurately", () => {
  const behindReport = computeSerpBenchmarkComparison({
    draftWords: 1719,
    draftHeadings: 4,
    draftImages: 4,
    coveredTerms: 4,
    totalTerms: 14,
    competitorAvgWords: 1850,
    competitorAvgHeadings: 10,
    competitorAvgImages: 3,
  });

  assert.equal(behindReport.metrics.length, 4);
  const termsMetric = behindReport.metrics.find((m) => m.id === "terms");
  const imagesMetric = behindReport.metrics.find((m) => m.id === "images");
  assert.equal(termsMetric?.status, "behind");
  assert.equal(imagesMetric?.status, "ahead");
  assert.ok(behindReport.topPriorityFix.includes("NLP Term"));

  const aheadReport = computeSerpBenchmarkComparison({
    draftWords: 2100,
    draftHeadings: 12,
    draftImages: 4,
    coveredTerms: 13,
    totalTerms: 14,
  });
  assert.ok(aheadReport.overallReadinessPct >= 95);
});

test("buildDeterministicTermInsertions weaves every missing term cleanly into markdown & HTML", () => {
  const result = buildDeterministicTermInsertions(
    ["semantic search intent", "Google AI Overviews", "entity schema"],
    "What Is AI SEO?",
  );
  assert.equal(result.termsIncluded.length, 3);
  for (const term of result.termsIncluded) {
    assert.ok(result.markdownBlock.includes(term));
    assert.ok(result.paragraphHtml.includes(term));
  }
});

test("CompetitorBenchmarkBar renders benchmark metrics and 1-click NLP fix CTA via SSR", () => {
  const html = ReactDOMServer.renderToStaticMarkup(
    React.createElement(CompetitorBenchmarkBar, {
      articleTitle: "What Is AI SEO?",
      missingTerms: ["AI powered search engine optimization", "how AI affects SEO"],
      benchmarkInput: {
        draftWords: 1719,
        draftHeadings: 4,
        draftImages: 4,
        coveredTerms: 4,
        totalTerms: 14,
      },
    }),
  );
  assert.ok(html.includes("competitor-benchmark-bar"));
  assert.ok(html.includes("SERP Competitor Benchmark"));
  assert.ok(html.includes("Fix 2 Missing NLP Terms (1-Click)"));
});
