"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Heart,
  Mail,
  MessageCircle,
  Play,
  Repeat2,
  Send,
  Share2,
  ThumbsUp,
} from "lucide-react";
import type { StudioSocialChannelId } from "@/lib/studio/social-infographic-bridge";
import {
  EMAIL_NEWSLETTER_FEATURES,
  SOCIAL_PLATFORM_FEATURES,
  type SocialPlatformFeature,
} from "./studio-features-data";
import s from "./studio-features.module.css";

type CategoryFilter = "all" | "visual" | "video" | "community";

const LINKEDIN_SLIDES = [
  {
    eyebrow: "SLIDE 1 OF 3 · FRAMEWORK",
    title: "Why Day-3 Emails Beat Product Tours",
    metric: "+31% Trial Activation",
    detail: "Single-goal behavioral prompts outperform 7-step tours across 140+ B2B cohorts.",
  },
  {
    eyebrow: "SLIDE 2 OF 3 · EXECUTION",
    title: "The 3-Line Behavioral Nudge",
    metric: "13 Words / Sentence",
    detail: "Trigger at hour 48 when workspace setup stalls—link straight to one starter template.",
  },
  {
    eyebrow: "SLIDE 3 OF 3 · RESULTS",
    title: "Compound Organic + Email Growth",
    metric: "3.4× Team Expansion",
    detail: "Publish the pillar guide once, then ship 10 platform-native visuals in one workspace.",
  },
];

const INSTAGRAM_SLIDES = [
  {
    tag: "01 / HOOK",
    headline: "Stop Losing 60% of Free Trials on Day 3",
    sub: "Swipe for the 3-step activation checklist →",
  },
  {
    tag: "02 / PLAYBOOK",
    headline: "Replace Tours With One Pre-Built Template",
    sub: "Users reach first value in under 5 minutes.",
  },
  {
    tag: "03 / SAVE THIS",
    headline: "Export Ready-to-Post 4:5 Carousels",
    sub: "Generated from your article in 1 click.",
  },
];

function PlatformMockup({ platform }: { platform: SocialPlatformFeature }) {
  const [liSlide, setLiSlide] = useState(0);
  const [igSlide, setIgSlide] = useState(0);

  if (platform.id === "LinkedIn") {
    const slide = LINKEDIN_SLIDES[liSlide];
    return (
      <div className="mx-auto w-full max-w-[440px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-950">
        {/* Authentic LinkedIn Post Header */}
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0A66C2] text-xs font-extrabold text-white">
              NO
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                Northstar Ops <span className="font-normal text-slate-500">· 1st</span>
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                B2B Growth &amp; SEO Playbooks · 2h
              </p>
            </div>
          </div>
          <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-[#0A66C2] dark:bg-blue-950 dark:text-blue-300">
            4:5 Carousel
          </span>
        </div>

        <p className="px-4 pb-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          Most B2B teams pour budget into acquisition—then lose half their trial signups before
          Day 3. Here is the exact 3-slide activation loop we run:
        </p>

        {/* Interactive 3-Slide B2B Carousel Slider */}
        <div className="relative mx-4 overflow-hidden rounded-xl bg-slate-900 p-5 text-white">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-wider text-blue-300">
              {slide.eyebrow}
            </span>
            <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] font-bold">
              {liSlide + 1} / {LINKEDIN_SLIDES.length}
            </span>
          </div>

          <div key={liSlide} className={`${s.panelReveal} min-h-[120px]`}>
            <h4 className="text-base font-extrabold leading-snug text-white">{slide.title}</h4>
            <p className="mt-2 inline-block rounded-lg bg-[#5271FF] px-2.5 py-1 font-mono text-xs font-bold text-white">
              {slide.metric}
            </p>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-300">{slide.detail}</p>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3">
            <div className="flex gap-1.5">
              {LINKEDIN_SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLiSlide(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === liSlide ? "w-5 bg-[#5271FF]" : "w-1.5 bg-slate-600"
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setLiSlide((prev) => (prev - 1 + LINKEDIN_SLIDES.length) % LINKEDIN_SLIDES.length)
                }
                aria-label="Previous LinkedIn slide"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-800 text-white hover:bg-[#5271FF]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setLiSlide((prev) => (prev + 1) % LINKEDIN_SLIDES.length)}
                aria-label="Next LinkedIn slide"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-800 text-white hover:bg-[#5271FF]"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* LinkedIn Action Bar */}
        <div className="mt-3 flex items-center justify-between border-t border-slate-100 px-5 py-2.5 text-[11px] font-semibold text-slate-600 dark:border-slate-800 dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" /> Like
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> Comment
          </span>
          <span className="inline-flex items-center gap-1">
            <Repeat2 className="h-3.5 w-3.5" aria-hidden="true" /> Repost
          </span>
          <span className="inline-flex items-center gap-1">
            <Send className="h-3.5 w-3.5" aria-hidden="true" /> Send
          </span>
        </div>
      </div>
    );
  }

  if (platform.id === "Instagram") {
    const slide = INSTAGRAM_SLIDES[igSlide];
    return (
      <div className="mx-auto w-full max-w-[360px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-950">
        {/* Authentic Instagram Header */}
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-sky-500 text-[10px] font-extrabold text-white">
              NO
            </div>
            <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
              northstarops
            </span>
          </div>
          <span className="font-mono text-[10px] font-bold text-slate-500 dark:text-slate-400">
            {igSlide + 1} / {INSTAGRAM_SLIDES.length}
          </span>
        </div>

        {/* Interactive 4:5 Slide Frame */}
        <div className="relative bg-slate-900 px-5 py-8 text-white">
          <div key={igSlide} className={`${s.panelReveal} min-h-[155px] flex flex-col justify-between`}>
            <span className="w-fit rounded-full bg-[#5271FF] px-2.5 py-0.5 text-[10px] font-bold tracking-wider">
              {slide.tag}
            </span>
            <h4 className="mt-4 text-lg font-extrabold leading-tight">{slide.headline}</h4>
            <p className="mt-3 text-xs text-slate-300">{slide.sub}</p>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <button
              type="button"
              onClick={() =>
                setIgSlide((prev) => (prev - 1 + INSTAGRAM_SLIDES.length) % INSTAGRAM_SLIDES.length)
              }
              aria-label="Previous Instagram slide"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white hover:bg-[#5271FF]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="flex gap-1.5">
              {INSTAGRAM_SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setIgSlide(idx)}
                  aria-label={`Instagram slide ${idx + 1}`}
                  className={`h-1.5 w-1.5 rounded-full ${
                    idx === igSlide ? "bg-[#5271FF]" : "bg-slate-600"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setIgSlide((prev) => (prev + 1) % INSTAGRAM_SLIDES.length)}
              aria-label="Next Instagram slide"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white hover:bg-[#5271FF]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* IG Engagement Bar & Caption */}
        <div className="px-4 py-3">
          <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
            <div className="flex items-center gap-3.5">
              <Heart className="h-4 w-4 text-rose-500" aria-hidden="true" />
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <Send className="h-4 w-4" aria-hidden="true" />
            </div>
            <Bookmark className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            <strong className="text-slate-900 dark:text-slate-100">northstarops</strong> Save this
            3-slide B2B onboarding checklist before your next sprint.{" "}
            <span className="text-[#5271FF]">#saasgrowth #b2bmarketing #seostrategy</span>
          </p>
        </div>
      </div>
    );
  }

  if (platform.id === "Pinterest") {
    return (
      <div className="mx-auto w-full max-w-[300px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-950">
        <div className="relative bg-slate-900 p-5 text-white">
          <div className="mb-4 flex items-center justify-between">
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-blue-200">
              2:3 Vertical Pin
            </span>
            <span className="rounded-full bg-[#E60023] px-3 py-1 text-[11px] font-bold text-white">
              Save
            </span>
          </div>
          <h4 className="text-base font-extrabold leading-snug">
            4-Step SaaS Activation Roadmap
          </h4>
          {/* Tall Vertical SVG Steps */}
          <svg viewBox="0 0 240 164" className="mt-4 h-auto w-full" aria-hidden="true">
            <line x1="22" y1="18" x2="22" y2="146" stroke="#5271FF" strokeWidth="2.5" />
            {[
              { y: 18, t: "01 · Connect Sitemap & Brand DNA" },
              { y: 60, t: "02 · Filter Net-New Keywords" },
              { y: 102, t: "03 · Draft + Embed SVG Roadmap" },
              { y: 144, t: "04 · Export Tall 2:3 Pin" },
            ].map((step) => (
              <g key={step.t}>
                <circle cx="22" cy={step.y} r="7" fill="#5271FF" />
                <rect x="38" y={step.y - 12} width="194" height="24" rx="6" fill="#1e293b" />
                <text x="48" y={step.y + 4} fill="#f8fafc" fontSize="10" fontWeight="700">
                  {step.t}
                </text>
              </g>
            ))}
          </svg>
        </div>
        <div className="flex items-center justify-between px-4 py-3 text-[11px]">
          <span className="font-bold text-slate-900 dark:text-slate-100">
            Board: SaaS Growth Playbooks
          </span>
          <span className="text-slate-500 dark:text-slate-400">1000 × 1500</span>
        </div>
      </div>
    );
  }

  if (platform.id === "YouTube") {
    return (
      <div className="mx-auto w-full max-w-[440px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-950">
        {/* Authentic 16:9 Video Frame */}
        <div className="relative flex aspect-video flex-col justify-between bg-slate-950 p-5 text-white">
          <div className="flex items-center justify-between">
            <span className="rounded-md bg-rose-600 px-2 py-0.5 text-[10px] font-bold">
              16:9 Long-Form + Shorts
            </span>
            <span className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-[10px] font-bold">
              08:15
            </span>
          </div>

          <div className="flex flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-600 text-white shadow-lg">
              <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
            </div>
            <p className="mt-3 text-sm font-extrabold">
              How Top SaaS Teams Fix Day-3 Trial Drop-Off
            </p>
          </div>

          {/* Chapter Scrubber */}
          <div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-700">
              <div className="h-full w-2/5 rounded-full bg-rose-600" />
            </div>
            <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-400">
              <span>01:42 · Ch 2: Day-3 Nudge</span>
              <span>3 A/B Titles Ready</span>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between px-4 py-3 text-xs">
          <span className="font-bold text-slate-900 dark:text-slate-100">
            Full Script + Companion Shorts Cut
          </span>
          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-[#3B5BDB] dark:bg-blue-950 dark:text-blue-300">
            Chapters + Tags
          </span>
        </div>
      </div>
    );
  }

  if (platform.id === "TikTok") {
    return (
      <div className="mx-auto w-full max-w-[260px] overflow-hidden rounded-3xl border-4 border-slate-800 bg-slate-950 p-4 text-white shadow-md">
        <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
          <span>9:16 Shootable Script</span>
          <span>00:45</span>
        </div>

        <div className="mt-5 flex items-end justify-between gap-3">
          <div className="space-y-3">
            <span className="inline-block rounded-lg bg-[#5271FF] px-2.5 py-1 text-[10px] font-extrabold uppercase">
              0–3s Retention Hook
            </span>
            <p className="rounded-xl bg-white/10 p-3 text-sm font-extrabold leading-snug">
              &ldquo;Stop building 7-step product tours. Send this 3-line Day-3 email instead.&rdquo;
            </p>
            <div className="space-y-1 text-[11px] text-slate-300">
              <p>
                <strong className="text-white">Beat 2 (0:04–0:22):</strong> Show 31% lift chart
              </p>
              <p>
                <strong className="text-white">Beat 3 (0:23–0:45):</strong> CTA to checklist
              </p>
            </div>
          </div>

          {/* Right Engagement Rail */}
          <div className="flex flex-col items-center gap-3 pb-2 text-[10px] font-bold">
            <div className="flex flex-col items-center gap-0.5">
              <Heart className="h-4 w-4 text-rose-500" aria-hidden="true" />
              <span>14.2K</span>
            </div>
            <div className="flex flex-col items-center gap-0.5">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>318</span>
            </div>
            <div className="flex flex-col items-center gap-0.5">
              <Share2 className="h-4 w-4" aria-hidden="true" />
              <span>1.9K</span>
            </div>
          </div>
        </div>

        <div className="mt-4 border-t border-slate-800 pt-2.5 text-[10px] text-slate-400">
          @northstarops · Original Audio · #saasgrowth
        </div>
      </div>
    );
  }

  // Authentic native preview cards for Facebook, X, Threads, Reddit, Quora
  return (
    <div className="mx-auto w-full max-w-[440px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-950">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
        <div>
          <p className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
            {platform.name} · {platform.formatTag}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Native Aspect: {platform.aspectLabel}
          </p>
        </div>
        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-[#3B5BDB] dark:bg-blue-950 dark:text-blue-300">
          Ready to Post
        </span>
      </div>

      <div className="mt-4 space-y-3">
        <div className="rounded-xl bg-slate-900 p-4 text-white">
          <p className="text-[10px] font-bold uppercase tracking-wider text-blue-300">
            {platform.id === "Reddit"
              ? "r/SaaS · TL;DR Value Breakdown"
              : platform.id === "Quora"
              ? "Direct 2-Sentence Authority Lead"
              : platform.id === "X"
              ? "Post 1 / 5 · Thread Hook + 16:9 Data Card"
              : platform.id === "Threads"
              ? "Conversation Opener + Topic Tag"
              : "16:9 Widescreen Community Visual"}
          </p>
          <p className="mt-2 text-sm font-bold leading-snug">
            Behavioral Day-3 activation emails lift B2B first-workflow completion by 31% over
            static product tours.
          </p>
          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
            <span>Brand DNA Voice: Applied</span>
            <span className="font-mono text-emerald-400">SVG / PNG Ready</span>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {platform.summary}
        </p>
      </div>
    </div>
  );
}

export function SocialChannelsShowcase() {
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [activeId, setActiveId] = useState<StudioSocialChannelId>("LinkedIn");

  const filtered =
    category === "all"
      ? SOCIAL_PLATFORM_FEATURES
      : SOCIAL_PLATFORM_FEATURES.filter((p) => p.category === category);

  const activePlatform =
    filtered.find((p) => p.id === activeId) ?? filtered[0] ?? SOCIAL_PLATFORM_FEATURES[0];

  return (
    <section
      id="social-studio"
      className={`${s.sectionAnchor} py-12 md:py-16`}
      aria-labelledby="social-studio-heading"
    >
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className={s.eyebrowPill}>
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>10-Channel Social, Video &amp; Email Studio</span>
          </div>
          <h2
            id="social-studio-heading"
            className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl"
          >
            One Article or Keyword. Ten Platform-Native Campaigns.
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            Turn any finished article—or start straight from a keyword—into interactive carousels,
            vertical pins, video scripts, community posts, and HTML newsletters tailored to each
            platform&apos;s exact format.
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: "All 10" },
              { id: "visual", label: "Visual & Carousels" },
              { id: "video", label: "Video & Scripts" },
              { id: "community", label: "Community" },
            ] as Array<{ id: CategoryFilter; label: string }>
          ).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setCategory(cat.id);
                const nextList =
                  cat.id === "all"
                    ? SOCIAL_PLATFORM_FEATURES
                    : SOCIAL_PLATFORM_FEATURES.filter((p) => p.category === cat.id);
                if (nextList.length > 0 && !nextList.some((p) => p.id === activeId)) {
                  setActiveId(nextList[0].id);
                }
              }}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                category === cat.id
                  ? "bg-[#5271FF] text-white"
                  : "bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* 10-Channel Interactive Selector Pills */}
      <div className="mb-5 flex flex-wrap gap-2">
        {filtered.map((platform) => {
          const isActive = platform.id === activePlatform.id;
          return (
            <button
              key={platform.id}
              type="button"
              onClick={() => setActiveId(platform.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-all duration-200 ${
                isActive
                  ? "border-[#5271FF] bg-[#5271FF] text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-[#5271FF] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              <span>{platform.name}</span>
              <span
                className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                }`}
              >
                {platform.formatTag}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Split Stage: Platform Specs + Authentic Interactive Platform Mockup */}
      <div
        key={activePlatform.id}
        className={`${s.panelReveal} grid grid-cols-1 items-center gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8 lg:grid-cols-12`}
      >
        <div className="lg:col-span-5 flex flex-col justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-[#3B5BDB] dark:bg-blue-950 dark:text-blue-300">
                {activePlatform.aspectLabel}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {activePlatform.formatTag}
              </span>
            </div>

            <h3 className="mt-3 text-xl font-extrabold text-slate-900 dark:text-slate-50 sm:text-2xl">
              {activePlatform.name} — {activePlatform.studioTitle}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {activePlatform.summary}
            </p>

            <ul className="mt-5 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
              {activePlatform.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#5271FF]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <Link
            href={activePlatform.href}
            className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3B5BDB]"
          >
            <span>Open {activePlatform.name} Studio</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="lg:col-span-7 flex items-center justify-center rounded-2xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-slate-950/60">
          <PlatformMockup platform={activePlatform} />
        </div>
      </div>

      {/* Email Newsletter Companion Strip */}
      <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#3B5BDB] dark:bg-blue-950 dark:text-blue-300">
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Channel 11 · Email Newsletter Studio</span>
            </div>
            <h3 className="mt-3 text-lg font-extrabold text-slate-900 dark:text-slate-100">
              Ready-to-Send HTML Newsletters &amp; Header Infographics
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Repurpose every published article into an executive newsletter issue with subject
              line options, preheaders, and clean HTML export.
            </p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {EMAIL_NEWSLETTER_FEATURES.map((feat) => (
              <div
                key={feat}
                className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs font-medium leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300"
              >
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#5271FF]" />
                <span>{feat}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
