import React from "react";
import { Check, X } from "lucide-react";

const MANUAL_CHAT_EFFORT = [
  "Manually re-explain your website, offers, and Brand DNA in every new chat session",
  "Copy-paste sitemap URLs by hand so internal links don't hallucinate 404 pages",
  "Open separate browser tabs to check live Google SERPs, PAA questions, and competitors",
  "Hunt down authoritative external sources and verify factual claims manually",
  "Switch to separate design and SEO apps for visuals, 1200×630 covers, and E-E-A-T checks",
];

const CONNECTED_STUDIO_FLOW = [
  "Connects your live sitemap, Brand DNA, and Author Authority Profile once across every draft",
  "Weaves real contextual internal links and verified authoritative external citations automatically",
  "Accepts natural-language Author Directives in English, Hindi, Urdu, or any language first",
  "Scores every article on a unified 90-pt Core SEO + 10-pt 4-pillar Google E-E-A-T rubric",
  "Generates bespoke AI photos, editable SVG infographics, and 1200×630 covers in one editor",
];

const EEAT_PILLARS = [
  {
    code: "01",
    pillar: "Experience",
    weight: "+3 pts",
    detail: "First-hand directives, real examples, and native-language Author Prompts grounded in the brief.",
  },
  {
    code: "02",
    pillar: "Expertise",
    weight: "+2 pts",
    detail: "Connected Author Authority Profile (name, credentials, niche angle) paired with your Brand DNA.",
  },
  {
    code: "03",
    pillar: "Authoritativeness",
    weight: "+2 pts",
    detail: "Live SERP competitor benchmarking, topical NLP depth, and real sitemap internal linking.",
  },
  {
    code: "04",
    pillar: "Trustworthiness",
    weight: "+3 pts",
    detail: "Authoritative external citations, verification ledger, and flat Human-Reviewed editorial polish.",
  },
];

export function WhyNotAiChatSection({ summary }: { summary: string }) {
  return (
    <section aria-labelledby="writer-summary" className="my-16 sm:my-24">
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

      {/* Refined Split Effort Comparison (Tasteful × and ✓ Icons, Zero Neon Pills) */}
      <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0E1525] sm:p-7">
          <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Standard AI Chat
            </p>
            <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
              Everything you still have to do manually
            </h3>
          </div>

          <ul className="mt-5 space-y-3.5">
            {MANUAL_CHAT_EFFORT.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-[13px]"
              >
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-rose-500/10 text-rose-500">
                  <X className="h-3 w-3" strokeWidth={2.5} />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-[#5271FF]/35 bg-white p-6 shadow-sm dark:border-[#5271FF]/40 dark:bg-[#11192C] sm:p-7">
          <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#4A6CF7] dark:text-[#93B4FF]">
              Do It With AI Studio
            </p>
            <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
              Automated E-E-A-T foundation + your human edge
            </h3>
          </div>

          <ul className="mt-5 space-y-3.5">
            {CONNECTED_STUDIO_FLOW.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-xs leading-relaxed text-slate-800 dark:text-slate-200 sm:text-[13px]"
              >
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
                  <Check className="h-3 w-3" strokeWidth={2.5} />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Clean 4-Pillar E-E-A-T Architectural Row */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {EEAT_PILLARS.map((item) => (
          <div
            key={item.pillar}
            className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111827]"
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                {item.code}
              </span>
              <span className="font-mono text-[11px] font-semibold text-[#4A6CF7] dark:text-[#93B4FF]">
                {item.weight}
              </span>
            </div>
            <h3 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
              {item.pillar}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {item.detail}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
