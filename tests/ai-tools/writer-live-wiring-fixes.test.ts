import test from "node:test";
import assert from "node:assert/strict";
import {
  auditAndSanitizeInternalLinks,
  partitionPanelLinks,
  sanitizeProjectInternalLinks,
} from "../../features/writer-workspace/internal-link-rules";
import { matchVerifiedAuthorityReferences } from "../../features/writer-workspace/research.server";
import {
  articleModel,
  blankProject,
  makeSection,
  stripDuplicateIntroParagraph,
  synthesizeGroundedFaqs,
} from "../../features/writer-workspace/model";
import { readFileSync } from "node:fs";
import JSZip from "jszip";
import { ensureValidConversionArticle } from "../../features/writer-workspace/assets";
import { articlePdf } from "../../features/article-conversion/pdf";
import { articleDocx } from "../../features/article-conversion/docx";
import { defaults, validate } from "../../features/article-conversion/model";
import { INITIAL_PIPELINE_STAGES } from "../../features/writer-workspace/writer-pipeline";
import { buildStudioArticleBrief } from "../../lib/studio/writer-bridge";
import { createAtomicResearchHandler } from "../../features/writer-workspace/research-atomic.server";
import { matchSectionLinksByCapability } from "../../features/writer-workspace/niche-policies";
import { buildExternalCitationDirective } from "../../features/writer-workspace/external-linking-engine";
import { articleSourceRank } from "../../lib/studio/article-ai-verification";

test("partitionPanelLinks isolates same-site URLs out of externalLinks, filters utility pages, and cleans homepage taglines", () => {
  const { internalLinks, externalLinks } = partitionPanelLinks({
    ownSiteOrigin: "https://doitwithai.tools",
    researchInternalLinks: [
      {
        url: "https://doitwithai.tools/",
        title: "Put AI to work on your SEO and content",
        anchorText: "Put AI to work on your SEO and content",
      },
      {
        url: "https://doitwithai.tools/privacy-policy",
        title: "Privacy Policy",
      },
      {
        url: "https://doitwithai.tools/terms-and-conditions",
        title: "Terms & Conditions",
      },
      {
        url: "https://doitwithai.tools/author/sufian",
        title: "Author Archive",
      },
      {
        url: "https://doitwithai.tools/contact",
        title: "Contact",
      },
      {
        url: "https://doitwithai.tools/navigation",
        title: "Navigation",
      },
      {
        url: "https://doitwithai.tools/tools/gsc-striking-distance-opportunity-finder",
        title: "GSC Striking Distance & Opportunity Finder | Do It With AI Tools",
      },
    ],
    researchExternalLinks: [
      {
        url: "https://doitwithai.tools/tools/keyword-clustering-tool",
        title: "Keyword Clustering Tool",
        snippet: "Same-site tool leaked into external links",
      },
      {
        url: "https://support.google.com/webmasters/answer/7576553",
        title: "Google Search Console Help: Performance Report",
        snippet: "Official GSC docs",
      },
    ],
    references: [
      {
        url: "https://www.doitwithai.tools/tools/search-intent-checker",
        title: "Search Intent Checker",
        text: "Another same-site reference",
      },
      {
        url: "https://developers.google.com/search/docs/fundamentals/creating-helpful-content",
        title: "Creating Helpful Content",
        text: "Official Google Search Central guide",
      },
    ],
  });

  // Zero same-site URLs may remain in externalLinks
  assert.equal(
    externalLinks.some((l) => l.url.includes("doitwithai.tools")),
    false,
    "Same-site URLs must NEVER appear under externalLinks",
  );
  assert.deepEqual(
    externalLinks.map((l) => l.url).sort(),
    [
      "https://developers.google.com/search/docs/fundamentals/creating-helpful-content",
      "https://support.google.com/webmasters/answer/7576553",
    ],
  );

  // Same-site URLs moved cleanly into internalLinks, utility paths removed
  const internalUrls = internalLinks.map((l) => l.url);
  assert.ok(
    internalUrls.includes("https://doitwithai.tools/tools/gsc-striking-distance-opportunity-finder"),
  );
  assert.ok(
    internalUrls.includes("https://doitwithai.tools/tools/keyword-clustering-tool"),
  );
  assert.ok(
    internalUrls.includes("https://www.doitwithai.tools/tools/search-intent-checker"),
  );
  for (const blocked of ["/privacy-policy", "/terms-and-conditions", "/author/", "/contact", "/navigation"]) {
    assert.equal(
      internalUrls.some((u) => u.includes(blocked)),
      false,
      `Utility path "${blocked}" must be excluded from internalLinks`,
    );
  }

  const homeItem = internalLinks.find((l) => l.url === "https://doitwithai.tools/");
  assert.equal(homeItem?.title, "doitwithai.tools");
  const toolItem = internalLinks.find((l) =>
    l.url.includes("gsc-striking-distance-opportunity-finder"),
  );
  assert.equal(toolItem?.title, "GSC Striking Distance & Opportunity Finder");
});

test("matchVerifiedAuthorityReferences and atomic web_research seed official Google citations when live search returns 0 external links", async () => {
  const seeded = matchVerifiedAuthorityReferences(
    "how to find striking distance keywords in gsc",
    "https://doitwithai.tools",
    3,
  );
  assert.ok(seeded.length >= 2);
  assert.ok(
    seeded.some((r) => r.url === "https://support.google.com/webmasters/answer/7576553"),
    "Must seed Google Search Console Performance Report documentation",
  );
  assert.equal(
    seeded.some((r) => r.url.includes("doitwithai.tools")),
    false,
  );

  const handler = createAtomicResearchHandler({
    limit: async () => ({ allowed: true, retryAfterSeconds: 0, release: async () => {} }),
    groundedSearch: async () => ({
      groundedSummary: "",
      searchQueries: [],
      groundedSources: [],
      provider: "none",
      peopleAlsoAsk: [],
    }),
    fetchPage: (async () => new Response("Not Found", { status: 404 })) as never,
  });

  const res = await handler(
    new Request("https://writer.internal/api/writer-workspace/research-atomic", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requestId: "req-seed-test-1",
        stage: "web_research",
        brief: "Write a guide on finding striking distance keywords in GSC.",
        keyword: "how to find striking distance keywords in gsc",
        websiteUrl: "https://doitwithai.tools",
        includeWebResearch: true,
      }),
    }),
  );
  assert.equal(res.status, 200);
  const json = (await res.json()) as {
    ok: boolean;
    packet: { externalLinks: Array<{ url: string }> };
  };
  assert.equal(json.ok, true);
  assert.ok(json.packet.externalLinks.length >= 2);
  assert.ok(
    json.packet.externalLinks.some((l) =>
      l.url.includes("support.google.com/webmasters/answer/7576553"),
    ),
  );
});

test("auditAndSanitizeInternalLinks and sanitizeProjectInternalLinks keep 1st occurrence and unwrap 2nd+ duplicates across sections", () => {
  const singlePass = auditAndSanitizeInternalLinks({
    markdown:
      "Start with the [GSC opportunity finder](https://doitwithai.tools/tools/gsc-striking-distance-opportunity-finder) to score queries.\n\n" +
      "Later, upload exports into [GSC Striking Distance & Opportunity Finder](https://doitwithai.tools/tools/gsc-striking-distance-opportunity-finder/) again.",
    siteOrigin: "https://doitwithai.tools",
  });
  assert.equal(singlePass.strippedCount, 1);
  assert.equal(
    (singlePass.markdown.match(/gsc-striking-distance-opportunity-finder/g) || []).length,
    1,
    "Second duplicate URL must be unwrapped while keeping first occurrence",
  );
  assert.ok(
    singlePass.markdown.includes("upload exports into GSC Striking Distance & Opportunity Finder again."),
    "Surrounding sentence prose must be preserved",
  );

  const proj = blankProject();
  proj.brandSiteUrl = "https://doitwithai.tools";
  proj.sections = [
    {
      ...makeSection({ heading: "Section One", subheadings: ["Sub A"], words: 200 }, 0),
      bodyMarkdown:
        "Use [striking distance finder](https://doitwithai.tools/tools/gsc-striking-distance-opportunity-finder) on high-impression terms.",
    },
    {
      ...makeSection({ heading: "Section Two", subheadings: ["Sub B"], words: 200 }, 1),
      bodyMarkdown:
        "Practitioners check [GSC finder](https://doitwithai.tools/tools/gsc-striking-distance-opportunity-finder) and read our [privacy policy](https://doitwithai.tools/privacy-policy).",
    },
  ];
  const projectClean = sanitizeProjectInternalLinks(proj);
  assert.equal(projectClean.strippedCount, 2);
  assert.ok(projectClean.sections[0]!.bodyMarkdown.includes("](https://doitwithai.tools/tools/gsc-striking-distance-opportunity-finder)"));
  assert.equal(
    projectClean.sections[1]!.bodyMarkdown.includes("](https://"),
    false,
    "Duplicate internal link in Section 2 and utility link must both be unwrapped",
  );
  assert.ok(projectClean.sections[1]!.bodyMarkdown.includes("GSC finder"));
});

test("stripDuplicateIntroParagraph removes verbatim/near-duplicate intro paragraph from Section 1 only", () => {
  const intro =
    "Unlocking organic growth rarely requires creating brand-new content from scratch when existing pages already rank on page two in Google Search Console.";

  const sec1Duplicate =
    `${intro}\n\n` +
    `### Evaluating Impressions and Average Position\n\n` +
    `Review queries sitting between positions 8 and 20 with strong impressions to prioritize quick wins.`;

  const stripped = stripDuplicateIntroParagraph(sec1Duplicate, intro);
  assert.equal(stripped.includes("Unlocking organic growth rarely requires"), false);
  assert.ok(stripped.startsWith("### Evaluating Impressions and Average Position"));

  const distinctOpening =
    "Position data in Search Console averages daily fluctuations across devices and locations.\n\n" +
    "### Filtering Branded Terms Out\n\n" +
    "Exclude brand queries before scoring commercial uplift.";
  assert.equal(stripDuplicateIntroParagraph(distinctOpening, intro), distinctOpening);

  // Never empty a single-paragraph section
  assert.equal(stripDuplicateIntroParagraph(intro, intro), intro);
});

test("synthesizeGroundedFaqs guarantees 4 grounded FAQs ending with question marks when FAQs are missing", () => {
  const proj = blankProject();
  proj.projectTitle = "How to Find Striking Distance Keywords in GSC";
  proj.keywordCluster.primaryKeyword = "how to find striking distance keywords in gsc";
  proj.metaPack.aeoDirectAnswer50Words =
    "Filter Google Search Console Performance queries ranking between positions 8 and 20 with high impressions.";
  proj.sections = [
    {
      ...makeSection({ heading: "Understanding Striking Distance Metrics", subheadings: [], words: 200 }, 0),
      bodyMarkdown:
        "Queries in positions 8 through 20 sit on page two and can climb into top three spots with targeted intent alignment and internal links.",
    },
    {
      ...makeSection({ heading: "Conclusion & Key Takeaways", subheadings: [], words: 150 }, 1),
      bodyMarkdown: "Refresh top impression URLs first and measure CTR over 28 days.",
    },
  ];
  proj.faqs = [];

  const faqs = synthesizeGroundedFaqs(proj, 4);
  assert.equal(faqs.length, 4);
  for (const item of faqs) {
    assert.ok(item.question.endsWith("?"));
    assert.ok(item.answer.length >= 25);
  }
});

test("buildStudioArticleBrief strips newsletter/CTA-only coreOfferSummary from Target Website line", () => {
  const brief = buildStudioArticleBrief({
    title: "How to Find Striking Distance Keywords in GSC",
    keyword: "how to find striking distance keywords in gsc",
    site: {
      id: "site-1",
      url: "https://doitwithai.tools",
      name: "Do It With AI Tools",
      niche: "AI SEO tools and workflows",
      coreOfferSummary: "join our newsletter",
      audience: "Search-driven practitioners",
      brandDna: "",
      sitemapUrls: [],
      competitorDomains: [],
      scannedAt: new Date().toISOString(),
    },
  });
  assert.equal(/join our newsletter/i.test(brief), false);
  assert.ok(brief.includes("Target Website: https://doitwithai.tools (AI SEO tools and workflows)"));
});

test("matchSectionLinksByCapability balances blog guides alongside tools and allows vendor URLs in comparison_review", () => {
  const internalMatches = matchSectionLinksByCapability({
    sectionHeading: "Validating Schema Markup & Testing JSON-LD",
    subheadings: ["Using Schema Markup Optimization Workflows"],
    topicText: "schema markup json-ld structured data validation",
    internalPool: [
      {
        url: "https://doitwithai.tools/tools/schema-markup-generator",
        title: "Schema Markup & JSON-LD Generator",
        sourceKind: "internal",
      },
      {
        url: "https://doitwithai.tools/tools/local-business-schema-generator",
        title: "Local Business Schema Generator",
        sourceKind: "internal",
      },
      {
        url: "https://doitwithai.tools/ai-seo/schema-markup-optimization",
        title: "Schema Markup Optimization Guide",
        snippet: "Step-by-step schema markup optimization and validation workflows.",
        sourceKind: "internal",
      },
    ],
    externalPool: [
      {
        url: "https://semrush.com/features/keyword-magic-tool/",
        title: "Semrush Keyword Magic Tool",
        snippet: "Keyword research database and SERP difficulty metrics.",
        sourceKind: "external",
      },
    ],
    usedInternalUrls: new Set(),
    usedExternalUrls: new Set(),
    externalPolicy: "comparison_review",
  });

  const matchedInternalUrls = internalMatches.filter((m) => m.kind === "internal").map((m) => m.url);
  assert.ok(
    matchedInternalUrls.includes("https://doitwithai.tools/ai-seo/schema-markup-optimization"),
    "Blog guide must not be starved behind tool URLs",
  );
  assert.ok(
    matchedInternalUrls.includes("https://doitwithai.tools/tools/schema-markup-generator"),
    "Relevant tool URL must also remain available",
  );
  assert.ok(
    internalMatches.some(
      (m) => m.kind === "external" && m.url === "https://semrush.com/features/keyword-magic-tool/",
    ),
    "comparison_review must allow official product pages in external matches",
  );
});

test("buildExternalCitationDirective instructs active inline hyperlinking for both guide_tutorial and comparison_review", () => {
  const guideDirective = buildExternalCitationDirective({
    policy: "guide_tutorial",
    sectionEvidence: [
      {
        sourceId: "ext_google_1",
        url: "https://search.google.com/test/rich-results",
        domain: "search.google.com",
        title: "Google Rich Results Test",
        excerpt: "Validate JSON-LD rich result eligibility.",
        isolationRole: "external_authority",
        sourceRole: "official_authority",
        competitorStatus: "none",
        commercialRelation: "editorial",
        relQualifier: "",
        policyDecision: "approved",
        policyReason: "Official Google tool",
        relevanceScore: 0.9,
      },
    ],
  });
  assert.ok(guideDirective.includes("[2–6 word descriptive phrase](url)"));
  assert.ok(guideDirective.includes("https://search.google.com/test/rich-results"));

  const comparisonDirective = buildExternalCitationDirective({
    policy: "comparison_review",
    sectionEvidence: [
      {
        sourceId: "ext_vendor_1",
        url: "https://ahrefs.com/keywords-explorer",
        domain: "ahrefs.com",
        title: "Ahrefs Keywords Explorer",
        excerpt: "Official keyword research platform.",
        isolationRole: "external_authority",
        sourceRole: "first_party_vendor",
        competitorStatus: "none",
        commercialRelation: "editorial",
        relQualifier: "",
        policyDecision: "approved",
        policyReason: "Vendor page",
        relevanceScore: 0.9,
      },
    ],
  });
  assert.ok(comparisonDirective.includes("[Product Name](url)"));
});

test("articleSourceRank and matchVerifiedAuthorityReferences recognize Google Rich Results Test & Schema.org Validator", () => {
  assert.equal(articleSourceRank("https://search.google.com/test/rich-results", "doitwithai.tools"), 3);
  assert.equal(articleSourceRank("https://validator.schema.org/", "doitwithai.tools"), 3);

  const schemaRefs = matchVerifiedAuthorityReferences(
    "schema markup json-ld rich results test validator",
    "https://doitwithai.tools",
    4,
  );
  assert.ok(
    schemaRefs.some(
      (r) =>
        r.url === "https://search.google.com/test/rich-results" ||
        r.url === "https://validator.schema.org/",
    ),
    "Must surface official Rich Results Test / Schema Validator for schema topics",
  );
});

test("web_research preserves non-SEO official authority links, analyzed SERP competitors, and all researchedWebSources", async () => {
  const handler = createAtomicResearchHandler({
    limit: async () => ({ allowed: true, retryAfterSeconds: 0, release: async () => {} }),
    groundedSearch: async () => ({
      groundedSummary: "Employer Nomination Scheme (subclass 186) requires SAF levy payment rather than the legacy 2% training benchmark.",
      searchQueries: ["employer nomination scheme subclass 186 requirements"],
      groundedSources: [
        {
          url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/employer-nomination-scheme-186",
          title: "Employer Nomination Scheme visa (subclass 186)",
          snippet: "Official Department of Home Affairs eligibility, SAF levy, and Temporary Residence Transition stream rules.",
        },
        {
          url: "https://migrationguide.example.com/subclass-186-requirements",
          title: "Subclass 186 Visa Requirements Breakdown",
          snippet: "Detailed guide on Subclass 186 streams, skills assessment, and age exemptions.",
        },
        {
          url: "https://vertexaisearch.cloud.google.com/grounding-api-redirect/unresolved-id",
          title: "Unresolved Redirect",
          snippet: "Should never leak into researchedWebSources or externalLinks",
        },
      ],
      provider: "gemini-google-search",
      peopleAlsoAsk: ["What is the age limit for Subclass 186?"],
    }),
    fetchPage: (async (url: string) => {
      if (url.includes("migrationguide.example.com")) {
        const prose = "The Subclass 186 Employer Nomination Scheme lets skilled workers live and work permanently in Australia. ".repeat(24);
        return {
          status: 200,
          url,
          html: `<html><head><title>Subclass 186 Guide</title></head><body><main><h2>Direct Entry Stream</h2><p>${prose}</p><h2>Temporary Residence Transition</h2><p>${prose}</p></main></body></html>`,
        };
      }
      return { status: 404, url, html: "" };
    }) as never,
  });

  const res = await handler(
    new Request("https://writer.internal/api/writer-workspace/research-atomic", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requestId: "req-186-live-test",
        stage: "web_research",
        brief: "Employer Nomination Scheme Subclass 186: Full Requirements Guide",
        keyword: "employer nomination scheme subclass 186",
        websiteUrl: "https://thinkhigher.com.au",
        includeWebResearch: true,
      }),
    }),
  );
  assert.equal(res.status, 200);
  const json = (await res.json()) as {
    ok: boolean;
    packet: {
      externalLinks: Array<{ url: string }>;
      researchedWebSources?: Array<{ url: string }>;
      competitorBenchmarks?: { analyzedPages: Array<{ url: string; h2Headings: string[] }> };
    };
  };
  assert.equal(json.ok, true);
  assert.ok(
    json.packet.externalLinks.some((l) => l.url.includes("immi.homeaffairs.gov.au")),
    "Non-SEO YMYL topic must approve official government authority URLs",
  );
  assert.equal(
    json.packet.externalLinks.some((l) => l.url.includes("vertexaisearch.cloud.google.com")),
    false,
    "Unresolved grounding redirects must never enter externalLinks",
  );
  assert.equal(
    json.packet.researchedWebSources?.some((l) => l.url.includes("migrationguide.example.com")),
    true,
    "All resolved web research URLs must be preserved in researchedWebSources for Resources tab",
  );
  assert.ok(
    (json.packet.competitorBenchmarks?.analyzedPages.length ?? 0) >= 1,
    "Top SERP competitor pages must be analyzed when reachable",
  );
});

test("PDF & DOCX export helpers handle emojis, arrows, wide tables, and sanitize homepage tagline references", async () => {
  const proj = blankProject();
  proj.projectTitle = "How to Optimize Content for ChatGPT Search ✅ → 2026";
  proj.metaPack.h1Title = "How to Optimize Content for ChatGPT Search ✅ → 2026";
  proj.brandSiteUrl = "https://doitwithai.tools";
  proj.writerWorkspace = {
    ...(proj.writerWorkspace!),
    references: [
      {
        url: "https://doitwithai.tools/",
        title: "Do It With AI Tools Put AI to work on your SEO and content",
        text: "Homepage tagline that should clean to doitwithai.tools",
      },
    ],
  };
  proj.sections = [
    {
      ...makeSection({ heading: "Citation Signals ✅", subheadings: [], words: 200 }, 0),
      bodyMarkdown:
        "Use direct answers ✅ → cite [OpenAI Help](https://help.openai.com/) ⚠️ in tables.\n\n" +
        "| C1 | C2 | C3 | C4 | C5 | C6 | C7 | C8 | C9 | C10 |\n" +
        "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |\n" +
        "| A | B | C | D | E | F | G | H | I | J |\n",
    },
  ];

  const rawModel = articleModel(proj);
  assert.equal(
    rawModel.links[0]?.label,
    "doitwithai.tools",
    "Homepage reference title slogan must be cleaned to domain label",
  );

  const normalized = ensureValidConversionArticle(rawModel, proj);
  assert.equal(validate(normalized), "", "Normalized article must always pass validate()");
  const tbl = normalized.blocks.find((b) => b.kind === "table");
  assert.ok(tbl && tbl.cells![0]!.length <= 8, "Wide tables must clamp to <= 8 columns");

  const fonts = {
    sans: readFileSync("public/fonts/article-export/NotoSans-Regular.ttf").toString("base64"),
    arabic: readFileSync("public/fonts/article-export/NotoNaskhArabic-Regular.ttf").toString("base64"),
    images: {},
    sanitizeUnsupportedGlyphs: true,
  };
  const pdf = await articlePdf(normalized, defaults, fonts);
  assert.equal(new TextDecoder().decode(new Uint8Array(pdf.bytes).slice(0, 5)), "%PDF-");

  const docx = await articleDocx(normalized, defaults);
  const zip = await JSZip.loadAsync(docx.bytes);
  assert.ok(zip.file("word/document.xml"));
});

test("INITIAL_PIPELINE_STAGES follows exact Durable Object sequential execution order", () => {
  assert.deepEqual(
    INITIAL_PIPELINE_STAGES.map((s) => s.id),
    [
      "analyze",
      "internal_links",
      "web_research",
      "keywords",
      "serp_meta",
      "outline",
      "featured_image",
      "sections",
      "infographics",
      "readability_eeat",
      "social_video",
    ],
  );
});
