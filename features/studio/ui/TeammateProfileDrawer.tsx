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
  PlugZap,
  RotateCcw,
  Upload,
  X,
} from "lucide-react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { SocialBrandIcon } from "../SocialBrandIcon";
import { CURATED_TEAMMATE_AVATARS } from "@/lib/studio/team-feed/registry";
import type {
  FeedPostDto,
  FeedTeammateDto,
  TeammatePostMode,
} from "@/lib/studio/team-feed/types";
import { IllustratedPersonaSvg, TeammateAvatar } from "./TeammateAvatar";

export function TeammateProfileDrawer({
  teammate,
  posts,
  siteId,
  siteName,
  saving,
  onClose,
  onSaveSettings,
  onFilterByTeammate,
}: {
  teammate: FeedTeammateDto | null;
  posts: FeedPostDto[];
  siteId: string | null;
  siteName: string;
  saving: boolean;
  onClose: () => void;
  onSaveSettings: (patch: {
    agentId: FeedTeammateDto["agentId"];
    displayName?: string;
    avatarKey?: string;
    customAvatarUrl?: string | null;
    postMode?: TeammatePostMode;
    isActive?: boolean;
  }) => Promise<void>;
  onFilterByTeammate: (agentId: FeedTeammateDto["agentId"]) => void;
}) {
  const [tab, setTab] = useState<"posts" | "signals">("posts");
  const [nameDraft, setNameDraft] = useState("");
  const [avatarDraft, setAvatarDraft] = useState("default");
  const [customUrlDraft, setCustomUrlDraft] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    if (!teammate) return;
    setNameDraft(teammate.displayName);
    setAvatarDraft(teammate.avatarKey);
    setCustomUrlDraft(teammate.customAvatarUrl || null);
    setUploadError("");
    setTab("posts");
    setSavedBanner(false);
  }, [teammate]);

  if (!teammate) return null;

  const teammatePosts = posts.filter((p) => p.agentId === teammate.agentId);

  const flashSaved = () => {
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 1800);
  };

  const handleSaveIdentity = async (override?: {
    avatarKey?: string;
    customAvatarUrl?: string | null;
  }) => {
    if (teammate.planLocked) return;
    const nextAvatarKey = override?.avatarKey ?? avatarDraft;
    const nextCustomUrl =
      override && "customAvatarUrl" in override
        ? override.customAvatarUrl
        : customUrlDraft;
    await onSaveSettings({
      agentId: teammate.agentId,
      displayName: nameDraft.trim() || teammate.defaultName,
      avatarKey: nextAvatarKey,
      customAvatarUrl: nextCustomUrl ?? null,
    });
    flashSaved();
  };

  const handleSelectPresetAvatar = async (nextKey: string) => {
    setAvatarDraft(nextKey);
    setCustomUrlDraft(null);
    setUploadError("");
    await handleSaveIdentity({ avatarKey: nextKey, customAvatarUrl: null });
  };

  const handleUploadCustomPhoto = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || teammate.planLocked) return;

    if (!/^image\/(png|jpeg|webp|avif)$/i.test(file.type)) {
      setUploadError("Please choose a PNG, JPEG, WebP, or AVIF image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Profile photo must be under 5 MB.");
      return;
    }

    setUploadingPhoto(true);
    setUploadError("");
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("kind", "teammate-avatar");
      if (siteId) form.append("siteId", siteId);

      const res = await authorizedWebsiteFetch("/api/studio/media/upload", {
        method: "POST",
        body: form,
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        asset?: { publicUrl?: string };
      };
      if (!res.ok || !data.ok || !data.asset?.publicUrl) {
        setUploadError(data.error || `Upload failed (HTTP ${res.status}).`);
        return;
      }
      const uploadedUrl = data.asset.publicUrl;
      setCustomUrlDraft(uploadedUrl);
      await handleSaveIdentity({ customAvatarUrl: uploadedUrl });
    } catch {
      setUploadError("Could not upload profile photo. Please retry.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleResetAvatar = async () => {
    const defaultKey = teammate.channelSlot ? "default" : "chief";
    setAvatarDraft(defaultKey);
    setCustomUrlDraft(null);
    setUploadError("");
    await handleSaveIdentity({ avatarKey: defaultKey, customAvatarUrl: null });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${teammate.displayName} profile`}
      className="fixed inset-0 z-[9990] flex justify-end bg-slate-950/50 backdrop-blur-[2px] animate-studioBackdropIn motion-reduce:animate-none"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-2xl animate-studioDrawerIn motion-reduce:animate-none dark:border-white/10 dark:bg-[#181C26]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 p-5 dark:border-white/[0.08]">
          <div className="flex items-start gap-3.5">
            <TeammateAvatar
              avatarKey={avatarDraft}
              customAvatarUrl={customUrlDraft}
              channelSlot={teammate.channelSlot}
              name={nameDraft || teammate.displayName}
              size="xl"
              isActiveNow={teammate.isActiveNow}
              showPresenceDot
            />
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {nameDraft || teammate.displayName}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {teammate.roleTitle} · {siteName}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] font-medium">
                <span className="text-slate-500 dark:text-slate-400">
                  {teammate.isActiveNow
                    ? "Active now"
                    : teammate.lastActiveAt
                      ? `Last active ${new Date(teammate.lastActiveAt).toLocaleDateString()}`
                      : teammate.isActive
                        ? "Active on team"
                        : "Inactive / Standby"}
                </span>
                {teammate.supportsDirectIntegration && (
                  teammate.integrationConnected ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 size={11} />
                      <span>OAuth Connected</span>
                    </span>
                  ) : (
                    <Link
                      href="/studio/integrations"
                      className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-700 hover:bg-amber-500/15 dark:text-amber-300"
                    >
                      <PlugZap size={11} />
                      <span>Not Connected · Connect →</span>
                    </Link>
                  )
                )}
              </div>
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
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                      teammate.isActive
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        : "border-slate-300 bg-white text-slate-600 dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-300"
                    }`}
                  >
                    {saving && <Loader2 size={11} className="animate-spin" />}
                    <span>{teammate.isActive ? "Active on Team" : "Activate on Team"}</span>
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

          {/* Profile Photo, Preset Avatars & Custom Name Studio (Available for ALL 22 Unlocked Core & Social Teammates!) */}
          {!teammate.planLocked && (
            <div className="space-y-3.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/[0.06] dark:bg-[#14171D]">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Profile Photo &amp; Teammate Identity
                </p>
                {savedBanner && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    <Check size={12} />
                    Saved
                  </span>
                )}
              </div>

              {/* Display Name */}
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
                  {saving ? <Loader2 size={12} className="animate-spin" /> : null}
                  <span>Save Name</span>
                </button>
              </div>

              {/* Upload Custom Photo + Reset */}
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/10 dark:bg-[#181C24] dark:text-slate-200 dark:hover:border-[#4F6BFF]">
                  {uploadingPhoto ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <Upload size={13} />
                  )}
                  <span>{uploadingPhoto ? "Uploading..." : "Upload Custom Photo"}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/avif"
                    onChange={handleUploadCustomPhoto}
                    disabled={uploadingPhoto || saving}
                    className="hidden"
                  />
                </label>

                {(customUrlDraft ||
                  (teammate.channelSlot && avatarDraft !== "default")) && (
                  <button
                    type="button"
                    disabled={saving || uploadingPhoto}
                    onClick={() => void handleResetAvatar()}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-500 transition hover:text-slate-800 dark:border-white/10 dark:bg-[#181C24] dark:text-slate-400 dark:hover:text-white"
                  >
                    <RotateCcw size={12} />
                    <span>Reset Default</span>
                  </button>
                )}
              </div>

              {uploadError && (
                <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                  {uploadError}
                </p>
              )}

              {/* Curated Preset Avatar Gallery */}
              <div>
                <p className="mb-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Or pick a Studio preset avatar
                  {teammate.channelSlot
                    ? ` (${teammate.channelSlot} badge stays visible in corner)`
                    : ""}
                </p>
                <div className="grid grid-cols-6 gap-2">
                  {teammate.channelSlot && (
                    <button
                      type="button"
                      disabled={saving || uploadingPhoto}
                      onClick={() => void handleSelectPresetAvatar("default")}
                      title={`Default ${teammate.channelSlot} Brand Icon`}
                      className={`flex h-10 w-10 items-center justify-center rounded-full border bg-white transition dark:bg-[#181C24] ${
                        !customUrlDraft && avatarDraft === "default"
                          ? "border-[#3B5BDB] ring-2 ring-[#3B5BDB]/30 dark:border-[#4F6BFF]"
                          : "border-slate-200 hover:border-slate-400 dark:border-white/10"
                      }`}
                    >
                      <SocialBrandIcon channel={teammate.channelSlot} size={18} />
                    </button>
                  )}
                  {CURATED_TEAMMATE_AVATARS.map((opt) => {
                    const selected = !customUrlDraft && avatarDraft === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        disabled={saving || uploadingPhoto}
                        onClick={() => void handleSelectPresetAvatar(opt.key)}
                        title={opt.label}
                        className={`h-10 w-10 overflow-hidden rounded-full border transition ${
                          selected
                            ? "border-[#3B5BDB] ring-2 ring-[#3B5BDB]/35 dark:border-[#4F6BFF]"
                            : "border-slate-200/90 hover:scale-105 hover:border-slate-400 dark:border-white/10"
                        }`}
                      >
                        <IllustratedPersonaSvg option={opt} />
                      </button>
                    );
                  })}
                </div>
              </div>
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
