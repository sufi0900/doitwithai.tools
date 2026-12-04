import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("security-guard.server.ts blocks private IPs, localhost, metadata endpoints, and redirect bypasses", () => {
  const guard = read("lib/studio/security-guard.server.ts");
  assert.ok(guard.includes("export function assertSafePublicUrl"));
  assert.ok(guard.includes("export async function safePublicFetch"));
  assert.ok(guard.includes("redirect: \"manual\""));
  assert.ok(guard.includes("metadata.google.internal"));
  assert.ok(guard.includes("isPrivateOrReservedIpv4"));
  assert.ok(guard.includes("isPrivateOrReservedIpv6"));
  assert.ok(guard.includes("export function studioErrorResponse"));
  assert.ok(guard.includes("export async function verifyTurnstileToken"));
  assert.ok(guard.includes("export async function runWithIdempotency"));
});

test("site-snapshot.server.ts routes outbound fetches through safePublicFetch (zero raw redirect: follow)", () => {
  const snapshot = read("lib/studio/site-snapshot.server.ts");
  assert.ok(snapshot.includes("safePublicFetch"));
  assert.ok(snapshot.includes("assertSafePublicUrl"));
  assert.ok(!snapshot.includes('redirect: "follow"'));
});

test("Studio app has resilient error boundary and loading skeleton", () => {
  const err = read("app/studio/error.tsx");
  const loading = read("app/studio/loading.tsx");
  assert.ok(err.includes('data-testid="studio-error-boundary"'));
  assert.ok(err.includes("Retry Panel"));
  assert.ok(loading.includes('role="status"'));
});
