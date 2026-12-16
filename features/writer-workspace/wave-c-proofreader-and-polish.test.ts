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
import { getStudioBedrockModels } from "@/lib/studio/aws-bedrock.server";
import { newsletter, socialDrafts } from "./assets";
import {
  extractSiteEditorialDnaFromPages,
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
  lintSectionMarkdown,
  repairGenericAnchorsAndEnumLeaks,
} from "./markdown-linter";
import { blankProject, patchWorkspace } from "./model";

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

test("Closing section visual suppression works structurally by index and demotes decorative blockquotes while keeping Editorial Note", () => {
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

  // Decorative Key Takeaway blockquote in closing section is demoted, Editorial Note is preserved
  const closingMd = [
    "Review your checklist carefully before lodging.",
    "",
    "> **Key Takeaway:** Double-check salary alignment before filing.",
    "",
    "> **Editorial Note (2026):** Eligibility criteria can change without notice.",
  ].join("\n");
  const linted = lintSectionMarkdown(closingMd, { isLastSection: true });
  const quoteLines = linted.markdown.split("\n").filter((l) => l.trim().startsWith(">"));
  assert.equal(quoteLines.length, 1);
  assert.ok(quoteLines[0]!.includes("Editorial Note (2026)"));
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

test("Wave C.1: article callout cap limits pull-quotes to max 2, skips conclusion, and Editorial Note is italic (not blockquote)", () => {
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
  const note = buildYmylQualifierNote(ledger);
  assert.equal(note.startsWith(">"), false);
  assert.ok(note.startsWith("*Editorial Note ("));
  assert.ok(note.endsWith("*"));
});

test("Wave C.1: Featured Banner defaults to centered brand gradient hero, wraps subtitles cleanly, and Bedrock cascade supports nova-2-lite", () => {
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

  const editorialModels = getStudioBedrockModels(true);
  assert.ok(editorialModels.includes("us.amazon.nova-2-lite-v1:0"));
});
