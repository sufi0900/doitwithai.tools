"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Crown,
  ExternalLink,
  Link2,
  Loader2,
  Lock,
  PlugZap,
  Share2,
  ShieldCheck,
  Unlink,
  X,
} from "lucide-react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { useStudioQuota } from "@/lib/billing/use-studio-quota";
import { SocialBrandIcon, getSocialBrandMeta } from "../SocialBrandIcon";
import { STUDIO_TOKENS } from "./StudioPrimitives";
import type {
  StudioSiteIntegration,
  StudioSocialQuotaInfo,
} from "./StudioSiteIntegrationsPanel";

const DIRECT_SOCIAL_SET = new Set([
  "facebook",
  "instagram",
  "threads",
  "youtube",
  "tiktok",
  "bluesky",
  "linkedin",
  "pinterest",
]);

function ChannelIconBadge({ channel }: { channel: string }) {
  const meta = getSocialBrandMeta(channel);
  return (
    <span
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border"
      style={{
        backgroundColor: meta.tintBg,
        borderColor: meta.borderTint,
      }}
    >
      <SocialBrandIcon channel={channel} size={17} />
    </span>
  );
}

function StatusPill({
  state,
}: {
  state: "connected" | "locked" | "over-limit" | "idle";
}) {
  if (state === "connected") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-700 dark:text-emerald-300">
        <CheckCircle2 size={11} />
        Connected
      </span>
    );
  }
  if (state === "over-limit") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-amber-700 dark:text-amber-300">
        <AlertTriangle size={11} />
        Paused by plan
      </span>
    );
  }
  if (state === "locked") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#3B5BDB] dark:text-[#9CB0FF]">
        <Lock size={10} />
        Pro+
      </span>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center rounded-full border border-slate-200/90 bg-white px-2.5 py-0.5 text-[10.5px] font-medium text-slate-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400">
      Not connected
    </span>
  );
}

function formatCleanHandle(label: string | null | undefined): {
  text: string;
  isSandbox: boolean;
} {
  const raw = (label || "").trim();
  const isSandbox = /\(sandbox\)/i.test(raw);
  const text = raw.replace(/\s*\(sandbox\)\s*/gi, "").trim();
  return { text: text || "Connected account", isSandbox };
}

export function StudioSocialChannelsPanel({
  siteId,
  integrations,
  socialQuota,
  onIntegrationsChange,
  onRefreshIntegrations,
  returnTo = "/studio/integrations",
}: {
  siteId: string;
  integrations: StudioSiteIntegration[];
  socialQuota?: StudioSocialQuotaInfo | null;
  onIntegrationsChange: (
    updater: (prev: StudioSiteIntegration[]) => StudioSiteIntegration[],
  ) => void;
  onRefreshIntegrations?: () => Promise<void> | void;
  returnTo?: string;
}) {
  const liveQuota = useStudioQuota();
  const [connecting, setConnecting] = useState<string | null>(null);
  const [disconnecting, setDisconnecting] = useState<string | null>(null);
  const [confirmDisconnect, setConfirmDisconnect] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Collapsible Bluesky App Password drawer state
  const [bskyDrawerOpen, setBskyDrawerOpen] = useState(false);
  const [bskyHandle, setBskyHandle] = useState("");
  const [bskyAppPassword, setBskyAppPassword] = useState("");
  const [bskySubmitting, setBskySubmitting] = useState(false);

  const byProvider = (p: string) =>
    integrations.find((i) => i.provider === p && i.status === "connected") ||
    null;

  const fbInt = byProvider("facebook");
  const igInt = byProvider("instagram");
  const threadsInt = byProvider("threads");
  const ytInt = byProvider("youtube");
  const ttInt = byProvider("tiktok");
  const bskyInt = byProvider("bluesky");
  const liInt = byProvider("linkedin");
  const pinInt = byProvider("pinterest");

  const connectedSocialCount = integrations.filter(
    (i) => i.status === "connected" && DIRECT_SOCIAL_SET.has(i.provider),
  ).length;

  const enforcementActive =
    socialQuota?.enforcementEnabled ?? liveQuota.enforcementEnabled;
  const planLabel = socialQuota?.planLabel ?? liveQuota.policy.label;
  const maxChannels =
    socialQuota?.maxChannels ?? liveQuota.policy.limits.directSocialChannelsMax;
  const publishesUsed = socialQuota?.publishesUsed ?? 0;
  const publishesLimit =
    socialQuota?.publishesLimit ??
    liveQuota.policy.limits.directSocialPublishesPerMonth;
  const videoUploadsUsed = socialQuota?.videoUploadsUsed ?? 0;
  const videoUploadsLimit =
    socialQuota?.videoUploadsLimit ??
    liveQuota.policy.limits.directSocialVideoUploadsPerMonth;
  const videoUnlocked =
    socialQuota?.videoUnlocked ??
    (!enforcementActive || liveQuota.policy.features.directSocialVideoPublishUnlocked);
  const maxVideoMb =
    socialQuota?.maxVideoMb ?? liveQuota.policy.limits.directSocialMaxVideoMb;

  const atChannelCap =
    enforcementActive && maxChannels >= 0 && connectedSocialCount >= maxChannels;
  const overChannelLimit =
    enforcementActive && maxChannels >= 0 && connectedSocialCount > maxChannels;
  const activeAllowedSet = new Set(socialQuota?.activeAllowedProviders || []);

  const isPausedByDowngrade = (provider: string, connected: boolean): boolean => {
    if (!connected || !enforcementActive) return false;
    if ((provider === "youtube" || provider === "tiktok") && !videoUnlocked) {
      return true;
    }
    if (overChannelLimit && activeAllowedSet.size > 0 && !activeAllowedSet.has(provider)) {
      return true;
    }
    return false;
  };

  const startOAuth = async (
    provider: "meta" | "threads" | "youtube" | "tiktok" | "linkedin" | "pinterest",
  ) => {
    setConnecting(provider);
    setError("");
    setNotice("");
    try {
      const res = await authorizedWebsiteFetch(
        `/api/studio/integrations/social/${provider}/connect`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ siteId, returnTo }),
        },
      );
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        authUrl?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.authUrl) {
        setError(data.error || `Could not start ${provider} connection.`);
        return;
      }
      window.location.href = data.authUrl;
    } catch {
      setError(`Network error while starting ${provider} connection.`);
    } finally {
      setConnecting(null);
    }
  };

  const handleDisconnect = async (provider: string, label: string) => {
    setDisconnecting(provider);
    setError("");
    setNotice("");
    try {
      const res = await authorizedWebsiteFetch(
        `/api/studio/integrations?siteId=${encodeURIComponent(siteId)}&provider=${encodeURIComponent(provider)}`,
        { method: "DELETE", credentials: "include" },
      );
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.error || `Could not disconnect ${label}.`);
        return;
      }
      onIntegrationsChange((prev) => prev.filter((i) => i.provider !== provider));
      setConfirmDisconnect(null);
      setNotice(`${label} disconnected.`);
      void onRefreshIntegrations?.();
    } catch {
      setError(`Network error while disconnecting ${label}.`);
    } finally {
      setDisconnecting(null);
    }
  };

  const handleConnectBluesky = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bskyHandle.trim() || bskyAppPassword.trim().length < 8) {
      setError("Enter your Bluesky handle and App Password.");
      return;
    }
    setBskySubmitting(true);
    setError("");
    setNotice("");
    try {
      const res = await authorizedWebsiteFetch(
        "/api/studio/integrations/social/bluesky/connect",
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            siteId,
            handle: bskyHandle.trim(),
            appPassword: bskyAppPassword.trim(),
          }),
        },
      );
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        integration?: StudioSiteIntegration;
      };
      if (!res.ok || !data.ok || !data.integration) {
        setError(data.error || "Bluesky rejected these credentials.");
        return;
      }
      setBskyAppPassword("");
      setBskyDrawerOpen(false);
      onIntegrationsChange((prev) => [
        data.integration!,
        ...prev.filter((i) => i.provider !== "bluesky"),
      ]);
      setNotice(`Bluesky connected (${data.integration.account_label}).`);
      void onRefreshIntegrations?.();
    } catch {
      setError("Network error while verifying Bluesky App Password.");
    } finally {
      setBskySubmitting(false);
    }
  };

  const renderDisconnectControl = (provider: string, label: string, compact = false) => {
    const busy = disconnecting === provider;
    if (confirmDisconnect === provider) {
      return (
        <div className="inline-flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleDisconnect(provider, label)}
            className="inline-flex items-center gap-1 rounded-lg border border-rose-500 bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
          >
            {busy ? <Loader2 size={11} className="animate-spin" /> : null}
            <span>{busy ? "Removing..." : "Confirm"}</span>
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setConfirmDisconnect(null)}
            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 transition hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
          >
            Cancel
          </button>
        </div>
      );
    }

    if (compact) {
      return (
        <button
          type="button"
          disabled={busy}
          onClick={() => setConfirmDisconnect(provider)}
          className="shrink-0 text-[11px] font-medium text-rose-600 transition hover:underline dark:text-rose-400"
        >
          Disconnect
        </button>
      );
    }

    return (
      <button
        type="button"
        disabled={busy}
        onClick={() => setConfirmDisconnect(provider)}
        className={`${STUDIO_TOKENS.secondaryBtn} shrink-0`}
      >
        <Unlink size={13} />
        <span>Disconnect</span>
      </button>
    );
  };

  const renderStandardOAuthCard = (cfg: {
    provider: "linkedin" | "threads" | "pinterest" | "youtube" | "tiktok";
    brandIcon: string;
    title: string;
    description: string;
    integration: StudioSiteIntegration | null;
    isVideo?: boolean;
  }) => {
    const connected = Boolean(cfg.integration);
    const lockedByVideo = Boolean(cfg.isVideo && !videoUnlocked);
    const paused = isPausedByDowngrade(cfg.provider, connected);
    const blockedByCap = !connected && (lockedByVideo || atChannelCap);
    const handle = formatCleanHandle(cfg.integration?.account_label);

    const pillState = connected
      ? paused
        ? "over-limit"
        : "connected"
      : lockedByVideo
        ? "locked"
        : "idle";

    return (
      <div
        key={cfg.provider}
        className="flex flex-col justify-between rounded-2xl border border-slate-200/85 bg-white p-4 shadow-2xs transition hover:border-slate-300/90 dark:border-white/[0.08] dark:bg-[#131720] dark:hover:border-white/[0.14]"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <ChannelIconBadge channel={cfg.brandIcon} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="text-[13px] font-semibold text-slate-900 dark:text-white">
                  {cfg.title}
                </p>
                {connected && handle.isSandbox && (
                  <span className="rounded-md border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300">
                    Sandbox
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-[11.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                {cfg.description}
              </p>
            </div>
          </div>
          <StatusPill state={pillState} />
        </div>

        <div className="mt-4 flex items-center justify-between gap-2.5 border-t border-slate-200/70 pt-3 dark:border-white/[0.06]">
          {connected ? (
            <>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {handle.text}
                </p>
                {paused && (
                  <p className="text-[10.5px] text-amber-600 dark:text-amber-400">
                    Upgrade or disconnect an extra channel to publish
                  </p>
                )}
              </div>
              {renderDisconnectControl(cfg.provider, cfg.title)}
            </>
          ) : blockedByCap ? (
            <>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {lockedByVideo
                  ? "Direct video publishing requires Pro or Agency."
                  : `${planLabel} limit reached (${connectedSocialCount}/${maxChannels} channels).`}
              </p>
              <Link
                href="/pricing"
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#5271FF]/35 bg-[#5271FF]/10 px-2.5 py-1.5 text-[11px] font-semibold text-[#3B5BDB] transition hover:bg-[#5271FF] hover:text-white dark:text-[#9CB0FF] dark:hover:text-white"
              >
                <Crown size={11} />
                <span>{lockedByVideo ? "Upgrade to Pro" : "Upgrade"}</span>
              </Link>
            </>
          ) : (
            <>
              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                OAuth 2.0 encrypted connection
              </span>
              <button
                type="button"
                disabled={connecting === cfg.provider}
                onClick={() => void startOAuth(cfg.provider)}
                className={`${STUDIO_TOKENS.primaryBtn} shrink-0`}
              >
                {connecting === cfg.provider ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <Link2 size={13} />
                )}
                <span>
                  {connecting === cfg.provider ? "Redirecting..." : `Connect ${cfg.title.split(" ")[0]}`}
                </span>
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  const metaConnected = Boolean(fbInt || igInt);
  const metaBlockedByCap = !metaConnected && atChannelCap;
  const bskyConnected = Boolean(bskyInt);
  const bskyPaused = isPausedByDowngrade("bluesky", bskyConnected);
  const bskyBlockedByCap = !bskyConnected && atChannelCap;

  return (
    <div className="mt-6 border-t border-slate-200/80 pt-6 dark:border-white/[0.08]">
      {/* Section Header & Live Subscription Allowance Bar */}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#5271FF]/25 bg-[#5271FF]/10 text-[#3B5BDB] dark:text-[#9CB0FF]">
            <Share2 size={15} />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Direct Social Publishing
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Connect your social profiles once to publish posts, Studio infographics, and short videos in one click.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200">
            <Crown size={11} className="text-[#5271FF]" />
            <span>{planLabel}</span>
          </span>
          <span className="tabular-nums rounded-full border border-slate-200/90 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
            {connectedSocialCount}
            {maxChannels >= 0 ? ` / ${maxChannels}` : ""} channels connected
          </span>
          <span className="tabular-nums rounded-full border border-slate-200/90 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
            {publishesUsed}
            {publishesLimit >= 0 ? ` / ${publishesLimit}` : ""} monthly publishes
          </span>
          {(atChannelCap || !videoUnlocked) && (
            <Link
              href="/pricing"
              className="inline-flex items-center gap-1 rounded-full bg-[#5271FF] px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-[#3B5BDB]"
            >
              <span>Upgrade</span>
              <ArrowUpRight size={11} />
            </Link>
          )}
        </div>
      </div>

      {overChannelLimit && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-200">
          <div className="flex items-start gap-2">
            <AlertTriangle size={14} className="mt-0.5 shrink-0" />
            <span>
              Your <strong>{planLabel}</strong> plan supports up to <strong>{maxChannels}</strong> active direct channel{maxChannels === 1 ? "" : "s"} per website. Existing connections remain saved — disconnect extra channels or upgrade to publish across all {connectedSocialCount}.
            </span>
          </div>
          <Link
            href="/pricing"
            className="shrink-0 font-semibold text-[#3B5BDB] hover:underline dark:text-[#9CB0FF]"
          >
            View Plans &rarr;
          </Link>
        </div>
      )}

      {error && (
        <div className="mb-4 flex items-start justify-between gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            className="shrink-0 opacity-70 hover:opacity-100"
            aria-label="Dismiss error"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {notice && (
        <div className="mb-4 flex items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 size={13} />
            {notice}
          </span>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="shrink-0 opacity-70 hover:opacity-100"
            aria-label="Dismiss notice"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {/* Symmetric 4 x 2 Uniform SaaS Card Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* 1. Facebook & Instagram (Meta) */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/85 bg-white p-4 shadow-2xs transition hover:border-slate-300/90 dark:border-white/[0.08] dark:bg-[#131720] dark:hover:border-white/[0.14]">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <div className="flex shrink-0 -space-x-2">
                <ChannelIconBadge channel="Facebook" />
                <ChannelIconBadge channel="Instagram" />
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-slate-900 dark:text-white">
                  Facebook &amp; Instagram
                </p>
                <p className="mt-0.5 text-[11.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                  Link your Facebook Page and Instagram Business profile in one step
                </p>
              </div>
            </div>
            <StatusPill state={metaConnected ? "connected" : "idle"} />
          </div>

          <div className="mt-4 space-y-2 border-t border-slate-200/70 pt-3 dark:border-white/[0.06]">
            {fbInt && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-1.5 text-xs dark:border-white/[0.06] dark:bg-white/[0.02]">
                <div className="flex min-w-0 items-center gap-2">
                  <SocialBrandIcon channel="Facebook" size={13} />
                  <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                    {fbInt.account_label}
                  </span>
                </div>
                {renderDisconnectControl("facebook", "Facebook Page", true)}
              </div>
            )}
            {igInt && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-1.5 text-xs dark:border-white/[0.06] dark:bg-white/[0.02]">
                <div className="flex min-w-0 items-center gap-2">
                  <SocialBrandIcon channel="Instagram" size={13} />
                  <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                    {igInt.account_label}
                  </span>
                </div>
                {renderDisconnectControl("instagram", "Instagram", true)}
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-0.5">
              {metaBlockedByCap ? (
                <>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {planLabel} limit reached ({connectedSocialCount}/{maxChannels} channels).
                  </p>
                  <Link
                    href="/pricing"
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#5271FF]/35 bg-[#5271FF]/10 px-2.5 py-1.5 text-[11px] font-semibold text-[#3B5BDB] transition hover:bg-[#5271FF] hover:text-white dark:text-[#9CB0FF]"
                  >
                    <Crown size={11} />
                    <span>Upgrade</span>
                  </Link>
                </>
              ) : (
                <>
                  <span className="text-[11px] text-slate-400 dark:text-slate-500">
                    {fbInt && igInt
                      ? "Both profiles synced"
                      : maxChannels === 1 && enforcementActive
                        ? "Free plan links Facebook Page"
                        : "Links Page + Instagram Business"}
                  </span>
                  <button
                    type="button"
                    disabled={connecting === "meta"}
                    onClick={() => void startOAuth("meta")}
                    className={`${fbInt && igInt ? STUDIO_TOKENS.secondaryBtn : STUDIO_TOKENS.primaryBtn} shrink-0`}
                  >
                    {connecting === "meta" ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <Link2 size={13} />
                    )}
                    <span>
                      {connecting === "meta"
                        ? "Redirecting..."
                        : metaConnected
                          ? "Reconnect Meta"
                          : "Connect Meta"}
                    </span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* 2. LinkedIn */}
        {renderStandardOAuthCard({
          provider: "linkedin",
          brandIcon: "LinkedIn",
          title: "LinkedIn",
          description: "Publish posts, article link cards, and Studio infographics directly",
          integration: liInt,
        })}

        {/* 3. Threads */}
        {renderStandardOAuthCard({
          provider: "threads",
          brandIcon: "Threads",
          title: "Threads",
          description: "Publish posts, images, and topic-tagged updates up to 500 characters",
          integration: threadsInt,
        })}

        {/* 4. Pinterest */}
        {renderStandardOAuthCard({
          provider: "pinterest",
          brandIcon: "Pinterest",
          title: "Pinterest",
          description: "Publish vertical 2:3 infographic Pins directly to your boards",
          integration: pinInt,
        })}

        {/* 5. YouTube Shorts (Pro+) */}
        {renderStandardOAuthCard({
          provider: "youtube",
          brandIcon: "YouTube",
          title: "YouTube Shorts",
          description: "Upload vertical MP4 Shorts with structured descriptions and visibility controls",
          integration: ytInt,
          isVideo: true,
        })}

        {/* 6. TikTok (Pro+) */}
        {renderStandardOAuthCard({
          provider: "tiktok",
          brandIcon: "TikTok",
          title: "TikTok",
          description: "Publish short-form videos directly or send ready drafts to your TikTok Inbox",
          integration: ttInt,
          isVideo: true,
        })}

        {/* 7. Bluesky (Uniform Card + Collapsible App Password Drawer) */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/85 bg-white p-4 shadow-2xs transition hover:border-slate-300/90 dark:border-white/[0.08] dark:bg-[#131720] dark:hover:border-white/[0.14]">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <ChannelIconBadge channel="Bluesky" />
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-slate-900 dark:text-white">
                  Bluesky
                </p>
                <p className="mt-0.5 text-[11.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                  Publish text posts, clickable link cards, and infographics instantly
                </p>
              </div>
            </div>
            <StatusPill
              state={
                bskyConnected
                  ? bskyPaused
                    ? "over-limit"
                    : "connected"
                  : "idle"
              }
            />
          </div>

          <div className="mt-4 border-t border-slate-200/70 pt-3 dark:border-white/[0.06]">
            {bskyInt ? (
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {bskyInt.account_label}
                  </span>
                  {bskyInt.site_url && (
                    <a
                      href={bskyInt.site_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-medium text-[#4F6BFF] hover:underline"
                    >
                      Profile <ExternalLink size={10} />
                    </a>
                  )}
                </div>
                {renderDisconnectControl("bluesky", "Bluesky")}
              </div>
            ) : bskyDrawerOpen ? (
              <form onSubmit={handleConnectBluesky} className="space-y-2.5">
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={bskyHandle}
                    onChange={(e) => setBskyHandle(e.target.value)}
                    placeholder="yourname.bsky.social"
                    required
                    className={STUDIO_TOKENS.input}
                  />
                  <input
                    type="password"
                    value={bskyAppPassword}
                    onChange={(e) => setBskyAppPassword(e.target.value)}
                    placeholder="xxxx-xxxx-xxxx-xxxx"
                    required
                    className={STUDIO_TOKENS.input}
                  />
                </div>
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400">
                  Create an App Password in Bluesky Settings &rarr; Privacy &amp; Security (never use your main password).
                </p>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setBskyDrawerOpen(false)}
                    className={STUDIO_TOKENS.ghostBtn}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={bskySubmitting}
                    className={STUDIO_TOKENS.primaryBtn}
                  >
                    {bskySubmitting ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <PlugZap size={13} />
                    )}
                    <span>{bskySubmitting ? "Verifying..." : "Save & Connect"}</span>
                  </button>
                </div>
              </form>
            ) : bskyBlockedByCap ? (
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {planLabel} limit reached ({connectedSocialCount}/{maxChannels} channels).
                </p>
                <Link
                  href="/pricing"
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#5271FF]/35 bg-[#5271FF]/10 px-2.5 py-1.5 text-[11px] font-semibold text-[#3B5BDB] transition hover:bg-[#5271FF] hover:text-white dark:text-[#9CB0FF]"
                >
                  <Crown size={11} />
                  <span>Upgrade</span>
                </Link>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400 dark:text-slate-500">
                  Encrypted App Password connection
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setBskyDrawerOpen(true);
                  }}
                  className={`${STUDIO_TOKENS.primaryBtn} shrink-0`}
                >
                  <PlugZap size={13} />
                  <span>Connect Bluesky</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 8. Balanced Summary Card — Plan Allowance, Security & Quick Launch */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/85 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-white/[0.02]">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <ShieldCheck size={17} />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-slate-900 dark:text-white">
                  Publishing Quota &amp; Security
                </p>
                <p className="mt-0.5 text-[11.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                  All tokens are AES-GCM encrypted per website and never shared across workspaces.
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-full border border-slate-200/90 bg-white px-2.5 py-0.5 text-[10.5px] font-semibold text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200">
              {planLabel}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-slate-200/80 bg-white px-2 py-2 dark:border-white/[0.06] dark:bg-[#131720]">
              <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">Channels</p>
              <p className="mt-0.5 font-mono text-xs font-bold text-slate-900 dark:text-white">
                {connectedSocialCount}/{maxChannels < 0 ? "∞" : maxChannels}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white px-2 py-2 dark:border-white/[0.06] dark:bg-[#131720]">
              <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">Publishes</p>
              <p className="mt-0.5 font-mono text-xs font-bold text-slate-900 dark:text-white">
                {publishesUsed}/{publishesLimit < 0 ? "∞" : publishesLimit}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white px-2 py-2 dark:border-white/[0.06] dark:bg-[#131720]">
              <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">MP4 Uploads</p>
              <p className="mt-0.5 font-mono text-xs font-bold text-slate-900 dark:text-white">
                {videoUnlocked
                  ? `${videoUploadsUsed}/${videoUploadsLimit < 0 ? "∞" : videoUploadsLimit}`
                  : "Pro+"}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-200/70 pt-3 dark:border-white/[0.06]">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {videoUnlocked && maxVideoMb > 0
                ? `MP4 limit: ${maxVideoMb} MB/upload`
                : "Video uploads unlock on Pro"}
            </span>
            <Link
              href="/studio/social"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#3B5BDB] transition hover:underline dark:text-[#9CB0FF]"
            >
              <span>Open Social Studio</span>
              <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
