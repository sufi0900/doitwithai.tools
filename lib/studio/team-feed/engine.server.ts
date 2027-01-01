import "server-only";

import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getStudioQuotaSnapshotForUser } from "@/lib/billing/studio-entitlements.server";
import { STUDIO_PLAN_POLICIES } from "@/lib/billing/studio-plans";
import { loadCanonicalSiteBrain } from "@/lib/studio/site-brain.server";
import {
  acquireSocialInFlightLock,
  releaseSocialInFlightLock,
  withBoundedTimeout,
} from "@/lib/studio/social-agents/runtime-guards.server";
import {
  getStudioCacheKv,
} from "@/lib/studio/cloudflare-bindings.server";
import { computeSimHash64 } from "@/lib/content-authority/ca-engine";
import {
  ALL_FEED_TEAMMATES,
  channelSupportsDirectIntegration,
  FEED_CATEGORY_META,
  FEED_TEAMMATE_MAP,
  getSocialAgentIdForChannel,
} from "./registry";
import {
  resolveDailyProactiveCap,
  resolveEligibleFeedAgents,
  selectAndScheduleFeedBatch,
  type DedupLedgerEntry,
  type RecentPostSummary,
  type ScheduledCandidateResult,
} from "./governor";
import { harvestSiteFeedSignals } from "./harvesters.server";
import { polishScheduledBatchCaptions } from "./synthesizer.server";
import type {
  FeedAgentId,
  FeedCategory,
  FeedCommentDto,
  FeedConfigDto,
  FeedFilterTab,
  FeedPeerLike,
  FeedPostDto,
  FeedTeammateDto,
  TeamFeedWorkspaceResponse,
  TeamPace,
  TeammatePostMode,
  UserBehaviorState,
} from "./types";

const EVAL_COOLDOWN_MS = 4 * 3_600_000; // 4 hours lazy refresh ceiling
const PRUNE_COOLDOWN_MS = 24 * 3_600_000; // 24 hours auto-prune ceiling
const ACTIVE_NOW_WINDOW_MS = 5 * 60_000; // 5-minute realistic green presence dot

async function persistScheduledBatch(params: {
  supabase: SupabaseClient;
  userId: string;
  siteId: string;
  scheduled: ScheduledCandidateResult[];
  nowMs: number;
}): Promise<number> {
  const { supabase, userId, siteId, scheduled, nowMs } = params;
  if (scheduled.length === 0) return 0;

  let inserted = 0;
  for (const item of scheduled) {
    const { candidate, simhash64, visibleAtIso, peerLikes, peerComments } = item;
    const visibleMs = Date.parse(visibleAtIso);
    const expiresAtIso = new Date(visibleMs + 14 * 86_400_000).toISOString();

    const { data: postRow, error: postErr } = await supabase
      .from("studio_feed_posts")
      .insert({
        user_id: userId,
        site_id: siteId,
        agent_id: candidate.agentId,
        category: candidate.category,
        behavior_state: candidate.behaviorState,
        title: candidate.title.slice(0, 220),
        caption: candidate.caption.slice(0, 600),
        card_payload_json: candidate.cardPayload,
        cta_primary_json: candidate.ctaPrimary,
        cta_secondary_json: candidate.ctaSecondary,
        target_entity_id: candidate.targetEntityId,
        dedup_key: candidate.dedupKey,
        simhash_64: simhash64,
        peer_likes_json: peerLikes,
        visible_at: visibleAtIso,
        expires_at: expiresAtIso,
      })
      .select("id")
      .single();

    if (postErr || !postRow) continue;
    inserted += 1;

    // Insert delayed peer synergy comments (if any)
    if (peerComments.length > 0) {
      await supabase.from("studio_feed_comments").insert(
        peerComments.map((c) => ({
          post_id: postRow.id,
          user_id: userId,
          site_id: siteId,
          author_agent_id: c.authorAgentId,
          body: c.body.slice(0, 400),
          cta_json: c.cta,
          visible_at: c.visibleAtIso,
        })),
      );
    }

    // Write exact cooldown into dedup ledger (survives post pruning!)
    const cooldownUntil = new Date(
      nowMs + Math.max(1, candidate.cooldownDays) * 86_400_000,
    ).toISOString();
    await supabase.from("studio_feed_dedup_ledger").upsert(
      {
        user_id: userId,
        site_id: siteId,
        agent_id: candidate.agentId,
        category: candidate.category,
        target_entity_id: candidate.targetEntityId,
        dedup_key: candidate.dedupKey,
        cooldown_until: cooldownUntil,
      },
      { onConflict: "user_id,site_id,dedup_key" },
    );

    // Update teammate's last_active_at only if post is immediately visible
    if (visibleMs <= nowMs + 60_000) {
      await supabase
        .from("studio_feed_teammates")
        .update({ last_active_at: visibleAtIso, updated_at: new Date(nowMs).toISOString() })
        .eq("user_id", userId)
        .eq("site_id", siteId)
        .eq("agent_id", candidate.agentId);
    }
  }

  return inserted;
}

async function pruneExpiredSiteFeedRows(
  supabase: SupabaseClient,
  userId: string,
  siteId: string,
  nowMs: number,
): Promise<void> {
  const nowIso = new Date(nowMs).toISOString();
  const sevenDaysAgoIso = new Date(nowMs - 7 * 86_400_000).toISOString();
  const threeDaysAgoIso = new Date(nowMs - 3 * 86_400_000).toISOString();

  await Promise.all([
    supabase
      .from("studio_feed_posts")
      .delete()
      .eq("user_id", userId)
      .eq("site_id", siteId)
      .eq("is_bookmarked", false)
      .lt("expires_at", nowIso),
    supabase
      .from("studio_feed_posts")
      .delete()
      .eq("user_id", userId)
      .eq("site_id", siteId)
      .eq("is_bookmarked", false)
      .eq("is_dismissed", true)
      .lt("updated_at", sevenDaysAgoIso),
    supabase
      .from("studio_feed_dedup_ledger")
      .delete()
      .eq("user_id", userId)
      .eq("site_id", siteId)
      .lt("cooldown_until", threeDaysAgoIso),
  ]);
}

async function runSiteFeedEvaluation(params: {
  supabase: SupabaseClient;
  userId: string;
  siteRow: {
    id: string;
    name: string;
    url: string;
    niche: string;
    audience: string;
    content_pillars?: unknown;
    audit_snapshot?: Record<string, unknown> | null;
  };
  config: FeedConfigDto;
  teammateRows: Array<Record<string, unknown>>;
  planTier: keyof typeof STUDIO_PLAN_POLICIES;
  enforcementEnabled: boolean;
  selectedSocialChannels: string[];
  maxBatchCount: number;
  initialDelayMin: number;
  nowMs: number;
}): Promise<number> {
  const {
    supabase,
    userId,
    siteRow,
    config,
    teammateRows,
    planTier,
    enforcementEnabled,
    selectedSocialChannels,
    nowMs,
  } = params;

  const lockScope = `team_feed_eval:${siteRow.id}`;
  const lock = await acquireSocialInFlightLock(userId, lockScope, 20);
  if (!lock.acquired) return 0;

  try {
    const policy = STUDIO_PLAN_POLICIES[planTier];
    const { eligibleActiveAgentIds } = resolveEligibleFeedAgents({
      tier: planTier,
      enforcementEnabled,
      selectedSocialChannels,
      siteTeammateRows: teammateRows.map((r) => ({
        agent_id: String(r.agent_id),
        is_active: Boolean(r.is_active),
        post_mode: String(r.post_mode || "active"),
      })),
    });

    if (eligibleActiveAgentIds.size === 0) return 0;

    const dailyCap = resolveDailyProactiveCap(
      planTier,
      config.teamPace,
      enforcementEnabled,
    );
    const twentyFourHoursAgoIso = new Date(nowMs - 24 * 3_600_000).toISOString();

    const [siteBrain, recentPostsRes, dedupRes, todayCountRes] = await Promise.all([
      withBoundedTimeout(
        loadCanonicalSiteBrain({
          supabase,
          userId,
          siteId: siteRow.id,
          siteUrl: siteRow.url,
          fallback: { siteName: siteRow.name },
        }),
        2_500,
        null,
      ),
      supabase
        .from("studio_feed_posts")
        .select("agent_id, category, target_entity_id, simhash_64, visible_at")
        .eq("user_id", userId)
        .eq("site_id", siteRow.id)
        .order("visible_at", { ascending: false })
        .limit(40),
      supabase
        .from("studio_feed_dedup_ledger")
        .select("agent_id, category, target_entity_id, dedup_key, cooldown_until")
        .eq("user_id", userId)
        .eq("site_id", siteRow.id)
        .gt("cooldown_until", new Date(nowMs).toISOString())
        .limit(120),
      supabase
        .from("studio_feed_posts")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("site_id", siteRow.id)
        .neq("category", "COMPLETION_DIGEST")
        .gte("created_at", twentyFourHoursAgoIso),
    ]);

    const postedToday = todayCountRes.count ?? 0;
    const dailyBudgetRemaining = Math.max(0, dailyCap - postedToday);
    if (dailyBudgetRemaining === 0) {
      await supabase
        .from("studio_feed_configs")
        .update({ last_evaluated_at: new Date(nowMs).toISOString(), updated_at: new Date(nowMs).toISOString() })
        .eq("user_id", userId)
        .eq("site_id", siteRow.id);
      return 0;
    }

    const harvest = await harvestSiteFeedSignals({
      supabase,
      userId,
      siteId: siteRow.id,
      siteRow,
      siteBrain,
      eligibleActiveAgentIds,
      webBriefsUnlocked: !enforcementEnabled || policy.features.teamFeedWebBriefsUnlocked,
      nowMs,
    });

    const teammateSettings: Record<
      string,
      { postMode: TeammatePostMode; preferenceWeight: number; displayName: string }
    > = {};
    for (const spec of ALL_FEED_TEAMMATES) {
      const r = teammateRows.find((row) => String(row.agent_id) === spec.agentId);
      teammateSettings[spec.agentId] = {
        postMode: (r?.post_mode as TeammatePostMode) || "active",
        preferenceWeight: Number(r?.preference_weight ?? 1.0),
        displayName: String(r?.display_name || spec.defaultName),
      };
    }

    const recentPosts: RecentPostSummary[] = (
      (recentPostsRes.data || []) as Array<Record<string, unknown>>
    ).map((r) => ({
      agentId: String(r.agent_id),
      category: String(r.category) as FeedCategory,
      targetEntityId: r.target_entity_id ? String(r.target_entity_id) : null,
      simhash64: String(r.simhash_64 || "0"),
      visibleAtMs: Date.parse(String(r.visible_at || "")) || 0,
    }));

    const dedupLedger: DedupLedgerEntry[] = (
      (dedupRes.data || []) as Array<Record<string, unknown>>
    ).map((r) => ({
      agentId: String(r.agent_id),
      category: String(r.category),
      targetEntityId: r.target_entity_id ? String(r.target_entity_id) : null,
      dedupKey: String(r.dedup_key),
      cooldownUntilMs: Date.parse(String(r.cooldown_until || "")) || 0,
    }));

    const selected = selectAndScheduleFeedBatch({
      siteId: siteRow.id,
      brandName: harvest.siteName,
      candidates: harvest.candidates,
      dedupLedger,
      recentPosts,
      teammateSettings,
      activeEligibleAgents: eligibleActiveAgentIds,
      maxBatchCount: params.maxBatchCount,
      dailyBudgetRemaining,
      peerInteractionsUnlocked:
        !enforcementEnabled || policy.features.teamFeedPeerInteractionsUnlocked,
      nowMs,
      initialDelayMin: params.initialDelayMin,
    });

    const allowLlmPolish =
      !enforcementEnabled || planTier === "pro" || planTier === "agency" || planTier === "unlimited";
    const polished = await polishScheduledBatchCaptions({
      batch: selected,
      brandName: harvest.siteName,
      niche: harvest.niche,
      audience: harvest.audience,
      allowLlmPolish,
    });

    const count = await persistScheduledBatch({
      supabase,
      userId,
      siteId: siteRow.id,
      scheduled: polished,
      nowMs,
    });

    const needsPrune =
      !config.lastEvaluatedAt ||
      nowMs - (Date.parse(config.lastEvaluatedAt) || 0) >= PRUNE_COOLDOWN_MS;
    if (needsPrune) {
      await pruneExpiredSiteFeedRows(supabase, userId, siteRow.id, nowMs);
    }

    await supabase
      .from("studio_feed_configs")
      .update({
        last_evaluated_at: new Date(nowMs).toISOString(),
        ...(needsPrune ? { last_pruned_at: new Date(nowMs).toISOString() } : {}),
        updated_at: new Date(nowMs).toISOString(),
      })
      .eq("user_id", userId)
      .eq("site_id", siteRow.id);

    return count;
  } finally {
    await releaseSocialInFlightLock(userId, lockScope);
  }
}

export async function activateTeamFeedForSite(params: {
  supabase: SupabaseClient;
  userId: string;
  siteId: string;
  teamPace?: TeamPace;
  enabledSocialChannels?: string[];
}): Promise<{ ok: boolean; activationMode: "scratch" | "mature"; scheduledCount: number }> {
  const { supabase, userId, siteId } = params;
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();

  const [quota, siteRes] = await Promise.all([
    getStudioQuotaSnapshotForUser(userId),
    supabase
      .from("studio_sites")
      .select("id, name, url, niche, audience, content_pillars, audit_snapshot")
      .eq("id", siteId)
      .eq("user_id", userId)
      .maybeSingle(),
  ]);

  if (!siteRes.data) {
    throw new Error("Website not found.");
  }
  const siteRow = siteRes.data;
  const policy = STUDIO_PLAN_POLICIES[quota.planTier];
  const socialCap = policy.limits.socialChannelsMax;
  const isCapped = quota.enforcementEnabled && socialCap > 0 && socialCap < 13;

  // Determine which social teammates start active for this website
  const requestedSet = new Set(
    (params.enabledSocialChannels || []).map((c) => c.trim().toLowerCase()),
  );
  const planPickedSet = new Set(
    quota.selectedSocialChannels.map((c) => c.trim().toLowerCase()),
  );

  // Also detect any social channels already configured/connected on THIS site for Pro/Agency
  const [integRes, profRes, trackerProfRes] = await Promise.all([
    supabase
      .from("studio_site_integrations")
      .select("provider")
      .eq("user_id", userId)
      .eq("site_id", siteId)
      .eq("status", "connected"),
    supabase
      .from("studio_social_platform_profiles")
      .select("platform_key")
      .eq("user_id", userId)
      .eq("site_scope_id", siteId),
    supabase
      .from("social_tracker_profiles")
      .select("id")
      .eq("user_id", userId)
      .eq("site_id", siteId)
      .limit(1)
      .maybeSingle(),
  ]);

  const detectedSiteChannels = new Set<string>();
  for (const r of integRes.data || []) {
    detectedSiteChannels.add(String(r.provider || "").toLowerCase());
  }
  for (const r of profRes.data || []) {
    detectedSiteChannels.add(String(r.platform_key || "").split("_")[0]!.toLowerCase());
  }
  if (trackerProfRes.data?.id) {
    const { data: accs } = await supabase
      .from("social_tracker_accounts")
      .select("platform_id")
      .eq("user_id", userId)
      .eq("profile_id", trackerProfRes.data.id);
    for (const a of accs || []) {
      detectedSiteChannels.add(String(a.platform_id || "").toLowerCase());
    }
  }

  // Preserve any existing teammate customizations or previously activated channels on this site!
  const { data: priorTeammatesRaw } = await supabase
    .from("studio_feed_teammates")
    .select("*")
    .eq("user_id", userId)
    .eq("site_id", siteId);
  const priorMap = new Map<string, Record<string, unknown>>();
  for (const r of (priorTeammatesRaw || []) as Array<Record<string, unknown>>) {
    priorMap.set(String(r.agent_id), r);
  }

  // Upsert all 22 teammate rows cleanly with strict plan + per-site activation!
  const teammateUpserts = ALL_FEED_TEAMMATES.map((spec) => {
    const prior = priorMap.get(spec.agentId);
    let isActive = false;
    if (spec.kind === "core") {
      isActive =
        !quota.enforcementEnabled ||
        !spec.requiresFeatureFlag ||
        Boolean(policy.features[spec.requiresFeatureFlag]);
    } else {
      const slotLower = (spec.channelSlot || "").toLowerCase();
      if (isCapped) {
        isActive = planPickedSet.has(slotLower);
      } else if (requestedSet.size > 0) {
        isActive = requestedSet.has(slotLower) || Boolean(prior?.is_active);
      } else if (Boolean(prior?.is_active)) {
        isActive = true;
      } else if (detectedSiteChannels.size > 0) {
        isActive = detectedSiteChannels.has(slotLower);
      } else {
        // Default 2 flagship channels for brand-new Pro/Agency site until user toggles more
        isActive = slotLower === "linkedin" || slotLower === "pinterest";
      }
    }
    return {
      user_id: userId,
      site_id: siteId,
      agent_id: spec.agentId,
      display_name: String(prior?.display_name || spec.defaultName),
      avatar_key: String(
        prior?.avatar_key || (spec.channelSlot ? "default" : spec.defaultAvatarKey),
      ),
      custom_avatar_url: prior?.custom_avatar_url ? String(prior.custom_avatar_url) : null,
      is_active: isActive,
      post_mode: String(prior?.post_mode || "active"),
      preference_weight: Number(prior?.preference_weight ?? 1.0),
      last_active_at:
        prior?.last_active_at
          ? String(prior.last_active_at)
          : spec.agentId === "chief"
            ? nowIso
            : null,
      updated_at: nowIso,
    };
  });

  await supabase
    .from("studio_feed_teammates")
    .upsert(teammateUpserts, { onConflict: "user_id,site_id,agent_id" });

  // Quick snapshot to detect scratch vs. mature website for DoIt Chief's instant kickoff card
  const { eligibleActiveAgentIds } = resolveEligibleFeedAgents({
    tier: quota.planTier,
    enforcementEnabled: quota.enforcementEnabled,
    selectedSocialChannels: quota.selectedSocialChannels,
    siteTeammateRows: teammateUpserts,
  });

  const siteBrain = await withBoundedTimeout(
    loadCanonicalSiteBrain({
      supabase,
      userId,
      siteId,
      siteUrl: siteRow.url,
      fallback: { siteName: siteRow.name },
    }),
    2_500,
    null,
  );

  const harvest = await harvestSiteFeedSignals({
    supabase,
    userId,
    siteId,
    siteRow,
    siteBrain,
    eligibleActiveAgentIds,
    webBriefsUnlocked: !quota.enforcementEnabled || policy.features.teamFeedWebBriefsUnlocked,
    nowMs,
  });

  const teamPace: TeamPace = params.teamPace || "balanced";
  await supabase.from("studio_feed_configs").upsert(
    {
      user_id: userId,
      site_id: siteId,
      is_activated: true,
      activated_at: nowIso,
      activation_mode: harvest.activationMode,
      team_pace: teamPace,
      last_evaluated_at: nowIso,
      updated_at: nowIso,
    },
    { onConflict: "user_id,site_id" },
  );

  // Immediately publish ONLY 1 DoIt Chief Kickoff Card at t = 0s (zero bot flood!)
  const activeCount = eligibleActiveAgentIds.size;
  const kickoffCaption =
    harvest.activationMode === "mature"
      ? `Your AI team (${activeCount} active specialists) is now live for ${harvest.siteName}. We synced ${harvest.articleCount} articles, ${harvest.keywordCount} keywords, ${harvest.sitemapUrlCount}+ URLs, and ${harvest.trackedSocialCount} tracked social channels. Your teammates are reviewing your history and will post naturally over the next few hours.`
      : `Your AI team (${activeCount} active specialists) is now live for ${harvest.siteName}! Your specialists are reviewing your Brand DNA${harvest.niche ? ` (${harvest.niche})` : ""} and ${harvest.sitemapUrlCount}+ synced pages — check back over the next few hours as first findings arrive naturally.`;

  const kickoffDedup = createHash("sha256")
    .update(`chief|activation_kickoff|${siteId}`)
    .digest("hex")
    .slice(0, 32);

  // Only insert kickoff if not already inserted for this site
  const { data: existingKickoff } = await supabase
    .from("studio_feed_posts")
    .select("id")
    .eq("user_id", userId)
    .eq("site_id", siteId)
    .eq("dedup_key", kickoffDedup)
    .limit(1)
    .maybeSingle();

  if (!existingKickoff) {
    await persistScheduledBatch({
      supabase,
      userId,
      siteId,
      nowMs,
      scheduled: [
        {
          candidate: {
            agentId: "chief",
            category: "COMPLETION_DIGEST",
            behaviorState: harvest.activationMode === "mature" ? "active" : "silent_inactive",
            basePriority: 95,
            title:
              harvest.activationMode === "mature"
                ? `AI Team Activated for ${harvest.siteName} — Existing Data Synced`
                : `Welcome! Your AI Team Is Settling Into ${harvest.siteName}`,
            caption: kickoffCaption,
            cardPayload: {
              subtitle: `Staggered rollout active · Check back in 30–90 mins for your next specialist briefing`,
              metrics: [
                { label: "Active Specialists", value: String(activeCount), tone: "positive" },
                { label: "Synced URLs", value: `${harvest.sitemapUrlCount}+` },
                { label: "Articles & Keywords", value: `${harvest.articleCount} / ${harvest.keywordCount}` },
              ],
              tags: harvest.pillars.slice(0, 3),
            },
            ctaPrimary: { label: "Review Brand DNA", href: "/studio/overview", variant: "primary" },
            ctaSecondary: { label: "Discover Keywords", href: "/studio/keywords", variant: "secondary" },
            targetEntityId: `activation:${siteId}`,
            dedupKey: kickoffDedup,
            cooldownDays: 365,
          },
          simhash64: computeSimHash64(kickoffCaption),
          visibleAtIso: nowIso,
          peerLikes: [],
          peerComments: [],
        },
      ],
    });
  }

  // Schedule 2–3 staggered first-day cards starting +25m..+6h in the future (realistic human rhythm!)
  const scheduledCount = await runSiteFeedEvaluation({
    supabase,
    userId,
    siteRow,
    config: {
      siteId,
      isActivated: true,
      activatedAt: nowIso,
      activationMode: harvest.activationMode,
      teamPace,
      lastEvaluatedAt: nowIso,
    },
    teammateRows: teammateUpserts,
    planTier: quota.planTier,
    enforcementEnabled: quota.enforcementEnabled,
    selectedSocialChannels: quota.selectedSocialChannels,
    maxBatchCount: Math.min(3, resolveDailyProactiveCap(quota.planTier, teamPace, quota.enforcementEnabled)),
    initialDelayMin: 25,
    nowMs,
  });

  return { ok: true, activationMode: harvest.activationMode, scheduledCount };
}

export async function loadTeamFeedWorkspace(params: {
  supabase: SupabaseClient;
  userId: string;
  siteId: string;
  filter?: FeedFilterTab;
  agentId?: string | null;
  cursor?: string | null;
  limit?: number;
  forceRefresh?: boolean;
}): Promise<TeamFeedWorkspaceResponse> {
  const { supabase, userId, siteId } = params;
  const filter: FeedFilterTab = params.filter || "all";
  const pageLimit = Math.max(1, Math.min(30, params.limit || 10));
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();

  const [quota, siteRes, configRes, teammateRes] = await Promise.all([
    getStudioQuotaSnapshotForUser(userId),
    supabase
      .from("studio_sites")
      .select("id, name, url, niche, audience, content_pillars, audit_snapshot")
      .eq("id", siteId)
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("studio_feed_configs")
      .select("*")
      .eq("user_id", userId)
      .eq("site_id", siteId)
      .maybeSingle(),
    supabase
      .from("studio_feed_teammates")
      .select("*")
      .eq("user_id", userId)
      .eq("site_id", siteId),
  ]);

  if (!siteRes.data) {
    throw new Error("Website not found.");
  }
  const siteRow = siteRes.data;
  const policy = STUDIO_PLAN_POLICIES[quota.planTier];
  const teammateRows = (teammateRes.data || []) as Array<Record<string, unknown>>;

  const config: FeedConfigDto = configRes.data
    ? {
        siteId,
        isActivated: Boolean(configRes.data.is_activated),
        activatedAt: configRes.data.activated_at ? String(configRes.data.activated_at) : null,
        activationMode: (configRes.data.activation_mode as "scratch" | "mature") || "scratch",
        teamPace: (configRes.data.team_pace as TeamPace) || "balanced",
        lastEvaluatedAt: configRes.data.last_evaluated_at
          ? String(configRes.data.last_evaluated_at)
          : null,
      }
    : {
        siteId,
        isActivated: false,
        activatedAt: null,
        activationMode: "scratch",
        teamPace: "balanced",
        lastEvaluatedAt: null,
      };

  const { decisions, eligibleActiveAgentIds } = resolveEligibleFeedAgents({
    tier: quota.planTier,
    enforcementEnabled: quota.enforcementEnabled,
    selectedSocialChannels: quota.selectedSocialChannels,
    siteTeammateRows: teammateRows.map((r) => ({
      agent_id: String(r.agent_id),
      is_active: Boolean(r.is_active),
      post_mode: String(r.post_mode || "active"),
    })),
  });

  // Trigger lazy 4h evaluation OR manual refresh ONLY when activated!
  let refreshCooldownSec: number | undefined;
  if (config.isActivated) {
    const lastEvalMs = config.lastEvaluatedAt ? Date.parse(config.lastEvaluatedAt) : 0;
    const isDue = !lastEvalMs || nowMs - lastEvalMs >= EVAL_COOLDOWN_MS;

    if (params.forceRefresh) {
      const kv = await getStudioCacheKv().catch(() => null);
      const kvKey = `team_feed_manual_refresh:v1:${userId}:${siteId}`;
      const lastManual = kv ? Number((await kv.get(kvKey)) || 0) : 0;
      const elapsedSec = Math.floor((nowMs - lastManual) / 1000);
      if (lastManual > 0 && elapsedSec < 900) {
        refreshCooldownSec = 900 - elapsedSec;
      } else {
        if (kv) {
          await kv.put(kvKey, String(nowMs), { expirationTtl: 960 }).catch(() => {});
        }
        await runSiteFeedEvaluation({
          supabase,
          userId,
          siteRow,
          config,
          teammateRows,
          planTier: quota.planTier,
          enforcementEnabled: quota.enforcementEnabled,
          selectedSocialChannels: quota.selectedSocialChannels,
          maxBatchCount: 2,
          initialDelayMin: 0,
          nowMs,
        });
      }
    } else if (isDue) {
      await runSiteFeedEvaluation({
        supabase,
        userId,
        siteRow,
        config,
        teammateRows,
        planTier: quota.planTier,
        enforcementEnabled: quota.enforcementEnabled,
        selectedSocialChannels: quota.selectedSocialChannels,
        maxBatchCount: 2,
        initialDelayMin: 0,
        nowMs,
      });
    }
  }

  // Load visible posts for THIS site (strictly `visible_at <= NOW()` and `is_dismissed = false`)
  const { data: allVisibleRaw } = config.isActivated
    ? await supabase
        .from("studio_feed_posts")
        .select("*")
        .eq("user_id", userId)
        .eq("site_id", siteId)
        .eq("is_dismissed", false)
        .lte("visible_at", nowIso)
        .order("visible_at", { ascending: false })
        .limit(80)
    : { data: [] as Array<Record<string, unknown>> };

  const { count: scheduledPendingCount } = config.isActivated
    ? await supabase
        .from("studio_feed_posts")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("site_id", siteId)
        .eq("is_dismissed", false)
        .gt("visible_at", nowIso)
    : { count: 0 };

  const allVisible = (allVisibleRaw || []) as Array<Record<string, unknown>>;

  // Filter out any posts from channels that are now plan-locked (clean downgrade protection!)
  const visibleAllowed = allVisible.filter((row) => {
    const aid = String(row.agent_id) as FeedAgentId;
    return !decisions[aid]?.planLocked;
  });

  // Compute filter counts & unread-per-agent
  const unreadByAgent = new Map<string, number>();
  const latestVisibleByAgent = new Map<string, string>();
  const counts = {
    all: visibleAllowed.length,
    unread: 0,
    wins: 0,
    opportunities: 0,
    alerts: 0,
    tips: 0,
    saved: 0,
  };
  let newToday = 0;
  const startOfDayMs = nowMs - 24 * 3_600_000;

  for (const row of visibleAllowed) {
    const aid = String(row.agent_id);
    const cat = String(row.category) as FeedCategory;
    const visIso = String(row.visible_at);
    if (!latestVisibleByAgent.has(aid)) latestVisibleByAgent.set(aid, visIso);
    if (!row.is_read) {
      counts.unread += 1;
      unreadByAgent.set(aid, (unreadByAgent.get(aid) || 0) + 1);
    }
    if (row.is_bookmarked) counts.saved += 1;
    const grp = FEED_CATEGORY_META[cat]?.filterGroup;
    if (grp === "wins") counts.wins += 1;
    if (grp === "opportunities") counts.opportunities += 1;
    if (grp === "alerts") counts.alerts += 1;
    if (grp === "tips") counts.tips += 1;
    if (Date.parse(visIso) >= startOfDayMs) newToday += 1;
  }

  // Apply filter + agentId + cursor pagination
  let filtered = visibleAllowed;
  if (params.agentId) {
    filtered = filtered.filter((r) => String(r.agent_id) === params.agentId);
  }
  if (filter === "unread") filtered = filtered.filter((r) => !r.is_read);
  else if (filter === "saved") filtered = filtered.filter((r) => Boolean(r.is_bookmarked));
  else if (filter === "wins")
    filtered = filtered.filter(
      (r) => FEED_CATEGORY_META[String(r.category) as FeedCategory]?.filterGroup === "wins",
    );
  else if (filter === "opportunities")
    filtered = filtered.filter(
      (r) => FEED_CATEGORY_META[String(r.category) as FeedCategory]?.filterGroup === "opportunities",
    );
  else if (filter === "alerts")
    filtered = filtered.filter((r) => String(r.category) === "ALERT_DECAY_HEALTH");
  else if (filter === "tips")
    filtered = filtered.filter((r) => String(r.category) === "PLAYBOOK_WEB_BRIEF");

  if (params.cursor) {
    const cursorMs = Date.parse(params.cursor);
    if (Number.isFinite(cursorMs)) {
      filtered = filtered.filter((r) => Date.parse(String(r.visible_at)) < cursorMs);
    }
  }

  const pageRows = filtered.slice(0, pageLimit);
  const hasMore = filtered.length > pageLimit;
  const nextCursor = hasMore ? String(pageRows[pageRows.length - 1]!.visible_at) : null;

  // Fetch visible comments for ONLY the returned page rows
  const pageIds = pageRows.map((r) => String(r.id));
  const { data: commentsRaw } =
    pageIds.length > 0
      ? await supabase
          .from("studio_feed_comments")
          .select("*")
          .eq("user_id", userId)
          .eq("site_id", siteId)
          .in("post_id", pageIds)
          .lte("visible_at", nowIso)
          .order("visible_at", { ascending: true })
      : { data: [] as Array<Record<string, unknown>> };

  const teammateRowMap = new Map<string, Record<string, unknown>>();
  for (const tr of teammateRows) {
    teammateRowMap.set(String(tr.agent_id), tr);
  }

  // Light signal status strictly for active eligible teammates (0 queries for locked/inactive channels!)
  const lightHarvest = await harvestSiteFeedSignals({
    supabase,
    userId,
    siteId,
    siteRow,
    siteBrain: null,
    eligibleActiveAgentIds,
    webBriefsUnlocked: false,
    nowMs,
  });

  const connectedProviderSet = new Set(
    (lightHarvest.connectedProviders || []).map((p) => p.toLowerCase()),
  );

  const teammates: FeedTeammateDto[] = ALL_FEED_TEAMMATES.map((spec) => {
    const saved = teammateRowMap.get(spec.agentId);
    const dec = decisions[spec.agentId];
    const lastActive =
      latestVisibleByAgent.get(spec.agentId) ||
      (saved?.last_active_at ? String(saved.last_active_at) : null);
    const isActiveNow = Boolean(
      lastActive && nowMs - Date.parse(lastActive) <= ACTIVE_NOW_WINDOW_MS && nowMs >= Date.parse(lastActive),
    );
    const supportsDirectIntegration = channelSupportsDirectIntegration(spec.channelSlot);
    const integrationConnected = Boolean(
      spec.channelSlot && connectedProviderSet.has(spec.channelSlot.toLowerCase()),
    );
    const savedAvatarKey = saved?.avatar_key ? String(saved.avatar_key) : null;
    return {
      agentId: spec.agentId,
      kind: spec.kind,
      channelSlot: spec.channelSlot,
      supportsDirectIntegration,
      integrationConnected,
      defaultName: spec.defaultName,
      displayName: String(saved?.display_name || spec.defaultName),
      roleTitle: spec.roleTitle,
      shortRole: spec.shortRole,
      bio: spec.bio,
      avatarKey: savedAvatarKey || (spec.channelSlot ? "default" : spec.defaultAvatarKey),
      customAvatarUrl: saved?.custom_avatar_url ? String(saved.custom_avatar_url) : null,
      accentHex: spec.accentHex,
      workbenchHref: spec.workbenchHref,
      isActive: dec.planLocked ? false : saved ? Boolean(saved.is_active) : dec.eligibleToRun,
      postMode: (saved?.post_mode as TeammatePostMode) || "active",
      planLocked: dec.planLocked,
      planLockReason: dec.planLockReason,
      preferenceWeight: Number(saved?.preference_weight ?? 1.0),
      lastActiveAt: lastActive,
      isActiveNow,
      unreadCount: unreadByAgent.get(spec.agentId) || 0,
      connectedSignals: lightHarvest.signalsByAgent[spec.agentId] || [],
    };
  });

  const teammateDtoMap = new Map<FeedAgentId, FeedTeammateDto>();
  for (const t of teammates) teammateDtoMap.set(t.agentId, t);

  const commentsByPost = new Map<string, FeedCommentDto[]>();
  for (const c of (commentsRaw || []) as Array<Record<string, unknown>>) {
    const pid = String(c.post_id);
    const authorId = String(c.author_agent_id) as FeedAgentId;
    const author = teammateDtoMap.get(authorId);
    if (!author || author.planLocked) continue;
    const arr = commentsByPost.get(pid) || [];
    arr.push({
      id: String(c.id),
      postId: pid,
      authorAgentId: authorId,
      authorName: author.displayName,
      authorRole: author.shortRole,
      authorAvatarKey: author.avatarKey,
      authorCustomAvatarUrl: author.customAvatarUrl,
      authorChannelSlot: author.channelSlot,
      body: String(c.body || ""),
      cta: (c.cta_json as FeedCommentDto["cta"]) || null,
      userLiked: Boolean(c.user_liked),
      visibleAt: String(c.visible_at),
    });
    commentsByPost.set(pid, arr);
  }

  const posts: FeedPostDto[] = pageRows.map((row) => {
    const aid = String(row.agent_id) as FeedAgentId;
    const author = teammateDtoMap.get(aid);
    const rawLikes = Array.isArray(row.peer_likes_json)
      ? (row.peer_likes_json as FeedPeerLike[])
      : [];
    const visibleLikes = rawLikes.filter((l) => {
      const peer = teammateDtoMap.get(l.agentId);
      return peer && !peer.planLocked && Date.parse(l.visibleAt) <= nowMs;
    });
    return {
      id: String(row.id),
      siteId: String(row.site_id),
      agentId: aid,
      agentName: author?.displayName || FEED_TEAMMATE_MAP[aid]?.defaultName || "Specialist",
      agentRole: author?.roleTitle || FEED_TEAMMATE_MAP[aid]?.roleTitle || "Studio Teammate",
      agentAvatarKey: author?.avatarKey || "chief",
      agentCustomAvatarUrl: author?.customAvatarUrl || null,
      agentChannelSlot: author?.channelSlot || null,
      agentSupportsDirectIntegration: Boolean(author?.supportsDirectIntegration),
      agentIntegrationConnected: Boolean(author?.integrationConnected),
      category: String(row.category) as FeedCategory,
      behaviorState: (String(row.behavior_state || "active") as UserBehaviorState),
      title: String(row.title || ""),
      caption: String(row.caption || ""),
      cardPayload: (row.card_payload_json || {}) as FeedPostDto["cardPayload"],
      ctaPrimary: (row.cta_primary_json as FeedPostDto["ctaPrimary"]) || null,
      ctaSecondary: (row.cta_secondary_json as FeedPostDto["ctaSecondary"]) || null,
      targetEntityId: row.target_entity_id ? String(row.target_entity_id) : null,
      peerLikes: visibleLikes,
      comments: commentsByPost.get(String(row.id)) || [],
      visibleAt: String(row.visible_at),
      isRead: Boolean(row.is_read),
      isBookmarked: Boolean(row.is_bookmarked),
      actedAt: row.acted_at ? String(row.acted_at) : null,
      userReaction: row.user_reaction === "helpful" ? "helpful" : null,
    };
  });

  return {
    ok: true,
    siteId,
    siteName: siteRow.name || "Your Website",
    siteUrl: siteRow.url || "",
    config,
    teammates,
    posts,
    nextCursor,
    unreadCount: counts.unread,
    counts,
    pulse: {
      newToday,
      activeAlerts: counts.alerts,
      savedCount: counts.saved,
      scheduledPending: scheduledPendingCount ?? 0,
    },
    entitlements: {
      planTier: quota.planTier,
      planLabel: policy.label,
      socialChannelsMax: policy.limits.socialChannelsMax,
      selectedSocialChannels: quota.selectedSocialChannels,
      dailyProactiveCap: resolveDailyProactiveCap(
        quota.planTier,
        config.teamPace,
        quota.enforcementEnabled,
      ),
      peerInteractionsUnlocked:
        !quota.enforcementEnabled || policy.features.teamFeedPeerInteractionsUnlocked,
      webBriefsUnlocked:
        !quota.enforcementEnabled || policy.features.teamFeedWebBriefsUnlocked,
      customTeammatesUnlocked:
        !quota.enforcementEnabled || policy.features.teamFeedCustomTeammatesUnlocked,
    },
    ...(refreshCooldownSec ? { refreshCooldownSec } : {}),
  };
}

/**
 * Lightweight fire-and-forget Studio completion hook.
 * Safely drops a real-time completion card into THIS site's feed ONLY if the user
 * has activated Team Feed for this site AND that teammate is active & eligible!
 */
export async function emitStudioFeedEvent(params: {
  supabase: SupabaseClient;
  userId: string;
  siteId: string | null | undefined;
  agentId?: FeedAgentId;
  channelSlot?: string;
  title: string;
  caption: string;
  cardPayload?: FeedPostDto["cardPayload"];
  ctaPrimary?: FeedPostDto["ctaPrimary"];
  ctaSecondary?: FeedPostDto["ctaSecondary"];
  targetEntityId?: string;
}): Promise<void> {
  try {
    if (!params.siteId) return;
    const resolvedAgent: FeedAgentId | null =
      params.agentId ||
      (params.channelSlot ? getSocialAgentIdForChannel(params.channelSlot) : null);
    if (!resolvedAgent) return;

    const { data: cfg } = await params.supabase
      .from("studio_feed_configs")
      .select("is_activated")
      .eq("user_id", params.userId)
      .eq("site_id", params.siteId)
      .maybeSingle();
    if (!cfg?.is_activated) return;

    const { data: tm } = await params.supabase
      .from("studio_feed_teammates")
      .select("is_active, post_mode")
      .eq("user_id", params.userId)
      .eq("site_id", params.siteId)
      .eq("agent_id", resolvedAgent)
      .maybeSingle();
    if (tm && (!tm.is_active || tm.post_mode === "muted")) return;

    const nowMs = Date.now();
    const visibleAtIso = new Date(nowMs + 45_000).toISOString(); // +45s natural arrival
    const dedupKey = createHash("sha256")
      .update(`event|${params.siteId}|${resolvedAgent}|${params.targetEntityId || params.title}`)
      .digest("hex")
      .slice(0, 32);

    await persistScheduledBatch({
      supabase: params.supabase,
      userId: params.userId,
      siteId: params.siteId,
      nowMs,
      scheduled: [
        {
          candidate: {
            agentId: resolvedAgent,
            category: "COMPLETION_DIGEST",
            behaviorState: "winning_momentum",
            basePriority: 92,
            title: params.title,
            caption: params.caption,
            cardPayload: params.cardPayload || {},
            ctaPrimary: params.ctaPrimary || null,
            ctaSecondary: params.ctaSecondary || null,
            targetEntityId: params.targetEntityId || null,
            dedupKey,
            cooldownDays: 2,
          },
          simhash64: computeSimHash64(`${params.title} ${params.caption}`),
          visibleAtIso,
          peerLikes: [],
          peerComments: [],
        },
      ],
    });
  } catch {
    // Strictly non-fatal — never disrupts primary Studio actions!
  }
}
