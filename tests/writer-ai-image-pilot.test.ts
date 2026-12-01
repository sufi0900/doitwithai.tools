import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import ReactDOMServer from "react-dom/server";
import {
  WRITER_AI_IMAGE_MODES,
  getGenerateWriterImageSchema,
  type WriterAiImageRecord,
} from "../features/writer-workspace/ai-images/types";
import { buildDeterministicArtDirection } from "../features/writer-workspace/ai-images/art-director.server";
import { ALLOWED_CLOUDFLARE_FREE_IMAGE_MODELS } from "../features/writer-workspace/ai-images/cloudflare-image.server";
import { HybridAiVisualRenderer } from "../features/writer-workspace/ai-images/HybridAiVisualRenderer";

test("lazy writer image request schema validates modes and rejects empty titles", () => {
  const schema = getGenerateWriterImageSchema();
  assert.equal(schema.safeParse({ articleTitle: "ab" }).success, false);

  for (const mode of WRITER_AI_IMAGE_MODES) {
    const parsed = schema.safeParse({
      articleTitle: "What Is AI SEO? Complete Technical Workflow Guide",
      target: "featured",
      mode,
    });
    assert.equal(parsed.success, true);
  }
});

test("Cloudflare free image allowlist strictly contains only @cf/ hosted models (zero Third-party billing)", () => {
  const modelIds = Object.values(ALLOWED_CLOUDFLARE_FREE_IMAGE_MODELS);
  assert.ok(modelIds.length >= 2);
  for (const id of modelIds) {
    assert.ok(
      id.startsWith("@cf/"),
      `Expected Cloudflare-hosted @cf/ model only, found: ${id}`,
    );
  }
});

test("deterministic Art Director enforces zero-text prompt guardrails and structured hybrid infographic points", () => {
  const plan = buildDeterministicArtDirection({
    articleTitle: "What Is AI SEO? Complete Guide",
    sectionHeading: "How Semantic Search Ranks Modern Guides",
    sectionSummary:
      "Search engines evaluate entity relationships. Structured headings improve citation accuracy. Fast edge delivery protects Core Web Vitals.",
    target: "section",
    mode: "hybrid-infographic",
  });

  assert.ok(plan.imagePrompt.toLowerCase().includes("no text"));
  assert.ok(plan.imagePrompt.toLowerCase().includes("no watermarks"));
  assert.ok(plan.overlay.points.length >= 3);
  assert.ok(plan.overlay.altText.length > 10);
});

test("HybridAiVisualRenderer renders cleanly across all 3 visual modes with WCAG alt text", () => {
  const dummyPng =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";

  for (const mode of WRITER_AI_IMAGE_MODES) {
    const record: WriterAiImageRecord = {
      id: `test-${mode}`,
      target: "featured",
      mode,
      provider: "cloudflare-free",
      modelUsed: "@cf/leonardo/lucid-origin",
      imageDataUrl: dummyPng,
      promptUsed: "Editorial workspace, no text",
      artDirectionSummary: "Clean editorial backdrop",
      overlay:
        mode === "editorial-photo"
          ? undefined
          : {
              eyebrow: "VISUAL BREAKDOWN",
              headline: "What Is AI SEO?",
              subheading: "Practical workflow guide.",
              points:
                mode === "hybrid-infographic"
                  ? ["Optimize for AI citations", "Embed first-party data"]
                  : [],
              altText: "Editorial visual illustrating AI SEO",
              theme: "dark",
            },
      width: 1152,
      height: 640,
      createdAt: new Date().toISOString(),
    };

    const html = ReactDOMServer.renderToStaticMarkup(
      React.createElement(HybridAiVisualRenderer, { record }),
    );
    assert.ok(html.includes("<img"));
    assert.ok(html.includes("1200×630 PNG"));
    if (mode === "hybrid-infographic") {
      assert.ok(html.includes("Optimize for AI citations"));
    }
  }
});
