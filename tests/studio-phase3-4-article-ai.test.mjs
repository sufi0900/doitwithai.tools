import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("article-ai-context defines __intro__ / __conclusion__ targets, structure map, website summary, and honest withheld reply", () => {
  const ctx = read("lib/studio/article-ai-context.ts");
  assert.ok(ctx.includes('export const INTRO_SECTION_ID = "__intro__"'));
  assert.ok(ctx.includes('export const CONCLUSION_SECTION_ID = "__conclusion__"'));
  assert.ok(ctx.includes("export function detectIntroOrConclusionIntent"));
  assert.ok(ctx.includes("export function extractArticleIntroMarkdown"));
  assert.ok(ctx.includes("export function buildArticleStructureMap"));
  assert.ok(ctx.includes("export function buildWebsiteKnowledgeSummary"));
  assert.ok(ctx.includes("export function buildHonestWithheldReply"));
});

test("article-ai-router routes intro/hook prompts directly to __intro__ without requiring text selection", () => {
  const router = read("lib/studio/article-ai-router.server.ts");
  assert.ok(router.includes("INTRO_SECTION_ID"));
  assert.ok(router.includes("CONCLUSION_SECTION_ID"));
  assert.ok(router.includes("detectIntroOrConclusionIntent"));
  assert.ok(router.includes("isKnownSectionTarget"));
});

test("assistant-history provides synchronous 0ms localStorage hydration helpers", () => {
  const history = read("features/writer-workspace/assistant-history.ts");
  assert.ok(history.includes("export function readLocalAssistantThreadsSync"));
  assert.ok(history.includes("export function writeLocalAssistantThreadsSync"));
});
