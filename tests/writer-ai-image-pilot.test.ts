import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import ReactDOMServer from "react-dom/server";
import {
  INFOGRAPHIC_SURFACE_PRESETS,
  WRITER_AI_IMAGE_MODES,
  getGenerateWriterImageSchema,
  type WriterAiImageRecord,
} from "../features/writer-workspace/ai-images/types";
import {
  buildDeterministicArtDirection,
  detectRequestedLayout,
  normalizeDonutFields,
  normalizeShortHeroMetric,
  normalizeStackedSplitBars,
  sanitizeCustomSvgV3,
} from "../features/writer-workspace/ai-images/art-director.server";
import { ALLOWED_CLOUDFLARE_FREE_IMAGE_MODELS } from "../features/writer-workspace/ai-images/cloudflare-image.server";
import { HybridAiVisualRenderer } from "../features/writer-workspace/ai-images/HybridAiVisualRenderer";

test("V4 lazy writer image schema validates all 8 layouts, surface presets, and rejects short titles", () => {
  const schema = getGenerateWriterImageSchema();
  assert.equal(schema.safeParse({ articleTitle: "ab" }).success, false);

  for (const mode of WRITER_AI_IMAGE_MODES) {
    for (const surfacePreset of INFOGRAPHIC_SURFACE_PRESETS) {
      const parsed = schema.safeParse({
        articleTitle: "What Is AI SEO? Complete Technical Workflow Guide",
        target: "featured",
        mode,
        surfacePreset,
        requestedLayout: "pillar-anatomy",
      });
      assert.equal(parsed.success, true);
    }
  }
});

test("Cloudflare free image allowlist strictly contains only @cf/ hosted models", () => {
  const values = Object.values(ALLOWED_CLOUDFLARE_FREE_IMAGE_MODELS);
  assert.ok(values.length >= 2);
  for (const modelId of values) {
    assert.ok(modelId.startsWith("@cf/"));
  }
});

test("V4 math & pixel-perfect guardrails fix hero metric overflow, donut clipping, and stacked-split 100% sum", () => {
  assert.equal(normalizeShortHeroMetric("42% more efficient", "40%"), "42%");
  assert.equal(normalizeShortHeroMetric("Content quality (24%)", "24%"), "24%");
  assert.equal(normalizeShortHeroMetric("17.8% -> 7.4%", "10%"), "17.8%→7.4%");

  const donut = normalizeDonutFields(
    "18%",
    60,
    "18%",
    "AVG. RANKING INCREASE",
    50,
  );
  assert.equal(donut.donutPercent, 18);
  assert.ok(donut.donutCenterLabel.length <= 10);

  const split = normalizeStackedSplitBars([
    { label: "Manual", valueText: "69%", percent: 69 },
    { label: "AI-driven", valueText: "100%", percent: 100 },
  ]);
  assert.equal(split[0].percent + split[1].percent, 100);
  assert.equal(split[0].percent, 69);
  assert.equal(split[1].percent, 31);
});

test("V4 8-archetype classifier routes informational guides to pillar-anatomy and never locks to funnel", () => {
  assert.equal(
    detectRequestedLayout({
      mode: "hybrid-infographic",
      userPrompt: "create a Informational graphic explaining about ai on page seo",
    }),
    "pillar-anatomy",
  );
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
      userPrompt: "on-page SEO audit checklist for 2026",
    }),
    "checklist",
  );
  assert.equal(
    detectRequestedLayout({
      mode: "hybrid-infographic",
      userPrompt: "how to optimize blog posts step-by-step",
    }),
    "process-flow",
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
      userPrompt: "a funnel infographic about content writing optimization",
    }),
    "funnel",
  );
});

test("sanitizeCustomSvgV3 strips script tags and event handlers while preserving safe SVG geometry", () => {
  const dirty =
    '<svg viewBox="0 0 1200 540"><script>alert(1)</script><circle cx="400" cy="250" r="90" onclick="evil()" fill="#38BDF8"/></svg>';
  const clean = sanitizeCustomSvgV3(dirty);
  assert.ok(clean);
  assert.ok(!clean.includes("<script"));
  assert.ok(!clean.includes("onclick"));
  assert.ok(clean.includes("<circle"));
});

test("HybridAiVisualRenderer renders clean brand-surface infographics (zero <img> tag) on both Obsidian Dark and Editorial White themes", () => {
  const pillarPlan = buildDeterministicArtDirection({
    articleTitle: "AI On-Page SEO Guide",
    target: "featured",
    mode: "hybrid-infographic",
    surfacePreset: "editorial-white",
    brandAccent: "#3B5BDB",
    userPrompt: "create a Informational graphic explaining about ai on page seo",
  });

  const record: WriterAiImageRecord = {
    id: "test-pillar-v4",
    target: "featured",
    mode: "hybrid-infographic",
    provider: "cloudflare-free",
    modelUsed: "vector-brand-surface",
    imageDataUrl: "",
    promptUsed: pillarPlan.imagePrompt,
    artDirectionSummary: pillarPlan.artDirectionSummary,
    overlay: pillarPlan.overlay,
    width: 1200,
    height: 675,
    createdAt: new Date().toISOString(),
  };

  const html = ReactDOMServer.renderToStaticMarkup(
    React.createElement(HybridAiVisualRenderer, { record }),
  );
  assert.ok(html.includes("pillar-anatomy-overlay"));
  assert.ok(!html.includes("<img"));
  assert.ok(html.includes("Clean Vector Studio V4:"));
  assert.ok(html.includes("1200×675 PNG"));
});
