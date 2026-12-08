import React from "react";
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Database,
  FileSearch,
  Globe,
  Link2,
  MessageSquare,
  Sparkles,
  XCircle,
} from "lucide-react";

const GENERIC_CHAT_ISSUES = [
  "Starts from a blank prompt with zero knowledge of your website or author identity",
  "Invents generic filler without checking live top-ranking SERPs or E-E-A-T signals",
  "No sitemap awareness—leaves internal & authoritative external linking to you",
  "Outputs a plain wall of text with no Content Score, E-E-A-T checks, or visuals",
];

const STUDIO_ADVANTAGES = [
  { icon: Globe, label: "Your Sitemap & Brand DNA", detail: "Auto-syncs tone, Author Profile & real internal URLs" },
  { icon: FileSearch, label: "Live SERP & PAA Gaps", detail: "Extracts NLP entities & unanswered questions first" },
  { icon: Link2, label: "Verified Internal & External Links", detail: "Anchors every pillar to your pages & authoritative sources" },
  { icon: Award, label: "Google E-E-A-T & Human Edge", detail: "Native-language Author Prompt + 4-pillar E-E-A-T score" },
];

export function WhyNotAiChatSection({ summary }: { summary: string }) {
  return (
    <section aria-labelledby="writer-summary" className="my-14 sm:my-20">
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#4A6CF7] dark:text-[#93B4FF]">
          <Sparkles className="h-3.5 w-3.5" />
          Why Not Just Use a Generic AI Chat?
        </span>
        <h2
          id="writer-summary"
          className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
        >
          An AI chat starts from a blank prompt.{" "}
          <span className="text-[#5271FF] dark:text-[#7C9AFF]">
            We start from your site, live search &amp; E-E-A-T.
          </span>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
          {summary}
        </p>
      </div>

      {/* Visual Split Comparison */}
      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Left: Generic AI Chat */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#111827] sm:p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg border border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-400">
                <MessageSquare className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Generic AI Chat</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Single-prompt text generator</p>
              </div>
            </div>
            <span className="rounded-full border border-rose-500/25 bg-rose-500/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-rose-600 dark:text-rose-300">
              Unverified Draft
            </span>
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#0B101D]">
            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <AlertCircle className="h-3.5 w-3.5 text-rose-500" />
              <span className="font-mono text-slate-700 dark:text-slate-300">
                &quot;Write a 2,000-word blog post on...&quot;
              </span>
            </div>
            <div className="mt-3 space-y-1.5 opacity-60">
              <div className="h-2 w-11/12 rounded bg-slate-300 dark:bg-slate-700" />
              <div className="h-2 w-9/12 rounded bg-slate-300 dark:bg-slate-700" />
              <div className="h-2 w-10/12 rounded bg-slate-300 dark:bg-slate-700" />
              <div className="h-2 w-7/12 rounded bg-slate-300 dark:bg-slate-700" />
            </div>
          </div>

          <ul className="mt-4 space-y-2.5">
            {GENERIC_CHAT_ISSUES.map((issue) => (
              <li key={issue} className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                <span>{issue}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right: Do It With AI Content Writer */}
        <div className="rounded-2xl border border-[#5271FF]/35 bg-gradient-to-b from-[#5271FF]/[0.07] via-white to-white p-5 shadow-md shadow-[#5271FF]/10 dark:from-[#5271FF]/[0.14] dark:via-[#111827] dark:to-[#0F1523] sm:p-6">
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-3.5 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg border border-[#5271FF]/35 bg-[#5271FF]/15 text-[#4A6CF7] dark:text-[#93B4FF]">
                <Database className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Do It With AI Content Writer</p>
                <p className="text-[11px] text-[#4A6CF7] dark:text-[#93B4FF]">SERP + Brand DNA + E-E-A-T engine</p>
              </div>
            </div>
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/12 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-700 dark:text-emerald-300">
              E-E-A-T Ready
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {STUDIO_ADVANTAGES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-xl border border-slate-200 bg-white/90 p-3 transition hover:border-[#5271FF]/45 dark:border-slate-800 dark:bg-[#0B101D]/90"
                >
                  <div className="flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5 shrink-0 text-[#5271FF] dark:text-[#93B4FF]" />
                    <span className="text-xs font-bold text-slate-900 dark:text-white">{item.label}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">{item.detail}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>Every draft ships with live Content Score, 4-pillar E-E-A-T checks, verified links &amp; inline visuals.</span>
          </div>
        </div>
      </div>
    </section>
  );
}
