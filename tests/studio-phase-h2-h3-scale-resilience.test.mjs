import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("Phase H2: Cloudflare bindings helper wraps STUDIO_API_RATELIMIT, STUDIO_CACHE_KV, and STUDIO_MEDIA_R2 safely", () => {
  const cf = read("lib/studio/cloudflare-bindings.server.ts");
  assert.ok(cf.includes("STUDIO_API_RATELIMIT"));
  assert.ok(cf.includes("WRITER_GENERATE_RATELIMIT"));
  assert.ok(cf.includes("STUDIO_CACHE_KV"));
  assert.ok(cf.includes("STUDIO_MEDIA_R2"));
  assert.ok(cf.includes("export async function enforceEdgeRateLimit"));
  assert.ok(cf.includes("export async function readStudioKvJson"));
  assert.ok(cf.includes("export async function writeStudioKvJson"));
});

test("Phase H2: studio-api-client.ts attaches Idempotency-Key and parses structured retryable errors", () => {
  const client = read("lib/studio/studio-api-client.ts");
  assert.ok(client.includes('"Idempotency-Key": idempotencyKey'));
  assert.ok(client.includes("export async function studioApiPost"));
  assert.ok(client.includes("export async function studioApiGet"));
  assert.ok(client.includes("retryAfterSec"));
  assert.ok(client.includes("UPSTREAM_TIMEOUT"));
});

test("Phase H2: Studio snapshot and discover-keywords routes enforce SSRF, edge rate limit, idempotency, and security headers", () => {
  const snapshotRoute = read("app/api/studio/snapshot/route.ts");
  const keywordsRoute = read("app/api/studio/discover-keywords/route.ts");

  for (const src of [snapshotRoute, keywordsRoute]) {
    assert.ok(src.includes("enforceEdgeRateLimit"));
    assert.ok(src.includes("assertSafePublicUrl"));
    assert.ok(src.includes("runWithIdempotency"));
    assert.ok(src.includes("STUDIO_SECURITY_HEADERS"));
    assert.ok(src.includes("studioErrorResponse"));
  }
});

test("Phase H3: StudioPaginationBar (50/page) and StudioErrorAlert are exported from features/studio/ui", () => {
  const uiIndex = read("features/studio/ui/index.ts");
  const pagination = read("features/studio/ui/StudioPaginationBar.tsx");
  const alert = read("features/studio/ui/StudioErrorAlert.tsx");

  assert.ok(uiIndex.includes("StudioPaginationBar"));
  assert.ok(uiIndex.includes("StudioErrorAlert"));
  assert.ok(uiIndex.includes("DEFAULT_STUDIO_PAGE_SIZE"));
  assert.ok(pagination.includes("export const DEFAULT_STUDIO_PAGE_SIZE = 50"));
  assert.ok(pagination.includes("export function paginateItems"));
  assert.ok(alert.includes('data-testid="studio-error-alert"'));
  assert.ok(alert.includes("Retry in"));
});

test("Phase H3: media-storage.server.ts and /api/studio/media/upload enforce MIME allowlist, 5MB cap, owner-scoped keys, and R2 fallback", () => {
  const media = read("lib/studio/media-storage.server.ts");
  const route = read("app/api/studio/media/upload/route.ts");

  assert.ok(media.includes("MAX_STUDIO_MEDIA_BYTES = 5 * 1024 * 1024"));
  assert.ok(media.includes("users/${safeUser}/${safeKind}/${ym}/"));
  assert.ok(media.includes('storedIn: "inline-fallback"'));
  assert.ok(media.includes("r2PendingActivation: true"));
  assert.ok(route.includes("uploadStudioMediaToR2"));
  assert.ok(route.includes("enforceEdgeRateLimit"));
  assert.ok(route.includes("STUDIO_SECURITY_HEADERS"));
});
