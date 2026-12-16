import assert from "node:assert/strict";
import test from "node:test";
import { NextRequest } from "next/server";
import {
  STUDIO_PLAN_POLICIES,
  canUseLiveWebSerpResearch,
} from "@/lib/billing/studio-plans";
import { createAtomicResearchHandler } from "./research-atomic.server";
import { createStandalonePreviewHandler } from "./standalone-preview.server";
import { blankProject, computeContentScorecard, patchWorkspace } from "./model";

test("canUseLiveWebSerpResearch strictly restricts paid live SERP APIs to Pro, Agency, and Unlimited (fail-closed)", () => {
  assert.equal(canUseLiveWebSerpResearch("free"), false);
  assert.equal(canUseLiveWebSerpResearch("starter"), false);
  assert.equal(canUseLiveWebSerpResearch(undefined), false);
  assert.equal(canUseLiveWebSerpResearch(null), false);
  assert.equal(canUseLiveWebSerpResearch(""), false);
  assert.equal(canUseLiveWebSerpResearch("unknown-tier"), false);

  assert.equal(canUseLiveWebSerpResearch("pro"), true);
  assert.equal(canUseLiveWebSerpResearch("agency"), true);
  assert.equal(canUseLiveWebSerpResearch("unlimited"), true);

  assert.equal(STUDIO_PLAN_POLICIES.free.features.liveWebSerpResearch, false);
  assert.equal(STUDIO_PLAN_POLICIES.starter.features.liveWebSerpResearch, false);
  assert.equal(STUDIO_PLAN_POLICIES.pro.features.liveWebSerpResearch, true);
  assert.equal(STUDIO_PLAN_POLICIES.agency.features.liveWebSerpResearch, true);
  assert.equal(STUDIO_PLAN_POLICIES.unlimited.features.liveWebSerpResearch, true);
});

test("createAtomicResearchHandler skips paid groundedSearch completely on Free/Starter (x-studio-allow-live-serp: 0) while keeping public references", async () => {
  let groundedCalls = 0;
  let fetchCalls = 0;
  const handler = createAtomicResearchHandler({
    limit: async () => ({
      allowed: true,
      remaining: 99,
      retryAfterSeconds: 0,
      release: async () => {},
    }),
    groundedSearch: async () => {
      groundedCalls += 1;
      return {
        groundedSummary: "Should never be called for Free/Starter",
        searchQueries: ["test"],
        groundedSources: [
          {
            url: "https://paid-serp.example/result",
            title: "Paid SERP Result",
            snippet: "Paid snippet",
          },
        ],
        provider: "serper",
        peopleAlsoAsk: [],
      };
    },
    fetchPage: async (url) => {
      fetchCalls += 1;
      if (url.includes("wikipedia.org")) {
        return {
          url,
          status: 200,
          html: JSON.stringify({
            query: {
              search: [
                {
                  title: "Content Marketing",
                  snippet: "Content marketing focuses on creating valuable, relevant content to attract a clearly defined audience.",
                },
              ],
            },
          }),
          contentType: "application/json",
          headers: { "content-type": "application/json" },
          redirects: [],
        };
      }
      return { url, status: 404, html: "", contentType: "text/plain", headers: {}, redirects: [] };
    },
  });

  const req = new Request("https://writer.internal/research-atomic", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-studio-allow-live-serp": "0",
    },
    body: JSON.stringify({
      requestId: "req-standard-001",
      stage: "web_research",
      brief: "Write a practical guide to content marketing strategy for SaaS startups.",
      keyword: "saas content marketing strategy",
      includeWebResearch: true,
    }),
  });

  const res = await handler(req);
  assert.equal(res.status, 200);
  const json = (await res.json()) as {
    ok: boolean;
    provider: string;
    packet: {
      serpPlanGated?: boolean;
      researchFailureReason?: string;
      researchMode?: string;
      externalLinks: Array<{ url: string }>;
      webResearchSources?: Array<{ url: string }>;
      competitorResearch?: Array<{ url: string }>;
    };
  };

  assert.equal(json.ok, true);
  assert.equal(groundedCalls, 0, "Paid groundedSearch must NEVER be called for Free/Starter");
  assert.ok(fetchCalls >= 1, "Zero-cost public reference lookup should still run");
  assert.equal(json.packet.serpPlanGated, true);
  assert.equal(json.packet.researchFailureReason, undefined);
  assert.equal((json.packet.competitorResearch || []).length, 0, "Free/Starter should not auto-scrape competitor SERP pages");
  const allReturnedSources = [
    ...(json.packet.externalLinks || []),
    ...(json.packet.webResearchSources || []),
  ];
  assert.ok(
    allReturnedSources.some((l) => l.url.includes("wikipedia.org")),
    "Free/Starter should still receive zero-cost Wikipedia references",
  );
});

test("createAtomicResearchHandler runs paid groundedSearch for Pro/Agency (x-studio-allow-live-serp: 1)", async () => {
  let groundedCalls = 0;
  const handler = createAtomicResearchHandler({
    limit: async () => ({
      allowed: true,
      remaining: 99,
      retryAfterSeconds: 0,
      release: async () => {},
    }),
    groundedSearch: async () => {
      groundedCalls += 1;
      return {
        groundedSummary: "Live SERP summary for Pro users.",
        searchQueries: ["saas content marketing"],
        groundedSources: [
          {
            url: "https://developers.google.com/search/docs/fundamentals/creating-helpful-content",
            title: "Google Search Central",
            snippet: "Official Google Search documentation for helpful content.",
          },
          {
            url: "https://www.nist.gov/publications/sample-standard",
            title: "NIST Guidance",
            snippet: "Official technical guidance for digital teams.",
          },
        ],
        provider: "serper",
        peopleAlsoAsk: ["What is E-E-A-T?"],
        resolvedCount: 2,
      };
    },
    fetchPage: async (url) => ({ url, status: 404, html: "", contentType: "text/plain", headers: {}, redirects: [] }),
  });

  const req = new Request("https://writer.internal/research-atomic", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-studio-allow-live-serp": "1",
    },
    body: JSON.stringify({
      requestId: "req-pro-001",
      stage: "web_research",
      brief: "Write a practical guide to SEO helpful content.",
      keyword: "helpful content seo",
      includeWebResearch: true,
    }),
  });

  const res = await handler(req);
  assert.equal(res.status, 200);
  const json = (await res.json()) as {
    ok: boolean;
    packet: { serpPlanGated?: boolean; researchMode?: string };
  };

  assert.equal(json.ok, true);
  assert.equal(groundedCalls, 1, "Pro/Agency should invoke live SERP groundedSearch");
  assert.equal(json.packet.serpPlanGated, false);
  assert.equal(json.packet.researchMode, "live-serp-api");
});

test("createStandalonePreviewHandler defaults to zero-cost public references (0 paid Serper/Tavily calls)", async () => {
  let publicRefCalls = 0;
  const handler = createStandalonePreviewHandler({
    limit: async () => true,
    references: async () => {
      publicRefCalls += 1;
      return {
        links: [
          {
            url: "https://en.wikipedia.org/wiki/Search_engine_optimization",
            title: "Search engine optimization (Wikipedia)",
            snippet: "Overview of search engine optimization practices.",
            sourceKind: "external",
            relevanceScore: 5,
          },
        ],
        snippets: ["Overview of SEO."],
        warnings: [],
      };
    },
  });

  const req = new NextRequest("https://doitwithai.tools/api/writer-workspace/preview", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic: "technical seo audit checklist" }),
  });

  const res = await handler(req);
  assert.equal(res.status, 200);
  const json = (await res.json()) as {
    preview: { research: { researchMode: string; externalLinks: Array<{ url: string }> } };
  };
  assert.equal(publicRefCalls, 1);
  assert.equal(json.preview.research.researchMode, "public-reference");
  assert.ok(json.preview.research.externalLinks.some((l) => l.url.includes("wikipedia.org")));
});

test("computeContentScorecard treats Standard Studio Research (serpPlanGated) fairly with zero brief-only warning", () => {
  const base = blankProject();
  base.sections = [
    {
      id: "sec-1",
      orderIndex: 0,
      h2Text: "Building Your Content Roadmap",
      anchorId: "building-your-content-roadmap",
      targetWordCount: 300,
      actualWordCount: 30,
      searchIntentRole: "step-by-step",
      bodyMarkdown:
        "This practical guide explains how to plan your [content roadmap](https://example.com/services/) cleanly across every department without wasting budget.",
      subHeadings: [],
      includeComparisonTable: false,
      includeKeyTakeawayCallout: false,
      infographicConfig: {
        id: "cfg-1",
        sectionId: "sec-1",
        templateId: 1,
        templateSlug: "horizontal-step-pipeline",
        templateName: "Connected Process Steps",
        headline: "Content Roadmap",
        subheadline: "",
        paletteId: "blue-trust",
        aspectRatio: "16:9",
        nodes: [],
        footerSourceLabel: "",
        altText: "",
      },
    },
  ];
  const proj = patchWorkspace(base, {
    research: {
      analyzedIntent: "Informational guide",
      searchIntent: "informational",
      primaryTopic: "Content Roadmap",
      primaryKeyword: "content roadmap",
      secondaryKeywords: ["editorial calendar"],
      lsiEntities: ["content strategy"],
      questionsToAnswer: ["How do you build a content roadmap?"],
      competitorAngles: [],
      eeatSignals: [],
      internalLinks: [],
      externalLinks: [],
      researchMode: "brief-only",
      serpPlanGated: true,
    },
    verificationLog: {
      verifiedAt: new Date().toISOString(),
      status: "passed",
      researchStatus: "brief-only",
      draftStatus: "complete",
      verificationStatus: "passed",
      enrichmentStatus: "complete",
      fullTextCharsAudited: 500,
      claimsChecked: [],
      repairsApplied: [],
      warnings: [],
    },
  });

  const scorecard = computeContentScorecard(proj);
  assert.equal(scorecard.serpPlanGated, true);
  assert.equal(
    scorecard.issues.some((i) => i.id === "research-partial"),
    false,
    "Standard Studio Research should not emit a brief-only failure warning",
  );
});
