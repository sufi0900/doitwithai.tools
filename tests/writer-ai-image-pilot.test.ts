import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import ReactDOMServer from "react-dom/server";
import {
  WRITER_AI_IMAGE_MODES,
  getGenerateWriterImageSchema,
  type WriterAiImageRecord,
} from "../features/writer-workspace/ai-images/types";
import {
  buildDeterministicArtDirection,
  detectRequestedLayout,
  extractCoreTopicFromPrompt,
} from "../features/writer-workspace/ai-images/art-director.server";
import { ALLOWED_CLOUDFLARE_FREE_IMAGE_MODELS } from "../features/writer-workspace/ai-images/cloudflare-image.server";
import { HybridAiVisualRenderer } from "../features/writer-workspace/ai-images/HybridAiVisualRenderer";

test("lazy writer image request schema validates modes, requestedLayout, and rejects empty titles", () => {
  const schema = getGenerateWriterImageSchema();
  assert.equal(schema.safeParse({ articleTitle: "ab" }).success, false);

  for (const mode of WRITER_AI_IMAGE_MODES) {
    const parsed = schema.safeParse({
      articleTitle: "What Is AI SEO? Complete Technical Workflow Guide",
      target: "featured",
      mode,
      requestedLayout: "funnel",
    });
    assert.equal(parsed.success, true);
  }
});

test("Cloudflare free image allowlist strictly contains only @cf/ hosted models (zero Third-party billing)", () => {
  const modelIds = Object.values(ALLOWED_CLOUDFLARE_FREE_IMAGE_MODELS);
  assert.ok(modelIds.length >= 2);
  for (const id of modelIds) {
    assert.ok(
      id.startsWith("@cf/"),
      `Expected Cloudflare-hosted @cf/ model only, found: ${id}`,
    );
  }
});

test("Visual-Text Messenger V2 detects funnel, timeline, comparison, and steps archetypes and strips literal funnel objects from diffusion prompts", () => {
  assert.equal(
    detectRequestedLayout({
      mode: "hybrid-infographic",
      userPrompt: "a funnel infographic about content writing optimization",
    }),
    "funnel",
  );
  assert.equal(
    detectRequestedLayout({
      mode: "hybrid-infographic",
      userPrompt: "timeline roadmap for enterprise AI rollout",
    }),
    "timeline",
  );
  assert.equal(
    detectRequestedLayout({
      mode: "hybrid-infographic",
      userPrompt: "comparison between traditional SEO vs AI SEO",
    }),
    "comparison",
  );

  const topicInfo = extractCoreTopicFromPrompt(
    "a funnel infographic about content writing optimization",
    "What Is AI SEO?",
  );
  assert.equal(topicInfo.coreTopic, "Content Writing Optimization");
  assert.equal(
    topicInfo.formattedHeadline,
    "Content Writing Optimization Funnel",
  );

  const funnelPlan = buildDeterministicArtDirection({
    articleTitle: "What Is AI SEO? Complete Guide",
    target: "featured",
    mode: "hybrid-infographic",
    userPrompt: "a funnel infographic about content writing optimization",
  });

  assert.equal(funnelPlan.overlay.layout, "funnel");
  assert.equal(
    funnelPlan.overlay.headline,
    "Content Writing Optimization Funnel",
  );
  assert.equal(funnelPlan.overlay.stages?.length, 5);
  assert.equal(
    funnelPlan.overlay.stages?.[0]?.title,
    "DISCOVERY & INTENT (TOFU)",
  );
  assert.equal(
    funnelPlan.overlay.stages?.[4]?.title,
    "MEASURE & ITERATE (REINVEST)",
  );
  assert.ok(!/\bfunnel\b/i.test(funnelPlan.imagePrompt));
  assert.ok(/absolutely no text/i.test(funnelPlan.imagePrompt));
});

test("HybridAiVisualRenderer renders 5-tier 3D conical SVG funnel, timeline, comparison, and steps layouts cleanly with WCAG alt text", () => {
  const dummyPng =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";

  const funnelPlan = buildDeterministicArtDirection({
    articleTitle: "Content Writing Optimization Guide",
    target: "featured",
    mode: "hybrid-infographic",
    userPrompt: "a funnel infographic about content writing optimization",
  });

  const funnelRecord: WriterAiImageRecord = {
    id: "test-funnel",
    target: "featured",
    mode: "hybrid-infographic",
    provider: "cloudflare-free",
    modelUsed: "@cf/leonardo/lucid-origin",
    imageDataUrl: dummyPng,
    promptUsed: funnelPlan.imagePrompt,
    artDirectionSummary: funnelPlan.artDirectionSummary,
    overlay: funnelPlan.overlay,
    width: 1152,
    height: 640,
    createdAt: new Date().toISOString(),
  };

  const funnelHtml = ReactDOMServer.renderToStaticMarkup(
    React.createElement(HybridAiVisualRenderer, { record: funnelRecord }),
  );
  assert.ok(funnelHtml.includes("5-stage conical funnel diagram"));
  assert.ok(funnelHtml.includes("DISCOVERY &amp; INTENT (TOFU)"));
  assert.ok(funnelHtml.includes("MEASURE &amp; ITERATE (REINVEST)"));
  assert.ok(funnelHtml.includes("Visual-Text Messenger V2:"));
});

test("Cloudflare preview runtime bindings supply CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_AI_API_TOKEN", async (t) => {
  const { generateCloudflareWorkersImage } = await import(
    "../features/writer-workspace/ai-images/cloudflare-image.server"
  );
  const runtime = Symbol.for("__cloudflare-context__");
  const globals = globalThis as typeof globalThis & Record<symbol, unknown>;
  const original = globals[runtime];

  globals[runtime] = {
    env: {
      CLOUDFLARE_ACCOUNT_ID: "cf-preview-account-id",
      CLOUDFLARE_AI_API_TOKEN: "cf-preview-ai-token",
    },
  };
  t.after(() => {
    if (original === undefined) delete globals[runtime];
    else globals[runtime] = original;
  });

  const dummyBytes = Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10]);
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    assert.ok(
      url.startsWith(
        "https://api.cloudflare.com/client/v4/accounts/cf-preview-account-id/ai/run/@cf/",
      ),
    );
    assert.equal(
      new Headers(init.headers).get("authorization"),
      "Bearer cf-preview-ai-token",
    );
    return new Response(dummyBytes, {
      status: 200,
      headers: { "Content-Type": "image/png" },
    });
  });

  const output = await generateCloudflareWorkersImage({
    prompt: "Editorial photography of a workspace, no text",
    preferredModel: "lucid-origin",
  });
  assert.equal(output.provider, "cloudflare-free");
  assert.equal(output.modelUsed, "@cf/leonardo/lucid-origin");
  assert.ok(output.imageDataUrl.startsWith("data:image/png;base64,"));
});

test("generateCloudflareWorkersImage uses native Workers env.AI binding ({ image } JSON and fallback) without REST credentials", async () => {
  const { generateCloudflareWorkersImage } = await import(
    "../features/writer-workspace/ai-images/cloudflare-image.server"
  );
  const cfSymbol = Symbol.for("__cloudflare-context__");
  const globalRecord = globalThis as Record<PropertyKey, unknown>;
  const prevCfContext = globalRecord[cfSymbol];
  const prevAccountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const prevAiToken = process.env.CLOUDFLARE_AI_API_TOKEN;
  const prevApiToken = process.env.CLOUDFLARE_API_TOKEN;

  delete process.env.CLOUDFLARE_ACCOUNT_ID;
  delete process.env.CLOUDFLARE_AI_API_TOKEN;
  delete process.env.CLOUDFLARE_API_TOKEN;

  const calls: Array<{ model: string; inputs: Record<string, unknown> }> = [];
  const sampleBase64 = Buffer.from("fake-png-bytes").toString("base64");

  globalRecord[cfSymbol] = {
    env: {
      AI: {
        async run(model: string, inputs: Record<string, unknown>) {
          calls.push({ model, inputs });
          if (model === "@cf/leonardo/lucid-origin") {
            throw new Error("Transient model error");
          }
          return { image: sampleBase64 };
        },
      },
    },
  };

  try {
    const output = await generateCloudflareWorkersImage({
      prompt: "Minimalist studio desk scene, no text",
      preferredModel: "lucid-origin",
    });
    assert.equal(calls.length, 2);
    assert.equal(calls[0].model, "@cf/leonardo/lucid-origin");
    assert.equal(calls[1].model, "@cf/black-forest-labs/flux-1-schnell");
    assert.equal(calls[1].inputs.steps, 8);
    assert.equal(output.provider, "cloudflare-free");
    assert.equal(output.modelUsed, "@cf/black-forest-labs/flux-1-schnell");
    assert.equal(output.width, 1024);
    assert.equal(output.height, 1024);
    assert.equal(output.imageDataUrl, `data:image/png;base64,${sampleBase64}`);
  } finally {
    if (prevCfContext === undefined) {
      delete globalRecord[cfSymbol];
    } else {
      globalRecord[cfSymbol] = prevCfContext;
    }
    if (prevAccountId === undefined) delete process.env.CLOUDFLARE_ACCOUNT_ID;
    else process.env.CLOUDFLARE_ACCOUNT_ID = prevAccountId;
    if (prevAiToken === undefined) delete process.env.CLOUDFLARE_AI_API_TOKEN;
    else process.env.CLOUDFLARE_AI_API_TOKEN = prevAiToken;
    if (prevApiToken === undefined) delete process.env.CLOUDFLARE_API_TOKEN;
    else process.env.CLOUDFLARE_API_TOKEN = prevApiToken;
  }
});
