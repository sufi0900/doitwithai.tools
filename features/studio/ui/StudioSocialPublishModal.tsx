"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Crown,
  ExternalLink,
  Loader2,
  Lock,
  Send,
  Upload,
  X,
} from "lucide-react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { useStudioQuota } from "@/lib/billing/use-studio-quota";
import { SocialBrandIcon } from "../SocialBrandIcon";
import { STUDIO_TOKENS } from "./StudioPrimitives";
import type { StudioSiteIntegration } from "./StudioSiteIntegrationsPanel";

export type PublishableProvider =
  | "instagram"
  | "facebook"
  | "threads"
  | "youtube"
  | "tiktok"
  | "bluesky"
  | "linkedin"
  | "pinterest";

const PROVIDER_META: Record<
  PublishableProvider,
  { label: string; brandIcon: string; maxChars: number; needsVideo?: boolean; needsMedia?: boolean }
> = {
  bluesky: { label: "Bluesky", brandIcon: "Bluesky", maxChars: 300 },
  linkedin: { label: "LinkedIn", brandIcon: "LinkedIn", maxChars: 3000 },
  pinterest: { label: "Pinterest", brandIcon: "Pinterest", maxChars: 800, needsMedia: true },
  facebook: { label: "Facebook Page", brandIcon: "Facebook", maxChars: 5000 },
  instagram: { label: "Instagram Business", brandIcon: "Instagram", maxChars: 2200, needsMedia: true },
  threads: { label: "Threads", brandIcon: "Threads", maxChars: 500 },
  youtube: { label: "YouTube Shorts", brandIcon: "YouTube", maxChars: 5000, needsVideo: true },
  tiktok: { label: "TikTok", brandIcon: "TikTok", maxChars: 2200, needsVideo: true },
};

export function mapStudioChannelToProvider(channel: string): PublishableProvider {
  const c = channel.toLowerCase();
  if (c === "instagram") return "instagram";
  if (c === "facebook") return "facebook";
  if (c === "threads") return "threads";
  if (c === "youtube") return "youtube";
  if (c === "tiktok") return "tiktok";
  if (c === "linkedin") return "linkedin";
  if (c === "pinterest") return "pinterest";
  return "bluesky";
}

export function StudioSocialPublishModal({
  open,
  onClose,
  siteId,
  defaultChannel,
  initialCaption,
  initialTitle,
  defaultLinkUrl,
  initialImageUrl,
  initialVideoUrl,
  hasInfographic,
  renderInfographicImage,
  connectedIntegrations,
  onPublished,
}: {
  open: boolean;
  onClose: () => void;
  siteId: string;
  defaultChannel: string;
  initialCaption: string;
  initialTitle?: string;
  defaultLinkUrl?: string;
  initialImageUrl?: string;
  initialVideoUrl?: string;
  hasInfographic: boolean;
  renderInfographicImage: (format: "jpeg" | "png") => Promise<string | null>;
  connectedIntegrations: StudioSiteIntegration[];
  onPublished: (info: { provider: PublishableProvider; permalink?: string | null }) => void;
}) {
  const liveQuota = useStudioQuota();
  const [provider, setProvider] = useState<PublishableProvider>(() =>
    mapStudioChannelToProvider(defaultChannel),
  );
  const [caption, setCaption] = useState(initialCaption);
  const [title, setTitle] = useState(initialTitle || "");
  const [linkUrl, setLinkUrl] = useState(defaultLinkUrl || "");
  const [imageUrl, setImageUrl] = useState(initialImageUrl || "");
  const [videoUrl, setVideoUrl] = useState(initialVideoUrl || "");
  const [attachInfographic, setAttachInfographic] = useState(hasInfographic && !initialImageUrl);
  const [privacyStatus, setPrivacyStatus] = useState<"public" | "unlisted" | "private">("public");
  const [topicTag, setTopicTag] = useState("");
  const [containsSyntheticMedia, setContainsSyntheticMedia] = useState(true);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState(() =>
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `pub-${Date.now()}`,
  );
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    status: string;
    permalink?: string | null;
    note?: string | null;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    setProvider(mapStudioChannelToProvider(defaultChannel));
    setCaption(initialCaption);
    setTitle(initialTitle || "");
    setLinkUrl(defaultLinkUrl || "");
    setImageUrl(initialImageUrl || "");
    setVideoUrl(initialVideoUrl || "");
    setAttachInfographic(hasInfographic && !initialImageUrl);
    setIdempotencyKey(
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `pub-${Date.now()}`,
    );
    setError("");
    setResult(null);
  }, [open, defaultChannel, initialCaption, initialTitle, defaultLinkUrl, initialImageUrl, initialVideoUrl, hasInfographic]);

  if (!open) return null;

  const meta = PROVIDER_META[provider];
  const videoUnlocked =
    !liveQuota.enforcementEnabled ||
    liveQuota.isUnlimited ||
    liveQuota.policy.features.directSocialVideoPublishUnlocked;
  const maxVideoMb = liveQuota.policy.limits.directSocialMaxVideoMb || 25;
  const isLockedByVideoPlan = Boolean(meta.needsVideo && !videoUnlocked);
  const activeIntegration = connectedIntegrations.find(
    (i) => i.provider === provider && i.status === "connected",
  );
  const overLimit = caption.trim().length > meta.maxChars;

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLockedByVideoPlan) {
      setError(`Direct video publishing to ${meta.label} is available on Pro and Agency plans.`);
      return;
    }
    if (!activeIntegration) {
      setError(`${meta.label} is not connected for this website yet.`);
      return;
    }
    if (overLimit) {
      setError(`Caption exceeds ${meta.label}'s ${meta.maxChars}-character limit.`);
      return;
    }
    if (meta.needsVideo && !videoUrl.trim()) {
      setError(`${meta.label} requires a public HTTPS MP4 video URL.`);
      return;
    }

    setSubmitting(true);
    setError("");
    setResult(null);
    try {
      let imageDataUrl: string | undefined;
      const cleanImageUrl = imageUrl.trim();
      if (!cleanImageUrl && attachInfographic && !videoUrl.trim() && !meta.needsVideo) {
        // Instagram Graph API strictly requires JPEG; Bluesky stays well under 976 KB as JPEG too
        const fmt: "jpeg" | "png" =
          provider === "instagram" || provider === "bluesky" ? "jpeg" : "png";
        const rendered = await renderInfographicImage(fmt);
        if (rendered) imageDataUrl = rendered;
      }

      if (meta.needsMedia && !cleanImageUrl && !imageDataUrl && !videoUrl.trim()) {
        setError(`${meta.label} requires an uploaded visual image or video before publishing.`);
        setSubmitting(false);
        return;
      }

      const res = await authorizedWebsiteFetch("/api/studio/social/publish", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify({
          siteId,
          provider,
          caption: caption.trim(),
          ...(title.trim() ? { title: title.trim() } : {}),
          ...(linkUrl.trim() ? { linkUrl: linkUrl.trim() } : {}),
          ...(cleanImageUrl ? { imageUrl: cleanImageUrl } : {}),
          ...(!cleanImageUrl && imageDataUrl ? { imageDataUrl } : {}),
          ...(videoUrl.trim() ? { videoUrl: videoUrl.trim() } : {}),
          ...(provider === "youtube" ? { privacyStatus } : {}),
          ...(provider === "threads" && topicTag.trim() ? { topicTag: topicTag.trim() } : {}),
          containsSyntheticMedia,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        result?: {
          status: string;
          permalink?: string | null;
          note?: string | null;
        };
      };
      if (!res.ok || !data.ok || !data.result) {
        setError(data.error || `Failed to publish to ${meta.label}.`);
        return;
      }
      setResult(data.result);
      setIdempotencyKey(
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `pub-${Date.now()}`,
      );
      onPublished({ provider, permalink: data.result.permalink });
    } catch {
      setError("Network error while publishing post.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm animate-studioBackdropIn motion-reduce:animate-none"
      role="dialog"
      aria-modal="true"
      aria-label="Publish to Social Channel"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl animate-studioModalIn motion-reduce:animate-none dark:border-white/[0.1] dark:bg-[#181C26]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Publish Directly from Studio
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Send your caption &amp; visual straight to a connected channel.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/[0.06] dark:hover:text-white"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handlePublish} className="space-y-3.5">
          {/* Platform selector */}
          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                Target Platform
              </label>
              <select
                value={provider}
                onChange={(e) => {
                  setProvider(e.target.value as PublishableProvider);
                  setError("");
                  setResult(null);
                }}
                className={STUDIO_TOKENS.input}
              >
                {(Object.keys(PROVIDER_META) as PublishableProvider[]).map((key) => {
                  const isConn = connectedIntegrations.some(
                    (i) => i.provider === key && i.status === "connected",
                  );
                  return (
                    <option key={key} value={key}>
                      {PROVIDER_META[key].label} {isConn ? "✓ Connected" : "(Not connected)"}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="flex flex-col justify-end">
              {isLockedByVideoPlan ? (
                <Link
                  href="/pricing"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#5271FF]/35 bg-[#5271FF]/10 px-3 py-2 text-xs font-semibold text-[#3B5BDB] hover:bg-[#5271FF] hover:text-white dark:text-[#9CB0FF]"
                >
                  <Lock size={13} />
                  <span>Upgrade to Pro for Video Publishing</span>
                </Link>
              ) : activeIntegration ? (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  <SocialBrandIcon channel={meta.brandIcon} size={18} />
                  <span className="truncate">{activeIntegration.account_label || "Connected"}</span>
                </div>
              ) : (
                <Link
                  href="/studio/integrations"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-800 hover:bg-amber-500/20 dark:text-amber-300"
                >
                  Connect {meta.label} in Integrations &rarr;
                </Link>
              )}
            </div>
          </div>

          {/* Title for YouTube / Facebook / Bluesky / LinkedIn / Pinterest */}
          {(provider === "youtube" ||
            provider === "facebook" ||
            provider === "bluesky" ||
            provider === "linkedin" ||
            provider === "pinterest") && (
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                {provider === "youtube"
                  ? "YouTube Shorts Title (max 100 chars)"
                  : provider === "pinterest"
                    ? "Pin Title (max 100 chars)"
                    : "Optional Title"}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={provider === "youtube" || provider === "pinterest" ? 100 : 250}
                placeholder={provider === "youtube" ? "Why Generic AI Blogs Fail #Shorts" : "Post title"}
                className={STUDIO_TOKENS.input}
              />
            </div>
          )}

          {/* Caption */}
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                Caption / Description
              </label>
              <span
                className={`text-[11px] font-medium ${
                  overLimit
                    ? "text-rose-600 dark:text-rose-400"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                {caption.trim().length} / {meta.maxChars}
              </span>
            </div>
            <textarea
              rows={6}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              required
              className={`${STUDIO_TOKENS.input} font-sans text-xs leading-relaxed`}
            />
          </div>

          {/* Video URL + Direct Local MP4 Upload */}
          {provider !== "bluesky" && provider !== "linkedin" && provider !== "pinterest" && (
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  {meta.needsVideo
                    ? "Direct MP4 Video (Upload from PC or paste .mp4 URL)"
                    : "Optional MP4 Video (Publishes as Reel/Video instead of image)"}
                </label>
                <label
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                    videoUnlocked
                      ? "cursor-pointer border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
                      : "cursor-not-allowed border-slate-200/70 bg-slate-100/70 text-slate-400 dark:border-white/[0.06] dark:bg-white/[0.02]"
                  }`}
                >
                  {uploadingVideo ? (
                    <Loader2 size={12} className="animate-spin" />
                  ) : videoUnlocked ? (
                    <Upload size={12} />
                  ) : (
                    <Crown size={12} />
                  )}
                  <span>
                    {!videoUnlocked
                      ? "MP4 Upload (Pro+)"
                      : uploadingVideo
                        ? "Uploading video..."
                        : `Upload MP4 (max ${maxVideoMb} MB)`}
                  </span>
                  <input
                    type="file"
                    accept="video/mp4,video/quicktime,video/webm"
                    disabled={uploadingVideo || !videoUnlocked}
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (!file) return;
                      if (file.size > maxVideoMb * 1024 * 1024) {
                        setError(
                          `Video is ${(file.size / (1024 * 1024)).toFixed(1)} MB — your ${liveQuota.policy.label} plan supports up to ${maxVideoMb} MB per upload.`,
                        );
                        return;
                      }
                      setUploadingVideo(true);
                      setError("");
                      try {
                        const fd = new FormData();
                        fd.append("file", file);
                        const upRes = await authorizedWebsiteFetch(
                          "/api/studio/media/upload-video",
                          { method: "POST", credentials: "include", body: fd },
                        );
                        const upJson = (await upRes.json().catch(() => ({}))) as {
                          ok?: boolean;
                          publicUrl?: string;
                          error?: string;
                        };
                        if (!upRes.ok || !upJson.ok || !upJson.publicUrl) {
                          setError(upJson.error || "Could not upload video.");
                          return;
                        }
                        setVideoUrl(upJson.publicUrl);
                      } catch {
                        setError("Network error while uploading MP4.");
                      } finally {
                        setUploadingVideo(false);
                      }
                    }}
                  />
                </label>
              </div>
              <input
                type="url"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://assets.doitwithai.tools/social/video.mp4 (direct .mp4 only)"
                required={Boolean(meta.needsVideo)}
                className={STUDIO_TOKENS.input}
              />
            </div>
          )}

          {/* Infographic attachment toggle */}
          {!meta.needsVideo && hasInfographic && !videoUrl.trim() && (
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-2 text-xs text-slate-700 dark:border-white/[0.08] dark:bg-white/[0.02] dark:text-slate-200">
              <input
                type="checkbox"
                checked={attachInfographic}
                onChange={(e) => setAttachInfographic(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 text-[#4F6BFF]"
              />
              <span>
                Attach rendered Studio Infographic ({provider === "instagram" || provider === "bluesky" ? "JPEG" : "PNG"} &rarr; auto-hosted for publishing)
              </span>
            </label>
          )}

          {/* Provider-specific fields */}
          {provider === "youtube" && (
            <div className="grid gap-2 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  Visibility
                </label>
                <select
                  value={privacyStatus}
                  onChange={(e) =>
                    setPrivacyStatus(e.target.value as "public" | "unlisted" | "private")
                  }
                  className={STUDIO_TOKENS.input}
                >
                  <option value="public">Public</option>
                  <option value="unlisted">Unlisted</option>
                  <option value="private">Private</option>
                </select>
              </div>
              <label className="flex cursor-pointer items-center gap-2 self-end rounded-xl border border-slate-200/80 px-3 py-2 text-xs text-slate-700 dark:border-white/[0.08] dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={containsSyntheticMedia}
                  onChange={(e) => setContainsSyntheticMedia(e.target.checked)}
                />
                <span>AI-generated media label</span>
              </label>
            </div>
          )}

          {provider === "threads" && (
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                Optional Threads Topic Tag
              </label>
              <input
                type="text"
                value={topicTag}
                onChange={(e) => setTopicTag(e.target.value)}
                placeholder="AI SEO"
                maxLength={50}
                className={STUDIO_TOKENS.input}
              />
            </div>
          )}

          {(provider === "facebook" ||
            provider === "bluesky" ||
            provider === "linkedin" ||
            provider === "pinterest") &&
            (!attachInfographic || provider === "pinterest") &&
            !videoUrl.trim() && (
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                {provider === "pinterest"
                  ? "Destination Link URL (where Pin clicks go)"
                  : "Optional Link URL (Preview Card)"}
              </label>
              <input
                type="url"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://doitwithai.tools/studio"
                className={STUDIO_TOKENS.input}
              />
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle size={14} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {result && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-xs text-emerald-800 dark:text-emerald-200">
              <div className="flex items-center justify-between gap-2 font-semibold">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={14} />
                  {result.status === "sent_to_inbox"
                    ? "Delivered to TikTok App Inbox!"
                    : `Published to ${meta.label}!`}
                </span>
                {result.permalink && (
                  <a
                    href={result.permalink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#3B5BDB] underline dark:text-[#9CB0FF]"
                  >
                    View Post <ExternalLink size={12} />
                  </a>
                )}
              </div>
              {result.note && <p className="mt-1 text-[11px] opacity-90">{result.note}</p>}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className={STUDIO_TOKENS.secondaryBtn}
            >
              Close
            </button>
            <button
              type="submit"
              disabled={submitting || !activeIntegration || overLimit || isLockedByVideoPlan}
              className={`${STUDIO_TOKENS.primaryBtn} disabled:opacity-50`}
            >
              {submitting ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Send size={13} />
              )}
              <span>{submitting ? "Publishing..." : `Publish to ${meta.label}`}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
