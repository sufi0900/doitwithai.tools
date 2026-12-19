import assert from "node:assert/strict";
import test from "node:test";
import { blankProject, workspace } from "./model";
import type { Project } from "./types";

function makeTestProject(): Project {
  const proj = blankProject();
  proj.brandSiteUrl = "https://doitwithai.tools";
  proj.sections = [
    {
      ...proj.sections[0]!,
      id: "sec-1",
      orderIndex: 0,
      h2Text: "Section 1",
      anchorId: "section-1",
      targetWordCount: 300,
      actualWordCount: 0,
      searchIntentRole: "definition-aeo",
      bodyMarkdown: "",
      subHeadings: [],
    },
  ];
  return proj;
}
import {
  sanitizeProjectInternalLinks,
  stripUnverifiedLinksFromSection,
} from "./internal-link-rules";
import {
  lintSectionMarkdown,
  sanitizeInlineLinkFormatting,
} from "./markdown-linter";
import { rankUniversalSectionLinks } from "./internal-linking-engine";
import { runStudioBedrockJsonCascade } from "@/lib/studio/aws-bedrock.server";
import {
  isOffTopicMetaDriftKeyword,
  isSiteInTechOrSeoDomain,
} from "@/lib/studio/site-snapshot.server";
import { synthesizeStandaloneTitleAndDetail } from "@/lib/blog-infographic-studio/skills/standalone-copywriter";
import { condenseCompletePhrase } from "@/lib/blog-infographic-studio/standalone-copy";
import { buildSectionInternalLinkHint } from "./generation.server";
import { isSectionWritten } from "./jobs";
import { applyProofreaderPatchesSafely } from "./final-proofreader.server";

test("Phase 1: workspace(p) preserves server-stamped planTier across Pro/Agency/Starter/Free", () => {
  const base = makeTestProject();
  for (const tier of ["free", "starter", "pro", "agency", "unlimited"] as const) {
    const stamped = {
      ...base,
      writerWorkspace: {
        ...workspace(base),
        planTier: tier,
      },
    };
    assert.equal(workspace(stamped).planTier, tier);
  }
});

test("Phase 1: AWS Bedrock omits temperature and floors maxTokens >= 8192 for us.amazon.ergo-1.0", async () => {
  const prevToken = process.env.AWS_BEARER_TOKEN_BEDROCK;
  const prevFetch = globalThis.fetch;
  const capturedBodies: Array<{ url: string; body: any }> = [];

  try {
    process.env.AWS_BEARER_TOKEN_BEDROCK = "test-bedrock-bearer-token-1234567890";
    globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
      capturedBodies.push({
        url: String(url),
        body: JSON.parse(String(init?.body || "{}")),
      });
      return new Response(
        JSON.stringify({
          output: { message: { content: [{ text: JSON.stringify({ ok: true }) }] } },
          usage: { inputTokens: 100, outputTokens: 20 },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    const res = await runStudioBedrockJsonCascade({
      systemText: "Return JSON",
      userText: "Hello",
      isEditorial: false,
      maxTokens: 2600,
      temperature: 0.55,
      parseOutput: (parsed) => parsed as { ok: boolean },
    });

    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.model, "us.amazon.ergo-1.0");
    }
    assert.equal(capturedBodies.length, 1);
    assert.match(capturedBodies[0]!.url, /us\.amazon\.ergo-1\.0\/converse$/);
    assert.equal("temperature" in capturedBodies[0]!.body.inferenceConfig, false);
    assert.ok(capturedBodies[0]!.body.inferenceConfig.maxTokens >= 8192);
  } finally {
    if (prevToken === undefined) delete process.env.AWS_BEARER_TOKEN_BEDROCK;
    else process.env.AWS_BEARER_TOKEN_BEDROCK = prevToken;
    globalThis.fetch = prevFetch;
  }
});

test("Phase 2: stripUnverifiedLinksFromSection and sanitizeProjectInternalLinks unwrap hallucinated 404 URLs", () => {
  const md = [
    "Explore [content writing](https://doitwithai.tools/tools/categories/content-writing) and ",
    "an [AI keyword research tool](https://doitwithai.tools/tools/keyword-research-tool) plus ",
    "[official Google guidance](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) ",
    "and [fake study](https://invented-fake-domain.example/study-2026).",
  ].join("");

  const secRes = stripUnverifiedLinksFromSection(md, {
    siteOrigin: "https://doitwithai.tools",
    allowedInternalUrls: [
      "https://doitwithai.tools/tools/categories/content-writing",
    ],
    allowedExternalUrls: [
      "https://developers.google.com/search/docs/fundamentals/creating-helpful-content",
    ],
  });

  assert.equal(secRes.strippedCount, 2);
  assert.ok(secRes.markdown.includes("[content writing](https://doitwithai.tools/tools/categories/content-writing)"));
  assert.ok(!secRes.markdown.includes("/tools/keyword-research-tool"));
  assert.ok(secRes.markdown.includes("AI keyword research tool"));
  assert.ok(secRes.markdown.includes("developers.google.com/search/docs/fundamentals/creating-helpful-content"));
  assert.ok(!secRes.markdown.includes("invented-fake-domain.example"));

  const project = makeTestProject();
  project.brandSiteUrl = "https://doitwithai.tools";
  project.internalLinks = [
    {
      id: "l1",
      anchorText: "content writing",
      targetTitle: "Content Writing",
      targetUrl: "https://doitwithai.tools/tools/categories/content-writing",
      category: "pillar-guide",
    },
  ];
  project.sections = [
    {
      ...project.sections[0]!,
      bodyMarkdown:
        "Use [content writing](https://doitwithai.tools/tools/categories/content-writing) and [fake ab tool](https://doitwithai.tools/tools/ab-testing).",
      subHeadings: [],
    },
  ];

  const projSan = sanitizeProjectInternalLinks(project);
  assert.equal(projSan.strippedCount, 1);
  assert.ok(!projSan.sections[0]!.bodyMarkdown.includes("/tools/ab-testing"));
  assert.ok(projSan.sections[0]!.bodyMarkdown.includes("fake ab tool"));
  assert.ok(projSan.sections[0]!.bodyMarkdown.includes("/tools/categories/content-writing"));
});

test("Phase 3: conceptual comparison sections surface relevant site guides instead of starving to empty", () => {
  const candidates = [
    {
      url: "https://doitwithai.tools/ai-seo/what-is-ai-seo",
      title: "What Is AI SEO",
      kind: "internal" as const,
      snippet: "Complete guide to AI SEO workflows and content quality.",
    },
    {
      url: "https://doitwithai.tools/prompts/on-page-seo-content-writing-prompts",
      title: "On Page SEO Content Writing Prompts",
      kind: "internal" as const,
      snippet: "Editorial prompts for human-reviewed SEO writing.",
    },
    {
      url: "https://doitwithai.tools/tools/content-evidence-review",
      title: "Content Evidence Review",
      kind: "internal" as const,
      snippet: "Audit E-E-A-T and factual evidence across SEO drafts.",
    },
    {
      url: "https://doitwithai.tools/tools/seo-content-brief-generator",
      title: "SEO Content Brief Generator",
      kind: "internal" as const,
      snippet: "Build structured SEO content briefs.",
    },
    {
      url: "https://doitwithai.tools/tools/seo-pricing-calculator",
      title: "SEO Pricing Calculator",
      kind: "internal" as const,
      snippet: "Estimate pricing.",
    },
  ];

  const ranked = rankUniversalSectionLinks({
    sectionHeading: "AI-Generated Content for SEO",
    subheadings: ["Speed and Scalability", "Cost-Effectiveness", "Limitations and Challenges"],
    topic: "ai vs human content creation for seo",
    sectionIndex: 1,
    totalSections: 6,
    candidates,
    maxInternal: 5,
  });

  assert.ok(ranked.length >= 2, `Expected >= 2 topical internal links, got ${ranked.length}`);
  assert.ok(ranked.some((r) => r.url.includes("/ai-seo/what-is-ai-seo")));
  // Sibling pricing conflict still blocked
  assert.ok(!ranked.some((r) => r.url.includes("pricing-calculator")));
});

test("Phase 4: stray extra ')' after Markdown links is repaired while valid parenthetical links stay intact", () => {
  const broken =
    "Some popular options include [content writing](https://doitwithai.tools/tools/categories/content-writing)), [content conversion](https://doitwithai.tools/tools/categories/content-conversion), and (see [evidence review](https://doitwithai.tools/tools/content-evidence-review)).";
  const fixed = sanitizeInlineLinkFormatting(broken);
  assert.ok(fixed.includes("[content writing](https://doitwithai.tools/tools/categories/content-writing),"));
  assert.ok(!fixed.includes("content-writing))"));
  assert.ok(fixed.includes("(see [evidence review](https://doitwithai.tools/tools/content-evidence-review))."));
});

test("Phase 4: generic 'Get started today' CTA, detached standalone link line, and AI cliché openers are cleaned", () => {
  const closingMd = [
    "However, it's important to note that combining human editorial judgment with structured workflows produces durable rankings.",
    "",
    "[Get started today](https://doitwithai.tools/ai-content-writer)",
    "",
    "Build your repeatable editorial process this week.",
  ].join("\n");

  const linted = lintSectionMarkdown(closingMd, { isLastSection: true }).markdown;
  assert.ok(!/it's important to note/i.test(linted));
  assert.ok(!/\[Get started today\]/i.test(linted));
  assert.ok(linted.includes("[AI content writer](https://doitwithai.tools/ai-content-writer)"));
  // No detached standalone link-only paragraph
  const blocks = linted.split(/\n{2,}/);
  assert.ok(!blocks.some((b) => /^\[[^\]]+\]\(https?:\/\/[^)]+\)[.!?]?$/.test(b.trim())));
});

test("Phase 5 & 6: link hint removes multi-link-in-one-sentence nudge and infographic titles keep complete H3s", () => {
  const hint = buildSectionInternalLinkHint({
    internalCandidates: [
      { url: "https://doitwithai.tools/ai-seo/what-is-ai-seo", title: "What Is AI SEO" },
    ],
  });
  assert.ok(!hint.includes("2 complementary links in one sentence"));
  assert.ok(hint.includes("ONLY link exact URLs listed below"));

  const t1 = synthesizeStandaloneTitleAndDetail(
    "AI plays a major role in modern content creation by automating repetitive tasks.",
    "AI plays a major role in modern content creation.",
    "The Role of AI in Modern Content Creation",
  );
  assert.equal(t1.title, "The Role of AI in Modern Content Creation");

  const t2 = synthesizeStandaloneTitleAndDetail(
    "Incorporating AI into your content strategy helps identify gaps and speed up workflows.",
    "Incorporating AI into your content strategy helps identify gaps.",
    "Benefits of Using AI for Content Strategy",
  );
  assert.equal(t2.title, "Benefits of Using AI for Content Strategy");
});

test("Wave D.1: isSectionWritten ignores planned H3 heading titles when prose is empty (prevents skipped sections)", () => {
  const proj = makeTestProject();
  const emptyLongH3Section = {
    ...proj.sections[0]!,
    bodyMarkdown: "",
    subHeadings: [
      {
        id: "sub-1",
        h3Text: "Where AI assistance adds genuine leverage: research synthesis, outline scaffolding, and semantic gap detection",
        bodyMarkdown: "",
        keyPoints: [],
      },
      {
        id: "sub-2",
        h3Text: "Where human editorial judgment is non-negotiable: original insight, first-hand perspective, and factual verification",
        bodyMarkdown: "",
        keyPoints: [],
      },
      {
        id: "sub-3",
        h3Text: "Structuring a Brand DNA brief so AI output reflects your ICP and topical positioning",
        bodyMarkdown: "",
        keyPoints: [],
      },
    ],
  };
  assert.equal(isSectionWritten(emptyLongH3Section), false);

  const writtenSection = {
    ...emptyLongH3Section,
    bodyMarkdown:
      "AI assistance adds real leverage during brief synthesis and structural gap analysis, while named human editors remain responsible for firsthand experience, source verification, and final publication approval across every page in the cluster so readers get grounded, accurate guidance they can trust.",
  };
  assert.equal(isSectionWritten(writtenSection), true);
});

test("Wave D.1: lintSectionMarkdown drops phantom trailing blank table columns instead of inventing 'Item' column", () => {
  const tableMd = [
    "| Dimension | What it looks like | Common gap | |",
    "| --- | --- | --- | --- |",
    "| Experience | First-hand perspective | Generic prose | |",
    "| Expertise | Accurate depth | Surface summaries | |",
  ].join("\n");
  const out = lintSectionMarkdown(tableMd).markdown;
  assert.ok(!out.includes("| Item |"));
  assert.ok(out.includes("| Dimension | What it looks like | Common gap |"));
  assert.ok(out.includes("| Experience | First-hand perspective | Generic prose |"));
});

test("Wave D.1: Final Proofreader rejects mid-word splice patches (prevents 'deployment.ta validation tool')", () => {
  const secBody =
    "A practical starting point is generating valid JSON-LD using a schema generator, then validating the output before deployment with a structured data validation tool to catch syntax errors.";
  const report = applyProofreaderPatchesSafely({
    sections: [{ heading: "Schema markup", bodyMarkdown: secBody }],
    response: {
      status: "patched",
      edits: [
        {
          sectionIndex: 0,
          find: " with a structured da",
          replace: ".",
          reason: "broken partial splice",
        },
      ],
    },
  });
  assert.equal(report.appliedEdits.length, 0);
  assert.equal(report.rejectedEdits[0]?.rejectionReason, "mid_word_splice");
  assert.equal(report.sections[0]!.bodyMarkdown, secBody);
});

test("Wave D.1: link lead-in anti-repetition hint & infographic detail never ends with dangling 'if.'", () => {
  const hint = buildSectionInternalLinkHint({
    internalCandidates: [
      { url: "https://doitwithai.tools/ai-seo", title: "AI SEO Hub" },
    ],
    priorLinkLeadIns: ["For teams scaling an", "For teams building out"],
  });
  assert.ok(hint.includes("For teams scaling an..."));
  assert.ok(hint.includes("NEVER repeat identical sentence openers"));

  const condensed = condenseCompletePhrase(
    "Information gain is a practitioner heuristic, not a documented Google ranking factor — but it reflects a real editorial standard: if your content says nothing new.",
    135,
    true,
  );
  assert.ok(!/\bif\.$/i.test(condensed), `Should not end with dangling 'if.': ${condensed}`);
});

test("Bedrock low-latency guard: short non-editorial timeout prefers nova-2-lite ahead of ergo-1.0", async () => {
  const prevToken = process.env.AWS_BEARER_TOKEN_BEDROCK;
  const prevFetch = globalThis.fetch;
  const calledModels: string[] = [];

  try {
    process.env.AWS_BEARER_TOKEN_BEDROCK = "test-bedrock-bearer-token-1234567890";
    globalThis.fetch = (async (url: string | URL | Request) => {
      calledModels.push(String(url));
      return new Response(
        JSON.stringify({
          output: { message: { content: [{ text: JSON.stringify({ ok: true }) }] } },
          usage: { inputTokens: 80, outputTokens: 16 },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    const fastRes = await runStudioBedrockJsonCascade({
      systemText: "Return JSON",
      userText: "Discover keywords",
      isEditorial: false,
      timeoutMs: 16_000,
      parseOutput: (parsed) => parsed as { ok: boolean },
    });
    assert.equal(fastRes.ok, true);
    if (fastRes.ok) {
      assert.equal(fastRes.model, "us.amazon.nova-2-lite-v1:0");
    }

    const longRes = await runStudioBedrockJsonCascade({
      systemText: "Return JSON",
      userText: "Deep Writer pass",
      isEditorial: false,
      timeoutMs: 38_000,
      parseOutput: (parsed) => parsed as { ok: boolean },
    });
    assert.equal(longRes.ok, true);
    if (longRes.ok) {
      assert.equal(longRes.model, "us.amazon.ergo-1.0");
    }

    assert.equal(calledModels.length, 2);
    assert.match(calledModels[0]!, /us\.amazon\.nova-2-lite-v1%3A0|us\.amazon\.nova-2-lite-v1:0/);
    assert.match(calledModels[1]!, /us\.amazon\.ergo-1\.0/);
  } finally {
    if (prevToken === undefined) delete process.env.AWS_BEARER_TOKEN_BEDROCK;
    else process.env.AWS_BEARER_TOKEN_BEDROCK = prevToken;
    globalThis.fetch = prevFetch;
  }
});

test("Domain-fit guard: blocks AI/SEO/citation-readiness drift on non-tech sites while allowing them on AI/SEO sites", () => {
  const rugSiteIsTech = isSiteInTechOrSeoDomain({
    siteUrl: "https://www.brooklynarearugcleaning.com",
    siteName: "Brooklyn Area Rug Cleaning",
    niche: "rug, carpet and upholstery cleaning",
    coreOfferSummary:
      "Brooklyn Area Rug Cleaning offers rug, carpet and upholstery cleaning with steam, dry, deep, and shampoo cleaning in Brooklyn.",
    sitemapUrls: [
      { url: "https://www.brooklynarearugcleaning.com/pet-stain-removal", title: "Pet Stain Removal" },
      { url: "https://www.brooklynarearugcleaning.com/oriental-rug-cleaning", title: "Oriental Rug Cleaning" },
    ],
  });
  assert.equal(rugSiteIsTech, false);
  assert.equal(
    isOffTopicMetaDriftKeyword(
      "ai-powered citation readiness for local service blogs",
      "local service care",
      rugSiteIsTech,
    ),
    true,
  );
  assert.equal(
    isOffTopicMetaDriftKeyword(
      "ai workflow for stain removal ticket routing",
      "SEO and AI integration",
      rugSiteIsTech,
    ),
    true,
  );
  assert.equal(
    isOffTopicMetaDriftKeyword(
      "steam cleaning vs shampoo for antique rugs",
      "area rug cleaning techniques",
      rugSiteIsTech,
    ),
    false,
  );

  const aiSiteIsTech = isSiteInTechOrSeoDomain({
    siteUrl: "https://doitwithai.tools",
    siteName: "Do It With AI Tools",
    niche: "AI SEO tools and content workflows",
    sitemapUrls: [{ url: "https://doitwithai.tools/ai-seo", title: "AI SEO Hub" }],
  });
  assert.equal(aiSiteIsTech, true);
  assert.equal(
    isOffTopicMetaDriftKeyword(
      "ai-powered citation readiness for local service blogs",
      "AI Search & GEO",
      aiSiteIsTech,
    ),
    false,
  );
});
