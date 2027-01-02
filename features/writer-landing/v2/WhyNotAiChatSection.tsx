import React from "react";
import { Check, Layers, X } from "lucide-react";

const LEFT_PHOTO_URL =
  "https://assets.doitwithai.tools/images/writer-landing/manual-chat-overwhelmed.jpeg";
const RIGHT_PHOTO_URL =
  "https://assets.doitwithai.tools/images/writer-landing/content-writer-happy.jpeg";

interface FloatingPillItem {
  text: string;
  positionClass: string;
  floatClass: string;
  delay: string;
}

const MANUAL_WRITER_PILLS: FloatingPillItem[] = [
  {
    text: "Re-paste your brand voice & offers in every chat",
    positionClass: "top-3 -right-2 sm:top-4 sm:-right-4",
    floatClass: "whynot-float-1",
    delay: "0s",
  },
  {
    text: "Open 10 tabs to check Google SERPs & rival gaps",
    positionClass: "top-[22%] -left-2 sm:-left-4",
    floatClass: "whynot-float-2",
    delay: "1.4s",
  },
  {
    text: "Verify claims & fix hallucinated links by hand",
    positionClass: "top-[46%] -right-2 sm:-right-4",
    floatClass: "whynot-float-3",
    delay: "2.6s",
  },
  {
    text: "Hunt stock photos & write WCAG alt text manually",
    positionClass: "bottom-[12%] -left-2 sm:-left-4",
    floatClass: "whynot-float-4",
    delay: "3.8s",
  },
  {
    text: "Clean broken HTML & build JSON-LD schema yourself",
    positionClass: "-bottom-4 -right-2 sm:-bottom-5 sm:-right-4",
    floatClass: "whynot-float-1",
    delay: "5s",
  },
];

const STUDIO_WRITER_PILLS: FloatingPillItem[] = [
  {
    text: "Brand DNA, Knowledge Vault & sitemap stay synced",
    positionClass: "top-3 -right-2 sm:top-4 sm:-right-4",
    floatClass: "whynot-float-2",
    delay: "0.4s",
  },
  {
    text: "60-sec voice Expert Interview & SERP gap matrix",
    positionClass: "top-[22%] -left-2 sm:-left-4",
    floatClass: "whynot-float-1",
    delay: "1.8s",
  },
  {
    text: "Selective RAG facts, real links & verified claims",
    positionClass: "top-[46%] -right-2 sm:-right-4",
    floatClass: "whynot-float-4",
    delay: "3s",
  },
  {
    text: "Real Vision proof images, AI charts & 1200×630 cover",
    positionClass: "bottom-[12%] -left-2 sm:-left-4",
    floatClass: "whynot-float-3",
    delay: "4.2s",
  },
  {
    text: "1-click WordPress & HTML export, 94/100 SEO ready",
    positionClass: "-bottom-4 -right-2 sm:-bottom-5 sm:-right-4",
    floatClass: "whynot-float-2",
    delay: "5.4s",
  },
];

const MANUAL_STUDIO_PILLS: FloatingPillItem[] = [
  {
    text: "Re-paste your brand voice & offers in every chat",
    positionClass: "top-3 -right-2 sm:top-4 sm:-right-4",
    floatClass: "whynot-float-1",
    delay: "0s",
  },
  {
    text: "Juggle 5 separate tools for SEO, writing & social",
    positionClass: "top-[22%] -left-2 sm:-left-4",
    floatClass: "whynot-float-2",
    delay: "1.4s",
  },
  {
    text: "Guess keyword gaps across 10 browser tabs",
    positionClass: "top-[46%] -right-2 sm:-right-4",
    floatClass: "whynot-float-3",
    delay: "2.6s",
  },
  {
    text: "Fix hallucinated links & hunt stock photos by hand",
    positionClass: "bottom-[12%] -left-2 sm:-left-4",
    floatClass: "whynot-float-4",
    delay: "3.8s",
  },
  {
    text: "Generic 1-click social blasts & zero growth tracking",
    positionClass: "-bottom-4 -right-2 sm:-bottom-5 sm:-right-4",
    floatClass: "whynot-float-1",
    delay: "5s",
  },
];

const CONNECTED_STUDIO_PILLS: FloatingPillItem[] = [
  {
    text: "Your website, Brand Knowledge Vault & sitemap stay synced",
    positionClass: "top-3 -right-2 sm:top-4 sm:-right-4",
    floatClass: "whynot-float-2",
    delay: "0.4s",
  },
  {
    text: "60-sec expert insights, SEO audits & social in one hub",
    positionClass: "top-[22%] -left-2 sm:-left-4",
    floatClass: "whynot-float-1",
    delay: "1.8s",
  },
  {
    text: "Live Search Console, SERP gaps & verified claim audit",
    positionClass: "top-[46%] -right-2 sm:-right-4",
    floatClass: "whynot-float-4",
    delay: "3s",
  },
  {
    text: "Real site links, Vision proof visuals & 1-click WordPress",
    positionClass: "bottom-[12%] -left-2 sm:-left-4",
    floatClass: "whynot-float-3",
    delay: "4.2s",
  },
  {
    text: "Guided 14+ social studio, 22-agent AI team & growth ledger",
    positionClass: "-bottom-4 -right-2 sm:-bottom-5 sm:-right-4",
    floatClass: "whynot-float-2",
    delay: "5.4s",
  },
];

function AiChatLogoCluster() {
  return (
    <div className="flex shrink-0 items-center -space-x-1.5" aria-hidden="true">
      {/* ChatGPT */}
      <span
        title="ChatGPT"
        className="grid h-6 w-6 place-items-center rounded-full border border-slate-200 bg-slate-900 text-white ring-2 ring-white dark:border-white/15 dark:ring-[#14111B]"
      >
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
          <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" />
        </svg>
      </span>
      {/* Claude */}
      <span
        title="Claude"
        className="grid h-6 w-6 place-items-center rounded-full border border-slate-200 bg-slate-900 text-[#D97757] ring-2 ring-white dark:border-white/15 dark:ring-[#14111B]"
      >
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
          <path d="M12 2.25a.9.9 0 0 1 .9.9v5.92l4.18-4.18a.9.9 0 1 1 1.27 1.27L14.17 10.35h5.92a.9.9 0 1 1 0 1.8h-5.92l4.18 4.18a.9.9 0 1 1-1.27 1.27L12.9 13.42v5.92a.9.9 0 1 1-1.8 0v-5.92l-4.18 4.18a.9.9 0 1 1-1.27-1.27l4.18-4.18H3.91a.9.9 0 1 1 0-1.8h5.92L5.65 6.16a.9.9 0 1 1 1.27-1.27l4.18 4.18V3.15a.9.9 0 0 1 .9-.9z" />
        </svg>
      </span>
      {/* Gemini */}
      <span
        title="Gemini"
        className="grid h-6 w-6 place-items-center rounded-full border border-slate-200 bg-slate-900 ring-2 ring-white dark:border-white/15 dark:ring-[#14111B]"
      >
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5">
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
        className="grid h-6 w-6 place-items-center rounded-full border border-slate-200 bg-slate-900 text-[#4FD1C5] ring-2 ring-white dark:border-white/15 dark:ring-[#14111B]"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-3.5 w-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2v20" />
          <path d="M5 6.5 12 11l7-4.5" />
          <path d="M5 17.5 12 13l7 4.5" />
          <path d="M5 6.5v11" />
          <path d="M19 6.5v11" />
        </svg>
      </span>
    </div>
  );
}

export function WhyNotAiChatSection({
  summary,
  variant = "writer",
}: {
  summary: string;
  variant?: "writer" | "studio";
}) {
  const isStudio = variant === "studio";
  const manualPills = isStudio ? MANUAL_STUDIO_PILLS : MANUAL_WRITER_PILLS;
  const studioPills = isStudio ? CONNECTED_STUDIO_PILLS : STUDIO_WRITER_PILLS;
  const headingId = isStudio ? "studio-why-not-chat" : "writer-summary";

  return (
    <section aria-labelledby={headingId} className="my-16 sm:my-24">
      <style>{`
        @keyframes whyNotFloat1 {
          0%, 100% { transform: translate3d(0, 0px, 0); }
          50% { transform: translate3d(0, -4px, 0); }
        }
        @keyframes whyNotFloat2 {
          0%, 100% { transform: translate3d(0, 0px, 0); }
          50% { transform: translate3d(2px, -3.5px, 0); }
        }
        @keyframes whyNotFloat3 {
          0%, 100% { transform: translate3d(0, 0px, 0); }
          50% { transform: translate3d(-2px, -4px, 0); }
        }
        @keyframes whyNotFloat4 {
          0%, 100% { transform: translate3d(0, 0px, 0); }
          50% { transform: translate3d(1.5px, -3px, 0); }
        }
        @keyframes whyNotBorderShineSweep {
          0% { background-position: 0% 50%; }
          100% { background-position: 240% 50%; }
        }
        .whynot-float-1 { animation: whyNotFloat1 9.5s ease-in-out infinite; }
        .whynot-float-2 { animation: whyNotFloat2 10.8s ease-in-out infinite; }
        .whynot-float-3 { animation: whyNotFloat3 10.2s ease-in-out infinite; }
        .whynot-float-4 { animation: whyNotFloat4 11.4s ease-in-out infinite; }
        .whynot-shine-shell {
          padding: 1.5px;
          background: linear-gradient(
            115deg,
            rgba(82, 113, 255, 0.28) 0%,
            rgba(82, 113, 255, 0.85) 26%,
            rgba(147, 180, 255, 0.96) 46%,
            rgba(52, 211, 153, 0.85) 66%,
            rgba(82, 113, 255, 0.24) 100%
          );
          background-size: 240% 240%;
          animation: whyNotBorderShineSweep 5.5s linear infinite;
          box-shadow:
            0 16px 34px -10px rgba(82, 113, 255, 0.3),
            0 10px 24px -8px rgba(0, 0, 0, 0.65);
        }
        @media (prefers-reduced-motion: reduce) {
          .whynot-float-1,
          .whynot-float-2,
          .whynot-float-3,
          .whynot-float-4,
          .whynot-shine-shell {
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
          id={headingId}
          className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
        >
          Stop doing the heavy lifting for a blank AI chat.{" "}
          <span className="text-[#5271FF] dark:text-[#7C9AFF]">
            {isStudio
              ? "Grow with one connected Studio."
              : "Publish with built-in E-E-A-T."}
          </span>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
          {summary}
        </p>
      </div>

      {/* Side-by-Side Comparison: Dedicated Header Strips Above Clean Photo Canvases */}
      <div className="mt-12 grid grid-cols-1 gap-12 px-1 sm:px-4 lg:grid-cols-2 lg:gap-12 xl:gap-14">
        {/* LEFT: Standard AI Chat (Disconnected Blank Chat Tabs) */}
        <div className="flex flex-col pb-4 sm:pb-5">
          {/* Dedicated Identity Header Bar (Outside the Points Canvas) */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-slate-200/90 bg-white/95 px-4 py-3 shadow-sm dark:border-rose-400/20 dark:bg-[#14111B]/95">
            <div className="flex items-center gap-3">
              <AiChatLogoCluster />
              <div className="min-w-0">
                <p className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                  Standard AI Chat
                </p>
                <p className="text-sm font-bold leading-tight text-slate-900 dark:text-white">
                  Blank Chat Tabs
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/20 bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-700 dark:border-rose-400/25 dark:bg-rose-500/15 dark:text-rose-300">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500 dark:bg-rose-400" />
              Manual prompt loop
            </span>
          </div>

          <div className="relative">
            {/* Inner Rounded Photo Canvas */}
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-slate-950 shadow-xl shadow-black/25">
              <img
                src={LEFT_PHOTO_URL}
                alt="Writer overwhelmed juggling manual prompts across blank AI chat tabs"
                loading="lazy"
                className="h-full w-full object-cover object-center saturate-[0.84]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-slate-950/25"
              />
            </div>

            {/* 5 Edge-Breaking 2-Line Floating Friction Points Only */}
            {manualPills.map((pill) => (
              <div
                key={pill.text}
                style={{ animationDelay: pill.delay }}
                className={`absolute z-10 hidden w-[252px] rounded-2xl border border-rose-400/25 bg-[#17121C] px-3.5 py-2.5 shadow-[0_16px_34px_-10px_rgba(0,0,0,0.75)] ring-1 ring-inset ring-white/[0.04] sm:block xl:w-[274px] ${pill.positionClass} ${pill.floatClass}`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-rose-400/30 bg-rose-500/20 text-rose-300">
                    <X className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </span>
                  <p className="text-[12.5px] font-medium leading-[1.35] text-slate-100 xl:text-[13px]">
                    {pill.text}
                  </p>
                </div>
              </div>
            ))}

            {/* Mobile-only compact 2-line pill stack below photo */}
            <div className="mt-3 grid grid-cols-1 gap-2 sm:hidden">
              {manualPills.map((pill) => (
                <div
                  key={pill.text}
                  className="flex items-center gap-2.5 rounded-xl border border-rose-400/25 bg-[#17121C] px-3.5 py-2.5"
                >
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-rose-400/30 bg-rose-500/20 text-rose-300">
                    <X className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </span>
                  <p className="text-[13px] font-medium leading-snug text-slate-100">
                    {pill.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT: Do It With AI Studio (Unified Automated Workspace) */}
        <div className="flex flex-col pb-4 sm:pb-5">
          {/* Dedicated Identity Header Bar (Outside the Points Canvas) */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#5271FF]/30 bg-gradient-to-r from-[#5271FF]/[0.07] via-white to-emerald-500/[0.06] px-4 py-3 shadow-[0_10px_28px_-14px_rgba(82,113,255,0.35)] dark:border-[#7C9AFF]/30 dark:from-[#5271FF]/15 dark:via-[#0D152C] dark:to-emerald-500/10">
            <div className="flex items-center gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/35">
                <Layers className="h-4 w-4" strokeWidth={2.2} />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.14em] text-[#4A6CF7] dark:text-[#93B4FF]">
                  Unified Studio
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold leading-tight text-slate-900 dark:text-white">
                    {isStudio ? "DoItWithAI Studio" : "DoItWithAI Writer"}
                  </p>
                  <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11.5px] font-bold text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/15 dark:text-emerald-300">
                    {isStudio ? "All-in-One" : "94/100 SEO"}
                  </span>
                </div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/15 dark:text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(52,211,153,0.9)] dark:bg-emerald-400" />
              Automated end to end
            </span>
          </div>

          <div className="group relative">
            {/* Soft Ambient Shiny Aura behind Right Photo */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-1.5 rounded-[28px] bg-gradient-to-tr from-[#5271FF]/35 via-sky-400/20 to-emerald-400/35 opacity-75 blur-xl transition-opacity duration-500 group-hover:opacity-100"
            />

            {/* Inner Rounded Photo Canvas */}
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-[#0A1124] shadow-[0_20px_50px_-15px_rgba(82,113,255,0.45)] ring-1 ring-[#7C9AFF]/35">
              <img
                src={RIGHT_PHOTO_URL}
                alt="Celebrating writer looking at laptop as DoItWithAI Studio automates SEO research, content, visuals, and distribution"
                loading="lazy"
                className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.02]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A1124]/55 via-transparent to-[#0A1124]/22"
              />
            </div>

            {/* 5 Edge-Breaking 2-Line Floating Automation Points Only */}
            {studioPills.map((pill) => (
              <div
                key={pill.text}
                style={{ animationDelay: pill.delay }}
                className={`absolute z-20 hidden w-[254px] sm:block xl:w-[276px] ${pill.positionClass} ${pill.floatClass}`}
              >
                <div className="whynot-shine-shell rounded-2xl">
                  <div className="flex items-center gap-2.5 rounded-[14.5px] bg-[#0B1328] px-3.5 py-2.5">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-emerald-400/30 bg-emerald-500/20 text-emerald-300">
                      <Check className="h-3.5 w-3.5" strokeWidth={2.75} />
                    </span>
                    <p className="text-[12.5px] font-medium leading-[1.35] text-white xl:text-[13px]">
                      {pill.text}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            {/* Mobile-only compact 2-line pill stack below photo */}
            <div className="mt-3 grid grid-cols-1 gap-2 sm:hidden">
              {studioPills.map((pill) => (
                <div key={pill.text} className="whynot-shine-shell rounded-xl">
                  <div className="flex items-center gap-2.5 rounded-[10.5px] bg-[#0B1328] px-3.5 py-2.5">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-emerald-400/30 bg-emerald-500/20 text-emerald-300">
                      <Check className="h-3.5 w-3.5" strokeWidth={2.75} />
                    </span>
                    <p className="text-[13px] font-medium leading-snug text-white">
                      {pill.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
