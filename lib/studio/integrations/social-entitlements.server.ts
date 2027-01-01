import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  STUDIO_PLAN_POLICIES,
  getNextUpgradeTier,
  type StudioPlanTier,
} from "@/lib/billing/studio-plans";
import {
  readStudioKvJson,
  writeStudioKvJson,
} from "@/lib/studio/cloudflare-bindings.server";

export const DIRECT_SOCIAL_PROVIDERS = new Set<string>([
  "facebook",
  "instagram",
  "threads",
  "youtube",
  "tiktok",
  "bluesky",
  "linkedin",
  "pinterest",
]);

export const DIRECT_SOCIAL_VIDEO_PROVIDERS = new Set<string>([
  "youtube",
  "tiktok",
]);

export interface MonthlySocialPublishUsage {
  monthKey: string;
  publishes: number;
  videoUploads: number;
}

export interface SocialQuotaSummary {
  planTier: StudioPlanTier;
  planLabel: string;
  enforcementEnabled: boolean;
  maxChannels: number;
  connectedSocialCount: number;
  connectedSocialProviders: string[];
  activeAllowedProviders: string[];
  overChannelLimit: boolean;
  publishesUsed: number;
  publishesLimit: number;
  videoUploadsUsed: number;
  videoUploadsLimit: number;
  videoUnlocked: boolean;
  maxVideoMb: number;
}

export interface SocialAllowanceDecision {
  allowed: boolean;
  code?: "PLAN_UPGRADE_REQUIRED" | "CHANNEL_LIMIT_REACHED" | "QUOTA_EXCEEDED";
  message?: string;
  upgradeTarget?: StudioPlanTier;
  /** For Meta OAuth (FB + IG), whether a second channel slot is available */
  allowSecondMetaChannel?: boolean;
}

const localUsageMap = new Map<string, MonthlySocialPublishUsage>();

function currentSocialMonthKey(): string {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
}

function socialUsageKvKey(userId: string, monthKey: string): string {
  const hash = createHash("sha256")
    .update(`${userId}:${monthKey}`)
    .digest("hex")
    .slice(0, 24);
  return `studio:social-pub:usage:v1:${hash}`;
}

export async function getMonthlySocialPublishUsage(
  userId: string,
): Promise<MonthlySocialPublishUsage> {
  const monthKey = currentSocialMonthKey();
  const key = socialUsageKvKey(userId, monthKey);
  const cached = await readStudioKvJson<MonthlySocialPublishUsage>(key).catch(
    () => null,
  );
  if (cached && cached.monthKey === monthKey) {
    return {
      monthKey,
      publishes: Number(cached.publishes || 0),
      videoUploads: Number(cached.videoUploads || 0),
    };
  }
  return (
    localUsageMap.get(key) || {
      monthKey,
      publishes: 0,
      videoUploads: 0,
    }
  );
}

export async function incrementMonthlySocialPublishUsage(
  userId: string,
  delta: Partial<Pick<MonthlySocialPublishUsage, "publishes" | "videoUploads">>,
): Promise<MonthlySocialPublishUsage> {
  const current = await getMonthlySocialPublishUsage(userId);
  const next: MonthlySocialPublishUsage = {
    monthKey: current.monthKey,
    publishes: current.publishes + (delta.publishes || 0),
    videoUploads: current.videoUploads + (delta.videoUploads || 0),
  };
  const key = socialUsageKvKey(userId, current.monthKey);
  if (localUsageMap.size > 500) localUsageMap.clear();
  localUsageMap.set(key, next);
  await writeStudioKvJson(key, next, 35 * 86_400).catch(() => {});
  return next;
}

/**
 * Pure, unit-testable plan evaluator for connecting a direct social publishing channel.
 * Supports reconnecting an already-connected channel without consuming an extra slot,
 * enforces Pro+ gating on video channels (YouTube Shorts & TikTok), and prevents
 * Meta dual-connect (FB + IG) from silently over-allocating Free's 1-channel slot.
 */
export function evaluateSocialConnectAllowance(params: {
  connectedProviders: string[];
  targetProvider: string;
  tier: StudioPlanTier;
  enforcementEnabled: boolean;
  selectedSocialChannels?: string[];
}): SocialAllowanceDecision {
  const policy = STUDIO_PLAN_POLICIES[params.tier];
  const provider = params.targetProvider.trim().toLowerCase();

  if (!params.enforcementEnabled) {
    return { allowed: true, allowSecondMetaChannel: true };
  }

  // Unified Free (2) / Starter (3) Active Social Channel Gate across Integrations, Social Studio & Team Feed
  const planChannelsCap = policy.limits.socialChannelsMax;
  const picked = (params.selectedSocialChannels || [])
    .map((c) => c.trim().toLowerCase())
    .filter(Boolean);
  if (planChannelsCap > 0 && planChannelsCap < 13 && picked.length > 0) {
    const allowedSet = new Set(picked.slice(0, planChannelsCap));
    const providerAllowed =
      provider === "meta"
        ? allowedSet.has("facebook") || allowedSet.has("instagram")
        : allowedSet.has(provider);
    if (!providerAllowed) {
      const nextTier = getNextUpgradeTier(params.tier) ?? "pro";
      return {
        allowed: false,
        code: "CHANNEL_LIMIT_REACHED",
        upgradeTarget: nextTier,
        message: `Your ${policy.label} plan restricts active integrations, publishing, and Team Feed strictly to your ${planChannelsCap} selected social channel${planChannelsCap === 1 ? "" : "s"} (${picked.slice(0, planChannelsCap).join(", ")}). Upgrade to ${STUDIO_PLAN_POLICIES[nextTier].label} to unlock all 13 channels.`,
      };
    }
  }

  // Video publishing channels (YouTube Shorts & TikTok) are Pro+
  if (
    DIRECT_SOCIAL_VIDEO_PROVIDERS.has(provider) &&
    !policy.features.directSocialVideoPublishUnlocked
  ) {
    return {
      allowed: false,
      code: "PLAN_UPGRADE_REQUIRED",
      upgradeTarget: "pro",
      message: `Direct video publishing (${provider === "youtube" ? "YouTube Shorts" : "TikTok"}) is available on Pro and Agency plans. Upgrade to Pro to connect and upload videos directly.`,
    };
  }

  const maxChannels = policy.limits.directSocialChannelsMax;
  if (maxChannels < 0) {
    return { allowed: true, allowSecondMetaChannel: true };
  }

  const connectedSocial = Array.from(
    new Set(
      params.connectedProviders
        .map((p) => p.trim().toLowerCase())
        .filter((p) => DIRECT_SOCIAL_PROVIDERS.has(p)),
    ),
  );

  // Meta OAuth links Facebook Page + optionally Instagram Business
  if (provider === "meta") {
    const hasFb = connectedSocial.includes("facebook");
    const hasIg = connectedSocial.includes("instagram");
    const alreadyLinkedCount = (hasFb ? 1 : 0) + (hasIg ? 1 : 0);
    const otherConnectedCount = connectedSocial.length - alreadyLinkedCount;
    const availableForMeta = maxChannels - otherConnectedCount;

    if (availableForMeta <= 0 && alreadyLinkedCount === 0) {
      const nextTier = getNextUpgradeTier(params.tier) ?? "pro";
      return {
        allowed: false,
        code: "CHANNEL_LIMIT_REACHED",
        upgradeTarget: nextTier,
        message: `Your ${policy.label} plan includes ${maxChannels} connected direct social channel${maxChannels === 1 ? "" : "s"} per website. Disconnect an existing channel or upgrade to ${STUDIO_PLAN_POLICIES[nextTier].label} to connect more.`,
      };
    }

    return {
      allowed: true,
      allowSecondMetaChannel: availableForMeta >= 2,
    };
  }

  // Reconnecting an already-connected provider is always allowed
  if (connectedSocial.includes(provider)) {
    return { allowed: true };
  }

  if (connectedSocial.length >= maxChannels) {
    const nextTier = getNextUpgradeTier(params.tier) ?? "pro";
    return {
      allowed: false,
      code: "CHANNEL_LIMIT_REACHED",
      upgradeTarget: nextTier,
      message: `Your ${policy.label} plan includes up to ${maxChannels} connected direct social channel${maxChannels === 1 ? "" : "s"} per website. Disconnect an older channel or upgrade to ${STUDIO_PLAN_POLICIES[nextTier].label} for more slots.`,
    };
  }

  return { allowed: true };
}

/**
 * Pure, unit-testable plan evaluator for publishing a live post via Direct 1-Click Publish.
 * Enforces video tier lock, graceful downgrade channel ceiling, and monthly publish quota.
 */
export function evaluateSocialPublishAllowance(params: {
  /** Connected direct social providers ordered most-recently-updated first */
  connectedProvidersOrdered: string[];
  targetProvider: string;
  tier: StudioPlanTier;
  enforcementEnabled: boolean;
  publishesUsed: number;
  isVideo?: boolean;
  selectedSocialChannels?: string[];
}): SocialAllowanceDecision {
  const policy = STUDIO_PLAN_POLICIES[params.tier];
  const provider = params.targetProvider.trim().toLowerCase();

  if (!params.enforcementEnabled) {
    return { allowed: true };
  }

  // Unified Free (2) / Starter (3) Active Social Channel Gate across Integrations, Publishing & Team Feed
  const planChannelsCap = policy.limits.socialChannelsMax;
  const picked = (params.selectedSocialChannels || [])
    .map((c) => c.trim().toLowerCase())
    .filter(Boolean);
  if (planChannelsCap > 0 && planChannelsCap < 13 && picked.length > 0) {
    const allowedSet = new Set(picked.slice(0, planChannelsCap));
    if (!allowedSet.has(provider)) {
      const nextTier = getNextUpgradeTier(params.tier) ?? "pro";
      return {
        allowed: false,
        code: "CHANNEL_LIMIT_REACHED",
        upgradeTarget: nextTier,
        message: `Publishing on ${provider} is inactive on your ${policy.label} plan (active channels: ${picked.slice(0, planChannelsCap).join(", ")}). Upgrade to ${STUDIO_PLAN_POLICIES[nextTier].label} to unlock all channels.`,
      };
    }
  }

  if (
    (DIRECT_SOCIAL_VIDEO_PROVIDERS.has(provider) || params.isVideo) &&
    !policy.features.directSocialVideoPublishUnlocked
  ) {
    return {
      allowed: false,
      code: "PLAN_UPGRADE_REQUIRED",
      upgradeTarget: "pro",
      message:
        "Direct video publishing (YouTube Shorts, TikTok, and video posts) is unlocked on Pro and Agency plans.",
    };
  }

  // Downgrade guard: if user downgraded and has more connected channels than current tier allows,
  // allow only the top `maxChannels` non-video eligible channels until extras are disconnected or upgraded.
  const maxChannels = policy.limits.directSocialChannelsMax;
  if (maxChannels >= 0) {
    const eligibleOrdered = params.connectedProvidersOrdered
      .map((p) => p.trim().toLowerCase())
      .filter(
        (p) =>
          DIRECT_SOCIAL_PROVIDERS.has(p) &&
          (policy.features.directSocialVideoPublishUnlocked ||
            !DIRECT_SOCIAL_VIDEO_PROVIDERS.has(p)),
      );
    const activeWindow = eligibleOrdered.slice(0, maxChannels);
    if (eligibleOrdered.length > maxChannels && !activeWindow.includes(provider)) {
      const nextTier = getNextUpgradeTier(params.tier) ?? "pro";
      return {
        allowed: false,
        code: "CHANNEL_LIMIT_REACHED",
        upgradeTarget: nextTier,
        message: `Your ${policy.label} plan supports ${maxChannels} active direct publishing channel${maxChannels === 1 ? "" : "s"} per website. Disconnect extra channels under Studio → Integrations or upgrade to ${STUDIO_PLAN_POLICIES[nextTier].label}.`,
      };
    }
  }

  const limit = policy.limits.directSocialPublishesPerMonth;
  if (limit >= 0 && params.publishesUsed >= limit) {
    const nextTier = getNextUpgradeTier(params.tier) ?? "pro";
    return {
      allowed: false,
      code: "QUOTA_EXCEEDED",
      upgradeTarget: nextTier,
      message: `You have used all ${limit} direct social publishes for this month on your ${policy.label} plan. Upgrade to ${STUDIO_PLAN_POLICIES[nextTier].label} for higher monthly publishing capacity.`,
    };
  }

  return { allowed: true };
}

/**
 * Pure helper computing the exact SocialQuotaSummary shown in Integrations & Publish Modal.
 */
export function buildSocialQuotaSummary(params: {
  tier: StudioPlanTier;
  enforcementEnabled: boolean;
  connectedProvidersOrdered: string[];
  usage: MonthlySocialPublishUsage;
}): SocialQuotaSummary {
  const policy = STUDIO_PLAN_POLICIES[params.tier];
  const connectedSocialProviders = Array.from(
    new Set(
      params.connectedProvidersOrdered
        .map((p) => p.trim().toLowerCase())
        .filter((p) => DIRECT_SOCIAL_PROVIDERS.has(p)),
    ),
  );
  const maxChannels = policy.limits.directSocialChannelsMax;
  const videoUnlocked =
    !params.enforcementEnabled || policy.features.directSocialVideoPublishUnlocked;

  const eligible = connectedSocialProviders.filter(
    (p) => videoUnlocked || !DIRECT_SOCIAL_VIDEO_PROVIDERS.has(p),
  );
  const activeAllowedProviders =
    !params.enforcementEnabled || maxChannels < 0
      ? connectedSocialProviders
      : eligible.slice(0, maxChannels);

  return {
    planTier: params.tier,
    planLabel: policy.label,
    enforcementEnabled: params.enforcementEnabled,
    maxChannels,
    connectedSocialCount: connectedSocialProviders.length,
    connectedSocialProviders,
    activeAllowedProviders,
    overChannelLimit:
      params.enforcementEnabled &&
      maxChannels >= 0 &&
      connectedSocialProviders.length > maxChannels,
    publishesUsed: params.usage.publishes,
    publishesLimit: policy.limits.directSocialPublishesPerMonth,
    videoUploadsUsed: params.usage.videoUploads,
    videoUploadsLimit: policy.limits.directSocialVideoUploadsPerMonth,
    videoUnlocked,
    maxVideoMb: policy.limits.directSocialMaxVideoMb,
  };
}

/**
 * Lists connected direct social providers for a site ordered most-recently-updated first.
 */
export async function listConnectedDirectSocialProviders(params: {
  supabase: SupabaseClient;
  userId: string;
  siteId: string;
}): Promise<string[]> {
  const { data } = await params.supabase
    .from("studio_site_integrations")
    .select("provider, updated_at")
    .eq("user_id", params.userId)
    .eq("site_id", params.siteId)
    .eq("status", "connected")
    .order("updated_at", { ascending: false });

  if (!Array.isArray(data)) return [];
  return data
    .map((row) => String((row as { provider?: unknown }).provider || "").toLowerCase())
    .filter((p) => DIRECT_SOCIAL_PROVIDERS.has(p));
}
