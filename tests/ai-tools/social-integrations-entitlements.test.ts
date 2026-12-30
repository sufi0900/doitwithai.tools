import test from "node:test";
import assert from "node:assert/strict";
import { STUDIO_PLAN_POLICIES } from "../../lib/billing/studio-plans";
import {
  buildSocialQuotaSummary,
  evaluateSocialConnectAllowance,
  evaluateSocialPublishAllowance,
} from "../../lib/studio/integrations/social-entitlements.server";

test("STUDIO_PLAN_POLICIES defines exact direct social channel, publish, and video limits per tier", () => {
  assert.equal(STUDIO_PLAN_POLICIES.free.limits.directSocialChannelsMax, 1);
  assert.equal(STUDIO_PLAN_POLICIES.free.limits.directSocialPublishesPerMonth, 4);
  assert.equal(STUDIO_PLAN_POLICIES.free.limits.directSocialDailyBurstMax, 4);
  assert.equal(STUDIO_PLAN_POLICIES.free.limits.directSocialVideoUploadsPerMonth, 0);
  assert.equal(STUDIO_PLAN_POLICIES.free.limits.directSocialMaxVideoMb, 0);
  assert.equal(STUDIO_PLAN_POLICIES.free.features.directSocialVideoPublishUnlocked, false);

  assert.equal(STUDIO_PLAN_POLICIES.starter.limits.directSocialChannelsMax, 3);
  assert.equal(STUDIO_PLAN_POLICIES.starter.limits.directSocialPublishesPerMonth, 30);
  assert.equal(STUDIO_PLAN_POLICIES.starter.limits.directSocialDailyBurstMax, 15);
  assert.equal(STUDIO_PLAN_POLICIES.starter.limits.directSocialVideoUploadsPerMonth, 0);
  assert.equal(STUDIO_PLAN_POLICIES.starter.features.directSocialVideoPublishUnlocked, false);

  assert.equal(STUDIO_PLAN_POLICIES.pro.limits.directSocialChannelsMax, 8);
  assert.equal(STUDIO_PLAN_POLICIES.pro.limits.directSocialPublishesPerMonth, 150);
  assert.equal(STUDIO_PLAN_POLICIES.pro.limits.directSocialDailyBurstMax, 40);
  assert.equal(STUDIO_PLAN_POLICIES.pro.limits.directSocialVideoUploadsPerMonth, 15);
  assert.equal(STUDIO_PLAN_POLICIES.pro.limits.directSocialMaxVideoMb, 25);
  assert.equal(STUDIO_PLAN_POLICIES.pro.features.directSocialVideoPublishUnlocked, true);

  assert.equal(STUDIO_PLAN_POLICIES.agency.limits.directSocialChannelsMax, 8);
  assert.equal(STUDIO_PLAN_POLICIES.agency.limits.directSocialPublishesPerMonth, 500);
  assert.equal(STUDIO_PLAN_POLICIES.agency.limits.directSocialDailyBurstMax, 120);
  assert.equal(STUDIO_PLAN_POLICIES.agency.limits.directSocialVideoUploadsPerMonth, 50);
  assert.equal(STUDIO_PLAN_POLICIES.agency.limits.directSocialMaxVideoMb, 35);
  assert.equal(STUDIO_PLAN_POLICIES.agency.features.directSocialVideoPublishUnlocked, true);

  assert.equal(STUDIO_PLAN_POLICIES.unlimited.limits.directSocialChannelsMax, -1);
  assert.equal(STUDIO_PLAN_POLICIES.unlimited.limits.directSocialPublishesPerMonth, -1);
  assert.equal(STUDIO_PLAN_POLICIES.unlimited.limits.directSocialMaxVideoMb, 40);
  assert.equal(STUDIO_PLAN_POLICIES.unlimited.features.directSocialVideoPublishUnlocked, true);
});

test("evaluateSocialConnectAllowance gates video channels on Free/Starter and enforces per-site channel caps", () => {
  // Free blocks YouTube & TikTok
  const ytFree = evaluateSocialConnectAllowance({
    connectedProviders: [],
    targetProvider: "youtube",
    tier: "free",
    enforcementEnabled: true,
  });
  assert.equal(ytFree.allowed, false);
  assert.equal(ytFree.code, "PLAN_UPGRADE_REQUIRED");
  assert.equal(ytFree.upgradeTarget, "pro");

  const ttStarter = evaluateSocialConnectAllowance({
    connectedProviders: [],
    targetProvider: "tiktok",
    tier: "starter",
    enforcementEnabled: true,
  });
  assert.equal(ttStarter.allowed, false);
  assert.equal(ttStarter.code, "PLAN_UPGRADE_REQUIRED");
  assert.equal(ttStarter.upgradeTarget, "pro");

  // Free allows 1st non-video channel
  const liFree = evaluateSocialConnectAllowance({
    connectedProviders: [],
    targetProvider: "linkedin",
    tier: "free",
    enforcementEnabled: true,
  });
  assert.equal(liFree.allowed, true);

  // Free blocks 2nd non-video channel
  const bskyFree = evaluateSocialConnectAllowance({
    connectedProviders: ["linkedin"],
    targetProvider: "bluesky",
    tier: "free",
    enforcementEnabled: true,
  });
  assert.equal(bskyFree.allowed, false);
  assert.equal(bskyFree.code, "CHANNEL_LIMIT_REACHED");
  assert.equal(bskyFree.upgradeTarget, "starter");

  // Reconnecting an already-connected provider is always allowed
  const reconnectFree = evaluateSocialConnectAllowance({
    connectedProviders: ["linkedin"],
    targetProvider: "linkedin",
    tier: "free",
    enforcementEnabled: true,
  });
  assert.equal(reconnectFree.allowed, true);

  // Meta OAuth on Free allows 1st slot (Facebook) but caps 2nd slot (Instagram)
  const metaFree = evaluateSocialConnectAllowance({
    connectedProviders: [],
    targetProvider: "meta",
    tier: "free",
    enforcementEnabled: true,
  });
  assert.equal(metaFree.allowed, true);
  assert.equal(metaFree.allowSecondMetaChannel, false);

  // Meta OAuth on Starter with 0 connected allows both FB + IG
  const metaStarter = evaluateSocialConnectAllowance({
    connectedProviders: [],
    targetProvider: "meta",
    tier: "starter",
    enforcementEnabled: true,
  });
  assert.equal(metaStarter.allowed, true);
  assert.equal(metaStarter.allowSecondMetaChannel, true);

  // Meta OAuth on Starter with 2 non-meta channels already connected allows only 1 Meta channel
  const metaStarterTight = evaluateSocialConnectAllowance({
    connectedProviders: ["linkedin", "pinterest"],
    targetProvider: "meta",
    tier: "starter",
    enforcementEnabled: true,
  });
  assert.equal(metaStarterTight.allowed, true);
  assert.equal(metaStarterTight.allowSecondMetaChannel, false);

  // Pro unlocks YouTube & TikTok and allows up to 8 channels
  const ytPro = evaluateSocialConnectAllowance({
    connectedProviders: ["facebook", "instagram", "threads", "linkedin", "pinterest", "bluesky"],
    targetProvider: "youtube",
    tier: "pro",
    enforcementEnabled: true,
  });
  assert.equal(ytPro.allowed, true);
});

test("evaluateSocialPublishAllowance enforces downgrade channel ceiling, video locks, and monthly quota", () => {
  // Video post on Threads blocked for Starter
  const threadsVideoStarter = evaluateSocialPublishAllowance({
    connectedProvidersOrdered: ["threads"],
    targetProvider: "threads",
    tier: "starter",
    enforcementEnabled: true,
    publishesUsed: 0,
    isVideo: true,
  });
  assert.equal(threadsVideoStarter.allowed, false);
  assert.equal(threadsVideoStarter.code, "PLAN_UPGRADE_REQUIRED");
  assert.equal(threadsVideoStarter.upgradeTarget, "pro");

  // Downgraded user (Pro -> Free) still has 4 channels connected (ordered most-recently-updated first)
  // Top 1 non-video channel ("linkedin") stays publishable; older 3 return CHANNEL_LIMIT_REACHED
  const downgradedConnected = ["youtube", "linkedin", "facebook", "threads", "pinterest"];
  const topAllowed = evaluateSocialPublishAllowance({
    connectedProvidersOrdered: downgradedConnected,
    targetProvider: "linkedin",
    tier: "free",
    enforcementEnabled: true,
    publishesUsed: 2,
  });
  assert.equal(topAllowed.allowed, true);

  const extraBlocked = evaluateSocialPublishAllowance({
    connectedProvidersOrdered: downgradedConnected,
    targetProvider: "facebook",
    tier: "free",
    enforcementEnabled: true,
    publishesUsed: 2,
  });
  assert.equal(extraBlocked.allowed, false);
  assert.equal(extraBlocked.code, "CHANNEL_LIMIT_REACHED");
  assert.equal(extraBlocked.upgradeTarget, "starter");

  // YouTube on downgraded Free returns PLAN_UPGRADE_REQUIRED
  const videoDowngraded = evaluateSocialPublishAllowance({
    connectedProvidersOrdered: downgradedConnected,
    targetProvider: "youtube",
    tier: "free",
    enforcementEnabled: true,
    publishesUsed: 0,
  });
  assert.equal(videoDowngraded.allowed, false);
  assert.equal(videoDowngraded.code, "PLAN_UPGRADE_REQUIRED");

  // Monthly quota enforcement on Free (4/4 used)
  const quotaHit = evaluateSocialPublishAllowance({
    connectedProvidersOrdered: ["linkedin"],
    targetProvider: "linkedin",
    tier: "free",
    enforcementEnabled: true,
    publishesUsed: 4,
  });
  assert.equal(quotaHit.allowed, false);
  assert.equal(quotaHit.code, "QUOTA_EXCEEDED");
  assert.equal(quotaHit.upgradeTarget, "starter");

  // Monthly quota enforcement on Agency (500/500 used)
  const agencyQuotaHit = evaluateSocialPublishAllowance({
    connectedProvidersOrdered: ["linkedin"],
    targetProvider: "linkedin",
    tier: "agency",
    enforcementEnabled: true,
    publishesUsed: 500,
  });
  assert.equal(agencyQuotaHit.allowed, false);
  assert.equal(agencyQuotaHit.code, "QUOTA_EXCEEDED");

  // Enforcement disabled (e.g., admin bypass / launch mode) allows everything
  const bypassed = evaluateSocialPublishAllowance({
    connectedProvidersOrdered: downgradedConnected,
    targetProvider: "youtube",
    tier: "free",
    enforcementEnabled: false,
    publishesUsed: 999,
    isVideo: true,
  });
  assert.equal(bypassed.allowed, true);
});

test("buildSocialQuotaSummary computes downgrade overChannelLimit and activeAllowedProviders accurately", () => {
  const summaryDowngraded = buildSocialQuotaSummary({
    tier: "free",
    enforcementEnabled: true,
    connectedProvidersOrdered: ["youtube", "linkedin", "facebook", "threads"],
    usage: { monthKey: "2026-12", publishes: 3, videoUploads: 0 },
  });

  assert.equal(summaryDowngraded.planTier, "free");
  assert.equal(summaryDowngraded.maxChannels, 1);
  assert.equal(summaryDowngraded.connectedSocialCount, 4);
  assert.equal(summaryDowngraded.overChannelLimit, true);
  assert.equal(summaryDowngraded.videoUnlocked, false);
  assert.equal(summaryDowngraded.maxVideoMb, 0);
  // YouTube is filtered out of eligible providers on Free, so the 1 active channel is LinkedIn
  assert.deepEqual(summaryDowngraded.activeAllowedProviders, ["linkedin"]);

  const summaryAgency = buildSocialQuotaSummary({
    tier: "agency",
    enforcementEnabled: true,
    connectedProvidersOrdered: ["facebook", "instagram", "threads", "youtube", "tiktok", "linkedin", "pinterest", "bluesky"],
    usage: { monthKey: "2026-12", publishes: 42, videoUploads: 7 },
  });

  assert.equal(summaryAgency.overChannelLimit, false);
  assert.equal(summaryAgency.connectedSocialCount, 8);
  assert.equal(summaryAgency.activeAllowedProviders.length, 8);
  assert.equal(summaryAgency.videoUnlocked, true);
  assert.equal(summaryAgency.maxVideoMb, 35);
  assert.equal(summaryAgency.publishesUsed, 42);
  assert.equal(summaryAgency.publishesLimit, 500);
  assert.equal(summaryAgency.videoUploadsUsed, 7);
  assert.equal(summaryAgency.videoUploadsLimit, 50);
});
