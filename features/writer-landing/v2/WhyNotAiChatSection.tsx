"use client";

import React, { useEffect, useState } from "react";
import { Check, Sparkles, X } from "lucide-react";

const LEFT_PHOTO_URL =
  "https://assets.doitwithai.tools/images/writer-landing/manual-chat-overwhelmed.jpeg";
const RIGHT_PHOTO_URL =
  "https://assets.doitwithai.tools/images/writer-landing/content-writer-happy.jpeg";

interface FloatingCardItem {
  title: string;
  detail: string;
}

const MANUAL_FRICTION_CARDS: FloatingCardItem[] = [
  {
    title: "Re-paste Brand DNA",
    detail: "Every blank chat forgets your tone & offers",
  },
  {
    title: "Check Live SERPs",
    detail: "Open 10 rival tabs for headings & gaps",
  },
  {
    title: "Verify Claims & Links",
    detail: "Fix hallucinated URLs and citations by hand",
  },
  {
    title: "Hunt Visuals & HTML",
    detail: "Stock photos, alt text & broken WP paste",
  },
];

const STUDIO_FLOW_CARDS: FloatingCardItem[] = [
  {
    title: "Brand DNA Synced",
    detail: "Voice, author profile & sitemap loaded once",
  },
  {
    title: "Live SERP Brief",
    detail: "Top competitors & NLP coverage mapped",
  },
  {
    title: "Citations & HD Visuals",
    detail: "Verified sources + AI photos generated inline",
  },
  {
    title: "1-Click Publish Ready",
    detail: "Clean WordPress, HTML & schema export",
  },
];

function AiChatLogoDock() {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/75 px-3 py-1.5 backdrop-blur-md shadow-sm">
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
        @keyframes whyNotFloatA {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
        @keyframes whyNotFloatB {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-5px); }
        }
        @keyframes whyNotShinySweep {
          0% { transform: translateX(-140%) skewX(-18deg); opacity: 0; }
          18% { opacity: 0.55; }
          52% { transform: translateX(240%) skewX(-18deg); opacity: 0; }
          100% { transform: translateX(240%) skewX(-18deg); opacity: 0; }
        }
        .whynot-float-a {
          animation: whyNotFloatA 4.6s ease-in-out infinite;
        }
        .whynot-float-b {
          animation: whyNotFloatB 5.4s ease-in-out infinite;
        }
        .whynot-shiny-sweep {
          animation: whyNotShinySweep 5.2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .whynot-float-a,
          .whynot-float-b,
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

      {/* Hybrid Editorial Photo + Animated Coded Motion-Graphics Split */}
      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* LEFT CONTAINER: Standard AI Chat (Muted / Normal Container) */}
        <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0D1322]">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800/90 sm:px-6">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Standard AI Chat
              </p>
              <h3 className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                Everything you still have to do manually
              </h3>
            </div>
            <span className="hidden rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[10px] font-medium text-slate-500 dark:border-slate-700/80 dark:bg-slate-800/70 dark:text-slate-400 sm:inline-flex">
              Manual loop
            </span>
          </div>

          {/* Editorial Photo Canvas + Floating Coded Friction Overlays */}
          <div className="relative flex-1 bg-slate-950">
            <div className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-auto sm:min-h-[430px] lg:min-h-[450px]">
              <img
                src={LEFT_PHOTO_URL}
                alt="Writer overwhelmed juggling manual prompts across blank AI chat tabs"
                loading="lazy"
                className="h-full w-full object-cover object-center opacity-90 saturate-[0.82] transition-transform duration-700"
              />
              {/* Subtle top & bottom vignettes keep floating cards crisp while preserving the subject */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/70 via-slate-950/15 to-slate-950/90"
              />

              {/* Top Overlay Row (Sits in upper negative space) */}
              <div className="absolute inset-x-3 top-3 flex flex-wrap items-center justify-between gap-2 sm:inset-x-4 sm:top-4">
                <AiChatLogoDock />

                <div className="whynot-float-a inline-flex items-center gap-1.5 rounded-full border border-rose-400/25 bg-slate-950/75 px-3 py-1.5 text-[11px] font-medium text-rose-200 backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-400 animate-pulse" />
                  <span>Context reset · 6 prompts deep</span>
                </div>
              </div>

              {/* Desktop / Tablet Floating Friction Cards (Anchored over lower desk vignette) */}
              <div className="absolute inset-x-3 bottom-3 hidden grid-cols-2 gap-2.5 sm:inset-x-4 sm:bottom-4 sm:grid">
                {MANUAL_FRICTION_CARDS.map((card, idx) => {
                  const isActive = activeIndex === idx;
                  return (
                    <div
                      key={card.title}
                      style={{ animationDelay: `${idx * 0.45}s` }}
                      className={`rounded-xl border px-3 py-2.5 backdrop-blur-md transition-all duration-500 ${
                        idx % 2 === 0 ? "whynot-float-a" : "whynot-float-b"
                      } ${
                        isActive
                          ? "border-rose-400/45 bg-slate-950/88 shadow-lg shadow-black/40"
                          : "border-white/12 bg-slate-950/72"
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <span
                          className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full transition-colors duration-300 ${
                            isActive
                              ? "bg-rose-500/25 text-rose-300"
                              : "bg-rose-500/15 text-rose-400/90"
                          }`}
                        >
                          <X className="h-3 w-3" strokeWidth={2.5} />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-white">
                            {card.title}
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-300/90">
                            {card.detail}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Mobile-only clean card stack below photo to avoid covering the subject */}
            <div className="grid grid-cols-1 gap-2 border-t border-slate-800/80 bg-[#0B101D] p-3.5 sm:hidden">
              {MANUAL_FRICTION_CARDS.map((card, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <div
                    key={card.title}
                    className={`flex items-start gap-2.5 rounded-xl border px-3 py-2.5 transition-colors duration-300 ${
                      isActive
                        ? "border-rose-400/40 bg-slate-900/95"
                        : "border-white/10 bg-slate-900/60"
                    }`}
                  >
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-rose-500/15 text-rose-400">
                      <X className="h-3 w-3" strokeWidth={2.5} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white">
                        {card.title}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-snug text-slate-400">
                        {card.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT CONTAINER: Do It With AI Studio (Shiny Luminous Container) */}
        <div className="group relative rounded-2xl p-[1.5px] bg-gradient-to-br from-[#5271FF]/60 via-sky-400/40 to-emerald-400/55 shadow-[0_14px_45px_-16px_rgba(82,113,255,0.4)] transition-shadow duration-500 hover:shadow-[0_18px_55px_-14px_rgba(82,113,255,0.52)]">
          <div className="relative flex h-full flex-col overflow-hidden rounded-[15px] bg-white dark:bg-[#0E162B]">
            {/* Animated Specular Shiny Light Sweep */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[15px]"
            >
              <div className="whynot-shiny-sweep absolute -inset-y-8 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent dark:via-[#93B4FF]/20" />
            </div>

            <div className="relative z-10 flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800/90 sm:px-6">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#4A6CF7] dark:text-[#93B4FF]">
                  Do It With AI Studio
                </p>
                <h3 className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                  Connected pipeline — automated end to end
                </h3>
              </div>
              <span className="hidden items-center gap-1.5 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#4A6CF7] dark:border-[#7C9AFF]/35 dark:bg-[#5271FF]/15 dark:text-[#93B4FF] sm:inline-flex">
                <Sparkles className="h-3 w-3" />
                Automated
              </span>
            </div>

            {/* Editorial Photo Canvas + Floating Coded Automation Overlays */}
            <div className="relative z-10 flex-1 bg-[#0A1124]">
              <div className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-auto sm:min-h-[430px] lg:min-h-[450px]">
                <img
                  src={RIGHT_PHOTO_URL}
                  alt="Relaxed content creator smiling as DoItWithAI Content Writer automates research, visuals, and SEO"
                  loading="lazy"
                  className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.015]"
                />
                {/* Crisp subtle studio vignette & soft top-right indigo ambient sheen */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0A1124]/60 via-transparent to-[#0A1124]/88"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#5271FF]/20 blur-3xl"
                />

                {/* Top Overlay Row (Sits in upper negative space) */}
                <div className="absolute inset-x-3 top-3 flex flex-wrap items-center justify-between gap-2 sm:inset-x-4 sm:top-4">
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#7C9AFF]/35 bg-[#0D1630]/80 px-3 py-1.5 backdrop-blur-md shadow-sm">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
                    <span className="text-[11px] font-semibold text-white">
                      DoItWithAI Writer
                    </span>
                  </div>

                  <div className="whynot-float-b inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-[#0D1630]/80 px-3 py-1.5 text-[11px] font-semibold text-emerald-300 backdrop-blur-md">
                    <Check className="h-3 w-3" strokeWidth={2.75} />
                    <span>94/100 SEO Ready</span>
                  </div>
                </div>

                {/* Desktop / Tablet Floating Automation Cards (Anchored over lower desk vignette) */}
                <div className="absolute inset-x-3 bottom-3 hidden grid-cols-2 gap-2.5 sm:inset-x-4 sm:bottom-4 sm:grid">
                  {STUDIO_FLOW_CARDS.map((card, idx) => {
                    const isActive = activeIndex === idx;
                    return (
                      <div
                        key={card.title}
                        style={{ animationDelay: `${idx * 0.45}s` }}
                        className={`rounded-xl border px-3 py-2.5 backdrop-blur-md transition-all duration-500 ${
                          idx % 2 === 0 ? "whynot-float-b" : "whynot-float-a"
                        } ${
                          isActive
                            ? "border-[#7C9AFF]/60 bg-[#0F1B3A]/90 shadow-lg shadow-[#5271FF]/20"
                            : "border-white/15 bg-[#0C142B]/76"
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span
                            className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full transition-colors duration-300 ${
                              isActive
                                ? "bg-emerald-400/25 text-emerald-300"
                                : "bg-emerald-500/15 text-emerald-400"
                            }`}
                          >
                            <Check className="h-3 w-3" strokeWidth={2.75} />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-white">
                              {card.title}
                            </p>
                            <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-200/90">
                              {card.detail}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Mobile-only clean card stack below photo */}
              <div className="grid grid-cols-1 gap-2 border-t border-slate-800/80 bg-[#0B1328] p-3.5 sm:hidden">
                {STUDIO_FLOW_CARDS.map((card, idx) => {
                  const isActive = activeIndex === idx;
                  return (
                    <div
                      key={card.title}
                      className={`flex items-start gap-2.5 rounded-xl border px-3 py-2.5 transition-colors duration-300 ${
                        isActive
                          ? "border-[#7C9AFF]/55 bg-[#122042]"
                          : "border-white/12 bg-[#0F1830]/75"
                      }`}
                    >
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
                        <Check className="h-3 w-3" strokeWidth={2.75} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white">
                          {card.title}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-snug text-slate-300">
                          {card.detail}
                        </p>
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
