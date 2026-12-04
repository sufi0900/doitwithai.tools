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

test("signed-in jobs use the Cloudflare preview bindings and coalesce concurrent verification", async (t) => {
  const runtime = Symbol.for("__cloudflare-context__");
  const globals = globalThis as typeof globalThis & Record<symbol, unknown>;
  const original = globals[runtime];
  let verifications = 0;
  let owner = "";
  let submitted = 0;
  const jobs = {
    get: async () => null,
    list: async () => [],
    start: async (account: string, project: import("../../features/writer-workspace/types").Project) => {
      assert.equal(account, "owner-a");
      submitted++;
      return { projectId: project.projectId, project, status: "queued", progress: 1 };
    },
  };
  globals[runtime] = {
    env: {
      NEXT_PUBLIC_SUPABASE_URL: "https://preview-auth.example",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "fixture-publishable",
      WRITER_JOBS: { getByName(id: string) { owner = id; return jobs; } },
    },
  };
  t.after(() => {
    if (original === undefined) delete globals[runtime];
    else globals[runtime] = original;
  });
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    verifications++;
    assert.equal(url, "https://preview-auth.example/auth/v1/user");
    assert.equal(new Headers(init.headers).get("apikey"), "fixture-publishable");
    assert.equal(new Headers(init.headers).get("authorization"), "Bearer fixture.access.token");
    await new Promise((resolve) => setTimeout(resolve, 15));
    return Response.json({ id: "owner-a", is_anonymous: false });
  });

  const { GET, POST } = await import("../../app/api/writer-workspace/jobs/route");
  const request = () => new NextRequest("https://writer.example/api/writer-workspace/jobs", {
    headers: { Authorization: "Bearer fixture.access.token" },
  });
  const responses = await Promise.all(Array.from({ length: 24 }, () => GET(request())));
  assert.ok(responses.every((response) => response.status === 200));
  assert.equal(verifications, 1);
  assert.equal(owner, "owner-a");
  assert.deepEqual(await responses[0].json(), { jobs: [] });
  await GET(request());
  assert.equal(verifications, 2, "later requests revalidate the session");

  const { blankProject } = await import("../../features/writer-workspace/model");
  const project = blankProject();
  project.keywordCluster.primaryKeyword = "what is AI SEO";
  project.rawUserBriefOrSourceText = "what is AI SEO";
  const start = (value: unknown) => POST(new NextRequest(request().url, {
    method: "POST",
    headers: { Authorization: "Bearer fixture.access.token", "Content-Type": "application/json" },
    body: JSON.stringify({ action: "start", project: value }),
  }));
  const started = await start(project);
  assert.equal(started.status, 202);
  assert.equal((await started.json()).job.progress, 1);
  assert.equal(submitted, 1);
  assert.equal((await start({ ...project, sections: [null] })).status, 422);
  assert.equal(submitted, 1);
});

test("auth pressure, broken configuration, and expired tokens have distinct responses", async (t) => {
  let result: Response;
  t.mock.method(globalThis, "fetch", async () => result.clone());
  const handler = requireWriterAccount(async () => assert.fail("Unverified request reached writer"), async () => ({
    url: "https://preview-auth.example", key: "fixture-publishable",
  }));
  const request = new NextRequest("https://writer.example/api/writer-workspace/jobs", {
    headers: { Authorization: "Bearer fixture.access.token" },
  });
  for (const [upstreamStatus, body, expectedStatus, code] of [
    [429, { code: "over_request_rate_limit" }, 503, "writer_auth_unavailable"],
    [502, {}, 503, "writer_auth_unavailable"],
    [401, { message: "Invalid API key" }, 503, "writer_auth_unavailable"],
    [403, { code: "bad_jwt" }, 401, "writer_session_expired"],
    [200, { id: "anonymous", is_anonymous: true }, 401, "writer_session_missing"],
  ] as const) {
    result = Response.json(body, { status: upstreamStatus, headers: { "x-sb-error-code": "code" in body ? body.code : "" } });
    const response = await handler(request);
    assert.equal(response.status, expectedStatus);
    assert.equal((await response.json()).code, code);
  }
  const missingConfig = requireWriterAccount(async () => assert.fail("Missing configuration"), async () => undefined);
  assert.equal((await missingConfig(request)).status, 503);
});

test("concurrent writer requests share one refresh and replay only rejected requests", async (t) => {
  const { writerAuthorizedFetch } = await import("../../features/writer-workspace/writer-auth-client");
  const original = { access_token: "fixture.old.token", user: { id: "owner-a" } };
  const updated = { ...original, access_token: "fixture.new.token" };
  let session = original;
  let refreshed = 0;
  let accepted = 0;
  let unavailable = false;
  const client = {
    auth: {
      getSession: async () => ({ data: { session }, error: null }),
      refreshSession: async () => {
        refreshed++;
        await new Promise((resolve) => setTimeout(resolve, 15));
        session = updated;
        return { data: { session }, error: null };
      },
    },
  } as unknown as import("@supabase/supabase-js").SupabaseClient;
  t.mock.method(globalThis, "fetch", async (_url: string, init: RequestInit) => {
    if (unavailable) return Response.json({ code: "writer_auth_unavailable" }, { status: 503 });
    const token = new Headers(init.headers).get("authorization");
    if (token === "Bearer fixture.old.token") {
      return Response.json({ code: "writer_session_expired" }, { status: 401 });
    }
    assert.equal(token, "Bearer fixture.new.token");
    assert.equal(init.body, '{"action":"start"}');
    accepted++;
    return Response.json({ ok: true });
  });
  const request = () => writerAuthorizedFetch("/api/writer-workspace/jobs", {
    method: "POST", body: '{"action":"start"}',
  }, async () => client);
  const results = await Promise.all(Array.from({ length: 16 }, request));
  assert.ok(results.every((response) => response.status === 200));
  assert.equal(refreshed, 1);
  assert.equal(accepted, 16);
  unavailable = true;
  assert.equal((await request()).status, 503);
  assert.equal(refreshed, 1);
  assert.equal(accepted, 16);
});
