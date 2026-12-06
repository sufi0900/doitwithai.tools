import { describe, expect, it } from "vitest";
import {
  buildExternalCitationDirective,
  buildHtmlRelAttribute,
  classifyExternalSourceRole,
  inferWorkspaceExternalPolicy,
  partitionResearchSources,
  resolveExternalRelQualifier,
  selectSectionExternalEvidence,
} from "@/features/writer-workspace/external-linking-engine";

describe("Universal 2027 External Linking & 3-Domain Isolation Engine (Phase 1)", () => {
  it("classifies global URLs into 6 universal source roles", () => {
    expect(
      classifyExternalSourceRole(
        "https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links",
      ),
    ).toBe("official_authority");
    expect(
      classifyExternalSourceRole(
        "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500",
      ),
    ).toBe("official_authority");
    expect(
      classifyExternalSourceRole("https://arxiv.org/abs/2311.09735"),
    ).toBe("primary_study_dataset");
    expect(
      classifyExternalSourceRole("https://www.reuters.com/technology/ai-search-update"),
    ).toBe("original_reporting");
    expect(
      classifyExternalSourceRole("https://ahrefs.com/pricing"),
    ).toBe("first_party_vendor");
    expect(
      classifyExternalSourceRole("https://random-seo-agency.example/blog/seo-tips"),
    ).toBe("secondary_blog");
  });

  it("infers consequential_ymyl, comparison_review, news_commentary, and guide_tutorial policies", () => {
    expect(
      inferWorkspaceExternalPolicy({ topic: "Australian Student Visa 500 eligibility rules" }),
    ).toBe("consequential_ymyl");
    expect(
      inferWorkspaceExternalPolicy({ topic: "Best SEO tools comparison 2027" }),
    ).toBe("comparison_review");
    expect(
      inferWorkspaceExternalPolicy({ archetype: "news-update", topic: "Google Core Update" }),
    ).toBe("news_commentary");
    expect(
      inferWorkspaceExternalPolicy({ archetype: "how-to", topic: "How to build a topical map" }),
    ).toBe("guide_tutorial");
  });

  it("enforces 3-domain isolation & suppresses declared competitors in guides while keeping them in Competitor Intel Bucket A", () => {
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
    expect(result.approvedExternalBucket.map((x) => x.domain)).toEqual([
      "developers.google.com",
    ]);
    // Declared competitor routed strictly to read-only Competitor Intel Bucket A
    expect(result.competitorIntelBucket.map((x) => x.domain)).toEqual([
      "competitor-seo.com",
    ]);
    expect(
      result.suppressedOrHeld.some(
        (x) => x.domain === "doitwithai.tools" && x.policyDecision === "suppressed_own_site",
      ),
    ).toBe(true);
  });

  it("holds non-official agency blogs for review on consequential/YMYL visa topics", () => {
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

    expect(result.approvedExternalBucket.map((x) => x.domain)).toEqual([
      "immi.homeaffairs.gov.au",
    ]);
    expect(
      result.suppressedOrHeld.find((x) => x.domain === "migration-agency-blog.example")
        ?.policyDecision,
    ).toBe("hold_for_review");
  });

  it("allows official competitor product pages in comparison_review while enforcing rel='sponsored' for affiliates", () => {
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

    expect(result.approvedExternalBucket).toHaveLength(1);
    expect(result.approvedExternalBucket[0]?.relQualifier).toBe("sponsored");
    expect(resolveExternalRelQualifier("editorial")).toBe("");
    expect(buildHtmlRelAttribute("affiliate", true)).toBe("noopener noreferrer sponsored");
    expect(buildHtmlRelAttribute("editorial", true)).toBe("noopener noreferrer");
  });

  it("filters out irrelevant and stale competitor URLs via Relevance and Freshness Gates", () => {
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

    expect(result.competitorIntelBucket).toHaveLength(0);
    expect(
      result.suppressedOrHeld.find((x) => x.domain === "irrelevant-bakery.example")
        ?.policyDecision,
    ).toBe("ignored_irrelevant");
    expect(
      result.suppressedOrHeld.find((x) => x.domain === "old-seo-2019.example")
        ?.policyDecision,
    ).toBe("ignored_stale");
  });

  it("selects non-repeating section evidence and generates a concise low-noise prompt directive", () => {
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

    expect(selected).toHaveLength(1);
    expect(selected[0]?.domain).toBe("developers.google.com");

    const directive = buildExternalCitationDirective({
      sectionEvidence: selected,
      policy: "news_commentary",
    });
    expect(directive).toContain("Approved external evidence");
    expect(directive).toContain("developers.google.com");
  });
});
