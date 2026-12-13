import assert from "node:assert/strict";
import { test } from "node:test";
import { POST as recordUse } from "../app/api/tools/usage/route";
import { tools } from "../features/tool-catalog/catalog";
import {
  measuredToolIds,
  resolveCanonicalToolSlug,
  shouldRecordToolRun,
} from "../features/tools-workspace/tool-usage";

test("only canonical public tool pages can report completed runs across the full catalog", () => {
  assert.equal(shouldRecordToolRun("meta-title-generator", "/tools/meta-title-generator", ""), true);
  assert.equal(resolveCanonicalToolSlug("/tools/on-page-ai-seo-analyzer", ""), "on-page-ai-seo-analyzer");
  for (const search of ["?embed=1", "?studio=1", "?app=1"]) {
    assert.equal(shouldRecordToolRun("meta-title-generator", "/tools/meta-title-generator", search), false);
    assert.equal(resolveCanonicalToolSlug("/tools/meta-title-generator", search), undefined);
  }
  assert.equal(shouldRecordToolRun("meta-title-generator", "/studio/vault", ""), false);
  assert.equal(measuredToolIds.size, tools.length);
  for (const id of [
    "keyword-clustering-tool",
    "meta-title-generator",
    "schema-markup-generator",
    "on-page-ai-seo-analyzer",
    "core-web-vitals-checker",
    "seo-content-pricing-calculator",
    "ai-automation-roi-calculator",
    "ai-workflow-blueprint-generator",
  ]) {
    assert.equal(measuredToolIds.has(id), true, `Expected ${id} in measuredToolIds`);
  }
});

test("the count endpoint rejects cross-site events and unknown tools", async () => {
  const runId = "01234567-89ab-4def-8012-3456789abcde";
  function request(site: string, toolId: string) {
    return new Request("https://preview.example/api/tools/usage", {
      method: "POST",
      headers: { "sec-fetch-site": site, "Content-Type": "application/json" },
      body: JSON.stringify({ toolId, runId }),
    });
  }
  assert.equal((await recordUse(request("cross-site", "meta-title-generator"))).status, 403);
  assert.equal((await recordUse(request("same-origin", "unknown"))).status, 400);
});
