import assert from "node:assert/strict";
import test from "node:test";
import {
  csvBlockToMarkdownTable,
  lintSectionMarkdown,
  rescueRawCsvParagraph,
} from "./markdown-linter";
import { createGenerationHandler } from "./generation.server";

test("rescues Screenshot 1 smashed 8-column performance CSV into clean transposed Markdown table", () => {
  const input = [
    "**Input schema for AI performance analysis**:",
    "",
    'url, lcp_28d_avg, fid_28d_avg, cls_28d_avg, dom_size, total_js_size, request_count, cache_control_headers https://example.com/product/123, 3.8, 220, 0.18, 1450, 145KB, 42, "max-age=604800"',
  ].join("\n");

  const result = lintSectionMarkdown(input, {
    niche: "seo-marketing",
    topic: "AI SEO audit workflow",
  });

  assert.ok(result.markdown.includes("| Field | Example Value |"));
  assert.ok(result.markdown.includes("| url | https://example.com/product/123 |"));
  assert.ok(result.markdown.includes("| `lcp_28d_avg` | 3.8 |"));
  assert.ok(result.markdown.includes("| `cache_control_headers` | max-age=604800 |"));
});

test("rescues Screenshot 2 smashed 9-column change-log CSV (with quoted comma currency) into clean Markdown table", () => {
  const rawPara =
    'Date,Page URL,Change Description,Pre-Change CTR,Post-Change CTR,Pre-Change Position,Post-Change Position,Core Web Vitals Score Change,Traffic Impact 2026-04-01,/products/eco-shoes,Added product video schema,3.2%,4.8%,12.4,9.7,0.5,"+$1,200/month"';

  const rescued = rescueRawCsvParagraph(rawPara);
  assert.ok(rescued, "Smashed 9-column CSV should be rescued");
  assert.ok(rescued!.includes("| Field | Example Value |"));
  assert.ok(rescued!.includes("| Date | 2026-04-01 |"));
  assert.ok(rescued!.includes("| Page URL | /products/eco-shoes |"));
  assert.ok(rescued!.includes("| Traffic Impact | +$1,200/month |"));
});

test("rescues Screenshot 3 standalone inline-backticked 12-column CSV header into clean inline column summary", () => {
  const raw =
    "`Page URL,Query,Impressions,Clicks,CTR,Position,Index Status,Core Web Vitals Pass,Schema Type,Traffic Potential Score,Implementation Effort,Priority Tier`";

  const rescued = rescueRawCsvParagraph(raw);
  assert.ok(rescued, "Backticked CSV header dump should be formatted cleanly");
  assert.ok(rescued!.startsWith("**Recommended columns:** `Page URL`, `Query`"));
  assert.ok(rescued!.endsWith("and `Priority Tier`."));
});

test("preserves genuine fenced JSON-LD & SQL code blocks in technical articles while converting fenced CSV blocks", () => {
  const input = [
    "Add valid JSON-LD markup:",
    "",
    "```json",
    '{"@context":"https://schema.org","@type":"Article"}',
    "```",
    "",
    "Track key metrics:",
    "",
    "```csv",
    "Metric,Target,Action",
    "LCP,< 2.5s,Optimize hero image",
    "CLS,< 0.1,Reserve media dimensions",
    "```",
  ].join("\n");

  const result = lintSectionMarkdown(input, {
    niche: "seo-marketing",
    topic: "Structured data JSON-LD audit",
  });

  assert.ok(
    result.markdown.includes('```json\n{"@context":"https://schema.org","@type":"Article"}\n```'),
    "Genuine JSON-LD fenced code block must remain intact",
  );
  assert.ok(
    result.markdown.includes("| Metric | Target | Action |"),
    "Fenced CSV block must be upgraded into a clean Markdown table even in seo-marketing",
  );
  assert.equal(result.markdown.includes("```csv"), false);
});

test("tightens oversized 7-paragraph closing section with lists/CSVs down to 2–3 crisp prose paragraphs while preserving CTA", () => {
  const bloatedClosing = [
    "Implementing your AI SEO audit requires translating automated findings into measurable priorities aligned with search intent and business outcomes. Start small with your highest-impact pages before expanding site-wide.",
    "",
    "- **Google Search Console Performance report**: export six months of queries, impressions, clicks, and CTR.",
    "- **Index Coverage report**: isolate crawl errors and excluded pages.",
    "",
    "`Page URL,Query,Impressions,Clicks,CTR,Position,Index Status,Core Web Vitals Pass,Schema Type`",
    "",
    "A practical worked example helps clarify the mechanics. Imagine auditing a mid-sized e-commerce site selling outdoor gear where a category page ranks at position 22 with 12,000 impressions and a 1.1% CTR.",
    "",
    "In contrast, a blog post at position 45 with 2,500 impressions requires rebuilding internal linking architecture over the next quarterly sprint cycle.",
    "",
    "A common pitfall here is treating all low-position pages equally without weighting commercial intent against impression volume and click-through potential.",
    "",
    "Once the master backlog is sorted, review priority fixes every 90 days or after major search updates. When you are ready to turn these findings into publish-ready pages faster, explore [our AI Content Writer studio](https://doitwithai.tools/ai-content-writer) to streamline your next editorial sprint.",
  ].join("\n");

  const linted = lintSectionMarkdown(bloatedClosing, {
    niche: "seo-marketing",
    topic: "AI SEO audit workflow",
    isLastSection: true,
  });

  const paragraphs = linted.markdown.split(/\n{2,}/).filter(Boolean);
  assert.ok(paragraphs.length >= 2 && paragraphs.length <= 3, `Expected 2–3 paragraphs, got ${paragraphs.length}`);
  assert.equal(linted.markdown.includes("Page URL,Query"), false, "Closing section must strip CSV dumps");
  assert.equal(linted.markdown.includes("- **Google Search Console"), false, "Closing section must strip bullet lists");
  assert.equal(linted.markdown.includes("Imagine auditing a mid-sized"), false, "Closing section must drop worked examples");
  assert.ok(
    linted.markdown.includes("[our AI Content Writer studio](https://doitwithai.tools/ai-content-writer)"),
    "Closing section MUST preserve the clickable conversion CTA intact",
  );
});

test("generation handler sends dedicated conflict-free closing prompt with capped max_output_tokens on last section", async () => {
  let capturedSystem = "";
  let capturedMaxTokens = 0;

  const handler = createGenerationHandler({
    configured: () => true,
    limit: async () => ({ allowed: true, retryAfterSeconds: 0, release: async () => {} }) as never,
    generate: () =>
      ({
        generate: async (req: { max_output_tokens?: number; input?: Array<{ role: string; content: string }> }) => {
          capturedMaxTokens = req.max_output_tokens || 0;
          capturedSystem = req.input?.find((m) => m.role === "system")?.content || "";
          return {
            provider: "test-mock",
            output_parsed: {
              bodyMarkdown:
                "Turning an AI SEO audit into steady organic growth comes down to disciplined prioritization rather than running endless one-off scans. Focus your first sprint on the high-impression pages where technical fixes and clearer search intent unlock immediate gains.\n\nRevisit your core performance metrics every quarter so your backlog adapts as search layouts evolve. When you are ready to ship optimized articles faster, try [our AI content workflow](https://doitwithai.tools/ai-content-writer) to put these audit findings into action.",
            },
          };
        },
      }) as never,
  });

  const req = new Request("https://writer.internal/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      operation: "section",
      requestId: "req_closing_prompt_test_01",
      keyword: "ai seo audit workflow",
      brief: "Streamlining Your AI SEO Audit Workflow",
      websiteUrl: "https://doitwithai.tools",
      outline: [
        { heading: "Preparing Your AI SEO Audit Foundation", subheadings: ["Scope"] },
        { heading: "Technical SEO Audit with AI Assistance", subheadings: ["Crawling"] },
        { heading: "Next Steps for Implementing Your AI SEO Audit", subheadings: [] },
      ],
      priorSections: [
        { heading: "Preparing Your AI SEO Audit Foundation", openingSentence: "Start by mapping...", summary: "Scope" },
        { heading: "Technical SEO Audit with AI Assistance", openingSentence: "Export Index Coverage...", summary: "Technical" },
      ],
      section: {
        heading: "Next Steps for Implementing Your AI SEO Audit",
        subheadings: [],
        words: 150,
      },
      sectionAssetDirective: "Include concrete exact input schemas (CSV column names).",
    }),
  });

  const res = await handler(req);
  assert.equal(res.status, 200);
  assert.equal(capturedMaxTokens, 420, "Closing section must cap max_output_tokens at 420");
  assert.ok(capturedSystem.includes("Write ONLY the concise closing section body"));
  assert.equal(
    capturedSystem.includes("Practical Section Asset Requirement"),
    false,
    "Closing section must NEVER receive conflicting body-section asset directives",
  );
  assert.equal(
    capturedSystem.includes("realistic worked examples + counterexamples"),
    false,
    "Closing section must NEVER receive body-section worked-example instructions",
  );
});

test("csvBlockToMarkdownTable transposes wide 6-column 1-row CSV cleanly without horizontal overflow", () => {
  const csv = "col_a,col_b,col_c,col_d,col_e,col_f\n1,2,3,4,5,6";
  const table = csvBlockToMarkdownTable(csv);
  assert.ok(table);
  assert.ok(table!.includes("| Field | Example Value |"));
  assert.ok(table!.includes("| `col_a` | 1 |"));
  assert.ok(table!.includes("| `col_f` | 6 |"));
});
