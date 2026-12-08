import React from "react";
import {
  Award,
  CheckCircle2,
  Globe,
  Languages,
  Link2,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";

const EEAT_PILLARS = [
  {
    pillar: "Experience",
    score: "+3/3",
    title: "First-hand directives & real insights",
    detail:
      "Grounds drafts in your optional Author Prompt, real examples, or custom angle instead of generic filler.",
  },
  {
    pillar: "Expertise",
    score: "+2/2",
    title: "Author Authority Profile & Brand DNA",
    detail:
      "Attaches your name, role/credentials, experience angle, and editorial stance across every connected site.",
  },
  {
    pillar: "Authoritativeness",
    score: "+2/2",
    title: "Sitemap internal links & live SERP depth",
    detail:
      "Automatically weaves contextual internal URLs from your sitemap plus verified links to authoritative external sources.",
  },
  {
    pillar: "Trustworthiness",
    score: "+3/3",
    title: "Grounded citations & Human-Reviewed ✓",
    detail:
      "Awards a flat Human-Reviewed checkmark once you actively polish text, metadata, FAQs, or competitors—never spam edits.",
  },
];

export function EeatAuthorityShowcaseSection() {
  return (
    <section
      aria-labelledby="eeat-authority-heading"
      className="my-14 sm:my-20"
    >
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-300">
          <Award className="h-3.5 w-3.5" />
          Built for Google E-E-A-T &amp; Real Authority
        </span>
        <h2
          id="eeat-authority-heading"
          className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
        >
          Automated E-E-A-T out of the box.{" "}
          <span className="text-[#5271FF] dark:text-[#7C9AFF]">
            Unstoppable with your human edge.
          </span>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
          Even fully automated drafts follow Google E-E-A-T fundamentals—proper
          sitemap internal linking, authoritative external citations, and live
          SERP structure. Connect your Brand DNA, Author Profile, and
          native-language directives to elevate your score even further.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Left Card: Dual-Layer Workflow (Automated Foundation + Native-Language Human Edge) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#111827] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg border border-[#5271FF]/30 bg-[#5271FF]/10 text-[#4A6CF7] dark:text-[#93B4FF]">
                <Languages className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  Dual-Layer Authority Engine
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Automated SEO linking + optional native-language prompt
                </p>
              </div>
            </div>
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-700 dark:text-emerald-300">
              Est. Authority 88/100
            </span>
          </div>

          {/* Layer 1: Automated E-E-A-T */}
          <div className="mt-4 rounded-xl border border-slate-200/90 bg-slate-50/90 p-3.5 dark:border-slate-800 dark:bg-[#0B101D]">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Layer 1 · Automated E-E-A-T Foundation
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[11px] font-semibold text-slate-700 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-200">
                <Link2 className="h-3.5 w-3.5 shrink-0 text-[#5271FF] dark:text-[#93B4FF]" />
                <span>Sitemap internal linking</span>
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[11px] font-semibold text-slate-700 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-200">
                <Globe className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>Authoritative external links</span>
              </div>
            </div>
          </div>

          {/* Layer 2: Human Edge & Author Profile */}
          <div className="mt-3 rounded-xl border border-[#5271FF]/30 bg-[#5271FF]/[0.04] p-3.5 dark:border-[#5271FF]/35 dark:bg-[#5271FF]/[0.08]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#4A6CF7] dark:text-[#93B4FF]">
                Layer 2 · Author Profile + Native-Language Prompt
              </p>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-700 shadow-2xs dark:bg-slate-900 dark:text-slate-200">
                <UserCheck className="h-3 w-3 text-emerald-500" />
                Brand DNA Connected
              </span>
            </div>
            <div className="mt-2.5 rounded-lg border border-slate-200/90 bg-white p-3 text-xs leading-relaxed text-slate-700 dark:border-slate-700/80 dark:bg-[#0D1424] dark:text-slate-200">
              <p className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
                &ldquo;Make 4 focused sections with a contrarian opening hook,
                analyze competitor.com for topical gaps, and include our 28%
                bounce-rate test result.&rdquo;
              </p>
              <p className="mt-2 text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
                Write instructions in English, Hindi, Urdu, or any language—AI
                obeys your directives first while drafting in your target output
                language.
              </p>
            </div>
          </div>
        </div>

        {/* Right Card: 4-Pillar E-E-A-T Scorecard (10 of 100 Content Score Points) */}
        <div className="rounded-2xl border border-[#5271FF]/35 bg-gradient-to-b from-[#5271FF]/[0.06] via-white to-white p-5 shadow-md shadow-[#5271FF]/10 dark:from-[#5271FF]/[0.13] dark:via-[#111827] dark:to-[#0F1523] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3.5 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  Universal 4-Pillar E-E-A-T Score
                </p>
                <p className="text-[11px] text-[#4A6CF7] dark:text-[#93B4FF]">
                  90 pts Core SEO + 10 pts E-E-A-T &amp; Human Polish
                </p>
              </div>
            </div>
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/12 px-2.5 py-0.5 text-[10.5px] font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
              4/4 · +10/10 pts
            </span>
          </div>

          <div className="mt-4 space-y-2.5">
            {EEAT_PILLARS.map((item) => (
              <div
                key={item.pillar}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white/95 p-3 dark:border-slate-800 dark:bg-[#0B101D]/90"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {item.pillar} · {item.title}
                    </span>
                  </div>
                  <p className="mt-0.5 pl-5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.detail}
                  </p>
                </div>
                <span className="shrink-0 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10.5px] font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                  {item.score}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#5271FF]/25 bg-[#5271FF]/[0.07] px-3.5 py-2.5 text-[11.5px] font-semibold text-slate-800 dark:text-slate-200">
            <Sparkles className="h-4 w-4 shrink-0 text-[#5271FF] dark:text-[#93B4FF]" />
            <span>
              Universal for every niche—no forced screenshots, and flat
              Human-Reviewed ✓ scoring that rewards real polish.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
