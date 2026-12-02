import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import ReactDOMServer from "react-dom/server";
import {
  WRITER_AI_IMAGE_MODES,
  getGenerateWriterImageSchema,
  type WriterAiImageRecord,
} from "../features/writer-workspace/ai-images/types";
import {
  buildDeterministicArtDirection,
  detectRequestedLayout,
  extractCoreTopicFromPrompt,
  sanitizeCustomSvgV3,
} from "../features/writer-workspace/ai-images/art-director.server";
import { ALLOWED_CLOUDFLARE_FREE_IMAGE_MODELS } from "../features/writer-workspace/ai-images/cloudflare-image.server";
import { HybridAiVisualRenderer } from "../features/writer-workspace/ai-images/HybridAiVisualRenderer";

test("lazy writer image request schema validates modes, V3 layouts, and rejects empty titles", () => {
  const schema = getGenerateWriterImageSchema();
  assert.equal(schema.safeParse({ articleTitle: "ab" }).success, false);

  for (const mode of WRITER_AI_IMAGE_MODES) {
    const parsed = schema.safeParse({
      articleTitle: "What Is AI SEO? Complete Technical Workflow Guide",
      target: "featured",
      mode,
      requestedLayout: "stats-dashboard",
    });
    assert.equal(parsed.success, true);
  }

  assert.equal(
    schema.safeParse({
      articleTitle: "SEO vs AEO vs GEO Architecture",
      target: "featured",
      mode: "hybrid-infographic",
      requestedLayout: "custom-svg",
    }).success,
    true,
  );
});

test("Cloudflare free image allowlist strictly contains only @cf/ hosted models", () => {
  const values = Object.values(ALLOWED_CLOUDFLARE_FREE_IMAGE_MODELS);
  assert.ok(values.length >= 2);
  for (const modelId of values) {
    assert.ok(modelId.startsWith("@cf/"));
  }
});

test("Universal Messenger V3 never locks general prompts to funnel and routes statistical/custom-svg/comparison/timeline/funnel prompts accurately", () => {
  assert.equal(
    detectRequestedLayout({
      mode: "hybrid-infographic",
      userPrompt: "a statistical data about ai impact on google ranking",
    }),
    "stats-dashboard",
  );
  assert.equal(
    detectRequestedLayout({
      mode: "hybrid-infographic",
      userPrompt: "venn diagram of SEO vs AEO vs GEO",
    }),
    "custom-svg",
  );
  assert.equal(
    detectRequestedLayout({
      mode: "hybrid-infographic",
      userPrompt: "how modern search engines index semantic content",
    }),
    "steps",
  );
  assert.equal(
    detectRequestedLayout({
      mode: "hybrid-infographic",
      userPrompt: "a funnel infographic about content writing optimization",
    }),
    "funnel",
  );
  assert.equal(
    detectRequestedLayout({
      mode: "hybrid-infographic",
      userPrompt: "timeline roadmap for enterprise AI rollout",
    }),
    "timeline",
  );
  assert.equal(
    detectRequestedLayout({
      mode: "hybrid-infographic",
      userPrompt: "comparison between traditional SEO vs AI SEO",
    }),
    "comparison",
  );
});

test("V3 statistical dashboard builds 4 mixed-chart intelligence cards with strategic pivot and zero funnel text", () => {
  const plan = buildDeterministicArtDirection({
    articleTitle: "What Is AI SEO? Complete Guide",
    target: "featured",
    mode: "hybrid-infographic",
    userPrompt: "a statistical data about ai impact on google ranking",
  });

  assert.equal(plan.overlay.layout, "stats-dashboard");
  assert.equal(plan.overlay.statsCards?.length, 4);
  assert.equal(plan.overlay.statsCards?.[0]?.chartType, "donut-ring");
  assert.equal(plan.overlay.statsCards?.[1]?.chartType, "dual-bar");
  assert.equal(plan.overlay.statsCards?.[2]?.chartType, "stacked-split");
  assert.equal(plan.overlay.statsCards?.[3]?.chartType, "before-after");
  assert.ok(plan.overlay.strategicPivotBadge?.value.includes("GEO"));
  assert.ok(plan.overlay.keyTakeaway && plan.overlay.keyTakeaway.length > 20);
  assert.ok(!/\bfunnel\b/i.test(plan.imagePrompt));
  assert.ok(/absolutely no text/i.test(plan.imagePrompt));
});

test("sanitizeCustomSvgV3 strips script tags and event handlers while preserving safe vector geometry", () => {
  const dirty =
    '<svg viewBox="0 0 1200 675"><script>alert(1)</script><circle cx="400" cy="300" r="100" onclick="evil()" fill="#38BDF8"/></svg>';
  const clean = sanitizeCustomSvgV3(dirty);
  assert.ok(clean);
  assert.ok(!clean.includes("<script"));
  assert.ok(!clean.includes("onclick"));
  assert.ok(clean.includes("<circle"));
});

test("HybridAiVisualRenderer renders V3 Stats Dashboard, Custom SVG, and Funnel layouts cleanly via SSR", () => {
  const dummyPng =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";

  const statsPlan = buildDeterministicArtDirection({
    articleTitle: "What Is AI SEO?",
    target: "featured",
    mode: "hybrid-infographic",
    userPrompt: "a statistical data about ai impact on google ranking",
  });

  const statsRecord: WriterAiImageRecord = {
    id: "test-stats-v3",
    target: "featured",
    mode: "hybrid-infographic",
    provider: "cloudflare-free",
    modelUsed: "@cf/leonardo/lucid-origin",
    imageDataUrl: dummyPng,
    promptUsed: statsPlan.imagePrompt,
    artDirectionSummary: statsPlan.artDirectionSummary,
    overlay: statsPlan.overlay,
    width: 1152,
    height: 640,
    createdAt: new Date().toISOString(),
  };

  const statsHtml = ReactDOMServer.renderToStaticMarkup(
    React.createElement(HybridAiVisualRenderer, { record: statsRecord }),
  );
  assert.ok(statsHtml.includes("stats-dashboard-overlay"));
  assert.ok(statsHtml.includes("AI Impact on Google Search Rankings"));
  assert.ok(statsHtml.includes("Universal Messenger V3:"));
  assert.ok(statsHtml.includes("1200×675 PNG"));

  const vennPlan = buildDeterministicArtDirection({
    articleTitle: "Modern Search Optimization",
    target: "featured",
    mode: "hybrid-infographic",
    userPrompt: "venn diagram of SEO vs AEO vs GEO",
  });
  const vennHtml = ReactDOMServer.renderToStaticMarkup(
    React.createElement(HybridAiVisualRenderer, {
      record: { ...statsRecord, id: "test-venn-v3", overlay: vennPlan.overlay },
    }),
  );
  assert.ok(vennHtml.includes("custom-svg-overlay"));
  assert.ok(vennHtml.includes("<svg"));

  const topicInfo = extractCoreTopicFromPrompt(
    "a funnel infographic about content writing optimization",
    "What Is AI SEO?",
  );
  assert.equal(topicInfo.coreTopic, "Content Writing Optimization");
});
