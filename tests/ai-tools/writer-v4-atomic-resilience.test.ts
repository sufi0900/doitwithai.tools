import test from "node:test";
import assert from "node:assert/strict";
import {
  getCachedDomainResearch,
  getCachedTopicSearch,
  isModelInCooldown,
  markModelCooldown,
  setCachedDomainResearch,
  setCachedTopicSearch,
  withHardTimeout,
} from "../../lib/studio/writer-kv-resilience.server";
import { writerProgress } from "../../features/writer-workspace/background-writer";
import { createAtomicResearchHandler } from "../../features/writer-workspace/research-atomic.server";
import type { Project } from "../../features/writer-workspace/types";

function createMockKv() {
  const store = new Map<string, string>();
  return {
    store,
    get: async (key: string) => store.get(key) ?? null,
    put: async (key: string, value: string) => {
      store.set(key, value);
    },
    delete: async (key: string) => {
      store.delete(key);
    },
  };
}

function makeMinimalProject(sectionCount = 4, writtenCount = 0): Project {
  const sections = Array.from({ length: sectionCount }, (_, i) => ({
    id: `sec-${i + 1}`,
    h2Text: `Section ${i + 1}`,
    targetWordCount: 300,
    bodyMarkdown: i < writtenCount ? "Written body content with real facts and examples." : "",
    subHeadings: [],
    infographicConfig: { nodes: [] },
  }));
  return {
    projectId: "proj-v4-test",
    projectTitle: "Topical Map Guide",
    brandSiteUrl: "https://doitwithai.tools",
    rawUserBriefOrSourceText: "Write a complete guide on building a topical map using AI.",
    customUserInstructions: "",
    keywordCluster: {
      primaryKeyword: "topical map using ai",
      secondaryKeywords: [],
      lsiEntities: [],
      targetAudience: "SEO teams",
      toneOfVoice: "Clear and practical",
    },
    metaPack: {
      h1Title: "How to Build a Complete Topical Map Using AI",
      metaTitle: "",
      metaDescription: "",
      urlSlug: "topical-map-using-ai",
      aeoDirectAnswer50Words: "",
    },
    internalLinks: [],
    sections,
  } as unknown as Project;
}

test("KV circuit breaker marks and detects model cooldowns across L1 and KV", async () => {
  const kv = createMockKv();
  const model = "gemini-test-cooldown-v4";
  assert.equal(await isModelInCooldown("gemini", model, kv), false);
  await markModelCooldown("gemini", model, "HTTP_429", 90, kv);
  assert.equal(await isModelInCooldown("gemini", model, kv), true);
  assert.ok(kv.store.size >= 1, "Expected cooldown entry persisted to KV");
});

test("Domain and topic KV caches round-trip public metadata cleanly", async () => {
  const kv = createMockKv();
  await setCachedDomainResearch(
    "https://doitwithai.tools/blog",
    {
      origin: "https://doitwithai.tools",
      links: [{ url: "https://doitwithai.tools/tools", title: "AI Tools" }],
      warnings: [],
      cachedAt: new Date().toISOString(),
    },
    kv,
  );
  const domainHit = await getCachedDomainResearch<{ url: string; title: string }>(
    "https://doitwithai.tools/",
    kv,
  );
  assert.equal(domainHit?.origin, "https://doitwithai.tools");
  assert.equal(domainHit?.links.length, 1);

  await setCachedTopicSearch(
    "Topical Map Using AI",
    "English",
    {
      groundedResult: { provider: "gemini-google-search", groundedSources: [] },
      webResult: { links: [], snippets: [], warnings: [] },
      cachedAt: new Date().toISOString(),
    },
    kv,
  );
  const topicHit = await getCachedTopicSearch("  topical map   using ai ", "english", kv);
  assert.ok(topicHit, "Expected normalized keyword+language cache hit");
});

test("withHardTimeout rejects promptly when an async operation hangs", async () => {
  const never = new Promise<string>(() => {});
  await assert.rejects(
    () => withHardTimeout(never, 40, "workers-ai-image"),
    /workers-ai-image timed out after 40ms/,
  );
});

test("writerProgress preserves legacy milestones and supports granular V4 subSteps", () => {
  const proj = makeMinimalProject(4, 2);
  // Legacy callers (without subStep) remain 100% backward compatible
  assert.equal(writerProgress(proj, "research"), 1);
  assert.equal(writerProgress(proj, "outline"), 15);
  assert.equal(writerProgress(proj, "draft"), 60);
  assert.equal(writerProgress(proj, "review"), 92);
  assert.equal(writerProgress(proj, "review", true), 100);

  // V4 granular subSteps progress monotonically
  assert.equal(writerProgress(proj, "research", false, "brief_policy"), 4);
  assert.equal(writerProgress(proj, "research", false, "internal_links"), 10);
  assert.equal(writerProgress(proj, "research", false, "web_research"), 16);
  assert.equal(writerProgress(proj, "research", false, "keyword_intent"), 22);
  assert.equal(writerProgress(proj, "outline", false, "serp_outline"), 26);
  assert.equal(writerProgress(proj, "outline", false, "featured_image"), 29);
});

test("createAtomicResearchHandler completes brief_policy and falls back gracefully if keyword_intent LLM fails", async () => {
  const kv = createMockKv();
  const handler = createAtomicResearchHandler({
    kv,
    configured: () => true,
    limit: async () => ({ allowed: true, remaining: 100, retryAfterSeconds: 0 }),
    generate: (() => ({
      generate: async () => {
        throw new Error("STUDIO_GEMINI_HTTP_429_gemini-flash-lite-latest");
      },
    })) as any,
  });

  const briefReq = new Request("https://writer.internal/api/writer-workspace/research-atomic", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      requestId: "req-atomic-brief-01",
      stage: "brief_policy",
      brief: "Write a complete guide on building a topical map using AI.",
      keyword: "topical map using ai",
    }),
  });
  const briefRes = await handler(briefReq);
  assert.equal(briefRes.status, 200);
  const briefJson = (await briefRes.json()) as { ok: boolean; packet: { briefContract?: unknown } };
  assert.equal(briefJson.ok, true);
  assert.ok(briefJson.packet.briefContract, "Expected briefContract on brief_policy stage");

  const kwReq = new Request("https://writer.internal/api/writer-workspace/research-atomic", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      requestId: "req-atomic-kw-02",
      stage: "keyword_intent",
      existingPacket: briefJson.packet,
      brief: "Write a complete guide on building a topical map using AI.",
      keyword: "topical map using ai",
    }),
  });
  const kwRes = await handler(kwReq);
  assert.equal(kwRes.status, 200);
  const kwJson = (await kwRes.json()) as { ok: boolean; provider: string; packet: { secondaryKeywords: string[] } };
  assert.equal(kwJson.ok, true);
  assert.equal(kwJson.provider, "deterministic-fallback");
  assert.ok(kwJson.packet.secondaryKeywords.length >= 2);
});
