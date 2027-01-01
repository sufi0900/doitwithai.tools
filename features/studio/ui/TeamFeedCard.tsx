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
  ThumbsUp,
  VolumeX,
  X,
} from "lucide-react";
import { FEED_CATEGORY_META } from "@/lib/studio/team-feed/registry";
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
  const catMeta = FEED_CATEGORY_META[post.category];
  const payload = post.cardPayload || {};
  const isLiked = post.userReaction === "helpful";
  const totalLikes = (isLiked ? 1 : 0) + post.peerLikes.length;
  const showNotConnectedBadge =
    Boolean(post.agentChannelSlot) &&
    Boolean(post.agentSupportsDirectIntegration) &&
    !post.agentIntegrationConnected;

  return (
    <article className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition hover:border-slate-300/90 dark:border-white/[0.08] dark:bg-[#181C24] dark:hover:border-white/[0.14]">
      {/* 1. SOCIAL AUTHOR HEADER */}
      <div className="flex items-start justify-between gap-3 px-5 pb-3 pt-4">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => onOpenTeammate(post.agentId)}
            className="shrink-0 rounded-full transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/30"
            title={`View ${post.agentName}'s profile & customize avatar`}
          >
            <TeammateAvatar
              avatarKey={post.agentAvatarKey}
              customAvatarUrl={post.agentCustomAvatarUrl}
              channelSlot={post.agentChannelSlot}
              name={post.agentName}
              size="lg"
              isActiveNow={isAuthorActiveNow}
              showPresenceDot
            />
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onOpenTeammate(post.agentId)}
                className="truncate text-[15px] font-semibold leading-tight text-slate-900 hover:text-[#3B5BDB] dark:text-white dark:hover:text-[#7E96FF]"
              >
                {post.agentName}
              </button>
              <span className="text-slate-300 dark:text-slate-600">·</span>
              <span className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                {post.agentRole}
              </span>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span>{formatRelativeTime(post.visibleAt)}</span>
              {showNotConnectedBadge && (
                <Link
                  href="/studio/integrations"
                  className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-700 transition hover:bg-amber-500/15 dark:text-amber-300"
                >
                  <PlugZap size={10} />
                  <span>Not Connected</span>
                </Link>
              )}
              {post.actedAt && (
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 size={11} />
                  Action started
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${catMeta.badgeClass}`}
          >
            {catMeta.label}
          </span>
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
              <div className="absolute right-0 top-full z-20 mt-1 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-white/10 dark:bg-[#1E232E]">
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
                    onDismiss(post.id);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/[0.06]"
                >
                  <X size={13} />
                  <span>Hide this post</span>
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

      {/* 2. SOCIAL POST BODY (CONVERSATIONAL HUMAN UPDATE) */}
      <div className="px-5 pb-3.5">
        <p className="text-[15px] leading-[1.6] text-slate-800 dark:text-slate-100">
          {post.caption}
        </p>
      </div>

      {/* 3. VERTICAL SOCIAL RICH ATTACHMENT PREVIEW CARD */}
      <div className="mx-5 mb-3.5 overflow-hidden rounded-xl border border-slate-200/90 bg-slate-50/80 dark:border-white/[0.07] dark:bg-[#13161D]">
        {/* Attachment Header & Summary */}
        <div className="space-y-3 p-4">
          <div className="flex items-start justify-between gap-2.5">
            <div className="min-w-0 flex-1">
              {payload.sourceLabel && (
                <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {payload.sourceLabel}
                </p>
              )}
              <h3 className="text-[15px] font-bold leading-snug text-slate-900 dark:text-white">
                {post.title}
              </h3>
              {payload.subtitle && (
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {payload.subtitle}
                </p>
              )}
            </div>

            {typeof payload.score === "number" && (
              <span
                className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-bold tabular-nums ${
                  payload.score >= 80
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    : payload.score >= 65
                      ? "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300"
                      : "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                }`}
              >
                {payload.score}/100
              </span>
            )}
            {typeof payload.idleDays === "number" && payload.idleDays > 0 && (
              <span className="shrink-0 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                {payload.idleDays}d waiting
              </span>
            )}
          </div>

          {/* Compact Vertical-Friendly Metric Cards */}
          {payload.metrics && payload.metrics.length > 0 && (
            <div
              className={`grid gap-2 ${
                payload.metrics.length === 1
                  ? "grid-cols-1"
                  : payload.metrics.length === 2
                    ? "grid-cols-2"
                    : "grid-cols-3"
              }`}
            >
              {payload.metrics.map((m, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200/80 bg-white px-3 py-2.5 dark:border-white/[0.06] dark:bg-[#181C24]"
                >
                  <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {m.label}
                  </p>
                  <div className="mt-0.5 flex items-baseline gap-1.5">
                    <span className="text-base font-bold tabular-nums text-slate-900 dark:text-white">
                      {m.value}
                    </span>
                    {m.delta && (
                      <span
                        className={`text-[11px] font-semibold tabular-nums ${
                          m.tone === "positive"
                            ? "text-emerald-600 dark:text-emerald-400"
                            : m.tone === "negative"
                              ? "text-rose-600 dark:text-rose-400"
                              : "text-slate-500"
                        }`}
                      >
                        {m.delta}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Actionable Checklist Points */}
          {payload.bullets && payload.bullets.length > 0 && (
            <ul className="space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {payload.bullets.map((b, i) => (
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

          {/* Topic Tags */}
          {payload.tags && payload.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {payload.tags.map((tag, i) => (
                <span
                  key={i}
                  className="rounded-full border border-slate-200/90 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300"
                >
                  #{tag.replace(/^#/, "").replace(/\s+/g, "")}
                </span>
              ))}
            </div>
          )}

          {/* Gentle Non-Blocking Integration Hint when OAuth Channel Isn't Connected Yet */}
          {payload.integrationNote && showNotConnectedBadge && (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-500/25 bg-amber-500/[0.07] px-3 py-2 text-[11px] text-amber-800 dark:text-amber-200">
              <span className="flex items-center gap-1.5 leading-snug">
                <Link2 size={12} className="shrink-0" />
                <span>{payload.integrationNote}</span>
              </span>
              <Link
                href="/studio/integrations"
                className="shrink-0 font-semibold text-amber-900 underline hover:opacity-80 dark:text-amber-100"
              >
                Connect →
              </Link>
            </div>
          )}
        </div>

        {/* Embedded Attachment Action Bar (Just like a LinkedIn / Facebook Rich Card CTA!) */}
        {(post.ctaPrimary || post.ctaSecondary) && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 bg-white/80 px-4 py-2.5 dark:border-white/[0.06] dark:bg-white/[0.02]">
            {post.ctaPrimary &&
              (post.ctaPrimary.external ? (
                <a
                  href={post.ctaPrimary.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onMarkActed(post.id)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#364FC7] dark:bg-[#4F6BFF] dark:hover:bg-[#435EE8]"
                >
                  <span>{post.ctaPrimary.label}</span>
                  <ExternalLink size={12} />
                </a>
              ) : (
                <Link
                  href={post.ctaPrimary.href}
                  onClick={() => onMarkActed(post.id)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#364FC7] dark:bg-[#4F6BFF] dark:hover:bg-[#435EE8]"
                >
                  <span>{post.ctaPrimary.label}</span>
                  <ArrowRight size={12} />
                </Link>
              ))}

            {post.ctaSecondary &&
              (post.ctaSecondary.external ? (
                <a
                  href={post.ctaSecondary.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onMarkActed(post.id)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
                >
                  <span>{post.ctaSecondary.label}</span>
                  <ExternalLink size={12} />
                </a>
              ) : (
                <Link
                  href={post.ctaSecondary.href}
                  onClick={() => onMarkActed(post.id)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
                >
                  <span>{post.ctaSecondary.label}</span>
                </Link>
              ))}
          </div>
        )}
      </div>

      {/* 4. SOCIAL ENGAGEMENT SUMMARY LINE (Likes & Comments Counter) */}
      {(totalLikes > 0 || post.comments.length > 0) && (
        <div className="flex items-center justify-between gap-2 px-5 pb-2.5 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            {totalLikes > 0 && (
              <>
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#3B5BDB] text-white dark:bg-[#4F6BFF]">
                  <ThumbsUp size={9} className="fill-current" />
                </span>
                <span>
                  {isLiked && post.peerLikes.length > 0
                    ? `You and ${post.peerLikes.map((l) => l.displayName).join(", ")}`
                    : isLiked
                      ? "You liked this briefing"
                      : `${post.peerLikes.map((l) => l.displayName).join(" & ")} endorsed this`}
                </span>
              </>
            )}
          </div>
          {post.comments.length > 0 && (
            <span>
              {post.comments.length} team{" "}
              {post.comments.length === 1 ? "comment" : "comments"}
            </span>
          )}
        </div>
      )}

      {/* 5. FULL-WIDTH FACEBOOK / LINKEDIN REACTION ACTION BAR */}
      <div className="grid grid-cols-3 gap-1 border-t border-slate-200/80 px-3 py-1.5 dark:border-white/[0.07]">
        <button
          type="button"
          onClick={() => onToggleLike(post.id)}
          aria-pressed={isLiked}
          className={`flex items-center justify-center gap-2 rounded-xl py-2 text-xs font-semibold transition-all duration-150 ${
            isLiked
              ? "bg-[#3B5BDB]/12 text-[#3B5BDB] dark:bg-[#4F6BFF]/20 dark:text-[#8DA4FF]"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
          }`}
        >
          <ThumbsUp
            size={15}
            className={`transition-transform duration-150 ${
              isLiked ? "scale-110 fill-current text-[#3B5BDB] dark:text-[#8DA4FF]" : ""
            }`}
          />
          <span>{isLiked ? "Liked" : "Like"}</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleBookmark(post.id)}
          aria-pressed={post.isBookmarked}
          className={`flex items-center justify-center gap-2 rounded-xl py-2 text-xs font-semibold transition-all duration-150 ${
            post.isBookmarked
              ? "bg-amber-500/12 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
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

        <button
          type="button"
          onClick={() => onDismiss(post.id)}
          className="flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-200"
        >
          <X size={15} />
          <span>Dismiss</span>
        </button>
      </div>

      {/* 6. CROSS-TEAMMATE PEER SYNERGY COMMENTS (SOCIAL THREAD STYLE) */}
      {post.comments.length > 0 && (
        <div className="space-y-2.5 border-t border-slate-200/70 bg-slate-50/50 px-5 py-3.5 dark:border-white/[0.06] dark:bg-white/[0.015]">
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
                        ? "text-rose-600 dark:text-rose-400"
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
