import test from "node:test";
import assert from "node:assert/strict";
import {
  sanitizeInvalidInternalLinks,
  validateArticleInternalLinks,
} from "../../features/writer-workspace/internal-linking-verify.server";

test("validateArticleInternalLinks flags raw homepage tagline anchors, self-links, duplicates & hallucinated URLs", () => {
  const markdown = `
Practitioners can [Put AI to work on your SEO and content](https://doitwithai.tools/) by mapping entities.
Next, review [semantic topical authority](https://doitwithai.tools/ai-seo/topical-authority-guide) for structure.
Avoid linking to [this same article](https://doitwithai.tools/ai-seo/topical-map-using-ai) or [a fake page](https://doitwithai.tools/ai-seo/does-not-exist).
Also avoid repeating [topical authority](https://doitwithai.tools/ai-seo/topical-authority-guide) twice.
`;

  const report = validateArticleInternalLinks({
    markdown,
    siteOrigin: "https://doitwithai.tools",
    currentArticleUrl: "https://doitwithai.tools/ai-seo/topical-map-using-ai",
    allowedUrls: [
      "https://doitwithai.tools/",
      "https://doitwithai.tools/ai-seo/topical-authority-guide",
      "https://doitwithai.tools/ai-seo/topical-map-using-ai",
    ],
  });

  const codes = report.items.map((i) => i.issueCode).filter(Boolean);
  assert.ok(codes.includes("homepage_tagline_anchor"), "Must flag raw homepage H1 tagline anchor");
  assert.ok(codes.includes("self_link"), "Must flag self-link");
  assert.ok(codes.includes("unverified_internal_url"), "Must flag hallucinated same-site URL");
  assert.ok(codes.includes("duplicate_destination"), "Must flag duplicate canonical URL");
  assert.equal(report.passedQualityGate, false);

  const sanitized = sanitizeInvalidInternalLinks(markdown, report);
  assert.ok(!sanitized.includes("does-not-exist"), "Hallucinated URL must be stripped");
  assert.ok(sanitized.includes("a fake page"), "Surrounding prose must be preserved");
  assert.ok(sanitized.includes("topical-authority-guide"), "Valid blog link must remain intact");
});

test("validateArticleInternalLinks flags repetitive 'using this tool' lead-ins and passes clean natural links", () => {
  const cleanMd = `
Before grouping queries, run the [search intent checker](https://doitwithai.tools/tools/search-intent-checker) to split mixed SERPs.
For deeper entity modeling, see our guide to [semantic topical authority](https://doitwithai.tools/ai-seo/topical-authority-guide).
`;
  const cleanReport = validateArticleInternalLinks({
    markdown: cleanMd,
    siteOrigin: "https://doitwithai.tools",
    allowedUrls: [
      "https://doitwithai.tools/tools/search-intent-checker",
      "https://doitwithai.tools/ai-seo/topical-authority-guide",
    ],
  });
  assert.equal(cleanReport.issueCount, 0);
  assert.equal(cleanReport.passedQualityGate, true);
  assert.equal(cleanReport.score, 100);

  const repetitiveMd = `
Start by auditing pages using this tool [intent checker](https://doitwithai.tools/tools/search-intent-checker).
Then cluster terms using this tool [keyword clusterer](https://doitwithai.tools/tools/keyword-clustering-tool).
`;
  const repReport = validateArticleInternalLinks({
    markdown: repetitiveMd,
    siteOrigin: "https://doitwithai.tools",
  });
  assert.ok(
    repReport.items.some((i) => i.issueCode === "repetitive_lead_in"),
    "Must flag repeated 'using this tool' lead-ins",
  );
});
