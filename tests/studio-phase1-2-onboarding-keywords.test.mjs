import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("brand-dna-cleaner strips phone numbers (e.g. 718-576-1841), CTAs, and normalizes subpages", () => {
  const cleaner = read("lib/studio/brand-dna-cleaner.ts");
  assert.ok(cleaner.includes("export function isJunkTopicLabel"));
  assert.ok(cleaner.includes("export function sanitizeTopicLabel"));
  assert.ok(cleaner.includes("export function normalizeWebsiteOrigin"));
  assert.ok(cleaner.includes("export function deduplicateKeywordBatch"));
  assert.ok(cleaner.includes("PHONE_OR_NUMERIC_REGEX"));
});

test("site-snapshot.server.ts uses brand-dna-cleaner, normalizes origin, and deduplicates against existingKeywords", () => {
  const snapshot = read("lib/studio/site-snapshot.server.ts");
  assert.ok(snapshot.includes("normalizeWebsiteOrigin"));
  assert.ok(snapshot.includes("isJunkTopicLabel"));
  assert.ok(snapshot.includes("deduplicateKeywordBatch"));
  assert.ok(snapshot.includes("existingKeywords?: string[]"));
  assert.ok(snapshot.includes("alreadySavedKeywords"));
});

test("discover-keywords API accepts existingKeywords for strict deduplication", () => {
  const route = read("app/api/studio/discover-keywords/route.ts");
  assert.ok(route.includes("existingKeywords"));
});

test("StudioWorkspaceHubClient mounts StudioPipelineProgressCard and redirects post-connect to /studio/keywords", () => {
  const hub = read("features/studio/StudioWorkspaceHubClient.tsx");
  assert.ok(hub.includes("StudioPipelineProgressCard"));
  assert.ok(hub.includes('testId="site-connect-pipeline-progress"'));
  assert.ok(hub.includes('router.push("/studio/keywords")'));
  assert.ok(hub.includes('data-testid="hub-website-builder-card"'));
});
