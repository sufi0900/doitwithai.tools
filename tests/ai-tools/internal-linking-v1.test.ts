import test from "node:test";
import assert from "node:assert/strict";
import {
  buildNaturalInternalLinkDirective,
  classifyInternalPageType,
  cleanNaturalTitle,
  discoverBalancedSitemapLinks,
  rankUniversalSectionLinks,
} from "../../features/writer-workspace/internal-linking-engine";

test("classifyInternalPageType accurately classifies universal site URLs across industries", () => {
  assert.equal(classifyInternalPageType("https://doitwithai.tools/"), "homepage");
  assert.equal(classifyInternalPageType("https://doitwithai.tools/ai-seo/what-is-ai-seo"), "blog_guide");
  assert.equal(classifyInternalPageType("https://doitwithai.tools/tools/keyword-clustering-tool"), "tool_app");
  assert.equal(classifyInternalPageType("https://acme-agency.com/services/technical-seo"), "service_product");
  assert.equal(classifyInternalPageType("https://newsroom.example/2026/12/rate-decision"), "news_update");
  assert.equal(classifyInternalPageType("https://acme.com/blog"), "pillar_hub");
  assert.equal(classifyInternalPageType("https://acme.com/login"), "utility");
  assert.equal(classifyInternalPageType("https://acme.com/privacy-policy"), "utility");
});

test("cleanNaturalTitle strips raw homepage H1 marketing taglines", () => {
  const cleaned = cleanNaturalTitle(
    "https://doitwithai.tools/",
    "Put AI to work on your SEO and content",
    "homepage",
  );
  assert.equal(cleaned, "doitwithai.tools");

  const cleanBlog = cleanNaturalTitle(
    "https://doitwithai.tools/ai-seo/topical-authority-guide",
    "Topical Authority Guide | Do It With AI Tools",
    "blog_guide",
  );
  assert.equal(cleanBlog, "Topical Authority Guide");
});

test("rankUniversalSectionLinks blocks homepage mid-article and balances blogs vs tools", () => {
  const candidates = [
    {
      url: "https://doitwithai.tools/",
      title: "Put AI to work on your SEO and content",
      kind: "internal" as const,
      snippet: "AI SEO platform",
    },
    {
      url: "https://doitwithai.tools/ai-seo/semantic-seo-topical-maps",
      title: "Semantic SEO and Topical Maps Explained",
      kind: "internal" as const,
      snippet: "How topical maps build entity authority for semantic search.",
    },
    {
      url: "https://doitwithai.tools/tools/keyword-clustering-tool",
      title: "Keyword Clustering Tool",
      kind: "internal" as const,
      snippet: "Cluster semantic keywords by intent.",
    },
  ];

  // Mid-article conceptual section after 2 prior tool links -> must exclude homepage and rank blog first!
  const ranked = rankUniversalSectionLinks({
    sectionHeading: "Why Semantic Entities Outperform Isolated Keywords",
    subheadings: ["Building Topical Maps Around Entity Relationships"],
    topic: "topical map using ai",
    sectionIndex: 2,
    totalSections: 6,
    candidates,
    priorLinksInserted: [
      "https://doitwithai.tools/tools/search-intent-checker",
      "https://doitwithai.tools/tools/entity-gap-finder",
    ],
  });

  assert.ok(!ranked.some((r) => r.pageType === "homepage"), "Homepage must not appear mid-article");
  assert.equal(ranked[0]?.pageType, "blog_guide", "Blog guide must outrank tool after 2 prior tool links");

  const directive = buildNaturalInternalLinkDirective(ranked);
  assert.match(directive, /NEVER paste a raw H1 heading/i);
  assert.match(directive, /NEVER repeat 'using this tool'/i);
});

test("discoverBalancedSitemapLinks does not starve blog posts behind 120 tool URLs", async () => {
  const toolLocs = Array.from(
    { length: 130 },
    (_, i) => `<url><loc>https://example.com/tools/seo-tool-${i + 1}</loc></url>`,
  ).join("");
  const blogLocs = [
    `<url><loc>https://example.com/ai-seo/topical-map-architecture</loc></url>`,
    `<url><loc>https://example.com/blog/internal-linking-strategy</loc></url>`,
    `<url><loc>https://example.com/services/seo-consulting</loc></url>`,
  ].join("");
  const mockSitemap = `<?xml version="1.0"?><urlset>${toolLocs}${blogLocs}</urlset>`;

  const res = await discoverBalancedSitemapLinks({
    rawSiteUrl: "https://example.com",
    topic: "topical map architecture",
    keyword: "internal linking strategy",
    fetcher: (async () => ({ status: 200, html: mockSitemap, url: "https://example.com/sitemap.xml" })) as any,
    maxResults: 12,
  });

  const urls = res.links.map((l) => l.url);
  assert.ok(
    urls.includes("https://example.com/ai-seo/topical-map-architecture"),
    "Blog post after index 130 must be discovered and prioritized",
  );
  assert.ok(
    urls.includes("https://example.com/services/seo-consulting"),
    "Service page must also be represented in balanced inventory",
  );
});
