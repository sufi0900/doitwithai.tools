import { describe, expect, it } from "vitest";
import { partitionResearchSources } from "@/features/writer-workspace/external-linking-engine";
import {
  evaluateDeclaredCompetitors,
  verifyExternalDestination,
  verifyExternalEvidenceBatch,
} from "@/features/writer-workspace/external-evidence.server";
import {
  auditAndSanitizeExternalLinks,
  mapCompetitorGapsToArticlePlacements,
  runEditorialQaAndFreshnessAudit,
} from "@/features/writer-workspace/external-linking-verify.server";

describe("External Linking Verification, SSRF Budgets & QA/Freshness Agent (Phase 2 & 3)", () => {
  it("blocks private/SSRF URLs cleanly without making network calls", async () => {
    const res = await verifyExternalDestination({
      url: "http://127.0.0.1:8080/internal-admin",
      skipCache: true,
    });
    expect(res.ok).toBe(false);
    expect(res.httpStatus).toBe(0);
    expect(res.staleReason).toMatch(/SSRF/i);
  });

  it("rejects redirect traps that land on a declared workspace competitor & flags stale notices", async () => {
    const { approvedExternalBucket } = partitionResearchSources({
      declaredCompetitorDomains: ["rival-seo.com"],
      policy: "guide_tutorial",
      topicQuery: "crawlable links seo guide",
      currentYear: 2026,
      candidates: [
        {
          url: "https://short.example/docs/crawlable-links",
          title: "Crawlable Links Doc",
          snippet: "Documentation on crawlable links.",
        },
        {
          url: "https://developers.google.com/search/docs/old-crawlable-guide",
          title: "Old Crawlable Guide",
          snippet: "Google Search Central guide on crawlable links.",
        },
      ],
    });

    const mockFetcher: any = async (url: string) => {
      if (url.includes("short.example")) {
        return {
          status: 200,
          url: "https://rival-seo.com/blog/crawlable-links",
          html: "<html><title>Rival SEO</title></html>",
        };
      }
      return {
        status: 200,
        url,
        html: "<html><title>Old Guide</title><body>This page is deprecated and replaced by a newer version.</body></html>",
      };
    };

    const batch = await verifyExternalEvidenceBatch({
      records: approvedExternalBucket,
      declaredCompetitorDomains: ["rival-seo.com"],
      fetcher: mockFetcher,
      maxLiveChecks: 4,
    });

    expect(batch.verified).toHaveLength(0);
    expect(batch.rejected).toHaveLength(2);
    expect(batch.rejected.some((r) => /competitor/i.test(r.reason))).toBe(true);
    expect(batch.rejected.some((r) => /deprecated/i.test(r.reason))).toBe(true);
  });

  it("unwraps policy-blocked competitor & hallucinated links while preserving prose, and enforces rel='sponsored'", () => {
    const { approvedExternalBucket } = partitionResearchSources({
      declaredCompetitorDomains: ["ahrefs.com"],
      policy: "comparison_review",
      topicQuery: "best seo tools comparison",
      currentYear: 2026,
      candidates: [
        {
          url: "https://ahrefs.com/pricing",
          title: "Ahrefs Pricing",
          snippet: "Official Ahrefs pricing tiers.",
          commercialRelation: "affiliate",
        },
      ],
    });

    const html =
      `<p>Compare plans on <a href="https://ahrefs.com/pricing">Ahrefs official pricing</a> ` +
      `and avoid <a href="https://hallucinated-blog.example/fake">invented benchmarks</a>.</p>`;

    const report = auditAndSanitizeExternalLinks({
      content: html,
      ownSiteOrigin: "https://doitwithai.tools",
      declaredCompetitorDomains: ["ahrefs.com"],
      approvedEvidence: approvedExternalBucket,
      policy: "comparison_review",
    });

    expect(report.sanitizedContent).toContain('rel="noopener noreferrer sponsored"');
    expect(report.sanitizedContent).not.toContain("hallucinated-blog.example");
    expect(report.sanitizedContent).toContain("invented benchmarks");
  });

  it("QA & Freshness Agent flags retired models, stale current-year claims, and unsupported YMYL visa rules", () => {
    const qa = runEditorialQaAndFreshnessAudit({
      content:
        "Currently in 2022, teams use gemini-2.5-flash for drafting. Applicants for visa subclass 500 must hold minimum funds of $29,710 to qualify.",
      policy: "consequential_ymyl",
      approvedEvidence: [],
      currentYear: 2026,
    });

    expect(qa.reviewRequired).toBe(true);
    expect(qa.findings.some((f) => f.category === "retired_reference")).toBe(true);
    expect(qa.findings.some((f) => f.category === "freshness")).toBe(true);
    expect(qa.findings.some((f) => f.category === "consequential_claim")).toBe(true);
  });

  it("evaluates declared competitors through Relevance/Freshness/Unique-Value gates and maps H2 placements", async () => {
    const mockFetcher: any = async () => ({
      status: 200,
      url: "https://competitor-seo.example/external-linking-guide",
      html: `<html><title>External Linking Strategy 2026</title><body>
        <h2>How to Audit Outbound Links</h2>
        <h2>Managing Affiliate Rel Sponsored Tags</h2>
        <h2>Handling Redirect Chains Safely</h2>
      </body></html>`,
    });

    const insights = await evaluateDeclaredCompetitors({
      competitorUrls: ["https://competitor-seo.example/external-linking-guide"],
      topicQuery: "external linking strategy outbound links",
      existingOutlineHeadings: ["How to Audit Outbound Links"],
      currentYear: 2026,
      fetcher: mockFetcher,
    });

    expect(insights[0]?.status).toBe("accepted");
    expect(insights[0]?.uniqueSubtopics).toContain("Managing Affiliate Rel Sponsored Tags");
    expect(insights[0]?.uniqueSubtopics).not.toContain("How to Audit Outbound Links");

    const wholeArticlePlacements = mapCompetitorGapsToArticlePlacements({
      uniqueSubtopics: insights[0]!.uniqueSubtopics,
      articleHeadings: [
        "Google Outbound Link Qualification and Rel Tags",
        "Technical Crawlability Checklist",
      ],
    });
    expect(wholeArticlePlacements[0]?.mode).toBe("whole_article");
    expect(wholeArticlePlacements[0]?.recommendedH2Heading).toBe(
      "Google Outbound Link Qualification and Rel Tags",
    );

    const selectionPlacements = mapCompetitorGapsToArticlePlacements({
      uniqueSubtopics: insights[0]!.uniqueSubtopics,
      articleHeadings: ["Overview"],
      selectedSectionHeading: "Qualifying Paid Links",
    });
    expect(selectionPlacements[0]?.mode).toBe("selection");
    expect(selectionPlacements[0]?.recommendedH2Heading).toBe("Qualifying Paid Links");
  });
});
