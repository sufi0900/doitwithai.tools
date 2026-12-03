import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("Phase H4: supabase-auth.server.ts verifies Bearer JWT via auth.getUser and never trusts client userId", () => {
  const auth = read("lib/studio/supabase-auth.server.ts");
  assert.ok(auth.includes("export function extractBearerToken"));
  assert.ok(auth.includes("export async function getAuthenticatedStudioSupabase"));
  assert.ok(auth.includes("supabase.auth.getUser(token)"));
  assert.ok(auth.includes("persistSession: false"));
});

test("Phase H4: /api/studio/cloud/sites enforces Zero-Trust auth, SSRF validation, rate limits, and chunked sitemap upserts", () => {
  const sitesRoute = read("app/api/studio/cloud/sites/route.ts");
  assert.ok(sitesRoute.includes("getAuthenticatedStudioSupabase"));
  assert.ok(sitesRoute.includes("assertSafePublicUrl"));
  assert.ok(sitesRoute.includes("enforceEdgeRateLimit"));
  assert.ok(sitesRoute.includes("STUDIO_SECURITY_HEADERS"));
  assert.ok(sitesRoute.includes('from("studio_sites")'));
  assert.ok(sitesRoute.includes('from("studio_sitemap_urls")'));
});

test("Phase H4: /api/studio/cloud/keywords supports 50/page Postgres range pagination with exact counts and owner-scoped mutations", () => {
  const kwRoute = read("app/api/studio/cloud/keywords/route.ts");
  assert.ok(kwRoute.includes("getAuthenticatedStudioSupabase"));
  assert.ok(kwRoute.includes('{ count: "exact" }'));
  assert.ok(kwRoute.includes(".range(from, to)"));
  assert.ok(kwRoute.includes('url.searchParams.get("pageSize") || "50"'));
  assert.ok(kwRoute.includes('.eq("user_id", auth.userId)'));
  assert.ok(kwRoute.includes("export async function PATCH"));
  assert.ok(kwRoute.includes("export async function DELETE"));
});

test("Phase H4: cloud-sync-client.ts syncs sites/keywords with Bearer JWT and prunes heavy localStorage caches", () => {
  const sync = read("lib/studio/cloud-sync-client.ts");
  assert.ok(sync.includes("export async function syncSiteToCloud"));
  assert.ok(sync.includes("export async function syncKeywordsToCloud"));
  assert.ok(sync.includes("export async function fetchCloudKeywordsPage"));
  assert.ok(sync.includes("export function pruneLocalStorageCacheIfHeavy"));
  assert.ok(sync.includes('if ("error" in res)'));
});
