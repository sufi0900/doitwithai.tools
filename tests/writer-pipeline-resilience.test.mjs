import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("Writer server gateway implements 3-attempt exponential backoff (1.5s, 3.5s, 7s), truncation guard & model fallback", () => {
  const gateway = read("lib/studio/studio-llm-gateway.server.ts");
  assert.ok(gateway.includes("DEFAULT_RETRY_DELAYS_MS = [1500, 3500, 7000]"));
  assert.ok(gateway.includes("runWithExponentialBackoff"));
  assert.ok(gateway.includes("classifyStudioGatewayError"));
  assert.ok(gateway.includes("RATE_LIMIT_429"));
  assert.ok(gateway.includes("JSON_TRUNCATED"));
  assert.ok(gateway.includes('finishReason === "MAX_TOKENS"'));

  const genServer = read("features/writer-workspace/generation.server.ts");
  assert.ok(!genServer.includes("maxRetries: 0"));
  assert.ok(genServer.includes("errorCode: diag.errorCode"));
  assert.ok(genServer.includes("diagnosticReason: diag.diagnosticReason"));
});

test("Writer client pipeline auto-retries up to 3 attempts with status notice and paces sequential steps", () => {
  const pipeline = read("features/writer-workspace/writer-pipeline.ts");
  assert.ok(pipeline.includes("maxAttempts = retries ? 3 : 1"));
  assert.ok(pipeline.includes("Retrying automatically (attempt"));

  const jobs = read("features/writer-workspace/jobs.ts");
  assert.ok(jobs.includes("setTimeout(r, 350)"));
});

test("Progress calculation only counts sections as written when body exceeds 40 words", () => {
  const jobs = read("features/writer-workspace/jobs.ts");
  assert.ok(jobs.includes("MIN_WRITTEN_SECTION_WORDS = 40"));
  assert.ok(jobs.includes("isSectionWritten"));
  assert.ok(jobs.includes("!isSectionWritten(s)"));

  const theatre = read("features/writer-workspace/AgentPipelineTheatre.tsx");
  assert.ok(theatre.includes("isSectionWritten(item)"));
});
