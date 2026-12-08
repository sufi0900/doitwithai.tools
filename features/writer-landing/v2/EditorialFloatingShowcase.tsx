import React from "react";
import Link from "next/link";
import { ArrowRight, Briefcase, Building2, CheckCircle2, Sparkles, UserCheck } from "lucide-react";

const FLOATING_PLATFORMS = [
  {
    id: "google",
    label: "Google Search",
    pos: "top-6 left-7",
    delay: "0s",
    svg: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path fill="#4285F4" d="M21.8 12.23c0-.72-.06-1.41-.18-2.08H12v3.94h5.5a4.7 4.7 0 0 1-2.04 3.08v2.56h3.3c1.93-1.78 3.04-4.4 3.04-7.5Z" />
        <path fill="#34A853" d="M12 22c2.76 0 5.08-.91 6.77-2.47l-3.3-2.56c-.91.61-2.08.98-3.47.98-2.67 0-4.93-1.8-5.74-4.22H2.85v2.64A10.22 10.22 0 0 0 12 22Z" />
        <path fill="#FBBC05" d="M6.26 13.73A6.14 6.14 0 0 1 5.94 12c0-.6.11-1.18.32-1.73V7.63H2.85A10.22 10.22 0 0 0 1.78 12c0 1.65.4 3.21 1.07 4.37l3.41-2.64Z" />
        <path fill="#EA4335" d="M12 6.05c1.5 0 2.85.52 3.91 1.53l2.93-2.93C17.07 3 14.76 2 12 2 8 2 4.54 4.29 2.85 7.63l3.41 2.64C7.07 7.85 9.33 6.05 12 6.05Z" />
      </svg>
    ),
  },
  {
    id: "aio",
    label: "AI Overviews",
    pos: "top-9 right-9",
    delay: "0.7s",
    svg: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path fill="#5271FF" d="M12 2.5 14.3 8.7 20.5 11 14.3 13.3 12 19.5 9.7 13.3 3.5 11 9.7 8.7 12 2.5Zm6.5 13 1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1 1-2.5Z" />
      </svg>
    ),
  },
  {
    id: "chatgpt",
    label: "ChatGPT",
    pos: "bottom-16 left-5",
    delay: "1.2s",
    svg: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 text-emerald-500" aria-hidden="true">
        <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M12 3.2a3.8 3.8 0 0 1 3.5 2.3 3.8 3.8 0 0 1 4.2 3.7 3.8 3.8 0 0 1-1 2.7 3.8 3.8 0 0 1-.9 4.7 3.8 3.8 0 0 1-4 .4 3.8 3.8 0 0 1-1.8 3.8 3.8 3.8 0 0 1-3.5-2.3 3.8 3.8 0 0 1-4.2-3.7 3.8 3.8 0 0 1 1-2.7 3.8 3.8 0 0 1 .9-4.7 3.8 3.8 0 0 1 4-.4A3.8 3.8 0 0 1 12 3.2Z" />
        <circle cx="12" cy="12" r="2.2" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: "perplexity",
    label: "Perplexity",
    pos: "bottom-20 right-6",
    delay: "1.8s",
    svg: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path fill="none" stroke="#5271FF" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M5.5 7.5 12 12l6.5-4.5M5.5 16.5 12 12l6.5 4.5M5.5 7.5v9M18.5 7.5v9" />
      </svg>
    ),
  },
  {
    id: "gemini",
    label: "Gemini",
    pos: "bottom-5 left-[38%]",
    delay: "2.3s",
    svg: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path fill="#5271FF" d="M12 2c.6 5.2 4.8 9.4 10 10-5.2.6-9.4 4.8-10 10-.6-5.2-4.8-9.4-10-10 5.2-.6 9.4-4.8 10-10Z" />
      </svg>
    ),
  },
];

const AUDIENCE_CARDS = [
  {
    icon: Building2,
    role: "SEO Teams & Agencies",
    subtitle: "Multi-site Brand DNA & client-ready drafts",
    image: "/images/writer-landing/built-for-agencies.jpg",
  },
  {
    icon: Briefcase,
    role: "SaaS & Startup Founders",
    subtitle: "Product-led guides built to rank & convert",
    image: "/images/writer-landing/built-for-founders.jpg",
  },
  {
    icon: UserCheck,
    role: "Creators & Niche Publishers",
    subtitle: "Faster deep-dive publishing in your voice",
    image: "/images/writer-landing/built-for-publishers.jpg",
  },
];

export function EditorialFloatingShowcase() {
  return (
    <div className="my-14 space-y-12 sm:my-20 sm:space-y-16">
      <style>{`
        @keyframes floatBadge {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
      `}</style>

      {/* ── PART 1: WIDE HORIZONTAL CITATION-READY DRAFT SHOWCASE ────────── */}
      <section className="overflow-hidden rounded-[24px] border border-slate-300/80 bg-white shadow-[0_18px_46px_-18px_rgba(15,23,42,0.14),0_2px_10px_-2px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/[0.03] dark:border-slate-800 dark:bg-[#111827] dark:shadow-[0_24px_70px_-22px_rgba(0,0,0,0.55)]">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.38fr)_minmax(0,0.82fr)]">
          {/* Left Visual Canvas: Wider Card with Organic Staggered Floating Icons */}
          <div className="relative flex min-h-[320px] items-center justify-center overflow-hidden bg-gradient-to-br from-slate-100 via-[#E8EEFF] to-slate-100 px-5 py-16 dark:from-[#0B101D] dark:via-[#111B33] dark:to-[#0B101D] sm:px-8">
            <div className="relative z-10 w-full max-w-[540px] rounded-2xl border border-slate-300/80 bg-white px-6 py-4 shadow-xl shadow-slate-900/12 dark:border-slate-700 dark:bg-[#141D31] dark:shadow-black/60">
              <div className="flex items-center justify-between text-[11px] font-bold">
                <span className="text-[#4A6CF7] dark:text-[#93B4FF]">CITATION-READY DRAFT</span>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-emerald-700 dark:text-emerald-300">
                  94 / 100
                </span>
              </div>
              <p className="mt-2 text-base font-extrabold leading-snug text-slate-900 dark:text-white">
                How to Structure Content for Both Google &amp; AI Search
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Verified sitemap anchors, 45-word answer blocks, and structured JSON-LD built for
                Google Search, AI Overviews, and ChatGPT citations.
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[11px] font-semibold dark:border-slate-800">
                <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Verified H2 leads + FAQPage JSON-LD
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  18/18 NLP · 6 Sitemap Links
                </span>
              </div>
            </div>

            {FLOATING_PLATFORMS.map((item) => (
              <div
                key={item.id}
                className={`absolute z-20 flex items-center gap-2 rounded-xl border border-slate-300/85 bg-white/95 px-3 py-1.5 shadow-md shadow-slate-900/12 backdrop-blur-xs dark:border-slate-700 dark:bg-[#0F172A]/95 dark:shadow-black/60 ${item.pos}`}
                style={{
                  animation: `floatBadge 4.8s ease-in-out ${item.delay} infinite`,
                }}
              >
                {item.svg}
                <span className="text-[11px] font-bold text-slate-800 dark:text-slate-100">
                  {item.label}
                </span>
              </div>
            ))}
          </div>

          {/* Right Editorial Copy Panel */}
          <div className="flex flex-col justify-center bg-[#5271FF] p-7 text-white sm:p-9">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-white">
              <Sparkles className="h-3.5 w-3.5" />
              Built for Modern Discovery
            </span>
            <h2 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
              One article engineered for Google Search, AI Overviews &amp; answer engines
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-blue-100">
              Every draft automatically pairs traditional on-page SEO fundamentals with 45-word
              answer-first H2 leads, verified citations, and structured schema so your brand gets
              discovered wherever buyers search.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/studio/writer"
                prefetch={false}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#3B5BE8] shadow-sm transition hover:bg-blue-50"
              >
                Start Writing Free <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/studio/onboarding"
                prefetch={false}
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
              >
                Connect Your Website
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── PART 2: CLEAN AUDIENCE PHOTO CARDS ───────────────────────────── */}
      <section aria-labelledby="audience-heading">
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="audience-heading"
            className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
          >
            Built for teams and creators who publish to grow
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Whether you manage one flagship blog or twenty client domains, Studio adapts to your
            workflow.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
          {AUDIENCE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.role}
                className="overflow-hidden rounded-2xl border border-slate-300/80 bg-white shadow-[0_14px_34px_-16px_rgba(15,23,42,0.14),0_2px_8px_-2px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/[0.03] dark:border-slate-800 dark:bg-[#111827] dark:shadow-none"
              >
                <div className="h-52 w-full overflow-hidden bg-slate-100 dark:bg-[#0F172A]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={card.image}
                    alt={card.role}
                    loading="lazy"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="flex items-center gap-3 px-4 py-3.5">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#5271FF]/12 text-[#4A6CF7] dark:text-[#93B4FF]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-slate-900 dark:text-white">
                      {card.role}
                    </h3>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {card.subtitle}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
