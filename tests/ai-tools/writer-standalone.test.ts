import assert from "node:assert/strict";
import test from "node:test";
import { NextRequest } from "next/server";
import { createStandalonePreviewHandler } from "../../features/writer-workspace/standalone-preview.server";
import { requireWriterAccount } from "../../features/writer-workspace/writer-auth.server";
import { standaloneWriterUrl } from "../../features/writer-workspace/standalone";

function request(topic: unknown) {
  return new NextRequest("https://writer.example/api/writer-workspace/preview", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic }),
  });
}

test("preview validates input and enforces its own quota before searching", async () => {
  let limited = 0;
  const handler = createStandalonePreviewHandler({
    limit: async () => { limited++; return false; },
    search: async () => assert.fail("A rejected preview must not use a search provider."),
  });
  assert.equal((await handler(request("x".repeat(121)))).status, 400);
  assert.equal(limited, 0);
  const denied = await handler(request("A practical writing workflow"));
  assert.equal(denied.status, 429);
  assert.equal(denied.headers.get("Retry-After"), "60");
  assert.equal(limited, 1);
});

test("an unavailable limiter serves a useful topic-only outline without searching", async () => {
  const handler = createStandalonePreviewHandler({
    limit: async () => { throw new Error("Unavailable"); },
    search: async () => assert.fail("No provider traffic is allowed without a limiter."),
  });
  const response = await handler(request("  Content   briefs  "));
  const { preview } = await response.json();
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  assert.equal(preview.topic, "Content briefs");
  assert.equal(preview.research.researchMode, "brief-only");
  assert.deepEqual(preview.research.externalLinks, []);
  assert.ok(preview.outline.length >= 3);
});

test("grounded preview carries search sources and questions without connecting a website", async () => {
  const handler = createStandalonePreviewHandler({
    limit: async () => true,
    search: async ({ query }) => ({
      provider: "serper",
      searchQueries: [query],
      groundedSummary: "People Also Ask:\n- What belongs in a content brief?: Guidance",
      groundedSources: [{ url: "https://example.com/guide", title: "Writing guide", snippet: "Start with the audience." }],
      peopleAlsoAsk: ["What belongs in a content brief?"],
    }),
    sample: async (urls) => {
      assert.deepEqual(urls, ["https://example.com/guide"]);
      return {
        targetWordsMin: 800, targetWordsMax: 1600,
        targetH2Min: 3, targetH2Max: 5,
        targetParagraphsMin: 10, targetParagraphsMax: 25,
        targetImagesMin: 2, targetImagesMax: 4,
        analyzedPages: [{ url: urls[0], title: "Writing guide", wordCount: 950, h2Headings: ["Start with the audience"] }],
      };
    },
  });
  const { preview } = await (await handler(request("Content briefs"))).json();
  assert.equal(preview.research.researchMode, "live-serp-api");
  assert.equal(preview.research.externalLinks[0].url, "https://example.com/guide");
  assert.deepEqual(preview.research.internalLinks, []);
  assert.deepEqual(preview.research.observedQuestions, ["What belongs in a content brief?"]);
  assert.deepEqual(preview.research.competitorBenchmarks.analyzedPages[0].h2Headings, ["Start with the audience"]);
  assert.ok(preview.outline.includes("What belongs in a content brief?"));
  assert.equal(new URL(standaloneWriterUrl("A & B"), "https://writer.example").searchParams.get("topic"), "A & B");
});

test("public references are labeled separately when search returns no usable sources", async () => {
  const handler = createStandalonePreviewHandler({
    limit: async () => true,
    search: async () => ({ provider: "none", searchQueries: [], groundedSummary: "", groundedSources: [] }),
    references: async () => ({
      links: [{ url: "https://example.com/guide", title: "Content planning", sourceKind: "external" }],
      snippets: [],
      warnings: [],
    }),
  });
  const { preview } = await (await handler(request("Content briefs"))).json();
  assert.equal(preview.research.researchMode, "public-reference");
  assert.equal(preview.research.externalLinks[0].url, "https://example.com/guide");
  assert.deepEqual(preview.research.searchQueriesUsed, []);
  assert.equal(preview.research.groundedSummary, undefined);
});

test("generation and full research handlers cannot be reached without an account token", async () => {
  const handler = requireWriterAccount(async () => assert.fail("Anonymous request reached the paid handler."));
  const response = await handler(request("A practical writing workflow"));
  assert.equal(response.status, 401);
});
