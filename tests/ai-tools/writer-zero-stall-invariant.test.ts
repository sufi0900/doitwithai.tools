import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createAtomicResearchHandler } from "../../features/writer-workspace/research-atomic.server";
import { createAtomicRunner } from "../../features/writer-workspace/writer-atomic-runner";
import { createWriterPipeline } from "../../features/writer-workspace/writer-pipeline";
import {
  blankProject,
  makeSection,
  setSectionBody,
  workspace,
} from "../../features/writer-workspace/model";
import {
  EVERGREEN_LOWEST_GEMINI_ALIAS,
  isModelInCooldown,
  markModelCooldown,
  withHardTimeout,
  wrapResilientGatewayClient,
} from "../../lib/studio/writer-kv-resilience.server";
import {
  executeStudioGroundedSearch,
  getStudioGroqKeys,
  getStudioOpenRouterKeys,
  isStudioAiConfigured,
  STUDIO_GROQ_DEFAULT_MODEL,
  STUDIO_GROQ_MODEL_CASCADE,
  STUDIO_OPENROUTER_DEFAULT_MODEL,
  STUDIO_OPENROUTER_MODEL_CASCADE,
} from "../../lib/studio/studio-llm-gateway.server";
import { appendWriterJobLog } from "../../features/writer-workspace/background-writer";

function createMockKv() {
  const store = new Map<string, string>();
  return {
    get: async (key: string) => store.get(key) ?? null,
    put: async (key: string, value: string) => {
      store.set(key, value);
    },
    delete: async (key: string) => {
      store.delete(key);
    },
  };
}

function makeAtomicRequest(stage: string, extra: Record<string, unknown> = {}) {
  return new Request("https://writer.internal/api/writer-workspace/research-atomic", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      requestId: `req-zero-stall-${stage}`,
      stage,
      brief: "Topic: How to Find Striking Distance Keywords in GSC\nKeyword: striking distance keywords",
      keyword: "striking distance keywords",
      websiteUrl: "https://doitwithai.tools",
      audience: "SEO specialists",
      language: "English",
      includeWebResearch: true,
      ...extra,
    }),
  });
}

test("internal_links resolves within timeout budget with ok:true when upstream fetch hangs or returns 500", async () => {
  const kv = createMockKv();
  const hangingHandler = createAtomicResearchHandler({
    kv,
    configured: () => false,
    limit: async () => ({ allowed: true, remaining: 50, retryAfterSeconds: 0 }),
    fetchPage: (async () => new Promise<never>(() => {})) as any,
    timeouts: { internalLinksMs: 60 },
  });

  const startedAt = Date.now();
  const res = await hangingHandler(makeAtomicRequest("internal_links"));
  const elapsedMs = Date.now() - startedAt;
  const json = (await res.json()) as {
    ok: boolean;
    provider: string;
    packet: { warnings: string[] };
  };

  assert.equal(res.status, 200);
  assert.equal(json.ok, true);
  assert.equal(json.provider, "graceful-fallback");
  assert.ok(elapsedMs < 1_000, `Expected < 1000ms, got ${elapsedMs}ms`);
  assert.ok(json.packet.warnings.some((w) => /timed out/i.test(w)));

  const error500Handler = createAtomicResearchHandler({
    kv: createMockKv(),
    configured: () => false,
    limit: async () => ({ allowed: true, remaining: 50, retryAfterSeconds: 0 }),
    fetchPage: (async () => ({
      ok: false,
      status: 500,
      url: "https://doitwithai.tools/sitemap.xml",
      text: "",
      headers: new Headers(),
    })) as any,
    timeouts: { internalLinksMs: 100 },
  });
  const res500 = await error500Handler(makeAtomicRequest("internal_links"));
  const json500 = (await res500.json()) as { ok: boolean };
  assert.equal(res500.status, 200);
  assert.equal(json500.ok, true);
});

test("web_research with hanging groundedSearch and 429/500 fetches resolves cleanly with ok:true", async () => {
  const handler = createAtomicResearchHandler({
    kv: createMockKv(),
    configured: () => false,
    limit: async () => ({ allowed: true, remaining: 50, retryAfterSeconds: 0 }),
    groundedSearch: async () => new Promise<never>(() => {}),
    fetchPage: (async () => {
      throw new Error("HTTP 429 Too Many Requests");
    }) as any,
    timeouts: { webResearchMs: 120, searchMs: 50, competitorInnerMs: 50 },
  });

  const startedAt = Date.now();
  const res = await handler(makeAtomicRequest("web_research"));
  const elapsedMs = Date.now() - startedAt;
  const json = (await res.json()) as {
    ok: boolean;
    packet: {
      competitorBenchmarks: { targetWordsMin: number };
      warnings: string[];
    };
  };

  assert.equal(res.status, 200);
  assert.equal(json.ok, true);
  assert.ok(elapsedMs < 1_000, `Expected < 1000ms, got ${elapsedMs}ms`);
  assert.ok(json.packet.competitorBenchmarks.targetWordsMin >= 900);
  assert.ok(json.packet.warnings.some((w) => /timed out/i.test(w)));
});

test("web_research preserves partial grounded sources when competitor scans hang past inner timeout", async () => {
  const handler = createAtomicResearchHandler({
    kv: createMockKv(),
    configured: () => false,
    limit: async () => ({ allowed: true, remaining: 50, retryAfterSeconds: 0 }),
    groundedSearch: async () => ({
      provider: "gemini-google-search",
      groundedSummary: "Google Search Console reveals striking distance queries ranking on page 2.",
      searchQueries: ["striking distance keywords gsc"],
      groundedSources: [
        {
          url: "https://developers.google.com/search/docs/monitor-debug/search-console-start",
          title: "Search Console Documentation",
          snippet: "Track impressions and average position in Google Search Console.",
        },
        {
          url: "https://ahrefs.com/blog/gsc-guide",
          title: "Competitor Post",
          snippet: "Should be filtered out as declared competitor.",
        },
      ],
      peopleAlsoAsk: ["How do I find striking distance keywords in GSC?"],
    }),
    fetchPage: (async () => new Promise<never>(() => {})) as any,
    timeouts: { webResearchMs: 600, searchMs: 150, competitorInnerMs: 50 },
  });

  const startedAt = Date.now();
  const res = await handler(
    makeAtomicRequest("web_research", {
      declaredCompetitorDomains: ["ahrefs.com"],
    }),
  );
  const elapsedMs = Date.now() - startedAt;
  const json = (await res.json()) as {
    ok: boolean;
    packet: {
      externalLinks: Array<{ url: string }>;
      warnings: string[];
      competitorBenchmarks: { analyzedPages: unknown[] };
    };
  };

  assert.equal(res.status, 200);
  assert.equal(json.ok, true);
  assert.ok(elapsedMs < 1_000, `Expected < 1000ms, got ${elapsedMs}ms`);
  assert.ok(
    json.packet.externalLinks.some((l) => l.url.includes("developers.google.com")),
    "Expected grounded non-competitor source to be preserved",
  );
  assert.equal(json.packet.competitorBenchmarks.analyzedPages.length, 0);
  assert.ok(json.packet.warnings.some((w) => /5s|timed out/i.test(w)));
});

test("writer-atomic-runner gracefully skips hanging or 429/500 research and featured_image steps", async () => {
  const stages: Array<"internal_links" | "web_research" | "keyword_intent"> = [
    "internal_links",
    "web_research",
    "keyword_intent",
  ];

  for (const stage of stages) {
    const project = blankProject();
    project.keywordCluster.primaryKeyword = "striking distance keywords";
    const store = {
      current: { current: project },
      update: (patch: any) => {
        store.current.current = typeof patch === "function" ? patch(store.current.current) : patch;
        return store.current.current;
      },
      save: async () => {},
    };

    const hangingRunner = createAtomicRunner(
      store,
      async () => new Promise<never>(() => {}),
      () => 1,
      { internal_links: 50, web_research: 50, keyword_intent: 50, featured_image: 50 },
    );

    const outHang = await hangingRunner.runResearchSubStep(stage, new AbortController(), 1);
    assert.equal(outHang.ok, true);
    assert.equal(outHang.provider, "graceful-skip");

    const errorRunner = createAtomicRunner(
      store,
      async () =>
        new Response(JSON.stringify({ error: "Rate limited" }), {
          status: 429,
          headers: { "Content-Type": "application/json" },
        }),
      () => 1,
      { internal_links: 50, web_research: 50, keyword_intent: 50, featured_image: 50 },
    );

    const out429 = await errorRunner.runResearchSubStep(stage, new AbortController(), 1);
    assert.equal(out429.ok, true);
    assert.equal(out429.provider, "graceful-skip");
  }

  // Hanging save during featured_image falls back without throwing
  const featuredProject = blankProject();
  featuredProject.keywordCluster.primaryKeyword = "striking distance keywords";
  const featuredStore = {
    current: { current: featuredProject },
    update: (patch: any) => {
      featuredStore.current.current =
        typeof patch === "function" ? patch(featuredStore.current.current) : patch;
      return featuredStore.current.current;
    },
    save: async () => new Promise<never>(() => {}),
  };
  const featuredRunner = createAtomicRunner(
    featuredStore,
    async () => new Response("{}", { status: 200 }),
    () => 1,
    { featured_image: 50 },
  );
  const featuredOk = await featuredRunner.runFeaturedImageStep(new AbortController(), 1);
  assert.equal(featuredOk, true);
  assert.ok(workspace(featuredStore.current.current).featuredBanner?.headline);
});

test("editorial_review handles upstream 429/500 and hanging timeout budget without halting", async () => {
  const project = blankProject();
  project.keywordCluster.primaryKeyword = "striking distance keywords";
  project.sections = [
    setSectionBody(
      makeSection({ heading: "How to Find Striking Distance Queries", subheadings: [], words: 250 }, 0),
      "Open Google Search Console and filter queries ranking in positions 8 through 20. ".repeat(6),
    ),
  ];
  const store = {
    current: { current: project },
    update: (patch: any) => {
      store.current.current = typeof patch === "function" ? patch(store.current.current) : patch;
      return store.current.current;
    },
    save: async () => {},
  };

  // Non-strict 500 failure saves & finishes cleanly
  const pipeline500 = createWriterPipeline(
    store,
    async () => new Response(JSON.stringify({ error: "Upstream 500" }), { status: 500 }),
    () => 1,
    false,
  );
  await pipeline500.runEnrichmentStep(new AbortController(), 1, false);
  assert.equal(workspace(store.current.current).run.status, "done");

  // Hard timeout fallback pattern used by Background DO unlocks cleanly
  const hangAbort = new AbortController();
  const pipelineHang = createWriterPipeline(
    store,
    async () => new Promise<never>(() => {}),
    () => 1,
    false,
  );
  await assert.rejects(
    () => withHardTimeout(pipelineHang.runEnrichmentStep(hangAbort, 1, false), 60, "editorial_review"),
    /editorial_review timed out after 60ms/,
  );
  hangAbort.abort();
});

test("executeStudioGroundedSearch exits immediately when caller signal is already aborted", async () => {
  const abort = new AbortController();
  abort.abort();
  const startedAt = Date.now();
  const res = await executeStudioGroundedSearch({
    query: "striking distance keywords",
    brief: "GSC guide",
    timeoutMs: 12_000,
    signal: abort.signal,
  });
  const elapsedMs = Date.now() - startedAt;
  assert.ok(elapsedMs < 250, `Expected immediate exit on aborted signal, took ${elapsedMs}ms`);
  assert.equal(res.groundedSources.length, 0);
});

test("getStudioGroqKeys falls back to GROQ_API_KEY when dedicated Studio Groq key is unset", () => {
  const prevStudio = process.env.STUDIO_GROQ_API_KEY;
  const prevAuto = process.env.AUTONOMOUS_AUTOMATION_GROQ_KEY;
  const prevAgency = process.env.AGENCY_GROQ_API_KEY;
  const prevGroqAuto = process.env.GROQ_AUTOMATION_API_KEY;
  const prevAutoList = process.env.AUTONOMOUS_AUTOMATION_GROQ_KEYS;
  const prevGroq = process.env.GROQ_API_KEY;
  try {
    delete process.env.STUDIO_GROQ_API_KEY;
    delete process.env.AUTONOMOUS_AUTOMATION_GROQ_KEY;
    delete process.env.AGENCY_GROQ_API_KEY;
    delete process.env.GROQ_AUTOMATION_API_KEY;
    delete process.env.AUTONOMOUS_AUTOMATION_GROQ_KEYS;
    process.env.GROQ_API_KEY = "gsk_test_fallback_key_123456";
    const keys = getStudioGroqKeys();
    assert.deepEqual(keys, ["gsk_test_fallback_key_123456"]);
  } finally {
    if (prevStudio === undefined) delete process.env.STUDIO_GROQ_API_KEY;
    else process.env.STUDIO_GROQ_API_KEY = prevStudio;
    if (prevAuto === undefined) delete process.env.AUTONOMOUS_AUTOMATION_GROQ_KEY;
    else process.env.AUTONOMOUS_AUTOMATION_GROQ_KEY = prevAuto;
    if (prevAgency === undefined) delete process.env.AGENCY_GROQ_API_KEY;
    else process.env.AGENCY_GROQ_API_KEY = prevAgency;
    if (prevGroqAuto === undefined) delete process.env.GROQ_AUTOMATION_API_KEY;
    else process.env.GROQ_AUTOMATION_API_KEY = prevGroqAuto;
    if (prevAutoList === undefined) delete process.env.AUTONOMOUS_AUTOMATION_GROQ_KEYS;
    else process.env.AUTONOMOUS_AUTOMATION_GROQ_KEYS = prevAutoList;
    if (prevGroq === undefined) delete process.env.GROQ_API_KEY;
    else process.env.GROQ_API_KEY = prevGroq;
  }
});

test("worker.ts lazily imports OpenNext handler to avoid loading full Next.js bundle inside WriterJobs DO", () => {
  const workerSource = readFileSync(
    join(process.cwd(), "worker.ts"),
    "utf8",
  );
  assert.match(workerSource, /import\(["']\.\/\.open-next\/worker\.js["']\)/);
  assert.doesNotMatch(
    workerSource,
    /^\s*import\s+[^\n]*from\s+["']\.\/\.open-next\/worker\.js["']/m,
  );
});

test("appendWriterJobLog keeps a bounded circular history of at most 40 entries", () => {
  let logs: ReturnType<typeof appendWriterJobLog> = [];
  for (let i = 1; i <= 45; i++) {
    logs = appendWriterJobLog(logs, {
      ts: new Date(1796592000000 + i * 1000).toISOString(),
      step: "draft_section",
      level: i % 2 === 0 ? "info" : "warn",
      event: `event_${i}`,
    });
  }
  assert.equal(logs.length, 40);
  assert.equal(logs[0]?.event, "event_6");
  assert.equal(logs[39]?.event, "event_45");
});

test("isStudioAiConfigured enforces Gemini, Groq, and OpenRouter only and ignores OPENAI_API_KEY", () => {
  const prevOpenAi = process.env.OPENAI_API_KEY;
  const prevStudioGemini = process.env.STUDIO_GEMINI_API_KEY;
  const prevAutoGemini = process.env.AUTONOMOUS_AUTOMATION_GEMINI_KEY;
  const prevGroq = process.env.GROQ_API_KEY;
  const prevStudioGroq = process.env.STUDIO_GROQ_API_KEY;
  const prevOpenRouter = process.env.OPENROUTER_API_KEY;
  const prevStudioOpenRouter = process.env.STUDIO_OPENROUTER_API_KEY;
  try {
    delete process.env.STUDIO_GEMINI_API_KEY;
    delete process.env.AUTONOMOUS_AUTOMATION_GEMINI_KEY;
    delete process.env.GROQ_API_KEY;
    delete process.env.STUDIO_GROQ_API_KEY;
    delete process.env.OPENROUTER_API_KEY;
    delete process.env.STUDIO_OPENROUTER_API_KEY;
    process.env.OPENAI_API_KEY = "sk-test-openai-ignored-123456";
    assert.equal(isStudioAiConfigured(), false);
  } finally {
    if (prevOpenAi === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = prevOpenAi;
    if (prevStudioGemini === undefined) delete process.env.STUDIO_GEMINI_API_KEY;
    else process.env.STUDIO_GEMINI_API_KEY = prevStudioGemini;
    if (prevAutoGemini === undefined) delete process.env.AUTONOMOUS_AUTOMATION_GEMINI_KEY;
    else process.env.AUTONOMOUS_AUTOMATION_GEMINI_KEY = prevAutoGemini;
    if (prevGroq === undefined) delete process.env.GROQ_API_KEY;
    else process.env.GROQ_API_KEY = prevGroq;
    if (prevStudioGroq === undefined) delete process.env.STUDIO_GROQ_API_KEY;
    else process.env.STUDIO_GROQ_API_KEY = prevStudioGroq;
    if (prevOpenRouter === undefined) delete process.env.OPENROUTER_API_KEY;
    else process.env.OPENROUTER_API_KEY = prevOpenRouter;
    if (prevStudioOpenRouter === undefined) delete process.env.STUDIO_OPENROUTER_API_KEY;
    else process.env.STUDIO_OPENROUTER_API_KEY = prevStudioOpenRouter;
  }
});

test("wrapResilientGatewayClient does not cool down evergreen lite model on STUDIO_JSON_VALIDATION_FAILED", async () => {
  const kv = createMockKv();
  const factory = wrapResilientGatewayClient(
    () => ({
      generate: async () => {
        throw new Error("STUDIO_JSON_VALIDATION_FAILED: Unexpected token [trace: gemini-flash-lite-latest:json_invalid]");
      },
    }),
    kv,
    44_000,
    28_000,
  );

  await assert.rejects(() => factory().generate({}), /STUDIO_JSON_VALIDATION_FAILED/);
  assert.equal(
    await isModelInCooldown("gemini", EVERGREEN_LOWEST_GEMINI_ALIAS, kv),
    false,
  );
});

test("STUDIO_GROQ_MODEL_CASCADE uses active production gpt-oss models instead of deprecated llama-3.3-70b-versatile", () => {
  assert.equal(STUDIO_GROQ_DEFAULT_MODEL, "openai/gpt-oss-120b");
  assert.deepEqual([...STUDIO_GROQ_MODEL_CASCADE], [
    "openai/gpt-oss-120b",
    "openai/gpt-oss-20b",
  ]);
  assert.equal(
    STUDIO_GROQ_MODEL_CASCADE.some((m) => m.includes("llama-3.3-70b-versatile")),
    false,
  );
});

test("markModelCooldown honors 12s transient HTTP 503 cooldown while keeping KV expirationTtl >= 60", async () => {
  const puts: Array<{ key: string; value: string; expirationTtl?: number }> = [];
  const store = new Map<string, string>();
  const kv = {
    get: async (key: string) => store.get(key) ?? null,
    put: async (key: string, value: string, opts?: { expirationTtl?: number }) => {
      store.set(key, value);
      puts.push({ key, value, expirationTtl: opts?.expirationTtl });
    },
    delete: async (key: string) => {
      store.delete(key);
    },
  };

  const startedAt = Date.now();
  await markModelCooldown("gemini", "test-503-model", "HTTP_503", 12, kv);
  assert.equal(puts.length, 1);
  assert.ok((puts[0]!.expirationTtl ?? 0) >= 60);
  const stored = JSON.parse(puts[0]!.value) as { until: number; reason: string };
  const deltaMs = stored.until - startedAt;
  assert.ok(deltaMs >= 10_000 && deltaMs <= 15_000, `Expected ~12s cooldown, got ${deltaMs}ms`);
  assert.equal(await isModelInCooldown("gemini", "test-503-model", kv), true);
});

test("getStudioOpenRouterKeys falls back to OPENROUTER_API_KEY and uses free router cascade", () => {
  const prevStudio = process.env.STUDIO_OPENROUTER_API_KEY;
  const prevBase = process.env.OPENROUTER_API_KEY;
  try {
    delete process.env.STUDIO_OPENROUTER_API_KEY;
    process.env.OPENROUTER_API_KEY = "sk-or-v1-test-openrouter-123456";
    assert.deepEqual(getStudioOpenRouterKeys(), ["sk-or-v1-test-openrouter-123456"]);
    assert.equal(isStudioAiConfigured(), true);
    assert.equal(STUDIO_OPENROUTER_DEFAULT_MODEL, "openrouter/free");
    assert.deepEqual([...STUDIO_OPENROUTER_MODEL_CASCADE], [
      "openrouter/free",
      "openai/gpt-oss-120b:free",
      "openai/gpt-oss-20b:free",
    ]);
  } finally {
    if (prevStudio === undefined) delete process.env.STUDIO_OPENROUTER_API_KEY;
    else process.env.STUDIO_OPENROUTER_API_KEY = prevStudio;
    if (prevBase === undefined) delete process.env.OPENROUTER_API_KEY;
    else process.env.OPENROUTER_API_KEY = prevBase;
  }
});
