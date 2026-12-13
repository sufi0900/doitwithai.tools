import test from "node:test";
import assert from "node:assert/strict";
import { partitionResearchSources } from "../../features/writer-workspace/external-linking-engine";
import {
  evaluateDeclaredCompetitors,
  verifyExternalDestination,
  verifyExternalEvidenceBatch,
} from "../../features/writer-workspace/external-evidence.server";
import {
  auditAndSanitizeExternalLinks,
  mapCompetitorGapsToArticlePlacements,
  runEditorialQaAndFreshnessAudit,
} from "../../features/writer-workspace/external-linking-verify.server";

test("blocks private/SSRF URLs cleanly without making network calls", async () => {
  const res = await verifyExternalDestination({
    url: "http://127.0.0.1:8080/internal-admin",
    skipCache: true,
  });
  assert.equal(res.ok, false);
  assert.equal(res.httpStatus, 0);
  assert.match(res.staleReason ?? "", /SSRF/i);
});

test("rejects redirect traps that land on a declared workspace competitor & flags stale notices", async () => {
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

  assert.equal(batch.verified.length, 0);
  assert.equal(batch.rejected.length, 2);
  assert.equal(batch.rejected.some((r) => /competitor/i.test(r.reason)), true);
  assert.equal(batch.rejected.some((r) => /deprecated/i.test(r.reason)), true);
});

test("unwraps policy-blocked competitor & hallucinated links while preserving prose, and enforces rel='sponsored'", () => {
  const { approvedExternalBucket } = partitionResearchSources({
    declaredCompetitorDomains: ["ahrefs.com"],
    policy: "comparison_review",
    topicQuery: "best seo tools comparison",
    currentYear: 2026,
    candidates: [
      {
        url: "https://ahrefs.com/pricing",
        title: "Ahrefs Pricing",
        snippet: "Official Ahrefs SEO tools pricing tiers.",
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

  assert.ok(report.sanitizedContent.includes('rel="noopener noreferrer sponsored"'));
  assert.ok(!report.sanitizedContent.includes("hallucinated-blog.example"));
  assert.ok(report.sanitizedContent.includes("invented benchmarks"));
});

test("QA & Freshness Agent flags retired models, stale current-year claims, and unsupported YMYL visa rules", () => {
  const qa = runEditorialQaAndFreshnessAudit({
    content:
      "Currently in 2022, teams use gemini-2.5-flash for drafting. Applicants for visa subclass 500 must hold minimum funds of $29,710 to qualify.",
    policy: "consequential_ymyl",
    approvedEvidence: [],
    currentYear: 2026,
  });

  assert.equal(qa.reviewRequired, true);
  assert.equal(qa.findings.some((f) => f.category === "retired_reference"), true);
  assert.equal(qa.findings.some((f) => f.category === "freshness"), true);
  assert.equal(qa.findings.some((f) => f.category === "consequential_claim"), true);
});

test("evaluates declared competitors through Relevance/Freshness/Unique-Value gates and maps H2 placements", async () => {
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

  assert.equal(insights[0]?.status, "accepted");
  assert.ok(insights[0]?.uniqueSubtopics.includes("Managing Affiliate Rel Sponsored Tags"));
  assert.ok(!insights[0]?.uniqueSubtopics.includes("How to Audit Outbound Links"));

  const wholeArticlePlacements = mapCompetitorGapsToArticlePlacements({
    uniqueSubtopics: insights[0]!.uniqueSubtopics,
    articleHeadings: [
      "Google Outbound Link Qualification and Rel Tags",
      "Technical Crawlability Checklist",
    ],
  });
  assert.equal(wholeArticlePlacements[0]?.mode, "whole_article");
  assert.equal(
    wholeArticlePlacements[0]?.recommendedH2Heading,
    "Google Outbound Link Qualification and Rel Tags",
  );

  const selectionPlacements = mapCompetitorGapsToArticlePlacements({
    uniqueSubtopics: insights[0]!.uniqueSubtopics,
    articleHeadings: ["Overview"],
    selectedSectionHeading: "Qualifying Paid Links",
  });
  assert.equal(selectionPlacements[0]?.mode, "selection");
  assert.equal(selectionPlacements[0]?.recommendedH2Heading, "Qualifying Paid Links");
});
