"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bot,
  CheckCircle2,
  FileText,
  Globe,
  Loader2,
  RotateCcw,
  Send,
  Share2,
  Sparkles,
} from "lucide-react";

interface RadialChannel {
  id: string;
  name: string;
  short: string;
  brandBg: string;
  format: string;
  xPct: number;
  yPct: number;
  preview: string;
}

// 10 platforms arranged in a true 360° circle around the centered (50%, 50%) "1 Article" core
const RADIAL_CHANNELS: RadialChannel[] = [
  { id: "linkedin", name: "LinkedIn", short: "in", brandBg: "#0A66C2", format: "Carousel + Post", xPct: 50, yPct: 11, preview: "6-slide authority carousel + executive hook grounded in your Brand DNA." },
  { id: "x", name: "X", short: "X", brandBg: "#0F172A", format: "5-Tweet Thread", xPct: 76, yPct: 20, preview: "1/ Stop counting meta description characters—Google truncates by pixel width." },
  { id: "tiktok", name: "TikTok", short: "TT", brandBg: "#111827", format: "60s Hook Script", xPct: 86, yPct: 40, preview: "[0:00 Hook] Your guide ranks #4—here is why searchers skip the click." },
  { id: "youtube", name: "YouTube", short: "YT", brandBg: "#FF0000", format: "Video Script + Shorts", xPct: 86, yPct: 62, preview: "Chapter-structured video outline + 45-second Shorts breakdown ready to record." },
  { id: "instagram", name: "Instagram", short: "IG", brandBg: "#E1306C", format: "4:5 Visual Pack", xPct: 74, yPct: 81, preview: "5 branded carousel slides with WCAG alt text and caption hashtags." },
  { id: "facebook", name: "Facebook", short: "f", brandBg: "#1877F2", format: "Group Story", xPct: 50, yPct: 89, preview: "Conversational takeaway post tailored for niche founder & marketer groups." },
  { id: "pinterest", name: "Pinterest", short: "P", brandBg: "#E60023", format: "2:3 SEO Pin", xPct: 26, yPct: 81, preview: "1000×1500 vertical checklist pin auto-styled with your article headline." },
  { id: "reddit", name: "Reddit", short: "r/", brandBg: "#FF4500", format: "375w Breakdown", xPct: 14, yPct: 62, preview: "Value-first text teardown with zero promotional fluff for SEO communities." },
  { id: "quora", name: "Quora", short: "Q", brandBg: "#B92B27", format: "Expert Answer", xPct: 14, yPct: 40, preview: "Direct, citable expert response anchored cleanly back to your pillar guide." },
  { id: "email", name: "Email", short: "✉", brandBg: "#10B981", format: "Newsletter Brief", xPct: 24, yPct: 20, preview: "Subject line + preview text + skimmable newsletter digest ready to paste." },
];

interface ChatTurn {
  id: string;
  question: string;
  thinking: string;
  answer: string;
  chips: string[];
}

const DOIT_AI_TURNS: ChatTurn[] = [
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
      "Anchor Section 2 to /guides/keyword-clustering and Section 4 to /blog/internal-linking-framework to strengthen your SEO pillar without cannibalizing rankings.",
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
  // Part 1: Scroll-triggered Radial Pop-Out Animation (matching studio-showcase.mp4 00:01-00:04)
  const hubRef = useRef<HTMLElement>(null);
  const [hubStarted, setHubStarted] = useState(false);
  const [revealedCount, setRevealedCount] = useState(0);
  const [selectedId, setSelectedId] = useState<string>("linkedin");

  // Part 2: Multi-Turn Accumulating AI Chat (typing -> spinner -> reply -> next question in same thread)
  const chatRef = useRef<HTMLElement>(null);
  const [chatStarted, setChatStarted] = useState(false);
  const [completedTurns, setCompletedTurns] = useState<ChatTurn[]>([]);
  const [turnIndex, setTurnIndex] = useState(0);
  const [chatPhase, setChatPhase] = useState<"typing" | "thinking" | "streaming" | "done">("typing");
  const [typedLen, setTypedLen] = useState(0);
  const [streamLen, setStreamLen] = useState(0);

  const selectedChannel =
    RADIAL_CHANNELS.find((c) => c.id === selectedId) ?? RADIAL_CHANNELS[0];
  const activeTurn = DOIT_AI_TURNS[turnIndex];

  // Trigger radial pop-out when scrolled into view
  useEffect(() => {
    const el = hubRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setHubStarted(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setHubStarted(true);
          obs.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Sequentially pop out the 10 radial nodes outward from the center
  useEffect(() => {
    if (!hubStarted || revealedCount >= RADIAL_CHANNELS.length) return;
    const timer = window.setTimeout(() => {
      setRevealedCount((prev) => {
        const next = Math.min(RADIAL_CHANNELS.length, prev + 1);
        setSelectedId(RADIAL_CHANNELS[next - 1].id);
        return next;
      });
    }, 260);
    return () => window.clearTimeout(timer);
  }, [hubStarted, revealedCount]);

  // Trigger multi-turn AI chat when scrolled into view
  useEffect(() => {
    const el = chatRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setChatStarted(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setChatStarted(true);
          obs.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Multi-turn typing -> thinking spinner -> streaming reply -> appends cleanly into thread (NO tab switching!)
  useEffect(() => {
    if (!chatStarted || !activeTurn) return;

    if (chatPhase === "typing") {
      if (typedLen < activeTurn.question.length) {
        const t = window.setTimeout(() => {
          setTypedLen((prev) => Math.min(activeTurn.question.length, prev + 2));
        }, 38);
        return () => window.clearTimeout(t);
      }
      const sendT = window.setTimeout(() => {
        setChatPhase("thinking");
      }, 450);
      return () => window.clearTimeout(sendT);
    }

    if (chatPhase === "thinking") {
      const thinkT = window.setTimeout(() => {
        setStreamLen(0);
        setChatPhase("streaming");
      }, 1450);
      return () => window.clearTimeout(thinkT);
    }

    if (chatPhase === "streaming") {
      if (streamLen < activeTurn.answer.length) {
        const sT = window.setTimeout(() => {
          setStreamLen((prev) => Math.min(activeTurn.answer.length, prev + 5));
        }, 36);
        return () => window.clearTimeout(sT);
      }
      const doneT = window.setTimeout(() => {
        setCompletedTurns((prev) =>
          prev.some((t) => t.id === activeTurn.id) ? prev : [...prev, activeTurn],
        );
        if (turnIndex < DOIT_AI_TURNS.length - 1) {
          setTurnIndex((prev) => prev + 1);
          setTypedLen(0);
          setStreamLen(0);
          setChatPhase("typing");
        } else {
          setChatPhase("done");
        }
      }, 1200);
      return () => window.clearTimeout(doneT);
    }
  }, [chatStarted, chatPhase, typedLen, streamLen, turnIndex, activeTurn]);

  function replayChatDemo() {
    setCompletedTurns([]);
    setTurnIndex(0);
    setTypedLen(0);
    setStreamLen(0);
    setChatPhase("typing");
    setChatStarted(true);
  }

  function runSpecificQuestion(idx: number) {
    const chosen = DOIT_AI_TURNS[idx];
    setCompletedTurns((prev) => prev.filter((t) => t.id !== chosen.id));
    setTurnIndex(idx);
    setTypedLen(0);
    setStreamLen(0);
    setChatPhase("typing");
    setChatStarted(true);
  }

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* ── PART 1: TRUE 360° RADIAL 10-CHANNEL DISTRIBUTION HUB ─────────── */}
      <section
        ref={hubRef}
        aria-labelledby="distribution-heading"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0B1222] sm:p-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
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
              Every node radiates directly from your finished article and Brand DNA—zero manual
              re-prompting or copy-pasting across tools.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setHubStarted(true);
              setRevealedCount(0);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#5271FF]/30 bg-[#5271FF]/10 px-3.5 py-2 text-xs font-bold text-[#4A6CF7] transition hover:bg-[#5271FF]/20 dark:text-[#93B4FF]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Replay Animation
          </button>
        </div>

        {/* Desktop True 360° Circular Radial Stage */}
        <div className="relative mt-8 hidden h-[540px] w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-b from-slate-50 via-[#EEF2FF]/50 to-slate-50 dark:border-slate-800/80 dark:from-[#080E1C] dark:via-[#0D162C] dark:to-[#080E1C] lg:block">
          {/* Animated Radial Connector Lines */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            {RADIAL_CHANNELS.map((ch, idx) => {
              const visible = idx < revealedCount;
              const isSelected = ch.id === selectedId;
              return (
                <line
                  key={ch.id}
                  x1="50"
                  y1="50"
                  x2={visible ? ch.xPct : 50}
                  y2={visible ? ch.yPct : 50}
                  stroke={isSelected ? "#5271FF" : "#5271FF"}
                  strokeOpacity={visible ? (isSelected ? 0.9 : 0.35) : 0}
                  strokeWidth={isSelected ? "0.45" : "0.25"}
                  style={{ transition: "all 500ms cubic-bezier(0.22, 1, 0.36, 1)" }}
                />
              );
            })}
          </svg>

          {/* Center Glowing 1 Article Core */}
          <div className="absolute left-1/2 top-1/2 z-20 flex h-40 w-40 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 border-[#5271FF] bg-white text-center shadow-[0_0_60px_-10px_rgba(82,113,255,0.55)] dark:bg-[#0B1222]">
            <span className="text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-[#4A6CF7] dark:text-[#93B4FF]">
              Source Asset
            </span>
            <span className="mt-1 inline-flex items-center gap-1.5 text-lg font-extrabold text-slate-900 dark:text-white">
              <FileText className="h-4 w-4 text-[#5271FF]" />
              1 Article
            </span>
            <span className="mt-2 rounded-full bg-[#5271FF] px-3 py-0.5 text-[10.5px] font-bold text-white shadow-sm">
              Distribute
            </span>
          </div>

          {/* 10 Orbiting Platform Nodes Popping Out From Center */}
          {RADIAL_CHANNELS.map((ch, idx) => {
            const visible = idx < revealedCount;
            const isSelected = ch.id === selectedId;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => setSelectedId(ch.id)}
                style={{
                  left: `${visible ? ch.xPct : 50}%`,
                  top: `${visible ? ch.yPct : 50}%`,
                  opacity: visible ? 1 : 0,
                  transform: `translate(-50%, -50%) scale(${visible ? (isSelected ? 1.06 : 1) : 0.45})`,
                  transition: "all 520ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
                className={`absolute z-30 flex w-[185px] items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left shadow-lg backdrop-blur-sm ${
                  isSelected
                    ? "border-[#5271FF] bg-white ring-2 ring-[#5271FF]/25 dark:bg-[#131F3D]"
                    : "border-slate-200 bg-white/95 hover:border-[#5271FF]/50 dark:border-slate-700/90 dark:bg-[#0F172A]/95"
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-xs font-extrabold text-white shadow-xs"
                    style={{ backgroundColor: ch.brandBg }}
                  >
                    {ch.short}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                      {ch.name}
                    </p>
                    <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                      {ch.format}
                    </p>
                  </div>
                </div>
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
              </button>
            );
          })}
        </div>

        {/* Mobile/Tablet Responsive Grid Fallback */}
        <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:hidden">
          {RADIAL_CHANNELS.map((ch) => {
            const isSelected = ch.id === selectedId;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => setSelectedId(ch.id)}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition ${
                  isSelected
                    ? "border-[#5271FF] bg-[#5271FF]/10"
                    : "border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-[#0F172A]"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="grid h-8 w-8 place-items-center rounded-lg text-xs font-extrabold text-white"
                    style={{ backgroundColor: ch.brandBg }}
                  >
                    {ch.short}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{ch.name}</p>
                    <p className="text-[10.5px] text-slate-500 dark:text-slate-400">{ch.format}</p>
                  </div>
                </div>
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              </button>
            );
          })}
        </div>

        {/* Active Channel Preview Bar */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#5271FF]/30 bg-[#5271FF]/[0.05] px-4 py-3 dark:bg-[#5271FF]/10">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#4A6CF7] dark:text-[#93B4FF]">
              {selectedChannel.name} · {selectedChannel.format}
            </p>
            <p className="mt-0.5 text-xs font-medium text-slate-800 dark:text-slate-200">
              {selectedChannel.preview}
            </p>
          </div>
          <span className="rounded-full bg-[#5271FF]/15 px-2.5 py-1 text-[10.5px] font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
            {revealedCount} / 10 Nodes Ready
          </span>
        </div>
      </section>

      {/* ── PART 2: DOIT AI SITE-AWARE ASSISTANT (MULTI-TURN TYPING + SPINNER) ─ */}
      <section
        ref={chatRef}
        aria-labelledby="doit-ai-heading"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#111827] sm:p-8"
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.25fr)] lg:items-start">
          {/* Left Copy & Clickable Prompts */}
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
              Ask multi-step editorial questions across your connected domain. DoIt AI reads your
              Brand DNA, synced sitemap URLs, saved articles, and keyword gaps in one thread.
            </p>

            <div className="mt-5 space-y-2">
              {DOIT_AI_TURNS.map((item, idx) => {
                const isDone = completedTurns.some((t) => t.id === item.id);
                const isCurrent = idx === turnIndex && chatPhase !== "done";
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => runSpecificQuestion(idx)}
                    className={`flex w-full items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                      isCurrent
                        ? "border-[#5271FF] bg-[#5271FF]/10 text-[#4A6CF7] dark:bg-[#5271FF]/20 dark:text-white"
                        : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-[#5271FF]/40 dark:border-slate-800 dark:bg-[#0B101D] dark:text-slate-300"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#5271FF]" />
                      <span>{item.question}</span>
                    </span>
                    {isDone && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={replayChatDemo}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-[#5271FF]/30 bg-[#5271FF]/10 px-3.5 py-2 text-xs font-bold text-[#4A6CF7] transition hover:bg-[#5271FF]/20 dark:text-[#93B4FF]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Replay Conversation
            </button>
          </div>

          {/* Right: Multi-Turn Accumulating AI Chat Window */}
          <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70 shadow-lg dark:border-slate-800 dark:bg-[#0B101D]">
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

            {/* Multi-Turn Message Thread */}
            <div className="flex max-h-[420px] min-h-[340px] flex-col gap-3.5 overflow-y-auto p-4 sm:p-5">
              {/* Completed Previous Q&As Stay Visible */}
              {completedTurns.map((turn) => (
                <React.Fragment key={turn.id}>
                  <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-[#5271FF] px-4 py-2.5 text-xs font-semibold leading-relaxed text-white shadow-sm">
                    {turn.question}
                  </div>
                  <div className="mr-auto max-w-[92%] rounded-2xl rounded-bl-sm border border-slate-200 bg-white p-3.5 shadow-xs dark:border-slate-800 dark:bg-[#11192C]">
                    <p className="text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                      {turn.answer}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {turn.chips.map((chip) => (
                        <span
                          key={chip}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#5271FF]/30 bg-[#5271FF]/10 px-2 py-0.5 text-[10.5px] font-bold text-[#4A6CF7] dark:text-[#93B4FF]"
                        >
                          <Sparkles className="h-2.5 w-2.5" />
                          {chip}
                        </span>
                      ))}
                    </div>
                  </div>
                </React.Fragment>
              ))}

              {/* Active Turn (Thinking Spinner or Streaming Reply) */}
              {chatPhase !== "done" && chatPhase !== "typing" && activeTurn && (
                <>
                  <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-[#5271FF] px-4 py-2.5 text-xs font-semibold leading-relaxed text-white shadow-sm">
                    {activeTurn.question}
                  </div>

                  {chatPhase === "thinking" ? (
                    <div className="mr-auto max-w-[88%] rounded-2xl rounded-bl-sm border border-[#5271FF]/35 bg-white px-4 py-3 shadow-xs dark:bg-[#11192C]">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#4A6CF7] dark:text-[#93B4FF]">
                        <Loader2 className="h-4 w-4 animate-spin text-[#5271FF]" />
                        <span>{activeTurn.thinking}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="mr-auto max-w-[92%] rounded-2xl rounded-bl-sm border border-slate-200 bg-white p-3.5 shadow-xs dark:border-slate-800 dark:bg-[#11192C]">
                      <p className="text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                        {activeTurn.answer.slice(0, streamLen)}
                        <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-[#5271FF] align-middle" />
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Live Typing Input Bar */}
            <div className="flex items-center justify-between gap-2 border-t border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-[#0F172A]">
              <p className="truncate text-xs font-medium text-slate-700 dark:text-slate-200">
                {chatPhase === "typing" && activeTurn ? (
                  <>
                    {activeTurn.question.slice(0, typedLen)}
                    <span className="ml-0.5 inline-block h-3.5 w-1 animate-pulse bg-[#5271FF] align-middle" />
                  </>
                ) : (
                  <span className="text-slate-400">
                    Click any prompt on the left to ask DoIt AI...
                  </span>
                )}
              </p>
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#5271FF] text-white">
                <Send className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
