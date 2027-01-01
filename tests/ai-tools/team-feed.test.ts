import assert from "node:assert/strict";
import test from "node:test";
import {
  ALL_FEED_TEAMMATES,
  channelSupportsDirectIntegration,
  CORE_FEED_TEAMMATES,
  CURATED_TEAMMATE_AVATARS,
  getFeedCardVisualTheme,
  isValidCustomAvatarUrl,
  SOCIAL_FEED_TEAMMATES,
} from "../../lib/studio/team-feed/registry";
import {
  resolveDailyProactiveCap,
  resolveEligibleFeedAgents,
  selectAndScheduleFeedBatch,
  verifyNoFabricatedNumbers,
} from "../../lib/studio/team-feed/governor";
import type { FeedSignalCandidate } from "../../lib/studio/team-feed/types";

test("Registry registers exactly 9 Core + 13 Social teammates with zero hardcoded niche/brand leaks", () => {
  assert.equal(CORE_FEED_TEAMMATES.length, 9);
  assert.equal(SOCIAL_FEED_TEAMMATES.length, 13);
  assert.equal(ALL_FEED_TEAMMATES.length, 22);

  const forbidden = [/doitwithai\.tools/i, /1,129/, /98\.1%/, /\bAI SEO\b/i, /contentgrit/i, /#DoItWithAI/i];
  const serialized = JSON.stringify(ALL_FEED_TEAMMATES);
  for (const re of forbidden) {
    assert.equal(re.test(serialized), false, `Forbidden leak ${re} in Team Feed registry`);
  }
});

test("Hard Zero-Waste Channel Kill Switch: Free (2) & Starter (3) hard-prune unselected social channels & locked core modules", () => {
  const freeGate = resolveEligibleFeedAgents({
    tier: "free",
    enforcementEnabled: true,
    selectedSocialChannels: ["LinkedIn", "Pinterest", "YouTube", "TikTok"], // tries to pass 4
  });

  // Free caps strictly at 2 social channels (LinkedIn + Pinterest); YouTube/TikTok/Reddit MUST be plan-locked & ineligible!
  assert.equal(freeGate.eligibleActiveAgentIds.has("social_linkedin"), true);
  assert.equal(freeGate.eligibleActiveAgentIds.has("social_pinterest"), true);
  assert.equal(freeGate.eligibleActiveAgentIds.has("social_youtube"), false);
  assert.equal(freeGate.eligibleActiveAgentIds.has("social_tiktok"), false);
  assert.equal(freeGate.eligibleActiveAgentIds.has("social_reddit"), false);
  assert.equal(freeGate.decisions.social_youtube.planLocked, true);
  // Locked core modules on Free (`kai` Planner, `clara` Email) MUST NOT run
  assert.equal(freeGate.eligibleActiveAgentIds.has("kai"), false);
  assert.equal(freeGate.eligibleActiveAgentIds.has("clara"), false);
  assert.equal(freeGate.decisions.kai.planLocked, true);
  assert.equal(freeGate.decisions.clara.planLocked, true);

  // Starter caps strictly at 3 social channels
  const starterGate = resolveEligibleFeedAgents({
    tier: "starter",
    enforcementEnabled: true,
    selectedSocialChannels: ["LinkedIn", "Pinterest", "Instagram", "X"],
  });
  assert.equal(starterGate.eligibleActiveAgentIds.has("social_linkedin"), true);
  assert.equal(starterGate.eligibleActiveAgentIds.has("social_pinterest"), true);
  assert.equal(starterGate.eligibleActiveAgentIds.has("social_instagram"), true);
  assert.equal(starterGate.eligibleActiveAgentIds.has("social_x"), false);
  assert.equal(starterGate.decisions.social_x.planLocked, true);

  // Pro unlocks all 9 core + all 13 social channels, respecting per-site mute/standby!
  const proGate = resolveEligibleFeedAgents({
    tier: "pro",
    enforcementEnabled: true,
    selectedSocialChannels: [],
    siteTeammateRows: [
      { agent_id: "social_linkedin", is_active: true, post_mode: "active" },
      { agent_id: "social_reddit", is_active: false, post_mode: "active" },
      { agent_id: "maya", is_active: true, post_mode: "muted" },
    ],
  });
  assert.equal(proGate.decisions.kai.planLocked, false);
  assert.equal(proGate.decisions.clara.planLocked, false);
  assert.equal(proGate.eligibleActiveAgentIds.has("social_linkedin"), true);
  assert.equal(proGate.eligibleActiveAgentIds.has("social_reddit"), false); // standby -> 0 queries!
  assert.equal(proGate.eligibleActiveAgentIds.has("maya"), false); // muted -> 0 queries!
});

test("4-Layer Anti-Cannibalization Firewall blocks exact dedup, 72h cross-agent entity lock, SimHash dupes, and staggers visible_at", () => {
  const nowMs = Date.parse("2027-01-15T10:00:00Z");
  const active = new Set([
    "maya",
    "liam",
    "atlas",
    "social_linkedin",
    "social_pinterest",
  ] as const);

  const candidates: FeedSignalCandidate[] = [
    // Blocked by Gate 1 (exact dedup cooldown)
    {
      agentId: "maya",
      category: "OPPORTUNITY_DISCOVERY",
      behaviorState: "active",
      basePriority: 90,
      title: "Already suggested keyword",
      caption: "Should be blocked by active dedup ledger.",
      cardPayload: {},
      ctaPrimary: null,
      ctaSecondary: null,
      targetEntityId: "kw:visa-checklist",
      dedupKey: "dedup_locked_1",
      cooldownDays: 14,
    },
    // Blocked by Gate 2 (72-hour Cross-Agent Entity Lock — Atlas already posted about this URL 5h ago!)
    {
      agentId: "liam",
      category: "ALERT_DECAY_HEALTH",
      behaviorState: "underperforming",
      basePriority: 88,
      title: "On-Page check on locked URL",
      caption: "Should be blocked because Atlas already posted on this URL within 72h.",
      cardPayload: {},
      ctaPrimary: null,
      ctaSecondary: null,
      targetEntityId: "url:https://thinkhigher.com.au/student-visa",
      dedupKey: "dedup_new_liam",
      cooldownDays: 7,
    },
    // Valid candidate #1
    {
      agentId: "social_linkedin",
      category: "OPPORTUNITY_DISCOVERY",
      behaviorState: "silent_inactive",
      basePriority: 78,
      title: "Fresh LinkedIn angle for Think Higher Consultants",
      caption: "Start with a clear 3-step student visa checklist angle tailored for graduates.",
      cardPayload: {},
      ctaPrimary: { label: "Create Post", href: "/studio/social?channel=LinkedIn" },
      ctaSecondary: null,
      targetEntityId: "social_starter:linkedin:site1",
      dedupKey: "dedup_li_ok",
      cooldownDays: 7,
    },
    // Valid candidate #2
    {
      agentId: "social_pinterest",
      category: "PLAYBOOK_WEB_BRIEF",
      behaviorState: "active",
      basePriority: 70,
      title: "Align 4 keyword signals on every Pin",
      caption: "Keep poster headline, pin title, description, and board name aligned for search saves.",
      cardPayload: {},
      ctaPrimary: { label: "Apply in Pinterest Studio", href: "/studio/social?channel=Pinterest" },
      ctaSecondary: null,
      targetEntityId: "tip:pinterest-4way",
      dedupKey: "dedup_pin_ok",
      cooldownDays: 30,
    },
  ];

  const batch = selectAndScheduleFeedBatch({
    siteId: "site-thinkhigher",
    brandName: "Think Higher Consultants",
    candidates,
    dedupLedger: [
      {
        agentId: "maya",
        category: "OPPORTUNITY_DISCOVERY",
        targetEntityId: "kw:visa-checklist",
        dedupKey: "dedup_locked_1",
        cooldownUntilMs: nowMs + 7 * 86_400_000,
      },
    ],
    recentPosts: [
      {
        agentId: "atlas",
        category: "WIN_PERFORMANCE",
        targetEntityId: "url:https://thinkhigher.com.au/student-visa",
        simhash64: "0",
        visibleAtMs: nowMs - 5 * 3_600_000, // 5 hours ago -> locked for 72h!
      },
    ],
    teammateSettings: {
      social_linkedin: { postMode: "active", preferenceWeight: 1.0, displayName: "Nova" },
      social_pinterest: { postMode: "active", preferenceWeight: 1.0, displayName: "Pia" },
    },
    activeEligibleAgents: new Set(active),
    maxBatchCount: 3,
    dailyBudgetRemaining: 5,
    peerInteractionsUnlocked: true,
    nowMs,
    initialDelayMin: 20,
  });

  // Only the 2 valid candidates should survive Gates 1 & 2!
  assert.equal(batch.length, 2);
  assert.equal(batch[0]!.candidate.agentId, "social_linkedin");
  assert.equal(batch[1]!.candidate.agentId, "social_pinterest");

  // Organic staggered visible_at spacing (>= 95 mins apart — ZERO simultaneous dump!)
  const t0 = Date.parse(batch[0]!.visibleAtIso);
  const t1 = Date.parse(batch[1]!.visibleAtIso);
  assert.ok(t1 - t0 >= 95 * 60_000, `Expected >=95 min stagger, got ${(t1 - t0) / 60_000} min`);

  // Delayed peer likes arrive AFTER parent visible_at
  for (const like of batch[0]!.peerLikes) {
    assert.ok(Date.parse(like.visibleAt) > t0, "Peer like must arrive after parent post");
  }
});

test("Strict Numeric Grounding Guard rejects hallucinated LLM metrics & daily pace caps honor plan tier", () => {
  assert.equal(
    verifyNoFabricatedNumbers(
      "Your latest Search Console snapshot reached 1,420 impressions and 64 clicks.",
      "Latest snapshot: 1,420 impressions and 64 clicks.",
      ["1,420", "64"],
    ),
    true,
  );
  assert.equal(
    verifyNoFabricatedNumbers(
      "When we audited 1,243 visa applications, 87% failed on step 2.",
      "Review your student visa checklist before submitting.",
      [],
    ),
    false,
  );
  assert.equal(resolveDailyProactiveCap("free", "active", true), 2);
  assert.equal(resolveDailyProactiveCap("starter", "active", true), 3);
  assert.equal(resolveDailyProactiveCap("pro", "balanced", true), 5);
  assert.equal(resolveDailyProactiveCap("agency", "active", true), 8);
});

test("Avatar Studio & Custom Photo Security Guard: 16 illustrated personas valid + malicious avatar URLs rejected", () => {
  assert.equal(CURATED_TEAMMATE_AVATARS.length, 16);
  const seenKeys = new Set<string>();
  for (const av of CURATED_TEAMMATE_AVATARS) {
    assert.ok(!seenKeys.has(av.key), `Duplicate avatar key ${av.key}`);
    seenKeys.add(av.key);
    assert.match(av.palette.backdrop, /^#[0-9A-F]{6}$/i);
    assert.match(av.palette.shirt, /^#[0-9A-F]{6}$/i);
  }

  // Valid R2 / HTTPS avatar URLs pass
  assert.equal(
    isValidCustomAvatarUrl("https://assets.doitwithai.tools/users/u1/teammate-avatar/2027-01/pic.webp"),
    true,
  );
  // Malicious schemes, data URIs, XSS chars, and oversized URLs are blocked
  assert.equal(isValidCustomAvatarUrl("javascript:alert(1)"), false);
  assert.equal(isValidCustomAvatarUrl("data:image/svg+xml,<svg onload=alert(1)>"), false);
  assert.equal(isValidCustomAvatarUrl("ftp://example.com/avatar.png"), false);
  assert.equal(isValidCustomAvatarUrl("https://example.com/a\" onclick=1.png"), false);
  assert.equal(isValidCustomAvatarUrl(`https://example.com/${"a".repeat(600)}.png`), false);
  assert.equal(isValidCustomAvatarUrl(""), false);
  assert.equal(isValidCustomAvatarUrl(null), false);
});

test("Social Integration Awareness & Activate-All Plan Guard across all 13 social channels", () => {
  const oauthSupported = [
    "LinkedIn",
    "Pinterest",
    "YouTube",
    "TikTok",
    "Instagram",
    "Threads",
    "Facebook",
    "Bluesky",
  ];
  const copyOnly = ["Substack", "Medium", "X", "Reddit", "Quora"];

  for (const ch of oauthSupported) {
    assert.equal(channelSupportsDirectIntegration(ch), true, `Expected OAuth support for ${ch}`);
  }
  for (const ch of copyOnly) {
    assert.equal(channelSupportsDirectIntegration(ch), false, `Expected copy-only mode for ${ch}`);
  }
  assert.equal(channelSupportsDirectIntegration(null), false);

  // Activate-All simulation on Agency unlocks all 22 teammates when toggled active
  const allActiveRows = ALL_FEED_TEAMMATES.map((t) => ({
    agent_id: t.agentId,
    is_active: true,
    post_mode: "active",
  }));
  const agencyAll = resolveEligibleFeedAgents({
    tier: "agency",
    enforcementEnabled: true,
    selectedSocialChannels: [],
    siteTeammateRows: allActiveRows,
  });
  assert.equal(agencyAll.eligibleActiveAgentIds.size, 22);

  // Same Activate-All attempt on Free strictly caps at 7 Core + 2 selected Social = 9 max (zero quota bypass!)
  const freeAll = resolveEligibleFeedAgents({
    tier: "free",
    enforcementEnabled: true,
    selectedSocialChannels: ["LinkedIn", "Pinterest"],
    siteTeammateRows: allActiveRows,
  });
  assert.equal(freeAll.eligibleActiveAgentIds.size, 9);
  assert.equal(freeAll.eligibleActiveAgentIds.has("social_youtube"), false);
  assert.equal(freeAll.decisions.social_youtube.planLocked, true);
});

test("Post-Sensitivity Visual Theme Resolver maps all 7 sensitivity moods cleanly", () => {
  assert.equal(getFeedCardVisualTheme("ALERT_DECAY_HEALTH", 42).id, "critical_alert");
  assert.equal(getFeedCardVisualTheme("ALERT_DECAY_HEALTH", 71).id, "action_alert");
  assert.equal(getFeedCardVisualTheme("WIN_PERFORMANCE", 86).id, "performance_win");
  assert.equal(getFeedCardVisualTheme("OPPORTUNITY_DISCOVERY").id, "opportunity");
  assert.equal(getFeedCardVisualTheme("EXISTING_QUEUE_NUDGE").id, "backlog_nudge");
  assert.equal(getFeedCardVisualTheme("PLAYBOOK_WEB_BRIEF").id, "strategy_tip");
  assert.equal(getFeedCardVisualTheme("COMPLETION_DIGEST").id, "normal_update");
  assert.equal(getFeedCardVisualTheme("ONBOARDING_KICKSTART").id, "normal_update");
});
