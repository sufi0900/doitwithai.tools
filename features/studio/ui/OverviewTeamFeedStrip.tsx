"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Newspaper, Sparkles } from "lucide-react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { FEED_CATEGORY_META } from "@/lib/studio/team-feed/registry";
import type { TeamFeedWorkspaceResponse } from "@/lib/studio/team-feed/types";
import { STUDIO_TOKENS } from "./StudioPrimitives";
import { TeammateAvatar } from "./TeammateAvatar";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function OverviewTeamFeedStrip({
  siteId,
  siteName,
}: {
  siteId?: string | null;
  siteName?: string;
}) {
  const [data, setData] = useState<TeamFeedWorkspaceResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setData(null);
    if (!siteId || !UUID_RE.test(siteId)) return;
    let cancelled = false;
    setLoading(true);
    void (async () => {
      try {
        const res = await authorizedWebsiteFetch(
          `/api/studio/feed?siteId=${encodeURIComponent(siteId)}&limit=3`,
          { credentials: "include", cache: "no-store" },
        );
        const json = (await res.json().catch(() => null)) as TeamFeedWorkspaceResponse | null;
        if (!cancelled && res.ok && json?.ok) {
          setData(json);
          if (typeof window !== "undefined") {
            window.dispatchEvent(
              new CustomEvent("doitwithai:studio-feed-unread", {
                detail: { siteId, unreadCount: json.unreadCount },
              }),
            );
          }
        }
      } catch {
        // non-fatal preview
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [siteId]);

  if (!siteId || !UUID_RE.test(siteId)) return null;

  if (loading && !data) {
    return (
      <div className={`p-5 ${STUDIO_TOKENS.card}`}>
        <div className="h-4 w-48 animate-pulse rounded bg-slate-200 dark:bg-white/[0.06]" />
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-xl border border-slate-200/70 bg-slate-50/70 dark:border-white/[0.06] dark:bg-[#14171D]"
            />
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;

  if (!data.config.isActivated) {
    return (
      <div
        className={`flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center ${STUDIO_TOKENS.card}`}
      >
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#3B5BDB]/25 bg-[#3B5BDB]/10 text-[#3B5BDB] dark:border-[#4F6BFF]/30 dark:bg-[#4F6BFF]/15 dark:text-[#9aabff]">
            <Sparkles size={16} />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Activate Your Private AI Team Feed for {siteName || data.siteName}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              Let your SEO, Search Console, and active social specialists monitor this website and post staggered, actionable daily briefings.
            </p>
          </div>
        </div>
        <Link href="/studio/feed" className={`shrink-0 ${STUDIO_TOKENS.primaryBtn}`}>
          <span>Activate Team Feed</span>
          <ArrowRight size={13} />
        </Link>
      </div>
    );
  }

  const top3 = data.posts.slice(0, 3);
  return (
    <section className={`space-y-4 p-5 ${STUDIO_TOKENS.card}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Newspaper size={15} className="text-[#3B5BDB] dark:text-[#7E96FF]" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Latest From Your AI Team
          </h2>
          {data.unreadCount > 0 && (
            <span className="rounded-full bg-[#3B5BDB] px-2 py-0.5 text-[10px] font-bold text-white dark:bg-[#4F6BFF]">
              {data.unreadCount} new
            </span>
          )}
        </div>
        <Link
          href="/studio/feed"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#3B5BDB] hover:underline dark:text-[#7E96FF]"
        >
          <span>Open Full Team Feed</span>
          <ArrowRight size={12} />
        </Link>
      </div>

      {top3.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Your active specialists are staggered across the day — check back shortly for fresh briefings.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {top3.map((post) => {
            const catMeta = FEED_CATEGORY_META[post.category];
            return (
              <div
                key={post.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-white/[0.06] dark:bg-[#14171D]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <TeammateAvatar
                        avatarKey={post.agentAvatarKey}
                        customAvatarUrl={post.agentCustomAvatarUrl}
                        channelSlot={post.agentChannelSlot}
                        name={post.agentName}
                        size="xs"
                      />
                      <span className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                        {post.agentName}
                      </span>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${catMeta.badgeClass}`}
                    >
                      {catMeta.label}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs font-medium text-slate-800 dark:text-slate-200">
                    {post.title}
                  </p>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                    {post.caption}
                  </p>
                </div>
                {post.ctaPrimary && (
                  <Link
                    href={post.ctaPrimary.href}
                    className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[#3B5BDB] hover:underline dark:text-[#7E96FF]"
                  >
                    <span>{post.ctaPrimary.label}</span>
                    <ArrowRight size={11} />
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
