import test from "node:test";
import assert from "node:assert/strict";
import {
  buildExternalCitationDirective,
  buildHtmlRelAttribute,
  classifyExternalSourceRole,
  inferWorkspaceExternalPolicy,
  partitionResearchSources,
  resolveExternalRelQualifier,
  selectSectionExternalEvidence,
} from "../../features/writer-workspace/external-linking-engine";

test("classifies global URLs into 6 universal source roles", () => {
  assert.equal(
    classifyExternalSourceRole(
      "https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links",
    ),
    "official_authority",
  );
  assert.equal(
    classifyExternalSourceRole(
      "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500",
    ),
    "official_authority",
  );
  assert.equal(
    classifyExternalSourceRole("https://arxiv.org/abs/2311.09735"),
    "primary_study_dataset",
  );
  assert.equal(
    classifyExternalSourceRole("https://www.reuters.com/technology/ai-search-update"),
    "original_reporting",
  );
  assert.equal(
    classifyExternalSourceRole("https://ahrefs.com/pricing"),
    "first_party_vendor",
  );
  assert.equal(
    classifyExternalSourceRole("https://random-seo-agency.example/blog/seo-tips"),
    "secondary_blog",
  );
});

test("infers consequential_ymyl, comparison_review, news_commentary, and guide_tutorial policies", () => {
  assert.equal(
    inferWorkspaceExternalPolicy({ topic: "Australian Student Visa 500 eligibility rules" }),
    "consequential_ymyl",
  );
  assert.equal(
    inferWorkspaceExternalPolicy({ topic: "Best SEO tools comparison 2027" }),
    "comparison_review",
  );
  assert.equal(
    inferWorkspaceExternalPolicy({ archetype: "news-update", topic: "Google Core Update" }),
    "news_commentary",
  );
  assert.equal(
    inferWorkspaceExternalPolicy({ archetype: "how-to", topic: "How to build a topical map" }),
    "guide_tutorial",
  );
});

test("enforces 3-domain isolation & suppresses declared competitors in guides while keeping them in Competitor Intel Bucket A", () => {
  const result = partitionResearchSources({
    ownSiteOrigin: "https://doitwithai.tools",
    declaredCompetitorDomains: ["competitor-seo.com"],
    policy: "guide_tutorial",
    topicQuery: "crawlable links google search seo guide",
    currentYear: 2026,
    candidates: [
      {
        url: "https://doitwithai.tools/blog/internal-linking",
        title: "Internal Linking Guide",
        snippet: "Our own blog post about crawlable links.",
      },
      {
        url: "https://competitor-seo.com/blog/crawlable-links",
        title: "Crawlable Links SEO Guide",
        snippet: "Competitor guide on crawlable links and google search.",
      },
      {
        url: "https://developers.google.com/search/docs/crawling-indexing/links-crawlable",
        title: "Google Search Central: Links Crawlable",
        snippet: "Official Google Search documentation for crawlable links.",
      },
    ],
  });

  // Own site excluded from external bucket
  assert.deepEqual(
    result.approvedExternalBucket.map((x) => x.domain),
    ["developers.google.com"],
  );
  // Declared competitor routed strictly to read-only Competitor Intel Bucket A
  assert.deepEqual(
    result.competitorIntelBucket.map((x) => x.domain),
    ["competitor-seo.com"],
  );
  assert.equal(
    result.suppressedOrHeld.some(
      (x) => x.domain === "doitwithai.tools" && x.policyDecision === "suppressed_own_site",
    ),
    true,
  );
});

test("holds non-official agency blogs for review on consequential/YMYL visa topics", () => {
  const result = partitionResearchSources({
    policy: "consequential_ymyl",
    topicQuery: "Australian student visa 500 financial requirements",
    currentYear: 2026,
    candidates: [
      {
        url: "https://migration-agency-blog.example/blog/student-visa-500",
        title: "Student Visa 500 Financial Requirements",
        snippet: "Agency summary of Australian student visa 500 rules.",
      },
      {
        url: "https://immi.homeaffairs.gov.au/visas/student-500",
        title: "Department of Home Affairs: Student visa (subclass 500)",
        snippet: "Official Australian student visa 500 eligibility and financial requirements.",
      },
    ],
  });

  assert.deepEqual(
    result.approvedExternalBucket.map((x) => x.domain),
    ["immi.homeaffairs.gov.au"],
  );
  assert.equal(
    result.suppressedOrHeld.find((x) => x.domain === "migration-agency-blog.example")
      ?.policyDecision,
    "hold_for_review",
  );
});

test("allows official competitor product pages in comparison_review while enforcing rel='sponsored' for affiliates", () => {
  const result = partitionResearchSources({
    declaredCompetitorDomains: ["ahrefs.com"],
    policy: "comparison_review",
    topicQuery: "best seo tools comparison pricing features",
    currentYear: 2026,
    candidates: [
      {
        url: "https://ahrefs.com/pricing",
        title: "Ahrefs Pricing & Features",
        snippet: "Official pricing and features for Ahrefs SEO tools.",
        commercialRelation: "affiliate",
      },
    ],
  });

  assert.equal(result.approvedExternalBucket.length, 1);
  assert.equal(result.approvedExternalBucket[0]?.relQualifier, "sponsored");
  assert.equal(resolveExternalRelQualifier("editorial"), "");
  assert.equal(buildHtmlRelAttribute("affiliate", true), "noopener noreferrer sponsored");
  assert.equal(buildHtmlRelAttribute("editorial", true), "noopener noreferrer");
});

test("filters out irrelevant and stale competitor URLs via Relevance and Freshness Gates", () => {
  const result = partitionResearchSources({
    declaredCompetitorDomains: ["irrelevant-bakery.example", "old-seo-2019.example"],
    policy: "guide_tutorial",
    topicQuery: "ai content writer external linking strategy",
    currentYear: 2026,
    candidates: [
      {
        url: "https://irrelevant-bakery.example/sourdough-recipes",
        title: "Best Sourdough Bread Recipes",
        snippet: "Flour, yeast, and oven temperatures for artisan bread.",
      },
      {
        url: "https://old-seo-2019.example/blog/external-linking-2019",
        title: "External Linking Strategy 2019",
        snippet: "Outdated 2019 guide to external linking.",
      },
    ],
  });

  assert.equal(result.competitorIntelBucket.length, 0);
  assert.equal(
    result.suppressedOrHeld.find((x) => x.domain === "irrelevant-bakery.example")
      ?.policyDecision,
    "ignored_irrelevant",
  );
  assert.equal(
    result.suppressedOrHeld.find((x) => x.domain === "old-seo-2019.example")
      ?.policyDecision,
    "ignored_stale",
  );
});

test("selects non-repeating section evidence and generates a concise low-noise prompt directive", () => {
  const { approvedExternalBucket } = partitionResearchSources({
    policy: "news_commentary",
    topicQuery: "google ai search update reuters",
    currentYear: 2026,
    candidates: [
      {
        url: "https://www.reuters.com/technology/google-ai-search-update",
        title: "Reuters: Google AI Search Update",
        snippet: "Original reporting on Google AI search rollout.",
      },
      {
        url: "https://developers.google.com/search/docs/appearance/ai-features",
        title: "Google Search Central: AI Features",
        snippet: "Official Google documentation for AI search features.",
      },
    ],
  });

  const selected = selectSectionExternalEvidence({
    approvedSources: approvedExternalBucket,
    sectionHeading: "What Google Announced",
    alreadyUsedUrls: ["https://www.reuters.com/technology/google-ai-search-update"],
  });

  assert.equal(selected.length, 1);
  assert.equal(selected[0]?.domain, "developers.google.com");

  const directive = buildExternalCitationDirective({
    sectionEvidence: selected,
    policy: "news_commentary",
  });
  assert.ok(directive.includes("Approved external evidence"));
  assert.ok(directive.includes("developers.google.com"));
});
