"use client";

import React, { useEffect, useState } from "react";
import {
  Bot,
  FileText,
  Globe,
  Loader2,
  Mail,
  RotateCcw,
  Share2,
  Sparkles,
} from "lucide-react";

interface RadialNode {
  id: string;
  name: string;
  short: string;
  angleDeg: number;
  format: string;
  preview: string;
}

const RADIAL_NODES: RadialNode[] = [
  { id: "linkedin", name: "LinkedIn", short: "in", angleDeg: -90, format: "Authority Post & Carousel", preview: "3 structural shifts that doubled our AI Overview citations—without increasing publishing volume." },
  { id: "instagram", name: "Instagram", short: "IG", angleDeg: -45, format: "5-Slide Visual Carousel", preview: "Slide 1: Why generic AI drafts stall on page 3 · Slide 2: Lead every H2 with a 45-word direct answer." },
  { id: "x", name: "X (Twitter)", short: "X", angleDeg: 0, format: "4-Post Thread", preview: "1/ Ranking on Google in 2026 isn't about word count—it's about answer density. Here's our workflow:" },
  { id: "youtube", name: "YouTube", short: "YT", angleDeg: 45, format: "60s Shorts Script", preview: "[0:00 Hook] Your guide has great research—so why isn't ChatGPT citing it? Fix this H2 structure." },
  { id: "tiktok", name: "TikTok", short: "TT", angleDeg: 90, format: "Creator Video Hook", preview: "POV: You turned 1 SEO guide into 8 platform-native posts in 2 minutes using your real Brand DNA." },
  { id: "threads", name: "Threads", short: "@", angleDeg: 135, format: "Discussion Starter", preview: "Tested answer-first H2 leads across 40 articles—click-through rate and AI citations both jumped." },
  { id: "pinterest", name: "Pinterest", short: "P", angleDeg: 180, format: "Vertical Tall Pin", preview: "2026 SEO & AI Search Checklist: 1000×1500 Pin auto-styled with your article headline." },
  { id: "newsletter", name: "Newsletter", short: "✉", angleDeg: -135, format: "Email Digest Issue", preview: "Subject: The 45-word rule for getting cited in Google AI Overviews — Full breakdown inside." },
];

const DOIT_AI_PROMPTS = [
  {
    id: "geo",
    question: "Which saved articles should we update for AI Overviews first?",
    answer:
      "Start with your 2,658-word Meta Description Guide and Technical Audit Checklist—both already rank positions 4–7 and only need 45-word summary boxes under H2s plus FAQPage schema.",
    chips: ["Inspect: Meta Description Guide", "Open On-Page Workbench"],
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
    chips: ["Queue 3 Briefs to Calendar", "Open Keyword Research"],
  },
];

export function DistributionAndDoItAiSection() {
  const [activeNodeId, setActiveNodeId] = useState<string>("linkedin");
  const [activePromptId, setActivePromptId] = useState<string>("geo");
  const [chatRun, setChatRun] = useState(0);
  const [typedQuestion, setTypedQuestion] = useState("");
  const [chatPhase, setChatPhase] = useState<"typing" | "thinking" | "done">("typing");

  const activeNode = RADIAL_NODES.find((n) => n.id === activeNodeId) ?? RADIAL_NODES[0];
  const activePrompt = DOIT_AI_PROMPTS.find((p) => p.id === activePromptId) ?? DOIT_AI_PROMPTS[0];

  // Animated chatbot simulation: user types -> DoIt AI thinks -> grounded response appears
  useEffect(() => {
    setTypedQuestion("");
    setChatPhase("typing");
    let idx = 0;
    const target = activePrompt.question;
    let thinkTimer: number | undefined;
    const typeTimer = window.setInterval(() => {
      idx += 2;
      setTypedQuestion(target.slice(0, idx));
      if (idx >= target.length) {
        window.clearInterval(typeTimer);
        setChatPhase("thinking");
        thinkTimer = window.setTimeout(() => setChatPhase("done"), 900);
      }
    }, 24);
    return () => {
      window.clearInterval(typeTimer);
      if (thinkTimer) window.clearTimeout(thinkTimer);
    };
  }, [activePromptId, activePrompt.question, chatRun]);

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* ── PART 1: CIRCULAR RADIAL ARTICLE DISTRIBUTION HUB ────────────── */}
      <section
        aria-labelledby="distribution-heading"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#111827] sm:p-8"
      >
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#4A6CF7] dark:text-[#93B4FF]">
            <Share2 className="h-3.5 w-3.5" />
            Circular Multi-Channel Distribution
          </span>
          <h2
            id="distribution-heading"
            className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
          >
            Write one article. Radiate natively across every social &amp; email channel.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Click any orbiting platform node below to inspect how Studio adapts your published
            article into native posts, carousels, short-form scripts, and email digests.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-1 items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
          {/* Circular Radial Diagram */}
          <div className="relative mx-auto flex h-[320px] w-[320px] items-center justify-center sm:h-[360px] sm:w-[360px]">
            {/* Orbit Rings & Radiating Connector Lines */}
            <svg viewBox="0 0 360 360" className="pointer-events-none absolute inset-0 h-full w-full">
              <circle
                cx="180"
                cy="180"
                r="128"
                fill="none"
                stroke="currentColor"
                strokeDasharray="4 6"
                className="text-slate-200 dark:text-slate-800"
                strokeWidth="1.5"
              />
              {RADIAL_NODES.map((node) => {
                const rad = (node.angleDeg * Math.PI) / 180;
                const x2 = 180 + Math.cos(rad) * 128;
                const y2 = 180 + Math.sin(rad) * 128;
                const isActive = node.id === activeNodeId;
                return (
                  <line
                    key={node.id}
                    x1="180"
                    y1="180"
                    x2={x2}
                    y2={y2}
                    stroke={isActive ? "#5271FF" : "currentColor"}
                    className={isActive ? "" : "text-slate-200 dark:text-slate-800"}
                    strokeWidth={isActive ? "2.5" : "1.25"}
                    strokeDasharray={isActive ? "none" : "3 4"}
                  />
                );
              })}
            </svg>

            {/* Center Circular Hub */}
            <div className="relative z-10 flex h-28 w-28 flex-col items-center justify-center rounded-full border-4 border-[#5271FF]/25 bg-[#5271FF] p-3 text-center text-white shadow-xl shadow-[#5271FF]/35">
              <FileText className="h-5 w-5" />
              <span className="mt-1 text-[11px] font-extrabold leading-tight">
                Article Distribution
              </span>
            </div>

            {/* Orbiting Circular Platform Nodes */}
            {RADIAL_NODES.map((node) => {
              const rad = (node.angleDeg * Math.PI) / 180;
              const leftPct = 50 + Math.cos(rad) * 35.5;
              const topPct = 50 + Math.sin(rad) * 35.5;
              const isActive = node.id === activeNodeId;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setActiveNodeId(node.id)}
                  title={node.name}
                  style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                  className={`absolute z-20 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 text-xs font-extrabold shadow-md transition-all ${
                    isActive
                      ? "scale-115 border-[#5271FF] bg-[#5271FF] text-white shadow-[#5271FF]/40"
                      : "border-slate-200 bg-white text-slate-700 hover:scale-105 hover:border-[#5271FF]/60 hover:text-[#4A6CF7] dark:border-slate-700 dark:bg-[#0B101D] dark:text-slate-200"
                  }`}
                >
                  {node.short}
                </button>
              );
            })}
          </div>

          {/* Right: Active Channel Output Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-[#0B101D] sm:p-6">
            <div>
              <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  {activeNode.id === "newsletter" ? (
                    <Mail className="h-4 w-4 text-[#5271FF]" />
                  ) : (
                    <Share2 className="h-4 w-4 text-[#5271FF]" />
                  )}
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    {activeNode.name} · {activeNode.format}
                  </span>
                </div>
                <span className="rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-700 dark:text-emerald-300">
                  Auto-Synced
                </span>
              </div>

              <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111827]">
                <p className="text-sm font-medium leading-relaxed text-slate-900 dark:text-slate-100">
                  &quot;{activeNode.preview}&quot;
                </p>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Every node pulls directly from your finished article and Brand DNA—no manual
                re-prompting or copy-pasting across channels.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-1.5 border-t border-slate-200 pt-3 dark:border-slate-800">
              {RADIAL_NODES.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setActiveNodeId(n.id)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                    n.id === activeNodeId
                      ? "bg-[#5271FF] text-white"
                      : "bg-white text-slate-600 hover:text-[#4A6CF7] dark:bg-slate-900 dark:text-slate-400"
                  }`}
                >
                  {n.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── PART 2: ANIMATED DOIT AI SITE-AWARE CHATBOT ─────────────────── */}
      <section
        aria-labelledby="doit-ai-heading"
        className="rounded-2xl border border-[#5271FF]/30 bg-gradient-to-br from-[#5271FF]/[0.07] via-white to-white p-5 shadow-sm dark:from-[#5271FF]/[0.14] dark:via-[#111827] dark:to-[#0F1523] sm:p-8"
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)] lg:items-center">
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
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Ask questions across your connected workspace. DoIt AI reads your Brand DNA, synced
              sitemap URLs, saved articles, and tracked keywords to deliver actionable strategy in a
              dedicated full-page chat workspace.
            </p>

            <div className="mt-4 space-y-2">
              {DOIT_AI_PROMPTS.map((item) => {
                const active = item.id === activePromptId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActivePromptId(item.id);
                      setChatRun((n) => n + 1);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                      active
                        ? "border-[#5271FF] bg-[#5271FF] text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:border-[#5271FF]/50 dark:border-slate-800 dark:bg-[#0B101D] dark:text-slate-300"
                    }`}
                  >
                    <Sparkles className={`h-3.5 w-3.5 shrink-0 ${active ? "text-white" : "text-[#5271FF]"}`} />
                    <span>{item.question}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Animated Chatbot Simulation Window */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-[#0B101D]">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#5271FF]/15 text-[#4A6CF7] dark:text-[#93B4FF]">
                  <Bot className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">DoIt AI · Studio</p>
                  <p className="text-[10.5px] text-slate-500 dark:text-slate-400">
                    Connected to acme-saas.io · Brand DNA Active
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  <Globe className="h-3 w-3" /> 142 URLs
                </span>
                <button
                  type="button"
                  onClick={() => setChatRun((n) => n + 1)}
                  aria-label="Replay chat simulation"
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-500 transition hover:border-[#5271FF] hover:text-[#4A6CF7] dark:border-slate-700 dark:text-slate-400"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              </div>
            </div>

            {/* Typing User Bubble */}
            <div className="mt-4 ml-auto max-w-[88%] rounded-2xl rounded-tr-sm bg-[#5271FF] px-3.5 py-2.5 text-xs font-medium text-white">
              {typedQuestion}
              {chatPhase === "typing" && (
                <span className="ml-0.5 inline-block h-3.5 w-0.5 animate-pulse bg-white align-middle" />
              )}
            </div>

            {/* Thinking State -> Grounded Response */}
            {chatPhase === "thinking" && (
              <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-[#5271FF]/30 bg-[#5271FF]/10 px-3.5 py-3 text-xs font-semibold text-[#4A6CF7] dark:text-[#93B4FF]">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Thinking &amp; exploring your Brand DNA, sitemap &amp; drafts...</span>
              </div>
            )}

            {chatPhase === "done" && (
              <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-200">
                <p>{activePrompt.answer}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {activePrompt.chips.map((chip) => (
                    <span
                      key={chip}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#5271FF]/30 bg-[#5271FF]/10 px-2.5 py-1 text-[11px] font-bold text-[#4A6CF7] dark:text-[#93B4FF]"
                    >
                      <Sparkles className="h-3 w-3" />
                      {chip}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
