import React from "react";
import Link from "next/link";
import { ArrowRight, Briefcase, Building2, CheckCircle2, UserCheck } from "lucide-react";

const OFFICIAL_PLATFORMS = [
  {
    id: "google",
    label: "Google Search",
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
      </svg>
    ),
  },
  {
    id: "chatgpt",
    label: "ChatGPT",
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-slate-900 dark:text-white" fill="currentColor" aria-hidden="true">
        <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" />
      </svg>
    ),
  },
  {
    id: "gemini",
    label: "Google Gemini",
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
        <defs>
          <linearGradient id="geminiOfficialGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4285F4" />
            <stop offset="55%" stopColor="#9B72CB" />
            <stop offset="100%" stopColor="#D96570" />
          </linearGradient>
        </defs>
        <path fill="url(#geminiOfficialGrad)" d="M12 2c.3 5.2 4.8 9.7 10 10-5.2.3-9.7 4.8-10 10-.3-5.2-4.8-9.7-10-10 5.2-.3 9.7-4.8 10-10z" />
      </svg>
    ),
  },
  {
    id: "perplexity",
    label: "Perplexity",
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-[#20808D] dark:text-[#4FD1C5]" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2v20" />
        <path d="M5 6.5 12 11l7-4.5" />
        <path d="M5 17.5 12 13l7 4.5" />
        <path d="M5 6.5v11" />
        <path d="M19 6.5v11" />
        <path d="M8.5 4.25 12 6.5l3.5-2.25" />
      </svg>
    ),
  },
  {
    id: "claude",
    label: "Claude",
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-[#D97757]" fill="currentColor" aria-hidden="true">
        <path d="M12 2.25a.9.9 0 0 1 .9.9v5.92l4.18-4.18a.9.9 0 1 1 1.27 1.27L14.17 10.35h5.92a.9.9 0 1 1 0 1.8h-5.92l4.18 4.18a.9.9 0 1 1-1.27 1.27L12.9 13.42v5.92a.9.9 0 1 1-1.8 0v-5.92l-4.18 4.18a.9.9 0 1 1-1.27-1.27l4.18-4.18H3.91a.9.9 0 1 1 0-1.8h5.92L5.65 6.16a.9.9 0 1 1 1.27-1.27l4.18 4.18V3.15a.9.9 0 0 1 .9-.9z" />
      </svg>
    ),
  },
];

const PERSONA_ROWS = [
  {
    icon: Building2,
    tag: "Agencies & SEO Teams",
    role: "Manage 10+ client domains without mixing brand voice",
    outcome: "Isolated Brand DNA + Sitemap per workspace",
    points: [
      "Switch client websites in 1 click with locked internal linking",
      "Attach client-specific Author Profiles & E-E-A-T scorecards",
      "Export clean HTML, DOCX, PDF, or webhook-ready JSON",
    ],
  },
  {
    icon: Briefcase,
    tag: "SaaS & Startup Founders",
    role: "Ship product-led SEO guides that actually sound like you",
    outcome: "Native-language Author Prompts → publication-ready drafts",
    points: [
      "Drop rough notes or real product metrics in any language",
      "Benchmark live competitors and close NLP topical gaps",
      "Turn every blog into LinkedIn, X, newsletter & video scripts",
    ],
  },
  {
    icon: UserCheck,
    tag: "Independent Creators & Publishers",
    role: "Publish high-authority deep dives in a fraction of the time",
    outcome: "90-pt Core SEO + 10-pt E-E-A-T scoring in one editor",
    points: [
      "Generate inline vector infographics & realistic AI photos",
      "Refine passages with inline Article AI diffs—never full rewrites",
      "Earn your Human-Reviewed ✓ signal as you polish your draft",
    ],
  },
];

export function EditorialFloatingShowcase() {
  return (
    <section aria-labelledby="audience-heading" className="my-16 sm:my-24">
      {/* Compact Official Discovery Strip (No Duplicate Hero Banner) */}
      <div className="mb-12 flex flex-wrap items-center justify-center gap-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 dark:border-slate-800 dark:bg-[#0D1424]">
        <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Structured for discovery on
        </span>
        {OFFICIAL_PLATFORMS.map((platform) => (
          <span
            key={platform.id}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs dark:border-slate-700/80 dark:bg-[#111827] dark:text-slate-100"
          >
            {platform.svg}
            <span>{platform.label}</span>
          </span>
        ))}
      </div>

      {/* Stripe / Linear-Style SaaS Persona Grid (Replaces Blog-Post Cards) */}
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#4A6CF7] dark:text-[#93B4FF]">
          Built for Real Publishing Workflows
        </p>
        <h2
          id="audience-heading"
          className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
        >
          Built for teams and creators who publish to grow
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Whether you run one flagship site or twenty client domains, Studio
          adapts to your Brand DNA and editorial standards.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {PERSONA_ROWS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.tag}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-[#5271FF]/40 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-[#5271FF]/45"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                    <span className="grid h-7 w-7 place-items-center rounded-lg border border-[#5271FF]/25 bg-[#5271FF]/10">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    {item.tag}
                  </span>
                </div>

                <h3 className="mt-4 text-base font-bold leading-snug text-slate-900 dark:text-white">
                  {item.role}
                </h3>

                <ul className="mt-4 space-y-2.5 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
                  {item.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {item.outcome}
                </span>
                <Link
                  href="/studio/writer"
                  prefetch={false}
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#4A6CF7] transition hover:text-[#3B5BE8] dark:text-[#93B4FF]"
                >
                  Try <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
