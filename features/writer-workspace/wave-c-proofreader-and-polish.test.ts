import assert from "node:assert/strict";
import test from "node:test";
import type { BlogSectionNode } from "@/lib/blog-writer/canonical-state";
import { runInfographicQaCritic } from "@/lib/blog-infographic-studio/skills/visual-qa-critic";
import {
  isConclusionSectionHeading,
  visualFromWriterSection,
} from "@/lib/blog-infographic-studio/visual-brief";
import { extractInfographicNodesFromProject } from "@/lib/studio/social-infographic-bridge";
import {
  inferSearchCountryCode,
  stripTrackingParams,
  stripTrackingParamsInMarkdown,
} from "@/lib/studio/url-hygiene";
import {
  STUDIO_BEDROCK_EDITORIAL_CASCADE,
  STUDIO_BEDROCK_FAST_CASCADE,
  getStudioBedrockModels,
} from "@/lib/studio/aws-bedrock.server";
import { estimateLlmUsdMicros } from "@/lib/studio/telemetry.server";
import { newsletter, socialDrafts } from "./assets";
import {
  extractSiteEditorialDnaFromPages,
  formatSiteEditorialDnaForPrompt,
  inferPrimaryCtaFromLinks,
} from "./competitor-tools/brand-voice-dna";
import { buildExternalCitationDirective } from "./external-linking-engine";
import { buildArticleFactLedger, buildYmylQualifierNote } from "./fact-ledger";
import {
  DEFAULT_BANNER_CUSTOMIZATION,
  formatBannerSubtitleComplete,
} from "./FeaturedBannerCustomizer";
import {
  applyProofreaderPatchesSafely,
  runSinglePassFinalProofreader,
} from "./final-proofreader.server";
import {
  hasSiblingTopicConflict,
  rankUniversalSectionLinks,
} from "./internal-linking-engine";
import {
  capArticleBlockquotes,
  cleanSlugStyleAnchorText,
  lintSectionMarkdown,
  repairGenericAnchorsAndEnumLeaks,
} from "./markdown-linter";
import { blankProject, patchWorkspace } from "./model";
import { allocateRoleWeightedSectionBudgets } from "./niche-policies";
import { requestSchema } from "./generation.server";
import { generationContext } from "./writer-pipeline";
import { getStudioRuntimeDiagnostics } from "@/lib/studio/studio-llm-gateway.server";

function makeSection(overrides: Partial<BlogSectionNode> = {}): BlogSectionNode {
  return {
    id: overrides.id || "sec-1",
    orderIndex: overrides.orderIndex ?? 0,
    h2Text: overrides.h2Text || "Section Heading",
    anchorId: overrides.anchorId || "section-heading",
    targetWordCount: 300,
    actualWordCount: 150,
    searchIntentRole: "step-by-step",
    bodyMarkdown: overrides.bodyMarkdown || "",
    subHeadings: overrides.subHeadings || [],
    includeComparisonTable: false,
    includeKeyTakeawayCallout: false,
    infographicConfig: {
      id: "cfg-1",
      sectionId: overrides.id || "sec-1",
      templateId: 1,
      templateSlug: "horizontal-step-pipeline",
      templateName: "Connected Process Steps",
      headline: overrides.h2Text || "Section Heading",
      subheadline: "",
      paletteId: "blue-trust",
      aspectRatio: "16:9",
      nodes: [],
      footerSourceLabel: "Source: test",
      altText: "",
    },
    ...overrides,
  };
}

test("Closing section visual suppression works structurally by index and strips decorative blockquotes & unsolicited Editorial Notes", () => {
  // Natural topic-specific closing H2 (no "Conclusion" word) must STILL be suppressed when final section of >=3
  assert.equal(
    isConclusionSectionHeading(
      "Strategic Steps to Finalize Your Nomination and Secure Approval",
      4,
      5,
    ),
    true,
  );
  assert.equal(
    isConclusionSectionHeading(
      "Strategic Steps to Finalize Your Nomination and Secure Approval",
      1,
      5,
    ),
    false,
  );

  const closingSec = makeSection({
    id: "sec-5",
    h2Text: "Strategic Steps to Finalize Your Nomination and Secure Approval",
    bodyMarkdown: "Verify every record before lodging your nomination with the department.",
  });
  const visual = visualFromWriterSection(closingSec, { sectionIndex: 4, totalSections: 5 });
  assert.equal(visual.nodes.length, 0);

  // Decorative Key Takeaway blockquote, bold mini-headings, and unsolicited Editorial Note in closing section are all stripped
  const closingMd = [
    "**Application Processing Timeline** Review your checklist carefully before lodging.",
    "",
    "> **Key Takeaway:** Double-check salary alignment before filing.",
    "",
    "*Editorial Note (2026): Eligibility criteria can change without notice.*",
  ].join("\n");
  const linted = lintSectionMarkdown(closingMd, { isLastSection: true });
  const quoteLines = linted.markdown.split("\n").filter((l) => l.trim().startsWith(">"));
  assert.equal(quoteLines.length, 0);
  assert.equal(linted.markdown.includes("Editorial Note"), false);
  assert.equal(linted.markdown.includes("**Application Processing Timeline**"), false);
  assert.ok(linted.markdown.includes("Review your checklist carefully before lodging."));
});

test("URL tracking-param stripping and regional locale (gl) inference work universally", () => {
  const dirtyUrl =
    "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-employer-sponsored-regional-494?utm_source=chatgpt.com&gclid=abc123&tab=eligibility";
  const cleanUrl = stripTrackingParams(dirtyUrl);
  assert.equal(
    cleanUrl,
    "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-employer-sponsored-regional-494?tab=eligibility",
  );

  const md = `Check [official eligibility](${dirtyUrl}) before applying.`;
  assert.equal(stripTrackingParamsInMarkdown(md).includes("utm_source"), false);
  assert.equal(stripTrackingParamsInMarkdown(md).includes("gclid"), false);
  assert.ok(stripTrackingParamsInMarkdown(md).includes("tab=eligibility"));

  // Regional ccTLDs infer gl; global .com/.tools stays undefined unless brief specifies a country
  assert.equal(
    inferSearchCountryCode({ websiteUrl: "https://thinkhigher.com.au", query: "employer nomination checklist" }),
    "au",
  );
  assert.equal(
    inferSearchCountryCode({ websiteUrl: "https://agency.co.uk", query: "payroll compliance" }),
    "uk",
  );
  assert.equal(
    inferSearchCountryCode({ websiteUrl: "https://doitwithai.tools", query: "technical seo audit" }),
    undefined,
  );
  assert.equal(
    inferSearchCountryCode({
      websiteUrl: "https://thinkhigher.com.au",
      brief: "Complete guide to Canada Express Entry IRCC points",
    }),
    "ca",
  );
});

test("Internal linking engine blocks mutually exclusive sibling sub-topics (Student Visa on Employer Nomination)", () => {
  assert.equal(
    hasSiblingTopicConflict(
      "https://thinkhigher.com.au/australia-student-visa-evidence-levels-update-march-2026/ Student Visa Evidence Levels",
      "Employer Nomination Checklist and Labour Market Testing",
    ),
    true,
  );
  assert.equal(
    hasSiblingTopicConflict(
      "https://thinkhigher.com.au/australia-student-visa-evidence-levels-update-march-2026/ Student Visa Evidence Levels",
      "Student Visa Evidence Levels and Financial Proof",
    ),
    false,
  );

  const ranked = rankUniversalSectionLinks({
    sectionHeading: "Employer Nomination Eligibility and Labour Market Testing",
    topic: "Employer nomination checklist for skilled workers",
    candidates: [
      {
        url: "https://thinkhigher.com.au/australia-student-visa-evidence-levels-update-march-2026/",
        title: "Australia Student Visa Evidence Levels Update March 2026",
        kind: "internal",
        snippet: "Student visa evidence levels and eligibility updates.",
      },
      {
        url: "https://thinkhigher.com.au/employer-nomination-labour-market-testing-guide/",
        title: "Employer Nomination Labour Market Testing Guide",
        kind: "internal",
        snippet: "How employers document labour market testing for nominations.",
      },
    ],
  });

  assert.equal(ranked.length, 1);
  assert.equal(
    ranked[0]?.url,
    "https://thinkhigher.com.au/employer-nomination-labour-market-testing-guide/",
  );
});

test("Infographic QA critic removes legacy boilerplate and social graphics avoid dangling fragments", () => {
  const sec = makeSection({
    h2Text: "Understanding the Employer Nomination Baseline",
    bodyMarkdown: "Confirm employer sponsorship approval and salary thresholds before filing.",
  });
  const qaConfig = runInfographicQaCritic({
    ...sec.infographicConfig,
    prismLayout: "pyramid-tiers",
    headline: "Understanding the Employer Nomination Baseline",
    nodes: [
      { id: "1", badge: "01", title: "Sponsorship Status", detail: "Confirm active employer sponsorship approval." },
      { id: "2", badge: "02", title: "Salary Threshold", detail: "Verify annual earnings meet the current threshold." },
    ],
  });

  assert.equal(/compounding results|durable search visibility/i.test(qaConfig.calloutText || ""), false);

  const project = blankProject();
  project.sections = [
    makeSection({
      id: "s1",
      h2Text: "Strategic Steps to Finalize Your Nomination and Secure Approval",
      bodyMarkdown:
        "Confirming financial viability ensures that your employer nomination passes every audit check cleanly.",
    }),
    makeSection({
      id: "s2",
      h2Text: "Documenting Core Layers of Proof: Verifiable Evidence",
      bodyMarkdown: "Attach audited financial statements and payroll records.",
    }),
    makeSection({
      id: "s3",
      h2Text: "Timeline & Lodgement Verification",
      bodyMarkdown: "Submit all supporting documents within 28 days of request.",
    }),
  ];
  const nodes = extractInfographicNodesFromProject(project);
  for (const n of nodes) {
    assert.equal(/\b(?:your|our|that|verifiable|:)$/i.test(n.title), false, `Dangling title: ${n.title}`);
    assert.equal(/\b(?:your|our|that|verifiable|:)$/i.test(n.detail), false, `Dangling detail: ${n.detail}`);
  }
});

test("X caption enforces <=280 chars, newsletter preview never truncates mid-number, and SiteEditorialDna backfills primaryCtaUrl", () => {
  const dna = extractSiteEditorialDnaFromPages({
    sourceDomain: "https://thinkhigher.com.au",
    pages: [
      {
        url: "https://thinkhigher.com.au/",
        pageRole: "homepage",
        paragraphs: ["Our registered migration agents provide tailored advice and case assessments."],
        links: [],
      },
    ],
    sitemapLinks: [
      { url: "https://thinkhigher.com.au/contact-us/", title: "Contact Our Team" },
      { url: "https://thinkhigher.com.au/blog/example/", title: "Example Post" },
    ],
  });
  assert.equal(dna.primaryCtaUrl, "https://thinkhigher.com.au/contact-us/");
  assert.equal(dna.primaryCtaLabel, "Contact Our Team");
  assert.ok(
    inferPrimaryCtaFromLinks(
      [{ url: "https://example.com/book-consultation/", title: "Book a Free Consultation" }],
      "consultancy-service",
    )?.url === "https://example.com/book-consultation/",
  );

  let project = blankProject();
  project.brandSiteUrl = "https://thinkhigher.com.au";
  project.metaPack.h1Title =
    "Employer Nomination Scheme Subclass 494 Comprehensive Documentation and Compliance Checklist for 2026";
  project.metaPack.urlSlug =
    "employer-nomination-scheme-subclass-494-comprehensive-documentation-compliance-checklist-2026";
  project.metaPack.aeoDirectAnswer50Words =
    "Employers sponsoring regional skilled workers must document genuine position need, verified market salary rates, and compliant labour market testing before lodging.";
  project.sections = [
    makeSection({
      id: "s1",
      h2Text: "Understanding the Complete Employer Nomination Eligibility Baseline and Requirements",
      bodyMarkdown: "Employers must hold active sponsorship approval and meet regional salary rules.",
    }),
    makeSection({
      id: "s2",
      h2Text: "Labour Market Testing Documentation Standards",
      bodyMarkdown: "Publish compliant advertisements for at least 28 days before nomination.",
    }),
    makeSection({
      id: "s3",
      h2Text: "Finalizing Your Nomination Application",
      bodyMarkdown: "Review every record before submitting your application.",
    }),
  ];
  project = patchWorkspace(project, {
    research: {
      analyzedIntent: "Guide",
      searchIntent: "informational",
      primaryTopic: "Employer nomination",
      primaryKeyword: "employer nomination checklist",
      secondaryKeywords: [],
      lsiEntities: [],
      questionsToAnswer: [],
      competitorAngles: [],
      eeatSignals: [],
      internalLinks: [],
      externalLinks: [],
      siteEditorialDna: dna,
    },
  });

  const drafts = socialDrafts(project);
  const xDraft = drafts.find((d) => d.channel === "X");
  assert.ok(xDraft);
  assert.ok(xDraft.caption.length <= 280, `X caption length ${xDraft.caption.length} > 280`);

  const email = newsletter(project);
  assert.equal(/—\s*plus\s*\d+\.$/.test(email.draft.preheader), false, `Truncated preview: ${email.draft.preheader}`);
  assert.ok(email.draft.preheader.includes("key takeaways."));
  assert.ok(email.text.includes("https://thinkhigher.com.au/contact-us/"));
});

test("Final Proofreader safety guards enforce CLEAN pass-through, verbatim match, heading preservation, <15% delta, and fail-open", async () => {
  const baseSectionBody = [
    "### Eligibility Criteria",
    "",
    "Applicants must verify their employment history, salary level, and official registration records carefully before lodging a nomination.",
    "Check the [official guidelines](https://immi.homeaffairs.gov.au/visas?utm_source=chatgpt.com) for current rules.",
    "Every employer must keep payroll records, tax summaries, and signed contracts on file for auditing purposes across the sponsorship period.",
    "Clear documentation prevents avoidable delays during assessment and supports smoother decision timelines for both employer and nominee.",
    "Always confirm that role duties match the nominated occupation code before finalizing your submission package.",
  ].join("\n");

  // 1. CLEAN pass-through
  const cleanReport = await runSinglePassFinalProofreader({
    title: "Employer Nomination Checklist",
    keyword: "employer nomination checklist",
    sections: [{ heading: "Eligibility", bodyMarkdown: baseSectionBody }],
    runModel: async () => ({ status: "clean", edits: [] }),
  });
  assert.equal(cleanReport.status, "clean");
  assert.equal(cleanReport.appliedEdits.length, 0);

  // 2. Verbatim surgical patch accepted + heading-modifying patch rejected + >15% delta patch rejected
  const guarded = applyProofreaderPatchesSafely({
    sections: [{ heading: "Eligibility", bodyMarkdown: baseSectionBody }],
    response: {
      status: "patched",
      edits: [
        // Valid surgical patch (<15% words, verbatim, preserves headings)
        {
          sectionIndex: 0,
          find: "https://immi.homeaffairs.gov.au/visas?utm_source=chatgpt.com",
          replace: "https://immi.homeaffairs.gov.au/visas",
          reason: "Strip tracking query parameter",
        },
        // Invalid: tries to modify an H3 heading -> MUST be rejected
        {
          sectionIndex: 0,
          find: "### Eligibility Criteria",
          replace: "### Updated Criteria",
          reason: "Heading rewrite",
        },
        // Invalid: alters >15% of section words -> MUST be rejected
        {
          sectionIndex: 0,
          find: "Every employer must keep payroll records, tax summaries, and signed contracts on file for auditing purposes across the sponsorship period.",
          replace: "Keep records.",
          reason: "Over-broad rewrite",
        },
      ],
    },
  });
  assert.equal(guarded.status, "patched");
  assert.equal(guarded.appliedEdits.length, 1);
  assert.equal(guarded.rejectedEdits.length, 2);
  assert.ok(guarded.rejectedEdits.some((r) => r.rejectionReason === "heading_modified"));
  assert.ok(guarded.rejectedEdits.some((r) => r.rejectionReason === "exceeds_15pct_word_delta"));
  assert.equal(guarded.sections[0]!.bodyMarkdown.includes("utm_source"), false);
  assert.ok(guarded.sections[0]!.bodyMarkdown.includes("### Eligibility Criteria"));

  // 3. Fail-open behavior when proofreader model errors or times out
  const failOpenReport = await runSinglePassFinalProofreader({
    title: "Employer Nomination Checklist",
    keyword: "employer nomination checklist",
    sections: [{ heading: "Eligibility", bodyMarkdown: baseSectionBody }],
    runModel: async () => {
      throw new Error("Simulated upstream timeout");
    },
  });
  assert.equal(failOpenReport.status, "clean");
  assert.equal(failOpenReport.failOpen, true);
  assert.equal(failOpenReport.sections[0]!.bodyMarkdown, baseSectionBody);
});

test("Wave C.1: generic anchors and raw official_authority enum leaks are repaired deterministically", () => {
  const dirty = [
    "You can find detailed guides on these assessments [here](https://thinkhigher.com.au/building-associate-skills-assessment-guide/) and [click here](https://thinkhigher.com.au/architectural-draftsperson-skills-assessment/).",
    "Begin by reviewing the [official_authority](https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-work-regional-provisional-491) list of skilled occupations.",
    "Also check official_authority updates and review details here and here.",
  ].join("\n\n");

  const repaired = repairGenericAnchorsAndEnumLeaks(dirty);
  assert.equal(/\[here\]|\[click here\]|\[official_authority\]/i.test(repaired), false);
  assert.equal(/\bofficial_authority\b/i.test(repaired), false);
  assert.equal(/\bhere\s+and\s+here\b/i.test(repaired), false);
  assert.ok(repaired.includes("[building associate skills assessment guide](https://thinkhigher.com.au/building-associate-skills-assessment-guide/)"));
  assert.ok(repaired.includes("[architectural draftsperson skills assessment](https://thinkhigher.com.au/architectural-draftsperson-skills-assessment/)"));

  // External citation directive never exposes raw [official_authority]
  const directive = buildExternalCitationDirective({
    policy: "consequential_ymyl",
    sectionEvidence: [
      {
        sourceId: "s1",
        url: "https://immi.homeaffairs.gov.au/visas/491",
        domain: "immi.homeaffairs.gov.au",
        title: "Department of Home Affairs Subclass 491",
        excerpt: "Official skilled regional visa criteria.",
        isolationRole: "external_authority",
        sourceRole: "official_authority",
        competitorStatus: "none",
        commercialRelation: "editorial",
        relQualifier: "",
        policyDecision: "approved",
        policyReason: "Official government agency",
        relevanceScore: 10,
      },
    ],
  });
  assert.equal(directive.includes("official_authority"), false);
  assert.ok(directive.includes("Official Source"));
});

test("Wave C.1/C.2: article callout cap limits pull-quotes to max 2, skips conclusion, and buildYmylQualifierNote returns empty string", () => {
  const secs = [
    "Body 1.\n\n> **Key Takeaway:** First insight.",
    "Body 2.\n\n> **Key Takeaway:** Second insight.",
    "Body 3.\n\n> **Key Takeaway:** Third insight.",
    "Closing body.\n\n> **Key Takeaway:** Should be demoted.",
  ];
  const capped = capArticleBlockquotes(secs, 2);
  assert.equal(capped.demotedCount, 2);
  assert.ok(capped.sections[0]!.includes("> **Key Takeaway:** First insight."));
  assert.equal(capped.sections[1]!.includes("Key Takeaway:"), false);
  assert.ok(capped.sections[1]!.includes("> Second insight."));
  assert.equal(capped.sections[2]!.includes(">"), false);
  assert.equal(capped.sections[3]!.includes(">"), false);

  const ledger = buildArticleFactLedger({
    topic: "Subclass 491 Visa Nomination Guide",
    primaryKeyword: "491 visa nomination",
  });
  assert.equal(buildYmylQualifierNote(ledger), "");
});

test("Wave C.1/C.2: Featured Banner defaults, nova-2-lite primary Bedrock cascade & pricing, closing CTA homepage fallback, and slug anchor cleanup", () => {
  const cfg = DEFAULT_BANNER_CUSTOMIZATION("491 Visa Nomination Guide", "#0D9488", {
    logoDataUrl: "https://thinkhigher.com.au/logo.png",
  });
  assert.equal(cfg.styleId, "bold-gradient");
  assert.equal(cfg.alignment, "center");
  assert.equal(cfg.accentHex, "#0D9488");
  assert.equal(cfg.logoDataUrl, "https://thinkhigher.com.au/logo.png");

  const truncatedCheck = formatBannerSubtitleComplete(
    "Navigating the 491 visa nomination process can be complex, but with the right strategies, you can increase your approval odds across every Australian state.",
    96,
  );
  assert.equal(/\b(?:increase|ensure|can|your|to|of|the)$/i.test(truncatedCheck), false, `Mid-clause cut: ${truncatedCheck}`);

  // Frontier Writer Upgrade: Claude Sonnet 4.6 is primary on editorial Bedrock, Amazon Ergo 1.0 on fast Bedrock
  assert.equal(STUDIO_BEDROCK_EDITORIAL_CASCADE[0], "us.anthropic.claude-sonnet-4-6");
  assert.equal(STUDIO_BEDROCK_FAST_CASCADE[0], "us.amazon.ergo-1.0");
  const editorialModels = getStudioBedrockModels(true);
  assert.equal(editorialModels[0], "us.anthropic.claude-sonnet-4-6");
  const fastModels = getStudioBedrockModels(false);
  assert.equal(fastModels[0], "us.amazon.ergo-1.0");

  // Accurate Bedrock pricing: Nova 2 Lite ($3.08/1M+1M), Ergo 1.0 ($2.50/1M+1M), Claude Sonnet 4.6 ($19.80/1M+1M)
  assert.equal(estimateLlmUsdMicros("bedrock", "us.amazon.nova-2-lite-v1:0", 1_000_000, 1_000_000), 3_080_000);
  assert.equal(estimateLlmUsdMicros("bedrock", "us.amazon.ergo-1.0", 1_000_000, 1_000_000), 2_500_000);
  assert.equal(estimateLlmUsdMicros("bedrock", "us.anthropic.claude-sonnet-4-6", 1_000_000, 1_000_000), 19_800_000);

  // Wave C.2: Closing CTA falls back to root homepage when primaryCtaUrl is missing
  const dna = extractSiteEditorialDnaFromPages({
    sourceDomain: "example-consultancy.com",
    pages: [
      {
        url: "https://example-consultancy.com/",
        pageRole: "homepage",
        title: "Example Consultancy",
        headings: ["Expert Advisory Services"],
        paragraphs: ["We help clients navigate complex applications smoothly."],
      },
    ],
  });
  const dnaPrompt = formatSiteEditorialDnaForPrompt(dna);
  assert.ok(dnaPrompt.includes("https://example-consultancy.com/"));

  // Wave C.2: Closing section internal-link ranking excludes blog_guide candidates
  const closingRanked = rankUniversalSectionLinks({
    sectionHeading: "Next Steps for Your Application",
    topic: "Application Preparation",
    sectionIndex: 3,
    totalSections: 4,
    candidates: [
      {
        url: "https://example-consultancy.com/blog/old-guide/",
        title: "Old Guide on Application Preparation",
        kind: "internal",
        snippet: "Prepare your checklist.",
      },
      {
        url: "https://example-consultancy.com/contact/",
        title: "Contact Our Team",
        kind: "internal",
        snippet: "Speak with our team.",
      },
    ],
  });
  assert.equal(closingRanked.some((c) => c.url.includes("/blog/")), false);

  // Wave C.2: Clean lowercase URL-slug anchors into natural prose
  const cleanedSlug = cleanSlugStyleAnchorText("seo audit checklist update march 2026");
  assert.equal(cleanedSlug, "SEO audit checklist March 2026 update");
  const repaired = repairGenericAnchorsAndEnumLeaks(
    "Read our [seo audit checklist update march 2026](https://example.com/seo-audit-checklist-update-march-2026/) for details.",
  );
  assert.ok(repaired.includes("[SEO audit checklist March 2026 update]("));
});

test("Enrichment request payload passes requestSchema validation even on oversized 9-section 4,000-word articles with long SiteEditorialDna", () => {
  const proj = blankProject();
  proj.projectTitle = "AI Workflow for Diagnosing Low CTR in Google Search Console";
  proj.keywordCluster.primaryKeyword = "ai workflow for diagnosing low ctr in google search console";
  proj.keywordCluster.toneOfVoice = "Technical & Data-Driven";
  proj.sections = Array.from({ length: 9 }, (_, idx) =>
    makeSection({
      id: `sec-${idx + 1}`,
      orderIndex: idx,
      h2Text: `Section ${idx + 1}: ${"Detailed Technical SEO Diagnostic Workflow ".repeat(5)}`,
      bodyMarkdown: "Diagnosing low CTR requires inspecting query impressions, average position, and snippet alignment across devices. ".repeat(30),
    }),
  );
  const enrichedProj = patchWorkspace(proj, {
    research: {
      analyzedIntent: "Technical SEO workflow",
      searchIntent: "informational",
      primaryTopic: proj.projectTitle,
      primaryKeyword: proj.keywordCluster.primaryKeyword,
      secondaryKeywords: ["gsc ctr audit"],
      lsiEntities: ["Google Search Console"],
      questionsToAnswer: ["How do you diagnose low CTR in GSC?"],
      competitorAngles: [],
      eeatSignals: [],
      internalLinks: [],
      externalLinks: [],
      siteEditorialDna: {
        sourceDomain: "doitwithai.tools",
        businessArchetype: "saas-product",
        primaryConversionGoal: "Start a free Do It With AI Studio workspace and connect Google Search Console to run automated CTR audits.",
        primaryCtaUrl: "https://doitwithai.tools/studio",
        primaryCtaLabel: "Launch Do It With AI Studio Free",
        observedCtaPatterns: [
          { label: "Start Free in Studio", targetUrl: "https://doitwithai.tools/studio", intent: "trial" },
          { label: "Try SEO Audit Tools", targetUrl: "https://doitwithai.tools/tools", intent: "demo" },
          { label: "View Studio Pricing Plans", targetUrl: "https://doitwithai.tools/pricing", intent: "contact" },
        ],
        editorialStyleReference: {
          tone: "Direct & Punchy, Evidence-Driven, Conversational Peer, Technical Practitioner",
          pointOfView: "Second-person (you/your)",
          headingCadence: "Structured step-by-step and action headings",
          introHabit: "Opens with concise context and an immediate answer",
          closingHabit: "Closes with practical next steps and an optional product trial invitation",
          avgWordsPerSentence: 16,
        },
        hasDownloadableAssets: false,
        sampledPages: ["https://doitwithai.tools/"],
        sampledBlogCount: 3,
        extractedAt: new Date().toISOString(),
      },
    },
  });

  const ctx = generationContext(enrichedProj);
  const parsed = requestSchema.safeParse({
    ...ctx,
    operation: "enrichment",
    requestId: "req-enrich-test-123456",
    selection: "Sample compact digest",
    sources: [],
    verifiedLinks: [],
    researchSummary: "",
    briefContractSummary: "",
    declaredCompetitorDomains: [],
    priorSections: [],
  });
  assert.equal(parsed.success, true, parsed.success ? "" : JSON.stringify(parsed.error.issues));
});

test("Conclusion budget lock, paragraph-length H3 unwrapper, orphan CTA removal, and two-lane Bedrock diagnostics", () => {
  // 1. allocateRoleWeightedSectionBudgets locks closing section to 160w & empty subHeadings
  const sections = Array.from({ length: 5 }, (_, idx) =>
    makeSection({
      id: `s-${idx + 1}`,
      orderIndex: idx,
      h2Text: idx === 4 ? "Next Steps for Scaling Your CTR Optimization" : `Body Section ${idx + 1}`,
      subHeadings: [{ id: `sub-${idx}`, h3Text: "Subtopic", bodyMarkdown: "", keyPoints: [] }],
    }),
  );
  const weighted = allocateRoleWeightedSectionBudgets(sections, 2500);
  assert.equal(weighted[4]!.targetWordCount, 160);
  assert.deepEqual(weighted[4]!.subHeadings, []);
  assert.ok(weighted[1]!.targetWordCount >= 350);

  // 2. lintSectionMarkdown unwraps paragraph-length H3 headings and drops orphan unlinked CTA lines
  const buggyClosing = [
    "### When a page’s CTR stalls despite solid content, the bottleneck is often structural—how the page interacts with SERP dynamics and AI-generated elements. Scaling CTR optimization isn’t about incremental tweaks anymore.",
    "",
    "Build a consistent workflow and review progress every 28 days.",
    "",
    "Download & Embed 90+ Tools (.ZIP)",
  ].join("\n");
  const cleanedClosing = lintSectionMarkdown(buggyClosing, { isLastSection: true });
  assert.equal(cleanedClosing.markdown.includes("### "), false);
  assert.ok(cleanedClosing.markdown.includes("When a page’s CTR stalls despite solid content"));
  assert.equal(cleanedClosing.markdown.includes("Download & Embed 90+ Tools (.ZIP)"), false);

  // Even inside a body section, a >110-char multi-sentence H3 paragraph is unwrapped to prose
  const buggyBody =
    "### Real Heading\n\n### This is a full multi-sentence paragraph that accidentally got prefixed with three hashes. It must be unwrapped into normal prose automatically.";
  const cleanedBody = lintSectionMarkdown(buggyBody, { isLastSection: false });
  assert.ok(cleanedBody.markdown.includes("### Real Heading"));
  assert.equal(cleanedBody.markdown.includes("### This is a full multi-sentence"), false);
  assert.ok(cleanedBody.markdown.includes("This is a full multi-sentence paragraph"));

  // 3. SiteEditorialDna prefers primary SaaS /studio CTA over secondary .ZIP download links
  const saasDna = extractSiteEditorialDnaFromPages({
    sourceDomain: "doitwithai.tools",
    pages: [
      {
        url: "https://doitwithai.tools/",
        pageRole: "homepage",
        title: "Do It With AI Tools — SaaS SEO & Content Studio",
        headings: ["AI SEO & Content Workspace", "Start Free Trial in Studio"],
        paragraphs: ["All-in-one SaaS platform for SEO workflows, brand voice, and automated publishing."],
        links: [
          { text: "Download & Embed 90+ Tools (.ZIP)", href: "https://doitwithai.tools/tools/downloadable-ai-tools" },
          { text: "Start Free in Studio", href: "https://doitwithai.tools/studio" },
        ],
      },
    ],
  });
  assert.equal(saasDna.primaryCtaUrl, "https://doitwithai.tools/studio");

  // 4. Two-lane Bedrock runtime diagnostics & pricing accuracy (Claude Sonnet 4.6 + Amazon Ergo 1.0 + Claude Haiku)
  const diag = getStudioRuntimeDiagnostics();
  assert.equal(diag.bedrockEditorialCascade[0], "us.anthropic.claude-sonnet-4-6");
  assert.equal(diag.bedrockFastCascade[0], "us.amazon.ergo-1.0");
  assert.equal(estimateLlmUsdMicros("bedrock", "us.anthropic.claude-haiku-4-5-20251001-v1:0", 1_000_000, 1_000_000), 6_000_000);
});
