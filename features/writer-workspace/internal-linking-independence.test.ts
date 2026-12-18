import assert from "node:assert/strict";
import test from "node:test";
import {
  buildSiteArchitectureMap,
  classifyInternalPageType,
  enhanceSectionLinkingPayload,
  formatSiteArchitectureForPrompt,
  rankUniversalSectionLinks,
  selectTopicRelevantSitemapLinks,
} from "./internal-linking-engine";
import { selectBestConversionLandingPageForTopic } from "./competitor-tools/brand-voice-dna";
import {
  buildExternalCitationDirective,
  formatExternalEvidenceForPrompt,
  selectSectionExternalEvidence,
  type ExternalEvidenceRecord,
} from "./external-linking-engine";
import { repairGenericAnchorsAndEnumLeaks } from "./markdown-linter";
import {
  buildSectionInternalLinkHint,
  formatInternalLinkCandidateForPrompt,
} from "./generation.server";
import { matchSectionLinksByCapability } from "./niche-policies";
import { bindStudioWriterWebsite } from "./studio-website";
import { blankProject } from "./model";
import type { ConnectedStudioSite } from "@/lib/studio/types";

test("selectTopicRelevantSitemapLinks scores full cached inventory freshly per article topic (0 extra HTTP)", () => {
  const fullSiteInventory = [
    { url: "https://doitwithai.tools/blog/technical-seo-crawl-budget-guide", title: "Technical SEO Crawl Budget Guide", pageType: "blog_guide" },
    { url: "https://doitwithai.tools/blog/structured-data-schema-validation-checklist", title: "Structured Data Schema Validation Checklist", pageType: "blog_guide" },
    { url: "https://doitwithai.tools/blog/core-web-vitals-lcp-cls-optimization", title: "Core Web Vitals LCP CLS Optimization", pageType: "blog_guide" },
    { url: "https://doitwithai.tools/blog/youtube-shorts-retention-hooks", title: "YouTube Shorts Retention Hooks", pageType: "blog_guide" },
    { url: "https://doitwithai.tools/blog/email-newsletter-deliverability-playbook", title: "Email Newsletter Deliverability Playbook", pageType: "blog_guide" },
    { url: "https://doitwithai.tools/tools/gsc-striking-distance-finder", title: "GSC Striking Distance & Opportunity Finder", pageType: "tool_app" },
    { url: "https://doitwithai.tools/tools/schema-markup-generator", title: "Schema Markup & JSON-LD Generator", pageType: "tool_app" },
    { url: "https://doitwithai.tools/tools/short-form-video-script-generator", title: "Short-Form Video Script Generator", pageType: "tool_app" },
  ];

  const auditLinks = selectTopicRelevantSitemapLinks(fullSiteInventory, {
    topic: "Technical SEO Crawl Budget and Schema Validation",
    keyword: "crawl budget schema validation",
    maxResults: 3,
  });

  const videoLinks = selectTopicRelevantSitemapLinks(fullSiteInventory, {
    topic: "YouTube Shorts Retention Hooks and Short-Form Video Scripts",
    keyword: "youtube shorts retention hooks",
    maxResults: 3,
  });

  assert.ok(
    auditLinks.some((l) => l.url.includes("crawl-budget") || l.url.includes("schema-validation")),
    "Technical SEO article should freshly pick technical SEO pages from full inventory",
  );
  assert.ok(
    videoLinks.some((l) => l.url.includes("youtube-shorts-retention-hooks")),
    "Video article should freshly pick video pages from the SAME cached inventory",
  );
  assert.notEqual(
    auditLinks[0]?.url,
    videoLinks[0]?.url,
    "Different article topics on the same domain must independently pick different top internal links",
  );
});

test("matchSectionLinksByCapability gives blog guides fair scoring against cataloged tools (no tool monopoly)", () => {
  const internalPool = [
    {
      url: "https://doitwithai.tools/tools/gsc-striking-distance-finder",
      title: "GSC Striking Distance & Opportunity Finder",
      anchorText: "gsc striking distance finder",
      snippet: "[tool app] GSC Striking Distance & Opportunity Finder",
      sourceKind: "internal" as const,
    },
    {
      url: "https://doitwithai.tools/tools/keyword-cannibalization-finder",
      title: "Keyword Cannibalization Finder",
      anchorText: "keyword cannibalization finder",
      snippet: "[tool app] Keyword Cannibalization Finder",
      sourceKind: "internal" as const,
    },
    {
      url: "https://doitwithai.tools/blog/diagnosing-gsc-ctr-drops-from-ai-overviews",
      title: "Diagnosing GSC CTR Drops From AI Overviews",
      anchorText: "diagnosing gsc ctr drops from ai overviews",
      snippet: "Step-by-step guide to measuring click-through rate drops caused by AI Overviews in Google Search Console.",
      sourceKind: "internal" as const,
    },
    {
      url: "https://doitwithai.tools/blog/improving-organic-ctr-title-meta-rewrites",
      title: "Improving Organic CTR With Title and Meta Rewrites",
      anchorText: "improving organic ctr with title and meta rewrites",
      snippet: "Practical title tag and meta description experiments for recovering lost search clicks.",
      sourceKind: "internal" as const,
    },
  ];

  const matched = matchSectionLinksByCapability({
    sectionHeading: "Diagnosing CTR Drops From AI Overviews in GSC",
    subheadings: ["Measuring Organic CTR Erosion", "Rewriting Title and Meta Snippets"],
    topicText: "AI workflow for diagnosing low CTR in Google Search Console",
    internalPool,
    externalPool: [],
    usedInternalUrls: new Set(),
    usedExternalUrls: new Set(),
  });

  const internalMatched = matched.filter((m) => m.kind === "internal");
  assert.ok(
    internalMatched.some((m) => m.url.includes("/blog/diagnosing-gsc-ctr-drops")),
    "Directly relevant blog guide must appear in matched candidates alongside tools",
  );
  assert.equal(
    internalMatched[0]?.url,
    "https://doitwithai.tools/blog/diagnosing-gsc-ctr-drops-from-ai-overviews",
    "Directly relevant blog guide must outrank loosely matched catalog tools",
  );
});

test("enhanceSectionLinkingPayload provides diverse multi-option menu without truncating sectionAssetDirective", () => {
  const originalDirective =
    "Include concrete exact input schemas or copyable inline templates/prompts where genuinely useful (CSV audit schema with Impressions, Clicks, CTR, Position).";
  const payload: Record<string, unknown> = {
    operation: "section",
    keyword: "ai seo audit workflow",
    outline: [{ heading: "A" }, { heading: "B" }, { heading: "C" }, { heading: "D" }],
    section: {
      heading: "Technical SEO Audit and Crawl Budget Checks",
      subheadings: ["Index Coverage Analysis", "Structured Data Schema Checks"],
    },
    priorSections: [],
    sectionAssetDirective: originalDirective,
    verifiedLinks: [
      {
        url: "https://doitwithai.tools/blog/technical-seo-crawl-budget-checklist",
        title: "Technical SEO Crawl Budget Checklist",
        kind: "internal",
        snippet: "Audit index coverage, crawl budget, and redirect chains systematically.",
      },
      {
        url: "https://doitwithai.tools/blog/structured-data-schema-validation-guide",
        title: "Structured Data Schema Validation Guide",
        kind: "internal",
        snippet: "Validate JSON-LD schema types and rich result eligibility.",
      },
      {
        url: "https://doitwithai.tools/tools/schema-markup-generator",
        title: "Schema Markup & JSON-LD Generator",
        kind: "internal",
        snippet: "Generate and validate JSON-LD structured data templates.",
        capabilities: "Generates schema JSON-LD",
        nonCapabilities: "Does not crawl server logs",
      },
      {
        url: "https://doitwithai.tools/tools/on-page-ai-seo-analyzer",
        title: "On-Page AI SEO Analyzer",
        kind: "internal",
        snippet: "Audit technical headings, indexability metadata, and page focus.",
      },
    ],
  };

  enhanceSectionLinkingPayload(payload);

  assert.equal(
    payload.sectionAssetDirective,
    originalDirective,
    "sectionAssetDirective must remain intact and never be truncated by appended linking directives",
  );
  const links = payload.verifiedLinks as Array<{ url: string; capabilities?: string }>;
  assert.ok(links.length >= 3, "LLM should receive a curated multi-option menu (up to 5) for independent choice");
  const schemaTool = links.find((l) => l.url.includes("schema-markup-generator"));
  assert.equal(
    schemaTool?.capabilities,
    "Generates schema JSON-LD",
    "Truthfulness capabilities metadata must be preserved across reranking",
  );
});

test("buildSectionInternalLinkHint formats conceptual lowercase subjects, bans verbatim Title-Case copying, and blocks promo zips mid-body", () => {
  const line = formatInternalLinkCandidateForPrompt({
    url: "https://doitwithai.tools/tools/gsc-striking-distance-finder",
    title: "GSC Striking Distance & Opportunity Finder",
    snippet: "[tool app] Prioritize high-impression queries sitting outside the top positions",
  });

  assert.equal(
    line.includes("GSC Striking Distance & Opportunity Finder"),
    false,
    "Prompt line should present lowercase conceptual subject/purpose rather than copy-pasteable Title-Case label",
  );
  assert.ok(line.includes("Subject/purpose: gsc striking distance & opportunity finder"));

  const hint = buildSectionInternalLinkHint({
    internalCandidates: [
      {
        url: "https://doitwithai.tools/tools/gsc-striking-distance-finder",
        title: "GSC Striking Distance & Opportunity Finder",
      },
      {
        url: "https://doitwithai.tools/downloads/90-tools-pack.zip",
        title: "Download & Embed 90+ Tools (.ZIP)",
      },
    ],
    priorAnchorsUsed: ["spot pages ranking just outside the top three"],
    isDraftingLastSection: false,
  });

  assert.equal(hint.includes("90-tools-pack.zip"), false, "Promo download .zip URL must be blocked mid-body");
  assert.ok(hint.includes("NEVER copy-pasting the page's exact meta title, H1, or hero tagline verbatim"));
  assert.ok(hint.includes("spot pages ranking just outside the top three"));
});

test("bindStudioWriterWebsite ranks sitemap URLs freshly for the current article instead of static first-24 order", () => {
  const fillerUrls = Array.from({ length: 30 }, (_, idx) => ({
    url: `https://example.com/blog/unrelated-topic-${idx + 1}`,
    title: `Unrelated Topic ${idx + 1}`,
  }));
  const targetUrl = {
    url: "https://example.com/blog/gsc-ctr-recovery-playbook",
    title: "GSC CTR Recovery Playbook",
  };

  const now = new Date().toISOString();
  const site: ConnectedStudioSite = {
    id: "site-1",
    url: "https://example.com",
    name: "Example SEO",
    niche: "SEO & Content Marketing",
    audience: "SEO practitioners",
    primaryGoal: "Grow organic search traffic",
    brandColorHex: "#4F6BFF",
    sourceType: "external-url",
    sitemapUrls: [...fillerUrls, targetUrl],
    auditSnapshot: null,
    createdAtIso: now,
    updatedAtIso: now,
  };

  const base = blankProject();
  const project = {
    ...base,
    projectTitle: "Diagnosing Low CTR in GSC",
    keywordCluster: {
      ...base.keywordCluster,
      primaryKeyword: "gsc ctr recovery",
    },
  };

  const bound = bindStudioWriterWebsite(project, site);
  assert.equal(
    bound.internalLinks[0]?.targetUrl,
    "https://example.com/blog/gsc-ctr-recovery-playbook",
    "Topic-matching URL at index 30 in sitemap must rank first instead of being dropped by a static 24-link slice",
  );
});

test("classifyInternalPageType distinguishes editorial /ai-seo & /prompts guides from /tools and identifies money/landing pages", () => {
  assert.equal(
    classifyInternalPageType("https://doitwithai.tools/ai-seo/ai-readability-tools"),
    "blog_guide",
    "Editorial article under /ai-seo/ containing 'tools' in slug must stay blog_guide, not tool_app",
  );
  assert.equal(
    classifyInternalPageType("https://doitwithai.tools/prompts/technical-seo-audit-schema-prompts"),
    "blog_guide",
    "Prompt playbook under /prompts/ must be classified as blog_guide",
  );
  assert.equal(
    classifyInternalPageType("https://doitwithai.tools/ai-content-writer"),
    "service_product",
    "Core product landing page /ai-content-writer must be classified as service_product (money page)",
  );
  assert.equal(
    classifyInternalPageType("https://doitwithai.tools/features"),
    "service_product",
    "/features landing page must be classified as service_product",
  );
  assert.equal(
    classifyInternalPageType("https://doitwithai.tools/tools/schema-markup-generator"),
    "tool_app",
    "Interactive tool under /tools/ must remain tool_app",
  );
});

test("buildSiteArchitectureMap & selectBestConversionLandingPageForTopic detect hubs, money pages, and topic-aligned CTAs globally", () => {
  const mixedSiteInventory = [
    { url: "https://doitwithai.tools/", title: "Do It With AI Tools" },
    { url: "https://doitwithai.tools/ai-content-writer", title: "AI Content Writer Studio" },
    { url: "https://doitwithai.tools/features", title: "Platform Features" },
    { url: "https://doitwithai.tools/pricing", title: "Pricing Plans" },
    { url: "https://doitwithai.tools/ai-seo/schema-markup-optimization", title: "Schema Markup Optimization" },
    { url: "https://doitwithai.tools/ai-seo/what-is-ai-seo", title: "What Is AI SEO" },
    { url: "https://doitwithai.tools/prompts/technical-seo-audit-schema-prompts", title: "Technical SEO Audit Schema Prompts" },
    { url: "https://doitwithai.tools/tools/schema-markup-generator", title: "Schema Markup Generator" },
    { url: "https://doitwithai.tools/tools/gsc-striking-distance-finder", title: "GSC Striking Distance Finder" },
  ];

  const arch = buildSiteArchitectureMap(mixedSiteInventory);
  assert.equal(arch.hasEditorialContent, true);
  assert.equal(arch.hasTools, true);
  assert.ok(
    arch.moneyPages.some((m) => m.url.endsWith("/ai-content-writer")),
    "Architecture map must discover /ai-content-writer as a core money/landing page",
  );
  const summary = formatSiteArchitectureForPrompt(arch);
  assert.ok(summary.includes("/ai-seo/"));
  assert.ok(summary.includes("/ai-content-writer"));

  const bestCta = selectBestConversionLandingPageForTopic({
    topic: "AI Content Writer Workflow for SEO Teams",
    keyword: "ai content writer seo",
    moneyPages: [
      ...arch.moneyPages,
      { url: "https://doitwithai.tools/downloads/90-tools.zip", title: "Download 90+ Tools (.ZIP)" },
    ],
  });
  assert.equal(
    bestCta?.url,
    "https://doitwithai.tools/ai-content-writer",
    "Closing CTA must pick the topic-best product landing page, never a .zip download bundle",
  );
});

test("rankUniversalSectionLinks enforces cross-type editorial diversity after tools have already been linked", () => {
  const candidates = [
    {
      url: "https://doitwithai.tools/tools/schema-markup-generator",
      title: "Schema Markup Generator",
      kind: "internal" as const,
      snippet: "Generate JSON-LD schema markup templates for SEO validation.",
    },
    {
      url: "https://doitwithai.tools/ai-seo/schema-markup-optimization",
      title: "Schema Markup Optimization Guide",
      kind: "internal" as const,
      snippet: "Complete guide to schema markup optimization and structured data validation.",
    },
    {
      url: "https://doitwithai.tools/prompts/technical-seo-audit-schema-prompts",
      title: "Technical SEO Audit Schema Prompts",
      kind: "internal" as const,
      snippet: "Prompt playbooks for technical SEO audits and JSON-LD schema validation.",
    },
  ];

  const ranked = rankUniversalSectionLinks({
    sectionHeading: "Structured Data and Schema Markup Validation",
    subheadings: ["JSON-LD Validation Checklist"],
    topic: "AI SEO audit workflow",
    candidates,
    priorLinksInserted: [
      "https://doitwithai.tools/tools/gsc-striking-distance-finder",
      "https://doitwithai.tools/tools/on-page-ai-seo-analyzer",
    ],
    maxInternal: 3,
  });

  assert.ok(ranked.length >= 2);
  assert.equal(
    ranked[0]?.pageType,
    "blog_guide",
    "After 2 tools have already been linked, editorial blog/prompt guides must outrank a 3rd consecutive tool",
  );
});

test("external linking formats context-first prompts without raw <title> colon dumps and skips closing sections", () => {
  const sampleExternal: ExternalEvidenceRecord = {
    sourceId: "ext_google_1",
    url: "https://developers.google.com/search/docs/fundamentals/ai-optimization-guide",
    domain: "developers.google.com",
    title: "Google Search Central: AI Features and Your Website | Google for Developers",
    excerpt: "Official guidance on how generative AI features like AI Overviews and AI Mode surface web pages.",
    isolationRole: "external_authority",
    sourceRole: "official_authority",
    competitorStatus: "none",
    commercialRelation: "editorial",
    relQualifier: "",
    policyDecision: "approved",
    policyReason: "Verified official authority.",
    relevanceScore: 0.72,
  };

  const formattedLine = formatExternalEvidenceForPrompt(sampleExternal);
  assert.equal(
    formattedLine.includes("Google Search Central: AI Features"),
    false,
    "Prompt must strip raw 'Publisher: Title | Brand' formatting so LLM does not copy-paste it verbatim",
  );
  assert.ok(formattedLine.includes("developers.google.com"));
  assert.ok(formattedLine.includes("Context: ai features and your website"));

  const closingPicked = selectSectionExternalEvidence({
    approvedSources: [sampleExternal],
    sectionHeading: "Next Steps for Implementing Your AI SEO Audit",
    isClosingSection: true,
  });
  assert.equal(closingPicked.length, 0, "Closing sections should not receive bolted-on external links");

  const directive = buildExternalCitationDirective({
    sectionEvidence: [sampleExternal],
    policy: "guide_tutorial",
  });
  assert.ok(directive.includes("Google Link Best Practices"));
  assert.ok(directive.includes("NEVER copy-paste raw HTML `<title>` tags"));

  // Verify deterministic post-linter cleans raw title-tag colon/pipe/bare-URL anchors cleanly
  const dirty =
    "Drawing from the official [Google Search Central: AI Features and Your Website | Google for Developers](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) documentation and [https://developers.google.com/search/docs/fundamentals/creating-helpful-content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content).";
  const cleaned = repairGenericAnchorsAndEnumLeaks(dirty);
  assert.equal(cleaned.includes("| Google for Developers"), false);
  assert.equal(cleaned.includes("Google Search Central:"), false);
  assert.ok(cleaned.includes("[Google Search Central AI features and your website]("));
  assert.ok(cleaned.includes("[creating helpful content]("));
});
