"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Clock,
  Crown,
  Loader2,
  Lock,
  Newspaper,
  Plus,
  RefreshCw,
  Users,
  X,
} from "lucide-react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { loadStudioState, subscribeStudioState } from "@/lib/studio/store";
import { invalidateStudioQuotaCache } from "@/lib/billing/use-studio-quota";
import type { StudioWorkspaceState } from "@/lib/studio/types";
import { getAvatarOption } from "@/lib/studio/team-feed/registry";
import type {
  FeedAgentId,
  FeedFilterTab,
  FeedPostDto,
  FeedTeammateDto,
  TeamFeedWorkspaceResponse,
  TeamPace,
  TeammatePostMode,
} from "@/lib/studio/team-feed/types";
import { SocialBrandIcon } from "./SocialBrandIcon";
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

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function groupPostsByDay(posts: FeedPostDto[]): Array<{ label: string; items: FeedPostDto[] }> {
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
  const [savingTeammate, setSavingTeammate] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [filterTab, setFilterTab] = useState<FeedFilterTab>("all");
  const [selectedAgentFilter, setSelectedAgentFilter] = useState<FeedAgentId | null>(null);
  const [profileAgentId, setProfileAgentId] = useState<FeedAgentId | null>(null);
  const [mobileRosterOpen, setMobileRosterOpen] = useState(false);
  const [standbyExpanded, setStandbyExpanded] = useState(false);

  useEffect(() => {
    return subscribeStudioState(() => setStudio(loadStudioState()));
  }, []);

  const activeSite =
    studio.sites.find((s) => s.id === studio.activeSiteId) ||
    studio.sites[0] ||
    null;
  const siteId = activeSite && UUID_RE.test(activeSite.id) ? activeSite.id : null;

  const fetchFeed = useCallback(
    async (opts?: { cursor?: string | null; append?: boolean }) => {
      if (!siteId) {
        setWorkspace(null);
        setLoading(false);
        return;
      }
      if (opts?.append) setLoadingMore(true);
      else setLoading(true);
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
        if (!res.ok || !data?.ok) {
          setError(data?.error || `Could not load AI Team Feed (HTTP ${res.status}).`);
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
        if (typeof window !== "undefined") {
          window.dispatchEvent(
            new CustomEvent("doitwithai:studio-feed-unread", {
              detail: { siteId, unreadCount: data.unreadCount },
            }),
          );
        }
      } catch {
        setError("Could not reach the Team Feed service. Please retry.");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [siteId, filterTab, selectedAgentFilter],
  );

  // STRICT MULTI-SITE ISOLATION: Wipe local feed state immediately when website switches!
  useEffect(() => {
    setWorkspace(null);
    setSelectedAgentFilter(null);
    setProfileAgentId(null);
    setFilterTab("all");
    setError("");
    setNotice("");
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
    // Optimistic UI update
    setWorkspace((prev) => {
      if (!prev) return prev;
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
      return { ...prev, posts: nextPosts };
    });

    await authorizedWebsiteFetch(`/api/studio/feed/posts/${encodeURIComponent(postId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ siteId, action, commentId }),
    }).catch(() => {});
  };

  const handleSaveTeammateSettings = async (patch: {
    agentId?: FeedAgentId;
    displayName?: string;
    avatarKey?: string;
    postMode?: TeammatePostMode;
    isActive?: boolean;
    teamPace?: TeamPace;
  }) => {
    if (!siteId) return;
    setSavingTeammate(true);
    setError("");
    try {
      const res = await authorizedWebsiteFetch("/api/studio/feed/teammates", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteId, ...patch }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not update teammate setting.");
        return;
      }
      await fetchFeed();
    } finally {
      setSavingTeammate(false);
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
            ? `Private specialist briefings, opportunities & performance alerts isolated strictly to ${activeSite.name}.`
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
                      Teammate: {teammateMap.get(selectedAgentFilter)?.displayName || selectedAgentFilter}
                    </span>
                    <X size={12} />
                  </button>
                ) : undefined
              }
            />

            {/* Main 8/4 Asymmetric Desktop Grid */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              {/* CENTER STREAM (8 COLS) */}
              <div className="space-y-6 xl:col-span-8">
                {loading ? (
                  <TeamFeedShimmer
                    siteName={workspace.siteName}
                    message="Filtering team updates..."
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
                    <section key={group.label} className="space-y-3.5">
                      <div className="flex items-center gap-3">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          {group.label}
                        </span>
                        <div className="h-px flex-1 bg-slate-200 dark:bg-white/[0.08]" />
                      </div>
                      <div className="space-y-4">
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

              {/* RIGHT STICKY ROSTER RAIL (4 COLS) */}
              <aside
                className={`space-y-4 xl:col-span-4 ${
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
                    <span className="text-[11px] text-slate-400">Click to inspect</span>
                  </div>
                  <div className="space-y-1">
                    {activeTeammates.map((t) => {
                      const av = getAvatarOption(t.avatarKey);
                      const isFiltered = selectedAgentFilter === t.agentId;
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
                            <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200/80 dark:border-white/10">
                              {t.channelSlot ? (
                                <SocialBrandIcon channel={t.channelSlot} size={15} />
                              ) : (
                                <span
                                  className={`flex h-full w-full items-center justify-center rounded-lg text-[10px] font-bold ${av.bgClass} ${av.textClass}`}
                                >
                                  {av.glyph}
                                </span>
                              )}
                              <span
                                className={`absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full ring-2 ring-white dark:ring-[#181C24] ${
                                  t.isActiveNow
                                    ? "bg-emerald-500"
                                    : "bg-slate-300 dark:bg-slate-600"
                                }`}
                              />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                                {t.displayName}
                                {t.postMode === "muted" && (
                                  <span className="ml-1.5 text-[10px] font-normal text-slate-400">
                                    (Muted)
                                  </span>
                                )}
                              </p>
                              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                                {t.shortRole}
                              </p>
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

                {/* Standby & Locked Channels */}
                {standbyTeammates.length > 0 && (
                  <div className={`p-4 ${STUDIO_TOKENS.card}`}>
                    <button
                      type="button"
                      onClick={() => setStandbyExpanded((v) => !v)}
                      className="flex w-full items-center justify-between text-left"
                    >
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Standby &amp; Inactive ({standbyTeammates.length})
                      </span>
                      <span className="text-xs font-medium text-[#3B5BDB] dark:text-[#7E96FF]">
                        {standbyExpanded ? "Hide" : "Manage"}
                      </span>
                    </button>
                    {standbyExpanded && (
                      <div className="mt-3 space-y-1.5">
                        {standbyTeammates.map((t) => (
                          <div
                            key={t.agentId}
                            className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/70 px-2.5 py-2 dark:border-white/[0.06]"
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              {t.channelSlot ? (
                                <SocialBrandIcon channel={t.channelSlot} size={14} />
                              ) : (
                                <Users size={13} className="text-slate-400" />
                              )}
                              <div className="min-w-0">
                                <p className="truncate text-xs font-medium text-slate-700 dark:text-slate-300">
                                  {t.displayName} · {t.shortRole}
                                </p>
                              </div>
                            </div>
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
                                disabled={savingTeammate}
                                onClick={() =>
                                  void handleSaveTeammateSettings({
                                    agentId: t.agentId,
                                    isActive: true,
                                  })
                                }
                                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#3B5BDB]/30 bg-[#3B5BDB]/10 px-2 py-0.5 text-[10px] font-semibold text-[#3B5BDB] hover:bg-[#3B5BDB]/20 dark:border-[#4F6BFF]/35 dark:text-[#9aabff]"
                              >
                                <Plus size={10} />
                                <span>Activate</span>
                              </button>
                            )}
                          </div>
                        ))}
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
        siteName={workspace?.siteName || activeSite?.name || "Your Website"}
        canCustomize={Boolean(workspace?.entitlements.customTeammatesUnlocked)}
        saving={savingTeammate}
        onClose={() => setProfileAgentId(null)}
        onSaveSettings={handleSaveTeammateSettings}
        onFilterByTeammate={(aid) => setSelectedAgentFilter(aid)}
      />
    </StudioPageCanvas>
  );
}
