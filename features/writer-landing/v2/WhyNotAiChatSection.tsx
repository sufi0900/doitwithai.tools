import React from "react";
import {
  AlertCircle,
  CheckCircle2,
  Database,
  FileSearch,
  Globe,
  Image as ImageIcon,
  Link2,
  MessageSquare,
  Sparkles,
  XCircle,
} from "lucide-react";

const GENERIC_CHAT_ISSUES = [
  "Starts from a blank prompt with zero knowledge of your website",
  "Invents generic filler without checking live top-ranking SERPs",
  "No sitemap awareness—leaves internal & external linking to you",
  "Outputs a plain wall of text with no score, schema, or visuals",
];

const STUDIO_ADVANTAGES = [
  { icon: Globe, label: "Your Sitemap & Brand DNA", detail: "Auto-syncs tone, offers & real internal URLs" },
  { icon: FileSearch, label: "Live SERP & PAA Gaps", detail: "Extracts NLP entities & unanswered questions first" },
  { icon: Link2, label: "Verified Internal & External Links", detail: "Anchors every pillar to real pages & sources" },
  { icon: ImageIcon, label: "Inline Visuals & Live Score", detail: "SVG infographics, 1200×630 banner & speedometer score" },
];

export function WhyNotAiChatSection({ summary }: { summary: string }) {
  return (
    <section
      aria-labelledby="writer-summary"
      className="my-14 sm:my-20"
    >
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-300">
          <Sparkles className="h-3.5 w-3.5" />
          Why Not Just Use a Generic AI Chat?
        </span>
        <h2
          id="writer-summary"
          className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-4xl"
        >
          An AI chat starts from a blank prompt.{" "}
          <span className="bg-gradient-to-r from-indigo-300 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
            We start from your site &amp; live search.
          </span>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
          {summary}
        </p>
      </div>

      {/* Visual Split Comparison */}
      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Left: Generic AI Chat */}
        <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0b1020] p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-white/[0.07] pb-3.5">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg border border-rose-500/25 bg-rose-500/10 text-rose-300">
                <MessageSquare className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-slate-100">Generic AI Chat</p>
                <p className="text-[11px] text-slate-400">Single-prompt text generator</p>
              </div>
            </div>
            <span className="rounded-full border border-rose-500/25 bg-rose-500/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-rose-300">
              Unverified Draft
            </span>
          </div>

          {/* Visual Mini Diagram */}
          <div className="mt-4 rounded-xl border border-white/[0.06] bg-[#070b16] p-3.5">
            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <AlertCircle className="h-3.5 w-3.5 text-rose-400" />
              <span className="font-mono text-slate-300">&quot;Write a 2,000-word blog post on...&quot;</span>
            </div>
            <div className="mt-3 space-y-1.5 opacity-60">
              <div className="h-2 w-11/12 rounded bg-slate-700/80" />
              <div className="h-2 w-9/12 rounded bg-slate-700/80" />
              <div className="h-2 w-10/12 rounded bg-slate-700/80" />
              <div className="h-2 w-7/12 rounded bg-slate-700/80" />
            </div>
          </div>

          <ul className="mt-4 space-y-2.5">
            {GENERIC_CHAT_ISSUES.map((issue) => (
              <li key={issue} className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-400">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400/80" />
                <span>{issue}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right: Do It With AI Studio */}
        <div className="relative overflow-hidden rounded-2xl border border-indigo-400/35 bg-gradient-to-b from-indigo-500/[0.11] via-[#0c1224] to-[#0b1020] p-5 shadow-[0_24px_70px_-30px_rgba(99,102,241,0.55)] sm:p-6">
          <div className="flex items-center justify-between border-b border-white/[0.09] pb-3.5">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg border border-indigo-400/35 bg-indigo-500/20 text-indigo-200">
                <Database className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-white">Do It With AI Content Writer</p>
                <p className="text-[11px] text-indigo-200/80">12-stage SERP + Brand DNA engine</p>
              </div>
            </div>
            <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-300">
              Citation Ready
            </span>
          </div>

          {/* Connected Signal Pills */}
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {STUDIO_ADVANTAGES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/[0.08] bg-[#080d1b]/90 p-3 transition hover:border-indigo-400/35"
                >
                  <div className="flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5 shrink-0 text-indigo-300" />
                    <span className="text-xs font-bold text-white">{item.label}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{item.detail}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-500/[0.09] px-3.5 py-2.5 text-xs font-medium text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>Every draft ships with live Content Score, NLP coverage, internal links &amp; inline visuals.</span>
          </div>
        </div>
      </div>
    </section>
  );
}
