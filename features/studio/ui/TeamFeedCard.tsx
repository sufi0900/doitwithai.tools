"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  ExternalLink,
  Heart,
  Link2,
  MoreHorizontal,
  PlugZap,
  VolumeX,
  X,
} from "lucide-react";
import { getFeedCardVisualTheme } from "@/lib/studio/team-feed/registry";
import type { FeedAgentId, FeedPostDto } from "@/lib/studio/team-feed/types";
import { TeammateAvatar } from "./TeammateAvatar";

function formatRelativeTime(iso: string): string {
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return "Just now";
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return "Just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function formatLikedByNames(isLiked: boolean, peerNames: string[]): string {
  const all = isLiked ? ["You", ...peerNames] : peerNames;
  if (all.length === 0) return "";
  if (all.length === 1) return all[0]!;
  if (all.length === 2) return `${all[0]} and ${all[1]}`;
  return `${all.slice(0, -1).join(", ")}, and ${all[all.length - 1]}`;
}

export function TeamFeedCard({
  post,
  isAuthorActiveNow,
  onOpenTeammate,
  onToggleLike,
  onToggleBookmark,
  onDismiss,
  onMarkActed,
  onToggleCommentLike,
  onMuteAgent,
}: {
  post: FeedPostDto;
  isAuthorActiveNow: boolean;
  onOpenTeammate: (agentId: FeedAgentId) => void;
  onToggleLike: (postId: string) => void;
  onToggleBookmark: (postId: string) => void;
  onDismiss: (postId: string) => void;
  onMarkActed: (postId: string) => void;
  onToggleCommentLike: (postId: string, commentId: string) => void;
  onMuteAgent: (agentId: FeedAgentId) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const payload = post.cardPayload || {};
  const visualTheme = getFeedCardVisualTheme(post.category, payload.score);

  const isLiked = post.userReaction === "helpful";
  const peerNames = post.peerLikes.map((l) => l.displayName).filter(Boolean);
  const totalLikes = (isLiked ? 1 : 0) + peerNames.length;
  const likedByText = formatLikedByNames(isLiked, peerNames);

  const showNotConnectedBadge =
    Boolean(post.agentChannelSlot) &&
    Boolean(post.agentSupportsDirectIntegration) &&
    !post.agentIntegrationConnected;

  // Determine the hero focal readout for the Concept-B portrait visual centerpiece
  const metrics = payload.metrics || [];
  let heroValue: string | null = null;
  let heroLabel: string | null = null;
  let heroDelta: string | null = null;
  let secondaryMetrics = metrics;

  if (typeof payload.score === "number") {
    heroValue = `${payload.score}/100`;
    heroLabel =
      post.category === "WIN_PERFORMANCE"
        ? "AUTHORITY SCORE"
        : post.category === "ALERT_DECAY_HEALTH"
          ? "CURRENT SCORE"
          : "READINESS SCORE";
  } else if (metrics.length > 0) {
    // Prefer the first non-zero metric as the focal hero number for strongest visual impact
    const bestIdx = Math.max(
      0,
      metrics.findIndex((m) => m.value !== "0" && m.value !== "0/100"),
    );
    const chosen = metrics[bestIdx] || metrics[0]!;
    heroValue = chosen.value;
    heroLabel = chosen.label.toUpperCase();
    heroDelta = chosen.delta || null;
    secondaryMetrics = metrics.filter((_, idx) => idx !== bestIdx);
  } else if (typeof payload.idleDays === "number" && payload.idleDays > 0) {
    heroValue = `${payload.idleDays}d`;
    heroLabel = "WAITING IN BACKLOG";
  }

  const footerContextLabel =
    payload.url
      ? payload.url.replace(/^https?:\/\//i, "").replace(/\/$/, "")
      : payload.sourceLabel ||
        (post.agentChannelSlot
          ? `${post.agentChannelSlot} Studio`
          : post.agentRole);

  return (
    <article className="relative overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-[0_2px_6px_rgba(15,23,42,0.07),0_18px_38px_-14px_rgba(15,23,42,0.22)] transition-all duration-200 hover:-translate-y-[1px] hover:border-slate-300 hover:shadow-[0_4px_10px_rgba(15,23,42,0.09),0_22px_44px_-12px_rgba(15,23,42,0.26)] dark:border-white/[0.1] dark:bg-[#181C26] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_18px_42px_-16px_rgba(0,0,0,0.72)] dark:hover:border-white/[0.16]">
      {/* 1. CLEAN SOCIAL AUTHOR HEADER */}
      <div className="flex items-center justify-between gap-3 px-4 py-3.5">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => onOpenTeammate(post.agentId)}
            className="shrink-0 rounded-full transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/35"
            title={`View ${post.agentName}'s profile & customize avatar`}
          >
            <TeammateAvatar
              avatarKey={post.agentAvatarKey}
              customAvatarUrl={post.agentCustomAvatarUrl}
              channelSlot={post.agentChannelSlot}
              name={post.agentName}
              size="md"
              isActiveNow={isAuthorActiveNow}
              showPresenceDot
            />
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onOpenTeammate(post.agentId)}
                className="truncate text-[14px] font-bold leading-tight text-slate-900 hover:text-[#3B5BDB] dark:text-white dark:hover:text-[#7E96FF]"
              >
                {post.agentName}
              </button>
              {showNotConnectedBadge && (
                <Link
                  href="/studio/integrations"
                  className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-xs font-semibold text-amber-700 transition hover:bg-amber-500/15 dark:text-amber-300"
                >
                  <PlugZap size={9} />
                  <span>Not Connected</span>
                </Link>
              )}
              {post.actedAt && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 size={10} />
                  Started
                </span>
              )}
            </div>
            <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
              {post.agentRole} · {formatRelativeTime(post.visibleAt)}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {post.ctaPrimary &&
            (post.ctaPrimary.external ? (
              <a
                href={post.ctaPrimary.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onMarkActed(post.id)}
                className="inline-flex items-center gap-1 rounded-full border border-[#3B5BDB]/25 bg-[#3B5BDB]/[0.08] px-3 py-1 text-[11px] font-semibold text-[#3B5BDB] transition hover:bg-[#3B5BDB]/15 dark:border-[#4F6BFF]/35 dark:bg-[#4F6BFF]/15 dark:text-[#9CB0FF] dark:hover:bg-[#4F6BFF]/25"
              >
                <span className="max-w-[140px] truncate">{post.ctaPrimary.label}</span>
                <ExternalLink size={10} />
              </a>
            ) : (
              <Link
                href={post.ctaPrimary.href}
                onClick={() => onMarkActed(post.id)}
                className="inline-flex items-center gap-1 rounded-full border border-[#3B5BDB]/25 bg-[#3B5BDB]/[0.08] px-3 py-1 text-[11px] font-semibold text-[#3B5BDB] transition hover:bg-[#3B5BDB]/15 dark:border-[#4F6BFF]/35 dark:bg-[#4F6BFF]/15 dark:text-[#9CB0FF] dark:hover:bg-[#4F6BFF]/25"
              >
                <span className="max-w-[140px] truncate">{post.ctaPrimary.label}</span>
                <ArrowRight size={10} />
              </Link>
            ))}

          <div className="relative">
            <button
              type="button"
              aria-label="Post options"
              onClick={() => setMenuOpen((v) => !v)}
              className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/[0.06] dark:hover:text-slate-200"
            >
              <MoreHorizontal size={16} />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-full z-20 mt-1 w-48 origin-top-right animate-studioPopoverIn rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl motion-reduce:animate-none dark:border-white/10 dark:bg-[#1E2433]">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenTeammate(post.agentId);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.06]"
                >
                  <span>View {post.agentName}&apos;s Profile</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onMuteAgent(post.agentId);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                >
                  <VolumeX size={13} />
                  <span>Mute {post.agentName}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. VISUAL-FIRST 3D COLOR-CODED PORTRAIT GRAPHIC CANVAS (CONCEPT B) */}
      <div
        className={`relative flex min-h-[345px] flex-col justify-between overflow-hidden border-y border-slate-200/90 px-6 py-6 shadow-[inset_0_2px_10px_rgba(15,23,42,0.06),inset_0_-1px_0_rgba(15,23,42,0.08)] dark:border-white/[0.08] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12),inset_0_-1px_0_rgba(0,0,0,0.45)] ${visualTheme.canvasGradientClass}`}
      >
        {/* Subtle 3D volumetric ambient glows + micro dot-grid depth */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 right-[-40px] h-56 w-56 rounded-full opacity-25 blur-3xl dark:opacity-30"
          style={{ background: visualTheme.glowHex }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-[-40px] h-52 w-52 rounded-full opacity-15 blur-3xl dark:opacity-20"
          style={{ background: visualTheme.glowHex }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.04] dark:opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
            backgroundSize: "20px 20px",
          }}
        />

        {/* Top Poster Bar: Eyebrow + Sensitivity Pill */}
        <div className="relative flex items-center justify-between gap-2">
          <span
            className={`text-xs font-bold uppercase tracking-[0.16em] ${visualTheme.eyebrowAccentClass}`}
          >
            {visualTheme.eyebrow}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${visualTheme.posterPillClass}`}
          >
            {visualTheme.pillLabel}
          </span>
        </div>

        {/* Centerpiece Visual Hierarchy (Big Hero Metric / Score / Structured Takeaway) */}
        <div className="relative my-auto space-y-4 py-6 text-center">
          {heroValue && (
            <div className="space-y-1">
              <div className="inline-flex items-baseline justify-center gap-2">
                <span className="text-[48px] font-black leading-none tracking-tight tabular-nums text-slate-900 drop-shadow-[0_4px_16px_rgba(15,23,42,0.08)] dark:text-white dark:drop-shadow-[0_6px_22px_rgba(0,0,0,0.45)] sm:text-[54px]">
                  {heroValue}
                </span>
                {heroDelta && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${
                      heroDelta.startsWith("-")
                        ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                        : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    }`}
                  >
                    {heroDelta}
                  </span>
                )}
              </div>
              {heroLabel && (
                <p
                  className={`text-[11px] font-extrabold uppercase tracking-[0.16em] ${visualTheme.eyebrowAccentClass}`}
                >
                  {heroLabel}
                </p>
              )}
            </div>
          )}

          <div className="mx-auto max-w-md space-y-1.5">
            <h3
              className={`font-extrabold leading-snug tracking-tight text-slate-900 dark:text-white ${
                heroValue ? "text-[18px] sm:text-[19px]" : "text-[22px] sm:text-[24px]"
              }`}
            >
              {post.title}
            </h3>
            {payload.subtitle && (
              <p className="text-xs leading-relaxed text-slate-600 dark:text-white/75">
                {payload.subtitle}
              </p>
            )}
          </div>

          {/* Compact Secondary Stat Chips inside Visual (when 2+ metrics exist) */}
          {secondaryMetrics.length > 0 && (
            <div className="mx-auto flex max-w-md flex-wrap items-center justify-center gap-2 pt-1">
              {secondaryMetrics.slice(0, 3).map((m, i) => (
                <div
                  key={i}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-900/[0.08] bg-white/75 px-3 py-1.5 shadow-xs backdrop-blur-md dark:border-white/[0.12] dark:bg-white/[0.07]"
                >
                  <span className="text-[11px] font-medium text-slate-600 dark:text-white/65">
                    {m.label}
                  </span>
                  <span className="text-xs font-extrabold tabular-nums text-slate-900 dark:text-white">
                    {m.value}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Crisp Elevated Checklist (for Strategy Tips & Alert Fixes without big numbers) */}
          {payload.bullets && payload.bullets.length > 0 && (
            <ul className="mx-auto max-w-md space-y-2 rounded-2xl border border-slate-900/[0.08] bg-white/75 p-3.5 text-left text-xs leading-relaxed text-slate-700 shadow-xs backdrop-blur-md dark:border-white/[0.12] dark:bg-black/25 dark:text-white/85">
              {payload.bullets.slice(0, 3).map((b, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Check
                    size={13}
                    className="mt-0.5 shrink-0 text-[#3B5BDB] dark:text-[#7E96FF]"
                  />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Bottom Translucent 3D Action Pill Strip (Locked Strictly to Brand Color!) */}
        <div className="relative flex items-center justify-between gap-3 rounded-xl border border-slate-900/[0.1] bg-white/90 px-3.5 py-2.5 shadow-[0_6px_18px_-6px_rgba(15,23,42,0.2)] backdrop-blur-md dark:border-white/[0.12] dark:bg-black/35">
          <span className="truncate text-[11px] font-medium text-slate-600 dark:text-white/75">
            {footerContextLabel}
          </span>
          {post.ctaPrimary &&
            (post.ctaPrimary.external ? (
              <a
                href={post.ctaPrimary.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onMarkActed(post.id)}
                className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-[#3B5BDB] transition hover:underline dark:text-[#8DA4FF]"
              >
                <span>{post.ctaPrimary.label}</span>
                <ExternalLink size={12} />
              </a>
            ) : (
              <Link
                href={post.ctaPrimary.href}
                onClick={() => onMarkActed(post.id)}
                className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-[#3B5BDB] transition hover:underline dark:text-[#8DA4FF]"
              >
                <span>{post.ctaPrimary.label}</span>
                <ArrowRight size={12} />
              </Link>
            ))}
        </div>
      </div>

      {/* 3. CONVERSATIONAL SOCIAL CAPTION (BELOW THE VISUAL!) */}
      <div className="space-y-2.5 px-4 pt-3.5 pb-3">
        <p className="text-[14px] leading-[1.6] text-slate-800 dark:text-slate-100">
          <button
            type="button"
            onClick={() => onOpenTeammate(post.agentId)}
            className="mr-1.5 font-bold text-slate-950 hover:text-[#3B5BDB] dark:text-white dark:hover:text-[#7E96FF]"
          >
            {post.agentName}
          </button>
          <span>{post.caption}</span>
        </p>

        {/* Subtle Non-Blocking Integration Hint when OAuth Social Channel Isn't Connected Yet */}
        {payload.integrationNote && showNotConnectedBadge && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-500/25 bg-amber-500/[0.07] px-3 py-2 text-[11px] text-amber-800 dark:text-amber-200">
            <span className="flex items-center gap-1.5 leading-snug">
              <Link2 size={12} className="shrink-0" />
              <span>{payload.integrationNote}</span>
            </span>
            <Link
              href="/studio/integrations"
              className="shrink-0 font-semibold text-[#3B5BDB] hover:underline dark:text-[#8DA4FF]"
            >
              Connect →
            </Link>
          </div>
        )}

        {/* 4. WHO LIKED THIS POST (LIVE NAMES + COUNT) */}
        {(totalLikes > 0 || post.comments.length > 0) && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {totalLikes > 0 ? (
              <div className="flex items-center gap-1.5">
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#3B5BDB] text-white dark:bg-[#4F6BFF]">
                  <Heart size={9} className="fill-current" />
                </span>
                <span>
                  Liked by{" "}
                  <strong className="font-semibold text-slate-700 dark:text-slate-200">
                    {likedByText}
                  </strong>
                </span>
              </div>
            ) : (
              <span />
            )}
            {post.comments.length > 0 && (
              <span>
                {post.comments.length} team{" "}
                {post.comments.length === 1 ? "comment" : "comments"}
              </span>
            )}
          </div>
        )}
      </div>

      {/* 5. COMPACT BOTTOM SOCIAL REACTION BAR (AFTER CAPTION & LIKED-BY — ZERO STRETCHED BLOCKS!) */}
      <div className="flex items-center justify-between gap-2 border-t border-slate-200/80 px-4 py-2.5 dark:border-white/[0.07]">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleLike(post.id)}
            aria-pressed={isLiked}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-150 ${
              isLiked
                ? "bg-[#3B5BDB]/12 text-[#3B5BDB] dark:bg-[#4F6BFF]/20 dark:text-[#8DA4FF]"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
            }`}
          >
            <Heart
              size={15}
              className={`transition-transform duration-150 ${
                isLiked ? "scale-110 fill-current text-[#3B5BDB] dark:text-[#8DA4FF]" : ""
              }`}
            />
            <span>{isLiked ? "Liked" : "Like"}</span>
            {totalLikes > 0 && (
              <span className="tabular-nums opacity-85">{totalLikes}</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onToggleBookmark(post.id)}
            aria-pressed={post.isBookmarked}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-150 ${
              post.isBookmarked
                ? "bg-[#3B5BDB]/12 text-[#3B5BDB] dark:bg-[#4F6BFF]/20 dark:text-[#8DA4FF]"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
            }`}
          >
            <Bookmark
              size={15}
              className={`transition-transform duration-150 ${
                post.isBookmarked ? "scale-110 fill-current" : ""
              }`}
            />
            <span>{post.isBookmarked ? "Saved" : "Save"}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {post.ctaSecondary &&
            (post.ctaSecondary.external ? (
              <a
                href={post.ctaSecondary.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onMarkActed(post.id)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 transition hover:text-[#3B5BDB] dark:text-slate-400 dark:hover:text-[#8DA4FF]"
              >
                <span>{post.ctaSecondary.label}</span>
                <ExternalLink size={11} />
              </a>
            ) : (
              <Link
                href={post.ctaSecondary.href}
                onClick={() => onMarkActed(post.id)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 transition hover:text-[#3B5BDB] dark:text-slate-400 dark:hover:text-[#8DA4FF]"
              >
                <span>{post.ctaSecondary.label}</span>
              </Link>
            ))}

          <button
            type="button"
            onClick={() => onDismiss(post.id)}
            aria-label="Dismiss post"
            title="Dismiss post"
            className="inline-flex items-center justify-center rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/[0.06] dark:hover:text-slate-200"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      {/* 6. CROSS-TEAMMATE PEER SYNERGY COMMENTS */}
      {post.comments.length > 0 && (
        <div className="space-y-2.5 border-t border-slate-200/70 bg-slate-50/60 px-4 py-3.5 dark:border-white/[0.06] dark:bg-white/[0.015]">
          {post.comments.map((c) => (
            <div key={c.id} className="flex items-start gap-2.5">
              <button
                type="button"
                onClick={() => onOpenTeammate(c.authorAgentId)}
                className="mt-0.5 shrink-0 rounded-full"
              >
                <TeammateAvatar
                  avatarKey={c.authorAvatarKey}
                  customAvatarUrl={c.authorCustomAvatarUrl}
                  channelSlot={c.authorChannelSlot}
                  name={c.authorName}
                  size="xs"
                />
              </button>
              <div className="min-w-0 flex-1">
                <div className="rounded-2xl border border-slate-200/70 bg-white px-3.5 py-2.5 dark:border-white/[0.06] dark:bg-[#181C24]">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => onOpenTeammate(c.authorAgentId)}
                      className="font-semibold text-slate-900 hover:underline dark:text-white"
                    >
                      {c.authorName}
                    </button>
                    <span className="text-[11px] text-slate-500">{c.authorRole}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {c.body}
                  </p>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-3 px-2">
                  <button
                    type="button"
                    onClick={() => onToggleCommentLike(post.id, c.id)}
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold transition ${
                      c.userLiked
                        ? "text-[#3B5BDB] dark:text-[#8DA4FF]"
                        : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                    }`}
                  >
                    <Heart size={11} className={c.userLiked ? "fill-current" : ""} />
                    <span>{c.userLiked ? "Liked" : "Like"}</span>
                  </button>
                  <span className="text-[11px] text-slate-400">
                    {formatRelativeTime(c.visibleAt)}
                  </span>
                  {c.cta && (
                    <Link
                      href={c.cta.href}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3B5BDB] hover:underline dark:text-[#7E96FF]"
                    >
                      <span>{c.cta.label}</span>
                      <ArrowRight size={11} />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}
