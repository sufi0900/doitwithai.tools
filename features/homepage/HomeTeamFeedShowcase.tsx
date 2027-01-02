"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Heart,
  Lock,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";
import { TeammateAvatar } from "@/features/studio/ui/TeammateAvatar";
import { getFeedCardVisualTheme } from "@/lib/studio/team-feed/registry";
import type { FeedCategory } from "@/lib/studio/team-feed/types";

interface PreviewFeedCard {
  id: string;
  category: FeedCategory;
  score?: number;
  agentName: string;
  agentRole: string;
  avatarKey: string;
  channelSlot?: string | null;
  timeAgo: string;
  ctaLabel: string;
  heroValue: string;
  heroDelta?: string;
  heroLabel: string;
  posterHeadline: string;
  posterSubtext: string;
  footerSource: string;
  caption: string;
  likedBy: string;
  baseLikes: number;
  peerComment: {
    name: string;
    role: string;
    avatarKey: string;
    text: string;
  };
}

/**
 * Intentionally rebalanced 3 Core SEO/Content/Technical cards + 1 Social Strategy card
 * so the Private AI Team Feed clearly communicates an ALL-IN-ONE 22-specialist AI Marketing Team
 * rather than duplicating the Guided Social Studio showcase.
 */
const SHOWCASE_FEED_CARDS: PreviewFeedCard[] = [
  {
    id: "maya-striking",
    category: "OPPORTUNITY_DISCOVERY",
    agentName: "Maya",
    agentRole: "Keyword Strategist",
    avatarKey: "compass",
    channelSlot: null,
    timeAgo: "11m ago",
    ctaLabel: "Open Keyword Brief",
    heroValue: "#6 → #2",
    heroDelta: "+1,420 imp",
    heroLabel: "STRIKING-DISTANCE PAGES",
    posterHeadline: "3 pages sitting just off Page 1 can jump this week",
    posterSubtext:
      "Adding 2 verified proof tables and tightening H2 openings unlocks immediate organic clicks.",
    footerSource: "Keyword Research · GSC Sync",
    caption:
      "Your 'AI SEO workflow' cluster climbed +1,420 impressions in 7 days. Open the pre-built brief to patch all 3 URLs without keyword overlap.",
    likedBy: "Liam and DoIt Chief",
    baseLikes: 3,
    peerComment: {
      name: "Liam",
      role: "On-Page SEO",
      avatarKey: "lens",
      text: "Already queued heading & meta-title checks on all 3 URLs so you can ship them in one pass.",
    },
  },
  {
    id: "rex-technical",
    category: "ALERT_DECAY_HEALTH",
    score: 58,
    agentName: "Rex",
    agentRole: "Technical SEO Engineer",
    avatarKey: "shield",
    channelSlot: null,
    timeAgo: "34m ago",
    ctaLabel: "Review Schema Fix",
    heroValue: "4 Alerts",
    heroDelta: "-12% crawl",
    heroLabel: "CANONICAL & SCHEMA DRIFT",
    posterHeadline: "4 indexation warnings caught before Google re-crawl",
    posterSubtext:
      "Duplicate filter parameters and a split FAQ JSON-LD graph were flagged in today's automated scan.",
    footerSource: "Technical SEO Workbench",
    caption:
      "Caught 4 crawl-budget leaks on your newest comparison hub. Patching the canonical tag protects Page-1 rankings before the next crawl wave.",
    likedBy: "DoIt Chief and Atlas",
    baseLikes: 4,
    peerComment: {
      name: "DoIt Chief",
      role: "Agency Director",
      avatarKey: "chief",
      text: "Pinned this to today's top priority strip—fixing schema first gives the cleanest lift.",
    },
  },
  {
    id: "aria-vault-proof",
    category: "WIN_PERFORMANCE",
    score: 96,
    agentName: "Aria",
    agentRole: "Authority Content Lead",
    avatarKey: "quill",
    channelSlot: null,
    timeAgo: "1h ago",
    ctaLabel: "Inspect Verified Draft",
    heroValue: "96/100",
    heroDelta: "12/12 claims",
    heroLabel: "AUTHORITY & E-E-A-T SCORE",
    posterHeadline: "Brand Knowledge Vault proof matched to your draft",
    posterSubtext:
      "2 real benchmark charts + 5 live sitemap internal links woven automatically with zero hallucinations.",
    footerSource: "AI Content Writer · Selective RAG",
    caption:
      "Your next pillar guide passed deterministic claim verification (12/12 exact numbers matched to your uploaded case study PDF) and is ready for WordPress.",
    likedBy: "Atlas and Elena",
    baseLikes: 5,
    peerComment: {
      name: "Atlas",
      role: "GSC & Growth Analyst",
      avatarKey: "chart",
      text: "Once this goes live, I will track its 14-day impression curve inside Growth Tracker automatically.",
    },
  },
  {
    id: "nova-linkedin",
    category: "PLAYBOOK_WEB_BRIEF",
    agentName: "Nova",
    agentRole: "LinkedIn Authority Lead",
    avatarKey: "spark",
    channelSlot: "LinkedIn",
    timeAgo: "2h ago",
    ctaLabel: "Open LinkedIn Studio",
    heroValue: "3.1×",
    heroDelta: "Effort 94",
    heroLabel: "DWELL-TIME SAVE ANGLE",
    posterHeadline: "Turn your benchmark table into a 6-slide teardown",
    posterSubtext:
      "Structured for 2027 LinkedIn dwell-time rules with Slide 3 proof frame and zero link decay.",
    footerSource: "LinkedIn Studio · Direct OAuth",
    caption:
      "Your latest original research table is a natural fit for a high-save LinkedIn carousel. I drafted the hook and 6-slide structure inside LinkedIn Studio.",
    likedBy: "Aria and Maya",
    baseLikes: 4,
    peerComment: {
      name: "Aria",
      role: "Authority Content Lead",
      avatarKey: "quill",
      text: "Pulled two exact verified numbers from your Knowledge Vault so Slide 3 stays 100% factual.",
    },
  },
];

const ACTIVE_ROSTER_SAMPLE = [
  { name: "DoIt Chief", role: "Director", avatarKey: "chief", channelSlot: null },
  { name: "Maya", role: "Keywords", avatarKey: "compass", channelSlot: null },
  { name: "Aria", role: "Writer", avatarKey: "quill", channelSlot: null },
  { name: "Liam", role: "On-Page", avatarKey: "lens", channelSlot: null },
  { name: "Rex", role: "Technical", avatarKey: "shield", channelSlot: null },
  { name: "Elena", role: "Off-Page", avatarKey: "link", channelSlot: null },
  { name: "Atlas", role: "Growth", avatarKey: "chart", channelSlot: null },
  { name: "Nova", role: "LinkedIn", avatarKey: "spark", channelSlot: "LinkedIn" },
];

function StudioConceptBPreviewCard({
  card,
  liked,
  saved,
  onToggleLike,
  onToggleSave,
}: {
  card: PreviewFeedCard;
  liked: boolean;
  saved: boolean;
  onToggleLike: () => void;
  onToggleSave: () => void;
}) {
  const visualTheme = getFeedCardVisualTheme(card.category, card.score);
  const totalLikes = card.baseLikes + (liked ? 1 : 0);

  return (
    <article className="relative overflow-hidden rounded-[22px] border border-slate-200/95 bg-white shadow-[0_4px_12px_rgba(15,23,42,0.06),0_18px_38px_-16px_rgba(15,23,42,0.2)] dark:border-white/[0.1] dark:bg-[#171C28] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_20px_44px_-16px_rgba(0,0,0,0.75)]">
      {/* 1. Authentic Social Author Header (Real TeammateAvatar) */}
      <div className="flex items-center justify-between gap-3 px-4 py-3.5">
        <div className="flex min-w-0 items-center gap-3">
          <TeammateAvatar
            avatarKey={card.avatarKey}
            channelSlot={card.channelSlot}
            name={card.agentName}
            size="md"
            isActiveNow
            showPresenceDot
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-sm font-bold leading-tight text-slate-900 dark:text-white">
                {card.agentName}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
              {card.agentRole} · {card.timeAgo}
            </p>
          </div>
        </div>

        <Link
          href="/studio/feed"
          className="hidden shrink-0 items-center gap-1 rounded-full border border-[#3B5BDB]/25 bg-[#3B5BDB]/[0.08] px-3 py-1 text-xs font-semibold text-[#3B5BDB] transition hover:bg-[#3B5BDB]/15 sm:inline-flex dark:border-[#6E8BFF]/35 dark:bg-[#4F6BFF]/15 dark:text-[#A5B8FF] dark:hover:bg-[#4F6BFF]/25"
        >
          <span>{card.ctaLabel}</span>
          <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </Link>
      </div>

      {/* 2. Signature Concept-B 3D Color-Coded Visual Poster Canvas */}
      <div
        className="relative flex min-h-[252px] flex-col justify-between overflow-hidden border-y px-5 py-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),inset_0_-1px_0_rgba(0,0,0,0.45)]"
        style={{
          background: visualTheme.posterBgCss,
          borderColor: visualTheme.posterBorderCss,
        }}
      >
        {/* Volumetric ambient glow orbs + crisp dot grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-10 h-44 w-44 rounded-full opacity-35 blur-3xl"
          style={{ background: visualTheme.glowHex }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full opacity-25 blur-3xl"
          style={{ background: visualTheme.glowHex }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage: "radial-gradient(circle at 1px 1px, #FFFFFF 1px, transparent 0)",
            backgroundSize: "18px 18px",
          }}
        />

        {/* Top Poster Eyebrow + Sensitivity Pill */}
        <div className="relative flex items-center justify-between gap-2">
          <span
            className="text-xs font-extrabold uppercase tracking-[0.14em]"
            style={{ color: visualTheme.eyebrowColor }}
          >
            {visualTheme.eyebrow}
          </span>
          <span
            className="rounded-full px-3 py-0.5 text-xs font-bold shadow-sm"
            style={{
              background: visualTheme.pillBgCss,
              color: visualTheme.pillTextColor,
            }}
          >
            {visualTheme.pillLabel}
          </span>
        </div>

        {/* Centerpiece Hero Focal Metric + White Headline */}
        <div className="relative my-auto space-y-2.5 py-4 text-center">
          <div className="inline-flex items-baseline justify-center gap-2">
            <span
              className="text-[38px] font-black leading-none tracking-tight tabular-nums text-white sm:text-[42px]"
              style={{ textShadow: "0 6px 20px rgba(0, 0, 0, 0.42)" }}
            >
              {card.heroValue}
            </span>
            {card.heroDelta && (
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums ${
                  card.heroDelta.startsWith("-")
                    ? "bg-rose-500/30 text-rose-100"
                    : "bg-emerald-500/30 text-emerald-100"
                }`}
              >
                {card.heroDelta}
              </span>
            )}
          </div>
          <p
            className="text-xs font-extrabold uppercase tracking-[0.15em]"
            style={{ color: visualTheme.eyebrowColor }}
          >
            {card.heroLabel}
          </p>
          <h4
            className="mx-auto max-w-md text-[17px] font-extrabold leading-snug text-white sm:text-[18px]"
            style={{ textShadow: "0 2px 10px rgba(0, 0, 0, 0.35)" }}
          >
            {card.posterHeadline}
          </h4>
          <p className="mx-auto max-w-md text-xs leading-relaxed text-white/85">
            {card.posterSubtext}
          </p>
        </div>

        {/* Floating Translucent Glass Action Strip Inside Poster */}
        <div className="relative flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-black/30 px-3.5 py-2 text-xs text-white backdrop-blur-md">
          <span className="truncate font-semibold text-white/85">{card.footerSource}</span>
          <span className="inline-flex shrink-0 items-center gap-1 font-bold text-white">
            <span>{card.ctaLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>

      {/* 3. Caption, Interactive Social Actions & Cross-Teammate Synergy Reply */}
      <div className="space-y-3 px-4 py-3.5">
        <p className="text-[13px] leading-relaxed text-slate-700 dark:text-slate-200">
          <strong className="font-bold text-slate-900 dark:text-white">{card.agentName}</strong>{" "}
          {card.caption}
        </p>

        {/* Cross-Teammate Peer Comment Strip */}
        <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/90 px-3 py-2.5 dark:border-white/[0.06] dark:bg-[#111622]">
          <TeammateAvatar
            avatarKey={card.peerComment.avatarKey}
            name={card.peerComment.name}
            size="xs"
          />
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            <strong className="font-bold text-slate-900 dark:text-white">
              {card.peerComment.name}
            </strong>{" "}
            <span className="text-slate-400 dark:text-slate-500">· {card.peerComment.role}</span>{" "}
            — {card.peerComment.text}
          </p>
        </div>

        {/* Social Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-2.5 text-xs dark:border-white/[0.07]">
          <div className="flex shrink-0 items-center gap-3.5">
            <button
              type="button"
              onClick={onToggleLike}
              className={`inline-flex cursor-pointer items-center gap-1.5 font-semibold transition ${
                liked
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <Heart
                className={`h-4 w-4 ${liked ? "fill-current" : ""}`}
                aria-hidden="true"
              />
              <span>{totalLikes}</span>
            </button>

            <button
              type="button"
              onClick={onToggleSave}
              className={`inline-flex cursor-pointer items-center gap-1.5 font-semibold transition ${
                saved
                  ? "text-[#4361EE] dark:text-[#93B4FF]"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <Bookmark
                className={`h-4 w-4 ${saved ? "fill-current" : ""}`}
                aria-hidden="true"
              />
              <span>{saved ? "Saved" : "Save"}</span>
            </button>
          </div>

          <span className="truncate text-xs text-slate-500 dark:text-slate-400">
            Helpful to {liked ? `You, ${card.likedBy}` : card.likedBy}
          </span>
        </div>
      </div>
    </article>
  );
}

export default function HomeTeamFeedShowcase() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView((entry?.intersectionRatio ?? 0) >= 0.08),
      { threshold: [0, 0.08] },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const toggleLike = (id: string) =>
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  const toggleSave = (id: string) =>
    setSavedIds((prev) => ({ ...prev, [id]: !prev[id] }));

  const shouldAnimate = inView && !isPaused && !isHovered;

  return (
    <section
      ref={sectionRef}
      id="private-ai-team-feed"
      aria-labelledby="private-ai-team-heading"
      className="relative overflow-hidden border-b border-slate-200/90 bg-[#F4F7FC] py-16 sm:py-22 dark:border-slate-800/80 dark:bg-[#090F1E]"
    >
      <style>{`
        @keyframes homeTeamFeedMarquee {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(0, -50%, 0); }
        }
        .home-team-feed-track {
          animation: homeTeamFeedMarquee 42s linear infinite;
          will-change: transform;
        }
        @media (prefers-reduced-motion: reduce) {
          .home-team-feed-track {
            animation: none !important;
            transform: none !important;
          }
        }
      `}</style>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* LEFT 5 COLUMNS: Positioning, 22-Specialist Breakdown & Illustrated Roster */}
          <div className="lg:col-span-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#4361EE] dark:text-[#93B4FF]">
              Private AI Marketing Team · 22 Specialists
            </p>
            <h2
              id="private-ai-team-heading"
              className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
            >
              A private social-style news feed run by{" "}
              <span className="text-[#5271FF] dark:text-[#7C9AFF]">your own 22-agent AI team</span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Instead of logging into a silent dashboard, open a live editorial news feed tailored
              exclusively to your domain. Nine core SEO, Content &amp; Growth specialists collaborate
              with thirteen platform strategists to surface real alerts, wins, and ready-to-run
              briefs daily.
            </p>

            {/* 3 Crisp Architectural Value Rows (Zero Generic Icon Clutter) */}
            <div className="mt-7 space-y-3">
              <div className="rounded-2xl border border-slate-200/95 bg-white p-4 shadow-[0_6px_20px_-14px_rgba(15,23,42,0.12)] dark:border-white/[0.08] dark:bg-[#10182B] dark:shadow-none">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    9 Core SEO, Writer &amp; Growth Leads
                  </h3>
                  <span className="font-mono text-xs font-bold text-[#4361EE] dark:text-[#93B4FF]">
                    Always Active
                  </span>
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
                  DoIt Chief, Keyword, Content Writer, On-Page, Technical, Off-Page, GSC Growth,
                  Planner &amp; Newsletter specialists collaborate via cross-discipline peer comments.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/95 bg-white p-4 shadow-[0_6px_20px_-14px_rgba(15,23,42,0.12)] dark:border-white/[0.08] dark:bg-[#10182B] dark:shadow-none">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    13 Channel Strategists + Custom Personas
                  </h3>
                  <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    Per Website
                  </span>
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
                  Rename teammates, upload custom avatars, and activate only the social channels
                  your site uses—100% private and isolated per workspace.
                </p>
              </div>
            </div>

            {/* Real Illustrated Team Roster Strip */}
            <div className="mt-6 rounded-2xl border border-slate-200/95 bg-white p-4 shadow-[0_6px_20px_-14px_rgba(15,23,42,0.12)] dark:border-white/[0.08] dark:bg-[#10182B] dark:shadow-none">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                  <Lock className="h-3.5 w-3.5 text-[#5271FF]" aria-hidden="true" />
                  <span>Private Workspace Roster</span>
                </span>
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  22 Online
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {ACTIVE_ROSTER_SAMPLE.map((member) => (
                  <div
                    key={member.name}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pr-3 pl-1 dark:border-white/10 dark:bg-[#161F35]"
                  >
                    <TeammateAvatar
                      avatarKey={member.avatarKey}
                      channelSlot={member.channelSlot}
                      name={member.name}
                      size="xs"
                      isActiveNow
                      showPresenceDot
                    />
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {member.name}
                    </span>
                  </div>
                ))}
                <span className="rounded-full bg-[#5271FF]/12 px-3 py-1.5 text-xs font-bold text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#93B4FF]">
                  +14 more
                </span>
              </div>
            </div>

            {/* Clean CTA Row */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/studio/feed"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#5271FF] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-[#5271FF]/25 transition hover:bg-[#415FE8]"
              >
                <span>Open Your Team Feed</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                <Sparkles className="h-3.5 w-3.5 text-[#5271FF]" aria-hidden="true" />
                Included in Studio · Private per domain
              </span>
            </div>
          </div>

          {/* RIGHT 7 COLUMNS: Authentic Animated Vertical 3D Social Feed Viewport */}
          <div className="lg:col-span-7">
            <div
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              className="relative overflow-hidden rounded-[28px] border border-slate-300/90 bg-[#EDF1F8] shadow-[0_26px_68px_-24px_rgba(15,23,42,0.22)] dark:border-white/[0.1] dark:bg-[#0D1322] dark:shadow-[0_32px_80px_-24px_rgba(0,0,0,0.8)]"
            >
              {/* Authentic Studio Feed Top Chrome */}
              <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/95 bg-white/95 px-5 py-3.5 backdrop-blur-md dark:border-white/[0.08] dark:bg-[#12192B]/95">
                <div className="flex items-center gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.18)]" />
                  <span className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
                    Team Feed
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-white/[0.08] dark:text-slate-300">
                    acmecloud.io · Live Pulse
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="hidden text-xs font-medium text-slate-500 sm:inline dark:text-slate-400">
                    {isHovered ? "Paused while reading" : "Hover any card to pause"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsPaused((p) => !p)}
                    aria-label={isPaused ? "Resume Team Feed scroll" : "Pause Team Feed scroll"}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300/90 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#5271FF] hover:text-[#4361EE] dark:border-white/15 dark:bg-[#1A233A] dark:text-slate-200"
                  >
                    {isPaused ? (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        <span>Play</span>
                      </>
                    ) : (
                      <>
                        <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Pause</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Scrollable Marquee Viewport with Soft Top & Bottom Masks */}
              <div className="relative h-[620px] overflow-hidden px-4 py-5 sm:px-6">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 z-10 h-10 bg-gradient-to-b from-[#EDF1F8] to-transparent dark:from-[#0D1322]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-14 bg-gradient-to-t from-[#EDF1F8] to-transparent dark:from-[#0D1322]"
                />

                <div
                  className="home-team-feed-track flex flex-col gap-5"
                  style={{
                    animationPlayState: shouldAnimate ? "running" : "paused",
                  }}
                >
                  {/* Pass 1 */}
                  {SHOWCASE_FEED_CARDS.map((card) => (
                    <StudioConceptBPreviewCard
                      key={`a-${card.id}`}
                      card={card}
                      liked={Boolean(likedIds[card.id])}
                      saved={Boolean(savedIds[card.id])}
                      onToggleLike={() => toggleLike(card.id)}
                      onToggleSave={() => toggleSave(card.id)}
                    />
                  ))}
                  {/* Pass 2 for seamless vertical loop (hidden from screen readers) */}
                  <div aria-hidden="true" className="flex flex-col gap-5">
                    {SHOWCASE_FEED_CARDS.map((card) => (
                      <StudioConceptBPreviewCard
                        key={`b-${card.id}`}
                        card={card}
                        liked={Boolean(likedIds[card.id])}
                        saved={Boolean(savedIds[card.id])}
                        onToggleLike={() => toggleLike(card.id)}
                        onToggleSave={() => toggleSave(card.id)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
