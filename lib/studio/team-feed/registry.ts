/**
 * Canonical Registry of all 22 Studio AI Teammates (9 Core + 13 Activation-Gated Social Specialists).
 * 100% Universal & Industry-Agnostic — ZERO hardcoded brand or niche strings.
 */

import type {
  CoreFeedAgentId,
  FeedAgentId,
  FeedCategory,
  SocialFeedAgentId,
} from "./types";

export interface FeedTeammateSpec {
  agentId: FeedAgentId;
  kind: "core" | "social";
  /** Matches `StudioSocialChannel` / `selectedSocialChannels` for social agents */
  channelSlot: string | null;
  /** Maps to `studio_global_tip_cache.discipline_key` */
  tipDisciplineKey: string | null;
  defaultName: string;
  roleTitle: string;
  shortRole: string;
  bio: string;
  defaultAvatarKey: string;
  accentHex: string;
  workbenchHref: string;
  /** Core gated module key if plan-gated */
  requiresFeatureFlag?: "editorialPlannerUnlocked" | "emailNewsletterUnlocked";
  /** Cross-discipline teammates allowed to leave value-add peer comments on this agent's posts */
  synergyCommenters: FeedAgentId[];
  /** Natural proactive cadence floor in hours for this teammate */
  minProactiveGapHours: number;
}

/**
 * Social channels that support direct OAuth 1-click publishing in `/studio/integrations`.
 * Copy-native platforms (Substack, Medium, X, Reddit, Quora) work natively without OAuth.
 */
export const DIRECT_INTEGRATION_SOCIAL_SLOTS = new Set<string>([
  "linkedin",
  "pinterest",
  "youtube",
  "tiktok",
  "instagram",
  "threads",
  "facebook",
  "bluesky",
]);

export function channelSupportsDirectIntegration(channelSlot: string | null | undefined): boolean {
  if (!channelSlot) return false;
  return DIRECT_INTEGRATION_SOCIAL_SLOTS.has(channelSlot.trim().toLowerCase());
}

/**
 * Strict validator for user-uploaded custom teammate avatar URLs.
 * Allows only clean http(s) URLs (e.g., Cloudflare R2 / Supabase Storage), <= 600 chars,
 * with zero whitespace, control chars, or script/data schemes.
 */
export function isValidCustomAvatarUrl(raw: string | null | undefined): boolean {
  if (!raw || typeof raw !== "string") return false;
  const trimmed = raw.trim();
  if (trimmed.length < 10 || trimmed.length > 600) return false;
  if (/[\s<>'"`]/.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export interface CuratedAvatarOption {
  key: string;
  label: string;
  bgClass: string;
  textClass: string;
  glyph: string;
  /** Persona palette for crisp illustrated SVG avatars */
  palette: {
    backdrop: string;
    shirt: string;
    skin: string;
    hair: string;
    accent: string;
    style: "bob" | "short" | "bun" | "wave" | "curly" | "slick" | "glasses" | "cap";
  };
}

export const CURATED_TEAMMATE_AVATARS: CuratedAvatarOption[] = [
  { key: "chief", label: "Director Indigo", bgClass: "bg-[#3B5BDB]/15 dark:bg-[#4F6BFF]/20", textClass: "text-[#3B5BDB] dark:text-[#9aabff]", glyph: "DC", palette: { backdrop: "#E0E7FF", shirt: "#3B5BDB", skin: "#F1C29B", hair: "#1E293B", accent: "#6366F1", style: "glasses" } },
  { key: "compass", label: "Strategist Sky", bgClass: "bg-sky-500/15", textClass: "text-sky-700 dark:text-sky-300", glyph: "MK", palette: { backdrop: "#E0F2FE", shirt: "#0284C7", skin: "#D9A077", hair: "#271A14", accent: "#38BDF8", style: "bob" } },
  { key: "quill", label: "Editorial Violet", bgClass: "bg-violet-500/15", textClass: "text-violet-700 dark:text-violet-300", glyph: "AW", palette: { backdrop: "#EDE9FE", shirt: "#7C3AED", skin: "#F5CBA7", hair: "#4A2C2A", accent: "#A78BFA", style: "bun" } },
  { key: "lens", label: "Analyst Emerald", bgClass: "bg-emerald-500/15", textClass: "text-emerald-700 dark:text-emerald-300", glyph: "OP", palette: { backdrop: "#D1FAE5", shirt: "#059669", skin: "#E5B18A", hair: "#1F2937", accent: "#34D399", style: "short" } },
  { key: "shield", label: "Engineer Slate", bgClass: "bg-slate-500/15", textClass: "text-slate-700 dark:text-slate-300", glyph: "TS", palette: { backdrop: "#E2E8F0", shirt: "#334155", skin: "#C6865C", hair: "#0F172A", accent: "#64748B", style: "glasses" } },
  { key: "link", label: "PR Amber", bgClass: "bg-amber-500/15", textClass: "text-amber-700 dark:text-amber-300", glyph: "PR", palette: { backdrop: "#FEF3C7", shirt: "#D97706", skin: "#F3C6A5", hair: "#5C3A21", accent: "#F59E0B", style: "wave" } },
  { key: "chart", label: "Growth Teal", bgClass: "bg-teal-500/15", textClass: "text-teal-700 dark:text-teal-300", glyph: "GS", palette: { backdrop: "#CCFBF1", shirt: "#0D9488", skin: "#B87A52", hair: "#18181B", accent: "#2DD4BF", style: "slick" } },
  { key: "calendar", label: "Planner Cyan", bgClass: "bg-cyan-500/15", textClass: "text-cyan-700 dark:text-cyan-300", glyph: "EC", palette: { backdrop: "#CFFAFE", shirt: "#0891B2", skin: "#F0C3A0", hair: "#2E1E19", accent: "#22D3EE", style: "short" } },
  { key: "mail", label: "Newsletter Rose", bgClass: "bg-rose-500/15", textClass: "text-rose-700 dark:text-rose-300", glyph: "EM", palette: { backdrop: "#FFE4E6", shirt: "#E11D48", skin: "#DFAA83", hair: "#3B1F1E", accent: "#FB7185", style: "bun" } },
  { key: "spark", label: "Creator Indigo", bgClass: "bg-indigo-500/15", textClass: "text-indigo-700 dark:text-indigo-300", glyph: "SP", palette: { backdrop: "#E0E7FF", shirt: "#4F46E5", skin: "#E8B894", hair: "#1E1B4B", accent: "#818CF8", style: "wave" } },
  { key: "beacon", label: "Visual Coral", bgClass: "bg-orange-500/15", textClass: "text-orange-700 dark:text-orange-300", glyph: "BC", palette: { backdrop: "#FFEDD5", shirt: "#EA580C", skin: "#C88C65", hair: "#291A14", accent: "#FB923C", style: "curly" } },
  { key: "pulse", label: "Video Lime", bgClass: "bg-lime-500/15", textClass: "text-lime-700 dark:text-lime-300", glyph: "PL", palette: { backdrop: "#ECFCCB", shirt: "#4D7C0F", skin: "#F1C49F", hair: "#1F2937", accent: "#84CC16", style: "cap" } },
  { key: "orbit", label: "Social Fuchsia", bgClass: "bg-fuchsia-500/15", textClass: "text-fuchsia-700 dark:text-fuchsia-300", glyph: "OB", palette: { backdrop: "#FAE8FF", shirt: "#C026D3", skin: "#D99E76", hair: "#2E1065", accent: "#E879F9", style: "bob" } },
  { key: "prism", label: "Builder Blue", bgClass: "bg-blue-500/15", textClass: "text-blue-700 dark:text-blue-300", glyph: "PR", palette: { backdrop: "#DBEAFE", shirt: "#2563EB", skin: "#A66A46", hair: "#111827", accent: "#60A5FA", style: "curly" } },
  { key: "crown", label: "Authority Gold", bgClass: "bg-yellow-500/15", textClass: "text-yellow-700 dark:text-yellow-300", glyph: "AU", palette: { backdrop: "#FEF9C3", shirt: "#CA8A04", skin: "#E7B590", hair: "#3F2A1D", accent: "#FACC15", style: "slick" } },
  { key: "studio", label: "Editorial Graphite", bgClass: "bg-zinc-500/15", textClass: "text-zinc-700 dark:text-zinc-300", glyph: "ST", palette: { backdrop: "#F4F4F5", shirt: "#3F3F46", skin: "#F2C6A2", hair: "#18181B", accent: "#71717A", style: "glasses" } },
];

export const CORE_FEED_TEAMMATES: FeedTeammateSpec[] = [
  {
    agentId: "chief",
    kind: "core",
    channelSlot: null,
    tipDisciplineKey: null,
    defaultName: "DoIt Chief",
    roleTitle: "Agency Director",
    shortRole: "Overview & Pulse",
    bio: "Coordinates weekly site recaps, Brand DNA alignment, milestones, and cross-channel focus for your workspace.",
    defaultAvatarKey: "chief",
    accentHex: "#3B5BDB",
    workbenchHref: "/studio/overview",
    synergyCommenters: ["maya", "atlas", "kai"],
    minProactiveGapHours: 24,
  },
  {
    agentId: "maya",
    kind: "core",
    channelSlot: null,
    tipDisciplineKey: null,
    defaultName: "Maya",
    roleTitle: "Keyword Strategist",
    shortRole: "Keyword Research",
    bio: "Discovers uncovered niche keyword opportunities, guards against topic cannibalization, and resurfaces neglected high-priority targets.",
    defaultAvatarKey: "compass",
    accentHex: "#0284C7",
    workbenchHref: "/studio/keywords",
    synergyCommenters: ["aria", "atlas", "kai", "social_linkedin", "social_pinterest"],
    minProactiveGapHours: 20,
  },
  {
    agentId: "aria",
    kind: "core",
    channelSlot: null,
    tipDisciplineKey: null,
    defaultName: "Aria",
    roleTitle: "Authority Content Writer",
    shortRole: "Content Writer",
    bio: "Tracks published articles, unfinished drafts, and proof-backed Content Authority readiness across your website.",
    defaultAvatarKey: "quill",
    accentHex: "#7C3AED",
    workbenchHref: "/studio/writer",
    synergyCommenters: ["liam", "clara", "social_linkedin", "social_pinterest", "social_substack", "kai"],
    minProactiveGapHours: 20,
  },
  {
    agentId: "liam",
    kind: "core",
    channelSlot: null,
    tipDisciplineKey: "on_page",
    defaultName: "Liam",
    roleTitle: "On-Page SEO Specialist",
    shortRole: "On-Page SEO",
    bio: "Monitors page audit scores, title/meta CTR quick wins, heading hygiene, and 90-day content freshness across your site.",
    defaultAvatarKey: "lens",
    accentHex: "#059669",
    workbenchHref: "/studio/on-page",
    synergyCommenters: ["atlas", "rex", "aria"],
    minProactiveGapHours: 24,
  },
  {
    agentId: "rex",
    kind: "core",
    channelSlot: null,
    tipDisciplineKey: "technical",
    defaultName: "Rex",
    roleTitle: "Technical SEO Engineer",
    shortRole: "Technical SEO",
    bio: "Watches sitewide crawlability, canonicals, schema structure, robots/llms readiness, and technical speed bottlenecks.",
    defaultAvatarKey: "shield",
    accentHex: "#475569",
    workbenchHref: "/studio/technical",
    synergyCommenters: ["liam", "atlas"],
    minProactiveGapHours: 36,
  },
  {
    agentId: "elena",
    kind: "core",
    channelSlot: null,
    tipDisciplineKey: "off_page",
    defaultName: "Elena",
    roleTitle: "Off-Page & Digital PR Lead",
    shortRole: "Off-Page SEO",
    bio: "Tracks outreach follow-ups, highlights linkable guides ready for pitching, and shares niche-relevant authority building plays.",
    defaultAvatarKey: "link",
    accentHex: "#D97706",
    workbenchHref: "/studio/off-page",
    synergyCommenters: ["aria", "social_linkedin", "chief"],
    minProactiveGapHours: 48,
  },
  {
    agentId: "atlas",
    kind: "core",
    channelSlot: null,
    tipDisciplineKey: null,
    defaultName: "Atlas",
    roleTitle: "Search Console & Growth Analyst",
    shortRole: "GSC & Growth",
    bio: "Tracks live Google Search Console clicks, impressions, ranking jumps on new posts, and week-over-week organic trends.",
    defaultAvatarKey: "chart",
    accentHex: "#0D9488",
    workbenchHref: "/studio/growth?tab=gsc",
    synergyCommenters: ["liam", "maya", "aria", "chief"],
    minProactiveGapHours: 20,
  },
  {
    agentId: "kai",
    kind: "core",
    channelSlot: null,
    tipDisciplineKey: null,
    defaultName: "Kai",
    roleTitle: "Editorial Calendar Manager",
    shortRole: "Editorial Planner",
    bio: "Monitors publishing cadence, compares older vs. newer posts, flags quiet weeks, and protects your consistency streak.",
    defaultAvatarKey: "calendar",
    accentHex: "#0891B2",
    workbenchHref: "/studio/planner",
    requiresFeatureFlag: "editorialPlannerUnlocked",
    synergyCommenters: ["aria", "maya", "chief"],
    minProactiveGapHours: 48,
  },
  {
    agentId: "clara",
    kind: "core",
    channelSlot: null,
    tipDisciplineKey: null,
    defaultName: "Clara",
    roleTitle: "Email Newsletter Strategist",
    shortRole: "Email Newsletter",
    bio: "Turns freshly published guides and monthly roundups into crisp subscriber emails aligned with your Brand DNA.",
    defaultAvatarKey: "mail",
    accentHex: "#E11D48",
    workbenchHref: "/studio/email",
    requiresFeatureFlag: "emailNewsletterUnlocked",
    synergyCommenters: ["aria", "social_substack", "chief"],
    minProactiveGapHours: 72,
  },
];

export const SOCIAL_FEED_TEAMMATES: FeedTeammateSpec[] = [
  {
    agentId: "social_linkedin",
    kind: "social",
    channelSlot: "LinkedIn",
    tipDisciplineKey: "linkedin",
    defaultName: "Nova",
    roleTitle: "LinkedIn Strategist",
    shortRole: "LinkedIn",
    bio: "Tracks LinkedIn Personal & Company Page momentum, surfaces fresh hooks and saved ideas, and coaches proof-backed posts.",
    defaultAvatarKey: "spark",
    accentHex: "#0A66C2",
    workbenchHref: "/studio/social?channel=LinkedIn",
    synergyCommenters: ["aria", "social_pinterest", "social_substack", "atlas"],
    minProactiveGapHours: 36,
  },
  {
    agentId: "social_pinterest",
    kind: "social",
    channelSlot: "Pinterest",
    tipDisciplineKey: "pinterest",
    defaultName: "Pia",
    roleTitle: "Pinterest Growth Lead",
    shortRole: "Pinterest",
    bio: "Monitors Pinterest views and outbound clicks, turns blogs into high-contrast 2:3 pin angles, and protects 7–14d URL cooldowns.",
    defaultAvatarKey: "beacon",
    accentHex: "#E60023",
    workbenchHref: "/studio/social?channel=Pinterest",
    synergyCommenters: ["aria", "social_linkedin", "social_instagram", "maya"],
    minProactiveGapHours: 36,
  },
  {
    agentId: "social_substack",
    kind: "social",
    channelSlot: "Substack",
    tipDisciplineKey: "substack",
    defaultName: "Soren",
    roleTitle: "Substack Editorial Lead",
    shortRole: "Substack",
    bio: "Guides link-free Notes discovery cadence and long-form subscriber issues grounded in your brand's real work.",
    defaultAvatarKey: "quill",
    accentHex: "#FF6719",
    workbenchHref: "/studio/social?channel=Substack",
    synergyCommenters: ["aria", "clara", "social_linkedin", "social_medium"],
    minProactiveGapHours: 48,
  },
  {
    agentId: "social_medium",
    kind: "social",
    channelSlot: "Medium",
    tipDisciplineKey: "medium",
    defaultName: "Mila",
    roleTitle: "Medium Essay Strategist",
    shortRole: "Medium",
    bio: "Translates niche expertise into narrative essays tailored for publications, clean prose formatting, and strong read ratio.",
    defaultAvatarKey: "studio",
    accentHex: "#242424",
    workbenchHref: "/studio/social?channel=Medium",
    synergyCommenters: ["aria", "social_substack", "social_linkedin"],
    minProactiveGapHours: 48,
  },
  {
    agentId: "social_youtube",
    kind: "social",
    channelSlot: "YouTube",
    tipDisciplineKey: "youtube",
    defaultName: "Vex",
    roleTitle: "YouTube & Shorts Producer",
    shortRole: "YouTube",
    bio: "Tracks channel traction, pitches high-retention Short and long-form concepts, and sharpens 0–3s visual hooks.",
    defaultAvatarKey: "pulse",
    accentHex: "#FF0000",
    workbenchHref: "/studio/social?channel=YouTube",
    synergyCommenters: ["social_tiktok", "social_instagram", "aria"],
    minProactiveGapHours: 48,
  },
  {
    agentId: "social_tiktok",
    kind: "social",
    channelSlot: "TikTok",
    tipDisciplineKey: "tiktok",
    defaultName: "Zara",
    roleTitle: "TikTok Short-Form Lead",
    shortRole: "TikTok",
    bio: "Crafts fast-paced 9:16 story hooks, watches completion signals, and adapts your strongest lessons into repeatable short scripts.",
    defaultAvatarKey: "orbit",
    accentHex: "#EC4899",
    workbenchHref: "/studio/social?channel=TikTok",
    synergyCommenters: ["social_youtube", "social_instagram", "aria"],
    minProactiveGapHours: 48,
  },
  {
    agentId: "social_instagram",
    kind: "social",
    channelSlot: "Instagram",
    tipDisciplineKey: "instagram",
    defaultName: "Ivy",
    roleTitle: "Instagram Visual Lead",
    shortRole: "Instagram",
    bio: "Focuses on DM-shareable 4:5 carousels, visual consistency, and Reels ideas aligned with your brand's core audience.",
    defaultAvatarKey: "prism",
    accentHex: "#E1306C",
    workbenchHref: "/studio/social?channel=Instagram",
    synergyCommenters: ["social_pinterest", "social_tiktok", "social_threads"],
    minProactiveGapHours: 48,
  },
  {
    agentId: "social_x",
    kind: "social",
    channelSlot: "X",
    tipDisciplineKey: "x",
    defaultName: "Jett",
    roleTitle: "X Thread Strategist",
    shortRole: "X (Twitter)",
    bio: "Turns live discoveries and fresh blogs into crisp <=280-character posts and self-reply resource threads.",
    defaultAvatarKey: "shield",
    accentHex: "#0F172A",
    workbenchHref: "/studio/social?channel=X",
    synergyCommenters: ["social_linkedin", "social_threads", "social_bluesky"],
    minProactiveGapHours: 48,
  },
  {
    agentId: "social_threads",
    kind: "social",
    channelSlot: "Threads",
    tipDisciplineKey: "threads",
    defaultName: "Tess",
    roleTitle: "Threads Community Lead",
    shortRole: "Threads",
    bio: "Prompts natural peer-to-peer conversation openers, focused Topic Tags, and 90-second self-reply follow-ups.",
    defaultAvatarKey: "spark",
    accentHex: "#334155",
    workbenchHref: "/studio/social?channel=Threads",
    synergyCommenters: ["social_instagram", "social_x", "social_linkedin"],
    minProactiveGapHours: 48,
  },
  {
    agentId: "social_facebook",
    kind: "social",
    channelSlot: "Facebook",
    tipDisciplineKey: "facebook",
    defaultName: "Bram",
    roleTitle: "Facebook Page Lead",
    shortRole: "Facebook",
    bio: "Pairs community-friendly lessons and 4:5 checklist visuals with clean first-comment links for organic page reach.",
    defaultAvatarKey: "beacon",
    accentHex: "#1877F2",
    workbenchHref: "/studio/social?channel=Facebook",
    synergyCommenters: ["social_instagram", "aria", "chief"],
    minProactiveGapHours: 48,
  },
  {
    agentId: "social_reddit",
    kind: "social",
    channelSlot: "Reddit",
    tipDisciplineKey: "reddit",
    defaultName: "Owen",
    roleTitle: "Reddit Field Strategist",
    shortRole: "Reddit",
    bio: "Shapes zero-promo, TL;DR-first practitioner teardowns and authentic discussion ideas built for niche subreddits.",
    defaultAvatarKey: "compass",
    accentHex: "#FF4500",
    workbenchHref: "/studio/social?channel=Reddit",
    synergyCommenters: ["aria", "social_quora", "maya"],
    minProactiveGapHours: 60,
  },
  {
    agentId: "social_quora",
    kind: "social",
    channelSlot: "Quora",
    tipDisciplineKey: "quora",
    defaultName: "Quinn",
    roleTitle: "Quora Authority Lead",
    shortRole: "Quora",
    bio: "Identifies direct-answer expert questions that earn long-term Quora and search snippet visibility.",
    defaultAvatarKey: "crown",
    accentHex: "#B92B27",
    workbenchHref: "/studio/social?channel=Quora",
    synergyCommenters: ["maya", "aria", "social_reddit"],
    minProactiveGapHours: 60,
  },
  {
    agentId: "social_bluesky",
    kind: "social",
    channelSlot: "Bluesky",
    tipDisciplineKey: "bluesky",
    defaultName: "Skye",
    roleTitle: "Bluesky Builder Lead",
    shortRole: "Bluesky",
    bio: "Shares transparent <=300-character updates, direct links, and alt-text-rich visual notes for open-web followers.",
    defaultAvatarKey: "prism",
    accentHex: "#0085FF",
    workbenchHref: "/studio/social?channel=Bluesky",
    synergyCommenters: ["social_x", "aria", "social_linkedin"],
    minProactiveGapHours: 60,
  },
];

export const ALL_FEED_TEAMMATES: FeedTeammateSpec[] = [
  ...CORE_FEED_TEAMMATES,
  ...SOCIAL_FEED_TEAMMATES,
];

export const FEED_TEAMMATE_MAP: Record<FeedAgentId, FeedTeammateSpec> =
  ALL_FEED_TEAMMATES.reduce(
    (acc, spec) => {
      acc[spec.agentId] = spec;
      return acc;
    },
    {} as Record<FeedAgentId, FeedTeammateSpec>,
  );

export function isValidFeedAgentId(raw: string): raw is FeedAgentId {
  return raw in FEED_TEAMMATE_MAP;
}

export function getSocialAgentIdForChannel(channelSlot: string): SocialFeedAgentId | null {
  const norm = channelSlot.trim().toLowerCase();
  const found = SOCIAL_FEED_TEAMMATES.find(
    (s) => s.channelSlot?.toLowerCase() === norm || s.agentId === `social_${norm}`,
  );
  return (found?.agentId as SocialFeedAgentId | undefined) ?? null;
}

export function getCoreAgentIds(): CoreFeedAgentId[] {
  return CORE_FEED_TEAMMATES.map((c) => c.agentId as CoreFeedAgentId);
}

export function getAvatarOption(avatarKey: string): CuratedAvatarOption {
  return (
    CURATED_TEAMMATE_AVATARS.find((a) => a.key === avatarKey) ||
    CURATED_TEAMMATE_AVATARS[0]!
  );
}

export const FEED_CATEGORY_META: Record<
  FeedCategory,
  { label: string; filterGroup: "wins" | "opportunities" | "alerts" | "tips" | "all"; badgeClass: string }
> = {
  WIN_PERFORMANCE: {
    label: "Performance Win",
    filterGroup: "wins",
    badgeClass:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  OPPORTUNITY_DISCOVERY: {
    label: "New Opportunity",
    filterGroup: "opportunities",
    badgeClass:
      "border-[#3B5BDB]/30 bg-[#3B5BDB]/10 text-[#3B5BDB] dark:border-[#4F6BFF]/35 dark:bg-[#4F6BFF]/15 dark:text-[#9aabff]",
  },
  ALERT_DECAY_HEALTH: {
    label: "Action Alert",
    filterGroup: "alerts",
    badgeClass:
      "border-amber-500/35 bg-amber-500/10 text-amber-800 dark:text-amber-300",
  },
  EXISTING_QUEUE_NUDGE: {
    label: "From Backlog",
    filterGroup: "opportunities",
    badgeClass:
      "border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
  },
  PLAYBOOK_WEB_BRIEF: {
    label: "2027 Strategy Tip",
    filterGroup: "tips",
    badgeClass:
      "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  },
  ONBOARDING_KICKSTART: {
    label: "Quick Setup",
    filterGroup: "all",
    badgeClass:
      "border-slate-300 bg-slate-100 text-slate-700 dark:border-white/15 dark:bg-white/[0.06] dark:text-slate-300",
  },
  COMPLETION_DIGEST: {
    label: "Team Recap",
    filterGroup: "wins",
    badgeClass:
      "border-teal-500/30 bg-teal-500/10 text-teal-700 dark:text-teal-300",
  },
};

export interface FeedCardVisualTheme {
  id:
    | "critical_alert"
    | "action_alert"
    | "performance_win"
    | "opportunity"
    | "backlog_nudge"
    | "strategy_tip"
    | "normal_update";
  eyebrow: string;
  pillLabel: string;
  /** Tailwind gradient + background classes kept for backwards compatibility */
  canvasGradientClass: string;
  /** Bulletproof inline CSS linear-gradient rendered identically in Light & Dark mode (rich 3D poster!) */
  posterBgCss: string;
  /** Subtle luminous top/bottom border inside the poster */
  posterBorderCss: string;
  /** Crisp eyebrow label color with WCAG AAA contrast against posterBgCss */
  eyebrowColor: string;
  /** Category pill background & text color inside top-right of poster */
  pillBgCss: string;
  pillTextColor: string;
  /** Radial glow orb color inside the 3D visual card */
  glowHex: string;
  /** Accent text color for the eyebrow / hero stat subtitle inside the visual card */
  eyebrowAccentClass: string;
  /** Category pill inside top-right of the visual poster */
  posterPillClass: string;
}

/**
 * Post-Sensitivity Visual Theme Resolver:
 * Every visual poster uses a rich, deep, 3D color-coded gradient (rendered via inline CSS so
 * it can NEVER be purged or washed out to white in Light Mode OR Dark Mode) with guaranteed
 * high-contrast white typography on top. Surrounding card frames adapt cleanly to Light/Dark.
 */
export function getFeedCardVisualTheme(
  category: FeedCategory,
  score?: number | null,
): FeedCardVisualTheme {
  if (category === "ALERT_DECAY_HEALTH" && typeof score === "number" && score < 60) {
    return {
      id: "critical_alert",
      eyebrow: "CRITICAL FIX NEEDED",
      pillLabel: "Urgent Alert",
      canvasGradientClass:
        "bg-gradient-to-br from-[#6B1228] via-[#3F0E1D] to-[#1A0D16]",
      posterBgCss:
        "linear-gradient(145deg, #7A142D 0%, #441020 52%, #1C0D16 100%)",
      posterBorderCss: "rgba(251, 113, 133, 0.28)",
      eyebrowColor: "#FDA4AF",
      pillBgCss: "#E11D48",
      pillTextColor: "#FFFFFF",
      glowHex: "#F43F5E",
      eyebrowAccentClass: "text-rose-200",
      posterPillClass: "bg-rose-600 text-white shadow-sm",
    };
  }
  if (category === "ALERT_DECAY_HEALTH") {
    return {
      id: "action_alert",
      eyebrow: "ACTION NEEDED",
      pillLabel: "Action Alert",
      canvasGradientClass:
        "bg-gradient-to-br from-[#6B3B0B] via-[#3D220D] to-[#1A1314]",
      posterBgCss:
        "linear-gradient(145deg, #78420A 0%, #42250D 52%, #1B1312 100%)",
      posterBorderCss: "rgba(251, 191, 36, 0.30)",
      eyebrowColor: "#FDE68A",
      pillBgCss: "#F59E0B",
      pillTextColor: "#111827",
      glowHex: "#F59E0B",
      eyebrowAccentClass: "text-amber-200",
      posterPillClass: "bg-amber-500 text-slate-950 shadow-sm",
    };
  }
  if (category === "WIN_PERFORMANCE") {
    return {
      id: "performance_win",
      eyebrow: "PERFORMANCE WIN",
      pillLabel: "Positive Momentum",
      canvasGradientClass:
        "bg-gradient-to-br from-[#0B5A49] via-[#0C3533] to-[#0B171E]",
      posterBgCss:
        "linear-gradient(145deg, #0D614F 0%, #0D3936 52%, #0B1820 100%)",
      posterBorderCss: "rgba(52, 211, 153, 0.28)",
      eyebrowColor: "#6EE7B7",
      pillBgCss: "#10B981",
      pillTextColor: "#052E16",
      glowHex: "#10B981",
      eyebrowAccentClass: "text-emerald-200",
      posterPillClass: "bg-emerald-500 text-slate-950 shadow-sm",
    };
  }
  if (category === "OPPORTUNITY_DISCOVERY") {
    return {
      id: "opportunity",
      eyebrow: "GROWTH OPPORTUNITY",
      pillLabel: "New Opportunity",
      canvasGradientClass:
        "bg-gradient-to-br from-[#233B9B] via-[#182661] to-[#0D142B]",
      posterBgCss:
        "linear-gradient(145deg, #243EA3 0%, #18255E 52%, #0D142B 100%)",
      posterBorderCss: "rgba(129, 140, 248, 0.30)",
      eyebrowColor: "#A5B4FC",
      pillBgCss: "#4F6BFF",
      pillTextColor: "#FFFFFF",
      glowHex: "#5B7BFF",
      eyebrowAccentClass: "text-indigo-200",
      posterPillClass: "bg-[#4F6BFF] text-white shadow-sm",
    };
  }
  if (category === "EXISTING_QUEUE_NUDGE") {
    return {
      id: "backlog_nudge",
      eyebrow: "READY IN YOUR BACKLOG",
      pillLabel: "From Backlog",
      canvasGradientClass:
        "bg-gradient-to-br from-[#4B2387] via-[#2C184F] to-[#141024]",
      posterBgCss:
        "linear-gradient(145deg, #4E248C 0%, #2E1952 52%, #141026 100%)",
      posterBorderCss: "rgba(196, 181, 253, 0.28)",
      eyebrowColor: "#DDD6FE",
      pillBgCss: "#7C3AED",
      pillTextColor: "#FFFFFF",
      glowHex: "#8B5CF6",
      eyebrowAccentClass: "text-violet-200",
      posterPillClass: "bg-violet-600 text-white shadow-sm",
    };
  }
  if (category === "PLAYBOOK_WEB_BRIEF") {
    return {
      id: "strategy_tip",
      eyebrow: "2027 STRATEGY PLAYBOOK",
      pillLabel: "Strategy Tip",
      canvasGradientClass:
        "bg-gradient-to-br from-[#0E4B6A] via-[#0F2C43] to-[#0B1522]",
      posterBgCss:
        "linear-gradient(145deg, #0E4F70 0%, #0F2E46 52%, #0B1522 100%)",
      posterBorderCss: "rgba(56, 189, 248, 0.28)",
      eyebrowColor: "#7DD3FC",
      pillBgCss: "#0EA5E9",
      pillTextColor: "#082F49",
      glowHex: "#0EA5E9",
      eyebrowAccentClass: "text-sky-200",
      posterPillClass: "bg-sky-500 text-slate-950 shadow-sm",
    };
  }
  return {
    id: "normal_update",
    eyebrow: "WORKSPACE UPDATE",
    pillLabel: category === "ONBOARDING_KICKSTART" ? "Quick Setup" : "Team Recap",
    canvasGradientClass:
      "bg-gradient-to-br from-[#23314F] via-[#182136] to-[#0F1421]",
    posterBgCss:
      "linear-gradient(145deg, #243352 0%, #192238 52%, #0F1422 100%)",
    posterBorderCss: "rgba(148, 163, 184, 0.24)",
    eyebrowColor: "#CBD5E1",
    pillBgCss: "rgba(255, 255, 255, 0.16)",
    pillTextColor: "#FFFFFF",
    glowHex: "#64748B",
    eyebrowAccentClass: "text-slate-200",
    posterPillClass: "bg-white/15 text-white shadow-sm",
  };
}
