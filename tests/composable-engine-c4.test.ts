import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import ReactDOMServer from "react-dom/server";
import {
  REGISTERED_COMPOSABLE_BLOCK_TYPES,
  validateComposableSiteDocument,
} from "../features/website-builder/composable/schema";
import { composableRenderConfig } from "../features/website-builder/composable/registry";
import {
  getGenerateRequestSchema,
  sanitizeAndRepairComposableSite,
} from "../features/website-builder/composable/ai/ast-validator";
import {
  COMPOSABLE_COMPACT_BLOCK_CATALOG,
  buildDeterministicFallbackSite,
  buildPromptToSiteSystemPrompt,
  classifyPromptIntent,
  generateComposableSiteFromPrompt,
} from "../features/website-builder/composable/ai/prompt-to-site-blueprint";

function renderBlock(blockType: string, props: Record<string, unknown>): string {
  const component =
    composableRenderConfig.components[
      blockType as keyof typeof composableRenderConfig.components
    ];
  assert.ok(component, `Missing renderer for block ${blockType}`);
  const RenderFn = component.render as React.ComponentType<Record<string, unknown>>;
  return ReactDOMServer.renderToStaticMarkup(React.createElement(RenderFn, props));
}

test("lazy generate request schema rejects short/oversized prompts and accepts valid payloads", () => {
  const schema = getGenerateRequestSchema();
  assert.equal(schema.safeParse({ prompt: "hi" }).success, false);
  assert.equal(schema.safeParse({ prompt: "a".repeat(2005) }).success, false);

  const ok = schema.safeParse({
    prompt: "Build a dark multi-tool AI SEO website for RankForge with 3 pages",
    pageCount: 3,
    deterministicOnly: true,
  });
  assert.equal(ok.success, true);
});

test("sanitizeAndRepairComposableSite strips unregistered blocks, unsafe hrefs, and XSS HTML", () => {
  const dirty = {
    name: "RankForge AI",
    slug: "RankForge AI!!",
    theme: { mode: "dark", surface: "matte-dark", accent: "invalid-neon", radius: "soft" },
    pages: [
      {
        slug: "landing",
        title: "Home",
        data: {
          root: { props: {} },
          content: [
            { type: "UnknownMaliciousBlock", props: { hack: true } },
            {
              type: "HeroSplitMedia",
              props: {
                heading: "Safe Hero",
                primaryCtaLabel: "Launch",
                primaryCtaHref: "javascript:alert(1)",
                secondaryCtaLabel: "Docs",
                secondaryCtaHref: "/tools",
              },
            },
            {
              type: "CustomHtmlEmbed",
              props: {
                heading: "Release Note",
                html: '<h3>Safe</h3><script>alert("xss")</script><p>Clean copy</p>',
              },
            },
          ],
        },
      },
    ],
  };

  const result = sanitizeAndRepairComposableSite(dirty, {
    projectId: "proj-c4-test",
    fallbackName: "Fallback",
  });

  assert.equal(result.droppedBlockCount, 1);
  assert.ok(result.repairedBlockCount >= 2);
  assert.equal(result.site.pages[0]?.slug, "home");
  assert.equal(result.site.theme.accent, "cobalt");

  const hero = result.site.pages[0]?.data.content[0];
  assert.equal(hero?.type, "HeroSplitMedia");
  assert.equal(hero?.props.primaryCtaHref, "#");
  assert.equal(hero?.props.secondaryCtaHref, "/tools");

  const embed = result.site.pages[0]?.data.content[1];
  assert.equal(embed?.type, "CustomHtmlEmbed");
  assert.ok(!String(embed?.props.html).includes("<script"));
});

test("classifyPromptIntent routes Multi-Tool, Single-Tool, Analytics, and SaaS prompts across 2 tiers", () => {
  const multiTool = classifyPromptIntent({
    prompt: "Create a dark multi-tool AI SEO tools hub called RankForge",
  });
  assert.equal(multiTool.archetype, "multi-tool-hub");
  assert.equal(multiTool.modelTier, "reasoning");
  assert.equal(multiTool.inferredTheme.mode, "dark");
  assert.ok(multiTool.inferredToolSlugs.includes("on-page-ai-seo-analyzer"));

  const singleTool = classifyPromptIntent({
    prompt: "Build a focused schema generator tool for marketers",
  });
  assert.equal(singleTool.archetype, "single-tool-app");
  assert.equal(singleTool.modelTier, "fast");

  const analytics = classifyPromptIntent({
    prompt: "Build a SaaS analytics dashboard with KPI metrics and sortable data grid",
  });
  assert.equal(analytics.archetype, "analytics-dashboard");
  assert.equal(analytics.modelTier, "reasoning");
});

test("buildDeterministicFallbackSite generates valid renderable multi-page ASTs for all archetypes", () => {
  const registered = new Set<string>(REGISTERED_COMPOSABLE_BLOCK_TYPES);
  const prompts = [
    "Build a multi-tool AI SEO directory hub for SearchCraft",
    "Build a single tool readability checker app for ClarityWrite",
    "Build an analytics dashboard with KPI metrics and data grid for PulseOps",
    "Build a clean SaaS landing page for MetricFlow",
  ];

  for (const prompt of prompts) {
    const intent = classifyPromptIntent({ prompt });
    const site = buildDeterministicFallbackSite({ prompt, projectId: "test-proj" }, intent);
    const validated = validateComposableSiteDocument(site);
    assert.equal(validated.pages[0]?.slug, "home");

    for (const page of validated.pages) {
      for (const block of page.data.content) {
        assert.ok(registered.has(block.type), `Unregistered block ${block.type}`);
        const html = renderBlock(block.type, block.props);
        assert.ok(html.length > 0, `Empty HTML for ${block.type}`);
        assert.ok(!html.includes("data-block-fallback"), `Fallback hit on ${block.type}`);
      }
    }
  }
});

test("generateComposableSiteFromPrompt returns valid site + metadata in deterministic mode", async () => {
  const systemPrompt = buildPromptToSiteSystemPrompt();
  assert.ok(systemPrompt.includes("ToolHubHeroBlock"));
  assert.ok(COMPOSABLE_COMPACT_BLOCK_CATALOG.includes("SortableDataGrid"));

  const result = await generateComposableSiteFromPrompt({
    prompt: "Create a multi-tool SEO tools hub called RankLab with 3 pages",
    pageCount: 3,
    deterministicOnly: true,
  });

  assert.equal(result.meta.source, "deterministic-fallback");
  assert.equal(result.meta.archetype, "multi-tool-hub");
  assert.equal(result.site.pages.length, 3);
  assert.equal(result.site.pages[0]?.slug, "home");
});
