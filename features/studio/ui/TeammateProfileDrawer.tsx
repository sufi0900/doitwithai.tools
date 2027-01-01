"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Circle,
  Loader2,
  Lock,
  X,
} from "lucide-react";
import { SocialBrandIcon } from "../SocialBrandIcon";
import {
  CURATED_TEAMMATE_AVATARS,
  getAvatarOption,
} from "@/lib/studio/team-feed/registry";
import type {
  FeedPostDto,
  FeedTeammateDto,
  TeammatePostMode,
} from "@/lib/studio/team-feed/types";

export function TeammateProfileDrawer({
  teammate,
  posts,
  siteName,
  canCustomize,
  saving,
  onClose,
  onSaveSettings,
  onFilterByTeammate,
}: {
  teammate: FeedTeammateDto | null;
  posts: FeedPostDto[];
  siteName: string;
  canCustomize: boolean;
  saving: boolean;
  onClose: () => void;
  onSaveSettings: (patch: {
    agentId: FeedTeammateDto["agentId"];
    displayName?: string;
    avatarKey?: string;
    postMode?: TeammatePostMode;
    isActive?: boolean;
  }) => Promise<void>;
  onFilterByTeammate: (agentId: FeedTeammateDto["agentId"]) => void;
}) {
  const [tab, setTab] = useState<"posts" | "signals">("posts");
  const [nameDraft, setNameDraft] = useState("");
  const [avatarDraft, setAvatarDraft] = useState("chief");
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    if (!teammate) return;
    setNameDraft(teammate.displayName);
    setAvatarDraft(teammate.avatarKey);
    setTab("posts");
    setSavedBanner(false);
  }, [teammate]);

  if (!teammate) return null;

  const av = getAvatarOption(avatarDraft);
  const teammatePosts = posts.filter((p) => p.agentId === teammate.agentId);

  const handleSaveIdentity = async () => {
    if (!canCustomize) return;
    await onSaveSettings({
      agentId: teammate.agentId,
      displayName: nameDraft.trim() || teammate.defaultName,
      avatarKey: avatarDraft,
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${teammate.displayName} profile`}
      className="fixed inset-0 z-[9990] flex justify-end bg-slate-950/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#181C24]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 p-5 dark:border-white/[0.08]">
          <div className="flex items-start gap-3.5">
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-slate-200 dark:border-white/10">
              {teammate.channelSlot ? (
                <SocialBrandIcon channel={teammate.channelSlot} size={24} />
              ) : (
                <span
                  className={`flex h-full w-full items-center justify-center rounded-2xl text-sm font-bold ${av.bgClass} ${av.textClass}`}
                >
                  {av.glyph}
                </span>
              )}
              <span
                className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ring-2 ring-white dark:ring-[#181C24] ${
                  teammate.isActiveNow ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-600"
                }`}
              />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {teammate.displayName}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {teammate.roleTitle} · {siteName}
              </p>
              <p className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {teammate.isActiveNow
                  ? "Active now"
                  : teammate.lastActiveAt
                    ? `Last active ${new Date(teammate.lastActiveAt).toLocaleDateString()}`
                    : teammate.isActive
                      ? "Scheduled for next shift"
                      : "Inactive / Standby"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/[0.06] dark:hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {teammate.bio}
          </p>

          {/* Primary Workbench Launch */}
          <div className="flex flex-wrap gap-2">
            <Link
              href={teammate.workbenchHref}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#3B5BDB] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#364FC7] dark:bg-[#4F6BFF] dark:hover:bg-[#435EE8]"
            >
              <span>Open {teammate.shortRole} Workbench</span>
              <ArrowRight size={13} />
            </Link>
            <button
              type="button"
              onClick={() => {
                onFilterByTeammate(teammate.agentId);
                onClose();
              }}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
            >
              Filter Feed
            </button>
          </div>

          {/* Posting Controls */}
          {teammate.planLocked ? (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-800 dark:text-amber-200">
              <div className="flex items-center gap-1.5 font-semibold">
                <Lock size={13} />
                <span>Inactive on Current Plan</span>
              </div>
              <p className="mt-1">{teammate.planLockReason}</p>
              <Link
                href="/pricing"
                className="mt-2 inline-flex items-center gap-1 font-semibold underline"
              >
                Upgrade to Unlock →
              </Link>
            </div>
          ) : (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/[0.06] dark:bg-[#14171D]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Posting Mode on {siteName}
                </span>
                {teammate.kind === "social" && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      void onSaveSettings({
                        agentId: teammate.agentId,
                        isActive: !teammate.isActive,
                      })
                    }
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                      teammate.isActive
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        : "border-slate-300 bg-white text-slate-600 dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-300"
                    }`}
                  >
                    {teammate.isActive ? "Active on Team" : "Move to Active"}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "active", label: "Active" },
                    { id: "alerts_only", label: "Alerts & Wins" },
                    { id: "muted", label: "Muted" },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      void onSaveSettings({
                        agentId: teammate.agentId,
                        postMode: m.id,
                      })
                    }
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                      teammate.postMode === m.id
                        ? "border-[#3B5BDB] bg-[#3B5BDB]/10 text-[#3B5BDB] dark:border-[#4F6BFF] dark:bg-[#4F6BFF]/20 dark:text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-white/10 dark:bg-[#181C24] dark:text-slate-400"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Custom Name & Avatar (Pro / Agency) */}
          {canCustomize && !teammate.planLocked && (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/[0.06] dark:bg-[#14171D]">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Customize Teammate Identity
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={40}
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  className="h-9 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-[#3B5BDB] focus:outline-none dark:border-white/10 dark:bg-[#181C24] dark:text-white"
                  placeholder="Custom teammate name"
                />
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSaveIdentity()}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#3B5BDB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#364FC7] disabled:opacity-60 dark:bg-[#4F6BFF]"
                >
                  {saving ? <Loader2 size={12} className="animate-spin" /> : savedBanner ? <Check size={12} /> : null}
                  <span>{savedBanner ? "Saved" : "Save"}</span>
                </button>
              </div>
              {!teammate.channelSlot && (
                <div className="flex flex-wrap gap-1.5">
                  {CURATED_TEAMMATE_AVATARS.slice(0, 12).map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setAvatarDraft(opt.key)}
                      title={opt.label}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg border text-[10px] font-bold transition ${opt.bgClass} ${opt.textClass} ${
                        avatarDraft === opt.key
                          ? "border-[#3B5BDB] ring-2 ring-[#3B5BDB]/30 dark:border-[#4F6BFF]"
                          : "border-transparent"
                      }`}
                    >
                      {opt.glyph}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tabs: Posts vs Live Signals */}
          <div className="flex gap-1 rounded-xl border border-slate-200 bg-slate-100/70 p-1 dark:border-white/[0.08] dark:bg-[#14171D]">
            <button
              type="button"
              onClick={() => setTab("posts")}
              className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition ${
                tab === "posts"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-[#181C24] dark:text-white"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
              }`}
            >
              Recent Posts ({teammatePosts.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("signals")}
              className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition ${
                tab === "signals"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-[#181C24] dark:text-white"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
              }`}
            >
              Live Signals ({teammate.connectedSignals.length})
            </button>
          </div>

          {tab === "posts" ? (
            teammatePosts.length === 0 ? (
              <div className="rounded-xl border border-slate-200/80 p-6 text-center text-xs text-slate-500 dark:border-white/[0.06]">
                No briefings posted by {teammate.displayName} for {siteName} yet.
              </div>
            ) : (
              <div className="space-y-3">
                {teammatePosts.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-white/[0.06] dark:bg-[#14171D]"
                  >
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                      {p.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {p.caption}
                    </p>
                    {p.ctaPrimary && (
                      <Link
                        href={p.ctaPrimary.href}
                        className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#3B5BDB] hover:underline dark:text-[#7E96FF]"
                      >
                        <span>{p.ctaPrimary.label}</span>
                        <ArrowRight size={11} />
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className="space-y-2">
              {teammate.connectedSignals.map((sig, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 px-3.5 py-2.5 text-xs dark:border-white/[0.06]"
                >
                  <div className="flex items-center gap-2">
                    {sig.connected ? (
                      <CheckCircle2 size={14} className="shrink-0 text-emerald-500" />
                    ) : (
                      <Circle size={14} className="shrink-0 text-slate-400" />
                    )}
                    <div>
                      <p className="font-medium text-slate-800 dark:text-slate-200">
                        {sig.label}
                      </p>
                      {sig.detail && (
                        <p className="text-[11px] text-slate-500">{sig.detail}</p>
                      )}
                    </div>
                  </div>
                  {sig.actionHref && (
                    <Link
                      href={sig.actionHref}
                      className="shrink-0 text-[11px] font-semibold text-[#3B5BDB] hover:underline dark:text-[#7E96FF]"
                    >
                      Open →
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
