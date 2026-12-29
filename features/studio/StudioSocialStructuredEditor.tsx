"use client";

/**
 * Platform-Native Structured Social & Video Workbench (Phase 5 & 6)
 * File: features/studio/StudioSocialStructuredEditor.tsx
 *
 * Replaces the single generic caption box with tailored 2026 structured fields,
 * 3-angle variation switchers, live char/hashtag meters, and 1-click AI generation
 * for all 10 social/video channels:
 *   LinkedIn, Facebook, Instagram, X, Threads, Pinterest,
 *   Reddit, Quora, YouTube (Full Package), and TikTok.
 */

import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { invalidateStudioQuotaCache } from "@/lib/billing/use-studio-quota";
import React, { useEffect, useState } from "react";
import {
  Check,
  Copy,
  Film,
  Hash,
  Loader2,
  MessageSquare,
  RefreshCw,
  Sparkles,
  Tag,
} from "lucide-react";
import {
  PLATFORM_RULE_SPECS,
  formatStructuredPayloadToText,
  type FacebookPlatformPayload,
  type InstagramPlatformPayload,
  type LinkedInPlatformPayload,
  type PinterestPlatformPayload,
  type QuoraPlatformPayload,
  type RedditPlatformPayload,
  type StructuredSocialPayload,
  type StudioSocialPlatformKey,
  type ThreadsPlatformPayload,
  type TikTokPlatformPayload,
  type XPlatformPayload,
  type YouTubePlatformPayload,
} from "@/lib/studio/social-prompts";
import { buildDeterministicFallback } from "@/lib/studio/social-deterministic";
import {
  loadStructuredSocialRecord,
  saveStructuredSocialRecord,
} from "@/lib/studio/structured-social-store";
import type { StudioSocialCampaignSource } from "@/lib/studio/social-infographic-bridge";
import { STUDIO_TOKENS } from "./ui";

export interface StudioSocialStructuredEditorProps {
  channel: Exclude<StudioSocialPlatformKey, "Email">;
  source: StudioSocialCampaignSource;
  brandName?: string;
  onSyncCaptionText: (nextText: string) => void;
  onApplyVisualOverlay?: (headline: string, subheadline?: string) => void;
  onPayloadChange?: (payload: StructuredSocialPayload | null) => void;
}

export default function StudioSocialStructuredEditor({
  channel,
  source,
  brandName,
  onSyncCaptionText,
  onApplyVisualOverlay,
  onPayloadChange,
}: StudioSocialStructuredEditorProps) {
  const [payload, setPayload] = useState<StructuredSocialPayload | null>(null);
  const [dataSource, setDataSource] = useState<
    "ai" | "deterministic-fallback" | "manual" | null
  >(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [angleNote, setAngleNote] = useState("");
  const [activeVarIdx, setActiveVarIdx] = useState(0);
  const [subTab, setSubTab] = useState<string>("primary");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const ruleSpec = PLATFORM_RULE_SPECS[channel];

  useEffect(() => {
    setActiveVarIdx(0);
    setSubTab("primary");
    setError("");
    const saved = loadStructuredSocialRecord(source.id, channel, source.siteId);
    if (saved && saved.payload.platform === channel) {
      setPayload(saved.payload);
      setDataSource(saved.source);
      onSyncCaptionText(formatStructuredPayloadToText(saved.payload, 0));
      onPayloadChange?.(saved.payload);
    } else {
      // Instant 0ms ready-to-edit draft built from the article — no blocking spinner!
      // Users can edit/copy/publish immediately and click "Enhance with AI" whenever they want.
      const sectionHeadings = (source.project.sections || [])
        .map((s) => s.h2Text?.trim())
        .filter((h): h is string => Boolean(h))
        .slice(0, 10);
      const summary =
        source.project.metaPack?.aeoDirectAnswer50Words?.trim() ||
        source.project.metaPack?.metaDescription?.trim() ||
        source.project.sections?.[0]?.bodyMarkdown?.slice(0, 500) ||
        "";
      const keyTakeaways = (source.project.metaPack?.tldrBullets || []).slice(0, 6);

      const instant = buildDeterministicFallback(channel, {
        title: source.title,
        primaryKeyword: source.primaryKeyword || undefined,
        summary: summary || undefined,
        keyTakeaways: keyTakeaways.length > 0 ? keyTakeaways : undefined,
        sectionHeadings: sectionHeadings.length > 0 ? sectionHeadings : undefined,
        canonicalUrl: source.project.metaPack?.canonicalUrl || source.siteUrl || undefined,
        brandName: brandName || source.project.authorName || undefined,
      });

      setPayload(instant);
      setDataSource("deterministic-fallback");
      saveStructuredSocialRecord(
        source.id,
        channel,
        instant,
        "deterministic-fallback",
        source.siteId,
      );
      onSyncCaptionText(formatStructuredPayloadToText(instant, 0));
      onPayloadChange?.(instant);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source.id, channel]);

  const copyText = (key: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(
        () => setCopiedKey((prev) => (prev === key ? null : prev)),
        1800,
      );
    }
  };

  const updatePayload = (
    next: StructuredSocialPayload,
    varIndex = activeVarIdx,
  ) => {
    setPayload(next);
    setDataSource("manual");
    saveStructuredSocialRecord(source.id, channel, next, "manual", source.siteId);
    onSyncCaptionText(formatStructuredPayloadToText(next, varIndex));
    onPayloadChange?.(next);
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setError("");
    try {
      const sectionHeadings = (source.project.sections || [])
        .map((s) => s.h2Text?.trim())
        .filter((h): h is string => Boolean(h))
        .slice(0, 10);

      const summary =
        source.project.metaPack?.aeoDirectAnswer50Words?.trim() ||
        source.project.metaPack?.metaDescription?.trim() ||
        source.project.sections?.[0]?.bodyMarkdown?.slice(0, 500) ||
        "";

      const keyTakeaways = (source.project.metaPack?.tldrBullets || []).slice(
        0,
        6,
      );

      const res = await authorizedWebsiteFetch("/api/studio/social-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: channel,
          title: source.title,
          primaryKeyword: source.primaryKeyword || undefined,
          summary: summary || undefined,
          keyTakeaways: keyTakeaways.length > 0 ? keyTakeaways : undefined,
          sectionHeadings:
            sectionHeadings.length > 0 ? sectionHeadings : undefined,
          canonicalUrl:
            source.project.metaPack?.canonicalUrl || source.siteUrl || undefined,
          brandName: brandName || source.project.authorName || undefined,
          angleNote: angleNote.trim() || undefined,
        }),
      });

      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        source?: "ai" | "deterministic-fallback";
        payload?: StructuredSocialPayload;
        legacyText?: string;
      };

      if (!res.ok || !json.payload) {
        invalidateStudioQuotaCache();
        throw new Error(
          json.error || `Failed to generate ${channel} distribution pack.`,
        );
      }
      invalidateStudioQuotaCache();

      setPayload(json.payload);
      setDataSource(json.source || "ai");
      setActiveVarIdx(0);
      saveStructuredSocialRecord(
        source.id,
        channel,
        json.payload,
        json.source || "ai",
        source.siteId,
      );
      onSyncCaptionText(
        json.legacyText || formatStructuredPayloadToText(json.payload, 0),
      );
      onPayloadChange?.(json.payload);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not generate platform-native pack.",
      );
    } finally {
      setGenerating(false);
    }
  };

  const CopyBtn = ({
    id,
    text,
    label = "Copy",
  }: {
    id: string;
    text: string;
    label?: string;
  }) => (
    <button
      type="button"
      onClick={() => copyText(id, text)}
      className={STUDIO_TOKENS.secondaryBtn}
    >
      {copiedKey === id ? (
        <>
          <Check size={11} />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy size={11} />
          <span>{label}</span>
        </>
      )}
    </button>
  );

  // --------------------------------------------------------------------------
  // RENDERERS PER PLATFORM
  // --------------------------------------------------------------------------

  const renderFeedPlatform = (
    data:
      | LinkedInPlatformPayload
      | FacebookPlatformPayload
      | InstagramPlatformPayload
      | ThreadsPlatformPayload,
  ) => {
    const variations = data.variations || [];
    const current = variations[activeVarIdx] || variations[0];
    if (!current) return null;

    const updateCurrentVar = (patch: Partial<typeof current>) => {
      const nextVars = variations.map((v, idx) =>
        idx === activeVarIdx ? { ...v, ...patch } : v,
      );
      updatePayload({ ...data, variations: nextVars } as StructuredSocialPayload);
    };

    const charCount = current.fullText.length;
    const overLimit = charCount > ruleSpec.safeCharLimit;

    return (
      <div className="space-y-4">
        {/* Optional Sub-Tabs for LinkedIn */}
        {data.platform === "LinkedIn" && (
          <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-2.5 dark:border-white/[0.08]">
            {[
              { id: "primary", label: `Post Variations (${variations.length})` },
              {
                id: "carousel",
                label: `Carousel Deck (${data.carouselSlides.length} Slides)`,
              },
              { id: "video-comment", label: "Video Caption & 1st Comment" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  subTab === t.id
                    ? "bg-[#3B5BDB] text-white"
                    : "border border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900 dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-300"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}

        {subTab === "primary" && (
          <>
            {/* 3-Angle Variation Switcher */}
            <div className="flex flex-wrap items-center gap-1.5">
              {variations.map((v, i) => {
                const active = i === activeVarIdx;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setActiveVarIdx(i);
                      onSyncCaptionText(formatStructuredPayloadToText(data, i));
                    }}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                      active
                        ? "border-[#3B5BDB] bg-[#3B5BDB]/10 text-[#3B5BDB] dark:border-[#4F6BFF] dark:bg-[#4F6BFF]/15 dark:text-white"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-300"
                    }`}
                  >
                    {active && <Check size={11} />}
                    <span>
                      Option {i + 1}: {v.angleLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Full Formatted Post Editor */}
            <div>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {data.platform} Formatted Post ({current.angleLabel})
                </span>
                <div className="flex items-center gap-2">
                  <span
                    className={`tabular-nums text-[11px] font-medium ${
                      overLimit
                        ? "text-amber-500"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {charCount} / {ruleSpec.safeCharLimit} chars
                  </span>
                  <CopyBtn
                    id={`feed-${data.platform}-${activeVarIdx}`}
                    text={current.fullText}
                    label="Copy Post"
                  />
                </div>
              </div>
              <textarea
                rows={11}
                value={current.fullText}
                onChange={(e) => updateCurrentVar({ fullText: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-900 focus:border-[#3B5BDB] focus:outline-none dark:border-white/10 dark:bg-[#14171D] dark:text-slate-100"
              />
            </div>

            {/* Platform-Specific Companion Fields */}
            {data.platform === "Facebook" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-[#14171D]">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      First-Comment Link (Algorithm Safe)
                    </span>
                    <CopyBtn
                      id="fb-first-comment"
                      text={data.firstCommentLink}
                    />
                  </div>
                  <input
                    type="text"
                    value={data.firstCommentLink}
                    onChange={(e) =>
                      updatePayload({
                        ...data,
                        firstCommentLink: e.target.value,
                      })
                    }
                    className={STUDIO_TOKENS.input}
                  />
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-[#14171D]">
                  <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Visual / Comparison Card Idea
                  </span>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {data.visualCardIdea}
                  </p>
                </div>
              </div>
            )}

            {data.platform === "Instagram" && (
              <div className="space-y-2.5 rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-[#14171D]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    <Hash size={12} /> Niche Hashtags ({current.hashtags.length}
                    /5 max)
                  </span>
                  <CopyBtn
                    id="ig-tags"
                    text={current.hashtags.join(" ")}
                    label="Copy Tags"
                  />
                </div>
                <p className="text-xs font-medium text-[#3B5BDB] dark:text-[#8CA3FF]">
                  {current.hashtags.join(" ") || "No hashtags"}
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                      SEO Alt Text
                    </span>
                    <input
                      type="text"
                      value={data.altText}
                      onChange={(e) =>
                        updatePayload({ ...data, altText: e.target.value })
                      }
                      className={`${STUDIO_TOKENS.input} mt-1`}
                    />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                      DM Share Trigger Prompt
                    </span>
                    <input
                      type="text"
                      value={data.dmSharePrompt}
                      onChange={(e) =>
                        updatePayload({
                          ...data,
                          dmSharePrompt: e.target.value,
                        })
                      }
                      className={`${STUDIO_TOKENS.input} mt-1`}
                    />
                  </div>
                </div>
              </div>
            )}

            {data.platform === "Threads" && (
              <div className="space-y-2.5 rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-[#14171D]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    <Tag size={12} /> Threads Topic Tag (Use 1 — no #hashtags)
                  </span>
                  <span className="rounded-md bg-[#3B5BDB]/10 px-2 py-0.5 text-xs font-semibold text-[#3B5BDB] dark:bg-[#4F6BFF]/15 dark:text-[#8CA3FF]">
                    {data.topicTag}
                  </span>
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                      90-Second Self-Reply Follow-Up (Boosts Velocity)
                    </span>
                    <CopyBtn
                      id="threads-reply"
                      text={data.selfReplyFollowUp}
                      label="Copy Reply"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={data.selfReplyFollowUp}
                    onChange={(e) =>
                      updatePayload({
                        ...data,
                        selfReplyFollowUp: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-900 dark:border-white/10 dark:bg-[#181C24] dark:text-slate-100"
                  />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Visual Cue: {data.visualPairingCue}
                </p>
              </div>
            )}
          </>
        )}

        {data.platform === "LinkedIn" && subTab === "carousel" && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                LinkedIn Multi-Slide Carousel Copy
              </span>
              <CopyBtn
                id="li-carousel-all"
                text={data.carouselSlides
                  .map(
                    (s) =>
                      `Slide ${s.slideNumber}: ${s.headline}\n${s.body}`,
                  )
                  .join("\n\n")}
                label="Copy All Slides"
              />
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {data.carouselSlides.map((slide, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 text-xs dark:border-white/[0.08] dark:bg-[#14171D]"
                >
                  <span className="text-[10px] font-bold uppercase text-[#3B5BDB] dark:text-[#8CA3FF]">
                    Slide {slide.slideNumber}
                  </span>
                  <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                    {slide.headline}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                    {slide.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {data.platform === "LinkedIn" && subTab === "video-comment" && (
          <div className="space-y-3">
            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Native Video Walkthrough Caption
                </span>
                <CopyBtn
                  id="li-video"
                  text={data.nativeVideoCaption}
                  label="Copy"
                />
              </div>
              <textarea
                rows={6}
                value={data.nativeVideoCaption}
                onChange={(e) =>
                  updatePayload({
                    ...data,
                    nativeVideoCaption: e.target.value,
                  })
                }
                className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs dark:border-white/10 dark:bg-[#14171D] dark:text-slate-100"
              />
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  First Comment (Link Placement)
                </span>
                <CopyBtn
                  id="li-first-comment"
                  text={data.firstComment}
                  label="Copy"
                />
              </div>
              <input
                type="text"
                value={data.firstComment}
                onChange={(e) =>
                  updatePayload({ ...data, firstComment: e.target.value })
                }
                className={STUDIO_TOKENS.input}
              />
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderXPlatform = (data: XPlatformPayload) => (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-2.5 dark:border-white/[0.08]">
        {[
          { id: "primary", label: `Thread (${data.threadPosts.length} Posts)` },
          {
            id: "standalone",
            label: `Single Posts (${data.standalonePosts.length})`,
          },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
              subTab === t.id
                ? "bg-[#3B5BDB] text-white"
                : "border border-slate-200 bg-slate-50 text-slate-600 dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-300"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === "primary" ? (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Connected X Thread (≤280 chars per post)
            </span>
            <CopyBtn
              id="x-thread-all"
              text={data.threadPosts.join("\n\n---\n\n")}
              label="Copy Full Thread"
            />
          </div>
          {data.threadPosts.map((tweet, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 dark:border-white/[0.08] dark:bg-[#14171D]"
            >
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[#3B5BDB] dark:text-[#8CA3FF]">
                  Post {idx + 1}/{data.threadPosts.length}
                </span>
                <div className="flex items-center gap-2">
                  <span
                    className={`tabular-nums font-mono ${
                      tweet.length <= 280 ? "text-emerald-500" : "text-amber-500"
                    }`}
                  >
                    {tweet.length}/280
                  </span>
                  <CopyBtn id={`x-tweet-${idx}`} text={tweet} />
                </div>
              </div>
              <textarea
                rows={3}
                value={tweet}
                onChange={(e) => {
                  const next = data.threadPosts.map((p, i) =>
                    i === idx ? e.target.value : p,
                  );
                  updatePayload({ ...data, threadPosts: next });
                }}
                className="w-full rounded-md border border-slate-200 bg-white p-2 text-xs text-slate-900 dark:border-white/10 dark:bg-[#181C24] dark:text-slate-100"
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2.5">
          {data.standalonePosts.map((post, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-[#14171D]"
            >
              <div className="mb-1 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {post.angleLabel} ({post.fullText.length}/280)
                </span>
                <CopyBtn id={`x-single-${idx}`} text={post.fullText} />
              </div>
              <textarea
                rows={3}
                value={post.fullText}
                onChange={(e) => {
                  const next = data.standalonePosts.map((p, i) =>
                    i === idx ? { ...p, fullText: e.target.value } : p,
                  );
                  updatePayload({ ...data, standalonePosts: next });
                }}
                className="w-full rounded-md border border-slate-200 bg-white p-2 text-xs text-slate-900 dark:border-white/10 dark:bg-[#181C24] dark:text-slate-100"
              />
            </div>
          ))}
        </div>
      )}

      {/* Reply Link Post */}
      <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-[#14171D]">
        <div className="mb-1 flex items-center justify-between">
          <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
            Final Reply Link Post (Avoids Main-Tweet Link Penalty)
          </span>
          <CopyBtn id="x-reply-link" text={data.replyLinkPost} />
        </div>
        <input
          type="text"
          value={data.replyLinkPost}
          onChange={(e) =>
            updatePayload({ ...data, replyLinkPost: e.target.value })
          }
          className={STUDIO_TOKENS.input}
        />
      </div>
    </div>
  );

  const renderPinterestPlatform = (data: PinterestPlatformPayload) => {
    const vars = data.variations || [];
    const pin = vars[activeVarIdx] || vars[0];
    if (!pin) return null;

    const patchPin = (patch: Partial<typeof pin>) => {
      const next = vars.map((v, i) =>
        i === activeVarIdx ? { ...v, ...patch } : v,
      );
      updatePayload({ ...data, variations: next });
    };

    return (
      <div className="space-y-3.5">
        {/* Pin Variation Switcher */}
        <div className="flex flex-wrap gap-1.5">
          {vars.map((v, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setActiveVarIdx(i);
                onSyncCaptionText(formatStructuredPayloadToText(data, i));
              }}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                i === activeVarIdx
                  ? "border-[#3B5BDB] bg-[#3B5BDB]/10 text-[#3B5BDB] dark:border-[#4F6BFF] dark:bg-[#4F6BFF]/15 dark:text-white"
                  : "border-slate-200 bg-slate-50 text-slate-700 dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-300"
              }`}
            >
              Pin {i + 1}: {v.angleLabel}
            </button>
          ))}
        </div>

        {/* Pin Title */}
        <div>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Pin Title (40–100 chars · Keyword-First)
            </span>
            <div className="flex items-center gap-2">
              <span
                className={`tabular-nums text-[11px] ${
                  pin.pinTitle.length <= 100
                    ? "text-emerald-500"
                    : "text-amber-500"
                }`}
              >
                {pin.pinTitle.length}/100
              </span>
              <CopyBtn id="pin-title" text={pin.pinTitle} />
            </div>
          </div>
          <input
            type="text"
            value={pin.pinTitle}
            onChange={(e) => patchPin({ pinTitle: e.target.value })}
            className={`${STUDIO_TOKENS.input} font-semibold`}
          />
        </div>

        {/* Pin Description */}
        <div>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Pin SEO Description (150–500 chars)
            </span>
            <div className="flex items-center gap-2">
              <span
                className={`tabular-nums text-[11px] ${
                  pin.pinDescription.length <= 500
                    ? "text-emerald-500"
                    : "text-amber-500"
                }`}
              >
                {pin.pinDescription.length}/500
              </span>
              <CopyBtn id="pin-desc" text={pin.pinDescription} />
            </div>
          </div>
          <textarea
            rows={4}
            value={pin.pinDescription}
            onChange={(e) => patchPin({ pinDescription: e.target.value })}
            className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs leading-relaxed text-slate-900 dark:border-white/10 dark:bg-[#14171D] dark:text-slate-100"
          />
        </div>

        {/* Board & Alt Text */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Target Board Name
              </span>
              <CopyBtn id="pin-board" text={pin.boardName} />
            </div>
            <input
              type="text"
              value={pin.boardName}
              onChange={(e) => patchPin({ boardName: e.target.value })}
              className={STUDIO_TOKENS.input}
            />
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Alt Text ({pin.altText.length}/125)
              </span>
              <CopyBtn id="pin-alt" text={pin.altText} />
            </div>
            <input
              type="text"
              value={pin.altText}
              onChange={(e) => patchPin({ altText: e.target.value })}
              className={STUDIO_TOKENS.input}
            />
          </div>
        </div>

        {/* Tags */}
        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-[#14171D]">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
              Tagged Topics / Keywords
            </span>
            <CopyBtn
              id="pin-tags"
              text={pin.tags.join(", ")}
              label="Copy Tags"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {pin.tags.map((tag, i) => (
              <span
                key={i}
                className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-white/10 dark:bg-[#181C24] dark:text-slate-200"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* 2:3 Visual Overlay Copy */}
        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-[#14171D]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
              2:3 Vertical Pin Overlay Copy
            </span>
            {onApplyVisualOverlay && (
              <button
                type="button"
                onClick={() =>
                  onApplyVisualOverlay(
                    pin.visualOverlay.mainHeadline,
                    pin.visualOverlay.bulletPoints.join(" · "),
                  )
                }
                className={STUDIO_TOKENS.secondaryBtn}
              >
                <Sparkles size={11} />
                <span>Apply to Pin Canvas</span>
              </button>
            )}
          </div>
          <p className="mt-1.5 text-[11px] uppercase tracking-wider text-slate-500">
            {pin.visualOverlay.topKicker}
          </p>
          <p className="text-xs font-bold text-slate-900 dark:text-white">
            {pin.visualOverlay.mainHeadline}
          </p>
          <ul className="mt-1 space-y-0.5 text-[11px] text-slate-600 dark:text-slate-400">
            {pin.visualOverlay.bulletPoints.map((pt, i) => (
              <li key={i}>{pt}</li>
            ))}
          </ul>
        </div>
      </div>
    );
  };

  const renderRedditPlatform = (data: RedditPlatformPayload) => {
    const vars = data.variations || [];
    const post = vars[activeVarIdx] || vars[0];
    if (!post) return null;

    const patchPost = (patch: Partial<typeof post>) => {
      const next = vars.map((v, i) =>
        i === activeVarIdx ? { ...v, ...patch } : v,
      );
      updatePayload({ ...data, variations: next });
    };

    return (
      <div className="space-y-3.5">
        <div className="flex flex-wrap gap-1.5">
          {vars.map((v, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setActiveVarIdx(i);
                onSyncCaptionText(formatStructuredPayloadToText(data, i));
              }}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                i === activeVarIdx
                  ? "border-[#3B5BDB] bg-[#3B5BDB]/10 text-[#3B5BDB] dark:border-[#4F6BFF] dark:bg-[#4F6BFF]/15 dark:text-white"
                  : "border-slate-200 bg-slate-50 text-slate-700 dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-300"
              }`}
            >
              Option {i + 1}: {v.angleLabel}
            </button>
          ))}
        </div>

        {/* Subreddits & Flair */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="font-semibold text-slate-600 dark:text-slate-400">
            Target Subreddits:
          </span>
          {post.targetSubreddits.map((sub, i) => (
            <span
              key={i}
              className="rounded-md border border-orange-500/30 bg-orange-500/10 px-2 py-0.5 text-[11px] font-semibold text-orange-600 dark:text-orange-300"
            >
              {sub}
            </span>
          ))}
          {post.suggestedFlair && (
            <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
              Flair: {post.suggestedFlair}
            </span>
          )}
        </div>

        {/* Post Title */}
        <div>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Reddit Post Title (Non-Promotional)
            </span>
            <CopyBtn id="reddit-title" text={post.postTitle} label="Copy Title" />
          </div>
          <input
            type="text"
            value={post.postTitle}
            onChange={(e) => patchPost({ postTitle: e.target.value })}
            className={`${STUDIO_TOKENS.input} font-semibold`}
          />
        </div>

        {/* TL;DR + Body */}
        <div>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Post Body (Zero Hashtags · First-Person Value)
            </span>
            <CopyBtn
              id="reddit-body"
              text={`TL;DR: ${post.tldr}\n\n${post.body}\n\n${post.discussionQuestion}`}
              label="Copy Full Body"
            />
          </div>
          <textarea
            rows={9}
            value={post.body}
            onChange={(e) => patchPost({ body: e.target.value })}
            className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs leading-relaxed text-slate-900 dark:border-white/10 dark:bg-[#14171D] dark:text-slate-100"
          />
        </div>

        {/* Discussion Question + Soft Link Comment */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
              Closing Discussion Question
            </span>
            <input
              type="text"
              value={post.discussionQuestion}
              onChange={(e) => patchPost({ discussionQuestion: e.target.value })}
              className={`${STUDIO_TOKENS.input} mt-1`}
            />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                Optional Soft-Link Follow-Up Comment
              </span>
              <CopyBtn id="reddit-soft-comment" text={post.softLinkComment} />
            </div>
            <input
              type="text"
              value={post.softLinkComment}
              onChange={(e) => patchPost({ softLinkComment: e.target.value })}
              className={`${STUDIO_TOKENS.input} mt-1`}
            />
          </div>
        </div>
      </div>
    );
  };

  const renderQuoraPlatform = (data: QuoraPlatformPayload) => {
    const vars = data.variations || [];
    const ans = vars[activeVarIdx] || vars[0];
    if (!ans) return null;

    const patchAns = (patch: Partial<typeof ans>) => {
      const next = vars.map((v, i) =>
        i === activeVarIdx ? { ...v, ...patch } : v,
      );
      updatePayload({ ...data, variations: next });
    };

    const fullQuora = `${ans.directAnswerLead}\n\n${ans.structuredBody}\n\n${ans.softResourceMention}`;

    return (
      <div className="space-y-3.5">
        <div className="flex flex-wrap gap-1.5">
          {vars.map((v, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setActiveVarIdx(i);
                onSyncCaptionText(formatStructuredPayloadToText(data, i));
              }}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                i === activeVarIdx
                  ? "border-[#3B5BDB] bg-[#3B5BDB]/10 text-[#3B5BDB] dark:border-[#4F6BFF] dark:bg-[#4F6BFF]/15 dark:text-white"
                  : "border-slate-200 bg-slate-50 text-slate-700 dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-300"
              }`}
            >
              Angle {i + 1}: {v.angleLabel}
            </button>
          ))}
        </div>

        <div>
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Target Quora Question
          </span>
          <input
            type="text"
            value={ans.targetQuestion}
            onChange={(e) => patchAns({ targetQuestion: e.target.value })}
            className={`${STUDIO_TOKENS.input} mt-1 font-semibold`}
          />
        </div>

        <div>
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            2-Sentence Direct Answer Lead
          </span>
          <textarea
            rows={2}
            value={ans.directAnswerLead}
            onChange={(e) => patchAns({ directAnswerLead: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs dark:border-white/10 dark:bg-[#14171D] dark:text-slate-100"
          />
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Structured Proof Body (Zero Hashtags)
            </span>
            <CopyBtn id="quora-full" text={fullQuora} label="Copy Full Answer" />
          </div>
          <textarea
            rows={8}
            value={ans.structuredBody}
            onChange={(e) => patchAns({ structuredBody: e.target.value })}
            className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs leading-relaxed dark:border-white/10 dark:bg-[#14171D] dark:text-slate-100"
          />
        </div>

        <div>
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Soft Resource Mention
          </span>
          <input
            type="text"
            value={ans.softResourceMention}
            onChange={(e) => patchAns({ softResourceMention: e.target.value })}
            className={`${STUDIO_TOKENS.input} mt-1`}
          />
        </div>
      </div>
    );
  };

  const renderYouTubePlatform = (data: YouTubePlatformPayload) => {
    const fullLongScript = [
      `[0:00 Hook]\n${data.longFormScript.hook0to30s}`,
      ...data.longFormScript.chapters.map(
        (c) =>
          `\n[${c.timestamp}] ${c.heading}\nVisual Cue: ${c.visualCue}\n${c.spokenScript}`,
      ),
      `\n[Recap & CTA]\n${data.longFormScript.recapAndCta}`,
    ].join("\n");

    const fullShortsScript = [
      `[0-3s Hook]\n${data.shortFormScript.hook0to3s}`,
      ...data.shortFormScript.beats.map((b, i) => `\n[Beat ${i + 1}]\n${b}`),
      `\n[Loop CTA]\n${data.shortFormScript.loopCta}`,
    ].join("\n");

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-2.5 dark:border-white/[0.08]">
          {[
            {
              id: "primary",
              label: `Long-Form Script (${data.longFormScript.estimatedDuration})`,
            },
            { id: "shorts", label: "Shorts Script (45–60s)" },
            { id: "seo", label: "Titles, Description & SEO" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                subTab === t.id
                  ? "bg-[#3B5BDB] text-white"
                  : "border border-slate-200 bg-slate-50 text-slate-600 dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-300"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {subTab === "primary" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <Film size={13} /> Long-Form Script with Chapters &amp; Visual Cues
              </span>
              <CopyBtn
                id="yt-long-script"
                text={fullLongScript}
                label="Copy Full Script"
              />
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-[#14171D]">
              <span className="text-[11px] font-bold uppercase text-rose-500">
                0:00–0:30 Hook (Pattern Interrupt)
              </span>
              <textarea
                rows={3}
                value={data.longFormScript.hook0to30s}
                onChange={(e) =>
                  updatePayload({
                    ...data,
                    longFormScript: {
                      ...data.longFormScript,
                      hook0to30s: e.target.value,
                    },
                  })
                }
                className="mt-1 w-full rounded-md border border-slate-200 bg-white p-2 text-xs dark:border-white/10 dark:bg-[#181C24] dark:text-slate-100"
              />
            </div>

            <div className="space-y-2.5">
              {data.longFormScript.chapters.map((ch, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-[#14171D]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      [{ch.timestamp}] {ch.heading}
                    </span>
                    <span className="text-[11px] text-[#3B5BDB] dark:text-[#8CA3FF]">
                      Visual: {ch.visualCue}
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={ch.spokenScript}
                    onChange={(e) => {
                      const nextChapters = data.longFormScript.chapters.map(
                        (item, i) =>
                          i === idx
                            ? { ...item, spokenScript: e.target.value }
                            : item,
                      );
                      updatePayload({
                        ...data,
                        longFormScript: {
                          ...data.longFormScript,
                          chapters: nextChapters,
                        },
                      });
                    }}
                    className="mt-1.5 w-full rounded-md border border-slate-200 bg-white p-2 text-xs leading-relaxed dark:border-white/10 dark:bg-[#181C24] dark:text-slate-100"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {subTab === "shorts" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                YouTube Shorts / Reels 45–60s Script
              </span>
              <CopyBtn
                id="yt-shorts-script"
                text={fullShortsScript}
                label="Copy Shorts Script"
              />
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-[#14171D]">
              <span className="text-[11px] font-bold uppercase text-rose-500">
                0–3s Hook
              </span>
              <p className="mt-1 text-xs font-semibold text-slate-900 dark:text-white">
                {data.shortFormScript.hook0to3s}
              </p>
            </div>
            <div className="space-y-2">
              {data.shortFormScript.beats.map((beat, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs dark:border-white/10 dark:bg-[#14171D] dark:text-slate-200"
                >
                  <strong className="text-[#3B5BDB] dark:text-[#8CA3FF]">
                    Beat {idx + 1}:
                  </strong>{" "}
                  {beat}
                </div>
              ))}
            </div>
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-300">
              <strong>Loop / CTA:</strong> {data.shortFormScript.loopCta}
            </div>
          </div>
        )}

        {subTab === "seo" && (
          <div className="space-y-3.5">
            {/* 3 A/B Testable Titles */}
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                3 A/B-Testable YouTube Titles (&lt;70 chars)
              </span>
              {data.abTitles.map((t, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs dark:border-white/[0.08] dark:bg-[#14171D]"
                >
                  <span className="min-w-0 flex-1 font-medium text-slate-900 dark:text-white">
                    #{i + 1} {t}{" "}
                    <span className="text-[10px] text-slate-400">
                      ({t.length}c)
                    </span>
                  </span>
                  <CopyBtn id={`yt-title-${i}`} text={t} />
                </div>
              ))}
            </div>

            {/* Full Studio Description */}
            <div>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  YouTube Studio Description (Hook + IN THIS VIDEO + Chapters +
                  Links)
                </span>
                <CopyBtn
                  id="yt-desc"
                  text={data.description.compiledText}
                  label="Copy Description"
                />
              </div>
              <textarea
                rows={10}
                value={data.description.compiledText}
                onChange={(e) =>
                  updatePayload({
                    ...data,
                    description: {
                      ...data.description,
                      compiledText: e.target.value,
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-200 bg-white p-2.5 font-mono text-xs leading-relaxed dark:border-white/10 dark:bg-[#14171D] dark:text-slate-100"
              />
            </div>

            {/* Thumbnail + Tags + Pinned Comment */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-[#14171D]">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Thumbnail Concept
                  </span>
                  {onApplyVisualOverlay && (
                    <button
                      type="button"
                      onClick={() =>
                        onApplyVisualOverlay(
                          data.thumbnailConcept.boldTextOverlay,
                          data.abTitles[0],
                        )
                      }
                      className={STUDIO_TOKENS.secondaryBtn}
                    >
                      Apply Text
                    </button>
                  )}
                </div>
                <p className="mt-1 text-xs font-bold text-slate-900 dark:text-white">
                  {data.thumbnailConcept.boldTextOverlay}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {data.thumbnailConcept.visualLayoutCue}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-[#14171D]">
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    YouTube SEO Tags ({data.tags.length})
                  </span>
                  <CopyBtn
                    id="yt-tags"
                    text={data.tags.join(", ")}
                    label="Copy Tags"
                  />
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                  {data.tags.join(", ")}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-[#14171D]">
              <div className="mb-1 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  <MessageSquare size={12} /> Pinned Comment
                </span>
                <CopyBtn id="yt-pinned" text={data.pinnedComment} />
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-200">
                {data.pinnedComment}
              </p>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderTikTokPlatform = (data: TikTokPlatformPayload) => {
    const fullScript = data.script30to60s
      .map(
        (b) =>
          `[${b.timeRange}] Shot: ${b.shotCue}\nOn-Screen: ${b.onScreenText}\nSpoken: ${b.spokenLine}`,
      )
      .join("\n\n");

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-2.5 dark:border-white/[0.08]">
          {[
            { id: "primary", label: "30–60s Shootable Script" },
            {
              id: "hooks",
              label: `3 Hook Variants (${data.hookVariants.length})`,
            },
            { id: "caption", label: "SEO Caption, Hashtags & Sound" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                subTab === t.id
                  ? "bg-[#3B5BDB] text-white"
                  : "border border-slate-200 bg-slate-50 text-slate-600 dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-300"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {subTab === "primary" && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Beat-by-Beat TikTok Script (Spoken + On-Screen Text + Shot)
              </span>
              <CopyBtn
                id="tt-script"
                text={fullScript}
                label="Copy Full Script"
              />
            </div>
            {data.script30to60s.map((beat, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-white/[0.08] dark:bg-[#14171D]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded bg-rose-500/15 px-2 py-0.5 font-mono text-[11px] font-bold text-rose-600 dark:text-rose-300">
                    {beat.timeRange}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Shot: {beat.shotCue}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] font-semibold text-[#3B5BDB] dark:text-[#8CA3FF]">
                  On-Screen: {beat.onScreenText}
                </p>
                <textarea
                  rows={2}
                  value={beat.spokenLine}
                  onChange={(e) => {
                    const next = data.script30to60s.map((item, i) =>
                      i === idx ? { ...item, spokenLine: e.target.value } : item,
                    );
                    updatePayload({ ...data, script30to60s: next });
                  }}
                  className="mt-1.5 w-full rounded-md border border-slate-200 bg-white p-2 text-xs dark:border-white/10 dark:bg-[#181C24] dark:text-slate-100"
                />
              </div>
            ))}
          </div>
        )}

        {subTab === "hooks" && (
          <div className="space-y-2.5">
            {data.hookVariants.map((h, i) => (
              <div
                key={i}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-white/[0.08] dark:bg-[#14171D]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-rose-500">{h.style}</span>
                  <CopyBtn
                    id={`tt-hook-${i}`}
                    text={`On-Screen: ${h.onScreenText}\nSpoken: ${h.spokenHook}`}
                  />
                </div>
                <p className="mt-1 text-[11px] font-semibold text-[#3B5BDB] dark:text-[#8CA3FF]">
                  On-Screen (0–3s): {h.onScreenText}
                </p>
                <p className="mt-1 text-slate-800 dark:text-slate-200">
                  Spoken: {h.spokenHook}
                </p>
              </div>
            ))}
          </div>
        )}

        {subTab === "caption" && (
          <div className="space-y-3">
            <div>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  TikTok SEO Caption + Niche Hashtags (2–5 max, no #fyp)
                </span>
                <CopyBtn
                  id="tt-caption"
                  text={`${data.caption}\n\n${data.hashtags.join(" ")}`}
                  label="Copy Caption"
                />
              </div>
              <textarea
                rows={4}
                value={data.caption}
                onChange={(e) =>
                  updatePayload({ ...data, caption: e.target.value })
                }
                className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs dark:border-white/10 dark:bg-[#14171D] dark:text-slate-100"
              />
              <p className="mt-1.5 text-xs font-medium text-[#3B5BDB] dark:text-[#8CA3FF]">
                {data.hashtags.join(" ")}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-white/[0.08] dark:bg-[#14171D]">
                <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Pinned Comment
                </span>
                <p className="mt-1 text-slate-800 dark:text-slate-200">
                  {data.pinnedComment}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-white/[0.08] dark:bg-[#14171D]">
                <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Recommended Sound Vibe
                </span>
                <p className="mt-1 text-slate-800 dark:text-slate-200">
                  {data.soundVibe}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`space-y-4 p-4 ${STUDIO_TOKENS.card}`}>
      {/* Header + 1-Click AI Platform Pack Generator */}
      <div className="space-y-2.5 border-b border-slate-200 pb-3.5 dark:border-white/[0.08]">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                {ruleSpec.label} Native Copy &amp; Structure Studio
              </h3>
              {dataSource && (
                <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-300">
                  {dataSource === "ai"
                    ? "AI 2026 Pack"
                    : dataSource === "deterministic-fallback"
                      ? "Quick Draft"
                      : "Edited"}
                </span>
              )}
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              {ruleSpec.summaryRule}
            </p>
          </div>

          <button
            type="button"
            disabled={generating}
            onClick={() => void handleGenerate()}
            className={`${STUDIO_TOKENS.primaryBtn} shrink-0 disabled:opacity-60`}
          >
            {generating ? (
              <>
                <Loader2 size={13} className="animate-spin" />
                <span>Generating {channel} Pack...</span>
              </>
            ) : payload ? (
              <>
                <RefreshCw size={13} />
                <span>Regenerate AI Pack</span>
              </>
            ) : (
              <>
                <Sparkles size={13} />
                <span>Generate AI {channel} Pack</span>
              </>
            )}
          </button>
        </div>

        {/* Optional Steering Note */}
        <input
          type="text"
          value={angleNote}
          onChange={(e) => setAngleNote(e.target.value)}
          placeholder={`Optional angle instruction for ${channel} (e.g. "more contrarian", "focus on SaaS founders")...`}
          className={STUDIO_TOKENS.input}
        />

        {error && (
          <p className="text-xs font-medium text-rose-500" role="alert">
            {error}
          </p>
        )}
      </div>

      {/* Body: Structured Editor or Empty Prompt */}
      {!payload ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-5 text-center dark:border-white/15 dark:bg-[#14171D]">
          <Sparkles size={20} className="mx-auto text-[#3B5BDB] dark:text-[#8CA3FF]" />
          <p className="mt-2 text-xs font-semibold text-slate-900 dark:text-white">
            Generate a platform-native {ruleSpec.label} package from this article
          </p>
          <p className="mx-auto mt-1 max-w-md text-[11px] text-slate-500 dark:text-slate-400">
            Creates tailored 2026 formatting, icons, hashtag discipline, multiple
            variations, and dedicated {ruleSpec.label} fields in one click.
          </p>
          <button
            type="button"
            disabled={generating}
            onClick={() => void handleGenerate()}
            className={`${STUDIO_TOKENS.primaryBtn} mt-3 disabled:opacity-60`}
          >
            {generating ? (
              <>
                <Loader2 size={13} className="animate-spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Sparkles size={13} />
                <span>Generate {ruleSpec.label} Pack Now</span>
              </>
            )}
          </button>
        </div>
      ) : (
        <>
          {(payload.platform === "LinkedIn" ||
            payload.platform === "Facebook" ||
            payload.platform === "Instagram" ||
            payload.platform === "Threads") &&
            renderFeedPlatform(payload)}
          {payload.platform === "X" && renderXPlatform(payload)}
          {payload.platform === "Pinterest" && renderPinterestPlatform(payload)}
          {payload.platform === "Reddit" && renderRedditPlatform(payload)}
          {payload.platform === "Quora" && renderQuoraPlatform(payload)}
          {payload.platform === "YouTube" && renderYouTubePlatform(payload)}
          {payload.platform === "TikTok" && renderTikTokPlatform(payload)}
        </>
      )}
    </div>
  );
}
