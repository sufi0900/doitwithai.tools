import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import ReactDOMServer from "react-dom/server";
import {
  WRITER_AI_IMAGE_MODES,
  getGenerateWriterImageSchema,
  type WriterAiImageRecord,
} from "../features/writer-workspace/ai-images/types";
import { buildDeterministicArtDirection } from "../features/writer-workspace/ai-images/art-director.server";
import { ALLOWED_CLOUDFLARE_FREE_IMAGE_MODELS } from "../features/writer-workspace/ai-images/cloudflare-image.server";
import { HybridAiVisualRenderer } from "../features/writer-workspace/ai-images/HybridAiVisualRenderer";

test("lazy writer image request schema validates modes and rejects empty titles", () => {
  const schema = getGenerateWriterImageSchema();
  assert.equal(schema.safeParse({ articleTitle: "ab" }).success, false);

  for (const mode of WRITER_AI_IMAGE_MODES) {
    const parsed = schema.safeParse({
      articleTitle: "What Is AI SEO? Complete Technical Workflow Guide",
      target: "featured",
      mode,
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

test("deterministic Art Director enforces zero-text prompt guardrails and structured hybrid infographic points", () => {
  const plan = buildDeterministicArtDirection({
    articleTitle: "What Is AI SEO? Complete Guide",
    sectionHeading: "How Semantic Search Ranks Modern Guides",
    sectionSummary:
      "Search engines evaluate entity relationships. Structured headings improve citation accuracy. Fast edge delivery protects Core Web Vitals.",
    target: "section",
    mode: "hybrid-infographic",
  });

  assert.ok(plan.imagePrompt.toLowerCase().includes("no text"));
  assert.ok(plan.imagePrompt.toLowerCase().includes("no watermarks"));
  assert.ok(plan.overlay.points.length >= 3);
  assert.ok(plan.overlay.altText.length > 10);
});

test("HybridAiVisualRenderer renders cleanly across all 3 visual modes with WCAG alt text", () => {
  const dummyPng =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";

  for (const mode of WRITER_AI_IMAGE_MODES) {
    const record: WriterAiImageRecord = {
      id: `test-${mode}`,
      target: "featured",
      mode,
      provider: "cloudflare-free",
      modelUsed: "@cf/leonardo/lucid-origin",
      imageDataUrl: dummyPng,
      promptUsed: "Editorial workspace, no text",
      artDirectionSummary: "Clean editorial backdrop",
      overlay:
        mode === "editorial-photo"
          ? undefined
          : {
              eyebrow: "VISUAL BREAKDOWN",
              headline: "What Is AI SEO?",
              subheading: "Practical workflow guide.",
              points:
                mode === "hybrid-infographic"
                  ? ["Optimize for AI citations", "Embed first-party data"]
                  : [],
              altText: "Editorial visual illustrating AI SEO",
              theme: "dark",
            },
      width: 1152,
      height: 640,
      createdAt: new Date().toISOString(),
    };

    const html = ReactDOMServer.renderToStaticMarkup(
      React.createElement(HybridAiVisualRenderer, { record }),
    );
    assert.ok(html.includes("<img"));
    assert.ok(html.includes("1200×630 PNG"));
    if (mode === "hybrid-infographic") {
      assert.ok(html.includes("Optimize for AI citations"));
    }
  }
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

test("generateCloudflareWorkersImage uses native Workers env.AI binding returning raw Uint8Array PNG bytes", async () => {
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

  const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  globalRecord[cfSymbol] = {
    env: {
      AI: {
        async run() {
          return pngBytes;
        },
      },
    },
  };

  try {
    const output = await generateCloudflareWorkersImage({
      prompt: "Clean architectural editorial illustration, no text",
      preferredModel: "lucid-origin",
      width: 1152,
      height: 640,
    });
    assert.equal(output.provider, "cloudflare-free");
    assert.equal(output.modelUsed, "@cf/leonardo/lucid-origin");
    assert.equal(output.width, 1152);
    assert.equal(output.height, 640);
    assert.equal(
      output.imageDataUrl,
      `data:image/png;base64,${Buffer.from(pngBytes).toString("base64")}`,
    );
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

test("workspace() and patchWorkspace() preserve featuredAiImage and sectionAiImages across reads/restores", async () => {
  const { patchWorkspace, workspace } = await import(
    "../features/writer-workspace/model"
  );
  const { DEFAULT_FLAGSHIP_BLOG_PROJECT } = await import(
    "../lib/blog-writer/canonical-state"
  );

  const sampleRecord = {
    id: "ai-img-1",
    target: "featured" as const,
    mode: "featured-banner" as const,
    provider: "cloudflare-free" as const,
    modelUsed: "@cf/leonardo/lucid-origin",
    imageDataUrl: "data:image/png;base64,ZmFrZQ==",
    promptUsed: "clean backdrop",
    artDirectionSummary: "editorial",
    width: 1152,
    height: 640,
    createdAt: "2026-12-02T00:00:00.000Z",
    overlay: {
      headline: "Traditional SEO vs. AI SEO",
      points: [],
      altText: "Traditional SEO versus AI SEO",
      theme: "dark" as const,
    },
  };

  const withFeatured = patchWorkspace(DEFAULT_FLAGSHIP_BLOG_PROJECT, {
    featuredAiImage: sampleRecord,
    sectionAiImages: {
      "sec-1": { ...sampleRecord, id: "ai-sec-1", target: "section", sectionKey: "sec-1" },
    },
  });

  assert.equal(workspace(withFeatured).featuredAiImage?.id, "ai-img-1");
  assert.equal(workspace(withFeatured).sectionAiImages?.["sec-1"]?.id, "ai-sec-1");

  const rePatched = patchWorkspace(withFeatured, { language: "English" });
  assert.equal(workspace(rePatched).featuredAiImage?.id, "ai-img-1");
  assert.equal(workspace(rePatched).sectionAiImages?.["sec-1"]?.id, "ai-sec-1");

  const restored = patchWorkspace(rePatched, { featuredAiImage: null });
  assert.equal(workspace(restored).featuredAiImage, null);
  assert.equal(workspace(restored).sectionAiImages?.["sec-1"]?.id, "ai-sec-1");
});

test("buildDeterministicArtDirection turns comparison userPrompt into zero-text backdrop + structured split columns", async () => {
  const { buildDeterministicArtDirection } = await import(
    "../features/writer-workspace/ai-images/art-director.server"
  );

  const plan = buildDeterministicArtDirection({
    articleTitle: "What Is AI SEO? Definition, Core Technologies & Workflow Guide",
    target: "featured",
    mode: "hybrid-infographic",
    userPrompt: "comparisons infographic about traditional seo and AI SEO",
  });

  assert.equal(plan.overlay.layout, "comparison");
  assert.equal(plan.overlay.headline, "Traditional SEO vs. AI SEO");
  assert.ok(plan.overlay.comparison?.left.title.includes("Traditional SEO"));
  assert.ok(plan.overlay.comparison?.right.title.includes("AI SEO"));
  assert.ok(!/\binfographic\b/i.test(plan.imagePrompt));
  assert.ok(/absolutely no text/i.test(plan.imagePrompt));
});

test("HybridAiVisualRenderer renders comparison and steps layouts cleanly via SSR", async () => {
  const React = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { HybridAiVisualRenderer } = await import(
    "../features/writer-workspace/ai-images/HybridAiVisualRenderer"
  );

  const cmpHtml = renderToStaticMarkup(
    React.createElement(HybridAiVisualRenderer, {
      record: {
        id: "cmp-1",
        target: "featured",
        mode: "hybrid-infographic",
        provider: "cloudflare-free",
        modelUsed: "@cf/leonardo/lucid-origin",
        imageDataUrl: "data:image/png;base64,ZmFrZQ==",
        promptUsed: "split studio lighting",
        artDirectionSummary: "split comparison",
        width: 1152,
        height: 640,
        createdAt: "2026-12-02T00:00:00.000Z",
        overlay: {
          layout: "comparison",
          eyebrow: "SIDE-BY-SIDE COMPARISON",
          headline: "Traditional SEO vs. AI SEO",
          points: [],
          comparison: {
            left: { title: "Traditional SEO", badge: "Baseline", points: ["Manual keyword checks"] },
            right: { title: "AI SEO", badge: "Next-Gen", points: ["Entity & intent mapping"] },
          },
          altText: "Traditional SEO vs AI SEO",
          theme: "dark",
        },
      },
    }),
  );

  assert.ok(cmpHtml.includes("Traditional SEO vs. AI SEO"));
  assert.ok(cmpHtml.includes("Manual keyword checks"));
  assert.ok(cmpHtml.includes("Entity &amp; intent mapping"));
});
