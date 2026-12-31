import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { NextRequest } from "next/server";
import { GET as getGlossaryPdf } from "../../app/digital-marketing-ai-glossary/pdf/route";
import {
  ALL_GLOSSARY_TERMS,
  GLOSSARY_CANONICAL_PATH,
  GLOSSARY_CANONICAL_URL,
  GLOSSARY_CATEGORIES,
  GLOSSARY_FAQS,
  GLOSSARY_PDF_FILENAME,
  GLOSSARY_PDF_PATH,
  GLOSSARY_PDF_PUBLIC_FILE,
  GLOSSARY_STATS,
  GLOSSARY_TERM_MAP,
  MODEL_FAMILIES_SNAPSHOT,
  OUTLOOK_2027_TRENDS,
  PRIMARY_SOURCES,
  ROADMAP_12_WEEKS,
  SKILLS_MATRIX_2027,
  TOP_20_BEGINNER_TERMS,
} from "../../lib/glossary";

const VERIFIED_NON_TOOL_ROUTES = new Set([
  "/ai-seo",
  "/ai-seo/what-is-ai-seo",
  "/ai-seo/how-to-choose-ai-content-writer",
  "/ai-seo/check-google-keyword-rankings",
  "/ai-seo/what-to-do-after-keyword-research",
  "/ai-seo/meta-title",
  "/ai-seo/meta-description",
  "/ai-seo/h1-heading",
  "/ai-content-writer",
  "/case-studies/ai-search-readiness-benchmark",
  "/prompts",
  "/prompts/ai-search-aeo-geo-visibility-prompts",
  "/prompts/keyword-research-prompts",
  "/prompts/on-page-seo-content-writing-prompts",
  "/prompts/topic-clustering-topical-authority-prompts",
  "/prompts/technical-seo-audit-schema-prompts",
  "/features",
  "/studio",
  "/do-it-ai",
  "/privacy",
]);

function loadLiveToolPaths(): Set<string> {
  const registryPath = path.join(
    process.cwd(),
    "features",
    "tool-catalog",
    "registry.json",
  );
  const raw = JSON.parse(fs.readFileSync(registryPath, "utf8")) as {
    tools: Array<{ slug: string; path?: string }>;
  };
  return new Set(raw.tools.map((tool) => tool.path || `/tools/${tool.slug}`));
}

test("glossary canonical constants match evergreen /digital-marketing-ai-glossary path", () => {
  assert.equal(GLOSSARY_CANONICAL_PATH, "/digital-marketing-ai-glossary");
  assert.equal(
    GLOSSARY_CANONICAL_URL,
    "https://doitwithai.tools/digital-marketing-ai-glossary",
  );
  assert.equal(GLOSSARY_PDF_PATH, "/digital-marketing-ai-glossary/pdf");
});

test("glossary has >= 260 unique high-signal terms across all 11 categories with zero duplicates", () => {
  assert.equal(GLOSSARY_CATEGORIES.length, 11);
  assert.ok(
    ALL_GLOSSARY_TERMS.length >= 260,
    `Expected at least 260 glossary terms, got ${ALL_GLOSSARY_TERMS.length}`,
  );
  assert.equal(GLOSSARY_STATS.totalTerms, ALL_GLOSSARY_TERMS.length);

  const seenSlugs = new Set<string>();
  const seenTerms = new Set<string>();
  const validCategories = new Set(GLOSSARY_CATEGORIES.map((c) => c.id));

  for (const entry of ALL_GLOSSARY_TERMS) {
    assert.match(entry.slug, /^[a-z0-9-]+$/, `Invalid slug: ${entry.slug}`);
    assert.ok(!seenSlugs.has(entry.slug), `Duplicate slug: ${entry.slug}`);
    seenSlugs.add(entry.slug);

    const normalizedName = entry.term.trim().toLowerCase();
    assert.ok(!seenTerms.has(normalizedName), `Duplicate term: ${entry.term}`);
    seenTerms.add(normalizedName);

    assert.ok(
      validCategories.has(entry.category),
      `Unknown category ${entry.category} on ${entry.slug}`,
    );
    assert.ok(entry.meaning.trim().length >= 25, `Short meaning on ${entry.slug}`);
    assert.ok(
      entry.whyItMatters.trim().length >= 25,
      `Short whyItMatters on ${entry.slug}`,
    );
  }

  for (const cat of GLOSSARY_CATEGORIES) {
    const count = ALL_GLOSSARY_TERMS.filter((t) => t.category === cat.id).length;
    assert.ok(count >= 15, `Category ${cat.id} has too few terms (${count})`);
  }
});

test("every relatedSlugs reference points to an existing term (zero dead anchors)", () => {
  const broken: string[] = [];
  for (const entry of ALL_GLOSSARY_TERMS) {
    for (const rel of entry.relatedSlugs || []) {
      if (!GLOSSARY_TERM_MAP[rel]) {
        broken.push(`${entry.slug} -> ${rel}`);
      }
      if (rel === entry.slug) {
        broken.push(`${entry.slug} -> self-reference`);
      }
    }
  }
  assert.deepEqual(broken, [], `Broken relatedSlugs:\n${broken.join("\n")}`);
});

test("every internalLink.href resolves to a verified live tool or public route", () => {
  const liveTools = loadLiveToolPaths();
  const invalidLinks: string[] = [];

  for (const entry of ALL_GLOSSARY_TERMS) {
    if (!entry.internalLink) continue;
    const href = entry.internalLink.href;
    const isVerified = liveTools.has(href) || VERIFIED_NON_TOOL_ROUTES.has(href);
    if (!isVerified) {
      invalidLinks.push(`${entry.slug} -> ${href}`);
    }
  }

  assert.deepEqual(
    invalidLinks,
    [],
    `Unverified internalLink targets:\n${invalidLinks.join("\n")}`,
  );
  assert.ok(
    GLOSSARY_STATS.linkedToolAndGuideCount >= 40,
    `Expected >= 40 contextual internal links, got ${GLOSSARY_STATS.linkedToolAndGuideCount}`,
  );
});

test("editorial accuracy rules and anti-filler guards pass", () => {
  // ChatGPT vs GPT distinction
  const gpt = GLOSSARY_TERM_MAP["gpt"];
  const chatgpt = GLOSSARY_TERM_MAP["chatgpt"];
  assert.ok(gpt && /Generative Pre-trained Transformer/i.test(gpt.fullForm));
  assert.ok(
    chatgpt && /product name/i.test(chatgpt.fullForm) && /Chat \+ GPT/i.test(chatgpt.fullForm),
  );

  // Honest Google Search Central boundaries (no overclaiming)
  const llmsTxt = GLOSSARY_TERM_MAP["llms-txt"];
  assert.ok(llmsTxt && /NOT require or use/i.test(llmsTxt.whyItMatters));

  const eeat = GLOSSARY_TERM_MAP["eeat"];
  assert.ok(eeat && /NOT a single numeric ranking score/i.test(eeat.whyItMatters));

  const webmcp = GLOSSARY_TERM_MAP["webmcp"];
  assert.ok(webmcp && /NOT a W3C standard/i.test(webmcp.meaning));

  // Zero Mailchimp-style legacy ad filler
  for (const banned of ["ad extensions", "ad network", "ad copy"]) {
    const found = ALL_GLOSSARY_TERMS.find(
      (t) => t.term.toLowerCase() === banned,
    );
    assert.equal(found, undefined, `Legacy filler term should not exist: ${banned}`);
  }

  // Supporting structured reference sections present
  assert.equal(TOP_20_BEGINNER_TERMS.length, 20);
  assert.equal(MODEL_FAMILIES_SNAPSHOT.length, 10);
  assert.equal(SKILLS_MATRIX_2027.length, 10);
  assert.equal(ROADMAP_12_WEEKS.length, 6);
  assert.equal(OUTLOOK_2027_TRENDS.length, 10);
  assert.ok(GLOSSARY_FAQS.length >= 8);
  assert.ok(PRIMARY_SOURCES.length >= 12);
});

test("generated 2027 glossary PDF exists and route handler serves canonical Link header", async () => {
  const diskPath = path.join(
    process.cwd(),
    "public",
    GLOSSARY_PDF_PUBLIC_FILE.replace(/^\/+/, ""),
  );
  assert.ok(fs.existsSync(diskPath), `Missing generated PDF at ${diskPath}`);
  const fileBuf = fs.readFileSync(diskPath);
  assert.ok(fileBuf.length > 100_000, `PDF unexpectedly small (${fileBuf.length} bytes)`);
  assert.ok(fileBuf.subarray(0, 5).toString("ascii").startsWith("%PDF-"));

  // Inline view request
  const inlineRes = await getGlossaryPdf(
    new NextRequest("https://doitwithai.tools/digital-marketing-ai-glossary/pdf"),
  );
  assert.equal(inlineRes.status, 200);
  assert.equal(inlineRes.headers.get("content-type"), "application/pdf");
  assert.equal(
    inlineRes.headers.get("content-disposition"),
    `inline; filename="${GLOSSARY_PDF_FILENAME}"`,
  );
  assert.equal(
    inlineRes.headers.get("link"),
    `<${GLOSSARY_CANONICAL_URL}>; rel="canonical"`,
  );
  assert.equal(inlineRes.headers.get("x-robots-tag"), "index, follow");

  const inlineBytes = Buffer.from(await inlineRes.arrayBuffer());
  assert.equal(inlineBytes.length, fileBuf.length);
  assert.ok(inlineBytes.subarray(0, 5).toString("ascii").startsWith("%PDF-"));

  // Attachment download request
  const downloadRes = await getGlossaryPdf(
    new NextRequest(
      "https://doitwithai.tools/digital-marketing-ai-glossary/pdf?download=1",
    ),
  );
  assert.equal(downloadRes.status, 200);
  assert.equal(
    downloadRes.headers.get("content-disposition"),
    `attachment; filename="${GLOSSARY_PDF_FILENAME}"`,
  );
});

test("all site-wide internal links targeting /digital-marketing-ai-glossary#... resolve to real DOM anchors", () => {
  const validAnchors = new Set<string>([
    "system-maps",
    "key-distinctions",
    "compare-llm-agent",
    "compare-api-mcp",
    "compare-seo-aeo-geo",
    "glossary-explorer",
    "model-snapshot",
    "skills-2027",
    "roadmap-2027",
    "outlook-2027",
    "download-pdf",
    "faq",
    ...GLOSSARY_CATEGORIES.map((c) => `category-${c.id}`),
    ...ALL_GLOSSARY_TERMS.map((t) => `term-${t.slug}`),
  ]);

  const filesToScan = [
    "features/tool-catalog/ToolResources.tsx",
    "app/prompts/[slug]/page.tsx",
    "app/case-studies/[slug]/page.tsx",
    "app/ai-content-writer/page.tsx",
    "features/articles/legacy/articles/howToChooseAiContentWriter.js",
    "features/articles/legacy/staticArticles.js",
  ];

  const brokenAnchors: string[] = [];
  let totalFragmentLinks = 0;

  for (const relFile of filesToScan) {
    const content = fs.readFileSync(path.join(process.cwd(), relFile), "utf8");
    const matches = content.matchAll(
      /\/digital-marketing-ai-glossary#([a-z0-9-]+)/g,
    );
    for (const match of matches) {
      totalFragmentLinks += 1;
      const anchor = match[1];
      if (!validAnchors.has(anchor)) {
        brokenAnchors.push(`${relFile} -> #${anchor}`);
      }
    }
  }

  assert.ok(
    totalFragmentLinks >= 20,
    `Expected >= 20 contextual glossary fragment links across templates/articles, found ${totalFragmentLinks}`,
  );
  assert.deepEqual(
    brokenAnchors,
    [],
    `Broken glossary fragment anchors:\n${brokenAnchors.join("\n")}`,
  );
});
