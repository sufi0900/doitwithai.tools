"use client";

import React, { useEffect, useState } from "react";
import {
  Bot,
  CheckCircle2,
  FileText,
  Globe,
  Send,
  Share2,
  Sparkles,
} from "lucide-react";

interface ChannelPack {
  id: string;
  name: string;
  short: string;
  format: string;
  side: "left" | "right" | "top" | "bottom";
  preview: string;
}

const TEN_CHANNELS: ChannelPack[] = [
  { id: "linkedin", name: "LinkedIn", short: "in", format: "Carousel + Post", side: "top", preview: "6-slide authority carousel + executive hook grounded in your Brand DNA." },
  { id: "x", name: "X (Twitter)", short: "X", format: "5-Post Thread", side: "right", preview: "1/ Stop counting meta description characters—Google truncates by pixel width." },
  { id: "tiktok", name: "TikTok", short: "TT", format: "60s Hook Script", side: "right", preview: "[0:00 Hook] Your guide ranks #4—here is why searchers skip the click." },
  { id: "youtube", name: "YouTube", short: "YT", format: "Video Script + Shorts", side: "right", preview: "Chapter-structured video outline + 45-second Shorts breakdown ready to record." },
  { id: "instagram", name: "Instagram", short: "IG", format: "4:5 Visual Pack", side: "right", preview: "5 branded carousel slides with WCAG alt text and caption hashtags." },
  { id: "facebook", name: "Facebook", short: "f", format: "Group Story", side: "bottom", preview: "Conversational takeaway post tailored for niche founder & marketer groups." },
  { id: "pinterest", name: "Pinterest", short: "P", format: "2:3 SEO Pin", side: "left", preview: "1000×1500 vertical checklist pin auto-styled with your article headline." },
  { id: "reddit", name: "Reddit", short: "r/", format: "Zero-Fluff Breakdown", side: "left", preview: "Value-first text teardown with zero promotional fluff for SEO communities." },
  { id: "quora", name: "Quora", short: "Q", format: "Expert Answer", side: "left", preview: "Direct, citable expert response anchored cleanly back to your pillar guide." },
  { id: "email", name: "Email", short: "✉", format: "Newsletter Brief", side: "left", preview: "Subject line + preview text + skimmable newsletter digest ready to paste." },
];

const DOIT_AI_CONVERSATIONS = [
  {
    id: "geo",
    question: "Which saved articles should we update for AI Overviews first?",
    thinking: "Scanning 142 synced sitemap URLs & saved Studio drafts...",
    answer:
      "Start with your 2,658-word Meta Description Guide and Technical Audit Checklist—both already rank positions 4–7 and only need 40-word answer boxes under H2s plus FAQPage schema.",
    chips: ["Inspect: Meta Description Guide", "Open On-Page Workbench"],
  },
  {
    id: "links",
    question: "Which existing pages should our new SEO brief link to?",
    thinking: "Matching topical entities against your live sitemap index...",
    answer:
      "Based on your synced sitemap, anchor Section 2 to /guides/keyword-clustering and Section 4 to /blog/internal-linking-framework to strengthen topical authority without cannibalizing.",
    chips: ["4 Sitemap Anchors Found", "Insert Links in Draft"],
  },
  {
    id: "gaps",
    question: "What 3 topics close our biggest competitor content gap?",
    thinking: "Comparing Brand DNA against top-ranking SERP clusters...",
    answer:
      "Competitors rank for 'B2B content audit template', 'AI search citation checklist', and 'programmatic SEO governance'—none are covered in your sitemap yet.",
    chips: ["Queue 3 Briefs to Calendar", "Open Keyword Research"],
  },
];

export function DistributionAndDoItAiSection() {
  // Part 1: 10-Channel Hub calm sequential loop
  const [activeChannelIdx, setActiveChannelIdx] = useState(0);
  const [hubPaused, setHubPaused] = useState(false);

  // Part 2: Realistic, slower, infinite DoIt AI chat loop
  const [chatIdx, setChatIdx] = useState(0);
  const [chatPhase, setChatPhase] = useState<"thinking" | "streaming" | "done">("thinking");
  const [streamedLen, setStreamedLen] = useState(0);
  const [chatPaused, setChatPaused] = useState(false);

  const activeChannel = TEN_CHANNELS[activeChannelIdx];
  const currentChat = DOIT_AI_CONVERSATIONS[chatIdx];

  // Calm 1.6s cadence for 10-channel hub
  useEffect(() => {
    if (hubPaused) return;
    const timer = window.setInterval(() => {
      setActiveChannelIdx((prev) => (prev + 1) % TEN_CHANNELS.length);
    }, 1600);
    return () => window.clearInterval(timer);
  }, [hubPaused]);

  // Realistic infinite AI chat loop: thinking (1.6s) -> streaming (~2.4s) -> reading pause (3.8s) -> next prompt
  useEffect(() => {
    if (chatPaused) return;

    if (chatPhase === "thinking") {
      const thinkTimer = window.setTimeout(() => {
        setStreamedLen(0);
        setChatPhase("streaming");
      }, 1600);
      return () => window.clearTimeout(thinkTimer);
    }

    if (chatPhase === "streaming") {
      const targetLen = currentChat.answer.length;
      if (streamedLen >= targetLen) {
        setChatPhase("done");
        return;
      }
      const streamTimer = window.setTimeout(() => {
        setStreamedLen((prev) => Math.min(targetLen, prev + 4));
      }, 45);
      return () => window.clearTimeout(streamTimer);
    }

    // Reading pause before advancing cleanly to next prompt in infinite loop
    const nextTimer = window.setTimeout(() => {
      setChatIdx((prev) => (prev + 1) % DOIT_AI_CONVERSATIONS.length);
      setStreamedLen(0);
      setChatPhase("thinking");
    }, 3800);
    return () => window.clearTimeout(nextTimer);
  }, [chatPhase, streamedLen, chatIdx, chatPaused, currentChat.answer.length]);

  function selectPromptManually(index: number) {
    setChatIdx(index);
    setStreamedLen(0);
    setChatPhase("thinking");
  }

  const leftChannels = TEN_CHANNELS.filter((c) => c.side === "left");
  const rightChannels = TEN_CHANNELS.filter((c) => c.side === "right");
  const topChannel = TEN_CHANNELS.find((c) => c.side === "top")!;
  const bottomChannel = TEN_CHANNELS.find((c) => c.side === "bottom")!;

  const renderChannelCard = (channel: ChannelPack) => {
    const idx = TEN_CHANNELS.findIndex((c) => c.id === channel.id);
    const active = idx === activeChannelIdx;
    return (
      <button
        key={channel.id}
        type="button"
        onClick={() => {
          setHubPaused(true);
          setActiveChannelIdx(idx);
        }}
        className={`flex w-full items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all duration-300 ${
          active
            ? "scale-[1.02] border-[#5271FF] bg-[#5271FF]/10 shadow-md shadow-[#5271FF]/15 dark:bg-[#5271FF]/20"
            : "border-slate-200 bg-white hover:border-[#5271FF]/40 dark:border-slate-800 dark:bg-[#0F172A]"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-xs font-extrabold transition ${
              active
                ? "bg-[#5271FF] text-white"
                : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
            }`}
          >
            {channel.short}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
              {channel.name}
            </p>
            <p className="truncate text-[10.5px] text-slate-500 dark:text-slate-400">
              {channel.format}
            </p>
          </div>
        </div>
        <CheckCircle2
          className={`h-4 w-4 shrink-0 transition ${
            active ? "text-[#5271FF] dark:text-[#93B4FF]" : "text-emerald-500/75"
          }`}
        />
      </button>
    );
  };

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* ── PART 1: 10-CHANNEL RADIAL ARTICLE DISTRIBUTION HUB ───────────── */}
      <section
        aria-labelledby="distribution-heading"
        onMouseEnter={() => setHubPaused(true)}
        onMouseLeave={() => setHubPaused(false)}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#111827] sm:p-8"
      >
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#4A6CF7] dark:text-[#93B4FF]">
            <Share2 className="h-3.5 w-3.5" />
            10-Channel Social &amp; Email Studio
          </span>
          <h2
            id="distribution-heading"
            className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
          >
            One ranking article — 10 platform-native packs
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Every channel pulls directly from your finished article and Brand DNA—no manual
            re-prompting or copy-pasting across tools.
          </p>
        </div>

        {/* Radial 3-Column Hub Matching studio-showcase.mp4 */}
        <div className="mt-8 grid grid-cols-1 items-center gap-4 lg:grid-cols-[minmax(0,1fr)_220px_minmax(0,1fr)]">
          {/* Left 4 Channels */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
            {leftChannels.map(renderChannelCard)}
          </div>

          {/* Center Core Hub + Top/Bottom Satellite Nodes */}
          <div className="flex flex-col items-center gap-3">
            <div className="w-full max-w-[220px]">{renderChannelCard(topChannel)}</div>

            <div className="relative flex h-40 w-40 flex-col items-center justify-center rounded-full border-2 border-[#5271FF] bg-gradient-to-br from-[#5271FF]/12 via-white to-[#5271FF]/5 text-center shadow-[0_0_45px_-10px_rgba(82,113,255,0.45)] dark:from-[#5271FF]/25 dark:via-[#0D1526] dark:to-[#0B1222]">
              <span className="text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-[#4A6CF7] dark:text-[#93B4FF]">
                Source Asset
              </span>
              <span className="mt-1 inline-flex items-center gap-1.5 text-lg font-extrabold text-slate-900 dark:text-white">
                <FileText className="h-4 w-4 text-[#5271FF]" />
                1 Article
              </span>
              <span className="mt-1.5 rounded-full bg-[#5271FF] px-2.5 py-0.5 text-[10px] font-bold text-white">
                Brand DNA
              </span>
            </div>

            <div className="w-full max-w-[220px]">{renderChannelCard(bottomChannel)}</div>
          </div>

          {/* Right 4 Channels */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
            {rightChannels.map(renderChannelCard)}
          </div>
        </div>

        {/* Active Channel Output Preview Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#5271FF]/30 bg-[#5271FF]/[0.05] px-4 py-3 dark:bg-[#5271FF]/10">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#4A6CF7] dark:text-[#93B4FF]">
              {activeChannel.name} · {activeChannel.format}
            </p>
            <p className="mt-0.5 text-xs font-medium text-slate-800 dark:text-slate-200">
              {activeChannel.preview}
            </p>
          </div>
          <span className="rounded-full bg-[#5271FF]/15 px-2.5 py-1 text-[10.5px] font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
            {activeChannelIdx + 1} / 10 Ready
          </span>
        </div>
      </section>

      {/* ── PART 2: DOIT AI SITE-AWARE ASSISTANT (REALISTIC INFINITE LOOP) ── */}
      <section
        aria-labelledby="doit-ai-heading"
        onMouseEnter={() => setChatPaused(true)}
        onMouseLeave={() => setChatPaused(false)}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#111827] sm:p-8"
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.2fr)] lg:items-center">
          {/* Left Copy & Prompt Selector */}
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#4A6CF7] dark:text-[#93B4FF]">
              <Bot className="h-3.5 w-3.5" />
              Site-Aware Brand Agent
            </span>
            <h2
              id="doit-ai-heading"
              className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
            >
              Meet DoIt AI—an assistant that actually knows your website
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Ask questions across your connected domain. DoIt AI reads your Brand DNA, synced
              sitemap URLs, saved articles, and keyword gaps to give concrete editorial strategy.
            </p>

            <div className="mt-5 space-y-2">
              {DOIT_AI_CONVERSATIONS.map((item, idx) => {
                const active = idx === chatIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectPromptManually(idx)}
                    className={`flex w-full items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                      active
                        ? "border-[#5271FF] bg-[#5271FF]/10 text-[#4A6CF7] dark:bg-[#5271FF]/20 dark:text-white"
                        : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-[#5271FF]/40 dark:border-slate-800 dark:bg-[#0B101D] dark:text-slate-300"
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#5271FF]" />
                    <span>{item.question}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Realistic Streaming AI Chat Window */}
          <div className="flex min-h-[340px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70 shadow-lg dark:border-slate-800 dark:bg-[#0B101D]">
            {/* Chat Header */}
            <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-[#0F172A]">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#5271FF] text-white">
                  <Bot className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    DoIt AI · Studio Assistant
                  </p>
                  <p className="inline-flex items-center gap-1.5 text-[10.5px] font-medium text-emerald-600 dark:text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Sitemap (142 URLs) · Brand DNA Active
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[10.5px] font-semibold text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                <Globe className="h-3 w-3 text-[#5271FF]" />
                yourbrand.com
              </span>
            </div>

            {/* Conversation Messages */}
            <div className="flex flex-1 flex-col gap-3.5 p-4 sm:p-5">
              {/* User Prompt Bubble */}
              <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-[#5271FF] px-4 py-2.5 text-xs font-semibold leading-relaxed text-white shadow-sm">
                {currentChat.question}
              </div>

              {/* AI Thinking or Streamed Response */}
              {chatPhase === "thinking" ? (
                <div className="mr-auto max-w-[88%] rounded-2xl rounded-bl-sm border border-[#5271FF]/30 bg-white px-4 py-3 shadow-xs dark:bg-[#11192C]">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#4A6CF7] dark:text-[#93B4FF]">
                    <span className="inline-flex gap-1" aria-hidden="true">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#5271FF] [animation-delay:0ms]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#5271FF] [animation-delay:150ms]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#5271FF] [animation-delay:300ms]" />
                    </span>
                    <span>{currentChat.thinking}</span>
                  </div>
                </div>
              ) : (
                <div className="mr-auto max-w-[92%] rounded-2xl rounded-bl-sm border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#11192C]">
                  <p className="text-xs leading-relaxed text-slate-800 dark:text-slate-200 sm:text-[13px]">
                    {currentChat.answer.slice(0, streamedLen)}
                    {chatPhase === "streaming" && (
                      <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-[#5271FF] align-middle" />
                    )}
                  </p>

                  {chatPhase === "done" && (
                    <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                      {currentChat.chips.map((chip) => (
                        <span
                          key={chip}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#5271FF]/30 bg-[#5271FF]/10 px-2.5 py-1 text-[11px] font-bold text-[#4A6CF7] dark:text-[#93B4FF]"
                        >
                          <Sparkles className="h-3 w-3" />
                          {chip}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Simulated Composer */}
            <div className="flex items-center justify-between border-t border-slate-200 bg-white px-4 py-2.5 text-[11px] text-slate-400 dark:border-slate-800 dark:bg-[#0F172A]">
              <span>
                {chatPaused
                  ? "Paused on hover — move away to resume live loop"
                  : "Ask DoIt AI about your sitemap, rankings, or next article..."}
              </span>
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#5271FF] text-white">
                <Send className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
