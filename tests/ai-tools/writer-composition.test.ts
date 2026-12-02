import assert from "node:assert/strict";
import test from "node:test";
import JSZip from "jszip";
import { POST } from "@/app/api/writer-workspace/generate-image/route";
import { POST as replaceArtwork } from "@/app/api/writer-workspace/infographic-artwork/route";
import { importBlogProjectJsonFile, serializeBlogProjectToJson } from "@/lib/blog-writer/project-storage-db";
import { epubBytes, htmlArticle } from "@/features/writer-workspace/assets";
import { blankProject, makeSection, patchWorkspace, workspace } from "@/features/writer-workspace/model";
import { compositionSchema, figureValue, verifyComposition, type Composition } from "@/features/writer-workspace/ai-images/composition";
import {
  compositionSvgFromDataUrl, createCompositionArtifact, extractCompositionArtwork, renderComposition,
} from "@/features/writer-workspace/ai-images/composition-svg";
import { isEditableComposition } from "@/features/writer-workspace/ai-images/types";
import { claimWriterAssetReload, writerAssetRecoveryScript } from "@/features/writer-workspace/refresh-recovery";
import { paidOrganicReference } from "@/features/writer-workspace/ai-images/composition-reference.server";
import { baselineCompositionIntent, readCompositionSources } from "@/features/writer-workspace/ai-images/composition.server";
import type { WriterAiImageGenerateRequest, WriterAiImageRecord } from "@/features/writer-workspace/ai-images/types";

const input: WriterAiImageGenerateRequest = {
  mode: "hybrid-infographic", target: "section", articleTitle: "AI search guides",
  userPrompt: "Combine statistical data about AI impact on Google ranking with a timeline and flowchart",
};

const first = "When an AI summary appeared, readers clicked a traditional result in 8% of the observed visits.";
const second = "When an AI summary did not appear, readers clicked a traditional result in 15%.";
const page = {
  id: "S1", title: "Publisher’s independent study", url: "https://research.example.org/study",
  text: `${first}\n${second}\nThe study examined click behaviour and did not measure ranking position itself.`,
};
const chart = {
  kind: "figures", title: "Observed traditional result clicks", presentation: "bars", sourceId: "S1",
  values: [
    { label: "AI summary present", reported: "8%", quote: first },
    { label: "Without an AI summary", reported: "15%", quote: second },
  ],
} satisfies Composition["blocks"][number];
const timeline = {
  kind: "timeline", title: "Follow-up steps and dates",
  events: [
    { label: "Week 1", title: "Build a baseline", detail: "Record clicks and impressions for the relevant queries." },
    { label: "Week 2", title: "Recheck the cohort", detail: "Use the same device group and compare observation windows." },
  ],
} satisfies Composition["blocks"][number];
const flow = {
  kind: "flow", title: "کیا Evidence دستیاب ہے؟",
  nodes: [
    { title: "Was a source available?", detail: "صرف original publisher سے تصدیق کریں۔", links: [{ label: "Yes", to: 2 }, { label: "No", to: 3 }] },
    { title: "Publish", detail: "Show the result with a citation and note what it measures.", links: [] },
    { title: "Review again", detail: "Find the original publication or narrow the question.", links: [] },
  ],
} satisfies Composition["blocks"][number];
const comparison = {
  kind: "comparison", title: "How to read each metric",
  columns: ["Metric", "What you can say"],
  rows: [["CTR", "The share of impressions that led to a click."], ["Rank", "The position of a result in the search results."]],
} satisfies Composition["blocks"][number];
const visual: Composition = {
  title: "AI search & measured engagement",
  note: "The study measured clicks, so ranking changes remain unverified.",
  blocks: [chart, timeline, flow, comparison],
};
const pixel = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==";

test("keeps statistics, workflow, and mixed intent distinct", () => {
  const mixed = baselineCompositionIntent(input);
  assert.equal(mixed.layout, "mixed");
  assert.equal(mixed.research, true);
  assert.equal(mixed.figures, true);
  assert.equal(baselineCompositionIntent({ ...input, userPrompt: "a statistical data about AI impact on Google ranking" }).layout, "statistical");
  const workflow = baselineCompositionIntent({ ...input, userPrompt: "Show a workflow for adapting to AI Overviews" });
  assert.equal(workflow.layout, "flowchart");
  assert.equal(workflow.research, false);
  assert.equal(baselineCompositionIntent({ ...input, requestedLayout: "comparison" }).layout, "comparison");
});

test("only uses attributed numbers from actual publisher text, without charting incomparable units", () => {
  const fallback = verifyComposition({
    ...visual, blocks: [{ ...chart, values: [
      chart.values[0],
      { label: "Partial figure", reported: "5%", quote: second },
      { label: "Unit removed", reported: "15", quote: second },
      { label: "Invented figure", reported: "99%", quote: "Invented research says that 99% of readers clicked." },
    ] }, { ...chart, sourceId: "S99" }],
  }, [page]);
  assert.equal(fallback.composition.blocks.length, 1);
  const figures = fallback.composition.blocks[0];
  assert.equal(figures.kind, "figures");
  if (figures.kind !== "figures") return;
  assert.equal(figures.presentation, "metrics");
  assert.deepEqual(figures.values.map(({ reported }) => reported), ["8%"]);
  assert.match(fallback.composition.note, /figures could not be confirmed/);
  assert.deepEqual(figureValue("۱۵٫۵٪"), { amount: 15.5, unit: "%" });
  assert.equal(verifyComposition({ ...visual, blocks: [chart] }, []).composition.blocks.length, 0);
});

test("renders distinct sections and RTL labels in both orientations with a validated artwork slot", () => {
  const verified = verifyComposition(compositionSchema.parse(visual), [page]);
  const portrait = renderComposition(verified.composition, verified.sources, "portrait", pixel);
  const landscape = renderComposition(verified.composition, verified.sources, "landscape", pixel);
  assert.ok(portrait.height > portrait.width);
  assert.ok(landscape.width > landscape.height);
  for (const { svg } of [portrait, landscape]) {
    for (const kind of ["figures", "timeline", "flow", "comparison", "artwork"]) assert.match(svg, new RegExp(`data-block="${kind}"`));
    assert.match(svg, /AI search &amp; measured engagement/);
    assert.match(svg, /direction="rtl"[^>]*>کیا Evidence دستیاب ہے؟/);
    assert.match(svg, /Yes → 2.*No → 3/);
    assert.match(svg, /Source \[1\]/);
    assert.match(svg, /clip-path="url\(#artwork-crop\)"/);
    assert.match(svg, /research\.example\.org/);
  }
  assert.doesNotMatch(renderComposition(visual, [], "portrait", "https://example.org/image.png").svg, /data-block="artwork"/);
});

test("rejects invalid branch links and misaligned comparison rows", () => {
  const checked = verifyComposition({
    ...visual,
    blocks: [{
      ...flow,
      nodes: [{ ...flow.nodes[0], links: [{ label: "Self", to: 1 }, { label: "Outside", to: 5 }] }, ...flow.nodes.slice(1)],
    }, { ...comparison, rows: [...comparison.rows, ["unsupported", "extra", "column"]] }],
  }, [page]);
  assert.deepEqual(checked.composition.blocks.map(({ kind }) => kind), ["comparison"]);
  assert.equal(checked.composition.blocks[0].kind === "comparison" && checked.composition.blocks[0].rows.length, 2);
});

test("uses real publisher text from a grounded link without requiring a search snippet", async () => {
  const found = await readCompositionSources(input, baselineCompositionIntent(input), new AbortController().signal, [],
    async ({ requireUsableSources }) => {
      assert.equal(requireUsableSources, false);
      return { searchQueries: [], groundedSummary: "", provider: "gemini-google-search", groundedSources: [
        { url: page.url, title: "Publisher", snippet: "" },
      ] };
    },
    async (url) => ({
      url, status: 200, headers: {}, redirects: [],
      html: `<html><head><title>Publisher &amp; study</title></head><body><article><p>Preview teaser.</p></article><div role="main"><p>${first}</p><p>${second}</p><p hidden>Not part of the article.</p></div></body></html>`,
    }),
  );
  assert.equal(found[0].title, "Publisher & study");
  assert.ok(found[0].text.includes(first));
  assert.ok(found[0].text.includes(second));
  assert.doesNotMatch(found[0].text, /Preview teaser|Not part of the article/);
});

test("a failing Writer asset can trigger a single recovery reload without reloading unrelated errors", () => {
  const items = new Map<string, string>();
  const storage = { getItem: (key: string) => items.get(key) ?? null, setItem: (key: string, value: string) => { items.set(key, value); } };
  const asset = { name: "ChunkLoadError", message: "Loading chunk 501 failed." };
  assert.equal(claimWriterAssetReload(new TypeError("Selection was out of range"), storage, 100), false);
  assert.equal(claimWriterAssetReload(asset, storage, 100), true);
  assert.equal(claimWriterAssetReload(asset, storage, 101), false);
  assert.equal(claimWriterAssetReload(asset, storage, 60_101), true);
  assert.equal(claimWriterAssetReload(asset, { ...storage, getItem: () => { throw new Error("Unavailable"); } }), false);
});

test("the early Writer script reloads only for its own missing Next assets", () => {
  class Script { constructor(readonly src: string) {} }
  class Link { constructor(readonly href: string, readonly rel: string) {} }
  const stored = new Map<string, string>();
  const storage = { getItem: (key: string) => stored.get(key) ?? null, setItem: (key: string, value: string) => { stored.set(key, value); } };
  let listener: ((event: { target: unknown }) => void) | undefined;
  let reloads = 0;
  const page = { pathname: "/studio/writer", origin: "https://example.org", reload: () => { reloads++; } };
  const install = new Function("location", "window", "sessionStorage", "HTMLScriptElement", "HTMLLinkElement", "setTimeout", writerAssetRecoveryScript);
  install(page, { addEventListener: (_name: string, handler: typeof listener) => { listener = handler; } }, storage, Script, Link,
    (callback: () => void) => callback());
  assert.ok(listener);
  listener({ target: new Script("https://example.org/analytics.js") });
  listener({ target: new Script("https://another.example/_next/static/chunks/test.js") });
  assert.equal(reloads, 0);
  listener({ target: new Script("https://example.org/_next/static/chunks/test.js") });
  listener({ target: new Link("https://example.org/_next/static/test.css", "stylesheet") });
  assert.equal(reloads, 1);
});

test("API reads real page content before generation and returns the same scene with or without optional artwork", async (t) => {
  const env = {
    STUDIO_GEMINI_API_KEY: "fixture-studio-key", SERPER_API_KEY: "fixture-search-key",
    STUDIO_UNLIMITED_TESTING: "true", CLOUDFLARE_ACCOUNT_ID: "fixture-account", CLOUDFLARE_AI_API_TOKEN: "fixture-token",
  };
  const previous = Object.keys(env).map((key) => [key, process.env[key]] as const);
  const previousWorker = Object.getOwnPropertyDescriptor(globalThis, "WebSocketPair");
  Object.assign(process.env, env);
  Object.defineProperty(globalThis, "WebSocketPair", { configurable: true, value: class {} });
  t.after(() => {
    for (const [key, value] of previous) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    if (previousWorker) Object.defineProperty(globalThis, "WebSocketPair", previousWorker);
    else Reflect.deleteProperty(globalThis, "WebSocketPair");
  });

  let artworkFails = false;
  let pageUnavailable = false;
  const destinations: string[] = [];
  let providerCalls = 0;
  t.mock.method(globalThis, "fetch", async (url: string, init?: RequestInit) => {
    providerCalls++;
    destinations.push(new URL(url).hostname);
    if (url === page.url) return new Response(`<html><head><title>${page.title}</title></head><body><article><p>${first}</p><p>${second}</p></article></body></html>`, {
      status: pageUnavailable ? 404 : 200, headers: { "Content-Type": "text/html" },
    });
    if (url === "https://google.serper.dev/search") return Response.json({ organic: [{ link: page.url, title: page.title, snippet: "Unsupported snippet says 99%." }] });
    if (new URL(url).hostname === "api.cloudflare.com") return artworkFails
      ? Response.json({}, { status: 503 }) : Response.json({ result: { image: pixel.split(",")[1] } });
    if (new URL(url).hostname === "generativelanguage.googleapis.com") {
      const payload = String(init?.body);
      if (payload.includes("Explain this topic qualitatively")) {
        return Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify({
          title: "A visual overview", blocks: [comparison],
        }) }] } }] });
      }
      const data = payload.includes("publisherPages") ? {
        ...visual, artworkPrompt: "A neutral editorial illustration of a person observing search analytics",
      } : { layout: "mixed", topic: "AI search", research: true, figures: true, queries: ["original study AI search clicks"] };
      return Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(data) }] } }] });
    }
    throw new Error(`Unexpected fetch ${url}`);
  });
  const run = (extra: Partial<WriterAiImageGenerateRequest>) => POST(new Request("https://example.org/api/writer-workspace/generate-image", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...input, ...extra }),
  }));
  const preview = await run({ previewPromptOnly: true });
  assert.equal((await preview.json()).plan.layout, "mixed");
  assert.equal(providerCalls, 1);
  const response = await run({ includeArtwork: true, compositionFormat: "landscape" });
  const body = await response.json();
  assert.equal(response.status, 200, JSON.stringify(body));
  const svg = Buffer.from(body.image.imageDataUrl.split(",")[1], "base64").toString("utf8");
  assert.match(svg, /data-block="artwork"/);
  assert.match(svg, /15%/);
  assert.doesNotMatch(svg, /99%/);
  assert.equal(body.image.composition.sources[0].url, page.url);
  assert.equal(body.image.composition.scene.blocks[0].values[0].quote, first);
  assert.ok(isEditableComposition(body.image));

  destinations.length = 0;
  const updateArt = (prompt: string) => replaceArtwork(new Request("https://example.org/api/writer-workspace/infographic-artwork", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt }),
  }));
  assert.equal((await updateArt("")).status, 400);
  const updatedArtwork = await updateArt("Draw a simple pastel telescope on a rooftop");
  assert.equal(updatedArtwork.status, 200);
  assert.equal((await updatedArtwork.json()).artwork, pixel);
  assert.deepEqual(destinations, ["api.cloudflare.com"]);

  artworkFails = true;
  assert.equal((await updateArt("Another artwork attempt")).status, 502);
  const partial = await run({ includeArtwork: true });
  const withoutArt = await partial.json();
  assert.equal(partial.status, 200);
  assert.match(withoutArt.notice, /Artwork was unavailable/);
  assert.doesNotMatch(Buffer.from(withoutArt.image.imageDataUrl.split(",")[1], "base64").toString("utf8"), /data-block="artwork"/);

  pageUnavailable = true;
  const unreadable = await run({});
  assert.equal(unreadable.status, 422);
  assert.equal((await unreadable.json()).code, "evidence_unavailable");
  const paidPrompt = "create an image of statistical data about paid vs organic ranking effects";
  const fallback = await run({ userPrompt: paidPrompt });
  const fallbackBody = await fallback.json();
  assert.equal(fallback.status, 200, JSON.stringify({ error: fallbackBody.error }));
  assert.match(fallbackBody.notice, /published 2012 study/);
  assert.match(fallbackBody.image.composition.sources[0].url, /research\.google/);
  const figures = fallbackBody.image.composition.scene.blocks[0];
  assert.deepEqual(figures.values.map((value) => value.reported), ["50%", "100%"]);
  assert.equal(paidOrganicReference(paidPrompt + " latest studies"), undefined);

  const overview = await run({ conceptualOnly: true });
  const overviewBody = await overview.json();
  assert.equal(overview.status, 200);
  assert.match(overviewBody.image.composition.scene.note, /No verified statistics/);
  assert.deepEqual(overviewBody.image.composition.sources, []);
  assert.equal((await run({ sourceUrl: "http://127.0.0.1/feed" })).status, 400);
});


test("keeps the editable scene, evidence, and original artwork through project backups and independent edits", async () => {
  const evidence = verifyComposition(visual, [page]);
  const scene = evidence.composition;
  const original = createCompositionArtifact(scene, evidence.sources, "portrait", pixel);
  const edited = createCompositionArtifact({
    ...scene, title: "Revised headline — بدلی ہوئی سرخی",
    blocks: [scene.blocks[2], scene.blocks[0], scene.blocks[1], scene.blocks[3]],
  }, evidence.sources, "landscape", extractCompositionArtwork(original.imageDataUrl));
  assert.equal(extractCompositionArtwork(edited.imageDataUrl), pixel);
  assert.deepEqual(edited.composition.scene.blocks[1], scene.blocks[0]);
  assert.deepEqual(edited.composition.sources, original.composition.sources);
  assert.match(compositionSvgFromDataUrl(edited.imageDataUrl), /Revised headline/);
  assert.ok(edited.width > edited.height);
  const withoutArt = createCompositionArtifact(edited.composition.scene, edited.composition.sources, edited.composition.format);
  assert.equal(extractCompositionArtwork(withoutArt.imageDataUrl), undefined);
  assert.deepEqual(withoutArt.composition, edited.composition);

  const section = makeSection({ heading: "Search results and measurement", subheadings: [] }, 0);
  const record: WriterAiImageRecord = {
    id: "editable-composition", target: "section", sectionKey: section.id, mode: "hybrid-infographic",
    provider: "writer-rendered", modelUsed: "writer-composition", createdAt: new Date().toISOString(),
    promptUsed: "Create a sourced infographic", ...edited,
  };
  const legacy: WriterAiImageRecord = { ...record, composition: { format: "portrait", sources: evidence.sources } };
  assert.equal(isEditableComposition(legacy), false);

  const project = patchWorkspace({ ...blankProject(), sections: [section] }, {
    sectionAiImages: { [section.id]: record },
  });
  const restored = importBlogProjectJsonFile(serializeBlogProjectToJson(project));
  const stored = workspace(restored).sectionAiImages?.[section.id];
  assert.ok(isEditableComposition(stored));
  assert.deepEqual(stored, JSON.parse(JSON.stringify(record)));
  assert.ok(htmlArticle(restored).includes(record.imageDataUrl));
  const { bytes } = await epubBytes(restored);
  const book = await JSZip.loadAsync(bytes);
  const svgFile = Object.keys(book.files).find((path) => path.startsWith("OEBPS/images/section-") && path.endsWith(".svg"));
  assert.ok(svgFile);
  assert.equal(await book.file(svgFile)?.async("string"), compositionSvgFromDataUrl(record.imageDataUrl));
});
