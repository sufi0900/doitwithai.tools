import { createHash } from "node:crypto";
import {
  STUDIO_PLAN_POLICIES,
  getNextUpgradeTier,
  type StudioPlanTier,
} from "@/lib/billing/studio-plans";
import {
  getStudioCacheKv,
  readStudioKvJson,
  resolveEdgeClientFingerprint,
  writeStudioKvJson,
} from "@/lib/studio/cloudflare-bindings.server";

export interface GrowthAllowanceDecision {
  allowed: boolean;
  code?:
    | "PLAN_UPGRADE_REQUIRED"
    | "PLATFORM_LIMIT_REACHED"
    | "COOLDOWN_ACTIVE"
    | "DAILY_QUOTA_EXCEEDED"
    | "MONTHLY_QUOTA_EXCEEDED"
    | "CONFLICT_IN_PROGRESS";
  message?: string;
  upgradeTarget?: StudioPlanTier;
  retryAfterSec?: number;
  nextAllowedAt?: string;
}

const localMemoryStore = new Map<string, { value: unknown; expiresAt: number }>();

function readLocal<T>(key: string): T | null {
  const entry = localMemoryStore.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    localMemoryStore.delete(key);
    return null;
  }
  return entry.value as T;
}

function writeLocal(key: string, value: unknown, ttlSec: number): void {
  if (localMemoryStore.size > 1500) {
    const now = Date.now();
    for (const [k, v] of localMemoryStore) {
      if (v.expiresAt <= now) localMemoryStore.delete(k);
    }
  }
  localMemoryStore.set(key, {
    value,
    expiresAt: Date.now() + Math.max(5, ttlSec) * 1000,
  });
}

function deleteLocal(key: string): void {
  localMemoryStore.delete(key);
}

function hashId(raw: string): string {
  return createHash("sha256").update(raw).digest("hex").slice(0, 24);
}

function currentUtcDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function currentUtcMonthKey(): string {
  const d = new Date();
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

/**
 * Pure, unit-testable plan evaluator for connecting a new tracked social platform.
 */
export function evaluateGrowthAccountAllowance(params: {
  existingPlatformIds: string[];
  targetPlatformId: string;
  tier: StudioPlanTier;
  enforcementEnabled: boolean;
}): GrowthAllowanceDecision {
  if (!params.enforcementEnabled) return { allowed: true };

  const policy = STUDIO_PLAN_POLICIES[params.tier];
  const maxPlatforms = policy.limits.growthTrackedPlatformsMax;
  if (maxPlatforms < 0) return { allowed: true };

  const target = params.targetPlatformId.trim().toLowerCase();
  const existing = Array.from(
    new Set(params.existingPlatformIds.map((p) => p.trim().toLowerCase())),
  );

  // Updating an already-connected platform is always allowed
  if (existing.includes(target)) return { allowed: true };

  if (existing.length >= maxPlatforms) {
    const nextTier = getNextUpgradeTier(params.tier) ?? "pro";
    return {
      allowed: false,
      code: "PLATFORM_LIMIT_REACHED",
      upgradeTarget: nextTier,
      message: `Your ${policy.label} plan tracks up to ${maxPlatforms} social platforms per workspace. Remove a platform or upgrade to ${STUDIO_PLAN_POLICIES[nextTier].label} to track more.`,
    };
  }

  return { allowed: true };
}

/**
 * Graceful downgrade guard: if a user downgraded and currently holds more tracked platforms
 * than their tier permits, keep historical data read-only visible and permit live syncs
 * only for the top `maxPlatforms` ordered platforms until extras are removed or re-upgraded.
 */
export function evaluateGrowthSyncSlot(params: {
  orderedAccountIds: string[];
  targetAccountId: string;
  tier: StudioPlanTier;
  enforcementEnabled: boolean;
}): GrowthAllowanceDecision {
  if (!params.enforcementEnabled) return { allowed: true };
  const policy = STUDIO_PLAN_POLICIES[params.tier];
  const maxPlatforms = policy.limits.growthTrackedPlatformsMax;
  if (maxPlatforms < 0) return { allowed: true };

  const activeWindow = params.orderedAccountIds.slice(0, maxPlatforms);
  if (
    params.orderedAccountIds.length > maxPlatforms &&
    !activeWindow.includes(params.targetAccountId)
  ) {
    const nextTier = getNextUpgradeTier(params.tier) ?? "pro";
    return {
      allowed: false,
      code: "PLATFORM_LIMIT_REACHED",
      upgradeTarget: nextTier,
      message: `Your ${policy.label} plan supports syncing up to ${maxPlatforms} active platforms. Historical data for extra platforms stays intact in read-only mode — remove extra platforms or upgrade to ${STUDIO_PLAN_POLICIES[nextTier].label}.`,
    };
  }

  return { allowed: true };
}

/**
 * Enforces per-channel sync cooldown AND daily sync cap via Cloudflare KV (with memory fallback).
 */
export async function checkAndConsumeSyncQuota(params: {
  userId: string;
  accountId: string;
  tier: StudioPlanTier;
  enforcementEnabled: boolean;
  dryRun?: boolean;
}): Promise<GrowthAllowanceDecision & { dailyUsed?: number; dailyLimit?: number }> {
  const policy = STUDIO_PLAN_POLICIES[params.tier];
  const cooldownSec = Math.max(60, policy.limits.growthSyncCooldownSec);
  const dailyLimit = policy.limits.growthDailySyncCap;
  const nowMs = Date.now();

  const cooldownKey = `growth:v1:cd:${hashId(`${params.userId}:${params.accountId}`)}`;
  const cachedCd =
    (await readStudioKvJson<{ nextAllowedAtMs: number }>(cooldownKey)) ??
    readLocal<{ nextAllowedAtMs: number }>(cooldownKey);

  if (
    params.enforcementEnabled &&
    cachedCd &&
    cachedCd.nextAllowedAtMs > nowMs
  ) {
    const retryAfterSec = Math.max(
      1,
      Math.ceil((cachedCd.nextAllowedAtMs - nowMs) / 1000),
    );
    return {
      allowed: false,
      code: "COOLDOWN_ACTIVE",
      retryAfterSec,
      nextAllowedAt: new Date(cachedCd.nextAllowedAtMs).toISOString(),
      message: `This channel was recently synced. Next live sync unlocks in ${
        retryAfterSec >= 3600
          ? `${Math.ceil(retryAfterSec / 3600)}h`
          : `${Math.ceil(retryAfterSec / 60)}m`
      } (${policy.label} plan cooldown).`,
    };
  }

  const dayKey = currentUtcDateKey();
  const dailyKey = `growth:v1:day:${dayKey}:${hashId(params.userId)}`;
  const cachedDay =
    (await readStudioKvJson<{ count: number }>(dailyKey)) ??
    readLocal<{ count: number }>(dailyKey);
  const dailyUsed = cachedDay?.count ?? 0;

  if (params.enforcementEnabled && dailyLimit > 0 && dailyUsed >= dailyLimit) {
    const nextTier = getNextUpgradeTier(params.tier) ?? "pro";
    return {
      allowed: false,
      code: "DAILY_QUOTA_EXCEEDED",
      upgradeTarget: nextTier,
      dailyUsed,
      dailyLimit,
      message: `Daily live sync limit reached (${dailyLimit}/day on ${policy.label}). Resets at 00:00 UTC or upgrade to ${STUDIO_PLAN_POLICIES[nextTier].label}.`,
    };
  }

  if (!params.dryRun) {
    const nextAllowedAtMs = nowMs + cooldownSec * 1000;
    writeLocal(cooldownKey, { nextAllowedAtMs }, cooldownSec);
    await writeStudioKvJson(cooldownKey, { nextAllowedAtMs }, cooldownSec);

    const nextCount = dailyUsed + 1;
    writeLocal(dailyKey, { count: nextCount }, 86_400);
    await writeStudioKvJson(dailyKey, { count: nextCount }, 86_400);
    return {
      allowed: true,
      dailyUsed: nextCount,
      dailyLimit,
      nextAllowedAt: new Date(nextAllowedAtMs).toISOString(),
    };
  }

  return { allowed: true, dailyUsed, dailyLimit };
}

/**
 * Monthly R2 proof screenshot upload cap per subscription plan.
 */
export async function checkAndConsumeProofUploadQuota(params: {
  userId: string;
  tier: StudioPlanTier;
  enforcementEnabled: boolean;
}): Promise<GrowthAllowanceDecision & { used?: number; limit?: number }> {
  const policy = STUDIO_PLAN_POLICIES[params.tier];
  const limit = policy.limits.growthProofUploadsPerMonth;
  if (!params.enforcementEnabled || limit < 0) {
    return { allowed: true, used: 0, limit };
  }

  const monthKey = currentUtcMonthKey();
  const key = `growth:v1:proof:${monthKey}:${hashId(params.userId)}`;
  const cached =
    (await readStudioKvJson<{ count: number }>(key)) ??
    readLocal<{ count: number }>(key);
  const used = cached?.count ?? 0;

  if (used >= limit) {
    const nextTier = getNextUpgradeTier(params.tier) ?? "pro";
    return {
      allowed: false,
      code: "MONTHLY_QUOTA_EXCEEDED",
      upgradeTarget: nextTier,
      used,
      limit,
      message: `Monthly proof screenshot limit reached (${limit}/month on ${policy.label}). Upgrade to ${STUDIO_PLAN_POLICIES[nextTier].label} for higher proof storage.`,
    };
  }

  const next = used + 1;
  writeLocal(key, { count: next }, 35 * 86_400);
  await writeStudioKvJson(key, { count: next }, 35 * 86_400);
  return { allowed: true, used: next, limit };
}

/**
 * In-flight concurrency lock preventing double-click sync storms or parallel OAuth refreshes.
 */
export async function acquireGrowthMutexLock(
  scope: string,
  ttlSec = 30,
): Promise<boolean> {
  const key = `growth:v1:lock:${hashId(scope)}`;
  const nowMs = Date.now();
  const existing =
    (await readStudioKvJson<{ expiresAtMs: number }>(key)) ??
    readLocal<{ expiresAtMs: number }>(key);
  if (existing && existing.expiresAtMs > nowMs) {
    return false;
  }
  const payload = { expiresAtMs: nowMs + ttlSec * 1000 };
  writeLocal(key, payload, ttlSec);
  await writeStudioKvJson(key, payload, Math.max(60, ttlSec));
  return true;
}

export async function releaseGrowthMutexLock(scope: string): Promise<void> {
  const key = `growth:v1:lock:${hashId(scope)}`;
  deleteLocal(key);
  try {
    const kv = await getStudioCacheKv();
    if (kv && typeof kv.delete === "function") {
      await kv.delete(key);
    }
  } catch {
    /* ignore */
  }
}

/**
 * Upstream Provider Circuit Breaker:
 * Opens for 5 minutes after 3 consecutive upstream 429/5xx failures within 2 minutes.
 */
interface CircuitState {
  failures: number;
  windowStartMs: number;
  openUntilMs: number;
}

export async function checkProviderCircuitBreaker(
  provider: string,
): Promise<{ open: boolean; retryAfterSec?: number }> {
  const key = `growth:v1:cb:${provider.toLowerCase()}`;
  const state =
    (await readStudioKvJson<CircuitState>(key)) ?? readLocal<CircuitState>(key);
  const nowMs = Date.now();
  if (state && state.openUntilMs > nowMs) {
    return {
      open: true,
      retryAfterSec: Math.max(1, Math.ceil((state.openUntilMs - nowMs) / 1000)),
    };
  }
  return { open: false };
}

export async function recordProviderFailure(provider: string): Promise<void> {
  const key = `growth:v1:cb:${provider.toLowerCase()}`;
  const nowMs = Date.now();
  const existing =
    (await readStudioKvJson<CircuitState>(key)) ?? readLocal<CircuitState>(key);
  const inWindow = existing && nowMs - existing.windowStartMs <= 120_000;
  const failures = inWindow ? existing.failures + 1 : 1;
  const openUntilMs = failures >= 3 ? nowMs + 300_000 : 0;
  const next: CircuitState = {
    failures,
    windowStartMs: inWindow ? existing.windowStartMs : nowMs,
    openUntilMs,
  };
  writeLocal(key, next, 360);
  await writeStudioKvJson(key, next, 360);
}

export async function recordProviderSuccess(provider: string): Promise<void> {
  const key = `growth:v1:cb:${provider.toLowerCase()}`;
  deleteLocal(key);
  try {
    const kv = await getStudioCacheKv();
    if (kv && typeof kv.delete === "function") {
      await kv.delete(key);
    }
  } catch {
    /* ignore */
  }
}

/**
 * Strict public IP sliding-window rate limiter for `GET /api/social-tracker/verify`
 * (max 10 requests per 60 seconds per IP fingerprint).
 */
export async function checkPublicVerifyRateLimit(
  request: Request,
  maxPerMinute = 10,
): Promise<{ allowed: boolean; retryAfterSec?: number; remaining: number }> {
  const fp = resolveEdgeClientFingerprint(request);
  const minuteBucket = Math.floor(Date.now() / 60_000);
  const key = `growth:v1:pubverify:${minuteBucket}:${fp}`;
  const existing =
    (await readStudioKvJson<{ count: number }>(key)) ??
    readLocal<{ count: number }>(key);
  const count = (existing?.count ?? 0) + 1;
  if (count > maxPerMinute) {
    return { allowed: false, retryAfterSec: 60, remaining: 0 };
  }
  writeLocal(key, { count }, 70);
  await writeStudioKvJson(key, { count }, 70);
  return {
    allowed: true,
    remaining: Math.max(0, maxPerMinute - count),
  };
}
