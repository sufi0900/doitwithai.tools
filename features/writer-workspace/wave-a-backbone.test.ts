import assert from "node:assert/strict";
import test from "node:test";
import {
  executeStudioGroundedSearch,
  isUnresolvedGroundingRedirect,
} from "@/lib/studio/studio-llm-gateway.server";
import {
  extractSiteEditorialDnaFromPages,
  formatSiteEditorialDnaForPrompt,
} from "./competitor-tools/brand-voice-dna";
import {
  buildArticleFactLedger,
  buildYmylQualifierNote,
  detectYmylCompliance,
  formatFactLedgerForPrompt,
} from "./fact-ledger";
import {
  MIN_RELEVANCE_SCORE,
  rankUniversalSectionLinks,
  sanitizeInlineLinkFormatting,
} from "./internal-linking-engine";
import { createAtomicResearchHandler } from "./research-atomic.server";

test("executeStudioGroundedSearch filters unresolved vertexaisearch redirects and resolves valid 302 redirects", async () => {
  const prevGeminiKey = process.env.STUDIO_GEMINI_API_KEY;
  const prevSerper = process.env.SERPER_API_KEY;
  const prevTavily = process.env.TAVILY_API_KEY;
  process.env.STUDIO_GEMINI_API_KEY = "AIzaSyTestDummyStudioKeyForUnitTesting123456";
  delete process.env.SERPER_API_KEY;
  delete process.env.TAVILY_API_KEY;

  try {
    const fakeFetch: typeof fetch = async (input) => {
      const url = String(input);
      if (url.includes("generativelanguage.googleapis.com")) {
        return new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [{ text: "Official documentation states requirements changed in 2026." }],
                },
                groundingMetadata: {
                  webSearchQueries: ["vetassess employment reference letter requirements 2026"],
                  groundingChunks: [
                    {
                      web: {
                        uri: "https://vertexaisearch.cloud.google.com/grounding-api-redirect/GOOD_REDIRECT",
                        title: "VETASSESS Official Criteria",
                      },
                    },
                    {
                      web: {
                        uri: "https://vertexaisearch.cloud.google.com/grounding-api-redirect/STUCK_REDIRECT",
                        title: "Unresolved Redirect Source",
                      },
                    },
                  ],
                  groundingSupports: [
                    {
                      segment: { text: "Employment letters must include official letterhead and duties." },
                      groundingChunkIndices: [0],
                    },
                  ],
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.includes("GOOD_REDIRECT")) {
        return new Response(null, {
          status: 302,
          headers: { location: "https://www.vetassess.com.au/skills-assessment-for-migration" },
        });
      }
      if (url.includes("STUCK_REDIRECT")) {
        return new Response(null, { status: 403 });
      }
      return new Response(null, { status: 404 });
    };

    const result = await executeStudioGroundedSearch({
      query: "vetassess employment reference letter requirements 2026",
      brief: "How to prepare VETASSESS employment reference letters",
      fetchImpl: fakeFetch,
    });

    assert.equal(result.provider, "gemini-google-search");
    assert.equal(result.resolvedCount, 1);
    assert.equal(result.unresolvedRedirectCount, 1);
    assert.equal(result.groundedSources.length, 1);
    assert.equal(
      result.groundedSources[0]?.url,
      "https://www.vetassess.com.au/skills-assessment-for-migration",
    );
    assert.equal(
      result.groundedSources.some((s) => isUnresolvedGroundingRedirect(s.url)),
      false,
    );
  } finally {
    if (prevGeminiKey === undefined) delete process.env.STUDIO_GEMINI_API_KEY;
    else process.env.STUDIO_GEMINI_API_KEY = prevGeminiKey;
    if (prevSerper !== undefined) process.env.SERPER_API_KEY = prevSerper;
    if (prevTavily !== undefined) process.env.TAVILY_API_KEY = prevTavily;
  }
});

test("createAtomicResearchHandler triggers public fallback when groundedSearch returns only unresolved redirects", async () => {
  let wikiFetched = false;
  const handler = createAtomicResearchHandler({
    limit: async () => ({ allowed: true, retryAfterSeconds: 0, release: async () => {} }) as never,
    groundedSearch: async () => ({
      groundedSummary: "Summary only",
      searchQueries: ["vetassess employment reference letter"],
      groundedSources: [
        {
          url: "https://vertexaisearch.cloud.google.com/grounding-api-redirect/UNRESOLVED_1",
          title: "Unresolved 1",
          snippet: "Snippet 1",
        },
        {
          url: "https://vertexaisearch.cloud.google.com/grounding-api-redirect/UNRESOLVED_2",
          title: "Unresolved 2",
          snippet: "Snippet 2",
        },
      ],
      provider: "gemini-google-search",
      resolvedCount: 0,
      unresolvedRedirectCount: 2,
      failureReason: "gemini:gemini-2.5-flash:all_2_redirects_unresolved",
    }),
    fetchPage: async (rawUrl) => {
      const url = String(rawUrl);
      if (url.includes("wikipedia.org")) {
        wikiFetched = true;
        return {
          url,
          status: 200,
          headers: { "content-type": "application/json" },
          html: JSON.stringify({
            query: {
              search: [
                {
                  title: "Vocational Education and Training Assessment Services",
                  snippet: "VETASSESS assesses qualifications and employment evidence for skilled migration.",
                },
              ],
            },
          }),
          redirects: [],
        };
      }
      return {
        url,
        status: 200,
        headers: { "content-type": "application/json" },
        html: JSON.stringify({}),
        redirects: [],
      };
    },
  });

  const req = new Request("https://doitwithai.tools/api/writer-workspace/research", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      requestId: "req_wave_a_test_01",
      stage: "web_research",
      brief: "How to prepare VETASSESS employment reference letters for skilled migration",
      keyword: "VETASSESS employment reference letter",
      includeWebResearch: true,
    }),
  });

  const res = await handler(req);
  const body = (await res.json()) as {
    ok: boolean;
    packet: {
      authoritySources?: Array<{ url: string }>;
      webResearchSources?: Array<{ url: string }>;
      factLedger?: { isYmylRegulated: boolean; currentYear: number };
    };
  };

  assert.equal(body.ok, true);
  assert.equal(wikiFetched, true, "Fallback public authority lookup must run when grounded sources are unresolved redirects");
  assert.ok((body.packet.webResearchSources?.length ?? 0) >= 1);
  assert.equal(
    body.packet.webResearchSources?.some((s) => isUnresolvedGroundingRedirect(s.url)),
    false,
  );
  assert.equal(body.packet.factLedger?.isYmylRegulated, true);
});

test("internal-linking-engine enforces MIN_RELEVANCE_SCORE floor and site-wide stopword penalty", () => {
  const sitemapCandidates = [
    {
      url: "https://thinkhigher.com.au/student-visa-evidence-levels-update-march-2026/",
      title: "Student Visa Evidence Levels Update March 2026",
      kind: "internal" as const,
      snippet: "Latest student visa evidence level changes for international students in Australia.",
    },
    {
      url: "https://thinkhigher.com.au/bridging-visa-d-australia-guide/",
      title: "Bridging Visa D Australia Complete Guide",
      kind: "internal" as const,
      snippet: "How Bridging Visa D works for onshore visa applicants in Australia.",
    },
    {
      url: "https://thinkhigher.com.au/14-year-old-student-australian-visa-22-days/",
      title: "14 Year Old Student Australian Visa Approved in 22 Days",
      kind: "internal" as const,
      snippet: "Case study of a student visa approval in Australia.",
    },
    {
      url: "https://thinkhigher.com.au/vetassess-skills-assessment-document-checklist/",
      title: "VETASSESS Skills Assessment Document Checklist",
      kind: "internal" as const,
      snippet: "Required employment reference letters, payslips, and tax records for VETASSESS.",
    },
  ];

  const ranked = rankUniversalSectionLinks({
    sectionHeading: "Mandatory Elements of a VETASSESS Employment Reference Letter",
    subheadings: ["Official Letterhead and Signatory", "Role Duties and Hours"],
    topic: "VETASSESS employment reference letters for skilled migration",
    candidates: sitemapCandidates,
    maxInternal: 3,
    minRelevanceScore: MIN_RELEVANCE_SCORE,
  });

  assert.equal(ranked.length, 1, "Only genuinely relevant VETASSESS page should clear the relevance floor");
  assert.equal(
    ranked[0]?.url,
    "https://thinkhigher.com.au/vetassess-skills-assessment-document-checklist/",
  );

  // Verify smashed link formatting & stray bracket cleanup
  const dirty =
    "Review the official guide.[VETASSESS checklist](https://thinkhigher.com.au/vetassess/)before submitting your [architectural draftsperson skills assessment] form (link to internal resource).";
  const cleaned = sanitizeInlineLinkFormatting(dirty);
  assert.ok(cleaned.includes("guide. [VETASSESS checklist](https://thinkhigher.com.au/vetassess/) before"));
  assert.equal(cleaned.includes("(link to internal resource)"), false);
  assert.equal(cleaned.includes("[architectural draftsperson skills assessment]"), false);
  assert.ok(cleaned.includes("architectural draftsperson skills assessment"));
});

test("SiteEditorialDna detects consultancy archetype, real consultation CTAs, and forbids fake downloadable templates", () => {
  const dna = extractSiteEditorialDnaFromPages({
    sourceDomain: "https://thinkhigher.com.au",
    pages: [
      {
        url: "https://thinkhigher.com.au/",
        pageRole: "homepage",
        headings: ["Registered Australian Migration Consultants"],
        paragraphs: [
          "Our registered migration agents provide tailored advice and case assessments for skilled workers and families moving to Australia.",
        ],
        links: [
          { text: "Book a Free Consultation", href: "https://thinkhigher.com.au/book-consultation/" },
          { text: "Contact Our Team", href: "https://thinkhigher.com.au/contact/" },
        ],
      },
      {
        url: "https://thinkhigher.com.au/blog/subclass-186-guide/",
        pageRole: "blog",
        headings: ["Who is Eligible for Subclass 186?", "How Long Does Processing Take?"],
        paragraphs: [
          "Planning your employer-sponsored pathway starts with verifying your occupation list and work history.",
          "Need tailored advice on your nomination? Book a consultation with our registered migration team today.",
        ],
        links: [
          { text: "Speak With a Migration Agent", href: "https://thinkhigher.com.au/book-consultation/" },
        ],
      },
    ],
  });

  assert.equal(dna.businessArchetype, "consultancy-service");
  assert.equal(dna.hasDownloadableAssets, false);
  assert.ok(dna.observedCtaPatterns.some((c) => c.intent === "consultation"));

  const directive = formatSiteEditorialDnaForPrompt(dna);
  assert.ok(directive.includes("consultancy-service"));
  assert.ok(directive.includes("NEVER invent \"Download our Excel/PDF template\""));
});

test("Shared Article Fact Ledger and YMYL detector classify regulated vs non-regulated niches accurately", () => {
  const ymyl = detectYmylCompliance("Employer Nomination Scheme Subclass 186 Visa Requirements");
  assert.equal(ymyl.isYmylRegulated, true);
  assert.equal(ymyl.ymylCategory, "legal-migration");

  const nonYmyl = detectYmylCompliance("Best Mechanical Keyboards for Programmers");
  assert.equal(nonYmyl.isYmylRegulated, false);

  const ledger = buildArticleFactLedger({
    topic: "Employer Nomination Scheme (ENS) Subclass 186 Guide",
    primaryKeyword: "subclass 186 visa requirements",
    groundedSummary: "The Core Skills Income Threshold (CSIT) is AUD 73,150 for nominations lodged in 2026.",
    authoritySources: [
      {
        url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/employer-nomination-scheme-186",
        title: "Department of Home Affairs",
        snippet: "Applicants generally must be under 45 years of age at the time of application unless exempt.",
        sourceKind: "external",
      },
    ],
  });

  assert.equal(ledger.isYmylRegulated, true);
  assert.ok(ledger.verifiedFacts.length >= 1);
  assert.ok(formatFactLedgerForPrompt(ledger).includes("SHARED ARTICLE FACT & ENTITY LEDGER"));
  // Wave C.2: never force an unsolicited Editorial Note disclaimer at the end of articles
  assert.equal(buildYmylQualifierNote(ledger), "");
});
