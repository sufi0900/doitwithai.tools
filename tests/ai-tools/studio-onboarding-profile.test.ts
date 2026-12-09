import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { isObsoleteOnboardingKeyword, sanitizeSiteNiche } from "../../lib/studio/brand-dna-cleaner";
import { runCombinedSiteSnapshot } from "../../lib/studio/site-snapshot.server";
import { extractHomepageProfileSignals, sampleSitemapTopics } from "../../lib/studio/site-profile";

const toolsUrl = "https://doitwithai.tools";
const websiteHtml = `
  <title>Join our newsletter | Do It With AI Tools</title>
  <meta name="description" content="Use AI tools for SEO research, technical SEO and content writing.">
  <script type="application/ld+json">
    {"@graph":[{"@type":"WebSite","name":"Do It With AI Tools","description":"AI SEO and content writing tools for small teams."}]}
  </script>
  <header><nav><h1>718-576-1641</h1></nav></header>
  <main>
    <div class="newsletterSignup"><h1>Join our newsletter</h1><p>Boilerplate preview text.</p></div>
    <div id="cookie-banner"><h2>Cookie settings</h2></div>
    <aside><h2>Demo widget</h2></aside>
    <dialog><h2>Popup headline</h2></dialog>
    <h1>AI tools for SEO and content</h1>
    <h2>Technical SEO audits</h2>
    <p>Run schema validation and research writing topics.</p>
    <form><h2>Special signup</h2></form>
  </main>
  <footer><h2>Footer navigation</h2></footer>
`;
const paths = [
  "/tools/meta-title-generator",
  "/tools/keyword-density-checker",
  "/tools/schema-markup-validator",
  "/tools/robots-txt-generator",
  "/tools/internal-link-finder",
  "/blog/content-audit-workflow",
  "/blog/keyword-research-for-small-teams",
  "/ai-seo/technical-seo-basics",
  "/blog/join-our-newsletter",
  "https://external.test/services/pest-control",
];
const asSitemap = (origin: string, urls: string[]) =>
  `<urlset>${urls.map((url) => `<url><loc>${url.startsWith("/") ? origin + url : url}</loc></url>`).join("")}</urlset>`;

test("rejects boilerplate, phone numbers and raw domains as site niches", () => {
  for (const invalid of ["Join our newsletter", "718-576-1641", "(718) 576-1641", "Subscribe", "Sign-Up for Tools", "Cookie settings", "Login", "Contact us", "Menu", "https://example.com", "example.com SEO tools."]) {
    assert.equal(sanitizeSiteNiche(invalid), "", invalid);
  }
  assert.equal(sanitizeSiteNiche("AI tools for SEO and content"), "AI tools for SEO and content");
});

test("keeps main content and schema while removing CTA widgets from homepage evidence", () => {
  const evidence = extractHomepageProfileSignals(load(websiteHtml));
  assert.deepEqual(evidence.headings, ["AI tools for SEO and content", "Technical SEO audits"]);
  assert.equal(evidence.organizations[0]?.name, "Do It With AI Tools");
  assert.match(evidence.bodyExcerpt, /Technical SEO audits Run schema validation/i);
  assert.doesNotMatch(evidence.bodyExcerpt, /newsletter|cookie|signup|popup|widget|footer|718-576/i);
});

test("balances sitemap evidence across tools, blog, services and categories", () => {
  const tools = Array.from({ length: 40 }, (_, index) => ({ url: `${toolsUrl}/tools/seo-tool-${index}`, title: `SEO Tool ${index}` }));
  const other = ["/blog/search-intent-research", "/services/content-audits", "/categories/internal-linking"];
  const sample = sampleSitemapTopics([...tools, ...other.map((path) => ({ url: toolsUrl + path, title: "" }))]);
  assert.equal(sample.length, 30);
  assert.deepEqual(sample.slice(0, 4).map(({kind}) => kind), ["tools", "blog", "services", "categories"]);
});

test("onboarding fallback keeps SaaS and rug cleaning profiles grounded in their own websites", async (t) => {
  const rugUrl = "https://brooklynarearugcleaning.com";
  t.mock.method(globalThis, "fetch", async (input: string) => {
    const url = new URL(input);
    if (url.pathname === "/sitemap.xml") {
      return new Response(url.origin === toolsUrl
        ? asSitemap(toolsUrl, paths)
        : asSitemap(rugUrl, ["/services/area-rug-cleaning", "/services/wool-rug-restoration"]));
    }
    if (url.pathname === "/") {
      return new Response(url.origin === toolsUrl ? websiteHtml
        : '<title>Brooklyn Area Rug Cleaning</title><header><h1>718-576-1641</h1></header><main><h2>Area Rug Cleaning</h2><p>Wool rug restoration and area rug cleaning services.</p></main>');
    }
    return new Response("", { status: 404 });
  });

  const result = await runCombinedSiteSnapshot({ url: toolsUrl, niche: "Join our newsletter" });
  assert.equal(result.topicSeed, "AI tools for SEO and content");
  assert.equal(result.siteName, "Do It With AI Tools");
  assert.equal(result.businessModel, "saas_tools");
  assert.equal(result.snapshot.businessModel, "saas_tools");
  assert.ok(result.sitemapUrls.every(({ url }) => url.startsWith(toolsUrl)));
  assert.ok(result.seedKeywords.length >= 6 && result.seedKeywords.length <= 10);
  assert.ok(result.seedKeywords.every((row) => row.cannibalizationStatus === "optimize-existing" &&
    row.existingOverlapUrl && row.kdEstimate === undefined &&
    !/maintenance tips|cost guide|diy vs professional|newsletter/i.test(row.keyword)));
  assert.ok(result.seedKeywords.some(({ keyword }) => keyword.includes("schema markup")));
  const rug = await runCombinedSiteSnapshot({ url: rugUrl, niche: "718-576-1641" });
  assert.equal(rug.businessModel, "local_service");
  assert.equal(rug.topicSeed, "area rug cleaning services");
  assert.ok(rug.seedKeywords.some(({ keyword }) => keyword.includes("wool rug restoration")));
});

test("refresh only replaces unused rows from the retired starter generator", () => {
  const row = { keyword: "join our newsletter maintenance tips", clusterName: "Care & Maintenance", status: "backlog" };
  assert.equal(isObsoleteOnboardingKeyword(row), true);
  assert.equal(isObsoleteOnboardingKeyword({ ...row, status: "planned" }), false);
  assert.equal(isObsoleteOnboardingKeyword({ ...row, articleProjectId: "article-1" }), false);
  assert.equal(isObsoleteOnboardingKeyword({ ...row, clusterName: "Manual ideas" }), false);
});

test("the structured discovery call seeds six real ideas and rejects overlap and bad model labels", async (t) => {
  const previousKey = process.env.STUDIO_GEMINI_API_KEY;
  process.env.STUDIO_GEMINI_API_KEY = "fixture-studio-key";
  t.after(() => {
    if (previousKey === undefined) delete process.env.STUDIO_GEMINI_API_KEY;
    else process.env.STUDIO_GEMINI_API_KEY = previousKey;
  });

  let modelCalls = 0;
  const ideas = [
    "compare search intent tools", "automate on page audits", "article outline automation",
    "canonical tags for paginated archives", "faq schema testing", "anchor text mapping spreadsheet",
    "meta title generator", "join our newsletter tips",
  ].map((keyword) => ({
    keyword,
    clusterName: "SEO Workflows",
    intent: "informational",
    funnelStage: "tofu",
    kdEstimate: 25,
    suggestedTitle: `A practical guide to ${keyword}`,
    suggestedSlug: keyword === "meta title generator" ? "different-article-slug" : keyword.replaceAll(" ", "-"),
    articleAngle: "Cover a workflow using the site's existing SEO tools.",
  }));

  t.mock.method(globalThis, "fetch", async (input: string, init?: RequestInit) => {
    const url = new URL(input);
    if (url.hostname === "generativelanguage.googleapis.com") {
      modelCalls += 1;
      const request = JSON.parse(String(init?.body));
      const context = JSON.parse(request.contents[0].parts[0].text);
      assert.equal(context.brandDna.businessModel, "saas_tools");
      assert.ok(context.sitemapSample.some((page: { kind: string }) => page.kind === "blog"));
      assert.ok(context.sitemapSample.some((page: { kind: string }) => page.kind === "tools"));
      assert.equal(context.organizations[0]?.name, "Do It With AI Tools");
      assert.deepEqual(context.alreadySavedKeywords, ["previously saved search query"]);
      assert.doesNotMatch(context.bodyExcerpt, /newsletter|cookie/i);
      return Response.json({
        candidates: [{ finishReason: "STOP", content: { parts: [{
          text: JSON.stringify({
            coreOfferSummary: "Browser tools for common SEO and content workflows.",
            businessModel: "saas_tools",
            detectedNiche: "Join our newsletter",
            detectedAudience: "Content teams and solo SEO practitioners",
            contentPillars: ["Technical SEO", "Content workflows"],
            ideas,
          }),
        }] } }],
      });
    }
    if (url.pathname === "/sitemap.xml") {
      return new Response(asSitemap(toolsUrl, [...paths, "/tools/meta-title-generator"]));
    }
    if (url.origin === toolsUrl && url.pathname === "/") return new Response(websiteHtml);
    return new Response("", { status: 404 });
  });

  const result = await runCombinedSiteSnapshot({
    url: toolsUrl,
    existingKeywords: ["previously saved search query"],
  });
  assert.equal(modelCalls, 1);
  assert.equal(result.topicSeed, "AI tools for SEO and content");
  assert.equal(result.detectedAudience, "Content teams and solo SEO practitioners");
  assert.deepEqual(result.detectedContentPillars, ["Technical SEO", "Content workflows"]);
  assert.equal(result.seedKeywords.length, 6);
  assert.ok(result.seedKeywords.every((row) => row.cannibalizationStatus === "clear"));
  assert.ok(!result.seedKeywords.some((row) => /newsletter|meta title generator/.test(row.keyword)));
});
