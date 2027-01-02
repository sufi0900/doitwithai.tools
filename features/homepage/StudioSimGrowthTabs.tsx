"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  Bot,
  CalendarDays,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  MessageSquare,
  Play,
  Plus,
  Repeat2,
  Send,
  Share2,
  Sparkles,
  ThumbsUp,
} from "lucide-react";
import { SocialBrandIcon } from "@/features/studio/SocialBrandIcon";
import { TeammateAvatar } from "@/features/studio/ui/TeammateAvatar";
import {
  COPILOT_PRESETS,
  COPILOT_PRESET_TOOLS,
  DISTRIBUTION_PACKS,
  INITIAL_PLANNER_CALENDAR,
  type PlannerCalendarSlot,
  type SampleSiteProfile,
  type StudioSimTabId,
} from "./studioSimulatorData";

// ─── 1. SOCIAL & VIDEO DISTRIBUTION HUB ───────────────────────────────────────

interface StudioSocialHubTabProps {
  displayDomain: string;
  authorName: string;
  authorRole: string;
}

export function StudioSocialHubTab({
  displayDomain,
  authorName,
  authorRole,
}: StudioSocialHubTabProps) {
  const [activeChannelId, setActiveChannelId] = useState<string>("linkedin");
  const [copiedChannel, setCopiedChannel] = useState<boolean>(false);
  const [scheduledIds, setScheduledIds] = useState<string[]>(["linkedin"]);
  const [carouselSlide, setCarouselSlide] = useState<number>(0);

  const activeChannel =
    DISTRIBUTION_PACKS.find((p) => p.id === activeChannelId) ?? DISTRIBUTION_PACKS[0];

  const allScheduled = scheduledIds.length === DISTRIBUTION_PACKS.length;

  function handleCopyChannel() {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard
        .writeText(`${activeChannel.hook}\n\n${activeChannel.body}\n\n${activeChannel.cta}`)
        .catch(() => {});
    }
    setCopiedChannel(true);
    window.setTimeout(() => setCopiedChannel(false), 1600);
  }

  function toggleSchedule(id: string) {
    setScheduledIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function scheduleAllChannels() {
    setScheduledIds(DISTRIBUTION_PACKS.map((p) => p.id));
  }

  const carouselSlides = useMemo(
    () => [
      { num: "01 / 06", title: "Stop Copy-Pasting Between 5 SEO Tools", sub: "One connected workspace from keyword to publish." },
      { num: "02 / 06", title: "Connect Your Site & Brand Voice Once", sub: `Synced sitemap + Brand DNA for ${displayDomain}.` },
      { num: "03 / 06", title: "Pull Striking-Distance GSC Keywords", sub: "Target Page-2 queries already earning impressions." },
      { num: "04 / 06", title: "Draft E-E-A-T Articles With Real Links", sub: "Auto-woven internal links + verified citations." },
      { num: "05 / 06", title: "1-Click WordPress Gutenberg Publish", sub: "Includes 1200×630 Discover cover + WCAG alt text." },
      { num: "06 / 06", title: "Craft Platform-Native Posts for 14+ Channels", sub: `Try the full Studio free at ${displayDomain}.` },
    ],
    [displayDomain],
  );

  const ytSegments = [
    { time: "0:00–0:04", label: "Hook", text: "Still pasting prompts into blank AI chats for your blog?" },
    { time: "0:05–0:22", label: "Proof", text: `Show live ${displayDomain} sitemap sync + Search Console Page-2 quick wins.` },
    { time: "0:23–0:38", label: "Demo", text: "1-click E-E-A-T draft with custom cover banner & WordPress Gutenberg publish." },
    { time: "0:39–0:45", label: "CTA", text: "Start free with 2 monthly articles — link in pinned comment." },
  ];

  const isScheduled = scheduledIds.includes(activeChannel.id);

  return (
    <div className="flex h-full flex-col gap-3.5 overflow-y-auto p-4 sm:p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#5271FF]/12 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-[#4A6CF7] dark:bg-[#5271FF]/20 dark:text-[#93B4FF]">
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              Guided 14+ Social Studio
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Platform DNA + Proof Gate · {scheduledIds.length}/{DISTRIBUTION_PACKS.length} ready
            </span>
          </div>
          <h3 className="mt-1 text-sm font-extrabold tracking-tight text-slate-900 sm:text-base dark:text-white">
            Platform-Native Social Posts, Video Blueprints &amp; Email Newsletters
          </h3>
        </div>

        <button
          type="button"
          onClick={scheduleAllChannels}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition ${
            allScheduled ? "bg-emerald-600" : "bg-[#5271FF] hover:bg-[#415FE8]"
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{allScheduled ? "All Channels Queued ✓" : "Queue All Channels"}</span>
        </button>
      </div>

      {/* Channel Switcher Pills with Official Studio Brand Icons */}
      <div className="flex flex-wrap gap-2">
        {DISTRIBUTION_PACKS.map((pack) => {
          const active = pack.id === activeChannel.id;
          const queued = scheduledIds.includes(pack.id);
          const brandName =
            pack.id === "linkedin"
              ? "LinkedIn"
              : pack.id === "x"
                ? "X"
                : pack.id === "instagram"
                  ? "Instagram"
                  : pack.id === "youtube"
                    ? "YouTube"
                    : "Email";
          return (
            <button
              key={pack.id}
              type="button"
              onClick={() => setActiveChannelId(pack.id)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? "border-[#5271FF] bg-[#5271FF] text-white shadow-sm"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-300"
              }`}
            >
              <SocialBrandIcon channel={brandName} size={18} />
              <span>{pack.label}</span>
              {queued && (
                <span
                  className={`h-1.5 w-1.5 rounded-full ${active ? "bg-white" : "bg-emerald-500"}`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Platform-Styled Preview Card */}
      <div className="grid flex-1 grid-cols-1 gap-3.5 xl:grid-cols-[1.2fr_0.8fr]">
        {/* Authentic Platform Frame */}
        <div className="flex flex-col rounded-2xl border border-slate-200/90 bg-slate-50/75 p-4 dark:border-slate-800 dark:bg-[#0F172A]/75">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#5271FF]/12 px-2.5 py-0.5 text-[11.5px] font-bold text-[#4A6CF7] dark:bg-[#5271FF]/20 dark:text-[#93B4FF]">
                {activeChannel.label} · {activeChannel.format}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {activeChannel.meta}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyChannel}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-[#5271FF] dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-200"
            >
              {copiedChannel ? (
                <>
                  <Check className="h-3 w-3 text-emerald-500" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          {/* LinkedIn Authentic Card */}
          {activeChannel.id === "linkedin" && (
            <div className="mt-3 flex flex-1 flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0B1222]">
              <div className="flex items-center gap-3">
                <TeammateAvatar avatarKey="chief" name={authorName} size="md" />
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{authorName}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {authorRole} · 1m
                  </p>
                </div>
              </div>
              <p className="mt-3.5 text-[15px] font-bold leading-snug text-slate-900 dark:text-white">
                {activeChannel.hook}
              </p>
              <p className="mt-2.5 whitespace-pre-line text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-300">
                {activeChannel.body}
              </p>
              <p className="mt-3 text-[13.5px] font-semibold text-[#4A6CF7] dark:text-[#93B4FF]">
                {activeChannel.cta}
              </p>
              <div className="mt-auto flex items-center gap-5 border-t border-slate-100 pt-3.5 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" /> Like
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" /> Comment
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Repeat2 className="h-3.5 w-3.5" aria-hidden="true" /> Repost
                </span>
              </div>
            </div>
          )}

          {/* Realistic X Thread Timeline (Single Clean Canvas + Vertical Connector Line + Readable Copy) */}
          {activeChannel.id === "x" && (
            <div className="mt-3 flex flex-1 flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0B1222]">
              <div className="space-y-0">
                {[activeChannel.hook, ...activeChannel.body.split("\n\n"), activeChannel.cta].map(
                  (post, idx, arr) => (
                    <div key={idx} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <TeammateAvatar avatarKey="compass" name={authorName} size="sm" />
                        {idx < arr.length - 1 && (
                          <div className="my-1.5 w-[2px] flex-1 rounded-full bg-slate-200 dark:bg-slate-700" />
                        )}
                      </div>
                      <div className={idx < arr.length - 1 ? "flex-1 pb-4" : "flex-1"}>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span>
                            <strong className="font-bold text-slate-900 dark:text-white">
                              {authorName}
                            </strong>{" "}
                            <span className="text-slate-500 dark:text-slate-400">
                              @{displayDomain.split(".")[0]}
                            </span>
                          </span>
                          <span className="font-mono text-xs text-slate-400">
                            {post.length}/280
                          </span>
                        </div>
                        <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-200">
                          {post}
                        </p>
                      </div>
                    </div>
                  ),
                )}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <span>4 connected posts · Link kept in final reply</span>
                <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                  Copy-Native
                </span>
              </div>
            </div>
          )}

          {/* Instagram Interactive Carousel Card */}
          {activeChannel.id === "instagram" && (
            <div className="mt-3 flex flex-1 flex-col justify-between gap-3">
              <div className="flex flex-1 flex-col justify-between rounded-2xl bg-gradient-to-br from-[#0F172A] via-[#1B2B5C] to-[#5271FF] p-5 text-white shadow-md">
                <div className="flex items-center justify-between text-[11.5px] font-bold uppercase tracking-wider text-white/80">
                  <span>{displayDomain}</span>
                  <span className="rounded-full bg-white/15 px-2 py-0.5 font-mono">
                    {carouselSlides[carouselSlide].num}
                  </span>
                </div>
                <div className="my-4">
                  <p className="text-lg font-extrabold leading-snug">
                    {carouselSlides[carouselSlide].title}
                  </p>
                  <p className="mt-2 text-xs text-blue-100">
                    {carouselSlides[carouselSlide].sub}
                  </p>
                </div>
                <div className="flex items-center justify-between text-[11.5px] text-white/75">
                  <span>Swipe for next slide →</span>
                  <span>Brand Blue Template</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex gap-1.5">
                  {carouselSlides.map((s, idx) => (
                    <button
                      key={s.num}
                      type="button"
                      onClick={() => setCarouselSlide(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-2 cursor-pointer rounded-full transition-all ${
                        idx === carouselSlide
                          ? "w-6 bg-[#5271FF]"
                          : "w-2 bg-slate-300 dark:bg-slate-700"
                      }`}
                    />
                  ))}
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setCarouselSlide((prev) => (prev - 1 + carouselSlides.length) % carouselSlides.length)
                    }
                    className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-200"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => setCarouselSlide((prev) => (prev + 1) % carouselSlides.length)}
                    className="cursor-pointer rounded-lg bg-[#5271FF] px-2.5 py-1 text-[11px] font-semibold text-white"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* YouTube Short Storyboard Card */}
          {activeChannel.id === "youtube" && (
            <div className="mt-3 flex flex-1 flex-col gap-2">
              {ytSegments.map((seg) => (
                <div
                  key={seg.time}
                  className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0B1222]"
                >
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#5271FF]/12 px-2 py-1 font-mono text-[11.5px] font-bold text-[#4A6CF7] dark:bg-[#5271FF]/25 dark:text-[#93B4FF]">
                    <Play className="h-2.5 w-2.5" aria-hidden="true" />
                    {seg.time}
                  </span>
                  <div>
                    <p className="text-[11.5px] font-bold uppercase tracking-wider text-slate-400">
                      {seg.label}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-700 dark:text-slate-300">{seg.text}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Newsletter Authentic Card (Complete Issue Layout — Zero Empty Void) */}
          {activeChannel.id === "email" && (
            <div className="mt-3 flex flex-1 flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0B1222]">
              <div>
                <div className="flex items-start justify-between gap-3 border-b border-slate-200/80 pb-3 dark:border-slate-800">
                  <div className="flex items-start gap-2.5">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#5271FF]" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-bold leading-snug text-slate-900 dark:text-white">
                        {activeChannel.hook}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        From: {authorName} · Weekly Search &amp; Growth Brief
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    44.8% Est. Open
                  </span>
                </div>

                <p className="mt-3.5 text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-300">
                  {activeChannel.body}
                </p>

                <div className="mt-4 space-y-2 border-t border-slate-200/75 pt-3.5 dark:border-slate-800">
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Inside this issue
                  </p>
                  <ul className="space-y-1.5 text-[13px] text-slate-700 dark:text-slate-300">
                    <li>01 · How to spot Page-2 queries already earning Search Console impressions</li>
                    <li>02 · Adding 3 contextual internal links + 40-word answer leads</li>
                    <li>03 · Exporting clean HTML to Beehiiv, ConvertKit, or Substack</li>
                  </ul>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/75 pt-3.5 dark:border-slate-800">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#5271FF] px-4 py-2 text-xs font-semibold text-white">
                  <span>Open the Guide &amp; Try Studio Free</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Clean HTML · Brand DNA synced
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Right: Channel Readiness, Telemetry & Publishing Controls (Zero Empty Void) */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 dark:border-slate-800 dark:bg-[#0F172A]/60">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Channel Readiness
            </p>
            <dl className="mt-3 divide-y divide-slate-200/80 border-y border-slate-200/80 text-xs dark:divide-slate-800 dark:border-slate-800">
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-slate-500 dark:text-slate-400">Publishing Mode</dt>
                <dd className="font-semibold text-slate-900 dark:text-white">
                  {activeChannel.id === "x" || activeChannel.id === "email"
                    ? "Copy / Clean HTML"
                    : "Direct OAuth Ready"}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-slate-500 dark:text-slate-400">Authority Score</dt>
                <dd className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  94 / 100
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-slate-500 dark:text-slate-400">Brand Voice Match</dt>
                <dd className="font-semibold text-slate-900 dark:text-white">
                  {displayDomain}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-slate-500 dark:text-slate-400">Suggested Window</dt>
                <dd className="font-mono font-semibold text-slate-900 dark:text-white">
                  Tue · 09:30 AM
                </dd>
              </div>
            </dl>

            <ul className="mt-3.5 space-y-2 text-[13px] text-slate-600 dark:text-slate-300">
              {[
                "2027 format & pacing limits verified",
                "Canonical URL & UTM attribution synced",
                "Logged automatically to Daily Effort Ledger",
              ].map((line, i) => (
                <li key={line} className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                    0{i + 1}
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200/85 bg-slate-50/85 p-3.5 dark:border-slate-800 dark:bg-[#0B1222]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600 dark:text-slate-400">
                {activeChannel.label} Status
              </span>
              <span
                className={`font-mono text-xs font-bold ${
                  isScheduled
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-amber-600 dark:text-amber-300"
                }`}
              >
                {isScheduled ? "Queued" : "Draft Ready"}
              </span>
            </div>
            <button
              type="button"
              onClick={() => toggleSchedule(activeChannel.id)}
              className={`mt-2.5 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-white transition ${
                isScheduled
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-[#5271FF] hover:bg-[#415FE8]"
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isScheduled ? `Queued for ${activeChannel.label}` : `Schedule ${activeChannel.label}`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── 2. INTERACTIVE EDITORIAL PLANNER ─────────────────────────────────────────

interface StudioEditorialPlannerTabProps {
  queuedKeywords: string[];
  onWriteKeyword: (kw: string) => void;
}

export function StudioEditorialPlannerTab({
  queuedKeywords,
  onWriteKeyword,
}: StudioEditorialPlannerTabProps) {
  const [slots, setSlots] = useState<PlannerCalendarSlot[]>(INITIAL_PLANNER_CALENDAR);
  const [selectedSlotId, setSelectedSlotId] = useState<string>("d-7");
  const [scheduledKeywords, setScheduledKeywords] = useState<string[]>([]);

  const totalScheduled = useMemo(
    () => slots.reduce((sum, s) => sum + s.items.length, 0),
    [slots],
  );

  function scheduleKeywordOntoSlot(kw: string) {
    const targetId =
      slots.find((s) => s.id === selectedSlotId)?.id ??
      slots.find((s) => s.items.length === 0)?.id ??
      slots[0].id;

    setSlots((prev) =>
      prev.map((slot) =>
        slot.id === targetId
          ? {
              ...slot,
              items: [
                ...slot.items,
                {
                  id: `kw-${Date.now()}-${kw.slice(0, 6)}`,
                  title: kw.charAt(0).toUpperCase() + kw.slice(1),
                  channel: "WordPress",
                  status: "Scheduled",
                },
              ],
            }
          : slot,
      ),
    );
    setScheduledKeywords((prev) => (prev.includes(kw) ? prev : [...prev, kw]));
  }

  const selectedSlot = slots.find((s) => s.id === selectedSlotId) ?? slots[2];

  return (
    <div className="flex h-full flex-col gap-3.5 overflow-y-auto p-4 sm:p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#5271FF]/12 px-2 py-0.5 text-[11.5px] font-bold uppercase tracking-wider text-[#4A6CF7] dark:bg-[#5271FF]/20 dark:text-[#93B4FF]">
              <CalendarDays className="h-3 w-3" aria-hidden="true" />
              Editorial Calendar · Jan 2027
            </span>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {totalScheduled} scheduled items
            </span>
          </div>
          <h3 className="mt-1 text-sm font-extrabold tracking-tight text-slate-900 sm:text-base dark:text-white">
            Interactive 2-Week Publishing Calendar &amp; Keyword Queue Drop
          </h3>
        </div>

        <span className="rounded-full border border-[#5271FF]/25 bg-[#5271FF]/10 px-3 py-1 text-[11px] font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
          Target Day: {selectedSlot.dayName} {selectedSlot.monthLabel} {selectedSlot.dateNum}
        </span>
      </div>

      {/* Main Split: Compact 14-Day Calendar + Selected Day Detail (Zero Stretched Columns) */}
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[1.38fr_0.62fr]">
        <div className="flex flex-col gap-3.5">
          {/* Compact 2-Week Calendar Grid (Fixed Balanced Cell Height) */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-7">
            {slots.map((slot) => {
              const isSelected = slot.id === selectedSlotId;
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => setSelectedSlotId(slot.id)}
                  className={`flex h-[112px] cursor-pointer flex-col justify-between overflow-hidden rounded-xl border p-2 text-left transition ${
                    isSelected
                      ? "border-[#5271FF] bg-[#5271FF]/[0.07] ring-1 ring-[#5271FF]/40 dark:bg-[#5271FF]/15"
                      : "border-slate-200/90 bg-slate-50/70 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0F172A]/75"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold uppercase text-slate-400">{slot.dayName}</span>
                    <span
                      className={`font-mono font-extrabold ${
                        isSelected
                          ? "text-[#4A6CF7] dark:text-[#93B4FF]"
                          : "text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {slot.dateNum}
                    </span>
                  </div>

                  <div className="mt-1.5 flex-1 space-y-1 overflow-hidden">
                    {slot.items.length === 0 ? (
                      <span className="block pt-4 text-center text-[11px] text-slate-400 dark:text-slate-500">
                        Open
                      </span>
                    ) : (
                      slot.items.slice(0, 2).map((item) => (
                        <div
                          key={item.id}
                          className={`rounded-md px-1.5 py-1 text-[11px] font-semibold leading-tight ${
                            item.channel === "WordPress"
                              ? "bg-[#5271FF]/15 text-[#3653D9] dark:bg-[#5271FF]/25 dark:text-[#A9C2FF]"
                              : item.channel === "Newsletter"
                                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                : "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                          }`}
                        >
                          <p className="line-clamp-2">{item.title}</p>
                        </div>
                      ))
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Day Detail Bar (Fills Canvas Cleanly with Full Unclipped Titles) */}
          <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#0F172A]/70">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5 dark:border-slate-800">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                {selectedSlot.dayName}, {selectedSlot.monthLabel} {selectedSlot.dateNum} ·{" "}
                {selectedSlot.items.length}{" "}
                {selectedSlot.items.length === 1 ? "scheduled item" : "scheduled items"}
              </span>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                Click any date above or drop a keyword from the right →
              </span>
            </div>

            {selectedSlot.items.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                This publishing slot is open. Select a queued topic on the right to drop it onto{" "}
                <strong className="text-slate-800 dark:text-slate-200">
                  {selectedSlot.monthLabel} {selectedSlot.dateNum}
                </strong>
                .
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {selectedSlot.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-[#0B1222]"
                  >
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </span>
                    <div className="flex items-center gap-2.5 font-mono text-[11px]">
                      <span className="text-[#4A6CF7] dark:text-[#93B4FF]">{item.channel}</span>
                      <span className="text-slate-400">·</span>
                      <span className="text-emerald-600 dark:text-emerald-400">{item.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Queued Keywords Ready to Drop */}
        <div className="flex flex-col rounded-2xl border border-slate-200/90 bg-slate-50/75 p-3.5 dark:border-slate-800 dark:bg-[#0F172A]/75">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Keyword Research Queue ({queuedKeywords.length})
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Select any date on the left, then click{" "}
            <strong className="text-slate-800 dark:text-slate-200">+ Drop</strong> to schedule.
          </p>

          <div className="mt-3 flex-1 space-y-2 overflow-y-auto">
            {queuedKeywords.map((kw) => {
              const placed = scheduledKeywords.includes(kw);
              return (
                <div
                  key={kw}
                  className="rounded-xl border border-slate-200/90 bg-white p-2.5 dark:border-slate-800 dark:bg-[#0B1222]"
                >
                  <p className="text-xs font-bold text-slate-900 dark:text-white">{kw}</p>
                  <div className="mt-2 flex items-center justify-between gap-1.5">
                    <button
                      type="button"
                      onClick={() => scheduleKeywordOntoSlot(kw)}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11.5px] font-semibold transition ${
                        placed
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "bg-[#5271FF] text-white hover:bg-[#415FE8]"
                      }`}
                    >
                      {placed ? (
                        <>
                          <Check className="h-3 w-3" aria-hidden="true" />
                          <span>Scheduled</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-3 w-3" aria-hidden="true" />
                          <span>Drop on Jan {selectedSlot.dateNum}</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onWriteKeyword(kw)}
                      className="cursor-pointer text-[11.5px] font-semibold text-[#4A6CF7] hover:underline dark:text-[#93B4FF]"
                    >
                      Write →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── 3. STUDIO COPILOT WITH LIVE TOOL-CALL PILLS ──────────────────────────────

interface StudioCopilotTabProps {
  displayDomain: string;
  activeSite: SampleSiteProfile;
  onGoToTab: (tab: StudioSimTabId) => void;
}

export function StudioCopilotTab({
  displayDomain,
  activeSite,
  onGoToTab,
}: StudioCopilotTabProps) {
  const [activePresetId, setActivePresetId] = useState<string>(COPILOT_PRESETS[0].id);
  const [copilotInput, setCopilotInput] = useState<string>("");
  const [customQuestion, setCustomQuestion] = useState<string | null>(null);

  const activePreset =
    COPILOT_PRESETS.find((p) => p.id === activePresetId) ?? COPILOT_PRESETS[0];

  const activeToolPills = customQuestion
    ? [
        `Scanned Sitemap (${activeSite.urlsSynced} URLs)`,
        `Checked GSC (${activeSite.gscQueries} queries)`,
        "Loaded Brand DNA",
      ]
    : COPILOT_PRESET_TOOLS[activePreset.id] ?? ["Scanned Sitemap", "Checked GSC"];

  function handleCopilotSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = copilotInput.trim();
    if (!trimmed) return;
    setCustomQuestion(trimmed);
    setCopilotInput("");
  }

  return (
    <div className="flex h-full flex-col gap-3.5 overflow-y-auto p-4 sm:p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#5271FF]/12 px-2 py-0.5 text-[11.5px] font-bold uppercase tracking-wider text-[#4A6CF7] dark:bg-[#5271FF]/20 dark:text-[#93B4FF]">
              <Bot className="h-3 w-3" aria-hidden="true" />
              Context-Aware Studio Copilot
            </span>
            <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
              ● Live on {displayDomain}
            </span>
          </div>
          <h3 className="mt-1 text-sm font-extrabold tracking-tight text-slate-900 sm:text-base dark:text-white">
            Ask Across Your Sitemap, Search Console, Audits &amp; Content Planner
          </h3>
        </div>
      </div>

      {/* Quick Prompt Presets */}
      <div className="flex flex-wrap gap-1.5">
        {COPILOT_PRESETS.map((preset) => {
          const active = !customQuestion && activePreset.id === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setCustomQuestion(null);
                setActivePresetId(preset.id);
              }}
              className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? "border-[#5271FF] bg-[#5271FF] text-white"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:border-[#5271FF]/50 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-300"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Conversation Feed */}
      <div className="flex-1 space-y-3 overflow-y-auto rounded-2xl border border-slate-200/90 bg-slate-50/75 p-4 dark:border-slate-800 dark:bg-[#0F172A]/75">
        <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#5271FF] px-4 py-2.5 text-xs font-medium text-white sm:text-sm">
          {customQuestion ?? activePreset.prompt}
        </div>

        <div className="max-w-[94%] rounded-2xl rounded-tl-sm border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#0B1222]">
          {/* Live Tool-Call Status Pills */}
          <div className="flex flex-wrap items-center gap-1.5 pb-2.5">
            {activeToolPills.map((pill) => (
              <span
                key={pill}
                className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11.5px] font-semibold text-emerald-700 dark:text-emerald-300"
              >
                <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{pill}</span>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>DoIt AI Copilot · Grounded in {displayDomain}</span>
          </div>

          <p className="mt-2 text-xs font-semibold text-slate-900 sm:text-sm dark:text-white">
            {customQuestion
              ? `Here is how Studio executes "${customQuestion}" using your synced site data:`
              : activePreset.responseTitle}
          </p>

          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            {(customQuestion
              ? [
                  `Cross-references ${displayDomain}'s ${activeSite.urlsSynced} synced sitemap URLs and ${activeSite.gscQueries} live Search Console queries.`,
                  `Applies your "${activeSite.voiceTone}" Brand DNA voice and ${activeSite.authorName}'s author credentials automatically.`,
                  "Generates ready-to-publish outputs for WordPress Gutenberg, SEO workbenches, and 10 social channels.",
                ]
              : activePreset.bullets
            ).map((bullet) => (
              <li key={bullet} className="flex items-start gap-2">
                <Check
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5271FF] dark:text-[#93B4FF]"
                  aria-hidden="true"
                />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>

          <div className="mt-3 pt-1">
            <button
              type="button"
              onClick={() => onGoToTab(activePreset.actionTab)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1.5 text-xs font-semibold text-[#4A6CF7] transition hover:bg-[#5271FF] hover:text-white dark:border-[#6E8BFF]/35 dark:bg-[#5271FF]/20 dark:text-[#93B4FF] dark:hover:bg-[#5271FF] dark:hover:text-white"
            >
              <span>{activePreset.actionLabel}</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Input Bar */}
      <form onSubmit={handleCopilotSubmit} className="flex gap-2">
        <input
          type="text"
          value={copilotInput}
          onChange={(e) => setCopilotInput(e.target.value)}
          placeholder={`Ask Copilot anything about ${displayDomain}'s SEO, keywords, or content...`}
          className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#5271FF] focus:outline-none sm:text-sm dark:border-slate-700 dark:bg-[#0F172A] dark:text-white"
        />
        <button
          type="submit"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#415FE8]"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Ask</span>
        </button>
      </form>
    </div>
  );
}
