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
  MoreHorizontal,
  ThumbsUp,
  VolumeX,
  X,
} from "lucide-react";
import { SocialBrandIcon } from "../SocialBrandIcon";
import {
  FEED_CATEGORY_META,
  getAvatarOption,
} from "@/lib/studio/team-feed/registry";
import type { FeedAgentId, FeedPostDto } from "@/lib/studio/team-feed/types";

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
  const avatar = getAvatarOption(post.agentAvatarKey);
  const payload = post.cardPayload || {};

  return (
    <article
      className={`relative rounded-2xl border bg-white p-5 transition dark:bg-[#181C24] ${
        !post.isRead
          ? "border-slate-300 dark:border-white/[0.14]"
          : "border-slate-200 dark:border-white/[0.08]"
      }`}
    >
      {/* 1. HEADER ROW */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => onOpenTeammate(post.agentId)}
            className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 transition hover:opacity-90 dark:border-white/10"
            title={`Open ${post.agentName}'s profile`}
          >
            {post.agentChannelSlot ? (
              <SocialBrandIcon channel={post.agentChannelSlot} size={20} />
            ) : (
              <span
                className={`flex h-full w-full items-center justify-center rounded-xl text-xs font-bold ${avatar.bgClass} ${avatar.textClass}`}
              >
                {avatar.glyph}
              </span>
            )}
            <span
              className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white dark:ring-[#181C24] ${
                isAuthorActiveNow ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-600"
              }`}
            />
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenTeammate(post.agentId)}
                className="truncate text-sm font-semibold text-slate-900 hover:text-[#3B5BDB] dark:text-white dark:hover:text-[#7E96FF]"
              >
                {post.agentName}
              </button>
              <span className="truncate text-xs text-slate-500 dark:text-slate-400">
                {post.agentRole}
              </span>
              {!post.isRead && (
                <span
                  aria-label="Unread update"
                  className="h-1.5 w-1.5 rounded-full bg-[#3B5BDB] dark:bg-[#4F6BFF]"
                />
              )}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span>{formatRelativeTime(post.visibleAt)}</span>
              {post.actedAt && (
                <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 size={11} />
                  Action started
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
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
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/[0.06] dark:hover:text-slate-200"
            >
              <MoreHorizontal size={15} />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-full z-20 mt-1 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-white/10 dark:bg-[#1E232E]">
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

      {/* 2. HUMAN CONVERSATIONAL CAPTION */}
      <p className="mt-3.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
        {post.caption}
      </p>

      {/* 3. EMBEDDED TYPED DATA CARD */}
      <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.06] dark:bg-[#14171D]">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold leading-snug text-slate-900 dark:text-white">
              {post.title}
            </h3>
            {payload.subtitle && (
              <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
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
              Sitting {payload.idleDays}d
            </span>
          )}
        </div>

        {/* Metric Tiles */}
        {payload.metrics && payload.metrics.length > 0 && (
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {payload.metrics.map((m, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-slate-200/80 bg-white px-3 py-2 dark:border-white/[0.06] dark:bg-[#181C24]"
              >
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{m.label}</p>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <span className="text-sm font-bold tabular-nums text-slate-900 dark:text-white">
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

        {/* Action Bullets / Diagnostic Steps */}
        {payload.bullets && payload.bullets.length > 0 && (
          <ul className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
            {payload.bullets.map((b, i) => (
              <li key={i} className="flex items-start gap-2">
                <Check size={13} className="mt-0.5 shrink-0 text-[#3B5BDB] dark:text-[#7E96FF]" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Tags / Source Label */}
        {((payload.tags && payload.tags.length > 0) || payload.sourceLabel) && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(payload.tags || []).map((tag, i) => (
                <span
                  key={i}
                  className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-300"
                >
                  {tag}
                </span>
              ))}
            </div>
            {payload.sourceLabel && (
              <span className="text-[11px] text-slate-400">{payload.sourceLabel}</span>
            )}
          </div>
        )}
      </div>

      {/* 4. CROSS-TEAMMATE PEER LIKES & SYNERGY COMMENTS */}
      {(post.peerLikes.length > 0 || post.comments.length > 0) && (
        <div className="mt-3.5 space-y-2.5">
          {post.peerLikes.length > 0 && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              <strong className="font-medium text-slate-700 dark:text-slate-300">
                {post.peerLikes.map((l) => l.displayName).join(" & ")}
              </strong>{" "}
              reviewed and endorsed this briefing
            </p>
          )}
          {post.comments.map((c) => {
            const cAvatar = getAvatarOption(c.authorAvatarKey);
            return (
              <div
                key={c.id}
                className="flex items-start gap-2.5 rounded-xl border border-slate-200/70 bg-slate-50/70 px-3.5 py-2.5 dark:border-white/[0.05] dark:bg-white/[0.02]"
              >
                <button
                  type="button"
                  onClick={() => onOpenTeammate(c.authorAgentId)}
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[10px] font-bold ${cAvatar.bgClass} ${cAvatar.textClass}`}
                >
                  {cAvatar.glyph}
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => onOpenTeammate(c.authorAgentId)}
                      className="font-semibold text-slate-900 hover:underline dark:text-white"
                    >
                      {c.authorName}
                    </button>
                    <span className="text-[11px] text-slate-500">{c.authorRole}</span>
                    <span className="text-[11px] text-slate-400">· {formatRelativeTime(c.visibleAt)}</span>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {c.body}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleCommentLike(post.id, c.id)}
                      className={`inline-flex items-center gap-1 text-[11px] font-medium transition ${
                        c.userLiked
                          ? "text-rose-600 dark:text-rose-400"
                          : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      }`}
                    >
                      <Heart size={11} className={c.userLiked ? "fill-current" : ""} />
                      <span>{c.userLiked ? "Liked" : "Like"}</span>
                    </button>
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
            );
          })}
        </div>
      )}

      {/* 5. FOOTER REACTIONS + DEEP-LINK ACTION BUTTONS */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-3.5 dark:border-white/[0.06]">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleLike(post.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
              post.userReaction === "helpful"
                ? "bg-[#3B5BDB]/10 text-[#3B5BDB] dark:bg-[#4F6BFF]/15 dark:text-[#9aabff]"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
            }`}
          >
            <ThumbsUp size={13} />
            <span>Helpful</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleBookmark(post.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
              post.isBookmarked
                ? "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
            }`}
          >
            <Bookmark size={13} className={post.isBookmarked ? "fill-current" : ""} />
            <span>{post.isBookmarked ? "Saved" : "Save"}</span>
          </button>

          <button
            type="button"
            onClick={() => onDismiss(post.id)}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/[0.06] dark:hover:text-slate-200"
          >
            <X size={13} />
            <span>Dismiss</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {post.ctaSecondary &&
            (post.ctaSecondary.external ? (
              <a
                href={post.ctaSecondary.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onMarkActed(post.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
              >
                <span>{post.ctaSecondary.label}</span>
                <ExternalLink size={12} />
              </a>
            ) : (
              <Link
                href={post.ctaSecondary.href}
                onClick={() => onMarkActed(post.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
              >
                <span>{post.ctaSecondary.label}</span>
              </Link>
            ))}

          {post.ctaPrimary &&
            (post.ctaPrimary.external ? (
              <a
                href={post.ctaPrimary.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onMarkActed(post.id)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#364FC7] dark:bg-[#4F6BFF] dark:hover:bg-[#435EE8]"
              >
                <span>{post.ctaPrimary.label}</span>
                <ExternalLink size={12} />
              </a>
            ) : (
              <Link
                href={post.ctaPrimary.href}
                onClick={() => onMarkActed(post.id)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#364FC7] dark:bg-[#4F6BFF] dark:hover:bg-[#435EE8]"
              >
                <span>{post.ctaPrimary.label}</span>
                <ArrowRight size={12} />
              </Link>
            ))}
        </div>
      </div>
    </article>
  );
}
