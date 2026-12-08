import React from "react";
import {
  Award,
  CheckCircle2,
  Languages,
  Link2,
  ShieldCheck,
  UserCheck,
  XCircle,
} from "lucide-react";

const EEAT_STRIP = [
  {
    pillar: "Experience",
    pts: "+3",
    desc: "Native-language Author Prompt & first-hand insights",
  },
  {
    pillar: "Expertise",
    pts: "+2",
    desc: "Connected Author Authority Profile & Brand DNA",
  },
  {
    pillar: "Authoritativeness",
    pts: "+2",
    desc: "Sitemap internal links & live SERP depth",
  },
  {
    pillar: "Trustworthiness",
    pts: "+3",
    desc: "Verified citations & flat Human-Reviewed ✓ polish",
  },
];

export function WhyNotAiChatSection({ summary }: { summary: string }) {
  return (
    <section aria-labelledby="writer-summary" className="my-16 sm:my-24">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#4A6CF7] dark:text-[#93B4FF]">
          Output Comparison · Built for Google E-E-A-T
        </p>
        <h2
          id="writer-summary"
          className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
        >
          Generic AI chats write filler.{" "}
          <span className="text-[#5271FF] dark:text-[#7C9AFF]">
            Studio ships human-backed authority.
          </span>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
          {summary}
        </p>
      </div>

      {/* Real Side-by-Side Output Diff (Anti-AI-Slop Editorial Layout) */}
      <div className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0E1525]">
        <div className="grid grid-cols-1 divide-y divide-slate-200 lg:grid-cols-2 lg:divide-x lg:divide-y-0 dark:divide-slate-800">
          {/* LEFT: Generic AI Chat Output */}
          <div className="p-6 sm:p-8">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Generic AI Chat
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                  Blank-prompt, unverified draft
                </p>
              </div>
              <span className="rounded-md border border-rose-500/25 bg-rose-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-rose-600 dark:text-rose-300">
                E-E-A-T 1/10
              </span>
            </div>

            <div className="mt-5 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 font-serif text-[13.5px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-[#090E1A] dark:text-slate-400">
              <p>
                <span className="rounded bg-rose-500/12 px-1 text-rose-700 line-through decoration-rose-400/70 dark:text-rose-300">
                  In today&apos;s fast-paced digital landscape,
                </span>{" "}
                SEO is crucial for every business. To rank higher on Google, you
                should write high-quality content, use relevant keywords, and
                build backlinks consistently over time.
              </p>
              <p className="mt-3 text-xs italic text-slate-400 dark:text-slate-500">
                No author byline · No sitemap internal links · No external
                sources · No competitor gap check
              </p>
            </div>

            <ul className="mt-5 space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li className="flex items-center gap-2">
                <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                <span>Zero awareness of your website sitemap, Brand DNA, or niche</span>
              </li>
              <li className="flex items-center gap-2">
                <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                <span>Hallucinates generic claims with zero authoritative external citations</span>
              </li>
              <li className="flex items-center gap-2">
                <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                <span>No live SEO score, E-E-A-T tracking, or human review proof</span>
              </li>
            </ul>
          </div>

          {/* RIGHT: Do It With AI Studio Output */}
          <div className="bg-slate-50/40 p-6 dark:bg-[#11192C]/60 sm:p-8">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#4A6CF7] dark:text-[#93B4FF]">
                  Do It With AI Studio
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                  SERP-grounded, human-backed authority draft
                </p>
              </div>
              <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                94/100 · E-E-A-T 10/10
              </span>
            </div>

            <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4 text-[13.5px] leading-relaxed text-slate-800 shadow-2xs dark:border-slate-700/80 dark:bg-[#0B1222] dark:text-slate-200">
              <div className="mb-2.5 flex flex-wrap items-center gap-2 border-b border-slate-100 pb-2 text-[11px] dark:border-slate-800">
                <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-200">
                  <UserCheck className="h-3.5 w-3.5 text-emerald-500" />
                  By Alex Rivera · Founder &amp; SEO Lead
                </span>
                <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                  Human-Reviewed ✓
                </span>
              </div>
              <p>
                When we audited 12 B2B SaaS blogs, pages with clear{" "}
                <span className="font-medium text-[#4A6CF7] underline decoration-[#4A6CF7]/40 underline-offset-2 dark:text-[#93B4FF]">
                  topical cluster internal links
                </span>{" "}
                and direct 45-word answer leads earned 28% lower bounce rates—matching{" "}
                <span className="font-medium text-emerald-700 underline decoration-emerald-500/40 underline-offset-2 dark:text-emerald-300">
                  Google Search Central&apos;s helpful content guidance
                </span>
                .
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Link2 className="h-3 w-3 text-[#5271FF]" />6 sitemap links
                </span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="h-3 w-3 text-emerald-500" />4 authoritative citations
                </span>
                <span className="inline-flex items-center gap-1">
                  <Languages className="h-3 w-3 text-[#5271FF]" />Native-language prompt obeyed
                </span>
              </div>
            </div>

            <ul className="mt-5 space-y-2 text-xs text-slate-700 dark:text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                <span>Automated E-E-A-T linking: sitemap internal links + authoritative external sources</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                <span>Type custom instructions or insights in English, Hindi, Urdu, or any language</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                <span>Unified 90-pt Core SEO + 10-pt 4-Pillar E-E-A-T score (no forced screenshots)</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom 4-Pillar E-E-A-T Strip */}
        <div className="border-t border-slate-200 bg-slate-50/70 px-6 py-4 dark:border-slate-800 dark:bg-[#0B111F] sm:px-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              <Award className="h-3.5 w-3.5 text-[#5271FF] dark:text-[#93B4FF]" />
              Universal 4-Pillar E-E-A-T Breakdown (10 of 100 Content Score Points)
            </span>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Automated foundation + optional Human Edge boost
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {EEAT_STRIP.map((item) => (
              <div
                key={item.pillar}
                className="rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-[#111827]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {item.pillar}
                  </span>
                  <span className="font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    {item.pts} pts
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
