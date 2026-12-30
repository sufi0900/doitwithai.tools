"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowBigDown,
  ArrowBigUp,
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

/* ── Official Platform Brand Badges (Clean Inline SVG) ──────────────────── */

function PlatformBrandLogo({ id }: { id: StudioSocialChannelId }) {
  switch (id) {
    case "LinkedIn":
      return (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#0A66C2] text-white" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
            <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.29 8.22C14.37 8.22 13.52 9.27 13.04 10.02V8.5H9.67C9.72 9.48 9.67 19.5 9.67 19.5H13.04V13.36C13.04 13.03 13.07 12.7 13.17 12.46C13.44 11.79 14.05 11.1 15.08 11.1C16.43 11.1 17.07 12.13 17.07 13.63V19.5H20.44V13.02Z" />
          </svg>
        </span>
      );
    case "Instagram":
      return (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-tr from-amber-500 via-rose-500 to-sky-500 text-white" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth="2.2">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
          </svg>
        </span>
      );
    case "Pinterest":
      return (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#E60023] text-white" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
            <path d="M12.017 2C6.486 2 2 6.486 2 12.017c0 4.242 2.636 7.868 6.357 9.327-.088-.792-.167-2.008.035-2.874.182-.782 1.176-4.987 1.176-4.987s-.3-.6-.3-1.487c0-1.393.808-2.433 1.813-2.433.855 0 1.268.642 1.268 1.412 0 .86-.548 2.147-.831 3.339-.236.998.501 1.812 1.486 1.812 1.784 0 3.155-1.881 3.155-4.596 0-2.403-1.727-4.083-4.192-4.083-2.856 0-4.532 2.142-4.532 4.356 0 .863.332 1.788.747 2.291a.3.3 0 0 1 .069.288c-.076.316-.245.998-.278 1.138-.044.183-.145.222-.334.134-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.473 6.165 5.776 0 3.447-2.173 6.22-5.19 6.22-1.013 0-1.966-.527-2.292-1.148l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.446 2.962.446 5.531 0 10.017-4.486 10.017-10.017C22.034 6.486 17.548 2 12.017 2Z" />
          </svg>
        </span>
      );
    case "YouTube":
      return (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#FF0000] text-white" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
            <path d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.82.42A2.5 2.5 0 0 0 2.42 7.2 26.2 26.2 0 0 0 2 12a26.2 26.2 0 0 0 .42 4.81 2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77c.28-1.57.42-3.19.42-4.81s-.14-3.24-.42-4.81ZM10 15.2V8.8L15.6 12 10 15.2Z" />
          </svg>
        </span>
      );
    case "TikTok":
      return (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-slate-950 text-white" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
            <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z" />
          </svg>
        </span>
      );
    case "Reddit":
      return (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#FF4500] text-white" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
            <path d="M12 22C6.48 22 2 17.52 2 12S6.48 2 12 2s10 4.48 10 10-4.48 10-10 10Zm5.8-10.9c0-.8-.65-1.45-1.45-1.45-.39 0-.74.16-1 .41-1-.71-2.36-1.16-3.87-1.22l.66-3.1 2.15.46a1.05 1.05 0 1 0 .14-.67l-2.42-.52a.35.35 0 0 0-.42.27l-.74 3.47c-1.54.05-2.92.5-3.93 1.22a1.44 1.44 0 0 0-1-.41c-.8 0-1.45.65-1.45 1.45 0 .59.35 1.09.85 1.32-.03.17-.05.35-.05.53 0 2.68 3.12 4.86 6.96 4.86s6.96-2.18 6.96-4.86c0-.18-.02-.36-.05-.53.5-.23.85-.73.85-1.32Z" />
          </svg>
        </span>
      );
    case "Quora":
      return (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#B92B27] font-serif text-sm font-black text-white" aria-hidden="true">
          Q
        </span>
      );
    case "Facebook":
      return (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#1877F2] font-sans text-sm font-black text-white" aria-hidden="true">
          f
        </span>
      );
    case "X":
      return (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-slate-950 text-xs font-black text-white" aria-hidden="true">
          𝕏
        </span>
      );
    case "Threads":
      return (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-slate-950 text-xs font-black text-white" aria-hidden="true">
          @
        </span>
      );
  }
}

/* ── Designer-Grade Graphic Artwork Slides (Instagram & LinkedIn) ───────── */

const LINKEDIN_SLIDES = [
  {
    badge: "01 / 03 · FRAMEWORK",
    headline: "Why Day-3 Emails Beat Product Tours",
    stat: "+31%",
    statLabel: "First-Workflow Activation Lift",
    bars: [
      { label: "Day-3 Email", w: 185, c: "#5271FF" },
      { label: "7-Step Tour", w: 112, c: "#64748b" },
    ],
  },
  {
    badge: "02 / 03 · EXECUTION",
    headline: "The 3-Line Behavioral Nudge",
    stat: "48 hrs",
    statLabel: "Trigger Window After Stall",
    bars: [
      { label: "Template Link", w: 196, c: "#10b981" },
      { label: "Generic Docs", w: 88, c: "#64748b" },
    ],
  },
  {
    badge: "03 / 03 · RESULTS",
    headline: "Compound Organic + Email Growth",
    stat: "3.4×",
    statLabel: "Team Seat Expansion Rate",
    bars: [
      { label: "Studio Stack", w: 205, c: "#38bdf8" },
      { label: "Manual Ops", w: 94, c: "#64748b" },
    ],
  },
];

const INSTAGRAM_SLIDES = [
  {
    eyebrow: "SAAS GROWTH PLAYBOOK · 01/03",
    title: "Stop Losing 60% of Free Trials on Day 3",
    kpi: "+31%",
    kpiSub: "Activation lift with 1-goal nudges",
    accent: "#5271FF",
  },
  {
    eyebrow: "THE 5-MINUTE RULE · 02/03",
    title: "Skip 7-Step Tours. Link One Ready Template.",
    kpi: "4.8 min",
    kpiSub: "Median time to first user win",
    accent: "#10b981",
  },
  {
    eyebrow: "SAVE THIS CHECKLIST · 03/03",
    title: "Turn 1 Pillar Guide Into 10 Visual Assets",
    kpi: "10×",
    kpiSub: "Distribution reach in one Studio",
    accent: "#38bdf8",
  },
];

function PlatformMockup({ platform }: { platform: SocialPlatformFeature }) {
  const [liSlide, setLiSlide] = useState(0);
  const [igSlide, setIgSlide] = useState(0);

  if (platform.id === "LinkedIn") {
    const slide = LINKEDIN_SLIDES[liSlide];
    return (
      <div className="mx-auto w-full max-w-[460px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md dark:border-slate-700 dark:bg-slate-950">
        {/* Authentic LinkedIn Post Header */}
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0A66C2] text-xs font-extrabold text-white">
              NO
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100">Northstar Ops</p>
                <span className="text-[11px] text-slate-500">· 1st</span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                B2B Growth &amp; SEO Playbooks · 2h · Public
              </p>
            </div>
          </div>
          <PlatformBrandLogo id="LinkedIn" />
        </div>

        <p className="px-4 pb-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          Most B2B teams pour budget into acquisition—then lose half their trial signups before
          Day 3. Swipe the 3-slide benchmark deck we published from today&apos;s pillar guide:
        </p>

        {/* Designer-Grade SVG Slide Canvas */}
        <div className="relative mx-4 overflow-hidden rounded-xl border border-slate-800 bg-[#0B1222]">
          <div key={liSlide} className={s.panelReveal}>
            <svg viewBox="0 0 420 270" className="h-auto w-full" role="img" aria-label={slide.headline}>
              <defs>
                <linearGradient id="liCanvasBg" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#0f172a" />
                  <stop offset="60%" stopColor="#132245" />
                  <stop offset="100%" stopColor="#0b1020" />
                </linearGradient>
              </defs>
              <rect width="420" height="270" fill="url(#liCanvasBg)" />
              <circle cx="370" cy="40" r="88" fill="#5271FF" fillOpacity="0.22" />
              <rect x="22" y="20" width="142" height="22" rx="11" fill="#5271FF" fillOpacity="0.22" />
              <text x="34" y="34.5" fill="#93b4ff" fontSize="9.5" fontWeight="800" letterSpacing="1">
                {slide.badge}
              </text>
              <text x="22" y="72" fill="#ffffff" fontSize="19" fontWeight="800">
                {slide.headline}
              </text>

              {/* Big Metric Callout Box */}
              <rect x="22" y="92" width="132" height="92" rx="14" fill="#16213a" stroke="#28375a" />
              <text x="36" y="134" fill="#34d399" fontSize="30" fontWeight="800">
                {slide.stat}
              </text>
              <text x="36" y="156" fill="#cbd5e1" fontSize="10" fontWeight="600">
                {slide.statLabel.slice(0, 18)}
              </text>
              <text x="36" y="170" fill="#94a3b8" fontSize="10">
                {slide.statLabel.slice(18)}
              </text>

              {/* Embedded Mini Data Chart */}
              <rect x="166" y="92" width="232" height="92" rx="14" fill="#16213a" stroke="#28375a" />
              {slide.bars.map((bar, idx) => (
                <g key={bar.label} transform={`translate(180, ${110 + idx * 36})`}>
                  <text x="0" y="9" fill="#cbd5e1" fontSize="10" fontWeight="700">
                    {bar.label}
                  </text>
                  <rect x="0" y="14" width="204" height="12" rx="6" fill="#0f172a" />
                  <rect x="0" y="14" width={bar.w} height="12" rx="6" fill={bar.c} />
                </g>
              ))}

              {/* Brand Footer */}
              <line x1="22" y1="212" x2="398" y2="212" stroke="#1e293b" />
              <text x="22" y="238" fill="#94a3b8" fontSize="10.5" fontWeight="700">
                NORTHSTAR OPS · B2B BENCHMARK DECK
              </text>
              <text x="398" y="238" textAnchor="end" fill="#93b4ff" fontSize="10.5" fontWeight="700">
                Swipe →
              </text>
            </svg>
          </div>

          {/* Slide Navigation Overlay */}
          <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950/90 px-4 py-2 text-white">
            <span className="font-mono text-[10px] font-bold text-slate-400">
              Document Slide {liSlide + 1} of {LINKEDIN_SLIDES.length}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setLiSlide((prev) => (prev - 1 + LINKEDIN_SLIDES.length) % LINKEDIN_SLIDES.length)
                }
                aria-label="Previous LinkedIn slide"
                className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 hover:bg-[#5271FF]"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setLiSlide((prev) => (prev + 1) % LINKEDIN_SLIDES.length)}
                aria-label="Next LinkedIn slide"
                className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 hover:bg-[#5271FF]"
              >
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* LinkedIn Engagement Bar */}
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
      <div className="mx-auto w-full max-w-[380px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md dark:border-slate-700 dark:bg-slate-950">
        {/* Authentic Instagram Header */}
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-sky-500 p-0.5">
              <div className="flex h-full w-full items-center justify-center rounded-full bg-slate-950 text-[10px] font-extrabold text-white">
                NO
              </div>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900 dark:text-slate-100">northstarops</p>
              <p className="text-[10px] text-slate-500">Sponsored-grade 4:5 Carousel</p>
            </div>
          </div>
          <PlatformBrandLogo id="Instagram" />
        </div>

        {/* Rich Designed 4:5 Editorial Graphic (Feels Like Exported PNG Artwork) */}
        <div className="relative bg-[#0B1222]">
          <div key={igSlide} className={s.panelReveal}>
            <svg viewBox="0 0 360 360" className="h-auto w-full" role="img" aria-label={slide.title}>
              <defs>
                <radialGradient id="igGlow" cx="85%" cy="15%" r="70%">
                  <stop offset="0%" stopColor={slide.accent} stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#0b1020" stopOpacity="0" />
                </radialGradient>
              </defs>
              <rect width="360" height="360" fill="#0b1020" />
              <rect width="360" height="360" fill="url(#igGlow)" />
              {/* Subtle editorial grid lines */}
              {[72, 144, 216, 288].map((pos) => (
                <line key={pos} x1={pos} y1="0" x2={pos} y2="360" stroke="#ffffff" strokeOpacity="0.04" />
              ))}
              <rect x="26" y="28" width="186" height="24" rx="12" fill={slide.accent} fillOpacity="0.22" stroke={slide.accent} strokeOpacity="0.5" />
              <text x="38" y="43.5" fill="#e2e8f0" fontSize="9.5" fontWeight="800" letterSpacing="1">
                {slide.eyebrow}
              </text>

              <text x="26" y="96" fill="#ffffff" fontSize="24" fontWeight="800">
                {slide.title.slice(0, 22)}
              </text>
              <text x="26" y="126" fill="#ffffff" fontSize="24" fontWeight="800">
                {slide.title.slice(22)}
              </text>

              {/* Visual Data Card Inside Graphic */}
              <rect x="26" y="160" width="308" height="122" rx="18" fill="#131e38" stroke="#2a3b61" strokeWidth="1.2" />
              <text x="46" y="218" fill={slide.accent} fontSize="42" fontWeight="900">
                {slide.kpi}
              </text>
              <text x="46" y="246" fill="#e2e8f0" fontSize="13" fontWeight="700">
                {slide.kpiSub}
              </text>
              <path d="M 220 248 L 245 232 L 268 238 L 296 202 L 314 190" fill="none" stroke={slide.accent} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />

              <text x="26" y="330" fill="#94a3b8" fontSize="11" fontWeight="700">
                @northstarops
              </text>
              <text x="334" y="330" textAnchor="end" fill="#93b4ff" fontSize="11" fontWeight="700">
                Swipe →
              </text>
            </svg>
          </div>

          <button
            type="button"
            onClick={() =>
              setIgSlide((prev) => (prev - 1 + INSTAGRAM_SLIDES.length) % INSTAGRAM_SLIDES.length)
            }
            aria-label="Previous Instagram slide"
            className="absolute left-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-slate-950/75 text-white hover:bg-[#5271FF]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setIgSlide((prev) => (prev + 1) % INSTAGRAM_SLIDES.length)}
            aria-label="Next Instagram slide"
            className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-slate-950/75 text-white hover:bg-[#5271FF]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Authentic IG Action Bar & Caption */}
        <div className="px-4 py-3">
          <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
            <div className="flex items-center gap-3.5">
              <Heart className="h-4 w-4 fill-rose-500 text-rose-500" aria-hidden="true" />
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <Send className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="flex gap-1">
              {INSTAGRAM_SLIDES.map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 w-1.5 rounded-full ${
                    idx === igSlide ? "bg-[#5271FF]" : "bg-slate-300 dark:bg-slate-700"
                  }`}
                />
              ))}
            </div>
            <Bookmark className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            <strong className="text-slate-900 dark:text-slate-100">northstarops</strong> Save this
            3-slide B2B onboarding checklist before your next sprint.{" "}
            <span className="text-[#5271FF]">#saasgrowth #b2bmarketing</span>
          </p>
        </div>
      </div>
    );
  }

  if (platform.id === "Pinterest") {
    return (
      <div className="mx-auto w-full max-w-[330px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-md dark:border-slate-700 dark:bg-slate-950">
        {/* Top Pinterest Brand Bar with Official P Logo + Red Save CTA */}
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <PlatformBrandLogo id="Pinterest" />
            <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
              Pinterest Pin
            </span>
          </div>
          <span className="rounded-full bg-[#E60023] px-3.5 py-1 text-xs font-bold text-white shadow-sm">
            Save
          </span>
        </div>

        {/* Rich 2:3 Tall Infographic Pin Artwork */}
        <div className="mx-3 overflow-hidden rounded-2xl bg-[#0B1222]">
          <svg viewBox="0 0 300 390" className="h-auto w-full" role="img" aria-label="4-Step SaaS Activation Roadmap Pinterest Pin">
            <defs>
              <linearGradient id="pinBg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#132245" />
                <stop offset="100%" stopColor="#0b1020" />
              </linearGradient>
            </defs>
            <rect width="300" height="390" fill="url(#pinBg)" />
            <rect x="20" y="20" width="150" height="22" rx="11" fill="#5271FF" />
            <text x="32" y="34.5" fill="#ffffff" fontSize="9.5" fontWeight="800" letterSpacing="1">
              2026 GROWTH CHEATSHEET
            </text>
            <text x="20" y="72" fill="#ffffff" fontSize="22" fontWeight="900">
              4-Step B2B Trial
            </text>
            <text x="20" y="98" fill="#93b4ff" fontSize="22" fontWeight="900">
              Activation Roadmap
            </text>

            <line x1="40" y1="138" x2="40" y2="322" stroke="#5271FF" strokeWidth="3" />
            {[
              { y: 138, n: "01", t: "Connect Brand DNA & Sitemap", s: "Zero duplicate keywords" },
              { y: 198, n: "02", t: "Replace Tours With 1 Template", s: "Cut setup time to 5 min" },
              { y: 258, n: "03", t: "Trigger Day-3 Smart Nudge", s: "+31% workflow completion" },
              { y: 318, n: "04", t: "Ship 10-Channel Visual Pack", s: "Pins, carousels & scripts" },
            ].map((item) => (
              <g key={item.n}>
                <circle cx="40" cy={item.y} r="13" fill="#5271FF" />
                <text x="40" y={item.y + 4} textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">
                  {item.n}
                </text>
                <rect x="64" y={item.y - 22} width="216" height="44" rx="10" fill="#16213a" stroke="#28375a" />
                <text x="76" y={item.y - 4} fill="#ffffff" fontSize="11.5" fontWeight="800">
                  {item.t}
                </text>
                <text x="76" y={item.y + 12} fill="#94a3b8" fontSize="10">
                  {item.s}
                </text>
              </g>
            ))}

            <rect x="0" y="356" width="300" height="34" fill="#090e1a" />
            <text x="150" y="377" textAnchor="middle" fill="#93b4ff" fontSize="11" fontWeight="800" letterSpacing="1">
              NORTHSTAROPS.IO · SAVE FOR LATER
            </text>
          </svg>
        </div>

        <div className="flex items-center justify-between px-4 py-3 text-[11px]">
          <span className="font-bold text-slate-900 dark:text-slate-100">
            Board: SaaS Growth Playbooks
          </span>
          <span className="font-mono text-slate-500">1000 × 1500</span>
        </div>
      </div>
    );
  }

  if (platform.id === "YouTube") {
    return (
      <div className="mx-auto w-full max-w-[460px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md dark:border-slate-700 dark:bg-slate-950">
        {/* Authentic 16:9 YouTube Player & Thumbnail Graphic */}
        <div className="relative flex aspect-video flex-col justify-between bg-gradient-to-br from-slate-950 via-[#14224a] to-slate-950 p-5 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PlatformBrandLogo id="YouTube" />
              <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold">
                Long-Form + Shorts Kit
              </span>
            </div>
            <span className="rounded-md bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] font-bold">
              08:15
            </span>
          </div>

          <div className="grid grid-cols-12 items-center gap-3">
            <div className="col-span-8">
              <span className="inline-block rounded bg-emerald-500 px-2 py-0.5 text-[10px] font-black text-slate-950">
                +31% TRIAL LIFT
              </span>
              <h4 className="mt-1.5 text-lg font-black leading-tight tracking-tight">
                STOP LOSING FREE TRIALS ON DAY 3
              </h4>
            </div>
            <div className="col-span-4 flex justify-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FF0000] text-white shadow-lg">
                <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
              </div>
            </div>
          </div>

          <div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-700">
              <div className="h-full w-2/5 rounded-full bg-[#FF0000]" />
            </div>
            <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-300">
              <span>01:42 · Ch 2: Day-3 Behavioral Nudge</span>
              <span>3 A/B Titles + Chapters</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between px-4 py-3 text-xs">
          <div>
            <p className="font-bold text-slate-900 dark:text-slate-100">
              How Top B2B SaaS Teams Fix Day-3 Trial Drop-Off
            </p>
            <p className="text-[11px] text-slate-500">Northstar Ops · Full Script &amp; Shorts Cut</p>
          </div>
        </div>
      </div>
    );
  }

  if (platform.id === "TikTok") {
    return (
      <div className="mx-auto w-full max-w-[290px] overflow-hidden rounded-[30px] border-4 border-slate-800 bg-gradient-to-b from-[#0f172a] via-[#132245] to-slate-950 p-4 text-white shadow-lg">
        {/* Top Authentic TikTok Header */}
        <div className="flex items-center justify-between text-[11px] font-bold">
          <PlatformBrandLogo id="TikTok" />
          <div className="flex items-center gap-3">
            <span className="text-slate-400">Following</span>
            <span className="border-b-2 border-white pb-0.5 text-white">For You</span>
          </div>
          <span className="font-mono text-[10px] text-slate-400">00:45</span>
        </div>

        {/* Visual Hook Overlay + Beat Cards */}
        <div className="mt-8 flex items-end justify-between gap-3">
          <div className="space-y-3">
            <span className="inline-block rounded-lg bg-[#FE2C55] px-2.5 py-1 text-[10px] font-extrabold uppercase">
              0–3s Retention Hook
            </span>
            <div className="rounded-xl border border-white/15 bg-slate-950/70 p-3 backdrop-blur-sm">
              <p className="text-sm font-extrabold leading-snug">
                &ldquo;Delete your 7-step product tour. Send this 3-line Day-3 email instead.&rdquo;
              </p>
            </div>
            <div className="space-y-1.5 rounded-xl bg-white/10 p-2.5 text-[11px] text-slate-200">
              <p>
                <strong className="text-[#25F4EE]">Beat 2 (0:04–0:22):</strong> Show +31% lift chart
              </p>
              <p>
                <strong className="text-[#25F4EE]">Beat 3 (0:23–0:45):</strong> Link to free checklist
              </p>
            </div>
          </div>

          {/* Right Engagement Rail */}
          <div className="flex flex-col items-center gap-3.5 pb-1 text-[10px] font-bold">
            <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#5271FF] text-[10px] font-black">
              NO
            </div>
            <div className="flex flex-col items-center gap-0.5">
              <Heart className="h-4 w-4 fill-[#FE2C55] text-[#FE2C55]" aria-hidden="true" />
              <span>14.2K</span>
            </div>
            <div className="flex flex-col items-center gap-0.5">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>318</span>
            </div>
            <div className="flex flex-col items-center gap-0.5">
              <Bookmark className="h-4 w-4 text-amber-400" aria-hidden="true" />
              <span>2.4K</span>
            </div>
            <div className="flex flex-col items-center gap-0.5">
              <Share2 className="h-4 w-4" aria-hidden="true" />
              <span>1.9K</span>
            </div>
          </div>
        </div>

        <div className="mt-5 border-t border-white/10 pt-2.5 text-[10px] text-slate-300">
          <strong>@northstarops</strong> · Original Sound · #saasgrowth #b2bseo
        </div>
      </div>
    );
  }

  if (platform.id === "Reddit") {
    return (
      <div className="mx-auto w-full max-w-[460px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-md dark:border-slate-700 dark:bg-slate-950">
        {/* Authentic Reddit Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <PlatformBrandLogo id="Reddit" />
            <div className="text-[11px]">
              <span className="font-extrabold text-slate-900 dark:text-slate-100">r/SaaS</span>
              <span className="text-slate-500"> · Posted by u/northstarops · 4h ago</span>
            </div>
          </div>
          <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[10px] font-bold text-[#FF4500] dark:bg-orange-950 dark:text-orange-300">
            Case Study
          </span>
        </div>

        <h4 className="mt-2.5 text-sm font-extrabold leading-snug text-slate-900 dark:text-slate-100">
          We analyzed 140+ B2B SaaS trials: replacing 7-step product tours with a Day-3 email
          lifted activation by 31%
        </h4>

        <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <p className="font-bold text-slate-900 dark:text-slate-100">TL;DR (Zero-Fluff Breakdown):</p>
          <ul className="mt-1.5 space-y-1">
            <li>• Generic welcome blasts averaged only 23% workflow completion.</li>
            <li>• A single-goal Day-3 trigger linking to 1 starter template hit 68%.</li>
            <li>• Shadowban-safe format: value upfront, discussion prompt at the end.</li>
          </ul>
        </div>

        {/* Authentic Reddit Upvote / Comment / Share Bar */}
        <div className="mt-3.5 flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
          <div className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
            <ArrowBigUp className="h-4 w-4 text-[#FF4500]" aria-hidden="true" />
            <span className="text-[#FF4500]">412</span>
            <ArrowBigDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 dark:bg-slate-800">
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> 64 Comments
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 dark:bg-slate-800">
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" /> Share
          </span>
        </div>
      </div>
    );
  }

  if (platform.id === "Quora") {
    return (
      <div className="mx-auto w-full max-w-[460px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-md dark:border-slate-700 dark:bg-slate-950">
        {/* Authentic Quora Brand Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <PlatformBrandLogo id="Quora" />
            <div>
              <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                Northstar Ops Team
              </p>
              <p className="text-[10px] text-slate-500">
                B2B SaaS Growth &amp; SEO · Updated 3h ago
              </p>
            </div>
          </div>
          <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-[#B92B27] dark:bg-rose-950 dark:text-rose-300">
            Authority Answer
          </span>
        </div>

        <h4 className="mt-3 font-serif text-base font-bold leading-snug text-slate-900 dark:text-slate-100">
          Why do most B2B SaaS free trials fail to activate users by Day 3?
        </h4>

        <p className="mt-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          <strong className="text-slate-900 dark:text-slate-100">Direct Answer:</strong> Most
          trials overload new users with a 7-step feature tour before they experience a single win.
          Replacing generic welcome emails with one behavioral Day-3 nudge tied to a pre-built
          template lifts activation by 31%.
        </p>

        {/* Authentic Quora Upvote Pill Bar */}
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:text-slate-400">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[#2E69FF] dark:border-slate-700 dark:bg-slate-900">
            <ArrowBigUp className="h-4 w-4" aria-hidden="true" />
            <span>Upvote · 184</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1">
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> 19
            </span>
            <span className="inline-flex items-center gap-1">
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" /> Share
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Authentic native preview cards for Facebook, X, Threads
  return (
    <div className="mx-auto w-full max-w-[460px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-md dark:border-slate-700 dark:bg-slate-950">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <PlatformBrandLogo id={platform.id} />
          <div>
            <p className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
              Northstar Ops · {platform.name}
            </p>
            <p className="text-[10px] text-slate-500">
              {platform.formatTag} · {platform.aspectLabel}
            </p>
          </div>
        </div>
        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-[#3B5BDB] dark:bg-blue-950 dark:text-blue-300">
          Ready to Post
        </span>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
        {platform.id === "X"
          ? "1/5 Most B2B SaaS trials die on Day 3. Here is the exact behavioral email data from 140+ cohorts:"
          : platform.id === "Threads"
          ? "Unpopular SaaS take: delete your 7-step product tour. Send one Day-3 prompt linking to a ready template instead."
          : "New benchmark study live: how a 3-line Day-3 activation email outperforms static product tours by 31%."}
      </p>

      {/* Embedded 16:9 Designed Graphic Card */}
      <div className="mt-3 overflow-hidden rounded-xl border border-slate-800 bg-[#0B1222]">
        <svg viewBox="0 0 420 190" className="h-auto w-full" aria-hidden="true">
          <rect width="420" height="190" fill="#0f172a" />
          <circle cx="380" cy="30" r="70" fill="#5271FF" fillOpacity="0.22" />
          <text x="20" y="34" fill="#93b4ff" fontSize="9.5" fontWeight="800" letterSpacing="1">
            NORTHSTAR OPS · {platform.name.toUpperCase()} VISUAL CARD
          </text>
          <text x="20" y="64" fill="#ffffff" fontSize="17" fontWeight="800">
            Day-3 Behavioral Nudge: +31% Activation Lift
          </text>
          <rect x="20" y="84" width="380" height="18" rx="6" fill="#1e293b" />
          <rect x="20" y="84" width="286" height="18" rx="6" fill="#5271FF" />
          <text x="314" y="97" fill="#ffffff" fontSize="10.5" fontWeight="800">
            68%
          </text>
          <rect x="20" y="114" width="380" height="18" rx="6" fill="#1e293b" />
          <rect x="20" y="114" width="142" height="18" rx="6" fill="#64748b" />
          <text x="170" y="127" fill="#cbd5e1" fontSize="10.5" fontWeight="700">
            23% Baseline
          </text>
          <text x="20" y="168" fill="#64748b" fontSize="10" fontWeight="600">
            Exported as Crisp SVG/PNG · northstarops.io
          </text>
        </svg>
      </div>

      {platform.id === "Threads" && (
        <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <strong className="text-slate-900 dark:text-slate-100">Auto Self-Reply:</strong> Drop
          &ldquo;template&rdquo; below if you want the 3-line Day-3 copy we use.
        </div>
      )}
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
      className={`${s.sectionAnchor} py-14 md:py-20`}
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
            className={`${s.sectionHeading} mt-3`}
          >
            One Article or Keyword. Ten Platform-Native Campaigns.
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            Turn any finished article—or start straight from a keyword—into designed carousels,
            vertical pins, video scripts, community posts, and HTML newsletters, then publish live
            in 1 click across 8 connected social accounts (including Bluesky, LinkedIn, Meta,
            Pinterest, YouTube Shorts, and TikTok).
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

      {/* 10-Channel Interactive Selector Pills With Official Brand Logos */}
      <div className="mb-5 flex flex-wrap gap-2">
        {filtered.map((platform) => {
          const isActive = platform.id === activePlatform.id;
          return (
            <button
              key={platform.id}
              type="button"
              onClick={() => setActiveId(platform.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-all duration-200 ${
                isActive
                  ? "border-[#5271FF] bg-[#5271FF] text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-[#5271FF] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              <PlatformBrandLogo id={platform.id} />
              <span>{platform.name}</span>
            </button>
          );
        })}
      </div>

      {/* Generous Full-Height Split Stage */}
      <div
        key={activePlatform.id}
        className={`${s.panelReveal} ${s.surfaceCard} grid min-h-[560px] grid-cols-1 items-center gap-8 rounded-3xl p-6 sm:p-8 lg:grid-cols-12`}
      >
        <div className="lg:col-span-5 flex flex-col justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <PlatformBrandLogo id={activePlatform.id} />
              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-[#3B5BDB] dark:bg-blue-950 dark:text-blue-300">
                {activePlatform.aspectLabel}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {activePlatform.formatTag}
              </span>
              {activePlatform.directPublish && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                  {activePlatform.directPublish === "video"
                    ? "1-Click Direct Video (Pro+)"
                    : "1-Click Direct Publish"}
                </span>
              )}
            </div>

            <h3 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-slate-50 sm:text-2xl">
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
            className="group inline-flex w-fit items-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#3B5BDB]"
          >
            <span>Open {activePlatform.name} Studio</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>

        <div className={`${s.dotGridSubtle} lg:col-span-7 flex min-h-[480px] flex-col justify-between rounded-2xl border border-slate-200/90 bg-slate-50/85 p-4 dark:border-slate-800 dark:bg-slate-950/70 sm:p-6`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5 dark:border-slate-800">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] font-bold text-slate-700 dark:text-slate-300">
              <PlatformBrandLogo id={activePlatform.id} />
              <span>Native Preview · {activePlatform.aspectLabel}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              Auto-Formatted from Article
            </span>
          </div>
          <div className="flex flex-1 items-center justify-center">
            <PlatformMockup platform={activePlatform} />
          </div>
        </div>
      </div>

      {/* Email Newsletter Companion Strip */}
      <div className={`${s.surfaceCard} mt-6 rounded-3xl p-6 sm:p-7`}>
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
