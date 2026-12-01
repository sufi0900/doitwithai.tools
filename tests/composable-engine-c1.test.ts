import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import React from "react";
import ReactDOMServer from "react-dom/server";
import {
  DEFAULT_SITE_DOCUMENT,
  getSiteEngine,
  validateSiteDocument,
} from "../features/website-builder/domain/site-document";
import {
  DEMO_COMPOSABLE_SLUG,
  createDefaultComposableSiteDocument,
  getDemoComposableSiteDocument,
  sanitizePuckData,
  validateComposableSiteDocument,
} from "../features/website-builder/composable/schema";
import {
  composableRenderConfig,
  safeHref,
} from "../features/website-builder/composable/registry";

function parseSemverTuple(raw: string): [number, number, number] {
  const clean = raw.replace(/^[^\d]*/, "");
  const parts = clean.split(".").map((part) => Number.parseInt(part, 10) || 0);
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0];
}

function compareSemver(a: [number, number, number], b: [number, number, number]): number {
  for (let i = 0; i < 3; i += 1) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return 0;
}

test("package.json pins @puckeditor/core >= 0.24.2 and zod >= 4.5.0", () => {
  const pkgPath = path.resolve(process.cwd(), "package.json");
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8")) as {
    dependencies: Record<string, string>;
  };
  assert.ok(pkg.dependencies["@puckeditor/core"], "Missing @puckeditor/core");
  assert.ok(pkg.dependencies.zod, "Missing zod");
  assert.ok(
    compareSemver(parseSemverTuple(pkg.dependencies["@puckeditor/core"]), [0, 24, 2]) >= 0,
    `Expected @puckeditor/core >= 0.24.2, got ${pkg.dependencies["@puckeditor/core"]}`,
  );
  assert.ok(
    compareSemver(parseSemverTuple(pkg.dependencies.zod), [4, 5, 0]) >= 0,
    `Expected zod >= 4.5.0, got ${pkg.dependencies.zod}`,
  );
});

test("siteDocumentSchema preserves signature default engine and supports engine=composable", () => {
  const signatureDoc = validateSiteDocument(DEFAULT_SITE_DOCUMENT);
  assert.equal(getSiteEngine(signatureDoc), "signature");

  const composableSiteDoc = validateSiteDocument({
    ...DEFAULT_SITE_DOCUMENT,
    engine: "composable",
    composable: getDemoComposableSiteDocument(),
  });
  assert.equal(getSiteEngine(composableSiteDoc), "composable");
});

test("lazy validateComposableSiteDocument accepts multi-page sites and rejects invalid slugs/themes", () => {
  const demo = getDemoComposableSiteDocument();
  assert.equal(demo.slug, DEMO_COMPOSABLE_SLUG);
  assert.ok(demo.pages.length >= 2);
  const parsed = validateComposableSiteDocument(demo);
  assert.equal(parsed.engine, "composable");

  const created = createDefaultComposableSiteDocument({
    projectId: "proj-custom-1",
    name: "SaaS Analytics Hub",
  });
  assert.equal(created.slug, "saas-analytics-hub");
  assert.equal(validateComposableSiteDocument(created).pages.length, 2);

  assert.throws(() =>
    validateComposableSiteDocument({
      ...demo,
      slug: "Invalid Slug!",
    }),
  );

  assert.throws(() =>
    validateComposableSiteDocument({
      ...demo,
      theme: {
        ...demo.theme,
        surface: "unsupported-neon",
      },
    }),
  );

  assert.throws(() =>
    validateComposableSiteDocument({
      ...demo,
      pages: [],
    }),
  );
});

test("sanitizePuckData removes unregistered/malformed blocks and retains registered blocks", () => {
  const dirty = {
    root: { props: { title: "Safe Root" } },
    content: [
      { type: "InjectedScriptBlock", props: { script: "alert(1)" } },
      "not-an-object",
      null,
      {
        type: "HeroSection",
        props: {
          heading: "Verified Hero",
          variant: "matte-dark",
        },
      },
      {
        type: "CtaBanner",
        props: {
          heading: "Next Step",
          buttonLabel: "Go",
          buttonHref: "/tools",
        },
      },
    ],
    zones: {
      sidebar: [
        { type: "UnknownWidget", props: {} },
        { type: "RichTextBlock", props: { heading: "Sidebar Note", body: "Text" } },
      ],
    },
  };

  const clean = sanitizePuckData(dirty);
  assert.equal(clean.content.length, 2);
  assert.equal(clean.content[0]?.type, "HeroSection");
  assert.ok(typeof clean.content[0]?.props.id === "string");
  assert.equal(clean.content[1]?.type, "CtaBanner");
  assert.equal(clean.zones?.sidebar?.length, 1);
  assert.equal(clean.zones?.sidebar?.[0]?.type, "RichTextBlock");
});

test("composableRenderConfig renders all 4 starter blocks cleanly even with missing props and sanitizes hrefs", () => {
  assert.equal(safeHref("javascript:alert(1)"), "#");
  assert.equal(safeHref("data:text/html,<script>"), "#");
  assert.equal(safeHref("/c/demo-composable/about"), "/c/demo-composable/about");
  assert.equal(safeHref("https://doitwithai.tools/tools"), "https://doitwithai.tools/tools");

  const blocks = [
    ["HeroSection", { heading: "Verified Heading", primaryCtaLabel: "Click", primaryCtaHref: "javascript:alert(1)" }],
    ["FeatureGrid", { heading: "Feature Title", items: null }],
    ["RichTextBlock", { heading: "Body Title", body: "Paragraph one.\n\nParagraph two." }],
    ["CtaBanner", { heading: "Banner Title", buttonLabel: "Run", buttonHref: "javascript:void(0)" }],
  ] as const;

  for (const [blockName, props] of blocks) {
    const renderer = composableRenderConfig.components[blockName].render as (
      input: Record<string, unknown>,
    ) => React.ReactNode;
    const html = ReactDOMServer.renderToStaticMarkup(
      React.createElement(renderer as React.ComponentType<Record<string, unknown>>, {
        ...(props as Record<string, unknown>),
      }),
    );
    assert.ok(html.length > 0, `Expected non-empty HTML for ${blockName}`);
    assert.ok(!html.includes("data-block-fallback"), `Unexpected fallback for ${blockName}`);
    assert.ok(!html.includes("javascript:"), `Unsafe href leaked in ${blockName}`);
  }
});
