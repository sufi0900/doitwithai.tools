import assert from "node:assert/strict";
import test from "node:test";
import { buildSectionInternalLinkHint, requestSchema } from "./generation.server";
import { enhanceSectionLinkingPayload } from "./internal-linking-engine";
import { lintSectionMarkdown } from "./markdown-linter";
import { prepareCloudProjectPayload } from "./writer-cloud";
import type { Project } from "./types";

test("enhanceSectionLinkingPayload always satisfies requestSchema even with verbose tool_app candidates and 20+ links", () => {
  const longSnippet =
    "Interactive SEO diagnostic utility that evaluates query impressions, position distribution, click-through rate deltas, and zero-click voice SERP opportunity clusters across your connected site.";
  const payload: Record<string, unknown> = {
    operation: "section",
    requestId: "req-voice-serp-test-001",
    brief: "Optimizing for Zero-Click Voice SERPs: A Practical Guide for modern search teams.",
    keyword: "zero-click voice serps",
    section: {
      heading: "Structuring Answers for Voice Assistants and Featured Snippets",
      subheadings: ["Conversational query patterns", "Schema markup verification"],
      words: 350,
    },
    outline: [
      { heading: "Structuring Answers for Voice Assistants and Featured Snippets", subheadings: [] },
      { heading: "Measuring Voice SERP Visibility", subheadings: [] },
    ],
    priorSections: [],
    verifiedLinks: [
      {
        url: "https://doitwithai.tools/tools/gsc-striking-distance-finder",
        title: "GSC Striking Distance & Opportunity Finder | Free SEO Tool — Do It With AI Tools",
        kind: "internal",
        snippet: longSnippet,
        capabilities: "A".repeat(420),
        nonCapabilities: "B".repeat(420),
      },
      {
        url: "https://doitwithai.tools/pricing",
        title: "Pricing Plans for Creators and Agencies — Do It With AI Tools",
        kind: "internal",
        snippet: longSnippet,
      },
      {
        url: "https://doitwithai.tools/guides/voice-search-optimization",
        title: "Complete Guide to Voice Search Optimization",
        kind: "internal",
        snippet: longSnippet,
      },
      ...Array.from({ length: 18 }, (_, i) => ({
        url: `https://developers.google.com/search/docs/example-${i}`,
        title: `Google Search Documentation Reference ${i} — ${"X".repeat(310)}`,
        kind: "external" as const,
        snippet: "Y".repeat(400),
      })),
    ],
  };

  enhanceSectionLinkingPayload(payload);

  const parsed = requestSchema.parse(payload);
  assert.ok(parsed.verifiedLinks.length <= 20, "verifiedLinks must be capped at <= 20");
  for (const link of parsed.verifiedLinks) {
    assert.ok((link.snippet || "").length <= 320, `snippet too long: ${(link.snippet || "").length}`);
    assert.ok(link.title.length <= 300, `title too long: ${link.title.length}`);
  }
});

test("prepareCloudProjectPayload compacts oversized inline base64 images while preserving prose and overlay metadata", () => {
  const hugePng = `data:image/png;base64,${"A".repeat(1_800_000)}`;
  const project = {
    projectId: "proj-test-cloud-1",
    projectTitle: "Optimizing for Zero-Click Voice SERPs",
    sections: [
      { id: "sec-1", heading: "Intro", bodyMarkdown: "Important prose that must never be lost." },
    ],
    writerWorkspace: {
      featuredAiImage: {
        id: "feat-1",
        target: "featured",
        mode: "featured-banner",
        provider: "cloudflare-free",
        modelUsed: "flux-1-schnell",
        imageDataUrl: hugePng,
        promptUsed: "editorial illustration",
        artDirectionSummary: "clean banner",
        width: 1200,
        height: 630,
        createdAt: "2026-12-17T00:00:00Z",
      },
      sectionAiImages: {
        "sec-1": {
          id: "img-1",
          target: "section",
          mode: "hybrid-infographic",
          provider: "cloudflare-free",
          modelUsed: "flux-1-schnell",
          imageDataUrl: hugePng,
          promptUsed: "infographic",
          artDirectionSummary: "diagram",
          overlay: {
            headline: "Voice SERP Workflow",
            points: ["Point 1", "Point 2"],
            altText: "Voice SERP diagram",
            theme: "light",
          },
          width: 1200,
          height: 800,
          createdAt: "2026-12-17T00:00:00Z",
        },
      },
    },
  } as unknown as Project;

  const compacted = prepareCloudProjectPayload(project);
  const compactedBytes = new TextEncoder().encode(JSON.stringify(compacted)).byteLength;

  assert.ok(compactedBytes < 3_400_000, `Expected compacted size < 3.4MB, got ${compactedBytes}`);
  // Original local object must not be mutated
  assert.equal(
    (project.writerWorkspace as any).featuredAiImage.imageDataUrl.length,
    hugePng.length,
  );
  // Prose and overlay metadata remain 100% intact
  assert.equal((compacted.sections as any)[0].bodyMarkdown, "Important prose that must never be lost.");
  assert.equal((compacted.writerWorkspace as any).sectionAiImages["sec-1"].overlay.headline, "Voice SERP Workflow");
});

test("lintSectionMarkdown deduplicates identical URLs linked twice in the same section", () => {
  const input = [
    "Content must satisfy [E-E-A-T criteria](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) for voice results.",
    "",
    "Teams also review [Google's People Also Ask reports](https://developers.google.com/search/docs/fundamentals/creating-helpful-content/) for query ideas.",
  ].join("\n");

  const result = lintSectionMarkdown(input, { topic: "voice serps" });
  const linkCount = (result.markdown.match(/creating-helpful-content/g) || []).length;
  assert.equal(linkCount, 1, "Same URL must only be hyperlinked once per section");
  assert.ok(result.markdown.includes("Google's People Also Ask reports"), "Second anchor text should remain as clean prose");
});

test("buildSectionInternalLinkHint encourages natural linking instead of unlinked bold mentions", () => {
  const hint = buildSectionInternalLinkHint({
    internalCandidates: [
      {
        url: "https://example.com/guides/voice-seo",
        title: "Voice SEO Playbook",
        snippet: "Practical voice search optimization checklist",
      },
    ],
  });
  assert.ok(hint.includes("aim for 1 genuinely helpful internal link"), "Should encourage balanced natural internal linking");
  assert.ok(hint.includes("rather than leaving it as unlinked **bold** text"), "Should prevent bold-only unlinked tool/page mentions");
});

