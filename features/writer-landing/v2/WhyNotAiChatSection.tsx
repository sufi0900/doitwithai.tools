"use client";

import React, { useEffect, useState } from "react";
import { Check, Sparkles, X } from "lucide-react";

const LEFT_PHOTO_URL =
  "https://assets.doitwithai.tools/images/writer-landing/manual-chat-overwhelmed.jpeg";
const RIGHT_PHOTO_URL =
  "https://assets.doitwithai.tools/images/writer-landing/content-writer-happy.jpeg";

interface FloatingPillItem {
  title: string;
  detail: string;
  positionClass: string;
  floatClass: string;
  delay: string;
}

const MANUAL_FLOATING_PILLS: FloatingPillItem[] = [
  {
    title: "Re-paste Brand DNA",
    detail: "Forgets tone every chat",
    positionClass: "top-14 right-3 sm:top-5 sm:right-4",
    floatClass: "whynot-float-1",
    delay: "0s",
  },
  {
    title: "Check Live SERPs",
    detail: "10 rival tabs open",
    positionClass: "top-[34%] left-3 sm:left-4",
    floatClass: "whynot-float-2",
    delay: "0.7s",
  },
  {
    title: "Verify Facts & Links",
    detail: "Fix hallucinated URLs",
    positionClass: "bottom-16 right-3 sm:bottom-[22%] sm:right-4",
    floatClass: "whynot-float-3",
    delay: "1.3s",
  },
  {
    title: "Hunt Visuals & HTML",
    detail: "Stock photos & WP paste",
    positionClass: "bottom-3.5 left-4 sm:bottom-4 sm:left-5",
    floatClass: "whynot-float-4",
    delay: "1.9s",
  },
];

const STUDIO_FLOATING_PILLS: FloatingPillItem[] = [
  {
    title: "Brand DNA Synced",
    detail: "Voice & sitemap loaded",
    positionClass: "top-14 right-3 sm:top-5 sm:right-4",
    floatClass: "whynot-float-2",
    delay: "0.2s",
  },
  {
    title: "Live SERP Brief",
    detail: "Rivals & NLP mapped",
    positionClass: "top-[30%] left-3 sm:left-4",
    floatClass: "whynot-float-1",
    delay: "0.9s",
  },
  {
    title: "Citations & HD Visuals",
    detail: "Verified + AI photos",
    positionClass: "bottom-16 right-3 sm:bottom-[22%] sm:right-4",
    floatClass: "whynot-float-4",
    delay: "1.5s",
  },
  {
    title: "1-Click Publish Ready",
    detail: "Clean WordPress export",
    positionClass: "bottom-3.5 left-4 sm:bottom-4 sm:left-5",
    floatClass: "whynot-float-3",
    delay: "2.1s",
  },
];

function AiChatLogoDock() {
  return (
    <div className="whynot-float-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/80 px-3 py-1.5 backdrop-blur-md shadow-[0_10px_25px_-6px_rgba(0,0,0,0.65)]">
      <div className="flex items-center -space-x-1">
        {/* ChatGPT */}
        <span
          title="ChatGPT"
          className="grid h-5 w-5 place-items-center rounded-full border border-white/15 bg-slate-900 text-white"
        >
          <svg viewBox="0 0 24 24" className="h-3 w-3" fill="currentColor" aria-hidden="true">
            <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" />
          </svg>
        </span>
        {/* Claude */}
        <span
          title="Claude"
          className="grid h-5 w-5 place-items-center rounded-full border border-white/15 bg-slate-900 text-[#D97757]"
        >
          <svg viewBox="0 0 24 24" className="h-3 w-3" fill="currentColor" aria-hidden="true">
            <path d="M12 2.25a.9.9 0 0 1 .9.9v5.92l4.18-4.18a.9.9 0 1 1 1.27 1.27L14.17 10.35h5.92a.9.9 0 1 1 0 1.8h-5.92l4.18 4.18a.9.9 0 1 1-1.27 1.27L12.9 13.42v5.92a.9.9 0 1 1-1.8 0v-5.92l-4.18 4.18a.9.9 0 1 1-1.27-1.27l4.18-4.18H3.91a.9.9 0 1 1 0-1.8h5.92L5.65 6.16a.9.9 0 1 1 1.27-1.27l4.18 4.18V3.15a.9.9 0 0 1 .9-.9z" />
          </svg>
        </span>
        {/* Gemini */}
        <span
          title="Gemini"
          className="grid h-5 w-5 place-items-center rounded-full border border-white/15 bg-slate-900"
        >
          <svg viewBox="0 0 24 24" className="h-3 w-3" aria-hidden="true">
            <defs>
              <linearGradient id="whyNotGemGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#60A5FA" />
                <stop offset="100%" stopColor="#A78BFA" />
              </linearGradient>
            </defs>
            <path
              fill="url(#whyNotGemGrad)"
              d="M12 2c.5 5.2 4.8 9.5 10 10-5.2.5-9.5 4.8-10 10-.5-5.2-4.8-9.5-10-10 5.2-.5 9.5-4.8 10-10z"
            />
          </svg>
        </span>
        {/* Perplexity */}
        <span
          title="Perplexity"
          className="grid h-5 w-5 place-items-center rounded-full border border-white/15 bg-slate-900 text-[#4FD1C5]"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-3 w-3"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 2v20" />
            <path d="M5 6.5 12 11l7-4.5" />
            <path d="M5 17.5 12 13l7 4.5" />
            <path d="M5 6.5v11" />
            <path d="M19 6.5v11" />
          </svg>
        </span>
      </div>
      <span className="text-[11px] font-medium text-slate-200">
        Blank Chat Tabs
      </span>
    </div>
  );
}

export function WhyNotAiChatSection({ summary }: { summary: string }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % 4);
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  return (
    <section aria-labelledby="writer-summary" className="my-16 sm:my-24">
      <style>{`
        @keyframes whyNotFloat1 {
          0%, 100% { transform: translate3d(0, 0px, 0); }
          50% { transform: translate3d(0, -6px, 0); }
        }
        @keyframes whyNotFloat2 {
          0%, 100% { transform: translate3d(0, 0px, 0); }
          50% { transform: translate3d(3px, -5px, 0); }
        }
        @keyframes whyNotFloat3 {
          0%, 100% { transform: translate3d(0, 0px, 0); }
          50% { transform: translate3d(-3px, -6px, 0); }
        }
        @keyframes whyNotFloat4 {
          0%, 100% { transform: translate3d(0, 0px, 0); }
          50% { transform: translate3d(2px, -4px, 0); }
        }
        @keyframes whyNotShinySweep {
          0% { transform: translateX(-140%) skewX(-18deg); opacity: 0; }
          18% { opacity: 0.45; }
          52% { transform: translateX(250%) skewX(-18deg); opacity: 0; }
          100% { transform: translateX(250%) skewX(-18deg); opacity: 0; }
        }
        .whynot-float-1 { animation: whyNotFloat1 4.4s ease-in-out infinite; }
        .whynot-float-2 { animation: whyNotFloat2 5.2s ease-in-out infinite; }
        .whynot-float-3 { animation: whyNotFloat3 4.8s ease-in-out infinite; }
        .whynot-float-4 { animation: whyNotFloat4 5.6s ease-in-out infinite; }
        .whynot-shiny-sweep {
          animation: whyNotShinySweep 5s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .whynot-float-1,
          .whynot-float-2,
          .whynot-float-3,
          .whynot-float-4,
          .whynot-shiny-sweep {
            animation: none !important;
          }
        }
      `}</style>

      {/* Centered Section Header */}
      <div className="mx-auto max-w-3xl text-center">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4A6CF7] dark:text-[#93B4FF]">
          Manual AI Chat vs. Connected Studio
        </p>
        <h2
          id="writer-summary"
          className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
        >
          Stop doing the heavy lifting for a blank AI chat.{" "}
          <span className="text-[#5271FF] dark:text-[#7C9AFF]">
            Publish with built-in E-E-A-T.
          </span>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
          {summary}
        </p>
      </div>

      {/* Borderless Editorial Photo Containers with Organic Spatial Floating Cards */}
      <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-7">
        {/* LEFT: Photo IS the Container (Normal / Muted, Borderless) */}
        <div className="flex flex-col">
          <div className="mb-3 flex items-center justify-between px-1">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              Standard AI Chat
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Manual prompt loop
            </span>
          </div>

          <div className="relative overflow-hidden rounded-3xl bg-slate-950 shadow-xl shadow-black/20">
            <div className="relative aspect-[4/3] w-full overflow-hidden">
              <img
                src={LEFT_PHOTO_URL}
                alt="Writer overwhelmed juggling manual prompts across blank AI chat tabs"
                loading="lazy"
                className="h-full w-full object-cover object-center saturate-[0.84]"
              />
              {/* Light vignette so floating elements stay readable without dulling the photo */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-slate-950/35"
              />

              {/* Top-Left Floating AI Model Dock */}
              <div className="absolute left-3 top-3 sm:left-4 sm:top-4">
                <AiChatLogoDock />
              </div>

              {/* Organic Scattered Floating Friction Pills (Desktop / Tablet) */}
              {MANUAL_FLOATING_PILLS.map((pill, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <div
                    key={pill.title}
                    style={{ animationDelay: pill.delay }}
                    className={`absolute hidden max-w-[205px] rounded-2xl border px-3 py-2 backdrop-blur-md transition-all duration-500 sm:block ${pill.positionClass} ${pill.floatClass} ${
                      isActive
                        ? "border-rose-400/55 bg-slate-950/90 shadow-[0_14px_32px_-8px_rgba(244,63,94,0.35)] scale-[1.03]"
                        : "border-white/15 bg-slate-950/78 shadow-[0_12px_28px_-8px_rgba(0,0,0,0.6)]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`grid h-6 w-6 shrink-0 place-items-center rounded-full transition-colors duration-300 ${
                          isActive
                            ? "bg-rose-500/25 text-rose-300"
                            : "bg-rose-500/15 text-rose-400"
                        }`}
                      >
                        <X className="h-3.5 w-3.5" strokeWidth={2.5} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-white">
                          {pill.title}
                        </p>
                        <p className="truncate text-[10.5px] text-slate-300/90">
                          {pill.detail}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Mobile-only compact pill grid below photo */}
            <div className="grid grid-cols-1 gap-2 bg-slate-950/95 p-3.5 sm:hidden">
              {MANUAL_FLOATING_PILLS.map((pill, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <div
                    key={pill.title}
                    className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 transition-colors ${
                      isActive
                        ? "border-rose-400/45 bg-slate-900"
                        : "border-white/10 bg-slate-900/60"
                    }`}
                  >
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-rose-500/15 text-rose-400">
                      <X className="h-3 w-3" strokeWidth={2.5} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white">{pill.title}</p>
                      <p className="text-[11px] text-slate-400">{pill.detail}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT: Photo IS the Container (Radiant Shiny Finish, Borderless Feel) */}
        <div className="flex flex-col">
          <div className="mb-3 flex items-center justify-between px-1">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A6CF7] dark:text-[#93B4FF]">
              <Sparkles className="h-3.5 w-3.5" />
              Do It With AI Studio
            </span>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              Automated end to end
            </span>
          </div>

          <div className="group relative">
            {/* Soft Ambient Shiny Aura behind Right Photo */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-1.5 rounded-[28px] bg-gradient-to-tr from-[#5271FF]/35 via-sky-400/20 to-emerald-400/35 opacity-75 blur-xl transition-opacity duration-500 group-hover:opacity-100"
            />

            <div className="relative overflow-hidden rounded-3xl bg-[#0A1124] shadow-[0_20px_50px_-15px_rgba(82,113,255,0.45)] ring-1 ring-[#7C9AFF]/35">
              {/* Animated Diagonal Specular Shiny Light Sweep */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-3xl"
              >
                <div className="whynot-shiny-sweep absolute -inset-y-10 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent dark:via-[#93B4FF]/22" />
              </div>

              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <img
                  src={RIGHT_PHOTO_URL}
                  alt="Celebrating writer looking at laptop as DoItWithAI Content Writer automates research, visuals, and SEO"
                  loading="lazy"
                  className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.02]"
                />
                {/* Crisp subtle studio vignette */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A1124]/60 via-transparent to-[#0A1124]/30"
                />

                {/* Top-Left Floating Live Studio Pill */}
                <div className="whynot-float-4 absolute left-3 top-3 z-10 inline-flex items-center gap-2 rounded-full border border-[#7C9AFF]/40 bg-[#0D1630]/85 px-3 py-1.5 backdrop-blur-md shadow-[0_10px_25px_-6px_rgba(82,113,255,0.5)] sm:left-4 sm:top-4">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.95)]" />
                  <span className="text-[11px] font-semibold text-white">
                    DoItWithAI Writer
                  </span>
                  <span className="rounded-full bg-emerald-400/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                    94/100
                  </span>
                </div>

                {/* Organic Scattered Floating Automation Pills (Desktop / Tablet) */}
                {STUDIO_FLOATING_PILLS.map((pill, idx) => {
                  const isActive = activeIndex === idx;
                  return (
                    <div
                      key={pill.title}
                      style={{ animationDelay: pill.delay }}
                      className={`absolute z-10 hidden max-w-[210px] rounded-2xl border px-3 py-2 backdrop-blur-md transition-all duration-500 sm:block ${pill.positionClass} ${pill.floatClass} ${
                        isActive
                          ? "border-emerald-400/60 bg-[#0D1833]/92 shadow-[0_14px_34px_-8px_rgba(16,185,129,0.38)] scale-[1.03]"
                          : "border-white/20 bg-[#0C142B]/80 shadow-[0_12px_28px_-8px_rgba(0,0,0,0.55)]"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`grid h-6 w-6 shrink-0 place-items-center rounded-full transition-colors duration-300 ${
                            isActive
                              ? "bg-emerald-400/25 text-emerald-300"
                              : "bg-emerald-500/18 text-emerald-400"
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" strokeWidth={2.75} />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-white">
                            {pill.title}
                          </p>
                          <p className="truncate text-[10.5px] text-slate-200/90">
                            {pill.detail}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Mobile-only compact pill grid below photo */}
              <div className="grid grid-cols-1 gap-2 bg-[#0A1124]/95 p-3.5 sm:hidden">
                {STUDIO_FLOATING_PILLS.map((pill, idx) => {
                  const isActive = activeIndex === idx;
                  return (
                    <div
                      key={pill.title}
                      className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 transition-colors ${
                        isActive
                          ? "border-emerald-400/50 bg-[#101D3D]"
                          : "border-white/12 bg-[#0E1730]/75"
                      }`}
                    >
                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-500/18 text-emerald-400">
                        <Check className="h-3 w-3" strokeWidth={2.75} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white">{pill.title}</p>
                        <p className="text-[11px] text-slate-300">{pill.detail}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
