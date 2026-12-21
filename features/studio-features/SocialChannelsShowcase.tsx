"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import { SocialBrandIcon } from "@/features/studio/SocialBrandIcon";
import type { StudioSocialChannelId } from "@/lib/studio/social-infographic-bridge";
import {
  EMAIL_NEWSLETTER_FEATURES,
  SOCIAL_PLATFORM_FEATURES,
} from "./studio-features-data";
import s from "./studio-features.module.css";

type ChannelFilter = "all" | "visual" | "video" | "community";

const FILTER_OPTIONS: Array<{ id: ChannelFilter; label: string; count: number }> = [
  { id: "all", label: "All 10 Channels", count: 10 },
  { id: "visual", label: "Visual & Carousels", count: 4 },
  { id: "video", label: "Short & Long Video", count: 2 },
  { id: "community", label: "Threads & Communities", count: 4 },
];

interface RepurposePreview {
  id: StudioSocialChannelId | "Newsletter";
  label: string;
  aspect: string;
  aspectClass: string;
  format: string;
  headline: string;
  excerpt: string;
  exportType: string;
}

const REPURPOSE_PREVIEWS: RepurposePreview[] = [
  {
    id: "LinkedIn",
    label: "LinkedIn",
    aspect: "4:5 Document Carousel",
    aspectClass: "aspect-[4/5] max-w-[156px]",
    format: "6-Slide B2B Framework",
    headline: "Why Day-3 Activation Emails Cut B2B Trial Churn",
    excerpt: "Slide 1 hook → 4 benchmark takeaways → final audit CTA formatted for LinkedIn PDF upload.",
    exportType: "PNG Slides + .ZIP Deck",
  },
  {
    id: "Instagram",
    label: "Instagram",
    aspect: "4:5 Visual Carousel",
    aspectClass: "aspect-[4/5] max-w-[156px]",
    format: "Save-Optimized Feed Deck",
    headline: "3 Onboarding Triggers High-Retention Teams Use",
    excerpt: "Clean visual slides paired with structured caption pacing and focused niche hashtag groups.",
    exportType: "1080×1350 PNG + Caption",
  },
  {
    id: "Pinterest",
    label: "Pinterest",
    aspect: "2:3 Tall SEO Pin",
    aspectClass: "aspect-[2/3] max-w-[132px]",
    format: "Vertical Roadmap Graphic",
    headline: "SaaS Trial Onboarding Roadmap (Day 1 to Day 14)",
    excerpt: "Keyword-rich pin title, board taxonomy, and evergreen checklist graphic built for Pinterest search.",
    exportType: "1000×1500 PNG / SVG",
  },
  {
    id: "YouTube",
    label: "YouTube",
    aspect: "16:9 Video + Shorts Kit",
    aspectClass: "aspect-video max-w-[220px]",
    format: "Full Script + 3 A/B Titles",
    headline: "How B2B Teams Fix First-Month Churn in 14 Days",
    excerpt: "Chaptered long-form script, companion Shorts cut, SEO description, tags, and thumbnail brief.",
    exportType: "Script + Thumbnail Spec",
  },
  {
    id: "TikTok",
    label: "TikTok",
    aspect: "9:16 Shootable Script",
    aspectClass: "aspect-[9/16] max-w-[116px]",
    format: "45s Beat-by-Beat Cut",
    headline: "Stop sending Day-1 feature tours to new signups.",
    excerpt: "3-second retention hooks, spoken beats, B-roll cues, on-screen overlays, and TikTok SEO caption.",
    exportType: "Script + 9:16 Overlay",
  },
];

export function SocialChannelsShowcase() {
  const [filter, setFilter] = useState<ChannelFilter>("all");
  const [previewId, setPreviewId] = useState<RepurposePreview["id"]>("LinkedIn");

  const visiblePlatforms =
    filter === "all"
      ? SOCIAL_PLATFORM_FEATURES
      : SOCIAL_PLATFORM_FEATURES.filter((p) => p.category === filter);

  const activePreview =
    REPURPOSE_PREVIEWS.find((item) => item.id === previewId) ?? REPURPOSE_PREVIEWS[0];

  return (
    <section
      id="social-studio"
      className={`${s.sectionAnchor} mt-16 sm:mt-24`}
      aria-labelledby="social-studio-heading"
    >
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div className="max-w-3xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#5271FF] dark:text-[#7c9aff]">
            Social &amp; Video Distribution Studio
          </p>
          <h2
            id="social-studio-heading"
            className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
          >
            10 Native Social &amp; Video Workspaces—Tailored Per Platform
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            Repurpose any article from Content Writer or launch posts straight from Keyword
            Research. Every channel adapts to its native aspect ratio, structured copy or shootable
            script format, and 25-template infographic bridge.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div
          role="group"
          aria-label="Filter social channels by format"
          className="flex flex-wrap gap-2"
        >
          {FILTER_OPTIONS.map((opt) => {
            const active = filter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition-all ${
                  active
                    ? "border-[#5271FF] bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
                    : "border-slate-200 bg-white text-slate-700 hover:border-[#5271FF]/50 hover:text-[#4361EE] dark:border-slate-700/80 dark:bg-[#111827] dark:text-slate-300 dark:hover:border-[#7c9aff]/60"
                }`}
              >
                <span>{opt.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                  }`}
                >
                  {opt.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Live Aspect-Ratio Repurposer Strip */}
      <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <p className="text-xs font-bold text-slate-900 dark:text-white">
              Native Format &amp; Aspect-Ratio Preview
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Source article: How B2B Teams Cut First-Month SaaS Churn
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {REPURPOSE_PREVIEWS.map((item) => {
              const selected = item.id === activePreview.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPreviewId(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                    selected
                      ? "border-[#5271FF] bg-[#5271FF] text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-[#5271FF]/50 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-300"
                  }`}
                >
                  {item.id !== "Newsletter" && <SocialBrandIcon channel={item.id} size={14} />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 grid items-center gap-6 md:grid-cols-12">
          <div className="flex justify-center md:col-span-4">
            <div
              className={`flex w-full flex-col justify-between rounded-2xl border border-[#5271FF]/40 bg-gradient-to-br from-[#5271FF]/15 via-white to-slate-50 p-4 shadow-sm transition-all duration-300 dark:from-[#5271FF]/25 dark:via-[#0F172A] dark:to-[#0B1222] ${activePreview.aspectClass}`}
            >
              <span className="font-mono text-[10px] font-bold text-[#4361EE] dark:text-[#93B4FF]">
                {activePreview.aspect}
              </span>
              <p className="text-xs font-extrabold leading-snug text-slate-900 dark:text-white">
                {activePreview.headline}
              </p>
              <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                northstarops.io
              </span>
            </div>
          </div>

          <div className="md:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-[#5271FF]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-[#3B5BDB] dark:bg-[#5271FF]/20 dark:text-[#BFD4FF]">
                {activePreview.format}
              </span>
              <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-300">
                Export: {activePreview.exportType}
              </span>
            </div>
            <h3 className="mt-3 text-lg font-extrabold text-slate-900 dark:text-white">
              {activePreview.headline}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {activePreview.excerpt}
            </p>
          </div>
        </div>
      </div>

      {/* Individual Cards for All 10 Social & Video Platforms */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {visiblePlatforms.map((platform) => (
          <article
            key={platform.id}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition-all hover:border-[#5271FF]/45 hover:shadow-md sm:p-6 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-[#7c9aff]/45"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50 shadow-xs dark:border-slate-700/80 dark:bg-[#0F1523]">
                    <SocialBrandIcon channel={platform.id} size={20} />
                  </span>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                      {platform.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#4361EE] dark:text-[#93b4ff]">
                      {platform.studioTitle}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                    {platform.aspectLabel}
                  </span>
                  <span className="rounded-md bg-[#5271FF]/10 px-2 py-0.5 text-[11px] font-bold text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#b4c6ff]">
                    {platform.formatTag}
                  </span>
                </div>
              </div>

              <p className="mt-3.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {platform.summary}
              </p>

              <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3.5 dark:border-slate-800/80">
                {platform.deliverables.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
                  >
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#5271FF]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-slate-800/80">
              <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                Article Repurpose + Direct Keyword Mode
              </span>
              <Link
                href={platform.href}
                prefetch={false}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#5271FF] transition-colors hover:text-[#3B5BE8] dark:text-[#93b4ff] dark:hover:text-white"
              >
                <span>Open {platform.name}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </article>
        ))}
      </div>

      {/* Companion Channel #11: Email Newsletter Studio */}
      <div
        id="email-newsletter"
        className={`${s.sectionAnchor} mt-6 rounded-2xl border border-[#5271FF]/25 bg-gradient-to-br from-[#5271FF]/10 via-white to-slate-50 p-6 shadow-sm sm:p-8 dark:border-[#7c9aff]/25 dark:from-[#5271FF]/15 dark:via-[#111827] dark:to-[#0F1523]`}
      >
        <div className="grid items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#5271FF]/15 px-3 py-1 text-xs font-bold text-[#4361EE] dark:bg-[#5271FF]/25 dark:text-[#b4c6ff]">
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              Companion Channel · Email Newsletter Studio
            </span>
            <h3 className="mt-3 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
              Turn Any Article or Topic into a Send-Ready Newsletter Issue
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Pair your 10 social channels with owned-audience email distribution. Generate
              structured newsletter copy alongside branded Executive Brief, Process Flow, or Key
              Metrics header graphics.
            </p>
            <div className="mt-5">
              <Link
                href="/studio/email"
                prefetch={false}
                className="inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#3B5BE8]"
              >
                <span>Open Email Newsletter Studio</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <ul className="space-y-2.5 rounded-2xl border border-slate-200/90 bg-white/90 p-5 dark:border-slate-800 dark:bg-[#0F1523]/90">
              {EMAIL_NEWSLETTER_FEATURES.map((feat) => (
                <li
                  key={feat}
                  className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-200"
                >
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#5271FF]"
                    aria-hidden="true"
                  />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
