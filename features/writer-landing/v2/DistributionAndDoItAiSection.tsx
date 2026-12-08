"use client";

import React, { useState } from "react";
import {
  Bot,
  FileText,
  Globe,
  Mail,
  Share2,
  Sparkles,
  Video,
} from "lucide-react";

const DISTRIBUTION_CHANNELS = [
  { id: "linkedin", name: "LinkedIn", format: "Authority Post & Carousel", hook: "3 structural shifts that doubled our AI Overview citations..." },
  { id: "instagram", name: "Instagram", format: "5-Slide Visual Deck", hook: "Stop starting SEO drafts from blank prompts (save this checklist)." },
  { id: "x", name: "X (Twitter)", format: "Threaded Breakdown", hook: "1/ Why 2,000-word AI drafts still sit on page 3—and the fix:" },
  { id: "youtube", name: "YouTube & TikTok", format: "60s Short Script", hook: "[0:00 Hook] Your blog has great info, so why isn't ChatGPT citing it?" },
  { id: "threads", name: "Threads & Reddit", format: "Discussion Starter", hook: "Tested answer-first H2 blocks across 40 pages—here's what moved." },
  { id: "newsletter", name: "Email Newsletter", format: "Subscriber Issue", hook: "Subject: The 45-word rule for getting cited in AI search" },
];

const DOIT_AI_PROMPTS = [
  {
    id: "geo",
    question: "Which saved articles should we update for AI Overviews first?",
    answer:
      "Start with your 2,140-word Onboarding Checklist and Technical Audit Guide—both already rank positions 4–7 and only need 45-word summary boxes under H2s plus FAQPage schema.",
    chips: ["Inspect: Onboarding Checklist", "Open On-Page Workbench"],
  },
  {
    id: "links",
    question: "Which existing pages should our new SEO brief link to?",
    answer:
      "Based on your 142 synced sitemap URLs, anchor Section 2 to /guides/keyword-clustering and Section 4 to /blog/internal-linking-framework to strengthen your SEO pillar.",
    chips: ["4 Sitemap Anchors Found", "Copy Link Map"],
  },
  {
    id: "plan",
    question: "What 3 topics close our biggest competitor content gap?",
    answer:
      "Competitors rank for 'B2B content audit template', 'AI search citation checklist', and 'programmatic SEO governance'—none are covered in your sitemap yet.",
    chips: ["Queue 3 Briefs to Planner", "Open Keyword Research"],
  },
];

export function DistributionAndDoItAiSection() {
  const [activeDistId, setActiveDistId] = useState(DISTRIBUTION_CHANNELS[0].id);
  const [activePromptId, setActivePromptId] = useState(DOIT_AI_PROMPTS[0].id);

  const selectedDist =
    DISTRIBUTION_CHANNELS.find((c) => c.id === activeDistId) ?? DISTRIBUTION_CHANNELS[0];
  const selectedPrompt =
    DOIT_AI_PROMPTS.find((p) => p.id === activePromptId) ?? DOIT_AI_PROMPTS[0];

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* ── PART 1: 1 ARTICLE -> MULTI-CHANNEL DISTRIBUTION ─────────────── */}
      <section
        aria-labelledby="distribution-heading"
        className="rounded-2xl border border-white/[0.09] bg-[#0b1020] p-5 sm:p-8"
      >
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-300">
            <Share2 className="h-3.5 w-3.5" />
            Social &amp; Newsletter Distribution
          </span>
          <h2
            id="distribution-heading"
            className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl"
          >
            Write once. Distribute natively across every social &amp; email channel.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Every finished article automatically feeds your built-in Social &amp; Video Studio and
            Email Newsletter workspace—preserving your exact Brand DNA on LinkedIn, Instagram, X,
            YouTube/TikTok, Threads, Pinterest, Reddit, Quora, and email.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          {/* Channel Selector Grid */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {DISTRIBUTION_CHANNELS.map((channel) => {
              const active = channel.id === activeDistId;
              return (
                <button
                  key={channel.id}
                  type="button"
                  onClick={() => setActiveDistId(channel.id)}
                  className={`rounded-xl border p-3.5 text-left transition ${
                    active
                      ? "border-indigo-400/50 bg-indigo-500/18 text-white shadow-[0_0_24px_-8px_rgba(99,102,241,0.65)]"
                      : "border-white/[0.08] bg-[#0e1529] text-slate-300 hover:border-white/20"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    {channel.id === "newsletter" ? (
                      <Mail className="h-4 w-4 text-indigo-300" />
                    ) : channel.id === "youtube" ? (
                      <Video className="h-4 w-4 text-indigo-300" />
                    ) : (
                      <Share2 className="h-4 w-4 text-indigo-300" />
                    )}
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  </div>
                  <p className="mt-2.5 text-xs font-bold text-white">{channel.name}</p>
                  <p className="mt-0.5 text-[10.5px] text-slate-400">{channel.format}</p>
                </button>
              );
            })}
          </div>

          {/* Live Output Preview */}
          <div className="flex flex-col justify-between rounded-2xl border border-indigo-400/25 bg-[#070b16] p-5">
            <div>
              <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-indigo-300" />
                  <span className="text-xs font-bold text-white">
                    {selectedDist.name} · {selectedDist.format}
                  </span>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-300">
                  Synced from Article
                </span>
              </div>

              <p className="mt-4 text-sm font-medium leading-relaxed text-slate-100">
                &quot;{selectedDist.hook}&quot;
              </p>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
                Studio adapts tone, hook length, hashtags, and CTA automatically for{" "}
                <strong className="text-slate-200">{selectedDist.name}</strong> while staying 100%
                faithful to your article&apos;s facts and brand voice.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/[0.07] pt-3 text-[11px] text-slate-400">
              <span className="rounded-md bg-white/[0.05] px-2 py-1 text-slate-200">
                1-Click Repurpose
              </span>
              <span className="rounded-md bg-white/[0.05] px-2 py-1 text-slate-200">
                Zero Copy-Pasting
              </span>
              <span className="rounded-md bg-white/[0.05] px-2 py-1 text-slate-200">
                Brand DNA Preserved
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ── PART 2: MEET DOIT AI (BRAND-AWARE STRATEGIST) ───────────────── */}
      <section
        aria-labelledby="doit-ai-heading"
        className="rounded-2xl border border-indigo-400/25 bg-gradient-to-br from-indigo-500/[0.1] via-[#0b1020] to-[#080d1a] p-5 sm:p-8"
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/35 bg-indigo-500/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-200">
              <Bot className="h-3.5 w-3.5" />
              Site-Aware Brand Agent
            </span>
            <h2
              id="doit-ai-heading"
              className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl"
            >
              Meet DoIt AI—an assistant that actually knows your website
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              Ask questions across your entire connected workspace. DoIt AI reads your Brand DNA,
              synced sitemap URLs, saved articles, and tracked keywords to give concrete next steps
              in a dedicated full-page chat workspace.
            </p>

            <div className="mt-4 space-y-2">
              {DOIT_AI_PROMPTS.map((item) => {
                const active = item.id === activePromptId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActivePromptId(item.id)}
                    className={`flex w-full items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                      active
                        ? "border-indigo-400/50 bg-indigo-500/20 text-white"
                        : "border-white/[0.08] bg-[#0b1020]/80 text-slate-300 hover:border-white/20"
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-indigo-300" />
                    <span>{item.question}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live DoIt AI Response Card */}
          <div className="rounded-2xl border border-white/[0.1] bg-[#070b16] p-5 shadow-2xl shadow-black/50">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <div className="flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-indigo-500/20 text-indigo-300">
                  <Bot className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-bold text-white">DoIt AI · Studio</p>
                  <p className="text-[10.5px] text-slate-400">
                    Connected to acme-saas.io · Brand DNA Active
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                <Globe className="h-3 w-3" /> 142 URLs
              </span>
            </div>

            <div className="mt-4 ml-auto max-w-[88%] rounded-xl bg-indigo-600 px-3.5 py-2.5 text-xs font-medium text-white">
              {selectedPrompt.question}
            </div>

            <div className="mt-3 rounded-xl border border-white/[0.08] bg-[#0d1428] p-4 text-xs leading-relaxed text-slate-200">
              <p>{selectedPrompt.answer}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {selectedPrompt.chips.map((chip) => (
                  <span
                    key={chip}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-400/30 bg-indigo-500/15 px-2.5 py-1 text-[11px] font-semibold text-indigo-200"
                  >
                    <Sparkles className="h-3 w-3" />
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
