"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowBigDown,
  ArrowBigUp,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  MessageCircle,
  Play,
  Repeat2,
  Send,
  ThumbsUp,
} from "lucide-react";
import { SocialBrandIcon } from "@/features/studio/SocialBrandIcon";
import {
  EMAIL_NEWSLETTER_FEATURES,
  SOCIAL_PLATFORM_FEATURES,
  type FeaturesSocialChannelId,
  type SocialPlatformFeature,
} from "./studio-features-data";
import s from "./studio-features.module.css";

type CategoryFilter = "all" | "visual" | "video" | "editorial";

const LINKEDIN_SLIDES = [
  {
    badge: "01 / 03 · FRAMEWORK",
    headline: "Why Day-3 Emails Beat Product Tours",
    stat: "+31%",
    statLabel: "First-Workflow Activation Lift",
    bars: [
      { label: "Day-3 Email", w: 185, c: "#10b981" },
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
    headline: "Compound Organic + Social Growth",
    stat: "3.4×",
    statLabel: "Team Seat Expansion Rate",
    bars: [
      { label: "Studio Stack", w: 205, c: "#5271FF" },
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
    accent: "#10b981",
  },
  {
    eyebrow: "THE 5-MINUTE RULE · 02/03",
    title: "Skip 7-Step Tours. Link One Ready Template.",
    kpi: "4.8 min",
    kpiSub: "Median time to first user win",
    accent: "#5271FF",
  },
  {
    eyebrow: "SAVE THIS CHECKLIST · 03/03",
    title: "Turn 1 Pillar Guide Into Guided Channel Plays",
    kpi: "14+",
    kpiSub: "Platform-native playbooks in Studio",
    accent: "#10b981",
  },
];

function PlatformMockup({ platform }: { platform: SocialPlatformFeature }) {
  const [liSlide, setLiSlide] = useState(0);
  const [igSlide, setIgSlide] = useState(0);

  if (platform.id === "LinkedIn") {
    const slide = LINKEDIN_SLIDES[liSlide];
    return (
      <div className="mx-auto w-full max-w-[460px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md dark:border-slate-700 dark:bg-slate-950">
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
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                B2B Growth &amp; SEO Playbooks · 2h · Public
              </p>
            </div>
          </div>
          <SocialBrandIcon channel="LinkedIn" size={24} />
        </div>

        <p className="px-4 pb-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          Most B2B teams pour budget into acquisition—then lose half their trial signups before
          Day 3. Swipe the 3-slide benchmark deck grounded in our Brand Knowledge Vault:
        </p>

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

              <line x1="22" y1="212" x2="398" y2="212" stroke="#1e293b" />
              <text x="22" y="238" fill="#94a3b8" fontSize="10.5" fontWeight="700">
                NORTHSTAR OPS · 2027 BENCHMARK DECK
              </text>
              <text x="398" y="238" textAnchor="end" fill="#93b4ff" fontSize="10.5" fontWeight="700">
                Swipe →
              </text>
            </svg>
          </div>

          <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950/90 px-4 py-2 text-white">
            <span className="font-mono text-[11px] font-bold text-slate-400">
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
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-sky-500 p-0.5">
              <div className="flex h-full w-full items-center justify-center rounded-full bg-slate-950 text-[10px] font-extrabold text-white">
                NO
              </div>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900 dark:text-slate-100">northstarops</p>
              <p className="text-[11px] text-slate-500">4:5 Carousel Blueprint · Media Gated</p>
            </div>
          </div>
          <SocialBrandIcon channel="Instagram" size={24} />
        </div>

        <div className="relative bg-[#0B1222]">
          <div key={igSlide} className={s.panelReveal}>
            <svg viewBox="0 0 360 360" className="h-auto w-full" role="img" aria-label={slide.title}>
              <defs>
                <radialGradient id="igGlow" cx="85%" cy="15%" r="70%">
                  <stop offset="0%" stopColor={slide.accent} stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#0b1020" stopOpacity="0" />
                </radialGradient>
              </defs>
              <rect width="360" height="360" fill="#0b1020" />
              <rect width="360" height="360" fill="url(#igGlow)" />
              {[72, 144, 216, 288].map((pos) => (
                <line key={pos} x1={pos} y1="0" x2={pos} y2="360" stroke="#ffffff" strokeOpacity="0.04" />
              ))}
              <rect x="26" y="28" width="194" height="24" rx="12" fill={slide.accent} fillOpacity="0.2" stroke={slide.accent} strokeOpacity="0.5" />
              <text x="38" y="43.5" fill="#e2e8f0" fontSize="9.5" fontWeight="800" letterSpacing="1">
                {slide.eyebrow}
              </text>

              <text x="26" y="96" fill="#ffffff" fontSize="23" fontWeight="800">
                {slide.title.slice(0, 22)}
              </text>
              <text x="26" y="126" fill="#ffffff" fontSize="23" fontWeight="800">
                {slide.title.slice(22)}
              </text>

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
      <div className="mx-auto w-full max-w-[300px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-md dark:border-slate-700 dark:bg-slate-950">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <SocialBrandIcon channel="Pinterest" size={24} />
            <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
              2:3 Vertical SEO Pin
            </span>
          </div>
          <span className="rounded-full bg-[#E60023] px-3.5 py-1 text-xs font-bold text-white shadow-sm">
            Save
          </span>
        </div>

        <div className="mx-3 aspect-[2/3] overflow-hidden rounded-2xl bg-[#0B1222]">
          <svg viewBox="0 0 300 450" className="h-full w-full" role="img" aria-label="4-Step SaaS Activation Roadmap Pinterest Pin">
            <defs>
              <linearGradient id="pinBg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#132245" />
                <stop offset="100%" stopColor="#0b1020" />
              </linearGradient>
            </defs>
            <rect width="300" height="450" fill="url(#pinBg)" />
            <rect x="20" y="22" width="154" height="22" rx="11" fill="#5271FF" />
            <text x="32" y="36.5" fill="#ffffff" fontSize="9.5" fontWeight="800" letterSpacing="1">
              2027 GROWTH CHEATSHEET
            </text>
            <text x="20" y="78" fill="#ffffff" fontSize="22" fontWeight="900">
              4-Step B2B Trial
            </text>
            <text x="20" y="106" fill="#93b4ff" fontSize="22" fontWeight="900">
              Activation Roadmap
            </text>

            <line x1="40" y1="152" x2="40" y2="372" stroke="#5271FF" strokeWidth="3" />
            {[
              { y: 152, n: "01", t: "Sync Brand DNA & Vault", s: "4-way keyword alignment" },
              { y: 224, n: "02", t: "Replace Tours With 1 Template", s: "Cut setup time to 5 min" },
              { y: 296, n: "03", t: "Trigger Day-3 Smart Nudge", s: "+31% workflow completion" },
              { y: 368, n: "04", t: "Verify & Ship Fresh Pixels", s: "7–14d URL cooldown safe" },
            ].map((item) => (
              <g key={item.n}>
                <circle cx="40" cy={item.y} r="14" fill="#5271FF" />
                <text x="40" y={item.y + 4} textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">
                  {item.n}
                </text>
                <rect x="64" y={item.y - 24} width="216" height="48" rx="10" fill="#16213a" stroke="#28375a" />
                <text x="76" y={item.y - 4} fill="#ffffff" fontSize="11.5" fontWeight="800">
                  {item.t}
                </text>
                <text x="76" y={item.y + 13} fill="#94a3b8" fontSize="10">
                  {item.s}
                </text>
              </g>
            ))}

            <rect x="0" y="414" width="300" height="36" fill="#090e1a" />
            <text x="150" y="436" textAnchor="middle" fill="#93b4ff" fontSize="11" fontWeight="800" letterSpacing="1">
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
        <div className="relative flex aspect-video flex-col justify-between bg-gradient-to-br from-slate-950 via-[#14224a] to-slate-950 p-5 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SocialBrandIcon channel="YouTube" size={24} />
              <span className="font-mono text-[11px] font-bold text-slate-200">
                Long-Form + Shorts Blueprint
              </span>
            </div>
            <span className="rounded-md bg-slate-950/80 px-2 py-0.5 font-mono text-[11px] font-bold">
              00:54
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
            <div className="mt-1.5 flex justify-between font-mono text-[10.5px] text-slate-300">
              <span>00:18 · Beat 2: Day-3 Behavioral Nudge</span>
              <span>Direct MP4 Upload (Pro+)</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between px-4 py-3 text-xs">
          <div>
            <p className="font-bold text-slate-900 dark:text-slate-100">
              How Top B2B SaaS Teams Fix Day-3 Trial Drop-Off
            </p>
            <p className="text-[11px] text-slate-500">Northstar Ops · Timestamped Script &amp; A/B Titles</p>
          </div>
        </div>
      </div>
    );
  }

  if (platform.id === "TikTok") {
    return (
      <div className="mx-auto w-full max-w-[300px] overflow-hidden rounded-[28px] border-4 border-slate-800 bg-gradient-to-b from-[#0f172a] via-[#132245] to-slate-950 p-4 text-white shadow-lg">
        <div className="flex items-center justify-between text-xs font-bold">
          <SocialBrandIcon channel="TikTok" size={24} />
          <span className="font-mono text-[11px] text-slate-300">9:16 Shootable Script</span>
          <span className="font-mono text-[11px] text-slate-400">00:45</span>
        </div>

        <div className="mt-6 space-y-3">
          <span className="inline-block rounded-md bg-[#FE2C55] px-2.5 py-1 text-[10.5px] font-extrabold uppercase">
            0–3s Retention Hook
          </span>
          <div className="rounded-xl border border-white/15 bg-slate-950/70 p-3.5">
            <p className="text-sm font-extrabold leading-snug">
              &ldquo;Delete your 7-step product tour. Send this 3-line Day-3 email instead.&rdquo;
            </p>
          </div>
          <div className="space-y-2 rounded-xl bg-white/10 p-3 text-xs text-slate-200">
            <p>
              <strong className="text-emerald-300">0:04–0:22:</strong> Cut to +31% cohort chart
            </p>
            <p>
              <strong className="text-emerald-300">0:23–0:45:</strong> Show starter template link
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[11px] text-slate-300">
          <span>@northstarops</span>
          <span className="text-emerald-300">MP4 Direct (Pro+)</span>
        </div>
      </div>
    );
  }

  if (platform.id === "Substack" || platform.id === "Medium") {
    const isSubstack = platform.id === "Substack";
    return (
      <div className="mx-auto w-full max-w-[460px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-md dark:border-slate-700 dark:bg-slate-950">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <SocialBrandIcon channel={platform.id} size={26} />
            <div>
              <p className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
                Northstar Ops · {platform.name}
              </p>
              <p className="text-[11px] text-slate-500">
                {isSubstack ? "Substack Note + Essay Lead" : "Canonical Syndication Essay"}
              </p>
            </div>
          </div>
          <span className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
            Copy-Native Ready
          </span>
        </div>

        <h4 className="mt-3.5 font-serif text-lg font-bold leading-snug text-slate-900 dark:text-white">
          Why Day-3 Behavioral Emails Outperform 7-Step SaaS Product Tours
        </h4>
        <p className="mt-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          {isSubstack
            ? "Most B2B teams treat onboarding like a museum tour. Across 140 cohorts we tracked in 2027, cutting the tour and sending one Day-3 nudge lifted activation by 31%. Full breakdown + template in this week's issue."
            : "Framed with a narrative opening tailored for Medium publication editors—with your canonical URL pre-configured to protect northstarops.io search rankings."}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 font-mono text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span>{isSubstack ? "Restack-ready Note + Issue" : "rel=canonical verified"}</span>
          <span className="text-[#4361EE] dark:text-[#93B4FF]">Brand Vault Grounded</span>
        </div>
      </div>
    );
  }

  if (platform.id === "Reddit") {
    return (
      <div className="mx-auto w-full max-w-[460px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-md dark:border-slate-700 dark:bg-slate-950">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <SocialBrandIcon channel="Reddit" size={24} />
            <div className="text-xs">
              <span className="font-extrabold text-slate-900 dark:text-slate-100">r/SaaS</span>
              <span className="text-slate-500"> · u/northstarops · Zero-Promo Format</span>
            </div>
          </div>
          <span className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
            Zero-Ban Safe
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
            <li>• Discussion prompt at the end—zero promotional links in body.</li>
          </ul>
        </div>

        <div className="mt-3.5 flex items-center gap-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <ArrowBigUp className="h-4 w-4 text-[#FF4500]" aria-hidden="true" />
            <ArrowBigDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
            <span>Community-First Format</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> Discussion Prompt Ready
          </span>
        </div>
      </div>
    );
  }

  if (platform.id === "Quora") {
    return (
      <div className="mx-auto w-full max-w-[460px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-md dark:border-slate-700 dark:bg-slate-950">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <SocialBrandIcon channel="Quora" size={24} />
            <div>
              <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                Northstar Ops Team
              </p>
              <p className="text-[11px] text-slate-500">
                B2B SaaS Growth &amp; SEO · Evergreen Authority Answer
              </p>
            </div>
          </div>
          <span className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
            Direct Lead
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

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 font-mono text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span>2-Sentence Lead · Proof Grounded</span>
          <span className="text-[#4361EE] dark:text-[#93B4FF]">Copy-Native Ready</span>
        </div>
      </div>
    );
  }

  // Connected native cards for X, Threads, Bluesky, Facebook
  const isThread = platform.id === "X" || platform.id === "Bluesky";
  return (
    <div className="mx-auto w-full max-w-[460px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-md dark:border-slate-700 dark:bg-slate-950">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <SocialBrandIcon channel={platform.id} size={26} />
          <div>
            <p className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
              Northstar Ops · {platform.name}
            </p>
            <p className="text-[11px] text-slate-500">
              {platform.formatTag} · {platform.aspectLabel}
            </p>
          </div>
        </div>
        <span className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
          {platform.publishMode === "copy-native" ? "Copy-Native" : "✓ Direct OAuth"}
        </span>
      </div>

      {isThread ? (
        <div className="mt-3.5 space-y-2.5">
          {[
            "1/ Most B2B SaaS trials die on Day 3. Here is the exact behavioral email data from 140+ cohorts:",
            "2/ Cutting 7-step feature tours and sending one Day-3 nudge linked to a starter template lifted activation +31%.",
            "3/ Full benchmark table + checklist in our Brand Vault breakdown below (kept out of post #1 to protect reach).",
          ].map((post, idx) => (
            <div key={post} className="flex gap-2.5">
              <div className="flex flex-col items-center">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-900 font-mono text-[11px] font-bold text-white dark:bg-slate-800">
                  {idx + 1}
                </span>
                {idx < 2 && <span className="my-1 w-0.5 flex-1 bg-slate-200 dark:bg-slate-700" />}
              </div>
              <p className="flex-1 rounded-xl border border-slate-200 bg-slate-50/75 px-3 py-2 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                {post}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <>
          <p className="mt-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            {platform.id === "Threads"
              ? "Unpopular SaaS take: delete your 7-step product tour. Send one Day-3 prompt linking to a ready template instead."
              : "New 2027 benchmark study live: how a 3-line Day-3 activation email outperforms static product tours by 31%."}
          </p>

          <div className="mt-3 overflow-hidden rounded-xl border border-slate-800 bg-[#0B1222]">
            <svg viewBox="0 0 420 190" className="h-auto w-full" aria-hidden="true">
              <rect width="420" height="190" fill="#0f172a" />
              <circle cx="380" cy="30" r="70" fill="#5271FF" fillOpacity="0.22" />
              <text x="20" y="34" fill="#93b4ff" fontSize="9.5" fontWeight="800" letterSpacing="1">
                NORTHSTAR OPS · {platform.name.toUpperCase()} VISUAL BRIEF
              </text>
              <text x="20" y="64" fill="#ffffff" fontSize="17" fontWeight="800">
                Day-3 Behavioral Nudge: +31% Activation Lift
              </text>
              <rect x="20" y="84" width="380" height="18" rx="6" fill="#1e293b" />
              <rect x="20" y="84" width="286" height="18" rx="6" fill="#10b981" />
              <text x="314" y="97" fill="#ffffff" fontSize="10.5" fontWeight="800">
                68%
              </text>
              <rect x="20" y="114" width="380" height="18" rx="6" fill="#1e293b" />
              <rect x="20" y="114" width="142" height="18" rx="6" fill="#64748b" />
              <text x="170" y="127" fill="#cbd5e1" fontSize="10.5" fontWeight="700">
                23% Baseline
              </text>
              <text x="20" y="168" fill="#64748b" fontSize="10" fontWeight="600">
                Brand Vault Grounded · northstarops.io
              </text>
            </svg>
          </div>
        </>
      )}

      {platform.id === "Threads" && (
        <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <strong className="text-slate-900 dark:text-slate-100">Self-Reply Prompt:</strong> Drop
          &ldquo;template&rdquo; below if you want the 3-line Day-3 copy we use.
        </div>
      )}
    </div>
  );
}

export function SocialChannelsShowcase() {
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [activeId, setActiveId] = useState<FeaturesSocialChannelId>("LinkedIn");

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
          <p className={s.eyebrowPill}>Guided 14+ Social, Video &amp; Email Studio</p>
          <h2 id="social-studio-heading" className={`${s.sectionHeading} mt-2.5`}>
            Platform-Native Playbooks Built Step-by-Step—Zero Generic Blasts
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            Every channel runs its own 3-stage strategist flow (Platform DNA &amp; Audit → Grounded
            Idea Cards → Authority Composer) with media gates, Neutral CA/PCA effort scoring, 8
            Direct OAuth APIs, 6 Copy-Native playbooks, and auto-drafted Email Newsletters.
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: "All 13 Socials" },
              { id: "visual", label: "Visual & Pins" },
              { id: "video", label: "Video & Shorts" },
              { id: "editorial", label: "Editorial & Threads" },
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
              className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                category === cat.id
                  ? "border-[#5271FF] bg-[#5271FF] text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-[#5271FF]/40 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-300"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* 13-Channel Official Buffer-Style Icon Dock */}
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
                  : "border-slate-200 bg-white text-slate-700 hover:border-[#5271FF]/50 hover:text-[#4361EE] dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-300"
              }`}
            >
              <SocialBrandIcon channel={platform.id} size={22} />
              <span>{platform.name}</span>
            </button>
          );
        })}
      </div>

      {/* Split Stage */}
      <div
        key={activePlatform.id}
        className={`${s.panelReveal} ${s.surfaceCard} grid min-h-[540px] grid-cols-1 items-center gap-8 rounded-[26px] p-6 sm:p-8 lg:grid-cols-12`}
      >
        <div className="flex flex-col justify-between gap-6 lg:col-span-5">
          <div>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <SocialBrandIcon channel={activePlatform.id} size={28} />
              <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                {activePlatform.aspectLabel}
              </span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span
                className={`font-mono font-semibold ${
                  activePlatform.publishMode === "copy-native"
                    ? "text-[#4361EE] dark:text-[#93B4FF]"
                    : "text-emerald-700 dark:text-emerald-400"
                }`}
              >
                {activePlatform.publishMode === "oauth-video"
                  ? "✓ Direct Video OAuth (Pro+)"
                  : activePlatform.publishMode === "oauth-text-image"
                    ? "✓ Direct OAuth Publish"
                    : "Copy-Native 2027 Playbook"}
              </span>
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
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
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
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div
          className={`${s.dotGridSubtle} flex min-h-[480px] flex-col justify-between rounded-2xl border border-slate-200/90 bg-slate-50/85 p-4 dark:border-slate-800 dark:bg-slate-950/70 sm:p-6 lg:col-span-7`}
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5 dark:border-slate-800">
            <span className="inline-flex items-center gap-2 font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
              <SocialBrandIcon channel={activePlatform.id} size={20} />
              <span>Stage 03 Preview · {activePlatform.aspectLabel}</span>
            </span>
            <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              ✓ 3-Stage Guided Playbook
            </span>
          </div>
          <div className="flex flex-1 items-center justify-center">
            <PlatformMockup platform={activePlatform} />
          </div>
        </div>
      </div>

      {/* Channel 14: Auto-Drafted Email Newsletter Companion Strip */}
      <div className={`${s.surfaceCard} mt-6 rounded-[26px] p-6 sm:p-7`}>
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-2.5">
              <SocialBrandIcon channel="Email" size={26} />
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#4361EE] dark:text-[#93B4FF]">
                Channel 14 · Auto-Drafted Email Studio
              </span>
            </div>
            <h3 className="mt-3 text-lg font-extrabold text-slate-900 dark:text-slate-100">
              Brand-Matched HTML Newsletters Generated With Every Article
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Ship a scannable subscriber digest automatically drafted alongside every published
              article—complete with A/B subject lines, preheaders, and clean HTML export.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:col-span-7">
            {EMAIL_NEWSLETTER_FEATURES.map((feat) => (
              <div
                key={feat}
                className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs font-medium leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-[#0B1222] dark:text-slate-300"
              >
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <span>{feat}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
