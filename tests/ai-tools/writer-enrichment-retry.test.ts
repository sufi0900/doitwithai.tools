import test from "node:test";
import assert from "node:assert/strict";
import {
  blankProject,
  bodyOf,
  makeSection,
  patchWorkspace,
  setSectionBody,
  wordCount,
  workspace,
} from "../../features/writer-workspace/model";
import {
  computeWriterStepBackoffMs,
  resolveStartStepForProject,
} from "../../features/writer-workspace/background-writer";
import { createWriterPipeline } from "../../features/writer-workspace/writer-pipeline";
import { createGenerationHandler } from "../../features/writer-workspace/generation.server";
import {
  isModelInCooldown,
  wrapResilientGatewayClient,
} from "../../lib/studio/writer-kv-resilience.server";
import { runStudioBedrockJsonCascade } from "../../lib/studio/aws-bedrock.server";

function buildDraftedProject() {
  const p = blankProject();
  p.projectId = "proj-enrichment-retry-01";
  p.projectTitle = "AI SEO Workflow Guide";
  p.keywordCluster.primaryKeyword = "ai seo workflow";
  p.metaPack.h1Title = "AI SEO Workflow Guide";
  p.metaPack.metaTitle = "AI SEO Workflow Guide (2026)";
  p.metaPack.metaDescription =
    "Step-by-step AI SEO workflow guide for building durable search traffic without guesswork.";
  p.sections = [
    setSectionBody(
      makeSection(
        {
          heading: "Step 1: Map Search Intent",
          subheadings: ["Classify query types"],
          words: 220,
        },
        0,
      ),
      "### Classify query types\n\nEvery effective AI SEO workflow starts by matching content structure to live SERP intent and reader questions. ".repeat(
        4,
      ),
    ),
    setSectionBody(
      makeSection(
        {
          heading: "Step 2: Optimize On-Page Signals",
          subheadings: ["Verify entity coverage"],
          words: 220,
        },
        1,
      ),
      "### Verify entity coverage\n\nPublish structured headings, clear definitions, and original examples before running distribution campaigns. ".repeat(
        4,
      ),
    ),
  ];
  return patchWorkspace(p, {
    studioUnlocked: true,
    featuredBanner: {
      headline: "Custom Hero Banner Headline",
      subheadline: "Custom preserved subheadline",
      badge: "CUSTOM",
      theme: "#5271FF",
      altText: "Custom bespoke diagram summarizing the AI SEO workflow steps.",
      aspectRatio: "16:9",
      width: 1200,
      height: 630,
    },
    featuredAiImage: {
      id: "img-hero-1",
      target: "featured",
      url: "https://assets.doitwithai.tools/writer/hero-custom-123.webp",
      altText: "Custom AI generated hero image",
      prompt: "Isometric workflow",
      provider: "workers-ai",
      model: "@cf/black-forest-labs/flux-1-schnell",
      createdAtIso: "2026-12-15T10:00:00.000Z",
    },
    research: {
      analyzedIntent: "How-to workflow guide",
      searchIntent: "informational",
      primaryTopic: "ai seo workflow",
      primaryKeyword: "ai seo workflow",
      secondaryKeywords: ["seo automation"],
      lsiEntities: ["search intent"],
      questionsToAnswer: ["How do you build an AI SEO workflow?"],
      competitorAngles: ["Practical templates"],
      eeatSignals: ["Clear examples"],
      internalLinks: [],
      externalLinks: [],
      researchMode: "brief-only",
      researchedAt: "2026-12-15T10:00:00.000Z",
    },
  });
}

test("resolveStartStepForProject routes completed drafts straight to editorial_review", () => {
  const drafted = buildDraftedProject();
  const routeDone = resolveStartStepForProject(drafted, false);
  assert.equal(routeDone.step, "review");
  assert.equal(routeDone.subStep, "editorial_review");

  const withPending = {
    ...drafted,
    sections: [
      ...drafted.sections,
      makeSection({ heading: "Step 3: Distribute", subheadings: [], words: 200 }, 2),
    ],
  };
  const routePending = resolveStartStepForProject(withPending, false);
  assert.equal(routePending.step, "draft");
  assert.equal(routePending.subStep, "draft_section");
});

test("computeWriterStepBackoffMs scales 429 rate-limit backoffs and respects Retry-After", () => {
  assert.equal(computeWriterStepBackoffMs(1, "RATE_LIMIT_429"), 14_000);
  assert.equal(computeWriterStepBackoffMs(2, "RATE_LIMIT_429"), 22_000);
  assert.equal(computeWriterStepBackoffMs(3, "RATE_LIMIT_429"), 32_000);
  assert.equal(computeWriterStepBackoffMs(1, "RATE_LIMIT_429", 27), 27_000);
  assert.equal(computeWriterStepBackoffMs(1, "STEP_ERROR"), 4_000);
});

test("retry enrichment executes ONLY enrichment, preserves sections/banner/featuredAiImage, and populates Instagram + X + LinkedIn + FAQs", async () => {
  const initial = buildDraftedProject();
  const originalWordCount = wordCount(initial.sections.map(bodyOf).join(" "));
  const originalFeaturedImgUrl = workspace(initial).featuredAiImage?.url;
  const originalBannerHeadline = workspace(initial).featuredBanner?.headline;

  const store = {
    current: { current: initial },
    update: (patch: any) => {
      store.current.current =
        typeof patch === "function" ? patch(store.current.current) : patch;
      return store.current.current;
    },
    save: async () => {},
  };

  const operationsCalled: string[] = [];
  let enrichAttempt = 0;

  const pipeline = createWriterPipeline(
    store,
    async (_path, init) => {
      const payload = JSON.parse(String(init.body || "{}")) as {
        operation: string;
        requestId: string;
      };
      operationsCalled.push(payload.operation);
      enrichAttempt++;

      if (enrichAttempt === 1) {
        return new Response(
          JSON.stringify({
            error: "The AI provider is temporarily rate-limited.",
            errorCode: "RATE_LIMIT_429",
            retryAfterSeconds: 18,
          }),
          { status: 429, headers: { "Content-Type": "application/json" } },
        );
      }

      return new Response(
        JSON.stringify({
          ok: true,
          operation: "enrichment",
          requestId: payload.requestId,
          data: {
            quickAnswer50Words:
              "An AI SEO workflow pairs search-intent clustering with structured outlining, factual verification, and multi-channel distribution.",
            featuredBanner: {
              headline: "Overwritten Headline Should Not Replace Custom",
              subheadline: "Overwritten Sub",
              badge: "NEW",
              altText: "Workflow diagram showing intent mapping and distribution steps.",
            },
            faqs: [
              {
                question: "How long does an AI SEO workflow take?",
                answer: "Most teams complete research, drafting, and social adaptation in under 30 minutes per article.",
              },
              {
                question: "Do I still need human review?",
                answer: "Yes. Human verification guarantees accurate examples, citations, and brand tone.",
              },
              {
                question: "Which channels should I distribute to first?",
                answer: "Publish first on your blog, then adapt key takeaways for Instagram, LinkedIn, and X.",
              },
            ],
            sectionAltTexts: [
              { heading: "Step 1: Map Search Intent", altText: "Search intent classification diagram" },
              { heading: "Step 2: Optimize On-Page Signals", altText: "On-page SEO checklist graphic" },
            ],
            socialPack: {
              hook: "Most AI articles flop because they skip intent mapping before drafting.",
              keyTakeaway: "Lock search intent, verified examples, and distribution hooks in one workflow.",
              discussionPrompt: "Which step in your SEO workflow takes the longest today?",
              thumbnailHeadline: "AI SEO WORKFLOW",
              shortVideoScript: "Stop generating random drafts. Start with intent, verify facts, then distribute across social channels.",
              youtubeLongOutline: "00:00 Intent setup\n02:00 Drafting\n05:00 Social pack",
            },
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    },
    () => 1,
    false,
  );

  // Strict attempt throws with RATE_LIMIT_429 + retryAfterSeconds so DO alarm handles backoff
  await assert.rejects(
    () => pipeline.runEnrichmentStep(new AbortController(), 1, true),
    (err: Error & { errorCode?: string; retryAfterSeconds?: number }) =>
      err.errorCode === "RATE_LIMIT_429" && err.retryAfterSeconds === 18,
  );

  // Subsequent enrichment attempt succeeds
  await pipeline.runEnrichmentStep(new AbortController(), 1, false);

  assert.deepEqual(operationsCalled, ["enrichment", "enrichment"]);
  const after = store.current.current;
  const wAfter = workspace(after);
  assert.equal(wordCount(after.sections.map(bodyOf).join(" ")), originalWordCount);
  assert.equal(wAfter.featuredAiImage?.url, originalFeaturedImgUrl);
  assert.equal(wAfter.featuredBanner?.headline, originalBannerHeadline);
  assert.equal(after.faqs.length, 3);
  assert.ok(wAfter.social.Instagram?.caption?.includes("Most AI articles flop"));
  assert.ok(wAfter.social.Facebook?.caption?.includes("Most AI articles flop"));
  assert.ok(wAfter.social.X?.caption?.includes("Most AI articles flop"));
  assert.ok(wAfter.social.LinkedIn?.caption?.includes("Which step in your SEO workflow"));
  assert.equal(wAfter.run.status, "done");
  assert.equal(wAfter.run.error, undefined);
});

test("runEnrichmentStep distinguishes rate-limit failure from timeout on final fallback without altering content", async () => {
  const initial = buildDraftedProject();
  const originalWords = wordCount(initial.sections.map(bodyOf).join(" "));
  const store = {
    current: { current: initial },
    update: (patch: any) => {
      store.current.current =
        typeof patch === "function" ? patch(store.current.current) : patch;
      return store.current.current;
    },
    save: async () => {},
  };

  const pipeline = createWriterPipeline(
    store,
    async () =>
      new Response(
        JSON.stringify({
          error: "Provider rate limited",
          errorCode: "RATE_LIMIT_429",
          retryAfterSeconds: 20,
        }),
        { status: 429, headers: { "Content-Type": "application/json" } },
      ),
    () => 1,
    false,
  );

  await pipeline.runEnrichmentStep(new AbortController(), 1, false);
  const after = store.current.current;
  const wAfter = workspace(after);
  assert.equal(wordCount(after.sections.map(bodyOf).join(" ")), originalWords);
  assert.equal(wAfter.run.status, "done");
  assert.equal(wAfter.run.stage, "readability_eeat");
  assert.match(wAfter.run.error || "", /rate limit/i);
  assert.doesNotMatch(wAfter.run.error || "", /timed out/i);
  assert.match(wAfter.run.error || "", /Retry enrichment/);
});

test("enrichment handler caps articleDigest to 3200 chars, max_output_tokens to 2200, and returns HTTP 429 on upstream rate limits", async () => {
  let capturedMaxTokens = 0;
  let capturedDigestLen = 0;

  const handlerOk = createGenerationHandler({
    configured: () => true,
    limit: async () => ({ allowed: true, remaining: 50, retryAfterSeconds: 0 }),
    generate: () =>
      ({
        generate: async (params: { max_output_tokens?: number; input: Array<{ content: string }> }) => {
          capturedMaxTokens = params.max_output_tokens ?? 0;
          const userObj = JSON.parse(params.input[1]!.content) as { articleDigest?: string };
          capturedDigestLen = userObj.articleDigest?.length ?? 0;
          return {
            provider: "groq",
            model: "openai/gpt-oss-120b",
            output_parsed: {
              quickAnswer50Words:
                "A concise 50-word overview covering core steps, verification, and practical rollout.",
              featuredBanner: {
                headline: "Complete Guide",
                subheadline: "Practical workflow and next steps",
                badge: "GUIDE",
                altText: "Diagram summarizing the core workflow steps.",
              },
              faqs: [
                {
                  question: "Why use this workflow?",
                  answer: "It ensures consistent structure, accurate citations, and fast publishing.",
                },
                {
                  question: "How long should sections be?",
                  answer: "Keep each section focused around 250 to 400 words for scannability.",
                },
              ],
              sectionAltTexts: [],
              socialPack: {
                hook: "Stop publishing disorganized drafts.",
                keyTakeaway: "Structure your brief before writing a single paragraph.",
                discussionPrompt: "Which part of your publishing process needs tightening?",
                thumbnailHeadline: "WORKFLOW GUIDE",
                shortVideoScript: "Here is the three-step workflow to ship clean articles faster every week.",
                youtubeLongOutline: "00:00 Hook\n02:00 Steps\n05:00 Wrap-up",
              },
            },
          };
        },
      }) as any,
  });

  const resOk = await handlerOk(
    new Request("https://writer.internal/api/writer-workspace/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        operation: "enrichment",
        requestId: "req-enrich-cap-1",
        brief: "Write an AI SEO guide",
        keyword: "ai seo",
        selection: "word ".repeat(5000),
      }),
    }),
  );
  assert.equal(resOk.status, 200);
  assert.equal(capturedMaxTokens, 2200);
  assert.ok(capturedDigestLen <= 3200, `Expected <=3200, got ${capturedDigestLen}`);

  const handler429 = createGenerationHandler({
    configured: () => true,
    limit: async () => ({ allowed: true, remaining: 50, retryAfterSeconds: 0 }),
    generate: () =>
      ({
        generate: async () => {
          const err = new Error("STUDIO_GROQ_HTTP_429_openai/gpt-oss-20b") as Error & {
            retryAfterSeconds?: number;
          };
          err.retryAfterSeconds = 21;
          throw err;
        },
      }) as any,
  });

  const res429 = await handler429(
    new Request("https://writer.internal/api/writer-workspace/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        operation: "enrichment",
        requestId: "req-enrich-429-1",
        brief: "Write an AI SEO guide",
        keyword: "ai seo",
        selection: "Sample digest",
      }),
    }),
  );
  assert.equal(res429.status, 429);
  assert.equal(res429.headers.get("Retry-After"), "21");
  const json429 = (await res429.json()) as { errorCode: string; retryAfterSeconds: number };
  assert.equal(json429.errorCode, "RATE_LIMIT_429");
  assert.equal(json429.retryAfterSeconds, 21);
});

test("wrapResilientGatewayClient preserves editorial profile and Bedrock puts AUTH_403 into cooldown", async () => {
  let seenProfile: unknown;
  const wrapped = wrapResilientGatewayClient(() => ({
    generate: async (_params: unknown, options?: { profile?: string }) => {
      seenProfile = options?.profile;
      return { ok: true };
    },
  }));
  await wrapped().generate({}, { profile: "editorial" });
  assert.equal(seenProfile, "editorial");

  const prevToken = process.env.AWS_BEARER_TOKEN_BEDROCK;
  const prevFetch = globalThis.fetch;
  let fetchCalls = 0;
  try {
    process.env.AWS_BEARER_TOKEN_BEDROCK = "test-bedrock-invalid-token-123456";
    globalThis.fetch = (async () => {
      fetchCalls++;
      return new Response(
        JSON.stringify({ message: "The security token included in the request is invalid." }),
        { status: 403, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    const first = await runStudioBedrockJsonCascade({
      systemText: "System",
      userText: "User",
      parseOutput: (x) => x,
      hasOtherProviders: true,
    });
    assert.equal(first.ok, false);
    assert.equal(fetchCalls, 1);

    // Wait one microtask tick for non-blocking cooldown persistence in L1 map
    await new Promise((r) => setTimeout(r, 10));
    assert.equal(await isModelInCooldown("bedrock", "__auth__"), true);

    const trace: string[] = [];
    const second = await runStudioBedrockJsonCascade({
      systemText: "System",
      userText: "User",
      parseOutput: (x) => x,
      hasOtherProviders: true,
      attemptTrace: trace,
    });
    assert.equal(second.ok, false);
    assert.equal(fetchCalls, 1, "Second call should short-circuit on Bedrock auth cooldown");
    assert.ok(trace.includes("bedrock:auth_cooldown"));
  } finally {
    globalThis.fetch = prevFetch;
    if (prevToken === undefined) delete process.env.AWS_BEARER_TOKEN_BEDROCK;
    else process.env.AWS_BEARER_TOKEN_BEDROCK = prevToken;
  }
});
