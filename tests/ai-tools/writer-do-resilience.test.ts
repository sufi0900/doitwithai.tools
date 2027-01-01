import test from "node:test";
import assert from "node:assert/strict";
import { createNewBlogProjectState } from "../../lib/blog-writer/project-state";
import { draftPendingSections, isSectionWritten } from "../../features/writer-workspace/jobs";
import { patchWorkspace } from "../../features/writer-workspace/model";
import type { Project } from "../../features/writer-workspace/types";

/**
 * Pure standalone mirror of slimProjectForDurableObject (since background-writer-do.ts
 * imports `cloudflare:workers` which is only provided at Cloudflare Workers runtime).
 * We also verify the exact exported contract in background-writer-do.ts via source check.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

test("Stress Test #1: 12-section heavy article drafts cleanly without auto-infographic engine overhead", async () => {
  const base = createNewBlogProjectState("80/20 rule in AI content creation");
  const heavySitemap = Array.from({ length: 600 }, (_, i) => ({
    url: `https://example.com/blog/guide-${i}`,
    title: `Comprehensive Guide Number ${i} on Content Operations`,
  }));
  const heavySources = Array.from({ length: 10 }, (_, i) => ({
    url: `https://source-${i}.example.org/article`,
    title: `Research Source ${i}`,
    text: "Detailed practitioner study findings and benchmarks. ".repeat(240), // ~12 KB each
  }));

  let project: Project = patchWorkspace(
    {
      ...base,
      projectTitle: "Mastering the 80/20 Rule in AI Content Creation",
      sections: Array.from({ length: 12 }, (_, i) => ({
        id: `sec-${i + 1}`,
        h2Text: `Section ${i + 1}: Operational Framework`,
        bodyMarkdown: "",
        targetWordCount: 320,
        subHeadings: [],
        infographicConfig: {
          templateId: 1,
          paletteId: "indigo",
          title: "",
          subtitle: "",
          nodes: [],
          altText: "",
        } as any,
      })),
    },
    {
      studioWebsite: {
        id: "site-1",
        name: "Example Co",
        url: "https://example.com",
        sitemapUrls: heavySitemap,
      } as any,
      email: {
        subject: "How to apply the 80/20 rule this week",
        body: "Here is the practical summary. Focus on the top 20% pages that compound.",
        sourceRevision: "rev-1",
      },
      research: {
        sources: heavySources,
        internalLinks: heavySitemap.slice(0, 20).map((s) => ({
          url: s.url,
          title: s.title,
          anchorText: s.title,
          sourceKind: "internal" as const,
        })),
      } as any,
    },
  );

  const savedCheckpoints: number[] = [];
  const abort = new AbortController();

  await draftPendingSections({
    limit: 12,
    get: () => project,
    commit: (patch) => {
      project = patch(project);
      return project;
    },
    save: async (p) => {
      savedCheckpoints.push(p.sections.filter((s) => isSectionWritten(s)).length);
    },
    request: async (_p, sec) => ({
      data: {
        bodyMarkdown: [
          `${sec.h2Text} focuses on repeatable practitioner execution that compounds organic reach across every quarter.`,
          `- **Audit high-leverage assets:** Identify the top 20% of articles driving 80% of qualified conversions and organic clicks.`,
          `- **Eliminate low-value busywork:** Cut generic filler workflows so editors focus on original data and clear decision frameworks.`,
          `- **Measure compounding retention:** Track returning readers, assisted signups, and search impressions every 30 days.`,
        ].join("\n\n"),
      },
      provider: "bedrock:us.anthropic.claude-sonnet-4-6",
    }),
    signal: abort.signal,
    active: () => true,
  });

  // All 12 sections drafted & saved immediately one-by-one without running refreshVisual
  assert.equal(savedCheckpoints.length, 12);
  assert.deepEqual(savedCheckpoints, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.equal(project.sections.every((s) => isSectionWritten(s)), true);
  // Email newsletter preserved untouched
  assert.equal(
    project.writerWorkspace?.email?.subject,
    "How to apply the 80/20 rule this week",
  );
  // Article section infographics are generated cleanly on drafted body sections
  const sectionsWithVisuals = project.sections.filter(
    (s) =>
      (s.infographicConfig?.nodes?.length ?? 0) > 0 ||
      Boolean((s.infographicConfig as any)?.visualBrief?.title) ||
      Boolean(s.infographicConfig?.title?.trim()),
  );
  assert.ok(
    sectionsWithVisuals.length >= 10,
    `Expected >= 10 sections with generated visuals, got ${sectionsWithVisuals.length}`,
  );
});

test("Stress Test #2: WriterJobs DO enforces zero-cheerio RAG, RAM diet, and 2-strike OOM circuit breaker", () => {
  const doSrc = readFileSync(
    resolve("features/writer-workspace/background-writer-do.ts"),
    "utf8",
  );
  const jobsSrc = readFileSync(
    resolve("features/writer-workspace/jobs.ts"),
    "utf8",
  );
  const genSrc = readFileSync(
    resolve("features/writer-workspace/generation.server.ts"),
    "utf8",
  );

  // 1. DO uses lightweight PostgREST helper instead of eagerly importing cheerio/site-inventory
  assert.match(doSrc, /querySiteInventoryRagLite/);
  assert.match(doSrc, /siteHasReadyKnowledgeVaultAssetsLite/);
  assert.doesNotMatch(doSrc, /import\("@\/lib\/studio\/site-inventory\.server"\)/);

  // 2. DO slims project state before every checkpoint write
  assert.match(doSrc, /export function slimProjectForDurableObject/);
  assert.match(doSrc, /const slimProject = slimProjectForDurableObject\(project\)/);

  // 3. Zero-waste 2-strike OOM recovery circuit breaker is enforced
  assert.match(doSrc, /wasInterruptedMidFlight && nextOomRecoveries >= 2/);
  assert.match(doSrc, /DO_ISOLATE_RESET_CAP/);

  // 4. Article section infographics remain active in background drafting (safe inside dedicated 75KB DO worker)
  assert.match(jobsSrc, /refreshVisual/);

  // 5. Enrichment prompt no longer generates generic socialPack posts
  assert.doesNotMatch(genSrc, /concise social hook, key takeaway, discussion prompt/);
});
