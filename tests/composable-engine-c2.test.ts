import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import ReactDOMServer from "react-dom/server";
import { toolPath } from "../features/tool-catalog/catalog";
import {
  PHASE_C2_BLOCK_CATEGORIES,
  REGISTERED_COMPOSABLE_BLOCK_TYPES,
  getDemoComposableSiteDocument,
  sanitizePuckData,
  validateComposableSiteDocument,
} from "../features/website-builder/composable/schema";
import { composableRenderConfig } from "../features/website-builder/composable/registry";
import { composableEditorConfig } from "../features/website-builder/composable/editor-config";

function renderBlock(blockType: string, props: Record<string, unknown>): string {
  const component =
    composableRenderConfig.components[
      blockType as keyof typeof composableRenderConfig.components
    ];
  assert.ok(component, `Missing renderer for block ${blockType}`);
  const RenderFn = component.render as React.ComponentType<Record<string, unknown>>;
  return ReactDOMServer.renderToStaticMarkup(React.createElement(RenderFn, props));
}

test("all 27 Phase C2 blocks + 3 compat blocks (30 total) are registered cleanly across Puck configs", () => {
  const categoryCoreCount =
    PHASE_C2_BLOCK_CATEGORIES.layout.length +
    PHASE_C2_BLOCK_CATEGORIES.heroes.length +
    PHASE_C2_BLOCK_CATEGORIES.marketing.length +
    PHASE_C2_BLOCK_CATEGORIES.toolWebsite.length;

  assert.equal(categoryCoreCount, 27, "Expected 27 core Phase C2 blocks");
  assert.ok(REGISTERED_COMPOSABLE_BLOCK_TYPES.length >= 30, "Expected at least 30 registered blocks");

  for (const blockType of REGISTERED_COMPOSABLE_BLOCK_TYPES) {
    assert.ok(
      blockType in composableRenderConfig.components,
      `Missing ${blockType} in composableRenderConfig.components`,
    );
    assert.ok(
      blockType in composableEditorConfig.components,
      `Missing ${blockType} in composableEditorConfig.components`,
    );
  }

  assert.equal(
    composableEditorConfig.categories?.toolWebsite?.components?.length,
    6,
  );
  assert.equal(
    composableEditorConfig.categories?.heroes?.components?.length,
    5,
  );
  assert.equal(
    composableEditorConfig.categories?.marketing?.components?.length,
    10,
  );
  assert.equal(
    composableEditorConfig.categories?.layout?.components?.length,
    6,
  );
  assert.equal(composableEditorConfig.categories?.other?.visible, false);
});

test("all 30 registered composable blocks render non-empty HTML with empty props {} and zero fallback crashes", () => {
  for (const blockType of REGISTERED_COMPOSABLE_BLOCK_TYPES) {
    const html = renderBlock(blockType, {});
    assert.ok(html.length > 0, `Expected non-empty HTML for ${blockType}`);
    assert.ok(
      !html.includes("data-block-fallback"),
      `Unexpected error fallback when rendering empty props for ${blockType}`,
    );
  }
});

test("dangerous href values are sanitized across layout, hero, marketing, and tool blocks", () => {
  const sanitizedChecks: Array<[string, Record<string, unknown>]> = [
    [
      "SiteHeader",
      {
        brandName: "Safe Header",
        links: [{ label: "Bad", href: "javascript:alert(1)" }],
        ctaLabel: "Go",
        ctaHref: "data:text/html,<script>",
      },
    ],
    [
      "HeroSplitMedia",
      {
        heading: "Safe Split",
        primaryCtaLabel: "Run",
        primaryCtaHref: "javascript:void(0)",
        secondaryCtaLabel: "Docs",
        secondaryCtaHref: "vbscript:msgbox(1)",
        imageUrl: "javascript:alert(1)",
      },
    ],
    [
      "PricingTierTable",
      {
        tiers: [
          {
            name: "Pro",
            price: "$12",
            highlighted: true,
            ctaLabel: "Buy",
            ctaHref: "javascript:alert(2)",
            features: [{ text: "Credits" }],
          },
        ],
      },
    ],
  ];

  for (const [blockType, props] of sanitizedChecks) {
    const html = renderBlock(blockType, props);
    assert.ok(!html.includes("javascript:"), `javascript: leaked in ${blockType}`);
    assert.ok(!html.includes("vbscript:"), `vbscript: leaked in ${blockType}`);
    assert.ok(!html.includes("data:text/html"), `data: URI leaked in ${blockType}`);
  }
});

test("Category 7 interactive tool block variants render with authentic /tools/[slug] links", () => {
  const heroVariants = [
    "matte-search-first",
    "split-live-mini",
    "centered-editorial",
    "bento-quick-launch",
    "minimal-typographic",
  ] as const;

  for (const variant of heroVariants) {
    const html = renderBlock("ToolHubHeroBlock", {
      variant,
      heading: `Hub (${variant})`,
      toolSlugsCsv: "on-page-ai-seo-analyzer,meta-title-generator",
    });
    assert.ok(html.includes(`Hub (${variant})`));
    assert.ok(html.includes(toolPath("on-page-ai-seo-analyzer")));
  }

  const directoryVariants = [
    "clean-4-element",
    "compact-icon-row",
    "category-buckets",
    "bento-featured",
    "searchable-table",
  ] as const;

  for (const variant of directoryVariants) {
    const html = renderBlock("ToolDirectoryGridBlock", {
      variant,
      columns: 3,
      heading: `Directory (${variant})`,
      maxItems: 6,
    });
    assert.ok(html.includes(`Directory (${variant})`));
    assert.ok(html.includes("/tools/"));
  }

  const singleLayouts = [
    "overlapping-card",
    "split-input-preview",
    "full-bleed",
  ] as const;

  for (const layout of singleLayouts) {
    const html = renderBlock("SingleToolHeroWorkspaceBlock", {
      layout,
      toolSlug: "json-ld-schema-generator",
      heading: `Workspace (${layout})`,
    });
    assert.ok(html.includes(`Workspace (${layout})`));
    assert.ok(html.includes(toolPath("schema-markup-generator")));
  }

  const blogVariants = [
    "editorial-cards",
    "magazine-featured",
    "compact-list",
  ] as const;

  for (const variant of blogVariants) {
    const html = renderBlock("SyncedWriterBlogGridBlock", {
      variant,
      columns: 3,
      heading: `Guides (${variant})`,
    });
    assert.ok(html.includes(`Guides (${variant})`));
  }
});

test("getDemoComposableSiteDocument includes core showcase pages, validates lazily, and sanitizes cleanly", () => {
  const demo = getDemoComposableSiteDocument();
  const validated = validateComposableSiteDocument(demo);

  const slugs = new Set(validated.pages.map((p) => p.slug));
  for (const requiredSlug of ["home", "tools", "showcase", "about"]) {
    assert.ok(slugs.has(requiredSlug), `Expected ${requiredSlug} page in demo document`);
  }

  for (const page of validated.pages) {
    const sanitized = sanitizePuckData({
      ...page.data,
      content: [
        ...page.data.content,
        { type: "MaliciousUnknownBlock", props: { bad: true } },
      ],
    });
    assert.equal(sanitized.content.length, page.data.content.length);
  }
});
