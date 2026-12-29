"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Link2,
  Loader2,
  PlugZap,
  Share2,
  Sparkles,
  Unlink,
} from "lucide-react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { STUDIO_TOKENS } from "./StudioPrimitives";
import type { StudioSiteIntegration } from "./StudioSiteIntegrationsPanel";

export function StudioSocialChannelsPanel({
  siteId,
  integrations,
  onIntegrationsChange,
  returnTo = "/studio/integrations",
}: {
  siteId: string;
  integrations: StudioSiteIntegration[];
  onIntegrationsChange: (
    updater: (prev: StudioSiteIntegration[]) => StudioSiteIntegration[],
  ) => void;
  returnTo?: string;
}) {
  const [connecting, setConnecting] = useState<string | null>(null);
  const [disconnecting, setDisconnecting] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Bluesky App Password form state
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
        setError(data.error || `Could not start ${provider} OAuth flow.`);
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
      setNotice(`${label} disconnected.`);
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
      onIntegrationsChange((prev) => [
        data.integration!,
        ...prev.filter((i) => i.provider !== "bluesky"),
      ]);
      setNotice(`Bluesky connected (${data.integration.account_label}).`);
    } catch {
      setError("Network error while verifying Bluesky App Password.");
    } finally {
      setBskySubmitting(false);
    }
  };

  return (
    <div className="mt-5 border-t border-slate-200/80 pt-5 dark:border-white/[0.08]">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#4F6BFF]/10 text-[#3B5BDB] dark:text-[#9CB0FF]">
            <Share2 size={14} />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Social Publishing Channels (Direct 1-Click Publish)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Connect your social accounts directly to publish posts, infographics, and Reels/Shorts from Social Studio.
            </p>
          </div>
        </div>
      </div>

      {error && (
        <p className="mb-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
          {error}
        </p>
      )}
      {notice && (
        <p className="mb-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
          {notice}
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Bluesky — Instant Zero App Review */}
        <div className="rounded-xl border border-sky-500/30 bg-sky-50/40 p-4 dark:border-sky-400/20 dark:bg-sky-500/[0.04]">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  Bluesky (AT Protocol)
                </p>
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-700 dark:text-sky-300">
                  <Sparkles size={10} />
                  Instant · Zero Review
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Publish text posts, clickable link cards &amp; infographics live
              </p>
            </div>
            {bskyInt && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 size={10} />
                Connected
              </span>
            )}
          </div>

          {bskyInt ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between rounded-lg border border-slate-200/80 bg-white px-3 py-2 text-xs dark:border-white/[0.06] dark:bg-[#131720]">
                <span className="font-medium text-slate-900 dark:text-white">
                  {bskyInt.account_label}
                </span>
                {bskyInt.site_url && (
                  <a
                    href={bskyInt.site_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-[#4F6BFF] hover:underline"
                  >
                    Profile <ExternalLink size={11} />
                  </a>
                )}
              </div>
              <button
                type="button"
                disabled={disconnecting === "bluesky"}
                onClick={() => void handleDisconnect("bluesky", "Bluesky")}
                className={STUDIO_TOKENS.secondaryBtn}
              >
                {disconnecting === "bluesky" ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <Unlink size={13} />
                )}
                <span>Disconnect Bluesky</span>
              </button>
            </div>
          ) : (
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
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Bluesky Settings &rarr; Privacy &amp; Security &rarr; App Passwords (never use your main password).
              </p>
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
                <span>{bskySubmitting ? "Verifying..." : "Connect Bluesky"}</span>
              </button>
            </form>
          )}
        </div>

        {/* Meta — Facebook Page + Instagram Business */}
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-white/[0.02]">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                Facebook Page &amp; Instagram Business (Meta)
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                1 OAuth flow links both your Facebook Page and Instagram Business account
              </p>
            </div>
            {(fbInt || igInt) && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 size={10} />
                Connected
              </span>
            )}
          </div>

          <div className="space-y-2.5">
            {fbInt && (
              <div className="flex items-center justify-between rounded-lg border border-slate-200/80 bg-white px-3 py-2 text-xs dark:border-white/[0.06] dark:bg-[#131720]">
                <div>
                  <span className="font-semibold text-slate-900 dark:text-white">Facebook: </span>
                  <span className="text-slate-600 dark:text-slate-300">{fbInt.account_label}</span>
                </div>
                <button
                  type="button"
                  disabled={disconnecting === "facebook"}
                  onClick={() => void handleDisconnect("facebook", "Facebook Page")}
                  className="text-[11px] font-medium text-rose-600 hover:underline dark:text-rose-400"
                >
                  Disconnect
                </button>
              </div>
            )}
            {igInt && (
              <div className="flex items-center justify-between rounded-lg border border-slate-200/80 bg-white px-3 py-2 text-xs dark:border-white/[0.06] dark:bg-[#131720]">
                <div>
                  <span className="font-semibold text-slate-900 dark:text-white">Instagram: </span>
                  <span className="text-slate-600 dark:text-slate-300">{igInt.account_label}</span>
                </div>
                <button
                  type="button"
                  disabled={disconnecting === "instagram"}
                  onClick={() => void handleDisconnect("instagram", "Instagram")}
                  className="text-[11px] font-medium text-rose-600 hover:underline dark:text-rose-400"
                >
                  Disconnect
                </button>
              </div>
            )}
            <button
              type="button"
              disabled={connecting === "meta"}
              onClick={() => void startOAuth("meta")}
              className={fbInt && igInt ? STUDIO_TOKENS.secondaryBtn : STUDIO_TOKENS.primaryBtn}
            >
              {connecting === "meta" ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Link2 size={13} />
              )}
              <span>
                {connecting === "meta"
                  ? "Redirecting to Meta..."
                  : fbInt || igInt
                    ? "Reconnect Meta (FB + IG)"
                    : "Connect Facebook & Instagram"}
              </span>
            </button>
          </div>
        </div>

        {/* Threads */}
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-white/[0.02]">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                Threads
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Publish text posts, images &amp; videos (500-char max) with topic tags
              </p>
            </div>
            {threadsInt && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 size={10} />
                Connected
              </span>
            )}
          </div>
          {threadsInt ? (
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-xs font-medium text-slate-800 dark:text-slate-200">
                {threadsInt.account_label}
              </span>
              <button
                type="button"
                disabled={disconnecting === "threads"}
                onClick={() => void handleDisconnect("threads", "Threads")}
                className={STUDIO_TOKENS.secondaryBtn}
              >
                <Unlink size={13} />
                <span>Disconnect</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={connecting === "threads"}
              onClick={() => void startOAuth("threads")}
              className={STUDIO_TOKENS.primaryBtn}
            >
              {connecting === "threads" ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Link2 size={13} />
              )}
              <span>{connecting === "threads" ? "Redirecting..." : "Connect Threads"}</span>
            </button>
          )}
        </div>

        {/* YouTube Shorts */}
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-white/[0.02]">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                YouTube Shorts
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Upload vertical MP4 Shorts with structured description &amp; AI disclosure
              </p>
            </div>
            {ytInt && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 size={10} />
                Connected
              </span>
            )}
          </div>
          {ytInt ? (
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-xs font-medium text-slate-800 dark:text-slate-200">
                {ytInt.account_label}
              </span>
              <button
                type="button"
                disabled={disconnecting === "youtube"}
                onClick={() => void handleDisconnect("youtube", "YouTube")}
                className={STUDIO_TOKENS.secondaryBtn}
              >
                <Unlink size={13} />
                <span>Disconnect</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={connecting === "youtube"}
              onClick={() => void startOAuth("youtube")}
              className={STUDIO_TOKENS.primaryBtn}
            >
              {connecting === "youtube" ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Link2 size={13} />
              )}
              <span>{connecting === "youtube" ? "Redirecting..." : "Connect YouTube"}</span>
            </button>
          )}
        </div>

        {/* TikTok */}
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-white/[0.02]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                TikTok (Direct Post + Auto Inbox Draft Fallback)
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Publishes videos directly or delivers straight to your TikTok phone Inbox before app audit
              </p>
            </div>
            {ttInt && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 size={10} />
                Connected
              </span>
            )}
          </div>
          {ttInt ? (
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-xs font-medium text-slate-800 dark:text-slate-200">
                {ttInt.account_label}
              </span>
              <button
                type="button"
                disabled={disconnecting === "tiktok"}
                onClick={() => void handleDisconnect("tiktok", "TikTok")}
                className={STUDIO_TOKENS.secondaryBtn}
              >
                <Unlink size={13} />
                <span>Disconnect</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={connecting === "tiktok"}
              onClick={() => void startOAuth("tiktok")}
              className={STUDIO_TOKENS.primaryBtn}
            >
              {connecting === "tiktok" ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Link2 size={13} />
              )}
              <span>{connecting === "tiktok" ? "Redirecting to TikTok..." : "Connect TikTok"}</span>
            </button>
          )}
        </div>

        {/* LinkedIn */}
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-white/[0.02]">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                LinkedIn
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Publish member text posts, link cards &amp; Studio infographics natively
              </p>
            </div>
            {liInt && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 size={10} />
                Connected
              </span>
            )}
          </div>
          {liInt ? (
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-xs font-medium text-slate-800 dark:text-slate-200">
                {liInt.account_label}
              </span>
              <button
                type="button"
                disabled={disconnecting === "linkedin"}
                onClick={() => void handleDisconnect("linkedin", "LinkedIn")}
                className={STUDIO_TOKENS.secondaryBtn}
              >
                <Unlink size={13} />
                <span>Disconnect</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={connecting === "linkedin"}
              onClick={() => void startOAuth("linkedin")}
              className={STUDIO_TOKENS.primaryBtn}
            >
              {connecting === "linkedin" ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Link2 size={13} />
              )}
              <span>{connecting === "linkedin" ? "Redirecting to LinkedIn..." : "Connect LinkedIn"}</span>
            </button>
          )}
        </div>

        {/* Pinterest */}
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-white/[0.02] lg:col-span-2">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                Pinterest (API v5)
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Publish vertical 2:3 infographic Pins straight to your boards (auto-detects Production vs Sandbox)
              </p>
            </div>
            {pinInt && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 size={10} />
                Connected
              </span>
            )}
          </div>
          {pinInt ? (
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-xs font-medium text-slate-800 dark:text-slate-200">
                {pinInt.account_label}
              </span>
              <button
                type="button"
                disabled={disconnecting === "pinterest"}
                onClick={() => void handleDisconnect("pinterest", "Pinterest")}
                className={STUDIO_TOKENS.secondaryBtn}
              >
                <Unlink size={13} />
                <span>Disconnect</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={connecting === "pinterest"}
              onClick={() => void startOAuth("pinterest")}
              className={STUDIO_TOKENS.primaryBtn}
            >
              {connecting === "pinterest" ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Link2 size={13} />
              )}
              <span>{connecting === "pinterest" ? "Redirecting to Pinterest..." : "Connect Pinterest"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
