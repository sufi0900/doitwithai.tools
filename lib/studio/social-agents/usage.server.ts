import "server-only";

import { getStudioCacheKv } from "@/lib/studio/cloudflare-bindings.server";
import { STUDIO_PLAN_POLICIES, type StudioPlanTier } from "@/lib/billing/studio-plans";

export interface MonthlySocialAgentUsage {
  platformAudits: number;
  ideaBatches: number;
  keyframeAudits: number;
  caVerifications: number;
  caVisionAudits: number;
  gritMinerExtractions: number;
}

const DEFAULT_USAGE: MonthlySocialAgentUsage = {
  platformAudits: 0,
  ideaBatches: 0,
  keyframeAudits: 0,
  caVerifications: 0,
  caVisionAudits: 0,
  gritMinerExtractions: 0,
};

function currentMonthKey(): string {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
}

function usageKvKey(userId: string): string {
  return `social_agent_usage:v1:${currentMonthKey()}:${userId}`;
}

function auditCooldownKvKey(userId: string, siteScopeId: string, platformKey: string): string {
  return `social_audit_cd:v1:${userId}:${siteScopeId}:${platformKey}`;
}

export async function getMonthlySocialAgentUsage(
  userId: string,
): Promise<MonthlySocialAgentUsage> {
  try {
    const kv = await getStudioCacheKv();
    if (!kv) return { ...DEFAULT_USAGE };
    const raw = await kv.get(usageKvKey(userId), "json");
    if (!raw || typeof raw !== "object") return { ...DEFAULT_USAGE };
    const rec = raw as Partial<MonthlySocialAgentUsage>;
    return {
      platformAudits: Math.max(0, Number(rec.platformAudits || 0)),
      ideaBatches: Math.max(0, Number(rec.ideaBatches || 0)),
      keyframeAudits: Math.max(0, Number(rec.keyframeAudits || 0)),
      caVerifications: Math.max(0, Number(rec.caVerifications || 0)),
      caVisionAudits: Math.max(0, Number(rec.caVisionAudits || 0)),
      gritMinerExtractions: Math.max(0, Number(rec.gritMinerExtractions || 0)),
    };
  } catch {
    return { ...DEFAULT_USAGE };
  }
}

export async function incrementMonthlySocialAgentUsage(
  userId: string,
  delta: Partial<MonthlySocialAgentUsage>,
): Promise<MonthlySocialAgentUsage> {
  const current = await getMonthlySocialAgentUsage(userId);
  const next: MonthlySocialAgentUsage = {
    platformAudits: current.platformAudits + (delta.platformAudits || 0),
    ideaBatches: current.ideaBatches + (delta.ideaBatches || 0),
    keyframeAudits: current.keyframeAudits + (delta.keyframeAudits || 0),
    caVerifications: current.caVerifications + (delta.caVerifications || 0),
    caVisionAudits: current.caVisionAudits + (delta.caVisionAudits || 0),
    gritMinerExtractions: current.gritMinerExtractions + (delta.gritMinerExtractions || 0),
  };
  try {
    const kv = await getStudioCacheKv();
    if (kv) {
      await kv.put(usageKvKey(userId), JSON.stringify(next), {
        expirationTtl: 60 * 60 * 24 * 40,
      });
    }
  } catch {
    // non-fatal when KV unavailable in local dev
  }
  return next;
}

export async function checkPlatformAuditCooldown(params: {
  userId: string;
  siteScopeId: string;
  platformKey: string;
  tier: StudioPlanTier;
  enforcementEnabled: boolean;
}): Promise<{ allowed: boolean; retryAfterSec?: number }> {
  if (!params.enforcementEnabled || params.tier === "unlimited") {
    return { allowed: true };
  }
  const cooldownSec =
    STUDIO_PLAN_POLICIES[params.tier].limits.socialPlatformAuditCooldownSec;
  if (cooldownSec <= 0) return { allowed: true };
  try {
    const kv = await getStudioCacheKv();
    if (!kv) return { allowed: true };
    const tsRaw = await kv.get(
      auditCooldownKvKey(params.userId, params.siteScopeId, params.platformKey),
    );
    if (!tsRaw) return { allowed: true };
    const lastMs = Number(tsRaw);
    if (!Number.isFinite(lastMs)) return { allowed: true };
    const elapsedSec = Math.floor((Date.now() - lastMs) / 1000);
    if (elapsedSec < cooldownSec) {
      return {
        allowed: false,
        retryAfterSec: Math.max(1, cooldownSec - elapsedSec),
      };
    }
  } catch {
    return { allowed: true };
  }
  return { allowed: true };
}

export async function markPlatformAuditCooldown(params: {
  userId: string;
  siteScopeId: string;
  platformKey: string;
  tier: StudioPlanTier;
}): Promise<void> {
  const cooldownSec = Math.max(
    60,
    STUDIO_PLAN_POLICIES[params.tier].limits.socialPlatformAuditCooldownSec,
  );
  try {
    const kv = await getStudioCacheKv();
    if (kv) {
      await kv.put(
        auditCooldownKvKey(params.userId, params.siteScopeId, params.platformKey),
        String(Date.now()),
        { expirationTtl: cooldownSec },
      );
    }
  } catch {
    // non-fatal
  }
}

export function checkMonthlySocialAgentLimit(params: {
  tier: StudioPlanTier;
  enforcementEnabled: boolean;
  usage: MonthlySocialAgentUsage;
  metric: keyof MonthlySocialAgentUsage;
}): {
  allowed: boolean;
  used: number;
  limit: number;
  upgradeTarget: StudioPlanTier | null;
  message?: string;
} {
  const policy = STUDIO_PLAN_POLICIES[params.tier];
  const limitMap: Record<keyof MonthlySocialAgentUsage, number> = {
    platformAudits: policy.limits.socialPlatformAuditsPerMonth,
    ideaBatches: policy.limits.socialIdeaBatchesPerMonth,
    keyframeAudits: policy.limits.socialKeyframeAuditsPerMonth,
    caVerifications: policy.limits.caVerificationsPerMonth,
    caVisionAudits: policy.limits.caVisionAuditsPerMonth,
    gritMinerExtractions: policy.limits.gritMinerExtractionsPerMonth,
  };
  const labelMap: Record<keyof MonthlySocialAgentUsage, string> = {
    platformAudits: "Platform Brand DNA audits",
    ideaBatches: "Post Idea Card batches",
    keyframeAudits: "Screen-recording keyframe audits",
    caVerifications: "Content Authority (CA) verifications",
    caVisionAudits: "External Vision screenshot audits",
    gritMinerExtractions: "Grit Miner AI chat extractions",
  };

  const limit = limitMap[params.metric];
  const used = params.usage[params.metric];
  const upgradeTarget: StudioPlanTier | null =
    params.tier === "free"
      ? "starter"
      : params.tier === "starter"
        ? "pro"
        : params.tier === "pro"
          ? "agency"
          : null;

  if (!params.enforcementEnabled || params.tier === "unlimited" || limit < 0) {
    return { allowed: true, used, limit: -1, upgradeTarget: null };
  }
  if (limit === 0) {
    return {
      allowed: false,
      used,
      limit,
      upgradeTarget,
      message: `${labelMap[params.metric]} unlock on ${upgradeTarget ? STUDIO_PLAN_POLICIES[upgradeTarget].label : "Pro"} plans.`,
    };
  }
  if (used >= limit) {
    return {
      allowed: false,
      used,
      limit,
      upgradeTarget,
      message: `Monthly limit reached (${used}/${limit} ${labelMap[params.metric]} on ${policy.label}). Upgrade for higher capacity.`,
    };
  }
  return { allowed: true, used, limit, upgradeTarget };
}
