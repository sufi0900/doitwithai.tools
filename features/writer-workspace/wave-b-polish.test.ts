import assert from "node:assert/strict";
import test from "node:test";
import { resolveCanonicalAndSlug } from "@/lib/blog-writer/technical-seo-compiler";
import {
  isConclusionSectionHeading,
  stripVisualNoiseFromMarkdown,
  visualFromWriterSection,
} from "@/lib/blog-infographic-studio/visual-brief";
import { extractInfographicNodesFromProject } from "@/lib/studio/social-infographic-bridge";
import { newsletter, socialDrafts } from "./assets";
import {
  detectTruncatedEnding,
  lintSectionMarkdown,
  normalizeClosingHeading,
} from "./markdown-linter";
import { blankProject, patchWorkspace } from "./model";
import type { BlogSectionNode } from "@/lib/blog-writer/canonical-state";

function makeTestSection(overrides: Partial<BlogSectionNode> = {}): BlogSectionNode {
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

test("Markdown linter strips consecutive blockquotes, raw HR, emojis, checkboxes, leaked prompt tokens, and normalizes inline Step runs", () => {
  const dirty = [
    "- [ ] Bold lead-ins: Gather employment reference letters ✅",
    "- [x] Verify signatory details ❌ (link to internal resource)",
    "",
    "---",
    "",
    "Step 1: Collect official letterhead. Step 2: Confirm weekly hours and salary. Step 3: Sign and date the letter.",
    "",
    "> **Key Takeaway:** Always verify dates before submitting.",
    "",
    "> **Pro Tip:** Keep payslips aligned with the letter.",
    "",
    "| Document | Required | Status |",
    "| --- | --- | --- |",
    "| Payslips | [x] | |",
    "| | | |",
    "",
    "```csv",
    "Field,Requirement",
    "Letterhead,Official company logo",
    "Hours,At least 20 per week",
    "```",
  ].join("\n");

  const { markdown, fixesApplied } = lintSectionMarkdown(dirty, {
    niche: "legal-compliance",
    topic: "VETASSESS employment reference letters",
    siteHasDownloadables: false,
  });

  assert.ok(fixesApplied.length >= 4);
  assert.equal(/Bold lead-ins:/i.test(markdown), false);
  assert.equal(markdown.includes("(link to internal resource)"), false);
  assert.equal(/[✅❌]/.test(markdown), false);
  assert.equal(/^\s*---\s*$/m.test(markdown), false);
  assert.equal(/\[\s\]|\[x\]/i.test(markdown), false);
  assert.ok(markdown.includes("1. Collect official letterhead."));
  assert.ok(markdown.includes("2. Confirm weekly hours and salary."));
  assert.ok(markdown.includes("3. Sign and date the letter."));
  // Only 1 blockquote allowed per H2 section
  const quoteLines = markdown.split("\n").filter((l) => l.trim().startsWith(">"));
  assert.equal(quoteLines.length, 1);
  // Empty table row dropped and empty cell filled with em-dash; CSV converted to table
  assert.ok(markdown.includes("| Payslips | Yes | — |"));
  assert.ok(markdown.includes("| Field | Requirement |"));
  assert.equal(markdown.includes("```csv"), false);

  assert.equal(
    normalizeClosingHeading("Conclusion & Key Takeaways", "VETASSESS reference letters"),
    "Next Steps for VETASSESS Reference Letters",
  );
  assert.equal(detectTruncatedEnding("This sentence was cut off mid").truncated, true);
  assert.equal(
    detectTruncatedEnding(
      "Review all supporting payslips and tax documents carefully before lodging your application. Verify each date against your employment contract so there are no unexplained gaps. Once every record matches your reference letter, submit your complete dossier through the official portal.",
    ).truncated,
    false,
  );
});

test("resolveCanonicalAndSlug enforces single source of truth so slug and canonical URL always match 100%", () => {
  const project = blankProject();
  project.brandSiteUrl = "https://thinkhigher.com.au";
  project.metaPack.urlSlug = "vetassess-employment-reference-letters-2026";
  project.metaPack.canonicalUrl = "https://thinkhigher.com.au/guides/old-outdated-slug";

  const { slug, canonicalUrl } = resolveCanonicalAndSlug(project);
  assert.equal(slug, "vetassess-employment-reference-letters-2026");
  assert.equal(
    canonicalUrl,
    "https://thinkhigher.com.au/guides/vetassess-employment-reference-letters-2026",
  );
  assert.ok(canonicalUrl.endsWith(`/${slug}`));
});

test("Infographic extractor strips Markdown pipe tables and skips conclusion sections", () => {
  assert.equal(isConclusionSectionHeading("Conclusion & Key Takeaways", 4, 5), true);
  assert.equal(isConclusionSectionHeading("Next Steps for Subclass 186", 4, 5), true);
  assert.equal(isConclusionSectionHeading("Eligibility Criteria for Subclass 186", 1, 5), false);

  const bodySection = makeTestSection({
    id: "sec-1",
    h2Text: "How to Audit Your Employment Evidence",
    bodyMarkdown: [
      "Audit every employment document before filing your assessment.",
      "",
      "| Academic Fit | No alignment with prior degree |",
      "| --- | --- |",
      "| Work History | Must show 20 hours per week |",
      "",
      "- Match job titles to official ANZSCO duties.",
      "- Include gross salary and payment frequency on official letterhead.",
      "- Attach matching payslips and tax summaries for every year claimed.",
    ].join("\n"),
    subHeadings: [],
  });

  const stripped = stripVisualNoiseFromMarkdown(bodySection.bodyMarkdown);
  assert.equal(stripped.includes("| Academic Fit |"), false);

  const visual = visualFromWriterSection(bodySection, { sectionIndex: 1, totalSections: 4 });
  for (const node of visual.nodes) {
    assert.equal(node.title.includes("|"), false);
    assert.equal(node.detail.includes("|"), false);
    assert.equal(/\.\.\.$|&$/.test(node.title), false);
  }
  assert.equal(/Executive KPI bento|Editorial atlas/i.test(visual.altText || ""), false);

  const conclusionSection = {
    ...bodySection,
    h2Text: "Next Steps for Your Application",
  };
  const conclusionVisual = visualFromWriterSection(conclusionSection, {
    sectionIndex: 3,
    totalSections: 4,
  });
  assert.equal(conclusionVisual.nodes.length, 0);
});

test("Social pack produces distinct Markdown-free captions per platform, clean graphics nodes, and non-truncated newsletters with real SiteEditorialDna CTA", () => {
  let project = blankProject();
  project.brandSiteUrl = "https://thinkhigher.com.au";
  project.metaPack.h1Title = "How to Prepare **VETASSESS** Employment Reference Letters";
  project.metaPack.urlSlug = "vetassess-employment-reference-letters";
  project.metaPack.aeoDirectAnswer50Words =
    "A valid **VETASSESS** employment reference letter must appear on official company letterhead, state exact start and end dates, and list *five* core duties aligned to your nominated occupation.";
  project.sections = [
    makeTestSection({
      id: "sec-1",
      orderIndex: 0,
      h2Text: "Mandatory Letterhead and Signatory Rules",
      bodyMarkdown:
        "Every reference letter must include the company ABN, physical address, and direct supervisor contact details. Avoid generic HR templates that omit day-to-day responsibilities.",
      subHeadings: [],
    }),
    makeTestSection({
      id: "sec-2",
      orderIndex: 1,
      h2Text: "Matching Duties to Official Occupation Criteria",
      bodyMarkdown:
        "Align at least five specific duties directly with the official occupation description. Use concrete action verbs rather than copying generic job ads.",
      subHeadings: [],
    }),
    makeTestSection({
      id: "sec-3",
      orderIndex: 2,
      h2Text: "Supporting Financial Evidence Checklist",
      bodyMarkdown:
        "Pair every employment letter with matching payslips, bank statements, or annual tax summaries to prove paid skilled employment.",
      subHeadings: [],
    }),
  ];
  project = patchWorkspace(project, {
    research: {
      analyzedIntent: "Guide",
      searchIntent: "informational",
      primaryTopic: "VETASSESS letters",
      primaryKeyword: "vetassess employment reference letter",
      secondaryKeywords: [],
      lsiEntities: [],
      questionsToAnswer: [],
      competitorAngles: [],
      eeatSignals: [],
      internalLinks: [],
      externalLinks: [],
      siteEditorialDna: {
        sourceDomain: "thinkhigher.com.au",
        businessArchetype: "consultancy-service",
        primaryConversionGoal: "Book a consultation with our registered migration agents",
        observedCtaPatterns: [
          {
            label: "Book a Free Consultation",
            targetUrl: "https://thinkhigher.com.au/book-consultation/",
            intent: "consultation",
          },
        ],
        editorialStyleReference: {
          tone: "Clear & Balanced",
          pointOfView: "Second-person (you/your)",
          headingCadence: "Clear topic-descriptive headings",
          introHabit: "Direct answer lead",
          closingHabit: "Consultation invitation",
          avgWordsPerSentence: 16,
        },
        hasDownloadableAssets: false,
        sampledPages: ["https://thinkhigher.com.au/"],
        sampledBlogCount: 3,
        extractedAt: new Date().toISOString(),
      },
    },
  });

  const drafts = socialDrafts(project);
  const byChannel = new Map(drafts.map((d) => [d.channel, d.caption]));

  // All captions stripped of raw Markdown
  for (const d of drafts) {
    assert.equal(/\*\*|\*[^*\n]+\*/.test(d.caption), false, `${d.channel} must not contain raw Markdown`);
  }

  // Distinct platform-native captions (zero identical clones across LinkedIn, Pinterest, Reddit, Quora, X, TikTok, YouTube)
  const uniqueCaptions = new Set([
    byChannel.get("X"),
    byChannel.get("LinkedIn"),
    byChannel.get("Pinterest"),
    byChannel.get("Reddit"),
    byChannel.get("Quora"),
    byChannel.get("TikTok"),
    byChannel.get("YouTube"),
  ]);
  assert.equal(uniqueCaptions.size, 7);

  // X single post stays within 280 chars
  const xCaption = byChannel.get("X") || "";
  assert.ok(xCaption.length <= 280, `X caption length ${xCaption.length} exceeded 280 chars`);

  // Social infographic nodes have zero bare index metricValue ("1".."5") and no ellipsis cuts
  const nodes = extractInfographicNodesFromProject(project);
  assert.ok(nodes.length >= 3);
  for (const n of nodes) {
    assert.equal(n.metricValue, undefined);
    assert.equal(n.title.endsWith("…"), false);
    assert.equal(n.detail.endsWith("…"), false);
  }

  // Newsletter uses Subject, Preview, 3 takeaways, and real SiteEditorialDna CTA
  const email = newsletter(project);
  assert.ok(email.text.includes("Subject:"));
  assert.ok(email.text.includes("Preview:"));
  assert.ok(email.text.includes("3 Key Takeaways:"));
  assert.ok(email.text.includes("Book a Free Consultation: https://thinkhigher.com.au/book-consultation/"));
  assert.equal(/\*\*/.test(email.text), false);
});
