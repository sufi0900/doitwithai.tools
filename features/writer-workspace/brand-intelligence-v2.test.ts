import assert from "node:assert/strict";
import test from "node:test";
import { extractRoleBasedBrandPalette } from "@/lib/studio/brand-palette.server";
import {
  extractBrandIconCandidates,
  extractBrandLogoCandidates,
  resolveLogoCandidateUrl,
} from "@/lib/studio/brand-logo.server";
import { processLogoRgbaPixels } from "@/lib/studio/logo-normalizer";
import { isStaleDeploymentChunkError } from "@/lib/studio/chunk-recovery";
import { isSafeInfographicImage } from "@/lib/blog-infographic-studio/canvas-renderer";
import {
  buildBrandProfileV2FromLegacySite,
  computeBrandProfileReadiness,
  mergeUserOverridesIntoBrandProfile,
  syncLegacyFieldsFromBrandProfileV2,
  type BrandProfileV2,
} from "@/lib/studio/brand-profile-v2";
import { selectRepresentativeSamplePlan } from "@/lib/studio/brand-intelligence.server";
import { detectUrlLocale, filterSitemapByLocale } from "@/lib/studio/site-profile";
import { runStudioBedrockJsonCascade } from "@/lib/studio/aws-bedrock.server";
import {
  buildBrandContextBundle,
  formatBrandContextBundleForWriter,
} from "./brand-context-bundle";
import {
  evaluateExternalCandidate,
  isUnverifiedDocumentOrThesisUrl,
  partitionResearchSources,
} from "./external-linking-engine";
import { buildArticleFactLedger, detectYmylCompliance } from "./fact-ledger";
import { runFullDeterministicSeoScorecard } from "@/lib/blog-writer/deterministic-analyzers";
import { buildDeterministicArtDirection } from "./ai-images/art-director.server";
import { buildSocialInfographicConfigFromProject } from "@/lib/studio/social-infographic-bridge";
import { computeSiteResyncDiff } from "@/lib/studio/brand-sync-client";
import { lintSectionMarkdown } from "./markdown-linter";
import { stripUnverifiedLinksFromSection } from "./internal-link-rules";
import { resolveImageEngineOrder } from "./ai-images/multi-provider-image.server";
import { getGenerateWriterImageSchema } from "./ai-images/types";
import {
  mapRawCloudSummaryRow,
  prepareCloudProjectPayload,
} from "./writer-cloud";
import type { ConnectedStudioSite } from "@/lib/studio/types";
import { blankProject } from "./model";

test("Phase 1: BrandProfileV2 user overrides take strict precedence and never erase manual edits", () => {
  const legacySite = {
    id: "site-np",
    name: "Neil Patel",
    url: "https://neilpatel.com",
    niche: "Let s grow your business through digital marketing",
    audience: "Search-driven buyers, readers, and practitioners",
    primaryGoal: "Grow traffic",
    brandColorHex: "#7A00DF",
    sourceType: "external-url" as const,
    sitemapUrls: [],
    auditSnapshot: null,
    createdAtIso: "2026-12-20T00:00:00.000Z",
    updatedAtIso: "2026-12-20T00:00:00.000Z",
  };

  const v2 = buildBrandProfileV2FromLegacySite(legacySite);
  // Generic catch-all audience should NOT be treated as verified
  assert.equal(v2.audienceSegments.length, 0);
  assert.equal(v2.visualIdentity.paletteVerified, false);

  const overridden = mergeUserOverridesIntoBrandProfile(v2, {
    niche: "Digital Marketing & SEO Platform",
    audience: "SMB founders and in-house SEO leads",
    brandColorHex: "#F16334",
    primaryCtaUrl: "https://neilpatel.com/consulting/",
    primaryCtaLabel: "Book a Strategy Call",
  });

  assert.equal(overridden.identity.subNiche.status, "user_confirmed");
  assert.equal(overridden.visualIdentity.palette.primary.hex, "#F16334");
  assert.equal(overridden.visualIdentity.paletteVerified, true);
  assert.equal(overridden.conversionMap.ctas[0]?.targetUrl, "https://neilpatel.com/consulting/");

  const synced = syncLegacyFieldsFromBrandProfileV2(legacySite, overridden);
  assert.equal(synced.brandColorHex, "#F16334");
  assert.equal(synced.niche, "Digital Marketing & SEO Platform");

  const readiness = computeBrandProfileReadiness(overridden);
  assert.equal(readiness.readyForWriter, true);
  assert.ok(readiness.dimensions.some((d) => d.key === "palette" && d.status === "verified"));
});

test("Phase 2: Role-based palette ignores WP Gutenberg #7A00DF/#9B51E0 presets and picks real first-party CTA orange", () => {
  const html = `
    <html lang="en-US">
      <head>
        <style id="global-styles-inline-css">
          body { --wp--preset--color--vivid-purple: #7A00DF; --wp--preset--color--cyan: #8ED1FC; }
        </style>
      </head>
      <body>
        <header>
          <a href="/" class="logo"><svg><path fill="#F16334" d="M0 0h10v10z"/></svg></a>
          <a href="/consulting/" class="btn-primary" style="background-color:#F16334;color:#FFFFFF">Let's Talk</a>
        </header>
      </body>
    </html>
  `;
  const externalCss = `
    :root { --brand-primary: #F16334; --text-main: #26282D; }
    .cta-button, button.primary { background-color: #F16334; color: #FFFFFF; }
  `;

  const visual = extractRoleBasedBrandPalette({
    pagesHtml: [{ url: "https://neilpatel.com/", html }],
    externalStylesheets: [{ url: "https://neilpatel.com/wp-content/themes/np/style.css", css: externalCss }],
    origin: "https://neilpatel.com",
  });

  assert.equal(visual.palette.primary.hex, "#F16334");
  assert.notEqual(visual.palette.primary.hex, "#7A00DF");
  assert.equal(visual.paletteVerified, true);
});

test("Phase 2: Locale filter blocks German & Portuguese URLs from leaking into English pillars and sample plans", () => {
  const mixedUrls = [
    { url: "https://neilpatel.com/about/", title: "About Neil Patel" },
    { url: "https://neilpatel.com/consulting/", title: "Digital Marketing Consulting" },
    { url: "https://neilpatel.com/ubersuggest/", title: "Ubersuggest SEO Tool" },
    { url: "https://neilpatel.com/blog/how-to-measure-marketing-roi/", title: "How to Measure Marketing ROI" },
    { url: "https://neilpatel.com/de/blog/linkedin-werbung-ist-keine-zeitverschwendung/", title: "linkedin werbung ist keine zeitverschwendung" },
    { url: "https://neilpatel.com/br/ferramenta-backlink-gratuita/", title: "ferramenta backlink gratuita" },
    { url: "https://neilpatel.com/es/blog/estrategia-seo/", title: "Estrategia SEO" },
  ];

  assert.equal(detectUrlLocale("https://neilpatel.com/de/blog/linkedin-werbung/"), "de");
  assert.equal(detectUrlLocale("https://neilpatel.com/br/ferramenta-backlink-gratuita/"), "pt");

  const { matched, detectedLocales } = filterSitemapByLocale(mixedUrls, "en");
  assert.equal(matched.length, 4);
  assert.ok(detectedLocales.includes("de"));
  assert.ok(detectedLocales.includes("pt"));
  assert.ok(matched.every((u) => !u.url.includes("/de/") && !u.url.includes("/br/")));

  const samplePlan = selectRepresentativeSamplePlan("https://neilpatel.com", mixedUrls, "en", 8);
  assert.ok(samplePlan.some((p) => p.role === "homepage"));
  assert.ok(samplePlan.some((p) => p.role === "about"));
  assert.ok(samplePlan.some((p) => p.role === "service"));
  assert.ok(samplePlan.every((p) => !p.url.includes("/de/") && !p.url.includes("/br/")));
});

test("Phase 4: BrandContextBundle selects topic-matched hybrid offer CTA and stays compact (<1300 chars)", () => {
  const hybridProfile: BrandProfileV2 = {
    schemaVersion: 2,
    siteId: "site-hybrid",
    profileVersion: 3,
    analysisStatus: "ready",
    primaryLocale: "en",
    detectedLocales: ["en", "de", "pt"],
    identity: {
      brandName: { value: "Neil Patel", confidence: 0.98, evidenceIds: ["ev_1"], status: "detected" },
      tagline: { value: "Let's grow your business", confidence: 0.9, evidenceIds: ["ev_1"], status: "detected" },
      primaryIndustry: { value: "Digital Marketing", confidence: 0.95, evidenceIds: ["ev_1"], status: "detected" },
      subNiche: { value: "Performance Marketing & SEO", confidence: 0.92, evidenceIds: ["ev_1"], status: "detected" },
      positioning: { value: "Combines SEO software, NP Digital agency services, and practical education.", confidence: 0.9, evidenceIds: ["ev_1"], status: "detected" },
      marketsAndLocations: { value: ["Global", "United States"], confidence: 0.85, evidenceIds: ["ev_1"], status: "detected" },
      businessModels: [
        { type: "publisher_media", role: "content_and_authority", confidence: 0.93, evidenceIds: ["ev_1"] },
        { type: "saas_product", role: "secondary", confidence: 0.91, evidenceIds: ["ev_2"] },
        { type: "agency_service", role: "primary", confidence: 0.94, evidenceIds: ["ev_3"] },
      ],
    },
    offers: [
      {
        id: "offer_ubersuggest",
        name: "Ubersuggest",
        offerType: "product_saas",
        description: "SEO keyword research and site audit software",
        verifiedUrl: "https://neilpatel.com/ubersuggest/",
        ctaLabel: "Try Ubersuggest Free",
        audienceIds: ["aud_1"],
        confidence: 0.95,
        evidenceIds: ["ev_2"],
      },
      {
        id: "offer_paid_media",
        name: "NP Digital Paid Media Services",
        offerType: "service",
        description: "Managed PPC and paid social media advertising ROI campaigns",
        verifiedUrl: "https://neilpatel.com/consulting/",
        ctaLabel: "Discuss a Paid Media Strategy",
        audienceIds: ["aud_1"],
        confidence: 0.96,
        evidenceIds: ["ev_3"],
      },
    ],
    audienceSegments: [
      {
        id: "aud_1",
        label: "Small-business marketing decision makers",
        role: "SMB Founder / Marketing Lead",
        painPoints: ["Wasted ad spend", "Unclear channel attribution"],
        desiredOutcome: "Profitable paid acquisition ROI",
        buyingStage: "consideration",
        offerIds: ["offer_paid_media"],
        confidence: 0.9,
        evidenceIds: ["ev_1"],
      },
    ],
    topicPillars: [
      {
        id: "p1",
        label: "Paid Acquisition & Media",
        description: "PPC, paid social, attribution and ROI",
        subtopics: ["Google Ads", "Meta Ads"],
        supportingUrls: ["https://neilpatel.com/blog/how-to-measure-marketing-roi/"],
        locale: "en",
        offerIds: ["offer_paid_media"],
        confidence: 0.92,
      },
    ],
    voice: {
      pov: "second-person",
      formality: "conversational_pro",
      sentenceRhythm: "balanced",
      avgWordsPerSentence: 17,
      usesContractions: true,
      toneTraits: ["Practical", "Data-aware", "Direct"],
      vocabularyNotes: [],
      avoidPhrases: ["guaranteed ROI"],
      samples: [
        {
          excerpt: "Start with contribution margin instead of platform-reported ROAS before increasing ad spend.",
          sourceUrl: "https://neilpatel.com/blog/how-to-measure-marketing-roi/",
        },
      ],
      status: "detected",
      confidence: 0.88,
    },
    visualIdentity: {
      palette: {
        primary: { hex: "#F16334", confidence: 0.93, source: "cta-button" },
        accent: { hex: "#F16334", confidence: 0.93, source: "cta-button" },
        background: { hex: "#FFFFFF", confidence: 0.95, source: "computed-style" },
        text: { hex: "#26282D", confidence: 0.95, source: "computed-style" },
      },
      styleConstraints: ["Keep body text high contrast"],
      paletteVerified: true,
    },
    conversionMap: {
      ctas: [
        {
          id: "cta_1",
          label: "Discuss a Paid Media Strategy",
          targetUrl: "https://neilpatel.com/consulting/",
          intent: "consultation",
          sourcePage: "https://neilpatel.com/",
          priority: "primary",
          verified: true,
        },
      ],
      hasDownloadableAssets: false,
    },
    authorityAndProof: {
      credentials: [],
      proofPoints: [],
      claimBoundaries: ["Never invent client metrics."],
    },
    siteStats: {
      totalSitemapUrls: 400,
      primaryLocaleUrls: 220,
      deepSampledCount: 9,
      sampledPageRoles: { homepage: 1, service: 2, blog: 4 },
      warnings: [],
    },
    evidenceIndex: [],
    userOverrides: {},
    createdAt: "2026-12-21T00:00:00.000Z",
    lastVerifiedAt: "2026-12-21T00:00:00.000Z",
  };

  const bundle = buildBrandContextBundle({
    profile: hybridProfile,
    topic: "PPC vs Social Media Marketing ROI Comparison",
    primaryKeyword: "ppc vs social media marketing roi",
    searchIntent: "commercial",
  });

  assert.equal(bundle.recommendedCta?.url, "https://neilpatel.com/consulting/");
  assert.equal(bundle.visualPalette.primaryHex, "#F16334");

  const formatted = formatBrandContextBundleForWriter(bundle);
  assert.ok(formatted.brandVoiceSummary.length <= 780);
  assert.ok(formatted.siteEditorialDnaSummary.length <= 1300);
  assert.ok(formatted.siteEditorialDnaSummary.includes("https://neilpatel.com/consulting/"));
});

test("Phase 4: AWS Bedrock attaches Converse cachePoint for Claude system prefixes >= 3800 chars", async () => {
  const prevToken = process.env.AWS_BEARER_TOKEN_BEDROCK;
  const prevFetch = globalThis.fetch;
  let capturedSystem: unknown = null;

  try {
    process.env.AWS_BEARER_TOKEN_BEDROCK = "test-bedrock-bearer-token-1234567890";
    globalThis.fetch = (async (_url: string | URL | Request, init?: RequestInit) => {
      const parsed = JSON.parse(String(init?.body || "{}"));
      capturedSystem = parsed.system;
      return new Response(
        JSON.stringify({
          output: { message: { content: [{ text: JSON.stringify({ ok: true }) }] } },
          usage: {
            inputTokens: 1500,
            outputTokens: 60,
            cacheWriteInputTokens: 1200,
            cacheReadInputTokens: 0,
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    const res = await runStudioBedrockJsonCascade({
      systemText: "Editorial system instructions. ".repeat(160),
      userText: "Draft section",
      isEditorial: true,
      parseOutput: (parsed) => parsed as { ok: boolean },
    });

    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.model, "us.anthropic.claude-sonnet-4-6");
      assert.equal(res.cacheWriteInputTokens, 1200);
    }
    assert.ok(Array.isArray(capturedSystem));
    assert.equal((capturedSystem as Array<unknown>).length, 2);
    assert.deepEqual((capturedSystem as Array<unknown>)[1], { cachePoint: { type: "default" } });
  } finally {
    if (prevToken === undefined) delete process.env.AWS_BEARER_TOKEN_BEDROCK;
    else process.env.AWS_BEARER_TOKEN_BEDROCK = prevToken;
    globalThis.fetch = prevFetch;
  }
});

test("Phase 5: External Authority Engine blocks Sydney thesis PDF, luxury hotel PDF & lecture notes while approving first-party Google/Meta docs", () => {
  const sydneyThesisUrl =
    "https://research.usq.edu.au/download/6ebdd1da371551a5/4473057/Fazla%20Rabby%20-%20hesis.pdf";
  const hotelPaperUrl =
    "https://commons.erau.edu/cgi/viewcontent.cgi?article=3891&context=publication";
  const lectureNotesUrl =
    "https://annamacharyauniversity.edu.in/wp-content/uploads/2025/10/8-1.pdf";
  const googleAdsDocUrl = "https://support.google.com/google-ads/answer/6394265?hl=en";

  assert.equal(isUnverifiedDocumentOrThesisUrl(sydneyThesisUrl), true);
  assert.equal(isUnverifiedDocumentOrThesisUrl(hotelPaperUrl), true);
  assert.equal(isUnverifiedDocumentOrThesisUrl(lectureNotesUrl), true);
  assert.equal(isUnverifiedDocumentOrThesisUrl(googleAdsDocUrl), false);

  const partitioned = partitionResearchSources({
    candidates: [
      {
        url: sydneyThesisUrl,
        title: "THE IMPACT OF DIGITAL MARKETING IN THE RESIDENTIAL REAL ESTATE INDUSTRY: A CASE STUDY OF SYDNEY",
        snippet: "by F Rabby · 2022 · Cited by 4 — PPC marketing accounts for 45% of small business marketing budget.",
      },
      {
        url: hotelPaperUrl,
        title: "A Framework for Measuring Personalization in the Luxury Hotel Industry",
        snippet: "by K Liao · 2026 · Cited by 2 — hotels can track ROI across SEO and PPC.",
      },
      {
        url: googleAdsDocUrl,
        title: "About data-driven attribution in Google Ads",
        snippet: "Measure PPC and paid search marketing ROI with data-driven attribution across campaigns.",
      },
    ],
    ownSiteOrigin: "https://neilpatel.com",
    policy: "comparison_review",
    topicQuery: "ppc vs social media marketing roi comparison",
  });

  assert.equal(partitioned.approvedExternalBucket.length, 1);
  assert.equal(partitioned.approvedExternalBucket[0]?.url, googleAdsDocUrl);
  assert.equal(partitioned.suppressedOrHeld.length, 2);

  // Even a clean .gov HTML page with zero topical overlap must NOT bypass the Relevance Gate
  const unrelatedGov = evaluateExternalCandidate({
    url: "https://www.fda.gov/drugs/drug-approvals-and-databases",
    title: "FDA Drug Approvals Database",
    snippet: "Clinical pharmaceutical review timelines and prescription safety approvals.",
    policy: "guide_tutorial",
    topicQuery: "ppc vs social media marketing roi",
  });
  assert.equal(unrelatedGov.policyDecision, "ignored_irrelevant");
});

test("Phase 5: Fact Ledger prevents false YMYL finance-tax on marketing ROI and blocks thesis/question contamination", () => {
  const ymylMarketing = detectYmylCompliance("PPC vs Social Media Marketing ROI comparison for small businesses");
  assert.equal(ymylMarketing.isYmylRegulated, false);
  assert.equal(ymylMarketing.ymylCategory, "none");

  const ledger = buildArticleFactLedger({
    topic: "PPC vs Social Media Marketing ROI",
    primaryKeyword: "ppc vs social media marketing roi",
    brief: "Compare paid search and paid social ROI for small business budgets.",
    groundedSummary:
      "What is the 70:20:10 rule in digital marketing?:\nBalancing SEO investment with PPC campaigns yields measurable returns.",
    authoritySources: [
      {
        url: "https://research.usq.edu.au/download/abc/Fazla%20Rabby%20-%20hesis.pdf",
        title: "RESIDENTIAL REAL ESTATE CASE STUDY OF SYDNEY",
        snippet: "by F Rabby · 2022 · Cited by 4 — PPC marketing accounts for 45% of small business marketing budget.",
        sourceKind: "external",
      },
    ],
    lsiEntities: [
      'comprehensive, helpful, search-optimized article on "PPC vs Social Media"',
      "cost per acquisition",
    ],
  });

  assert.equal(ledger.isYmylRegulated, false);
  assert.equal(ledger.ymylCategory, "none");
  assert.ok(ledger.verifiedFacts.every((f) => !f.fact.includes("70:20:10") && !f.fact.includes("45%")));
  assert.ok(ledger.officialEntities.every((e) => !e.name.includes("comprehensive, helpful")));
});

test("Phase 6: Truthful Scorecard warns on 0% primary keyword density and excludes closing section from visual denominator", () => {
  const proj = blankProject();
  proj.keywordCluster.primaryKeyword = "ppc vs socio marketing roi comparison";
  proj.keywordCluster.lsiEntities = ["paid search", "paid social", "attribution"];
  proj.sections = [
    {
      id: "s1",
      orderIndex: 0,
      h2Text: "Paid Search vs Paid Social",
      anchorId: "paid-search-vs-paid-social",
      targetWordCount: 300,
      actualWordCount: 15,
      searchIntentRole: "comparison-matrix",
      bodyMarkdown: "Paid search captures demand while paid social builds awareness and improves attribution.",
      subHeadings: [],
      includeComparisonTable: false,
      includeKeyTakeawayCallout: false,
      infographicConfig: { templateId: 1, nodes: [{ title: "Search", detail: "Intent" }] } as any,
    },
    {
      id: "s2",
      orderIndex: 1,
      h2Text: "Conclusion: Choosing Your Channel",
      anchorId: "conclusion",
      targetWordCount: 180,
      actualWordCount: 12,
      searchIntentRole: "checklist-action",
      bodyMarkdown: "Choose the channel that matches your customer journey and budget.",
      subHeadings: [],
      includeComparisonTable: false,
      includeKeyTakeawayCallout: false,
      infographicConfig: undefined as any,
    },
  ];

  const score = runFullDeterministicSeoScorecard(proj);
  const kwCheck = score.checks.find((c) => c.id === "chk-lsi-coverage");
  const visCheck = score.checks.find((c) => c.id === "chk-visual-density");

  assert.equal(score.primaryKeywordCount, 0);
  assert.equal(kwCheck?.status, "warning");
  assert.ok((kwCheck?.score ?? 100) <= 64);
  assert.equal(visCheck?.currentValue, "1/1 Body H2 Sections Have Editable Infographics");
});

test("Brand Palette V2: ignores repeated Bing promo banner #4387F4, resolves var(--np-orange) & propagates brand color to infographics & social visuals", () => {
  const promoBannerHtml = `
    <div class="top-bar announcement-bar" style="background:#F16334;">
      Do you want your business to be found on Bing?
      <a class="cta-btn" style="background-color:#4387F4;color:#fff;" href="/consulting/">LET'S TALK</a>
    </div>
  `;
  const pageHtml = `
    <html>
      <head><title>Neil Patel</title></head>
      <body>
        ${promoBannerHtml}
        <header>
          <a href="/"><svg><rect fill="var(--np-orange)" width="24" height="24"/></svg></a>
        </header>
        <main>
          <section class="hero-section">
            <h1>Let's <span class="np-highlight">grow your business</span></h1>
            <form><input type="submit" class="np-hero-btn" value="START MY ANALYSIS" /></form>
          </section>
        </main>
      </body>
    </html>
  `;
  const themeCss = `
    :root { --np-orange: #F16334; --np-orange-dark: #EC622F; }
    .np-hero-btn { background-color: var(--np-orange); color: #ffffff; }
    .np-highlight { border-bottom: 6px solid var(--np-orange); }
    .partner-band { background: #F16334; }
    .cta-box { background: #EC622F; }
  `;

  // Simulate 5 pages ALL containing the repeated Bing promo bar with inline #4387F4
  const visual = extractRoleBasedBrandPalette({
    pagesHtml: [
      { url: "https://neilpatel.com/", html: pageHtml },
      { url: "https://neilpatel.com/blog/post-1/", html: `<html><body>${promoBannerHtml}<main><button class="np-hero-btn">Start</button></main></body></html>` },
      { url: "https://neilpatel.com/blog/post-2/", html: `<html><body>${promoBannerHtml}<main><button class="np-hero-btn">Start</button></main></body></html>` },
      { url: "https://neilpatel.com/blog/post-3/", html: `<html><body>${promoBannerHtml}<main><button class="np-hero-btn">Start</button></main></body></html>` },
      { url: "https://neilpatel.com/blog/post-4/", html: `<html><body>${promoBannerHtml}<main><button class="np-hero-btn">Start</button></main></body></html>` },
    ],
    externalStylesheets: [{ url: "https://neilpatel.com/wp-content/themes/np/style.css", css: themeCss }],
    origin: "https://neilpatel.com",
  });

  assert.equal(visual.palette.primary.hex, "#F16334");
  assert.notEqual(visual.palette.primary.hex, "#4387F4");
  assert.equal(visual.paletteVerified, true);
  assert.ok(visual.candidateSignals.length >= 1);

  // Verify brand color propagates to Vector Infographics (stats, pillars, stages)
  const statDir = buildDeterministicArtDirection({
    articleTitle: "PPC vs Social Media Marketing ROI",
    sectionHeading: "Channel ROI Comparison",
    target: "section",
    mode: "hybrid-infographic",
    requestedLayout: "stats-dashboard",
    brandAccent: visual.palette.primary.hex,
  });
  assert.equal(statDir.overlay.brandAccentHex, "#F16334");
  assert.equal(statDir.overlay.statsCards?.[0]?.accentHex, "#F16334");

  // Verify brand color propagates to Social Visuals
  const proj = blankProject();
  proj.brandSiteUrl = "https://neilpatel.com";
  proj.writerWorkspace.brand.color = visual.palette.primary.hex;
  const socialCfg = buildSocialInfographicConfigFromProject(proj, { channel: "LinkedIn" });
  assert.equal(socialCfg.brand?.customColors?.accent, "#F16334");
});

test("Unified Resync Diff: reports exact changes when site redesigns and reports 0 changes when up to date", () => {
  const before: ConnectedStudioSite = {
    id: "site-diff-1",
    name: "Neil Patel",
    url: "https://neilpatel.com",
    niche: "Digital Marketing",
    audience: "SMB marketers",
    primaryGoal: "Grow organic traffic",
    brandColorHex: "#4387F4",
    sourceType: "external-url",
    sitemapUrls: [{ url: "https://neilpatel.com/", title: "Home" }],
    auditSnapshot: {
      url: "https://neilpatel.com",
      fetchedAtIso: "2026-12-20T00:00:00Z",
      overallScore: 91,
      schemaTypes: ["WebSite"],
    } as unknown as ConnectedStudioSite["auditSnapshot"],
    createdAtIso: "2026-12-20T00:00:00Z",
    updatedAtIso: "2026-12-20T00:00:00Z",
  };

  // Same site -> 0 changes
  const noChangeDiff = computeSiteResyncDiff(before, { ...before }, 0);
  assert.equal(noChangeDiff.hasChanges, false);
  assert.equal(noChangeDiff.changes.length, 0);
  assert.ok(noChangeDiff.headline.includes("0 changes"));

  // Redesigned site -> color, sitemap, SEO pulse, and keywords detected
  const after: ConnectedStudioSite = {
    ...before,
    brandColorHex: "#F16334",
    sitemapUrls: [
      { url: "https://neilpatel.com/", title: "Home" },
      { url: "https://neilpatel.com/consulting/", title: "Consulting" },
    ],
    auditSnapshot: {
      ...before.auditSnapshot!,
      overallScore: 94,
    },
  };
  const changedDiff = computeSiteResyncDiff(before, after, 3);
  assert.equal(changedDiff.hasChanges, true);
  assert.ok(changedDiff.changes.some((c) => c.includes("#4387F4 → #F16334")));
  assert.ok(changedDiff.changes.some((c) => c.includes("Sitemap URLs: 1 → 2")));
  assert.ok(changedDiff.changes.some((c) => c.includes("SEO Health Pulse: 91 → 94")));
  assert.ok(changedDiff.changes.some((c) => c.includes("+3 new")));
});

test("SEJ Audit Fixes: auto-restores bare planned H3 heading and enforces internal-only linking (strips LinkedIn external link)", () => {
  const bareH3Input = [
    "Intro paragraph about GEO.",
    "",
    "Platform-specific considerations: Google AI Overviews vs. ChatGPT search vs. Perplexity",
    "",
    "Each platform has a different retrieval architecture.",
  ].join("\n");

  const linted = lintSectionMarkdown(bareH3Input, {
    topic: "content strategy for ai-generated search results",
    plannedSubheadings: [
      "Platform-specific considerations: Google AI Overviews vs. ChatGPT search vs. Perplexity",
    ],
  });
  assert.ok(
    linted.markdown.includes(
      "### Platform-specific considerations: Google AI Overviews vs. ChatGPT search vs. Perplexity",
    ),
  );

  const mdWithLinkedIn =
    "See [organic search visibility](https://www.searchenginejournal.com/organic-seo/869/) and per [practitioner guidance](https://www.linkedin.com/top-content/marketing/seo-best-practices/content-strategy/), original studies help.";
  const stripped = stripUnverifiedLinksFromSection(mdWithLinkedIn, {
    siteOrigin: "https://www.searchenginejournal.com",
    allowedInternalUrls: ["https://www.searchenginejournal.com/organic-seo/869/"],
    allowedExternalUrls: [],
  });
  assert.ok(stripped.markdown.includes("https://www.searchenginejournal.com/organic-seo/869/"));
  assert.ok(!stripped.markdown.includes("linkedin.com"));
  assert.ok(stripped.markdown.includes("practitioner guidance"));
});

test("Multi-Provider AI Image Engine: routes auto directly to Cloudflare AI by default and preserves explicit engine overrides & modes", () => {
  assert.deepEqual(resolveImageEngineOrder("auto"), ["cloudflare-ai"]);
  assert.deepEqual(resolveImageEngineOrder("nano-banana"), [
    "nano-banana",
    "cloudflare-ai",
  ]);
  assert.deepEqual(resolveImageEngineOrder("cloudflare-ai"), [
    "cloudflare-ai",
  ]);

  const parsedInfographic = getGenerateWriterImageSchema().safeParse({
    articleTitle: "AI Search Content Strategy",
    sectionHeading: "RAG Retrieval Gates",
    target: "section",
    mode: "ai-infographic",
    preferredEngine: "nano-banana",
    brandAccent: "#5EC92A",
  });
  assert.equal(parsedInfographic.success, true);

  const parsedHero = getGenerateWriterImageSchema().safeParse({
    articleTitle: "AI Search Content Strategy",
    target: "featured",
    mode: "featured-banner",
    heroStylePreset: "ai-illustrated-hero",
    preferredEngine: "nova-canvas",
    brandAccent: "#F16334",
  });
  assert.equal(parsedHero.success, true);
});

test("Supabase Egress Optimization: prepareCloudProjectPayload strips duplicate 400-URL sitemaps & oversized base64 images while preserving prose & overlay JSON, and mapRawCloudSummaryRow parses lightweight JSONB projections", () => {
  const proj = blankProject();
  proj.projectTitle = "AI Search Content Strategy";
  proj.keywordCluster.primaryKeyword = "ai search content strategy";
  proj.sections = [
    {
      id: "sec-1",
      orderIndex: 0,
      h2Text: "How AI Retrieval Works",
      anchorId: "how-ai-retrieval-works",
      targetWordCount: 400,
      actualWordCount: 380,
      searchIntentRole: "comparison-matrix",
      bodyMarkdown: "Detailed editorial prose that must remain 100% intact in cloud backup.",
      subHeadings: [],
      includeComparisonTable: false,
      includeKeyTakeawayCallout: false,
      infographicConfig: undefined as any,
    },
  ];
  const bigBase64 = `data:image/png;base64,${"A".repeat(260_000)}`;
  (proj.writerWorkspace as Record<string, any>).studioWebsite = {
    id: "site-123",
    url: "https://example.com",
    sitemapUrls: Array.from({ length: 400 }, (_, i) => ({
      url: `https://example.com/page-${i}`,
      title: `Page ${i}`,
    })),
  };
  (proj.writerWorkspace as Record<string, any>).sectionAiImages = {
    "sec-1": {
      id: "img-1",
      imageDataUrl: bigBase64,
      overlay: { headline: "How AI Retrieval Works", points: ["Point 1"] },
    },
  };

  const compact = prepareCloudProjectPayload(proj);
  assert.equal((compact.writerWorkspace as Record<string, any>).studioWebsite.sitemapUrls.length, 0);
  assert.equal((compact.writerWorkspace as Record<string, any>).sectionAiImages["sec-1"].imageDataUrl, "");
  assert.equal(
    (compact.writerWorkspace as Record<string, any>).sectionAiImages["sec-1"].overlay.headline,
    "How AI Retrieval Works",
  );
  assert.ok(compact.sections[0]?.bodyMarkdown.includes("100% intact"));

  const mapped = mapRawCloudSummaryRow({
    project_id: "proj-abc",
    saved_at: "2026-12-21T15:00:00Z",
    h1_title: "AI Search Content Strategy",
    primary_keyword: "ai search content strategy",
    brand_site_url: "https://example.com",
    site_id: "site-123",
    overall_score: "88",
    total_word_count: "2150",
    run_status: "done",
  });
  assert.ok(mapped);
  assert.equal(mapped.projectId, "proj-abc");
  assert.equal(mapped.projectTitle, "AI Search Content Strategy");
  assert.equal(mapped.overallScore, 88);
  assert.equal(mapped.wordCount, 2150);
  assert.equal(mapped.siteId, "site-123");
});

test("Data-Backed Keyword Research V2: AnswerThePublic wheel, Weak-SERP forum detector, GSC mining & DataForSEO trend math", async () => {
  const {
    buildAutocompleteModifierQueries,
    detectWeakSerpDomains,
    harvestStudioKeywordSignals,
  } = await import("@/lib/studio/keyword-harvester.server");
  const {
    computeTrendDirection,
    resolveDataForSeoLocationCode,
  } = await import("@/lib/studio/dataforseo.server");

  // 1. AnswerThePublic modifier wheel adapts cleanly by discovery mode
  const qQueries = buildAutocompleteModifierQueries({
    primarySeed: "ai seo audit",
    mode: "questions-paa",
  });
  assert.ok(qQueries.length >= 10);
  assert.ok(qQueries.some((x) => x.q.startsWith("how to ")));
  assert.ok(qQueries.some((x) => x.q.startsWith("why ")));
  assert.ok(qQueries.some((x) => x.source === "youtube-suggest"));

  const cmpQueries = buildAutocompleteModifierQueries({
    primarySeed: "ai seo audit",
    mode: "comparisons-commercial",
  });
  assert.ok(cmpQueries.some((x) => x.q.includes("vs")));
  assert.ok(cmpQueries.some((x) => x.q.includes("alternatives")));

  // 2. Weak-SERP forum detector (LowFruits style)
  const weak = detectWeakSerpDomains([
    "https://www.reddit.com/r/SEO/comments/123/ai_seo/",
    "https://www.quora.com/How-does-AI-SEO-work",
    "https://ahrefs.com/blog/ai-seo/",
  ]);
  assert.equal(weak.weakCount, 2);
  assert.ok(weak.weakDomains.includes("reddit.com"));
  assert.ok(weak.weakDomains.includes("quora.com"));

  // 3. DataForSEO location & 12-month trend helpers
  assert.equal(resolveDataForSeoLocationCode("au"), 2036);
  assert.equal(resolveDataForSeoLocationCode("gb"), 2826);
  assert.equal(
    computeTrendDirection([
      { search_volume: 1200 },
      { search_volume: 1100 },
      { search_volume: 1000 },
      { search_volume: 600 },
      { search_volume: 550 },
      { search_volume: 500 },
    ]),
    "rising",
  );

  // 4. End-to-end harvest with mocked Google Suggest + GSC (zero live network needed)
  const mockFetcher: typeof fetch = async (input) => {
    const url = String(input);
    if (url.includes("suggestqueries.google.com")) {
      return new Response(
        JSON.stringify([
          "ai seo audit",
          ["how to run an ai seo audit", "ai seo audit checklist for agencies"],
        ]),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }
    return new Response("{}", { status: 404 });
  };

  const bundle = await harvestStudioKeywordSignals({
    primarySeed: "ai seo audit",
    mode: "questions-paa",
    countryCode: "us",
    allowLiveWebSearch: false,
    gscQueries: [
      { query: "ai seo audit template free", impressions: 420, clicks: 12, position: 11.4 },
    ],
    fetcher: mockFetcher,
  });

  assert.ok(bundle.candidates.length >= 3);
  assert.ok(bundle.sourcesUsed.includes("Google Search Console"));
  assert.ok(bundle.sourcesUsed.includes("Google Autocomplete"));
  const gscRow = bundle.candidates.find((c) => c.sourceSignal === "gsc-live");
  assert.ok(gscRow);
  assert.equal(gscRow.gscImpressions, 420);
  assert.equal(gscRow.metricsVerified, true);
});

test("On-Page SEO V4: SERP NLP coverage extraction, PAA gap classification & paragraph-level internal link placement", async () => {
  const {
    extractSerpNlpCoverage,
    classifyPaaCoverage,
  } = await import("@/lib/studio/on-page-serp-benchmark.server");
  const { findMissingInternalLinkOpportunities } = await import(
    "@/lib/studio/on-page-rubric.server"
  );

  const nlp = extractSerpNlpCoverage({
    competitors: [
      {
        title: "AI SEO Audit Checklist for Technical Crawlability",
        snippet: "Learn schema markup validation, internal linking strategy, and topical authority.",
      },
      {
        title: "Complete Schema Markup & Internal Linking Guide",
        snippet: "Improve topical authority and technical crawlability across your pages.",
      },
      {
        title: "Technical Crawlability and Topical Authority Explained",
        snippet: "Audit schema markup and internal linking for stronger rankings.",
      },
    ],
    pageBodyText: "This guide explains internal linking and topical authority for growing sites.",
    targetKeyword: "ai seo audit",
  });
  assert.ok(nlp.coveredNlpTerms.includes("internal linking"));
  assert.ok(nlp.coveredNlpTerms.includes("topical authority"));
  assert.ok(nlp.missingNlpTerms.includes("schema markup"));
  assert.ok(nlp.missingNlpTerms.includes("technical crawlability"));

  const paa = classifyPaaCoverage({
    paaQuestions: [
      "How does internal linking improve topical authority?",
      "What is the best schema markup validator for JSON-LD?",
    ],
    pageBodyText: "Strong internal linking connects related pillars to improve topical authority.",
    pageHeadings: ["Internal Linking and Topical Authority"],
  });
  assert.equal(paa.answeredPaaQuestions.length, 1);
  assert.equal(paa.unansweredPaaQuestions.length, 1);

  const links = findMissingInternalLinkOpportunities({
    currentPageUrl: "https://example.com/blog/ai-seo-guide",
    existingInternalHrefs: new Set<string>(),
    topicalNgrams: [{ phrase: "schema markup", count: 4, densityPct: 1.2 }],
    inferredKeyword: "ai seo",
    sitemapUrls: [
      { url: "https://example.com/tools/schema-markup-generator", title: "Schema Markup Generator" },
    ],
    bodyParagraphs: [
      "Always validate your schema markup before publishing updates to production.",
    ],
  });
  assert.equal(links.length, 1);
  assert.ok(links[0]?.contextSnippet?.includes("schema markup"));
});

test("Technical SEO V4: Mixed-content scanner, DNS/Protocol checker, Sitemap Health sampler & Developer Fix configs", async () => {
  const {
    detectMixedContentAssets,
    buildTechnicalDeveloperFixes,
    runSitemapHealthSample,
  } = await import("@/lib/studio/technical-v4-checks.server");

  // 1. Mixed content ignores schema.org namespaces but catches insecure http:// assets
  const mixed = detectMixedContentAssets(
    `<html xmlns="http://www.w3.org/1999/xhtml"><img src="http://cdn.example.com/hero.jpg" /><script src="https://cdn.example.com/app.js"></script></html>`,
    true,
  );
  assert.deepEqual(mixed, ["http://cdn.example.com/hero.jpg"]);

  // 2. Copy-paste developer fix generators
  const fixes = buildTechnicalDeveloperFixes({
    origin: "https://example.com",
    sitemapUrl: "https://example.com/sitemap.xml",
  });
  assert.ok(fixes.robotsTxtDraft.includes("OAI-SearchBot"));
  assert.ok(fixes.robotsTxtDraft.includes("Sitemap: https://example.com/sitemap.xml"));
  assert.ok(fixes.cloudflareHeadersSnippet.includes("Strict-Transport-Security"));
  assert.ok(fixes.nginxHeadersSnippet.includes("add_header X-Content-Type-Options"));

  // 3. Sitemap Health Sampler detects 200 healthy, 301 redirect pollution & 404 broken
  const mockFetch: typeof fetch = async (input) => {
    const u = String(input);
    if (u.includes("/broken")) return new Response(null, { status: 404 });
    if (u.includes("/old")) return new Response(null, { status: 301, headers: { location: "https://example.com/new" } });
    return new Response(null, { status: 200 });
  };
  const sample = await runSitemapHealthSample({
    sitemapUrls: [
      "https://example.com/",
      "https://example.com/old",
      "https://example.com/broken",
    ],
    fetcher: mockFetch,
  });
  assert.ok(sample);
  assert.equal(sample.sampledCount, 3);
  assert.equal(sample.healthyCount, 1);
  assert.equal(sample.redirectCount, 1);
  assert.equal(sample.brokenCount, 1);
});

test("Off-Page SEO V4: Unlinked mention HTML verifier, Wikidata checker, Entity Trust Score & sameAs JSON-LD", async () => {
  const {
    detectLinkToApexHostInHtml,
    buildOrganizationSameAsJsonLd,
    computeEntityTrustScore,
    checkWikidataEntity,
  } = await import("@/lib/studio/off-page-intelligence.server");

  // 1. HTML link detector distinguishes unlinked mentions, dofollow, and nofollow
  const unlinkedHtml = `<html><body><p>We love DoItWithAI Tools for SEO workflows.</p><a href="https://other.com">Other</a></body></html>`;
  assert.deepEqual(
    detectLinkToApexHostInHtml(unlinkedHtml, "https://blog.example.com/post", "doitwithai.tools"),
    { hasLink: false, relType: "none" },
  );

  const dofollowHtml = `<html><body><a href="https://www.doitwithai.tools/studio">DoItWithAI</a></body></html>`;
  assert.deepEqual(
    detectLinkToApexHostInHtml(dofollowHtml, "https://blog.example.com/post", "doitwithai.tools"),
    { hasLink: true, relType: "dofollow" },
  );

  const nofollowHtml = `<html><body><a href="https://doitwithai.tools" rel="nofollow ugc">DoItWithAI</a></body></html>`;
  assert.deepEqual(
    detectLinkToApexHostInHtml(nofollowHtml, "https://blog.example.com/post", "doitwithai.tools"),
    { hasLink: true, relType: "nofollow" },
  );

  // 2. Organization sameAs JSON-LD deduplicates and embeds Wikidata + social profiles
  const jsonLd = buildOrganizationSameAsJsonLd({
    brandName: "DoItWithAI Tools",
    siteUrl: "https://doitwithai.tools",
    profileUrls: [
      "https://www.linkedin.com/company/doitwithai",
      "https://www.linkedin.com/company/doitwithai",
      "https://www.trustpilot.com/review/doitwithai.tools",
    ],
    wikidataUrl: "https://www.wikidata.org/wiki/Q999999",
  });
  assert.ok(jsonLd.includes('"@type": "Organization"'));
  assert.ok(jsonLd.includes("https://www.wikidata.org/wiki/Q999999"));
  assert.ok(jsonLd.includes("https://www.trustpilot.com/review/doitwithai.tools"));

  // 3. Entity Trust Score computes weighted 0-100 score accurately
  const score = computeEntityTrustScore([
    { id: "linkedin", label: "LI", category: "", found: true, profileUrl: "https://li.com", snippet: null, weight: 20, actionTip: "" },
    { id: "youtube", label: "YT", category: "", found: false, profileUrl: null, snippet: null, weight: 20, actionTip: "" },
    { id: "reviews", label: "TP", category: "", found: true, profileUrl: "https://tp.com", snippet: null, weight: 60, actionTip: "" },
  ]);
  assert.equal(score, 80);

  // 4. Wikidata checker parses wbsearchentities response cleanly
  const mockWikidataFetch: typeof fetch = async () =>
    new Response(
      JSON.stringify({
        search: [
          {
            id: "Q12345",
            label: "Acme SEO",
            description: "software company and digital marketing platform",
          },
        ],
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  const wd = await checkWikidataEntity({
    brandName: "Acme SEO",
    apexHost: "acmeseo.com",
    fetcher: mockWikidataFetch,
  });
  assert.equal(wd.found, true);
  assert.equal(wd.qid, "Q12345");
  assert.equal(wd.url, "https://www.wikidata.org/wiki/Q12345");
});

test("Universal Structural Integrity Guard: rescues H3/HTML/bold headings, missing table separators, glued lists, Unicode bullets, broken links & proofreader regressions", async () => {
  const { lintSectionMarkdown, rescueMalformedHeadings } = await import("./markdown-linter");
  const { normalizeAndValidateSectionMarkdown } = await import("./generation.server");
  const { applyProofreaderPatchesSafely } = await import("./final-proofreader.server");

  // 1. Pre-validation heading rescue: ###NoSpace, <h3>HTML</h3>, **Bold Planned H3**, bare planned H3
  const messyDraft = [
    "Intro paragraph explaining the workflow in full detail with concrete examples for readers.",
    "###Missing Space Heading",
    "This paragraph explains the first subtopic in sufficient length so validation passes cleanly.",
    "<h3>HTML Heading Tag</h3>",
    "This paragraph explains the second subtopic with clear practitioner steps and metrics.",
    "**Bold Planned Subheading:**",
    "This paragraph explains the third subtopic cleanly without losing semantic structure.",
  ].join("\n");

  const validated = normalizeAndValidateSectionMarkdown(messyDraft, [
    "Missing Space Heading",
    "HTML Heading Tag",
    "Bold Planned Subheading",
  ]);
  assert.ok(validated.includes("### Missing Space Heading"));
  assert.ok(validated.includes("### HTML Heading Tag"));
  assert.ok(validated.includes("### Bold Planned Subheading"));

  // 2. Planned H3 immunity (even >125 chars or with Next.js / vs. punctuation)
  const longPlanned =
    "Platform-specific Next.js vs. ChatGPT and Perplexity retrieval architecture considerations for enterprise technical SEO teams in 2026";
  const lintedLong = lintSectionMarkdown(`### ${longPlanned}\n\nClear explanation body.`, {
    plannedSubheadings: [longPlanned],
  });
  assert.ok(lintedLong.markdown.includes(`### ${longPlanned}`));

  // 3. Table missing separator row + glued to prose + Unicode bullets + glued list + broken link + unclosed fence
  const brokenFormatting = [
    "Here is the comparison:",
    "| Platform | Speed |",
    "| Cloudflare | Fast |",
    "| Legacy | Slow |",
    "Next paragraph right after table.",
    "",
    "Key takeaways: • First point • Second point • Third point",
    "",
    "Follow these steps:",
    "1. Audit your pages",
    "2. Fix broken links like [SEO Guide] (https://example.com/seo)",
    "",
    "```json",
    '{"ok": true}',
  ].join("\n");

  const repaired = lintSectionMarkdown(brokenFormatting, { niche: "seo-marketing" });
  assert.ok(repaired.markdown.includes("| Platform | Speed |\n| --- | --- |\n| Cloudflare | Fast |"));
  assert.ok(repaired.markdown.includes("\n\n| Platform | Speed |"));
  assert.ok(repaired.markdown.includes("- First point\n- Second point\n- Third point"));
  assert.ok(repaired.markdown.includes("Follow these steps:\n\n1. Audit your pages"));
  assert.ok(repaired.markdown.includes("[SEO Guide](https://example.com/seo)"));
  assert.equal((repaired.markdown.match(/^\s*```/gm) || []).length, 2);

  // 4. Proofreader Guard: rejects patch that breaks a table separator & preserves long headings
  const tableSec = {
    heading: "Comparison",
    bodyMarkdown: `### ${longPlanned}\n\n| A | B |\n| --- | --- |\n| 1 | 2 |\n\nNormal prose paragraph with enough words to test a small surgical patch safely here.`,
  };
  const prReport = applyProofreaderPatchesSafely({
    sections: [tableSec],
    response: {
      status: "patched",
      edits: [
        {
          sectionIndex: 0,
          find: "| --- | --- |",
          replace: "broken divider",
          reason: "bad edit",
        },
      ],
    },
  });
  assert.equal(prReport.appliedEdits.length, 0);
  assert.equal(prReport.rejectedEdits[0]?.rejectionReason, "structure_broken");
  assert.ok(rescueMalformedHeadings("###Test").markdown.includes("### Test"));
});

test("Canonical Site Brain & 4-Layer Keyword Relevance Firewall: blocks /tools/categories, 'categories game', Excel/Outlook drift on AI SEO site while allowing Excel on an Excel blog", async () => {
  const {
    buildSiteBrainContext,
    extractCleanSemanticSeeds,
    filterHarvestCandidatesBySiteBrain,
    formatSiteBrainSystemBlock,
    isKeywordAlignedWithSiteBrain,
    isStructuralNonTopicPath,
  } = await import("@/lib/studio/site-brain.server");

  // 1. Structural / taxonomy URLs are quarantined universally across every CMS
  assert.equal(isStructuralNonTopicPath("/tools/categories"), true);
  assert.equal(isStructuralNonTopicPath("/ai-seo/categories/strategy-and-knowledge"), true);
  assert.equal(isStructuralNonTopicPath("/pricing"), true);
  assert.equal(isStructuralNonTopicPath("/navigation"), true);
  assert.equal(isStructuralNonTopicPath("/author/sufian-mustafa"), true);
  assert.equal(isStructuralNonTopicPath("/ai-seo/what-is-generative-engine-optimization"), false);
  assert.equal(isStructuralNonTopicPath("/tools/on-page-ai-seo-analyzer"), false);

  // 2. Build Site Brain for doitwithai.tools (AI SEO & Free AI Tools)
  const seoBrain = buildSiteBrainContext({
    siteId: "site-doitwithai",
    siteName: "Do It With AI Tools",
    siteUrl: "https://doitwithai.tools",
    niche: "AI SEO, Generative Engine Optimization & Free AI Tools",
    coreOfferSummary: "Browser-based AI SEO tools, GEO guides, and AI Content Writer Studio.",
    coreTopics: ["AI SEO Audits", "Generative Engine Optimization", "Schema Markup", "Content Optimization Workflows"],
    writtenArticles: [{ title: "What is Generative Engine Optimization (GEO)", keyword: "generative engine optimization" }],
    sitemapUrls: [
      { url: "https://doitwithai.tools/tools/categories", title: "Categories" },
      { url: "https://doitwithai.tools/pricing", title: "Pricing" },
      { url: "https://doitwithai.tools/ai-seo/what-is-ai-seo", title: "What is AI SEO" },
    ],
  });

  // 3. Seed extractor NEVER emits "categories" or "pricing" even if spotlight contains them
  const seeds = extractCleanSemanticSeeds({
    brain: seoBrain,
    spotlight: [
      { path: "/tools/categories", title: "Categories", kind: "tools" },
      { path: "/pricing", title: "Pricing", kind: "pages" },
    ],
  });
  assert.ok(!seeds.primarySeed.toLowerCase().includes("categories"));
  assert.ok(!seeds.secondarySeeds.some((s) => s.toLowerCase().includes("categories")));

  // 4. Pre-LLM & Post-LLM Relevance Firewall blocks the EXACT 3 poisoned screenshot keywords on doitwithai.tools
  const filtered = filterHarvestCandidatesBySiteBrain({
    brain: seoBrain,
    candidates: [
      { keyword: "ai seo audit checklist", sourceSignal: "google-suggest", demandTier: "high", metricsVerified: false, opportunityScore: 80 },
      { keyword: "how to categories data in excel", sourceSignal: "google-suggest", demandTier: "high", metricsVerified: false, opportunityScore: 70 },
      { keyword: "how to categories email in outlook", sourceSignal: "google-suggest", demandTier: "high", metricsVerified: false, opportunityScore: 70 },
      { keyword: "categories game", sourceSignal: "google-suggest", demandTier: "high", metricsVerified: false, opportunityScore: 65 },
      { keyword: "generative engine optimization checklist", sourceSignal: "google-suggest", demandTier: "high", metricsVerified: false, opportunityScore: 85 },
    ],
  });
  assert.deepEqual(
    filtered.kept.map((c) => c.keyword),
    ["ai seo audit checklist", "generative engine optimization checklist"],
  );
  assert.equal(filtered.droppedCount, 3);

  // 5. Universal fairness: an ACTUAL Excel tutorial blog IS allowed to receive Excel keywords!
  const excelBrain = buildSiteBrainContext({
    siteId: "site-excel",
    siteName: "Excel Mastery Pro",
    siteUrl: "https://excelmastery.example.com",
    niche: "Microsoft Excel Formulas, Pivot Tables & Data Automation",
    coreTopics: ["Excel Data Categorization", "Power Query Tutorials"],
  });
  assert.equal(
    isKeywordAlignedWithSiteBrain({ keyword: "how to categorize data in excel", brain: excelBrain }).aligned,
    true,
  );
  assert.equal(
    isKeywordAlignedWithSiteBrain({ keyword: "categories game", brain: excelBrain }).aligned,
    false,
  );

  // 6. Site Brain System Block formats cleanly and compactly
  const sysBlock = formatSiteBrainSystemBlock(seoBrain);
  assert.ok(sysBlock.includes("CANONICAL SITE BRAIN"));
  assert.ok(sysBlock.includes("AI SEO Audits"));
  assert.ok(sysBlock.includes("Out-of-Scope Boundaries"));
});

test("Brand Logo Extractor, SVG Infographic Support & Re-Sync Logo Diff", () => {
  // 1. Next.js /_next/image proxy URL unwrapping
  const unwrapped = resolveLogoCandidateUrl(
    "/_next/image?url=%2Fimages%2Fbrand-logo.svg&w=256&q=75",
    "https://doitwithai.tools",
  );
  assert.equal(unwrapped, "https://doitwithai.tools/images/brand-logo.svg");

  // 2. Multi-signal priority cascade: JSON-LD -> Header Logo -> Apple Touch -> Link Icon -> Favicon
  const sampleHtml = `<!doctype html><html><head>
    <link rel="icon" href="/favicon-32x32.png" sizes="32x32" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180" />
    <script type="application/ld+json">{"@type":"Organization","name":"Acme","logo":{"@type":"ImageObject","url":"https://acme.example.com/assets/acme-logo.svg"}}</script>
  </head><body>
    <header><a href="/"><img src="/_next/image?url=%2Fimg%2Fheader-logo.png&w=128&q=75" alt="Acme Logo" /></a></header>
  </body></html>`;
  const candidates = extractBrandLogoCandidates(sampleHtml, "https://acme.example.com");
  assert.equal(candidates[0]?.source, "json-ld");
  assert.equal(candidates[0]?.url, "https://acme.example.com/assets/acme-logo.svg");
  assert.ok(
    candidates.some(
      (c) => c.source === "header-logo" && c.url === "https://acme.example.com/img/header-logo.png",
    ),
  );
  assert.ok(candidates.some((c) => c.source === "apple-touch-icon"));
  assert.ok(candidates.some((c) => c.source === "favicon"));

  // 3. Inline <svg> brand mark inside header home link
  const svgHtml = `<html><body><header><a href="/"><svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#F16421"/></svg></a></header></body></html>`;
  const svgCandidates = extractBrandLogoCandidates(svgHtml, "https://inline.example.com");
  const inlineSvg = svgCandidates.find((c) => c.source === "inline-svg");
  assert.ok(inlineSvg?.inlineDataUrl?.startsWith("data:image/svg+xml;base64,"));

  // 4. Infographic renderer accepts SVG + PNG base64 data URLs cleanly
  assert.equal(isSafeInfographicImage(inlineSvg?.inlineDataUrl), true);
  assert.equal(isSafeInfographicImage("data:image/png;base64,iVBORw0KGgo="), true);
  assert.equal(isSafeInfographicImage("javascript:alert(1)"), false);

  // 5. Social infographic config inherits brand logoDataUrl
  const proj = blankProject();
  const socialCfg = buildSocialInfographicConfigFromProject(proj, {
    channel: "LinkedIn",
    brandName: "Acme",
    brandColor: "#F16421",
    logoDataUrl: inlineSvg?.inlineDataUrl,
  });
  assert.equal(socialCfg.brand?.logoDataUrl, inlineSvg?.inlineDataUrl);

  // 6. Re-Sync diff detects newly extracted brand logo
  const beforeSite = {
    id: "site-1",
    name: "Acme",
    url: "https://acme.example.com",
    niche: "Marketing",
    audience: "Founders",
    primaryGoal: "Grow organic traffic",
    brandColorHex: "#F16421",
    sourceType: "external-url",
    sitemapUrls: [],
    auditSnapshot: null,
    createdAtIso: new Date().toISOString(),
    updatedAtIso: new Date().toISOString(),
  } as ConnectedStudioSite;
  const afterSite: ConnectedStudioSite = {
    ...beforeSite,
    logoUrl: "https://acme.example.com/assets/acme-logo.svg",
    logoDataUrl: inlineSvg?.inlineDataUrl,
  };
  const diff = computeSiteResyncDiff(beforeSite, afterSite, 0);
  assert.equal(diff.hasChanges, true);
  assert.ok(diff.changes.some((c) => c.includes("Brand Logo")));

  // 7. Full Brand DNA edits (offers, audiences, voice, logo, brandName) persist & propagate to BrandContextBundle
  const baseProfile = buildBrandProfileV2FromLegacySite(beforeSite);
  const editedProfile = mergeUserOverridesIntoBrandProfile(baseProfile, {
    brandName: "Acme AI Studio",
    brandColorHex: "#10B981",
    logoDataUrl: inlineSvg?.inlineDataUrl,
    offers: [
      {
        id: "offer_user_1",
        name: "AI SEO Content Engine",
        offerType: "product_saas",
        description: "End-to-end SEO workflow platform",
        verifiedUrl: "https://acme.example.com/studio",
        ctaLabel: "Launch Studio Free",
        audienceIds: [],
        confidence: 1,
        evidenceIds: ["user_override"],
      },
    ],
    audienceSegments: [
      {
        id: "aud_user_1",
        label: "SaaS Growth Leads",
        role: "Head of Organic Growth",
        painPoints: ["Slow content ops"],
        desiredOutcome: "Scale non-generic SEO articles",
        offerIds: [],
        confidence: 1,
        evidenceIds: ["user_override"],
      },
    ],
    voice: {
      pov: "second-person",
      formality: "conversational_pro",
      sentenceRhythm: "crisp-short",
      toneTraits: ["Direct", "Evidence-Led"],
      avoidPhrases: ["delve into"],
    },
  });
  const syncedSite = syncLegacyFieldsFromBrandProfileV2(beforeSite, editedProfile);
  assert.equal(syncedSite.name, "Acme AI Studio");
  assert.equal(syncedSite.brandColorHex, "#10B981");
  assert.equal(syncedSite.logoDataUrl, inlineSvg?.inlineDataUrl);
  assert.equal(syncedSite.audience, "SaaS Growth Leads");

  const bundle = buildBrandContextBundle({
    profile: editedProfile,
    topic: "AI SEO Content Engine Workflow",
    primaryKeyword: "ai seo content engine",
  });
  assert.equal(bundle.primaryAudience?.label, "SaaS Growth Leads");
  assert.equal(bundle.relevantOffers[0]?.name, "AI SEO Content Engine");
  assert.equal(bundle.visualPalette.primaryHex, "#10B981");
  assert.ok(bundle.voiceRules.some((r) => r.includes("Direct")));
});

test("Logo Normalizer: strips white outer matte & trims margins while preserving interior white & full-bleed icons", () => {
  // 1. Simulated Think Higher style logo: 40x20 white canvas with a red 12x10 hollow box containing an interior white 4x4 center
  const w = 40;
  const h = 20;
  const rgba = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i += 1) {
    rgba[i * 4] = 255;
    rgba[i * 4 + 1] = 255;
    rgba[i * 4 + 2] = 255;
    rgba[i * 4 + 3] = 255;
  }
  // Draw red hollow frame at x=14..25, y=5..14 (leaving x=18..21, y=8..11 pure white inside!)
  for (let y = 5; y <= 14; y += 1) {
    for (let x = 14; x <= 25; x += 1) {
      const isInterior = x >= 18 && x <= 21 && y >= 8 && y <= 11;
      if (isInterior) continue;
      const o = (y * w + x) * 4;
      rgba[o] = 232;
      rgba[o + 1] = 49;
      rgba[o + 2] = 42;
      rgba[o + 3] = 255;
    }
  }

  const res = processLogoRgbaPixels(rgba, w, h);
  assert.equal(res.backgroundRemoved, true);
  assert.equal(res.trimmed, true);
  assert.equal(res.isFullBleedIcon, false);
  // Outer corner (0,0) must now be 100% transparent
  assert.equal(rgba[3], 0);
  // Interior white pixel (19, 9) must STILL be 100% opaque (never punched out!)
  assert.equal(rgba[(9 * w + 19) * 4 + 3], 255);
  // Tightly cropped around the 12x10 logo instead of 40x20
  assert.ok(res.cropW <= 18 && res.cropH <= 16);

  // 2. Simulated Ahrefs full-bleed vivid blue square icon (20x20) — must NOT strip its blue background!
  const aw = 20;
  const ah = 20;
  const ahrefsRgba = new Uint8ClampedArray(aw * ah * 4);
  for (let i = 0; i < aw * ah; i += 1) {
    ahrefsRgba[i * 4] = 26;
    ahrefsRgba[i * 4 + 1] = 86;
    ahrefsRgba[i * 4 + 2] = 219;
    ahrefsRgba[i * 4 + 3] = 255;
  }
  const ahrefsRes = processLogoRgbaPixels(ahrefsRgba, aw, ah);
  assert.equal(ahrefsRes.isFullBleedIcon, true);
  assert.equal(ahrefsRes.backgroundRemoved, false);
  assert.equal(ahrefsRgba[3], 255);

  // 3. Dual-asset extractor prefers square apple-touch-icon for square UI badges
  const html = `<html><head>
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180" />
    <link rel="icon" href="/favicon.ico" />
  </head><body></body></html>`;
  const icons = extractBrandIconCandidates(html, "https://thinkhigher.com.au");
  assert.equal(icons[0]?.source, "apple-touch-icon");
  assert.equal(icons[0]?.url, "https://thinkhigher.com.au/apple-touch-icon.png");

  // 4. Stale deployment chunk error detector catches Webpack/Next.js post-deploy chunk errors cleanly
  assert.equal(isStaleDeploymentChunkError(new Error("ChunkLoadError: Loading chunk 4821 failed.")), true);
  assert.equal(isStaleDeploymentChunkError("Failed to fetch dynamically imported module: /_next/static/chunks/abc.js"), true);
  assert.equal(isStaleDeploymentChunkError("Unexpected token '<'"), true);
  assert.equal(isStaleDeploymentChunkError(new Error("Validation failed: title is required")), false);
});
