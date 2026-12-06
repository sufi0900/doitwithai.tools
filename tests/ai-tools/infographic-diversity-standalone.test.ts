import test from "node:test";
import assert from "node:assert/strict";
import {
  planArticleInfographicLayouts,
  selectDiversePrismLayout,
} from "../../lib/blog-infographic-studio/layout-diversity";
import {
  buildStandaloneInfographicAltText,
  condenseCompletePhrase,
  makeStandaloneInfographicCopy,
  stripMarkdownForInfographic,
} from "../../lib/blog-infographic-studio/standalone-copy";
import { visualFromWriterSection } from "../../lib/blog-infographic-studio/visual-brief";
import type { BlogSectionNode } from "../../lib/blog-writer/canonical-state";

test("eliminates 5x identical winding-roadmap templates across a 6-section Topical Map guide", () => {
  const sections = [
    { title: "Topical Authority and Semantic Search: Why Structure Beats Keywords", nodeCount: 3 },
    { title: "Step 1: Extract Core Entities and Seed Scopes with AI", nodeCount: 3 },
    { title: "Step 2: Deconstruct Entities into Subtopics, Modifiers, and Attributes", nodeCount: 3 },
    { title: "Step 3: Cluster Semantic Keywords and Disambiguate Search Intent", nodeCount: 3 },
    { title: "Step 4: Architect Pillar-Cluster Hierarchies and Internal Linking Paths", nodeCount: 4 },
    { title: "Step 5: Prioritize Production and Maintain Topical Momentum", nodeCount: 4 },
  ];

  const layouts = planArticleInfographicLayouts(sections);
  assert.equal(layouts.length, 6);

  // Zero consecutive duplicate layouts
  for (let i = 1; i < layouts.length; i++) {
    assert.notEqual(layouts[i], layouts[i - 1]);
  }

  // At least 5 distinct layouts across 6 sections (never 5x winding-roadmap!)
  const uniqueCount = new Set(layouts).size;
  assert.ok(uniqueCount >= 5);
});

test("never selects the same layout as the immediately preceding section even when compatibleLayouts has only 1 preferred default", () => {
  const picked = selectDiversePrismLayout({
    compatibleLayouts: ["winding-roadmap", "pipeline-flow", "zigzag-flowchart"],
    usedLayouts: ["winding-roadmap"],
    sectionTitle: "Step 2: Validate Entities",
    nodeCount: 3,
  });
  assert.notEqual(picked, "winding-roadmap");
});

test("strips raw Markdown blockquotes (> Key Takeaway:) and formatting tokens cleanly", () => {
  const raw =
    "> **Key Takeaway:** AI accelerates [entity extraction](https://example.com), while **manual review** ensures `schema` parity.";
  const cleaned = stripMarkdownForInfographic(raw);
  assert.ok(!cleaned.includes(">"));
  assert.ok(!cleaned.includes("**"));
  assert.ok(!cleaned.includes("`"));
  assert.ok(!cleaned.includes("https://"));
  assert.ok(cleaned.includes("AI accelerates entity extraction"));
});

test("removes article-dependent deictic phrasing so infographics are standalone and shareable", () => {
  const copy1 = makeStandaloneInfographicCopy(
    "In this section, use this template as your website to map pillars.",
  );
  assert.ok(!copy1.toLowerCase().includes("in this section"));
  assert.ok(!copy1.toLowerCase().includes("use this template"));

  const copy2 = makeStandaloneInfographicCopy(
    "Apply these 3 pillars of Topical Authority to build durable rankings.",
  );
  assert.ok(!copy2.toLowerCase().includes("apply these"));
  assert.ok(copy2.includes("Core 3 pillars of Topical Authority"));
});

test("condenses titles cleanly without dangling trailing articles or prepositions", () => {
  const condensed = condenseCompletePhrase(
    "The Anatomy of an Exhaustive Topical Map Architecture for Enterprise Sites",
    38,
    false,
  );
  assert.ok(condensed.length <= 38);
  assert.ok(!/\b(of|an|the|for|to|and)$/i.test(condensed));
});

test("builds descriptive WCAG alt text without 'image of' prefix or mid-word truncation", () => {
  const alt = buildStandaloneInfographicAltText({
    layoutName: "3-Stage pipeline flow",
    headline: "Extract Core Entities and Seed Scopes with AI",
    nodeTitles: [
      "Define Domain Boundaries",
      "Validate Against Benchmarks",
      "Generate Seed Prompts",
    ],
  });
  assert.ok(alt.length >= 75);
  assert.ok(alt.length <= 150);
  assert.ok(!/^(image|picture|graphic)\s+of/i.test(alt.toLowerCase()));
  assert.match(alt, /\.$/);
});

test("visualFromWriterSection diversifies repeating layouts and sanitizes leaked Markdown/deictic copy", () => {
  const section: BlogSectionNode = {
    id: "sec-step-2",
    h2Text: "Step 2: Architect Pillar-Cluster Hierarchies",
    intentSummary: "Explain cluster structure and internal link roles",
    targetWordCount: 300,
    actualWordCount: 95,
    status: "written",
    bodyMarkdown:
      "> **Key Takeaway:** In this section, use this template as your website to align hubs and spokes.\n\n1. Define core entities clearly.\n2. Map child articles cleanly.\n3. Verify internal anchor distribution.",
    subHeadings: [],
    infographicConfig: {
      id: "inf-1",
      sectionId: "sec-step-2",
      templateId: 1,
      templateSlug: "prism-winding-roadmap",
      templateName: "Winding Roadmap",
      visualEngine: "prism-antv",
      prismLayout: "winding-roadmap",
      headline: "",
      subheadline: "",
      paletteId: "blue-trust",
      aspectRatio: "4:5",
      footerSourceLabel: "",
      altText: "",
      nodes: [],
    },
  };

  const config = visualFromWriterSection(section, {
    usedLayouts: ["winding-roadmap"],
    sectionIndex: 2,
  });

  assert.notEqual(config.prismLayout, "winding-roadmap");
  assert.ok(!config.altText.includes(">"));
  assert.ok(!config.headline.toLowerCase().includes("use this template"));
  for (const node of config.nodes) {
    assert.ok(!node.detail.includes("> **"));
    assert.ok(!node.detail.toLowerCase().includes("in this section"));
  }
});
