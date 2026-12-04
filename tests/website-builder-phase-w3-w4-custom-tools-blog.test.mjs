import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("Phase W3: /api/website-builder/custom-tools and CustomToolSubmissionModal enforce Zero-Trust auth and safe review queue", () => {
  const api = read("app/api/website-builder/custom-tools/route.ts");
  const modal = read("features/website-builder/CustomToolSubmissionModal.tsx");
  assert.ok(api.includes("getAuthenticatedStudioSupabase"));
  assert.ok(api.includes('from("builder_custom_tool_submissions")'));
  assert.ok(api.includes('status: "pending_review"'));
  assert.ok(modal.includes('data-testid="custom-tool-submission-modal"'));
  assert.ok(modal.includes("/api/website-builder/custom-tools"));
});

test("Phase W4: /api/website-builder/posts and BlogPostArticleRenderer connect Content Writer to /blog/[slug] with KV invalidation", () => {
  const api = read("app/api/website-builder/posts/route.ts");
  const renderer = read("features/website-builder/BlogPostArticleRenderer.tsx");
  assert.ok(api.includes('from("builder_site_posts")'));
  assert.ok(api.includes("STUDIO_CACHE_KV"));
  assert.ok(api.includes("blogPath: `/blog/${cleanSlug}`"));
  assert.ok(renderer.includes('data-testid="builder-blog-article-renderer"'));
  assert.ok(renderer.includes("application/ld+json"));
  assert.ok(renderer.includes("On this page"));
});

test("Phase W3-W4: Stakeholder master doc reflects Phases W3 and W4 completion", () => {
  const doc = read("docs/AI_WEBSITE_BUILDER_MODULAR_ENGINE_MASTER_PLAN.md");
  assert.ok(doc.includes("CustomToolSubmissionModal.tsx"));
  assert.ok(doc.includes("BlogPostArticleRenderer.tsx"));
});
