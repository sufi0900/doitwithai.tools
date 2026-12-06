import { describe, expect, it } from "vitest";
import {
  planArticleInfographicLayouts,
  selectDiversePrismLayout,
} from "@/lib/blog-infographic-studio/layout-diversity";
import {
  buildStandaloneInfographicAltText,
  condenseCompletePhrase,
  makeStandaloneInfographicCopy,
  stripMarkdownForInfographic,
} from "@/lib/blog-infographic-studio/standalone-copy";

describe("Module 3: Section Infographic Diversity & Standalone Copy Engine", () => {
  it("eliminates 5x identical winding-roadmap templates across a 6-section Topical Map guide", () => {
    const sections = [
      { title: "Topical Authority and Semantic Search: Why Structure Beats Keywords", nodeCount: 3 },
      { title: "Step 1: Extract Core Entities and Seed Scopes with AI", nodeCount: 3 },
      { title: "Step 2: Deconstruct Entities into Subtopics, Modifiers, and Attributes", nodeCount: 3 },
      { title: "Step 3: Cluster Semantic Keywords and Disambiguate Search Intent", nodeCount: 3 },
      { title: "Step 4: Architect Pillar-Cluster Hierarchies and Internal Linking Paths", nodeCount: 4 },
      { title: "Step 5: Prioritize Production and Maintain Topical Momentum", nodeCount: 4 },
    ];

    const layouts = planArticleInfographicLayouts(sections);
    expect(layouts).toHaveLength(6);

    // Zero consecutive duplicate layouts
    for (let i = 1; i < layouts.length; i++) {
      expect(layouts[i]).not.toBe(layouts[i - 1]);
    }

    // At least 5 distinct layouts across 6 sections (never 5x winding-roadmap!)
    const uniqueCount = new Set(layouts).size;
    expect(uniqueCount).toBeGreaterThanOrEqual(5);
  });

  it("never selects the same layout as the immediately preceding section even when compatibleLayouts has only 1 preferred default", () => {
    const picked = selectDiversePrismLayout({
      compatibleLayouts: ["winding-roadmap", "pipeline-flow", "zigzag-flowchart"],
      usedLayouts: ["winding-roadmap"],
      sectionTitle: "Step 2: Validate Entities",
      nodeCount: 3,
    });
    expect(picked).not.toBe("winding-roadmap");
  });

  it("strips raw Markdown blockquotes (> Key Takeaway:) and formatting tokens cleanly", () => {
    const raw =
      "> **Key Takeaway:** AI accelerates [entity extraction](https://example.com), while **manual review** ensures `schema` parity.";
    const cleaned = stripMarkdownForInfographic(raw);
    expect(cleaned).not.toContain(">");
    expect(cleaned).not.toContain("**");
    expect(cleaned).not.toContain("`");
    expect(cleaned).not.toContain("https://");
    expect(cleaned).toContain("AI accelerates entity extraction");
  });

  it("removes article-dependent deictic phrasing so infographics are standalone and shareable", () => {
    const copy1 = makeStandaloneInfographicCopy(
      "In this section, use this template as your website to map pillars.",
    );
    expect(copy1.toLowerCase()).not.toContain("in this section");
    expect(copy1.toLowerCase()).not.toContain("use this template");

    const copy2 = makeStandaloneInfographicCopy(
      "Apply these 3 pillars of Topical Authority to build durable rankings.",
    );
    expect(copy2.toLowerCase()).not.toContain("apply these");
    expect(copy2).toContain("Core 3 pillars of Topical Authority");
  });

  it("condenses titles cleanly without dangling trailing articles or prepositions", () => {
    const condensed = condenseCompletePhrase(
      "The Anatomy of an Exhaustive Topical Map Architecture for Enterprise Sites",
      38,
      false,
    );
    expect(condensed.length).toBeLessThanOrEqual(38);
    expect(condensed).not.toMatch(/\b(of|an|the|for|to|and)$/i);
  });

  it("builds descriptive WCAG alt text without 'image of' prefix or mid-word truncation", () => {
    const alt = buildStandaloneInfographicAltText({
      layoutName: "3-Stage pipeline flow",
      headline: "Extract Core Entities and Seed Scopes with AI",
      nodeTitles: [
        "Define Domain Boundaries",
        "Validate Against Benchmarks",
        "Generate Seed Prompts",
      ],
    });
    expect(alt.length).toBeGreaterThanOrEqual(75);
    expect(alt.length).toBeLessThanOrEqual(150);
    expect(alt.toLowerCase()).not.toMatch(/^(image|picture|graphic)\s+of/);
    expect(alt).toMatch(/\.$/);
  });
});
