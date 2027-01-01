/**
 * Shared types for the Private Per-Website AI Team News Feed OS.
 * Edge-safe & client-safe (no `server-only` imports).
 */

export type CoreFeedAgentId =
  | "chief"
  | "maya"
  | "aria"
  | "liam"
  | "rex"
  | "elena"
  | "atlas"
  | "kai"
  | "clara";

export type SocialFeedAgentId =
  | "social_linkedin"
  | "social_pinterest"
  | "social_substack"
  | "social_medium"
  | "social_youtube"
  | "social_tiktok"
  | "social_instagram"
  | "social_x"
  | "social_threads"
  | "social_facebook"
  | "social_reddit"
  | "social_quora"
  | "social_bluesky";

export type FeedAgentId = CoreFeedAgentId | SocialFeedAgentId;

export type FeedCategory =
  | "WIN_PERFORMANCE"
  | "OPPORTUNITY_DISCOVERY"
  | "ALERT_DECAY_HEALTH"
  | "EXISTING_QUEUE_NUDGE"
  | "PLAYBOOK_WEB_BRIEF"
  | "ONBOARDING_KICKSTART"
  | "COMPLETION_DIGEST";

export type UserBehaviorState =
  | "silent_inactive"
  | "idea_hoarder"
  | "craft_gap"
  | "winning_momentum"
  | "underperforming"
  | "archive_goldmine"
  | "active";

export type TeamPace = "quiet" | "balanced" | "active";
export type TeammatePostMode = "active" | "alerts_only" | "muted";

export type FeedFilterTab =
  | "all"
  | "unread"
  | "wins"
  | "opportunities"
  | "alerts"
  | "tips"
  | "saved";

export interface FeedActionButton {
  label: string;
  href: string;
  external?: boolean;
  variant?: "primary" | "secondary";
}

export interface FeedMetricItem {
  label: string;
  value: string;
  delta?: string;
  tone?: "positive" | "negative" | "neutral";
}

export interface FeedCardPayload {
  subtitle?: string;
  badge?: string;
  url?: string;
  score?: number;
  metrics?: FeedMetricItem[];
  bullets?: string[];
  tags?: string[];
  idleDays?: number;
  sourceLabel?: string;
  /** Gentle non-blocking note when an active OAuth-capable social channel isn't connected yet */
  integrationNote?: string;
}

export interface FeedPeerLike {
  agentId: FeedAgentId;
  displayName: string;
  visibleAt: string;
}

export interface FeedCommentDto {
  id: string;
  postId: string;
  authorAgentId: FeedAgentId;
  authorName: string;
  authorRole: string;
  authorAvatarKey: string;
  authorCustomAvatarUrl?: string | null;
  authorChannelSlot?: string | null;
  body: string;
  cta?: FeedActionButton | null;
  userLiked: boolean;
  visibleAt: string;
}

export interface FeedPostDto {
  id: string;
  siteId: string;
  agentId: FeedAgentId;
  agentName: string;
  agentRole: string;
  agentAvatarKey: string;
  agentCustomAvatarUrl?: string | null;
  agentChannelSlot?: string | null;
  agentSupportsDirectIntegration?: boolean;
  agentIntegrationConnected?: boolean;
  category: FeedCategory;
  behaviorState: UserBehaviorState;
  title: string;
  caption: string;
  cardPayload: FeedCardPayload;
  ctaPrimary: FeedActionButton | null;
  ctaSecondary: FeedActionButton | null;
  targetEntityId: string | null;
  peerLikes: FeedPeerLike[];
  comments: FeedCommentDto[];
  visibleAt: string;
  isRead: boolean;
  isBookmarked: boolean;
  actedAt: string | null;
  userReaction: "helpful" | null;
}

export interface FeedTeammateDto {
  agentId: FeedAgentId;
  kind: "core" | "social";
  channelSlot: string | null;
  supportsDirectIntegration: boolean;
  integrationConnected: boolean;
  defaultName: string;
  displayName: string;
  roleTitle: string;
  shortRole: string;
  bio: string;
  avatarKey: string;
  customAvatarUrl: string | null;
  accentHex: string;
  workbenchHref: string;
  isActive: boolean;
  postMode: TeammatePostMode;
  planLocked: boolean;
  planLockReason: string | null;
  preferenceWeight: number;
  lastActiveAt: string | null;
  isActiveNow: boolean;
  unreadCount: number;
  connectedSignals: Array<{
    label: string;
    connected: boolean;
    detail?: string;
    actionHref?: string;
  }>;
}

export interface FeedConfigDto {
  siteId: string;
  isActivated: boolean;
  activatedAt: string | null;
  activationMode: "scratch" | "mature";
  teamPace: TeamPace;
  lastEvaluatedAt: string | null;
}

export interface FeedSignalCandidate {
  agentId: FeedAgentId;
  category: FeedCategory;
  behaviorState: UserBehaviorState;
  basePriority: number; // 0..100
  title: string;
  caption: string;
  cardPayload: FeedCardPayload;
  ctaPrimary: FeedActionButton | null;
  ctaSecondary: FeedActionButton | null;
  targetEntityId: string | null;
  dedupKey: string;
  cooldownDays: number;
  allowLlmPolish?: boolean;
  /** Real numbers present in this candidate so LLM polishing cannot fabricate new stats */
  groundedNumbers?: string[];
  /** Optional synergy comment seed for a peer teammate */
  synergyHook?: string;
}

export interface TeamFeedWorkspaceResponse {
  ok: true;
  siteId: string;
  siteName: string;
  siteUrl: string;
  config: FeedConfigDto;
  teammates: FeedTeammateDto[];
  posts: FeedPostDto[];
  nextCursor: string | null;
  unreadCount: number;
  counts: {
    all: number;
    unread: number;
    wins: number;
    opportunities: number;
    alerts: number;
    tips: number;
    saved: number;
  };
  pulse: {
    newToday: number;
    activeAlerts: number;
    savedCount: number;
    scheduledPending: number;
  };
  entitlements: {
    planTier: string;
    planLabel: string;
    socialChannelsMax: number;
    selectedSocialChannels: string[];
    dailyProactiveCap: number;
    peerInteractionsUnlocked: boolean;
    webBriefsUnlocked: boolean;
    customTeammatesUnlocked: boolean;
  };
  refreshCooldownSec?: number;
}
