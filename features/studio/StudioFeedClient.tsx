"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCheck,
  Clock,
  Crown,
  Loader2,
  Lock,
  Newspaper,
  PlugZap,
  Plus,
  RefreshCw,
  Users,
  X,
} from "lucide-react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { loadStudioState, subscribeStudioState } from "@/lib/studio/store";
import { invalidateStudioQuotaCache } from "@/lib/billing/use-studio-quota";
import type { StudioWorkspaceState } from "@/lib/studio/types";
import type {
  FeedAgentId,
  FeedFilterTab,
  FeedPostDto,
  FeedTeammateDto,
  TeamFeedWorkspaceResponse,
  TeamPace,
  TeammatePostMode,
} from "@/lib/studio/team-feed/types";
import {
  STUDIO_TOKENS,
  StudioFilterBar,
  StudioPageCanvas,
  StudioPageHeader,
  StudioWebsiteRequiredGate,
} from "./ui";
import { TeamFeedShimmer } from "./ui/TeamFeedShimmers";
import { TeamFeedActivationGate } from "./ui/TeamFeedActivationGate";
import { TeamFeedCard } from "./ui/TeamFeedCard";
import { TeammateProfileDrawer } from "./ui/TeammateProfileDrawer";
import { TeammateAvatar } from "./ui/TeammateAvatar";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function groupPostsByDay(
  posts: FeedPostDto[],
): Array<{ label: string; items: FeedPostDto[] }> {
  const now = new Date();
  const todayKey = now.toISOString().slice(0, 10);
  const yestKey = new Date(now.getTime() - 86_400_000).toISOString().slice(0, 10);

  const buckets = new Map<string, FeedPostDto[]>();
  for (const p of posts) {
    const dayKey = (p.visibleAt || "").slice(0, 10);
    const label =
      dayKey === todayKey
        ? "Today"
        : dayKey === yestKey
          ? "Yesterday"
          : "Earlier This Week";
    const arr = buckets.get(label) || [];
    arr.push(p);
    buckets.set(label, arr);
  }

  return ["Today", "Yesterday", "Earlier This Week"]
    .filter((label) => buckets.has(label))
    .map((label) => ({ label, items: buckets.get(label)! }));
}

export default function StudioFeedClient() {
  const [studio, setStudio] = useState<StudioWorkspaceState>(loadStudioState);
  const [workspace, setWorkspace] = useState<TeamFeedWorkspaceResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [activating, setActivating] = useState(false);
  const [activatingAll, setActivatingAll] = useState(false);
  const [savingTeammate, setSavingTeammate] = useState(false);
  const [togglingAgents, setTogglingAgents] = useState<Record<string, boolean>>({});
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [filterTab, setFilterTab] = useState<FeedFilterTab>("all");
  const [selectedAgentFilter, setSelectedAgentFilter] = useState<FeedAgentId | null>(null);
  const [profileAgentId, setProfileAgentId] = useState<FeedAgentId | null>(null);
  const [mobileRosterOpen, setMobileRosterOpen] = useState(false);
  const [standbyExpanded, setStandbyExpanded] = useState(true);

  const fetchSeqRef = useRef<number>(0);
  const markedReadKeyRef = useRef<string>("");

  useEffect(() => {
    return subscribeStudioState(() => setStudio(loadStudioState()));
  }, []);

  const activeSite =
    studio.sites.find((s) => s.id === studio.activeSiteId) ||
    studio.sites[0] ||
    null;
  const siteId = activeSite && UUID_RE.test(activeSite.id) ? activeSite.id : null;

  const broadcastUnread = useCallback((targetSiteId: string, unreadCount: number) => {
    if (typeof window === "undefined") return;
    window.dispatchEvent(
      new CustomEvent("doitwithai:studio-feed-unread", {
        detail: { siteId: targetSiteId, unreadCount },
      }),
    );
  }, []);

  const markVisibleFeedAsRead = useCallback(
    async (targetSiteId: string) => {
      broadcastUnread(targetSiteId, 0);
      setWorkspace((prev) => {
        if (!prev || prev.siteId !== targetSiteId) return prev;
        return {
          ...prev,
          unreadCount: 0,
          counts: { ...prev.counts, unread: 0 },
          teammates: prev.teammates.map((t) => ({ ...t, unreadCount: 0 })),
          posts: prev.posts.map((p) => ({ ...p, isRead: true })),
        };
      });
      await authorizedWebsiteFetch("/api/studio/feed/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteId: targetSiteId }),
      }).catch(() => {});
    },
    [broadcastUnread],
  );

  const fetchFeed = useCallback(
    async (opts?: { cursor?: string | null; append?: boolean; silent?: boolean }) => {
      if (!siteId) {
        setWorkspace(null);
        setLoading(false);
        return;
      }
      const seq = ++fetchSeqRef.current;
      if (opts?.append) setLoadingMore(true);
      else if (!opts?.silent) setLoading(true);
      setError("");

      const qs = new URLSearchParams({
        siteId,
        filter: filterTab,
        limit: "10",
      });
      if (selectedAgentFilter) qs.set("agentId", selectedAgentFilter);
      if (opts?.cursor) qs.set("cursor", opts.cursor);

      try {
        const res = await authorizedWebsiteFetch(`/api/studio/feed?${qs.toString()}`, {
          credentials: "include",
          cache: "no-store",
        });
        const data = (await res.json().catch(() => null)) as
          | (TeamFeedWorkspaceResponse & { error?: string })
          | null;
        if (seq !== fetchSeqRef.current) return;
        if (!res.ok || !data?.ok) {
          if (!opts?.silent) {
            setError(data?.error || `Could not load AI Team Feed (HTTP ${res.status}).`);
          }
          return;
        }
        setWorkspace((prev) =>
          opts?.append && prev
            ? {
                ...data,
                posts: [
                  ...prev.posts,
                  ...data.posts.filter((np) => !prev.posts.some((op) => op.id === np.id)),
                ],
              }
            : data,
        );

        // Auto-clear unread notification badge immediately when user opens the default All feed!
        const shouldAutoMarkRead =
          data.config.isActivated &&
          filterTab === "all" &&
          !selectedAgentFilter &&
          !opts?.append &&
          data.unreadCount > 0;

        if (shouldAutoMarkRead) {
          const readSig = `${siteId}:${data.posts[0]?.id || "empty"}:${data.unreadCount}`;
          if (markedReadKeyRef.current !== readSig) {
            markedReadKeyRef.current = readSig;
            void markVisibleFeedAsRead(siteId);
          } else {
            broadcastUnread(siteId, 0);
          }
        } else {
          broadcastUnread(siteId, data.unreadCount);
        }
      } catch {
        if (seq === fetchSeqRef.current && !opts?.silent) {
          setError("Could not reach the Team Feed service. Please retry.");
        }
      } finally {
        if (seq === fetchSeqRef.current) {
          if (!opts?.silent) setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [siteId, filterTab, selectedAgentFilter, broadcastUnread, markVisibleFeedAsRead],
  );

  // STRICT MULTI-SITE ISOLATION: Wipe local feed state immediately when website switches!
  useEffect(() => {
    setWorkspace(null);
    setSelectedAgentFilter(null);
    setProfileAgentId(null);
    setFilterTab("all");
    setError("");
    setNotice("");
    markedReadKeyRef.current = "";
  }, [siteId]);

  useEffect(() => {
    void fetchFeed();
  }, [fetchFeed]);

  const handleActivate = async (opts: {
    teamPace: TeamPace;
    enabledSocialChannels: string[];
  }) => {
    if (!siteId || activating) return;
    setActivating(true);
    setError("");
    try {
      const res = await authorizedWebsiteFetch("/api/studio/feed/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteId,
          teamPace: opts.teamPace,
          enabledSocialChannels: opts.enabledSocialChannels,
        }),
      });
      const data = (await res.json().catch(() => null)) as
        | (TeamFeedWorkspaceResponse & { error?: string })
        | null;
      if (!res.ok || !data?.ok) {
        setError(data?.error || "Could not activate AI Team for this website.");
        return;
      }
      invalidateStudioQuotaCache();
      setWorkspace(data);
      if (data.unreadCount > 0) {
        void markVisibleFeedAsRead(siteId);
      }
      setNotice(
        `AI Team activated for ${data.siteName}! Your remaining specialists are staggered across the next few hours.`,
      );
    } catch {
      setError("Network error during activation. Please retry.");
    } finally {
      setActivating(false);
    }
  };

  const handleManualRefresh = async () => {
    if (!siteId || refreshing) return;
    setRefreshing(true);
    setError("");
    setNotice("");
    try {
      const res = await authorizedWebsiteFetch("/api/studio/feed/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteId }),
      });
      const data = (await res.json().catch(() => null)) as
        | (TeamFeedWorkspaceResponse & { error?: string })
        | null;
      if (!res.ok || !data?.ok) {
        setError(data?.error || "Could not refresh Team Feed.");
        return;
      }
      setWorkspace(data);
      if (filterTab === "all" && !selectedAgentFilter && data.unreadCount > 0) {
        void markVisibleFeedAsRead(siteId);
      } else {
        broadcastUnread(siteId, data.unreadCount);
      }
      if (data.refreshCooldownSec) {
        const mins = Math.max(1, Math.ceil(data.refreshCooldownSec / 60));
        setNotice(`Your team just checked in — next manual check available in ~${mins} min.`);
      } else {
        setNotice("Checked all active specialists for fresh briefings.");
      }
    } finally {
      setRefreshing(false);
    }
  };

  const patchPost = async (
    postId: string,
    action: "toggle_like" | "toggle_bookmark" | "dismiss" | "mark_acted" | "toggle_comment_like",
    commentId?: string,
  ) => {
    if (!siteId) return;
    // Optimistic instant UI feedback (Like color pop, Save bookmark, Dismiss, Comment Like)
    setWorkspace((prev) => {
      if (!prev) return prev;
      let savedDelta = 0;
      const nextPosts = prev.posts
        .map((p) => {
          if (p.id !== postId) return p;
          if (action === "toggle_like") {
            return {
              ...p,
              isRead: true,
              userReaction: p.userReaction === "helpful" ? null : ("helpful" as const),
            };
          }
          if (action === "toggle_bookmark") {
            savedDelta = p.isBookmarked ? -1 : 1;
            return { ...p, isRead: true, isBookmarked: !p.isBookmarked };
          }
          if (action === "mark_acted") {
            return { ...p, isRead: true, actedAt: new Date().toISOString() };
          }
          if (action === "toggle_comment_like" && commentId) {
            return {
              ...p,
              comments: p.comments.map((c) =>
                c.id === commentId ? { ...c, userLiked: !c.userLiked } : c,
              ),
            };
          }
          return p;
        })
        .filter((p) => !(action === "dismiss" && p.id === postId));

      return {
        ...prev,
        posts: nextPosts,
        counts: {
          ...prev.counts,
          saved: Math.max(0, prev.counts.saved + savedDelta),
        },
        pulse: {
          ...prev.pulse,
          savedCount: Math.max(0, prev.pulse.savedCount + savedDelta),
        },
      };
    });

    await authorizedWebsiteFetch(`/api/studio/feed/posts/${encodeURIComponent(postId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ siteId, action, commentId }),
    }).catch(() => {});
  };

  /**
   * Inline, zero-flash teammate updater:
   * Shows a subtle spinner ONLY on that teammate's button (never wipes/shimmers the feed!),
   * patches `workspace.teammates` and visible post headers/comments in-place immediately,
   * and silently syncs in the background without jarring animations.
   */
  const handleSaveTeammateSettings = async (patch: {
    agentId?: FeedAgentId;
    displayName?: string;
    avatarKey?: string;
    customAvatarUrl?: string | null;
    postMode?: TeammatePostMode;
    isActive?: boolean;
    teamPace?: TeamPace;
  }) => {
    if (!siteId) return;
    const targetId = patch.agentId;
    if (targetId) {
      setTogglingAgents((prev) => ({ ...prev, [targetId]: true }));
    }
    setSavingTeammate(true);
    setError("");

    try {
      const res = await authorizedWebsiteFetch("/api/studio/feed/teammates", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteId, ...patch }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        updated?: {
          agentId: FeedAgentId;
          displayName: string;
          avatarKey: string;
          customAvatarUrl: string | null;
          postMode: TeammatePostMode;
          isActive: boolean;
        } | null;
      };
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not update teammate setting.");
        return;
      }

      // Surgical in-place state update (ZERO full-feed flash or scroll jump!)
      setWorkspace((prev) => {
        if (!prev) return prev;
        const nextConfig = patch.teamPace
          ? { ...prev.config, teamPace: patch.teamPace }
          : prev.config;
        const upd = data.updated;
        if (!upd) return { ...prev, config: nextConfig };

        const nextTeammates = prev.teammates.map((t) =>
          t.agentId === upd.agentId
            ? {
                ...t,
                displayName: upd.displayName,
                avatarKey: upd.avatarKey,
                customAvatarUrl: upd.customAvatarUrl,
                postMode: upd.postMode,
                isActive: upd.isActive,
              }
            : t,
        );

        const nextPosts = prev.posts.map((p) => ({
          ...p,
          ...(p.agentId === upd.agentId
            ? {
                agentName: upd.displayName,
                agentAvatarKey: upd.avatarKey,
                agentCustomAvatarUrl: upd.customAvatarUrl,
              }
            : {}),
          comments: p.comments.map((c) =>
            c.authorAgentId === upd.agentId
              ? {
                  ...c,
                  authorName: upd.displayName,
                  authorAvatarKey: upd.avatarKey,
                  authorCustomAvatarUrl: upd.customAvatarUrl,
                }
              : c,
          ),
        }));

        return {
          ...prev,
          config: nextConfig,
          teammates: nextTeammates,
          posts: nextPosts,
        };
      });

      if (data.updated && patch.isActive === true) {
        setNotice(`${data.updated.displayName} is now active on your ${activeSite?.name || "website"} team.`);
      }
    } finally {
      if (targetId) {
        setTogglingAgents((prev) => {
          const copy = { ...prev };
          delete copy[targetId];
          return copy;
        });
      }
      setSavingTeammate(false);
    }
  };

  const handleActivateAllEligible = async () => {
    if (!siteId || activatingAll) return;
    setActivatingAll(true);
    setError("");
    try {
      const res = await authorizedWebsiteFetch("/api/studio/feed/teammates", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteId, activateAllEligible: true }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        activatedAgentIds?: string[];
      };
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not activate remaining specialists.");
        return;
      }
      const activatedSet = new Set(data.activatedAgentIds || []);
      setWorkspace((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          teammates: prev.teammates.map((t) =>
            activatedSet.has(t.agentId) ? { ...t, isActive: true } : t,
          ),
        };
      });
      if (activatedSet.size > 0) {
        setNotice(
          `Activated ${activatedSet.size} specialist${activatedSet.size === 1 ? "" : "s"} — briefings will arrive naturally without interrupting your feed.`,
        );
      }
      // Silent background refresh (never blanks or flashes the feed!)
      void fetchFeed({ silent: true });
    } finally {
      setActivatingAll(false);
    }
  };

  const activeTeammates = useMemo(
    () => (workspace?.teammates || []).filter((t) => t.isActive && !t.planLocked),
    [workspace?.teammates],
  );
  const standbyTeammates = useMemo(
    () => (workspace?.teammates || []).filter((t) => !t.isActive || t.planLocked),
    [workspace?.teammates],
  );
  const eligibleStandbyCount = useMemo(
    () => standbyTeammates.filter((t) => !t.planLocked).length,
    [standbyTeammates],
  );
  const teammateMap = useMemo(() => {
    const m = new Map<FeedAgentId, FeedTeammateDto>();
    for (const t of workspace?.teammates || []) m.set(t.agentId, t);
    return m;
  }, [workspace?.teammates]);

  const groupedPosts = useMemo(
    () => groupPostsByDay(workspace?.posts || []),
    [workspace?.posts],
  );

  const drawerTeammate = profileAgentId ? teammateMap.get(profileAgentId) || null : null;

  return (
    <StudioPageCanvas>
      <StudioPageHeader
        title="AI Team Feed"
        subtitle={
          activeSite
            ? `Your private social-style specialist stream isolated strictly to ${activeSite.name}.`
            : "Activate your private per-website AI specialist team inside Studio."
        }
        icon={<Newspaper size={18} className="text-[#3B5BDB] dark:text-[#7E96FF]" />}
        actions={
          workspace?.config.isActivated ? (
            <>
              <select
                aria-label="Daily briefing pace"
                value={workspace.config.teamPace}
                disabled={savingTeammate}
                onChange={(e) =>
                  void handleSaveTeammateSettings({
                    teamPace: e.target.value as TeamPace,
                  })
                }
                className={STUDIO_TOKENS.select}
              >
                <option value="quiet">Quiet (2/day)</option>
                <option value="balanced">Balanced (5/day)</option>
                <option value="active">Active (8/day)</option>
              </select>

              <button
                type="button"
                disabled={refreshing}
                onClick={() => void handleManualRefresh()}
                className={STUDIO_TOKENS.secondaryBtn}
              >
                <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} />
                <span>{refreshing ? "Checking..." : "Check Updates"}</span>
              </button>

              <button
                type="button"
                onClick={() => setMobileRosterOpen((v) => !v)}
                className={`${STUDIO_TOKENS.secondaryBtn} xl:hidden`}
              >
                <Users size={13} />
                <span>Team ({activeTeammates.length})</span>
              </button>
            </>
          ) : undefined
        }
      />

      <StudioWebsiteRequiredGate
        featureName="AI Team Feed"
        description="Connect a website so your AI specialist team can analyze its Brand DNA, SEO health, and social channels."
        activeSite={activeSite}
        sites={studio.sites}
        currentSectionPath="/studio/feed"
      >
        {loading && !workspace ? (
          <TeamFeedShimmer siteName={activeSite?.name} />
        ) : workspace && !workspace.config.isActivated ? (
          <TeamFeedActivationGate
            siteName={workspace.siteName}
            siteUrl={workspace.siteUrl}
            teammates={workspace.teammates}
            planLabel={workspace.entitlements.planLabel}
            socialChannelsMax={workspace.entitlements.socialChannelsMax}
            selectedSocialChannels={workspace.entitlements.selectedSocialChannels}
            peerInteractionsUnlocked={workspace.entitlements.peerInteractionsUnlocked}
            activating={activating}
            error={error}
            onActivate={(opts) => void handleActivate(opts)}
          />
        ) : workspace ? (
          <div className="space-y-5">
            {error && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-300">
                <span className="flex items-center gap-2">
                  <AlertCircle size={14} />
                  {error}
                </span>
                <button type="button" onClick={() => setError("")}>
                  <X size={13} />
                </button>
              </div>
            )}

            {notice && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-300">
                <span>{notice}</span>
                <button type="button" onClick={() => setNotice("")}>
                  <X size={13} />
                </button>
              </div>
            )}

            {/* Filter Strip */}
            <StudioFilterBar
              tabs={[
                { id: "all", label: "All", count: workspace.counts.all },
                { id: "unread", label: "Unread", count: workspace.counts.unread },
                { id: "wins", label: "Wins", count: workspace.counts.wins },
                { id: "opportunities", label: "Opportunities", count: workspace.counts.opportunities },
                { id: "alerts", label: "Alerts", count: workspace.counts.alerts },
                { id: "tips", label: "Tips", count: workspace.counts.tips },
                { id: "saved", label: "Saved", count: workspace.counts.saved },
              ]}
              activeTabId={filterTab}
              onTabChange={(id) => setFilterTab(id as FeedFilterTab)}
              rightControls={
                selectedAgentFilter ? (
                  <button
                    type="button"
                    onClick={() => setSelectedAgentFilter(null)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#3B5BDB]/30 bg-[#3B5BDB]/10 px-3 py-1 text-xs font-semibold text-[#3B5BDB] dark:border-[#4F6BFF]/35 dark:bg-[#4F6BFF]/15 dark:text-[#9aabff]"
                  >
                    <span>
                      Teammate:{" "}
                      {teammateMap.get(selectedAgentFilter)?.displayName ||
                        selectedAgentFilter}
                    </span>
                    <X size={12} />
                  </button>
                ) : undefined
              }
            />

            {/* SOCIAL MEDIA VERTICAL STREAM (CENTERED 600px COLUMN) + STICKY RIGHT TEAM SIDEBAR */}
            <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
              {/* CENTER VERTICAL SOCIAL FEED COLUMN */}
              <div className="xl:col-span-8">
                <div className="mx-auto w-full max-w-[540px] space-y-6">
                  {loading ? (
                    <TeamFeedShimmer
                      siteName={workspace.siteName}
                      message="Loading team stream..."
                    />
                  ) : groupedPosts.length === 0 ? (
                    <div className={`p-10 text-center ${STUDIO_TOKENS.card}`}>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {filterTab === "saved"
                          ? "No saved briefings yet"
                          : filterTab === "unread"
                            ? "You're completely caught up!"
                            : "No briefings match this filter yet"}
                      </p>
                      <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        {workspace.pulse.scheduledPending > 0
                          ? `${workspace.pulse.scheduledPending} upcoming specialist update${workspace.pulse.scheduledPending === 1 ? " is" : "s are"} staggered to arrive naturally over the next few hours.`
                          : "Your active specialists check in naturally as your website metrics, articles, and audits evolve."}
                      </p>
                      {filterTab !== "all" && (
                        <button
                          type="button"
                          onClick={() => {
                            setFilterTab("all");
                            setSelectedAgentFilter(null);
                          }}
                          className={`mt-4 ${STUDIO_TOKENS.secondaryBtn}`}
                        >
                          Show All Briefings
                        </button>
                      )}
                    </div>
                  ) : (
                    groupedPosts.map((group) => (
                      <section key={group.label} className="space-y-4">
                        <div className="flex items-center gap-3 px-1">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            {group.label}
                          </span>
                          <div className="h-px flex-1 bg-slate-200 dark:bg-white/[0.08]" />
                        </div>
                        <div className="space-y-5">
                          {group.items.map((post) => (
                            <TeamFeedCard
                              key={post.id}
                              post={post}
                              isAuthorActiveNow={Boolean(
                                teammateMap.get(post.agentId)?.isActiveNow,
                              )}
                              onOpenTeammate={(aid) => setProfileAgentId(aid)}
                              onToggleLike={(pid) => void patchPost(pid, "toggle_like")}
                              onToggleBookmark={(pid) => void patchPost(pid, "toggle_bookmark")}
                              onDismiss={(pid) => void patchPost(pid, "dismiss")}
                              onMarkActed={(pid) => void patchPost(pid, "mark_acted")}
                              onToggleCommentLike={(pid, cid) =>
                                void patchPost(pid, "toggle_comment_like", cid)
                              }
                              onMuteAgent={(aid) =>
                                void handleSaveTeammateSettings({
                                  agentId: aid,
                                  postMode: "muted",
                                })
                              }
                            />
                          ))}
                        </div>
                      </section>
                    ))
                  )}

                  {workspace.nextCursor && (
                    <div className="flex justify-center pt-2">
                      <button
                        type="button"
                        disabled={loadingMore}
                        onClick={() =>
                          void fetchFeed({ cursor: workspace.nextCursor, append: true })
                        }
                        className={STUDIO_TOKENS.secondaryBtn}
                      >
                        {loadingMore && <Loader2 size={13} className="animate-spin" />}
                        <span>{loadingMore ? "Loading..." : "Load Earlier Updates"}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT STICKY ROSTER & PULSE RAIL (4 COLS) */}
              <aside
                className={`space-y-4 xl:sticky xl:top-6 xl:col-span-4 ${
                  mobileRosterOpen ? "block" : "hidden xl:block"
                }`}
              >
                {/* Today's Pulse */}
                <div className={`p-4 ${STUDIO_TOKENS.card}`}>
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {workspace.siteName} Pulse
                    </h2>
                    {workspace.pulse.scheduledPending > 0 && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <Clock size={11} />
                        {workspace.pulse.scheduledPending} upcoming
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 text-center dark:border-white/[0.06] dark:bg-[#14171D]">
                      <p className="text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                        {workspace.pulse.newToday}
                      </p>
                      <p className="text-[11px] text-slate-500">New Today</p>
                    </div>
                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 text-center dark:border-white/[0.06] dark:bg-[#14171D]">
                      <p className="text-lg font-bold tabular-nums text-amber-600 dark:text-amber-400">
                        {workspace.pulse.activeAlerts}
                      </p>
                      <p className="text-[11px] text-slate-500">Alerts</p>
                    </div>
                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 text-center dark:border-white/[0.06] dark:bg-[#14171D]">
                      <p className="text-lg font-bold tabular-nums text-[#3B5BDB] dark:text-[#7E96FF]">
                        {workspace.pulse.savedCount}
                      </p>
                      <p className="text-[11px] text-slate-500">Saved</p>
                    </div>
                  </div>
                </div>

                {/* Active Specialists Roster */}
                <div className={`p-4 ${STUDIO_TOKENS.card}`}>
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Active Team ({activeTeammates.length})
                    </h2>
                    <span className="text-[11px] text-slate-400">Click to customize</span>
                  </div>
                  <div className="space-y-1">
                    {activeTeammates.map((t) => {
                      const isFiltered = selectedAgentFilter === t.agentId;
                      const isNotConnected =
                        t.supportsDirectIntegration && !t.integrationConnected;
                      return (
                        <div
                          key={t.agentId}
                          className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 transition ${
                            isFiltered
                              ? "bg-[#3B5BDB]/10 dark:bg-[#4F6BFF]/15"
                              : "hover:bg-slate-50 dark:hover:bg-white/[0.03]"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setProfileAgentId(t.agentId)}
                            className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                          >
                            <TeammateAvatar
                              avatarKey={t.avatarKey}
                              customAvatarUrl={t.customAvatarUrl}
                              channelSlot={t.channelSlot}
                              name={t.displayName}
                              size="sm"
                              isActiveNow={t.isActiveNow}
                              showPresenceDot
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                                  {t.displayName}
                                </p>
                                {t.postMode === "muted" && (
                                  <span className="text-[10px] font-normal text-slate-400">
                                    (Muted)
                                  </span>
                                )}
                                {t.postMode === "alerts_only" && (
                                  <span className="text-[10px] font-normal text-amber-600 dark:text-amber-400">
                                    (Alerts)
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                                <span className="truncate">{t.shortRole}</span>
                                {isNotConnected && (
                                  <span
                                    title="Not connected in Integrations yet — still posts strategies & ideas"
                                    className="inline-flex shrink-0 items-center gap-0.5 rounded bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-semibold text-amber-700 dark:text-amber-300"
                                  >
                                    <PlugZap size={8} />
                                    Unlinked
                                  </span>
                                )}
                              </div>
                            </div>
                          </button>

                          <div className="flex shrink-0 items-center gap-1.5">
                            {t.unreadCount > 0 && (
                              <span className="rounded-full bg-[#3B5BDB] px-1.5 py-0.5 text-[10px] font-bold text-white dark:bg-[#4F6BFF]">
                                {t.unreadCount}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedAgentFilter((prev) =>
                                  prev === t.agentId ? null : t.agentId,
                                )
                              }
                              className="rounded-md border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600 hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/10 dark:text-slate-300"
                            >
                              {isFiltered ? "All" : "Filter"}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Standby & Inactive Channels + One-Click Activate All (Inline, Zero Feed Flash!) */}
                {standbyTeammates.length > 0 && (
                  <div className={`p-4 ${STUDIO_TOKENS.card}`}>
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setStandbyExpanded((v) => !v)}
                        className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                      >
                        Standby &amp; Inactive ({standbyTeammates.length})
                      </button>
                      <div className="flex items-center gap-2">
                        {eligibleStandbyCount > 1 && (
                          <button
                            type="button"
                            disabled={activatingAll}
                            onClick={() => void handleActivateAllEligible()}
                            className="inline-flex items-center gap-1 rounded-md border border-[#3B5BDB]/30 bg-[#3B5BDB]/10 px-2 py-0.5 text-[10px] font-semibold text-[#3B5BDB] transition hover:bg-[#3B5BDB]/20 disabled:opacity-60 dark:border-[#4F6BFF]/35 dark:text-[#9aabff]"
                          >
                            {activatingAll ? (
                              <Loader2 size={10} className="animate-spin" />
                            ) : (
                              <CheckCheck size={10} />
                            )}
                            <span>
                              {activatingAll
                                ? "Activating..."
                                : `Activate All (${eligibleStandbyCount})`}
                            </span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setStandbyExpanded((v) => !v)}
                          className="text-xs font-medium text-[#3B5BDB] dark:text-[#7E96FF]"
                        >
                          {standbyExpanded ? "Hide" : "Manage"}
                        </button>
                      </div>
                    </div>

                    {standbyExpanded && (
                      <div className="mt-3 space-y-1.5">
                        {standbyTeammates.map((t) => {
                          const isBusy = Boolean(togglingAgents[t.agentId]);
                          const isNotConnected =
                            t.supportsDirectIntegration && !t.integrationConnected;
                          return (
                            <div
                              key={t.agentId}
                              className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/70 px-2.5 py-2 dark:border-white/[0.06]"
                            >
                              <button
                                type="button"
                                onClick={() => setProfileAgentId(t.agentId)}
                                className="flex min-w-0 flex-1 items-center gap-2 text-left"
                              >
                                <TeammateAvatar
                                  avatarKey={t.avatarKey}
                                  customAvatarUrl={t.customAvatarUrl}
                                  channelSlot={t.channelSlot}
                                  name={t.displayName}
                                  size="xs"
                                />
                                <div className="min-w-0">
                                  <p className="truncate text-xs font-medium text-slate-700 dark:text-slate-300">
                                    {t.displayName} · {t.shortRole}
                                  </p>
                                  {isNotConnected && !t.planLocked && (
                                    <p className="truncate text-[10px] text-amber-600 dark:text-amber-400">
                                      Not connected · strategy mode ready
                                    </p>
                                  )}
                                </div>
                              </button>
                              {t.planLocked ? (
                                <Link
                                  href="/pricing"
                                  title={t.planLockReason || "Upgrade to Pro"}
                                  className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-500 hover:text-[#3B5BDB] dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400"
                                >
                                  <Lock size={10} />
                                  <span>Pro</span>
                                </Link>
                              ) : (
                                <button
                                  type="button"
                                  disabled={isBusy || activatingAll}
                                  onClick={() =>
                                    void handleSaveTeammateSettings({
                                      agentId: t.agentId,
                                      isActive: true,
                                    })
                                  }
                                  className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#3B5BDB]/30 bg-[#3B5BDB]/10 px-2 py-1 text-[10px] font-semibold text-[#3B5BDB] transition hover:bg-[#3B5BDB]/20 disabled:opacity-60 dark:border-[#4F6BFF]/35 dark:text-[#9aabff]"
                                >
                                  {isBusy ? (
                                    <Loader2 size={10} className="animate-spin" />
                                  ) : (
                                    <Plus size={10} />
                                  )}
                                  <span>{isBusy ? "Activating..." : "Activate"}</span>
                                </button>
                              )}
                            </div>
                          );
                        })}
                        {workspace.entitlements.socialChannelsMax < 13 && (
                          <Link
                            href="/pricing"
                            className="mt-2 flex items-center justify-center gap-1.5 rounded-lg border border-[#3B5BDB]/25 bg-[#3B5BDB]/[0.06] py-2 text-xs font-semibold text-[#3B5BDB] hover:bg-[#3B5BDB]/10 dark:border-[#4F6BFF]/30 dark:text-[#9aabff]"
                          >
                            <Crown size={12} />
                            <span>Upgrade to Pro for All 13 Channels &amp; Peer Comments</span>
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </aside>
            </div>
          </div>
        ) : null}
      </StudioWebsiteRequiredGate>

      <TeammateProfileDrawer
        teammate={drawerTeammate}
        posts={workspace?.posts || []}
        siteId={siteId}
        siteName={workspace?.siteName || activeSite?.name || "Your Website"}
        saving={savingTeammate}
        onClose={() => setProfileAgentId(null)}
        onSaveSettings={handleSaveTeammateSettings}
        onFilterByTeammate={(aid) => setSelectedAgentFilter(aid)}
      />
    </StudioPageCanvas>
  );
}
