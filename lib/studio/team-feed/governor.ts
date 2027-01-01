/**
 * Pure, Edge-Safe & Unit-Testable Feed Governor:
 *  1. Hard Plan & Active-Channel Eligibility Gate (Zero-Waste Inactive Kill Switch)
 *  2. 4-Layer Anti-Cannibalization Firewall (Exact Dedup, 72h Cross-Agent Entity Lock, SimHash, Diversity)
 *  3. Weighted Smart Roulette Selector (Recency Decay + User Preference Affinity + Deterministic Seeded Jitter)
 *  4. Organic Human Wake-Up Staggered Scheduler (visible_at spacing + Delayed Peer Likes & Synergy Comments)
 *
 * ZERO `server-only` imports so it runs directly inside `node --import tsx --test`.
 */

import { computeSimHash64, hammingDistance64 } from "@/lib/content-authority/ca-engine";
import {
  STUDIO_PLAN_POLICIES,
  type StudioPlanTier,
} from "@/lib/billing/studio-plans";
import {
  ALL_FEED_TEAMMATES,
  FEED_TEAMMATE_MAP,
  type FeedTeammateSpec,
} from "./registry";
import type {
  FeedAgentId,
  FeedCategory,
  FeedPeerLike,
  FeedSignalCandidate,
  TeamPace,
  TeammatePostMode,
} from "./types";

export interface EligibilityDecision {
  agentId: FeedAgentId;
  planLocked: boolean;
  planLockReason: string | null;
  eligibleToRun: boolean;
}

/**
 * STEP 0 HARD ZERO-WASTE GATE:
 * Resolves which teammates are allowed to execute DB harvesters / LLM calls for this website.
 * - Free (2) & Starter (3): ONLY the user's selected social channels are eligible; ALL other
 *   social channels + locked core modules (`kai`, `clara`) are hard-pruned (`eligibleToRun = false`).
 * - Pro / Agency / Unlimited: All 9 Core + 13 Social channels are plan-eligible, and ONLY those
 *   marked active & unmuted for this `site_id` actually run.
 */
export function resolveEligibleFeedAgents(params: {
  tier: StudioPlanTier;
  enforcementEnabled: boolean;
  selectedSocialChannels: string[];
  siteTeammateRows?: Array<{
    agent_id: string;
    is_active: boolean;
    post_mode: string;
  }>;
}): {
  decisions: Record<FeedAgentId, EligibilityDecision>;
  eligibleActiveAgentIds: Set<FeedAgentId>;
  allowedSocialChannelsSet: Set<string>;
} {
  const policy = STUDIO_PLAN_POLICIES[params.tier];
  const socialCap = policy.limits.socialChannelsMax;
  const pickedNorm = params.selectedSocialChannels
    .map((c) => c.trim().toLowerCase())
    .filter(Boolean);

  const isSocialPlanCapped =
    params.enforcementEnabled && socialCap > 0 && socialCap < 13;

  const allowedSocialChannelsSet = new Set<string>(
    isSocialPlanCapped
      ? pickedNorm.slice(0, socialCap)
      : ALL_FEED_TEAMMATES.filter((t) => t.channelSlot).map((t) =>
          t.channelSlot!.toLowerCase(),
        ),
  );

  const rowMap = new Map<string, { is_active: boolean; post_mode: string }>();
  for (const r of params.siteTeammateRows || []) {
    rowMap.set(r.agent_id, r);
  }

  const decisions = {} as Record<FeedAgentId, EligibilityDecision>;
  const eligibleActiveAgentIds = new Set<FeedAgentId>();

  for (const spec of ALL_FEED_TEAMMATES) {
    let planLocked = false;
    let planLockReason: string | null = null;

    if (params.enforcementEnabled) {
      if (spec.kind === "core" && spec.requiresFeatureFlag) {
        if (!policy.features[spec.requiresFeatureFlag]) {
          planLocked = true;
          planLockReason = `${spec.roleTitle} unlocks on Pro & Agency plans.`;
        }
      } else if (spec.kind === "social" && isSocialPlanCapped) {
        const slot = (spec.channelSlot || "").toLowerCase();
        if (!allowedSocialChannelsSet.has(slot)) {
          planLocked = true;
          planLockReason =
            pickedNorm.length === 0
              ? `Pick your ${socialCap} active social channels (${policy.label} plan) to activate ${spec.channelSlot}.`
              : `Inactive on ${policy.label} plan (active channels: ${Array.from(allowedSocialChannelsSet).join(", ")}). Upgrade to Pro for all 13.`;
        }
      }
    }

    const savedRow = rowMap.get(spec.agentId);
    const isMuted = savedRow?.post_mode === "muted";
    const isSiteActive = savedRow
      ? savedRow.is_active
      : spec.kind === "core"
        ? true
        : isSocialPlanCapped
          ? allowedSocialChannelsSet.has((spec.channelSlot || "").toLowerCase())
          : false;

    const eligibleToRun = !planLocked && isSiteActive && !isMuted;
    decisions[spec.agentId] = {
      agentId: spec.agentId,
      planLocked,
      planLockReason,
      eligibleToRun,
    };
    if (eligibleToRun) {
      eligibleActiveAgentIds.add(spec.agentId);
    }
  }

  return { decisions, eligibleActiveAgentIds, allowedSocialChannelsSet };
}

export function resolveDailyProactiveCap(
  tier: StudioPlanTier,
  pace: TeamPace,
  enforcementEnabled: boolean,
): number {
  const tierCap = enforcementEnabled
    ? STUDIO_PLAN_POLICIES[tier].limits.teamFeedDailyProactiveCap
    : 10;
  const paceCap = pace === "quiet" ? 2 : pace === "active" ? 8 : 5;
  return Math.max(1, Math.min(tierCap, paceCap));
}

export interface DedupLedgerEntry {
  agentId: string;
  category: string;
  targetEntityId: string | null;
  dedupKey: string;
  cooldownUntilMs: number;
}

export interface RecentPostSummary {
  agentId: string;
  category: FeedCategory;
  targetEntityId: string | null;
  simhash64: string;
  visibleAtMs: number;
}

export interface ScheduledCandidateResult {
  candidate: FeedSignalCandidate;
  simhash64: string;
  visibleAtIso: string;
  peerLikes: FeedPeerLike[];
  peerComments: Array<{
    authorAgentId: FeedAgentId;
    body: string;
    cta: { label: string; href: string } | null;
    visibleAtIso: string;
  }>;
}

function deterministicHashInt(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * 4-Layer Anti-Cannibalization Firewall + Weighted Smart Roulette + Jittered Human Scheduler.
 */
export function selectAndScheduleFeedBatch(params: {
  siteId: string;
  brandName: string;
  candidates: FeedSignalCandidate[];
  dedupLedger: DedupLedgerEntry[];
  recentPosts: RecentPostSummary[];
  teammateSettings: Record<
    string,
    { postMode: TeammatePostMode; preferenceWeight: number; displayName: string }
  >;
  activeEligibleAgents: Set<FeedAgentId>;
  maxBatchCount: number;
  dailyBudgetRemaining: number;
  peerInteractionsUnlocked: boolean;
  nowMs?: number;
  /** Offset minutes for first card (0 for manual refresh / activation, 15-45 for staggered lazy refresh) */
  initialDelayMin?: number;
}): ScheduledCandidateResult[] {
  const nowMs = params.nowMs ?? Date.now();
  const limit = Math.max(0, Math.min(params.maxBatchCount, params.dailyBudgetRemaining));
  if (limit === 0 || params.candidates.length === 0) return [];

  const activeDedupKeys = new Set<string>();
  const crossAgentLockedEntities = new Set<string>();
  const seventyTwoHoursMs = 72 * 3_600_000;

  for (const row of params.dedupLedger) {
    if (row.cooldownUntilMs > nowMs) {
      activeDedupKeys.add(row.dedupKey);
    }
  }
  for (const rp of params.recentPosts) {
    if (rp.targetEntityId && nowMs - rp.visibleAtMs < seventyTwoHoursMs) {
      crossAgentLockedEntities.add(rp.targetEntityId.toLowerCase());
    }
  }

  // Track recent posts per agent for Recency Decay & Diversity
  const recentByAgent = new Map<string, RecentPostSummary[]>();
  const postedTodayAgents = new Set<string>();
  const twentyFourHoursMs = 24 * 3_600_000;
  for (const rp of params.recentPosts) {
    const arr = recentByAgent.get(rp.agentId) || [];
    arr.push(rp);
    recentByAgent.set(rp.agentId, arr);
    if (nowMs - rp.visibleAtMs < twentyFourHoursMs) {
      postedTodayAgents.add(rp.agentId);
    }
  }

  const lastFeedPost = params.recentPosts[0] || null;
  const recentSimHashes = params.recentPosts.slice(0, 40).map((r) => r.simhash64);

  // Filter candidates through Gates 1–4 and compute weighted priority score
  const scored: Array<{
    candidate: FeedSignalCandidate;
    simhash64: string;
    weight: number;
    isTier1Event: boolean;
  }> = [];

  for (const c of params.candidates) {
    if (!params.activeEligibleAgents.has(c.agentId)) continue;

    const setting = params.teammateSettings[c.agentId];
    const postMode = setting?.postMode ?? "active";
    if (postMode === "muted") continue;
    if (
      postMode === "alerts_only" &&
      c.category !== "ALERT_DECAY_HEALTH" &&
      c.category !== "WIN_PERFORMANCE" &&
      c.category !== "COMPLETION_DIGEST"
    ) {
      continue;
    }

    // Per-agent proactive daily cap (max 1 proactive post/24h unless completion digest)
    if (c.category !== "COMPLETION_DIGEST" && postedTodayAgents.has(c.agentId)) {
      continue;
    }

    // GATE 1: Exact Entity Cooldown (`dedup_key`)
    if (activeDedupKeys.has(c.dedupKey)) continue;

    // GATE 2: 72-Hour Cross-Agent Entity Lock
    const entityNorm = c.targetEntityId ? c.targetEntityId.toLowerCase() : null;
    if (entityNorm && crossAgentLockedEntities.has(entityNorm)) continue;

    // GATE 3: SimHash Semantic Deduplication (`hammingDistance64 <= 6`)
    const simhash64 = computeSimHash64(`${c.title} ${c.caption}`);
    const isNearDuplicate = recentSimHashes.some(
      (h) => h && h !== "0" && hammingDistance64(simhash64, h) <= 6,
    );
    if (isNearDuplicate) continue;

    // GATE 4: Recency Decay (ban repeating the exact same category within agent's last 2 posts)
    const agentHistory = recentByAgent.get(c.agentId) || [];
    const lastTwoCats = agentHistory.slice(0, 2).map((h) => h.category);
    const isTier1Event =
      c.category === "COMPLETION_DIGEST" ||
      (c.category === "ALERT_DECAY_HEALTH" && c.basePriority >= 88) ||
      (c.category === "WIN_PERFORMANCE" && c.basePriority >= 85);

    if (!isTier1Event && lastTwoCats.includes(c.category)) {
      continue;
    }

    // Back-to-back diversity guard vs latest card in feed
    let diversityMult = 1.0;
    if (lastFeedPost && lastFeedPost.agentId === c.agentId) diversityMult *= 0.25;
    if (lastFeedPost && lastFeedPost.category === c.category) diversityMult *= 0.65;

    const affinity = Math.max(0.25, Math.min(2.0, setting?.preferenceWeight ?? 1.0));
    const jitterSeed = `${params.siteId}:${c.agentId}:${c.dedupKey}:${Math.floor(nowMs / 3_600_000)}`;
    const jitterFactor = 0.88 + ((deterministicHashInt(jitterSeed) % 25) / 100); // 0.88..1.12

    const weight = c.basePriority * affinity * diversityMult * jitterFactor;
    scored.push({ candidate: c, simhash64, weight, isTier1Event });
  }

  // Sort Tier-1 events first, then weighted score descending
  scored.sort((a, b) => {
    if (a.isTier1Event !== b.isTier1Event) return a.isTier1Event ? -1 : 1;
    return b.weight - a.weight;
  });

  const chosen: Array<{ candidate: FeedSignalCandidate; simhash64: string }> = [];
  const chosenAgents = new Set<string>();
  const chosenEntities = new Set<string>();
  const chosenCategories: FeedCategory[] = [];
  let kickstartChosenCount = 0;

  for (const item of scored) {
    if (chosen.length >= limit) break;
    const { candidate } = item;

    // Never pick two posts from the same teammate in one batch
    if (chosenAgents.has(candidate.agentId)) continue;
    // Never pick two posts targeting the same entity in one batch
    const ent = candidate.targetEntityId?.toLowerCase();
    if (ent && chosenEntities.has(ent)) continue;
    // Max 1 Onboarding Kickstart card per batch (anti-nag)
    if (candidate.category === "ONBOARDING_KICKSTART" && kickstartChosenCount >= 1) {
      continue;
    }
    // Avoid back-to-back identical categories inside the batch
    if (
      chosenCategories.length > 0 &&
      chosenCategories[chosenCategories.length - 1] === candidate.category &&
      scored.length > limit
    ) {
      continue;
    }

    chosen.push({ candidate, simhash64: item.simhash64 });
    chosenAgents.add(candidate.agentId);
    if (ent) chosenEntities.add(ent);
    chosenCategories.push(candidate.category);
    if (candidate.category === "ONBOARDING_KICKSTART") kickstartChosenCount += 1;
  }

  // Assign organic, jittered staggered `visible_at` timestamps + delayed peer likes/comments!
  const results: ScheduledCandidateResult[] = [];
  let cursorOffsetMin = params.initialDelayMin ?? 0;

  for (let i = 0; i < chosen.length; i += 1) {
    const { candidate, simhash64 } = chosen[i]!;
    const seed = `${params.siteId}:${candidate.agentId}:${i}:${Math.floor(nowMs / 600_000)}`;
    const h = deterministicHashInt(seed);

    if (i > 0) {
      // Natural human spacing between teammates: 95 to 220 minutes (~1.5h to 3.6h)
      const gapMin = 95 + (h % 126);
      cursorOffsetMin += gapMin;
    }

    const visibleMs = nowMs + cursorOffsetMin * 60_000;
    const spec = FEED_TEAMMATE_MAP[candidate.agentId];

    // Cross-teammate peer likes & synergy comments (Pro & Agency only!)
    const peerLikes: FeedPeerLike[] = [];
    const peerComments: ScheduledCandidateResult["peerComments"] = [];

    if (params.peerInteractionsUnlocked && spec) {
      const eligiblePeers = spec.synergyCommenters.filter(
        (peerId) =>
          peerId !== candidate.agentId && params.activeEligibleAgents.has(peerId),
      );

      // 1–2 organic likes from active peer teammates (+8..55 min delay)
      const likeCount = Math.min(eligiblePeers.length, 1 + (h % 2));
      for (let l = 0; l < likeCount; l += 1) {
        const peerId = eligiblePeers[l]!;
        const peerSpec = FEED_TEAMMATE_MAP[peerId];
        const peerName =
          params.teammateSettings[peerId]?.displayName || peerSpec.defaultName;
        const likeDelayMin = 8 + ((h + l * 29) % 48);
        peerLikes.push({
          agentId: peerId,
          displayName: peerName,
          visibleAt: new Date(visibleMs + likeDelayMin * 60_000).toISOString(),
        });
      }

      // 0–1 value-add synergy comment (~65% of posts, delayed +16..78 min after parent post)
      if (
        eligiblePeers.length > 0 &&
        candidate.category !== "ONBOARDING_KICKSTART" &&
        (h % 10) < 7
      ) {
        const commenterId = eligiblePeers[h % eligiblePeers.length]!;
        const commenterSpec = FEED_TEAMMATE_MAP[commenterId];
        const commentDelayMin = 16 + ((h >> 3) % 63);
        const builtComment = buildSynergyPeerComment(
          commenterSpec,
          spec,
          candidate,
          params.brandName,
        );
        if (builtComment) {
          peerComments.push({
            authorAgentId: commenterId,
            body: builtComment.body,
            cta: builtComment.cta,
            visibleAtIso: new Date(visibleMs + commentDelayMin * 60_000).toISOString(),
          });
        }
      }
    }

    results.push({
      candidate,
      simhash64,
      visibleAtIso: new Date(visibleMs).toISOString(),
      peerLikes,
      peerComments,
    });
  }

  return results;
}

/**
 * Deterministic, value-add cross-discipline peer comment generator.
 * ZERO generic fluff ("Great post!"), strictly grounded in real cross-module handoffs.
 */
function buildSynergyPeerComment(
  commenter: FeedTeammateSpec,
  parent: FeedTeammateSpec,
  candidate: FeedSignalCandidate,
  brandName: string,
): { body: string; cta: { label: string; href: string } | null } | null {
  if (commenter.kind === "social" && commenter.channelSlot) {
    return {
      body: `Once you move forward on this for ${brandName}, I can turn the core takeaway into a native ${commenter.channelSlot} angle with a matching visual brief.`,
      cta: {
        label: `Open ${commenter.channelSlot} Studio`,
        href: commenter.workbenchHref,
      },
    };
  }
  switch (commenter.agentId) {
    case "liam":
      return {
        body: `I can run an On-Page heading and title/meta pass right after this so the page captures full click-through potential.`,
        cta: { label: "Open On-Page SEO", href: "/studio/on-page" },
      };
    case "aria":
      return {
        body: `If you decide to build around this angle for ${brandName}, I have the Knowledge Vault and Authority Proof workflow ready in Writer.`,
        cta: { label: "Open Content Writer", href: "/studio/writer" },
      };
    case "maya":
      return {
        body: `This aligns cleanly with ${brandName}'s active topic pillars — I'll watch adjacent queries so we avoid keyword overlap.`,
        cta: { label: "Open Keyword Research", href: "/studio/keywords" },
      };
    case "atlas":
      return {
        body: `I'll monitor Search Console impressions and click velocity on ${brandName} over the next 7 days to track the impact.`,
        cta: { label: "View Growth Tracker", href: "/studio/growth?tab=gsc" },
      };
    case "clara":
      return {
        body: `This topic also translates neatly into a concise subscriber newsletter edition once live on ${brandName}.`,
        cta: { label: "Open Email Studio", href: "/studio/email" },
      };
    case "kai":
      return {
        body: `Let me know if you want to slot this into this week's Editorial Planner so ${parent.defaultName}'s update stays on schedule.`,
        cta: { label: "Open Planner", href: "/studio/planner" },
      };
    case "rex":
      return {
        body: `I'll double-check canonical tags, internal links, and crawlability once the update goes live.`,
        cta: { label: "Open Technical SEO", href: "/studio/technical" },
      };
    default:
      return null;
  }
}

/**
 * Verifies that an LLM-polished caption did NOT fabricate any new statistics/numbers
 * that were absent from the original deterministic candidate payload.
 */
export function verifyNoFabricatedNumbers(
  polishedText: string,
  originalText: string,
  extraGroundedNumbers: string[] = [],
): boolean {
  const extractNums = (s: string): string[] =>
    (s.match(/\b\d[\d.,]*%?\b/g) || []).filter(
      (n) => !["1", "2", "3", "4", "5", "2026", "2027", "2028"].includes(n),
    );
  const allowed = new Set([
    ...extractNums(originalText),
    ...extraGroundedNumbers.map((x) => x.trim()),
  ]);
  const found = extractNums(polishedText);
  return found.every((n) => allowed.has(n));
}
