import test from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { parseHTML } from "linkedom";
import { readFileSync } from "node:fs";
import JSZip from "jszip";
import {
  applyPlan,
  articleMarkdown,
  auditBurstinessRhythm,
  auditClaimVerification,
  applyContentRefreshUpgrade,
  auditContentFreshnessAndDecay,
  auditContextualLinkOpportunities,
  auditEntitySalienceAndQuestions,
  convertStatementHeadingsToQuestions,
  auditFaqPaaReadiness,
  auditSubtopicCoverageGaps,
  injectUncoveredQuestionsIntoFaqs,
  normalizeFaqPaaLengths,
  auditSectionSnippetReadiness,
  autoWeaveContextualInternalLinks,
  articleModel,
  articleRevision,
  blankProject,
  bodyOf,
  buildArticleSchemaJsonLd,
  computeContentScorecard,
  defaultFeaturedBanner,
  evaluateAltText,
  inputRevision,
  makeSection,
  markdownNodes,
  nodeMarkdown,
  parseBrief,
  parseBriefDirectives,
  patchWorkspace,
  projectDocument,
  readiness,
  refreshVisual,
  setSectionBody,
  stripAiClichesAndPolishRhythm,
  syncDocument,
  wordCount,
  workspace,
} from "../../features/writer-workspace/model";
import { writerProgress, writerProjectTitle } from "../../features/writer-workspace/background-writer";
import {
  canApplyResponse,
  generationContext,
} from "../../features/writer-workspace/useGeneration";
import { createGenerationHandler, normalizeAndValidateSectionMarkdown } from "../../features/writer-workspace/generation.server";
import { createResearchHandler } from "../../features/writer-workspace/research.server";
import {
  allocateRoleWeightedSectionBudgets,
  auditAndRepairArticleFactualIntegrity,
  classifyBriefAndBuildContract,
  formatResearchAndVerificationLogMarkdown,
  matchSectionLinksByCapability,
} from "../../features/writer-workspace/niche-policies";
import {
  buildChannelCarouselSlides,
  getSocialChannelSpec,
} from "../../features/writer-workspace/adapters/socialVisualRegistry";
import {
  htmlArticle,
  newsletter,
  socialDrafts,
} from "../../features/writer-workspace/assets";
import { articlePdf } from "../../features/article-conversion/pdf";
import { articleDocx } from "../../features/article-conversion/docx";
import { articleToEpub } from "../../features/article-conversion/formats";
import { defaults } from "../../features/article-conversion/model";
import {
  importBlogProjectJsonFile,
  serializeBlogProjectToJson,
} from "../../lib/blog-writer/project-storage-db";
import { buildInfographicScene } from "../../lib/blog-infographic-studio/canvas-renderer";
const paragraphs = [
  "Clean the keyword list before choosing the next page. Remove terms that do not help the intended reader. Keep distinct questions together when they share the same search intent, then inspect existing pages before deciding that another article is needed. A useful map ties each topic to a page and a purpose.",
  "Choose a small group of related questions for each page. Compare what readers need to learn with what the page already explains. A practical example can make the difference between a vague instruction and a useful next step. Check the draft against the original brief and review its sources before publishing it.",
];
function draft() {
  let p = blankProject();
  p.metaPack.h1Title = "What to Do After Keyword Research";
  p.metaPack.metaTitle = "What to Do After Keyword Research: A Practical Guide";
  p.metaPack.metaDescription =
    "Turn your keyword list into a useful content plan. Clean, group and map related queries, then write the pages that help your readers most.";
  p.sections = paragraphs.map((text, i) =>
    setSectionBody(
      makeSection(
        {
          heading: i ? "Map topics to pages" : "Clean the keyword list",
          subheadings: [],
        },
        i,
      ),
      text,
    ),
  );
  return p;
}
const brief = {
  operation: "section",
  requestId: "test-request-123",
  brief: "Write a useful guide to keyword research.",
  section: { heading: "Map keywords to pages", subheadings: [] },
  outline: [],
};
const req = (data: unknown) =>
  new NextRequest("https://example.com/api/writer-workspace/generate", {
    method: "POST",
    body: JSON.stringify(data),
    headers: { "content-type": "application/json" },
  });
const allowed = async () => ({
  allowed: true,
  remaining: 99,
  retryAfterSeconds: 0,
  release: async () => {},
});
const provider = (data: unknown) => () => ({
  generate: async () => ({ output_parsed: data, provider: "gemini" }),
});
test("new projects have no seeded article, author identity, source claims or score", () => {
  const p = blankProject();
  assert.equal(p.authorName, "");
  assert.equal(p.brandSiteUrl, "");
  assert.equal(p.sections.length, 0);
  assert.equal(p.metaPack.h1Title, "");
  assert.equal(readiness(p).score, 0);
  assert.deepEqual(p.eeatCitations, []);
});
test("freeform intake preserves explicit H2/H3 outline and keyword without forcing a mode", () => {
  const b = parseBrief(
    "Topic: A balcony garden\nKeyword: balcony gardening\nH2: Choose the plants\nH3: Sun and shade\n## Plan the watering\n### Test the soil",
  );
  assert.equal(b.keyword, "balcony gardening");
  assert.equal(b.topic, "A balcony garden");
  assert.deepEqual(
    b.outline.map((x) => [x.heading, x.subheadings]),
    [
      ["Choose the plants", ["Sun and shade"]],
      ["Plan the watering", ["Test the soil"]],
    ],
  );
  assert.equal(
    parseBrief("I want to help beginners grow herbs.").outline.length,
    0,
  );
});
test("a supplied outline takes precedence over generated heading suggestions", () => {
  const p = applyPlan(
    blankProject(),
    {
      title: "Garden guide",
      metaTitle: "Garden Guide",
      metaDescription:
        "Learn how to plan a garden for a small balcony with useful steps.",
      slug: "garden-guide",
      introduction: "Start with the space you have.",
      titles: ["Garden Ideas", "Plan a Garden"],
      descriptions: [],
      sections: [{ heading: "Wrong outline", subheadings: [] }],
    },
    [{ heading: "My exact heading", subheadings: ["My exact subheading"] }],
  );
  assert.equal(p.sections[0].h2Text, "My exact heading");
  assert.equal(p.sections[0].subHeadings[0].h3Text, "My exact subheading");
  assert.equal(p.sections[0].bodyMarkdown, "");
  assert.equal(p.metaPack.metaTitle, "Garden Guide");
});
test("rich document round trip keeps emphasis, links, lists, tables, H3 and stable section ids", () => {
  let p = draft();
  p.sections[0] = setSectionBody(
    p.sections[0],
    paragraphs[0] +
      "\n\n### A useful example\n\nUse **natural language** with a [reference](https://example.com/source).\n\n- One page\n- Related questions\n\n| Page | Intent |\n| --- | --- |\n| Guide | Learn |",
  );
  const doc = projectDocument(p),
    firstId = p.sections[0].id;
  p = syncDocument(p, doc);
  const markdown = articleMarkdown(p);
  assert.match(markdown, /\*\*natural language\*\*/);
  assert.match(markdown, /\[reference\]\(https:\/\/example.com\/source\)/);
  assert.match(markdown, /- One page\n- Related questions/);
  assert.match(markdown, /\| Guide \| Learn \|/);
  assert.equal(p.sections[0].id, firstId);
  assert.equal(p.sections[0].subHeadings[0].h3Text, "A useful example");
  assert.ok(!markdown.includes("metaDescription"));
  assert.equal(
    articleModel(p).blocks.filter((x) => x.kind === "table").length,
    1,
  );
});
test("new manual headings gain stable ids and renamed H2 keeps its body", () => {
  let p = blankProject();
  const doc = {
    type: "doc",
    content: markdownNodes(
      "# My article\n\nIntroduction.\n\n## First topic\n\nKeep this explanation.",
    ),
  };
  p = syncDocument(p, doc);
  const sid = p.sections[0].id,
    next = structuredClone(projectDocument(p));
  next.content![2].content = [{ type: "text", text: "A renamed topic" }];
  p = syncDocument(p, next);
  assert.equal(p.sections[0].id, sid);
  assert.match(bodyOf(p.sections[0]), /Keep this explanation/);
});
test("late responses are rejected after edits, brief changes or project switches", () => {
  const p = draft(),
    r = articleRevision(p),
    h = inputRevision(p);
  assert.ok(canApplyResponse(p, p.projectId, h, r));
  assert.equal(
    canApplyResponse(
      { ...p, metaPack: { ...p.metaPack, metaTitle: "A changed title" } },
      p.projectId,
      h,
      r,
    ),
    false,
  );
  assert.equal(
    canApplyResponse(
      { ...p, rawUserBriefOrSourceText: "Another topic" },
      p.projectId,
      h,
      r,
    ),
    false,
  );
  assert.equal(
    canApplyResponse({ ...p, projectId: "another" }, p.projectId, h, r),
    false,
  );
});
test("infographics derive explanation bodies and export models include real image blocks", () => {
  let p = draft();
  p.sections = p.sections.map((s) => refreshVisual(s, p));
  const s = p.sections[0],
    scene = buildInfographicScene(s.infographicConfig);
  assert.ok(s.infographicConfig.nodes.length >= 2);
  assert.ok(s.infographicConfig.nodes.every((n) => n.detail.length > 15));
  assert.equal(scene.issues.length, 0, JSON.stringify(scene.issues));
  assert.ok(
    articleModel(p).blocks.some(
      (b) => b.kind === "image" && b.id === `visual-${s.id}`,
    ),
  );
  assert.match(htmlArticle(p), /<figure><img width=/);
});
test("safe HTML keeps formatting and separates metadata from article content", () => {
  const p = syncDocument(draft(), {
    type: "doc",
    content: markdownNodes(
      "# Article <unsafe>\n\nUse **careful** language and [bad](javascript:alert).\n\n## Notes\n\nA source is needed.",
    ),
  });
  p.metaPack.metaDescription = "Metadata only";
  const html = htmlArticle(p);
  assert.match(html, /<h1>Article &lt;unsafe&gt;<\/h1>/);
  assert.match(html, /<strong>careful<\/strong>/);
  assert.ok(!html.includes('href="javascript:'));
  const body = html.split("<body>")[1];
  assert.ok(!body.includes("Metadata only"));
});
test("social drafts and newsletter overrides follow article revisions and survive backup import", () => {
  let p = draft();
  const posts = socialDrafts(p);
  assert.equal(posts.length, 10);
  assert.ok(posts.some((post) => post.channel === "TikTok"));
  assert.ok(
    posts.some((x) => x.channel === "YouTube" && x.caption.length > 100),
  );
  p = patchWorkspace(p, {
    social: {
      Facebook: {
        caption: "My own caption",
        sourceRevision: articleRevision(p),
      },
    },
    email: {
      subject: "My subject",
      body: "My own email body.",
      sourceRevision: articleRevision(p),
    },
  });
  const imported = importBlogProjectJsonFile(serializeBlogProjectToJson(p));
  assert.equal(workspace(imported).social.Facebook.caption, "My own caption");
  assert.match(newsletter(imported).text, /My own email body/);
  p.metaPack.metaTitle = "An edited title";
  assert.equal(
    socialDrafts(p).find((x) => x.channel === "Facebook")!.stale,
    true,
  );
});
test("source text is bounded in the shared model context and never represented as verified citations", () => {
  const p = draft();
  p.writerWorkspace = {
    ...workspace(p),
    references: [
      {
        id: "ref",
        url: "https://example.com",
        title: "Example",
        text: "x".repeat(10000),
      },
    ],
  };
  assert.equal(generationContext(p).sources[0].text.length, 8000);
  assert.equal(p.eeatCitations.length, 0);
  assert.match(
    readiness(p).checks.find((c) => c.id === "sources")!.detail,
    /human verification/,
  );
});
test("missing providers return 503 with no demo project or success response", async () => {
  const response = await createGenerationHandler({ configured: () => false })(
    req(brief),
  );
  assert.equal(response.status, 503);
  const result = await response.json();
  assert.match(result.error, /not configured/);
  assert.equal(result.ok, undefined);
  assert.equal(result.project, undefined);
});
test("a provider failure refunds the failed step and returns a real error", async () => {
  let refunded = 0;
  const response = await createGenerationHandler({
    configured: () => true,
    limit: async () => ({
      ...(await allowed()),
      release: async () => {
        refunded++;
      },
    }),
    generate: () =>
      ({
        generate: async () => {
          throw new Error("upstream failed");
        },
      }) as any,
  })(req(brief));
  assert.equal(response.status, 503);
  assert.equal(refunded, 1);
  assert.match((await response.json()).error, /draft is unchanged/);
});
test("invalid or heading-only responses fail validation and missing H3 is not accepted", async () => {
  for (const output of [
    { bodyMarkdown: "Heading only" },
    { bodyMarkdown: paragraphs[0] },
  ]) {
    const response = await createGenerationHandler({
      configured: () => true,
      limit: allowed as any,
      generate: provider(output) as any,
    })(
      req({
        ...brief,
        section: { ...brief.section, subheadings: ["Required detail"] },
      }),
    );
    assert.ok([422, 503].includes(response.status));
    assert.equal((await response.json()).ok, undefined);
  }
});
test("a valid section responds with the original request id and review requirement", async () => {
  const response = await createGenerationHandler({
    configured: () => true,
    limit: allowed as any,
    generate: provider({ bodyMarkdown: paragraphs[0] }) as any,
  })(req(brief));
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.requestId, brief.requestId);
  assert.equal(result.reviewRequired, true);
  assert.equal(result.data.bodyMarkdown, paragraphs[0]);
});
test("rate limiting returns retry information and never invokes the model", async () => {
  let called = false;
  const response = await createGenerationHandler({
    configured: () => true,
    limit: async () => ({ allowed: false, retryAfterSeconds: 30 }) as any,
    generate: () => {
      called = true;
      return {} as any;
    },
  })(req(brief));
  assert.equal(response.status, 429);
  assert.equal(response.headers.get("Retry-After"), "30");
  assert.equal(called, false);
});
test("exports are real PDF, DOCX and EPUB documents, not renamed text files", async () => {
  const article = articleModel(draft()),
    fonts = {
      sans: readFileSync(
        "public/fonts/article-export/NotoSans-Regular.ttf",
      ).toString("base64"),
      arabic: readFileSync(
        "public/fonts/article-export/NotoNaskhArabic-Regular.ttf",
      ).toString("base64"),
      images: {},
    };
  const pdf = await articlePdf(article, defaults, fonts);
  assert.equal(
    new TextDecoder().decode(new Uint8Array(pdf.bytes).slice(0, 5)),
    "%PDF-",
  );
  const docx = await articleDocx(article, defaults),
    zip = await JSZip.loadAsync(docx.bytes);
  assert.ok(zip.file("word/document.xml"));
  const epub = articleToEpub(article),
    book = await JSZip.loadAsync(epub.epubBytes);
  assert.equal(
    await book.file("mimetype")!.async("string"),
    "application/epub+zip",
  );
});

test("section queue checkpoints completed work and resumes only unfinished sections", async () => {
  const { draftPendingSections, pendingSections } =
    await import("../../features/writer-workspace/jobs");
  let p = draft();
  p.sections = p.sections.map((s) => ({
    ...s,
    bodyMarkdown: "",
    subHeadings: [],
  }));
  let saved = 0,
    calls = 0;
  const options = {
    get: () => p,
    commit: (f: any) => (p = f(p)),
    save: async () => {
      saved++;
    },
    signal: new AbortController().signal,
    active: () => true,
    request: async () => {
      calls++;
      if (calls === 2) throw new Error("provider unavailable");
      return { data: { bodyMarkdown: paragraphs[0] } };
    },
  };
  await assert.rejects(draftPendingSections(options), /provider unavailable/);
  assert.equal(saved, 1);
  assert.equal(pendingSections(p).length, 1);
  const firstBody = p.sections[0].bodyMarkdown;
  await draftPendingSections({
    ...options,
    request: async () => ({ data: { bodyMarkdown: paragraphs[1] } }),
  });
  assert.equal(pendingSections(p).length, 0);
  assert.equal(p.sections[0].bodyMarkdown, firstBody);
  assert.equal(saved, 2);
});
test("cancelled or edited section requests never commit the delayed body", async () => {
  const { draftPendingSections } =
    await import("../../features/writer-workspace/jobs");
  for (const mode of ["cancel", "edit", "switch"]) {
    let p = draft();
    p.sections = [{ ...p.sections[0], bodyMarkdown: "", subHeadings: [] }];
    const controller = new AbortController();
    let commits = 0;
    await assert.rejects(
      draftPendingSections({
        get: () => p,
        commit: (f: any) => (p = f(p)),
        save: async () => {
          commits++;
        },
        signal: controller.signal,
        active: () => true,
        request: async () => {
          if (mode === "cancel") controller.abort();
          else if (mode === "edit")
            p = {
              ...p,
              metaPack: {
                ...p.metaPack,
                aeoDirectAnswer50Words: "My human edit.",
              },
            };
          else p = { ...p, projectId: "new-project" };
          return { data: { bodyMarkdown: paragraphs[0] } };
        },
      }),
    );
    assert.equal(commits, 0);
    assert.equal(p.sections[0].bodyMarkdown, "");
  }
});
test("social and newsletter defaults contain source text without invented links or team claims", () => {
  const p = draft();
  p.metaPack.h1Title = "Growing balcony herbs";
  p.sections[0].h2Text = "Choose suitable containers";
  p.sections[0].bodyMarkdown =
    "Choose containers with drainage holes. Place saucers under the pots to protect the balcony floor. Match the pot size to the herb before planting it.";
  const post = socialDrafts(p).find((s) => s.channel === "Facebook")!;
  assert.match(post.caption, /Growing balcony herbs/);
  assert.match(post.caption, /drainage holes/);
  assert.ok(!post.caption.includes("doitwithai.tools"));
  assert.ok(!post.caption.includes("Your workflow can use"));
  const email = newsletter(p);
  assert.equal(email.draft.ctaUrl, "");
  assert.ok(!email.draft.subjectOptions.some((s) => s.includes("most teams")));
});

test("EPUB carries real section illustrations and the export image inclusion flag is explicit", async () => {
  const { epubBytes } = await import("../../features/writer-workspace/assets");
  let p = draft();
  p.sections = p.sections.map((s) => refreshVisual(s, p));
  const images = articleModel(p).blocks.filter((b) => b.kind === "image");
  assert.equal(images.length, 2);
  assert.ok(images.every((b) => b.included === true));
  const out = await epubBytes(p),
    zip = await JSZip.loadAsync(out.bytes);
  assert.equal(out.warnings.length, 0);
  assert.equal(
    Object.keys(zip.files).filter((n) => n.endsWith(".svg")).length,
    2,
  );
  assert.match(
    await zip.file("OEBPS/article.xhtml")!.async("string"),
    /<figure><img src="images\//,
  );
  assert.match(
    await zip.file("OEBPS/content.opf")!.async("string"),
    /media-type="image\/svg\+xml"/,
  );
});

test("carousel slides use section evidence without adding placeholder steps", async () => {
  const { carouselSlides } =
    await import("../../features/writer-workspace/assets");
  const p = draft(),
    slides = carouselSlides(p);
  assert.equal(slides.length, 3);
  assert.equal(slides[0].headline, p.metaPack.h1Title);
  assert.match(slides[1].body, /Remove terms/);
  assert.equal(slides[2].headline, p.sections[1].h2Text);
});
test("writer DOCX can include ten images while the standalone six-image default is preserved", async () => {
  const a = articleModel(draft()),
    png =
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9ZgmsAAAAASUVORK5CYII=",
    images = Object.fromEntries(
      Array.from({ length: 8 }, (_, i) => [`img${i}`, png]),
    );
  a.blocks.push(
    ...Object.keys(images).map((id) => ({
      id,
      kind: "image" as const,
      text: "",
      included: true,
      alt: "Example pixel",
    })),
  );
  const full = await articleDocx(a, defaults, { images, maxImages: 10 }),
    base = await articleDocx(a, defaults, { images });
  const zip = await JSZip.loadAsync(full.bytes);
  assert.equal(
    Object.keys(zip.files).filter((n) => n.startsWith("word/media/")).length,
    8,
  );
  assert.equal(full.warnings.length, 0);
  assert.equal(base.warnings.length, 2);
});

test("parseBriefDirectives extracts website URL, visual hints, FAQ and conclusion cues cleanly", () => {
  const directives = parseBriefDirectives(
    "Topic: Technical SEO\nWebsite: https://example.org/blog\nInclude a comparison infographic here.\nAdd FAQ at the end and close with a checklist conclusion.",
  );
  assert.equal(directives.websiteUrl, "https://example.org/blog");
  assert.equal(directives.faqRequested, true);
  assert.match(directives.conclusionStyle, /checklist conclusion/i);
  assert.ok(directives.visualHints.some((h) => /infographic/i.test(h)));
});

test("H1 through H6 heading levels round trip cleanly across editor nodes, HTML and EPUB", async () => {
  const { htmlArticle, epubBytes } =
    await import("../../features/writer-workspace/assets");
  const md = "#### Deep Subtopic H4\n\n##### Micro Detail H5\n\n###### Technical Note H6\n\nConcise paragraph explanation.";
  const nodes = markdownNodes(md);
  assert.equal(nodes[0]?.attrs?.level, 4);
  assert.equal(nodes[1]?.attrs?.level, 5);
  assert.equal(nodes[2]?.attrs?.level, 6);
  assert.match(nodeMarkdown(nodes[2]!), /^###### Technical Note H6$/);

  const p = setSectionBody(makeSection({ heading: "Architecture", subheadings: [] }, 0), md);
  let proj = applyPlan(
    blankProject(),
    {
      title: "Heading Fidelity Test",
      metaTitle: "Heading Fidelity Test Guide",
      metaDescription:
        "Validating H1 through H6 heading hierarchy inside HTML and EPUB article exports.",
      slug: "heading-fidelity-test",
      introduction: "Summary lead.",
      titles: ["Heading Fidelity Test", "H1 to H6 Check"],
      descriptions: [
        "Validating H1 through H6 heading hierarchy inside HTML exports.",
      ],
      sections: [{ heading: p.h2Text, subheadings: [] }],
    },
    [],
  );
  proj = { ...proj, sections: [{ ...p, id: proj.sections[0].id }] };
  const html = htmlArticle(proj);
  assert.match(html, /<h4>Deep Subtopic H4<\/h4>/);
  assert.match(html, /<h5>Micro Detail H5<\/h5>/);
  assert.match(html, /<h6>Technical Note H6<\/h6>/);

  const epub = await epubBytes(proj);
  const zip = await JSZip.loadAsync(epub.bytes);
  const allXhtml = await Promise.all(
    Object.keys(zip.files)
      .filter((n) => n.endsWith(".xhtml") || n.endsWith(".html"))
      .map((n) => zip.file(n)!.async("string")),
  );
  const combinedXhtml = allXhtml.join("\n");
  assert.match(combinedXhtml, /<h4[^>]*>Deep Subtopic H4<\/h4>/);
  assert.match(combinedXhtml, /<h5[^>]*>Micro Detail H5<\/h5>/);
  assert.match(combinedXhtml, /<h6[^>]*>Technical Note H6<\/h6>/);
});

test("Featured Banner, WCAG Alt Text Sub-Agent and JSON-LD Schema avoid fabricated claims", () => {
  const p = draft();
  p.faqs = [{ id: "f1", question: "How do clusters work?", answer: "By grouping shared search intent." }];
  const banner = defaultFeaturedBanner(p);
  assert.equal(banner.width, 1200);
  assert.equal(banner.height, 630);
  assert.equal(banner.aspectRatio, "16:9");

  const goodAlt = evaluateAltText(banner.altText, banner.headline);
  const badAlt = evaluateAltText("image of guaranteed best photo.png", banner.headline);
  assert.ok(goodAlt.score > badAlt.score);
  assert.ok(badAlt.cues.length >= 2);

  const schema = buildArticleSchemaJsonLd(p);
  assert.equal(schema.articleSchema["@type"], "Article");
  assert.equal(schema.faqSchema?.["@type"], "FAQPage");
});

test("SocialVisualRegistry adapters use 2026 platform aspect ratios and build grounded carousels", async () => {
  const { CHANNELS, sizes } =
    await import("../../features/writer-workspace/assets");
  assert.equal(CHANNELS.length, 10);
  assert.deepEqual(sizes.TikTok, [1080, 1920]);
  assert.deepEqual(sizes.Instagram, [1080, 1350]);
  assert.deepEqual(sizes.LinkedIn, [1080, 1350]);
  assert.deepEqual(sizes.X, [1600, 900]);
  assert.deepEqual(sizes.Pinterest, [1000, 1500]);
  assert.deepEqual(sizes.YouTube, [1280, 720]);

  const yt = getSocialChannelSpec("YouTube");
  assert.equal(yt.isVideoChannel, true);
  const ig = getSocialChannelSpec("Instagram");
  assert.equal(ig.supportsCarousel, true);

  const slides = buildChannelCarouselSlides("SEO Workflow", ["Audit crawl depth carefully."]);
  assert.equal(slides.length, 2);
  assert.equal(slides[0].headline, "SEO Workflow");
});

test("research handler validates payload and handles offline deterministic fallback cleanly", async () => {
  const handler = createResearchHandler({
    configured: () => false,
    limit: async () => ({
      allowed: true,
      remaining: 99,
      retryAfterSeconds: 0,
      release: async () => {},
    }),
  });
  const badReq = new NextRequest("http://localhost/api/writer-workspace/research", {
    method: "POST",
    body: JSON.stringify({ requestId: "req123456", brief: "a" }),
  });
  assert.equal((await handler(badReq)).status, 422);

  const okReq = new NextRequest("http://localhost/api/writer-workspace/research", {
    method: "POST",
    body: JSON.stringify({
      requestId: "req123456",
      brief: "Topic: AI Content Audit\nKeyword: content audit",
      websiteUrl: "",
      includeWebResearch: false,
    }),
  });
  const res = await handler(okReq);
  assert.equal(res.status, 200);
  const json = await res.json();
  assert.equal(json.ok, true);
  assert.equal(json.provider, "deterministic");
  assert.deepEqual(json.packet.internalLinks, []);
  assert.deepEqual(json.packet.externalLinks, []);
});

test("V3.2 and V3.3 quality auditors evaluate claim citations, burstiness rhythm, non-destructive polishing, and section snippets", () => {
  const rawProse =
    "In today's fast-paced digital landscape, it is important to note that 68% of marketers utilize structured data. According to [Google Search Central](https://developers.google.com/search/docs/fundamentals/creating-helpful-content), 82% of helpful pages prioritize clarity.";
  const claimAudit = auditClaimVerification(rawProse);
  assert.equal(claimAudit.totalClaims, 2);
  assert.equal(claimAudit.citedClaims, 1);
  assert.equal(claimAudit.unverifiedClaims.length, 1);

  const polished = stripAiClichesAndPolishRhythm(rawProse);
  assert.equal(polished, rawProse, "Style suggestions must not mutate authored Markdown");

  const rhythm = auditBurstinessRhythm(
    "Short sentences create impact. Next, pair a medium-length analytical sentence with concrete examples so readers stay engaged across every section. Finally, verify every claim against primary documentation before publishing your article.",
  );
  assert.ok(rhythm.burstinessScore >= 60);
  assert.equal(rhythm.clichesFound.length, 0);

  let proj = blankProject();
  const sec = makeSection({
    heading: "How to Optimize for AI Overviews",
    subheadings: ["Use Structured Data"],
    words: 250,
  }, 0);
  const updatedSec = setSectionBody(
    sec,
    "Optimizing your website for AI Overviews requires placing a direct forty to sixty word answer paragraph immediately beneath each question-based H2 heading, pairing key concepts with clean HTML tables or bullet lists, and grounding quantitative claims with verified primary documentation links so generative search engines extract accurate citations.\n\n### Use Structured Data\n- **Validate Schema:** Implement Article and FAQPage JSON-LD.\n\n> **Key Takeaway:** Clear structure wins citations.",
  );
  proj = { ...proj, sections: [updatedSec] };
  const snippetReport = auditSectionSnippetReadiness(proj);
  assert.equal(snippetReport.totalSections, 1);
  assert.equal(snippetReport.sections[0].leadStatus, "optimal");
  assert.equal(snippetReport.sections[0].hasList, true);
  assert.equal(snippetReport.sections[0].hasCallout, true);
});

test("V3.4 contextual internal link matcher, 1-click auto-weaver, and PAA FAQ auditor work deterministically", () => {
  let proj = blankProject();
  const sec = setSectionBody(
    makeSection({ heading: "Audit Readability and Schema", subheadings: [] }, 0),
    "Teams should run an on-page AI SEO audit tool before publishing new guides so every heading and schema block aligns with search intent.",
  );
  proj = {
    ...proj,
    sections: [sec],
    internalLinks: [
      {
        id: "il-1",
        anchorText: "on-page AI SEO audit tool",
        targetTitle: "On-Page AI SEO Analyzer",
        targetUrl: "https://doitwithai.tools/tools/on-page-ai-seo-analyzer",
        category: "pillar-guide",
      },
    ],
    faqs: [
      {
        id: "faq-1",
        question: "How long should a People Also Ask FAQ answer be for AI Overviews?",
        answer:
          "A People Also Ask FAQ answer should run forty to fifty-five words across two to three concise sentences, opening immediately with the direct answer so Google PAA boxes, voice assistants, and AI Overviews can extract the complete passage without truncation.",
      },
    ],
  };

  const opps = auditContextualLinkOpportunities(proj);
  assert.equal(opps.length, 1);
  assert.equal(opps[0].url, "https://doitwithai.tools/tools/on-page-ai-seo-analyzer");

  const woven = autoWeaveContextualInternalLinks(proj, 2);
  assert.equal(woven.linkedCount, 1);
  assert.match(
    articleMarkdown(woven.project),
    /\[on-page AI SEO audit tool\]\(https:\/\/doitwithai\.tools\/tools\/on-page-ai-seo-analyzer\)/,
  );

  const faqReport = auditFaqPaaReadiness(proj);
  assert.equal(faqReport.totalFaqs, 1);
  assert.equal(faqReport.optimalCount, 1);
  assert.equal(faqReport.paaReadyScore, 100);
});


test("V3.5 entity salience, question-heading ratio, subtopic gap injector, and 1-click PAA FAQ normalizer work deterministically", () => {
  let proj = blankProject();
  const s1 = setSectionBody(
    makeSection({ heading: "How Does Technical Schema Improve Entity Salience?", subheadings: [] }, 0),
    "Technical schema improves entity salience by placing your primary topic in the grammatical subject position of the opening sentence and linking related concepts clearly across structured H2 sections.",
  );
  const s2 = setSectionBody(
    makeSection({ heading: "Core Implementation Checklist", subheadings: [] }, 1),
    "Teams validate structured data and internal linking across every published guide.",
  );
  proj = patchWorkspace(
    {
      ...proj,
      projectTitle: "Technical Schema Guide: How to Build Entity Salience",
      keywordCluster: {
        ...proj.keywordCluster,
        primaryKeyword: "technical schema",
        secondaryKeywords: ["structured data", "voice search optimization"],
      },
      metaPack: {
        ...proj.metaPack,
        h1Title: "Technical Schema Guide: How to Build Entity Salience",
        metaTitle: "Technical Schema Guide: Entity Salience",
        aeoDirectAnswer50Words:
          "Technical schema is the practice of structuring content, entities, and markup so generative search engines extract accurate citations.",
      },
      sections: [s1, s2],
      faqs: [
        {
          id: "faq-short",
          question: "Why does entity salience matter",
          answer: "It helps search engines identify the main topic quickly.",
        },
      ],
    },
    {
      research: {
        analyzedIntent: "Informational guide on technical schema",
        searchIntent: "informational",
        primaryTopic: "technical schema",
        primaryKeyword: "technical schema",
        secondaryKeywords: ["structured data", "voice search optimization"],
        lsiEntities: ["entity salience"],
        questionsToAnswer: [
          "How does technical schema improve entity salience?",
          "What JSON-LD properties help voice search extraction?",
        ],
        competitorAngles: ["Include a decision matrix"],
        eeatSignals: ["Cite primary documentation"],
        internalLinks: [],
        externalLinks: [],
        quickAnswerTargetWords: 50,
        fetchedAt: new Date().toISOString(),
        warnings: [],
      },
    },
  );

  const salience = auditEntitySalienceAndQuestions(proj);
  assert.equal(salience.inH1, true);
  assert.equal(salience.inOpeningSentence, true);
  assert.equal(salience.questionH2Count, 1);
  assert.equal(salience.totalH2Count, 2);
  assert.equal(salience.questionHeadingRatioPct, 50);
  assert.equal(salience.questionRatioOptimal, true);
  assert.ok(salience.salienceScore >= 85);

  const gaps = auditSubtopicCoverageGaps(proj);
  assert.equal(gaps.uncoveredQuestions.length, 1);
  assert.match(gaps.uncoveredQuestions[0], /JSON-LD properties/i);
  assert.equal(gaps.uncoveredSubtopics.length, 1);
  assert.equal(gaps.uncoveredSubtopics[0], "voice search optimization");

  const injected = injectUncoveredQuestionsIntoFaqs(proj, 2);
  assert.equal(injected.addedCount, 1);
  assert.equal(injected.project.faqs.length, 2);

  const normalized = normalizeFaqPaaLengths(injected.project);
  assert.ok(normalized.normalizedCount >= 1);
  const afterAudit = auditFaqPaaReadiness(normalized.project);
  assert.equal(afterAudit.optimalCount, 2);
  assert.equal(afterAudit.paaReadyScore, 100);
});


test("V3.6 H2 statement-to-question converter, content freshness auditor, and 1-click content refresh upgrader work deterministically", () => {
  let proj = blankProject();
  const s1 = setSectionBody(
    makeSection({ heading: "Benefits of Technical SEO Audits in 2023", subheadings: ["Crawl Budget Efficiency"] }, 0),
    "Technical SEO audits in 2023 helped teams identify broken links and slow pages across large sites.",
  );
  const s2 = setSectionBody(
    makeSection({ heading: "Common Mistakes in Schema Implementation", subheadings: [] }, 1),
    "Skipping validation leads to structured data warnings.",
  );
  proj = {
    ...proj,
    projectTitle: "Technical SEO Audits Guide (2023)",
    keywordCluster: {
      ...proj.keywordCluster,
      primaryKeyword: "Technical SEO Audits",
    },
    metaPack: {
      ...proj.metaPack,
      h1Title: "Technical SEO Audits Guide (2023)",
      metaTitle: "Technical SEO Audits Guide 2023",
      metaDescription: "Learn how technical SEO audits work in 2023.",
      aeoDirectAnswer50Words:
        "Technical SEO audits evaluate crawlability, indexing, and structured data so search engines can index your site cleanly.",
    },
    sections: [s1, s2],
  };

  const beforeFreshness = auditContentFreshnessAndDecay(proj);
  assert.ok(beforeFreshness.staleYearsFound.includes("2023"));
  assert.equal(beforeFreshness.hasComparisonTable, false);

  const qConverted = convertStatementHeadingsToQuestions(proj, 50);
  assert.ok(qConverted.convertedCount >= 1);
  assert.match(qConverted.project.sections[0].h2Text, /^What Are the Key Benefits of/i);
  assert.match(qConverted.project.sections[0].h2Text, /\?$/);

  const refreshed = applyContentRefreshUpgrade(qConverted.project);
  assert.ok(refreshed.changesApplied >= 2);
  const afterFreshness = auditContentFreshnessAndDecay(refreshed.project);
  assert.equal(afterFreshness.staleYearsFound.length, 0);
  assert.equal(afterFreshness.hasCurrentYearSignal, true);
  assert.equal(afterFreshness.hasComparisonTable, true);
  assert.equal(afterFreshness.hasMethodologyDisclosure, true);
  assert.equal(afterFreshness.freshnessScore, 100);
});

test("repair helpers are exported and preserve source facts and empty drafts", async () => {
  const m = await import("../../features/writer-workspace/model");
  for (const name of ["auditSerpPixelAndCtrReadiness", "optimizeSerpMetaPixelFit", "auditQuickAnswerBoxReadiness", "optimizeQuickAnswerBox50Words", "optimizeVisualAltTexts", "weaveSectionTakeawayCallouts", "generateArticleComprehensionQuiz", "runMasterAeoAndReadinessPolish"]) {
    assert.equal(typeof m[name], "function", name);
  }
  const blank = m.blankProject();
  assert.equal(m.auditSerpPixelAndCtrReadiness(blank).serpScore, 0);
  assert.equal(m.optimizeQuickAnswerBox50Words(blank).project, blank);
  assert.equal(m.generateArticleComprehensionQuiz(blank).project, blank);
  const p = { ...blank, metaPack: { ...blank.metaPack, metaTitle: "Wide metadata title ".repeat(30), metaDescription: "A source description with useful words. ".repeat(30) } };
  const fitted = m.optimizeSerpMetaPixelFit(p).project;
  const audit = m.auditSerpPixelAndCtrReadiness(fitted);
  assert.ok(audit.titlePixels <= 580);
  assert.ok(audit.descriptionPixels <= 920);
  assert.equal(m.optimizeSerpMetaPixelFit(fitted).changesApplied, 0);
  assert.deepEqual(fitted.sections, p.sections);
  const answer = "This is a complete source sentence about growing herbs in a sunny window. This second sentence explains why careful watering helps the roots remain healthy. This third sentence describes how the leaves can be checked each morning before adding more water to the pot.";
  const source = { ...blank, metaPack: { ...blank.metaPack, aeoDirectAnswer50Words: answer } };
  const shortened = m.optimizeQuickAnswerBox50Words(source).project.metaPack.aeoDirectAnswer50Words;
  assert.ok(answer.startsWith(shortened));
  assert.match(shortened, /[.!?]$/);
  assert.ok(m.wordCount(shortened) <= 65);
});

test("quiz and image descriptions come from the actual sections", async () => {
  const m = await import("../../features/writer-workspace/model");
  let p = m.blankProject();
  p.sections = ["Light", "Water", "Soil"].map((heading, index) => {
    const section = m.makeSection({ heading, subheadings: [] }, index);
    return m.setSectionBody(section, `The ${heading.toLowerCase()} section explains a distinct part of caring for plants at home.`);
  });
  const quiz = m.generateArticleComprehensionQuiz(p).project.writerWorkspace.quizQuestions;
  assert.equal(quiz.length, 3);
  quiz.forEach((question, index) => {
    assert.equal(question.options[question.correctIndex], p.sections[index].h2Text);
    assert.ok(question.explanation.includes(m.bodyOf(p.sections[index])));
  });
  const callouts = m.weaveSectionTakeawayCallouts(p);
  assert.equal(callouts.addedCount, 3);
  assert.equal(m.weaveSectionTakeawayCallouts(callouts.project).addedCount, 0);
  p.sections[0].infographicConfig.nodes = [{ id: "light", title: "Bright window", detail: "Place near light", badge: "1" }];
  const images = m.optimizeVisualAltTexts(p).project;
  assert.match(images.sections[0].infographicConfig.altText, /Bright window/);
  assert.equal(m.bodyOf(images.sections[0]), m.bodyOf(p.sections[0]));
  assert.equal(images.writerWorkspace.featuredBanner.altScore, undefined);
});


test("polishing preserves Markdown URLs, code, decimals, quotations and sentence endings", () => {
  const inputs = [
    "According to [Google](https://developers.google.com/search/docs/appearance/ai-features), ordinary SEO practices still apply. Keep this final sentence",
    "Use version 3.14 with Dr. Smith. A 12.5% change is not a guarantee.",
    "[Guide](https://example.com/a_(b)?x=1.2#part) and ![Diagram](https://example.com/a.png)",
    "```js\nconst url = 'https://example.com'; // utilize is a literal\n```",
    "> In today's digital landscape, this quotation must remain exact.",
    "| URL | Value |\n| --- | --- |\n| https://example.com | 2.5 |",
  ];
  for (const input of inputs) assert.equal(stripAiClichesAndPolishRhythm(input), input);
});

test("section validation rejects missing and swapped explanations without inventing filler", () => {
  assert.throws(() => normalizeAndValidateSectionMarkdown(paragraphs.join("\n\n"), ["First", "Second"]));
  assert.throws(() => normalizeAndValidateSectionMarkdown(`### Second\n\n${paragraphs[0]}\n\n### First\n\n${paragraphs[1]}`, ["First", "Second"]));
  assert.throws(() => normalizeAndValidateSectionMarkdown(`### First\n\nShort.\n\n### Second\n\n${paragraphs[1]}`, ["First", "Second"]));
  assert.equal(
    normalizeAndValidateSectionMarkdown(`### **First!**\n\n${paragraphs[0]}\n\n### SECOND\n\n${paragraphs[1]}`, ["First", "Second"]),
    `### First\n\n${paragraphs[0]}\n\n### Second\n\n${paragraphs[1]}`,
  );
  const localized = "先選擇排水良好的盆器，再確認植物有足夠的陽光。每天觀察土壤的濕度，不要讓根部長期泡在水裡。";
  assert.ok(wordCount(localized) > 20);
});

test("background progress derives from saved milestones and completed sections", () => {
  const project = blankProject();
  project.keywordCluster.primaryKeyword = "Indoor basil setup";
  project.sections = [
    makeSection({ heading: "Choose a container", subheadings: [] }, 0),
    makeSection({ heading: "Measure available light", subheadings: [] }, 1),
  ];
  assert.equal(writerProjectTitle(project), "Indoor basil setup");
  assert.equal(writerProgress(project, "research"), 1);
  assert.equal(writerProgress(project, "outline"), 15);
  assert.equal(writerProgress(project, "draft"), 30);
  project.sections[0].bodyMarkdown = paragraphs[0];
  assert.equal(writerProgress(project, "draft"), 60);
  project.sections[1].bodyMarkdown = paragraphs[1];
  assert.equal(writerProgress(project, "draft"), 90);
  assert.equal(writerProgress(project, "review"), 92);
  assert.equal(writerProgress(project, "review", true), 100);
});

test("candidate URLs do not trigger forced resource blocks or unsupported attribution", async () => {
  const body = `${paragraphs[0]} A survey found that 68% preferred this option.`;
  const response = await createGenerationHandler({
    configured: () => true, limit: allowed as any,
    generate: provider({ bodyMarkdown: body }) as any,
  })(req({ ...brief, verifiedLinks: [
    { url: "https://example.com/tool", title: "Tool", kind: "internal" },
    { url: "https://example.com/unrelated", title: "Unrelated report", kind: "external" },
  ] }));
  const result = await response.json();
  assert.equal(response.status, 200);
  assert.equal(result.data.bodyMarkdown, body);
  assert.equal(result.reviewRequired, true);
  assert.equal(auditClaimVerification(result.data.bodyMarkdown).unverifiedClaims.length, 1);
});

test("internal linking skips unrelated destinations rather than appending promotions", () => {
  const p = draft();
  p.internalLinks = [{ id: "unrelated", anchorText: "plumbing repairs", targetTitle: "Plumbing repairs", targetUrl: "https://example.com/plumbing", category: "pillar-guide" }];
  const before = articleMarkdown(p);
  const result = autoWeaveContextualInternalLinks(p);
  assert.equal(result.linkedCount, 0);
  assert.equal(articleMarkdown(result.project), before);
});


test("computeContentScorecard scores 3 unrelated topics fairly, flags keyword stuffing and repeated H2 openings", () => {
  // 1. Indoor herb gardening — verify zero SEO jargon leaks into terms or issues
  let garden = blankProject();
  garden.projectTitle = "Indoor Herb Gardening for Sunny Windowsills";
  garden.keywordCluster.primaryKeyword = "indoor herb gardening";
  garden.keywordCluster.secondaryKeywords = ["drainage holes", "terracotta pots", "basil pruning"];
  garden.metaPack.h1Title = "Indoor Herb Gardening for Sunny Windowsills";
  garden.metaPack.metaTitle = "Indoor Herb Gardening: Light, Soil, and Water Guide";
  garden.metaPack.metaDescription =
    "Grow resilient culinary herbs indoors using terracotta pots with proper drainage holes and practical pruning routines.";
  garden.metaPack.urlSlug = "indoor-herb-gardening-windowsills";
  garden.sections = [
    setSectionBody(
      makeSection({ heading: "Choosing the Right Soil and Containers", subheadings: [] }, 0),
      "Teracotta vessels breathe cleanly when drainage holes keep soggy soil away from tender roots. indoor herb gardening thrives when morning light hits kitchen sills directly for five hours.",
    ),
    setSectionBody(
      makeSection({ heading: "Pruning Basil for Bushy Stems", subheadings: [] }, 1),
      "Pinch right above a leaf node once plants show three true sets of foliage. Sharp kitchen shears prevent bruised stems and encourage dense basil pruning harvests all summer.",
    ),
  ];
  const gardenCard = computeContentScorecard(garden);
  assert.ok(gardenCard.overallScore > 25);
  assert.equal(gardenCard.stuffedPrimary, false);
  for (const t of gardenCard.terms) {
    assert.doesNotMatch(t.term.toLowerCase(), /\b(?:canonical|serp|schema markup|ai overviews)\b/);
  }

  // 2. B2B SaaS accounting automation — verify primary keyword stuffing + repeated H2 openers are penalized
  let saas = blankProject();
  saas.projectTitle = "Automated Revenue Recognition Playbook";
  saas.keywordCluster.primaryKeyword = "SaaS accounting automation";
  saas.keywordCluster.secondaryKeywords = ["ASC 606", "deferred revenue"];
  saas.metaPack.h1Title = "SaaS Accounting Automation Guide";
  saas.sections = [
    setSectionBody(
      makeSection({ heading: "Mastering Month-End Close", subheadings: [] }, 0),
      "Mastering reconciliation starts early. SaaS accounting automation speeds SaaS accounting automation across SaaS accounting automation workflows, so SaaS accounting automation eliminates SaaS accounting automation spreadsheet delays and SaaS accounting automation errors every quarter.",
    ),
    setSectionBody(
      makeSection({ heading: "Mastering ASC 606 Schedules", subheadings: [] }, 1),
      "Mastering contract modifications requires immutable audit trails for deferred revenue and ASC 606 compliance under SaaS accounting automation controls and SaaS accounting automation checks.",
    ),
  ];
  const saasCard = computeContentScorecard(saas);
  assert.equal(saasCard.stuffedPrimary, true);
  assert.ok(saasCard.issues.some((i) => i.id === "stuffed-primary" && i.severity === "error"));
  assert.ok(saasCard.repeatedOpeners.length >= 1);
  assert.ok(saasCard.issues.some((i) => i.id === "repeated-openers"));

  // 3. Technical SEO guide — clean balanced copy scores higher than stuffed draft
  let seo = draft();
  seo.keywordCluster.primaryKeyword = "technical SEO audit";
  seo.keywordCluster.secondaryKeywords = ["crawl budget", "canonical tags"];
  const seoCard = computeContentScorecard(seo);
  assert.equal(seoCard.stuffedPrimary, false);
  assert.ok(seoCard.overallScore >= 40);
});

test("articleImage and sectionVisualOverrides round-trip through document, articleModel, HTML, and EPUB", async () => {
  const { htmlArticle, epubBytes } = await import("../../features/writer-workspace/assets");
  const tinyPngBase64 =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

  let proj = draft();
  const secId = proj.sections[0].id;
  proj = patchWorkspace(proj, {
    customImages: {
      "img-custom-1": {
        id: "img-custom-1",
        src: tinyPngBase64,
        alt: "Custom basil pruning diagram",
        caption: "Figure 1: Clean pruning node",
      },
    },
    sectionVisualOverrides: {
      [secId]: {
        dataUrl: tinyPngBase64,
        altText: "Uploaded section replacement diagram",
        caption: "Replaced infographic slot",
      },
    },
  });

  const baseDoc = projectDocument(proj);
  const docWithCustomImg = {
    ...baseDoc,
    content: [
      ...(baseDoc.content || []),
      {
        type: "articleImage",
        attrs: {
          imageId: "img-custom-1",
          src: "",
          alt: "Custom basil pruning diagram",
          caption: "Figure 1: Clean pruning node",
        },
      },
    ],
  };

  proj = syncDocument(proj, docWithCustomImg);
  const model = articleModel(proj);
  const imgBlocks = model.blocks.filter((b) => b.kind === "image");
  assert.ok(imgBlocks.some((b) => b.src === `writer-override:${secId}`));
  assert.ok(imgBlocks.some((b) => b.src === "writer-image:img-custom-1"));

  const html = htmlArticle(proj);
  assert.ok(html.includes(tinyPngBase64));
  assert.ok(html.includes("Custom basil pruning diagram"));
  assert.ok(html.includes("Uploaded section replacement diagram"));

  const epub = await epubBytes(proj);
  const zip = await JSZip.loadAsync(epub.bytes);
  const fileNames = Object.keys(zip.files);
  assert.ok(fileNames.some((name) => /^OEBPS\/images\/image-\d+\.png$/i.test(name)));
});

test("research handler uses grounded search + competitor crawl and keeps brandVoice undefined without websiteUrl", async () => {
  const fakeCompetitorHtml = `<!doctype html><html><head><title>Hydroponic Basil Guide</title></head><body><main><h1>Grow Hydroponic Basil Indoors</h1><h2>Nutrient Solution EC and pH Targets</h2><p>${"Hydroponic basil grows fastest when electrical conductivity stays near 1.2 and pH remains between 5.5 and 6.2 inside shaded reservoirs. ".repeat(6)}</p><h2>Preventing Root Rot in Warm Kitchens</h2><p>${"Oxygenated water stones keep roots crisp white and prevent pythium buildup even under grow lights. ".repeat(5)}</p><img src="https://example.org/chart.png" alt="EC guide"/></main></body></html>`;

  const handler = createResearchHandler({
    configured: () => false,
    limit: async () => ({
      allowed: true,
      remaining: 99,
      retryAfterSeconds: 0,
      release: async () => {},
    }),
    groundedSearch: async ({ query }) => ({
      provider: "gemini-google-search",
      groundedSummary: "Hydroponic basil relies on balanced pH (5.5–6.2), aeration, and pruning above true leaf nodes.",
      searchQueries: [query],
      groundedSources: [
        {
          url: "https://example.org/hydroponic-basil-guide",
          title: "Hydroponic Basil Care Guide",
          snippet: "Practical pH and pruning walkthrough for indoor herbs.",
        },
      ],
    }),
    fetchPage: async (targetUrl: string) => ({
      status: 200,
      url: targetUrl,
      html: targetUrl.includes("example.org") ? fakeCompetitorHtml : "",
      headers: { "content-type": "text/html" },
      redirects: [],
    }),
  });

  const r = await handler(
    new NextRequest("http://localhost/api/writer-workspace/research", {
      method: "POST",
      body: JSON.stringify({
        requestId: "req-ground-1234",
        brief: "Topic: Growing Hydroponic Basil\nKeyword: hydroponic basil care",
        websiteUrl: "",
        includeWebResearch: true,
      }),
    }),
  );
  assert.equal(r.status, 200);
  const json = await r.json();
  assert.equal(json.ok, true);
  assert.equal(json.packet.researchMode, "live-google-grounding");
  assert.equal(json.packet.brandVoice, undefined);
  assert.ok(json.packet.competitorBenchmarks?.analyzedPages?.length >= 1);
  assert.ok(json.packet.semanticTerms?.length >= 1);
});

test("generation handler forwards running section memory, openingStyle, and anti-stuffing cap into prompt", async () => {
  let capturedPrompt = "";
  const response = await createGenerationHandler({
    configured: () => true,
    limit: allowed as any,
    generate: () =>
      ({
        generate: async (opts: { input: Array<{ content: string }> }) => {
          capturedPrompt = JSON.stringify(opts.input);
          return {
            provider: "gemini",
            model: "gemini-2.5-flash",
            output_parsed: { bodyMarkdown: paragraphs[0] },
          };
        },
      }) as any,
  })(
    req({
      ...brief,
      keyword: "raised garden beds",
      priorSections: [
        {
          heading: "Soil Drainage",
          openingSentence: "Waterlogged roots starve quickly.",
          summary: "Explains pot drainage basics.",
        },
      ],
      openingStyle: "contrarian observation",
      primaryKeywordUsesSoFar: 3,
      semanticTerms: ["permaculture mulch"],
      brandVoiceSummary: "Direct practitioner voice with zero hype.",
    }),
  );

  assert.equal(response.status, 200);
  assert.match(capturedPrompt, /CRITICAL ANTI-STUFFING CONSTRAINT/);
  assert.match(capturedPrompt, /contrarian observation/);
  assert.match(capturedPrompt, /Waterlogged roots starve quickly/);
  assert.match(capturedPrompt, /Direct practitioner voice with zero hype/);
  assert.match(capturedPrompt, /permaculture mulch/);
});

test("V5 onboarding defaults to Auto length & Auto tone and adapts cross-niche policy & section budgets", () => {
  const p = blankProject();
  const w = workspace(p);
  assert.equal(w.lengthMode, "auto");
  assert.equal(w.toneMode, "auto");

  const seoTutorial = classifyBriefAndBuildContract({
    topic: "How to Fix Keyword Cannibalization with AI",
    keyword: "fix keyword cannibalization",
    brief: "Practical guide using Google Search Console exports and AI prompts.",
  });
  const newsContract = classifyBriefAndBuildContract({
    topic: "Google Announces March 2026 Core Search Update",
    keyword: "March 2026 core update",
    brief: "Short summary of what changed and immediate owner takeaways.",
  });
  const medicalContract = classifyBriefAndBuildContract({
    topic: "Managing Iron Deficiency Anemia in Adults",
    keyword: "iron deficiency treatment symptoms",
    brief: "Overview of dietary and clinician-guided options.",
  });

  assert.equal(seoTutorial.archetype, "how-to-tutorial");
  assert.equal(seoTutorial.niche, "seo-marketing");
  assert.ok(seoTutorial.recommendedTargetWords > newsContract.recommendedTargetWords);
  assert.equal(newsContract.archetype, "news-update");
  assert.equal(medicalContract.niche, "health-medical");
  assert.equal(medicalContract.editorialStrictness, "maximum");

  const weighted = allocateRoleWeightedSectionBudgets(
    [
      makeSection({ heading: "What Is Keyword Cannibalization", subheadings: [] }, 0),
      makeSection({ heading: "Step-by-Step AI Audit Workflow", subheadings: ["GSC CSV Export", "Prompt"] }, 1),
      makeSection({ heading: "Verification Checklist", subheadings: [] }, 2),
    ],
    2400,
  );
  assert.ok(weighted[1].targetWordCount > weighted[0].targetWordCount);
  assert.ok(weighted[1].targetWordCount > weighted[2].targetWordCount);
});

test("V5 capability matcher prevents modulo Source/PDF misattribution and picks Keyword Cannibalization Finder", () => {
  const matched = matchSectionLinksByCapability({
    sectionHeading: "How to Diagnose Competing URLs in Search Console",
    subheadings: ["Detecting Keyword Cannibalization Splits"],
    topicText: "how to fix keyword cannibalization with ai",
    internalPool: [
      {
        url: "https://doitwithai.tools/tools/source-pdf-to-article-generator",
        title: "Source, PDF, Interview & NotebookLM-to-Article Studio",
        sourceKind: "internal",
      },
      {
        url: "https://doitwithai.tools/tools/keyword-cannibalization-finder",
        title: "Keyword Cannibalization Finder",
        sourceKind: "internal",
      },
    ],
    externalPool: [],
    usedInternalUrls: new Set(),
    usedExternalUrls: new Set(),
  });

  assert.equal(matched.length, 1);
  assert.equal(
    matched[0].url,
    "https://doitwithai.tools/tools/keyword-cannibalization-finder",
  );
  assert.ok(matched[0].nonCapabilities?.includes("Does not merge PDFs"));
});

test("V5 whole-article factual verifier repairs hallucinations beyond 14k chars and flags missing YMYL qualifiers", () => {
  let p = draft();
  p.rawUserBriefOrSourceText = "Topic: How to Fix Keyword Cannibalization with AI\nKeyword: fix keyword cannibalization";
  const filler = "Search Console performance exports pair query impressions with landing page URLs cleanly. ".repeat(220); // >18,000 chars
  p.sections[0] = setSectionBody(
    p.sections[0],
    `${filler}\n\nCheck index coverage reports for fluctuating impressions and notice if pages hover around positions 8 to 20.`,
  );
  p.sections[1] = setSectionBody(
    p.sections[1],
    "A complete rewrite risks losing established backlinks, while embeddings measure exact conceptual distance. Merge pages using [source and PDF to article studio](https://doitwithai.tools/tools/source-pdf-to-article-generator).",
  );

  const auditRes = auditAndRepairArticleFactualIntegrity({
    project: p,
    researchStatus: "live-verified",
    draftStatus: "complete",
  });

  assert.ok(auditRes.report.fullTextCharsAudited > 14000);
  assert.equal(auditRes.repairedCount, 2);
  assert.ok(auditRes.report.repairsApplied.length >= 4);
  const repairedMd = [
    auditRes.updatedSections[0].bodyMarkdown,
    auditRes.updatedSections[1].bodyMarkdown,
  ].join("\n");
  assert.doesNotMatch(repairedMd, /hover around positions 8 to 20/i);
  assert.doesNotMatch(repairedMd, /index coverage reports for fluctuating impressions/i);
  assert.doesNotMatch(repairedMd, /measure exact conceptual distance/i);
  assert.doesNotMatch(repairedMd, /source-pdf-to-article-generator/i);
  assert.match(repairedMd, /keyword-cannibalization-finder/i);

  const mdExport = formatResearchAndVerificationLogMarkdown(
    patchWorkspace(p, { verificationLog: auditRes.report }),
  );
  assert.match(mdExport, /Research Brief & Factual Verification Log/);
  assert.match(mdExport, /Automatic Factual & Tool Repairs Applied/);

  // YMYL health check flags missing clinician disclaimer
  let med = blankProject();
  med.keywordCluster.primaryKeyword = "iron deficiency treatment dosage";
  med.sections = [
    setSectionBody(
      makeSection({ heading: "Iron Supplement Overview", subheadings: [] }, 0),
      "Adults absorb elemental iron differently depending on gastric acidity.",
    ),
  ];
  const medAudit = auditAndRepairArticleFactualIntegrity({
    project: med,
    researchStatus: "brief-only",
    draftStatus: "complete",
  });
  assert.equal(medAudit.report.status, "needs-review");
  assert.ok(medAudit.report.warnings.some((w) => /clinician/i.test(w)));
});

test("V5 research enforces rate limits before upstream APIs and keeps non-SEO gardening clean of SEO catalog URLs", async () => {
  let externalCalled = false;
  const blockedHandler = createResearchHandler({
    limit: async () => ({
      allowed: false,
      remaining: 0,
      retryAfterSeconds: 30,
      release: async () => {},
    }),
    groundedSearch: async () => {
      externalCalled = true;
      return { groundedSummary: "", searchQueries: [], groundedSources: [], provider: "none" };
    },
    fetchPage: async () => {
      externalCalled = true;
      return { status: 200, url: "https://example.com", html: "", headers: {}, redirects: [] };
    },
  });
  const blockedRes = await blockedHandler(
    new NextRequest("http://localhost/api/writer-workspace/research", {
      method: "POST",
      body: JSON.stringify({
        requestId: "req-rate-limit-1",
        brief: "Topic: Gardening basics\nKeyword: indoor herbs",
      }),
    }),
  );
  assert.equal(blockedRes.status, 429);
  assert.equal(externalCalled, false);

  const gardenHandler = createResearchHandler({
    configured: () => false,
    limit: async () => allowed(),
    fetchPage: async () => ({
      status: 404,
      url: "https://example.org",
      html: "",
      headers: {},
      redirects: [],
    }),
  });
  const gardenRes = await gardenHandler(
    new NextRequest("http://localhost/api/writer-workspace/research", {
      method: "POST",
      body: JSON.stringify({
        requestId: "req-garden-seo-check",
        brief: "Topic: Indoor Herb Gardening for Beginners\nKeyword: indoor herb gardening",
      }),
    }),
  );
  assert.equal(gardenRes.status, 200);
  const gardenJson = await gardenRes.json();
  assert.equal(gardenJson.packet.briefContract.niche, "gardening-home");
  assert.equal(
    gardenJson.packet.externalLinks.some((l: { url: string }) =>
      /developers\.google\.com\/search/i.test(l.url),
    ),
    false,
  );
});
