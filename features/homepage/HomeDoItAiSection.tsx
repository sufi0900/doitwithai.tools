"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Send,
  Sparkles,
  User,
} from "lucide-react";

const PROMPT_SUGGESTIONS = [
  {
    icon: "⚡",
    label: "Audit on-page SEO & schema",
    prompt:
      "Audit on-page SEO, heading hierarchy, and JSON-LD schema for my target URL",
  },
  {
    icon: "🎯",
    label: "Pixel-checked meta titles",
    prompt:
      "Generate 6 high-CTR, pixel-checked meta titles and descriptions for an authority SEO guide",
  },
  {
    icon: "🧠",
    label: "Build an E-E-A-T brief",
    prompt:
      "Create a search-backed E-E-A-T article outline with People Also Ask questions and entity coverage",
  },
  {
    icon: "📍",
    label: "Optimize for AI Overviews",
    prompt:
      "How should I structure my page content and schema to rank on Google and earn AI Overview citations?",
  },
];

export default function HomeDoItAiSection() {
  const router = useRouter();
  const [promptInput, setPromptInput] = useState("");

  const handleLaunch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = promptInput.trim();
    if (query) {
      router.push(`/do-it-ai?prompt=${encodeURIComponent(query)}`);
    } else {
      router.push("/do-it-ai");
    }
  };

  const handleSelectSuggestion = (prompt: string) => {
    router.push(`/do-it-ai?prompt=${encodeURIComponent(prompt)}`);
  };

  return (
    <section
      id="do-it-ai-hub"
      aria-labelledby="do-it-ai-title"
      className="relative overflow-hidden border-b border-slate-200/90 bg-[#f4f7fc] py-16 sm:py-20 lg:py-24 dark:border-slate-800/80 dark:bg-[#0D1527]"
    >
      <style>{`
        @keyframes homeChatBorderShine {
          0% { background-position: 0% 50%; }
          100% { background-position: 240% 50%; }
        }
        @keyframes homeChatSheen {
          0% { transform: translateX(-140%) skewX(-18deg); opacity: 0; }
          20% { opacity: 0.28; }
          55% { transform: translateX(260%) skewX(-18deg); opacity: 0; }
          100% { transform: translateX(260%) skewX(-18deg); opacity: 0; }
        }
        @keyframes homeChatSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Compact Centered Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.1em] text-[#4361EE] uppercase dark:text-[#8fa3ff]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Brand &amp; SEO AI Agent</span>
          </p>
          <h2
            id="do-it-ai-title"
            className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-[36px] lg:leading-[1.15] dark:text-white"
          >
            Chat with Do It AI directly
          </h2>
        </div>

        {/* Glowing Shimmering Chatbot Container */}
        <div
          className="relative mt-8 rounded-[28px] p-[1.5px] shadow-[0_24px_64px_-20px_rgba(82,113,255,0.32)] dark:shadow-[0_28px_72px_-20px_rgba(0,0,0,0.75)]"
          style={{
            backgroundImage:
              "linear-gradient(120deg, rgba(82,113,255,0.22), rgba(82,113,255,0.85), rgba(96,165,250,0.85), rgba(82,113,255,0.22))",
            backgroundSize: "240% 240%",
            animation: "homeChatBorderShine 5.5s linear infinite",
          }}
        >
          <div className="relative overflow-hidden rounded-[26.5px] bg-white dark:bg-[#0B1221]">
            {/* Subtle traveling glass shimmer */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#5271FF]/10 to-transparent dark:via-white/[0.06]"
              style={{ animation: "homeChatSheen 5.2s ease-in-out infinite" }}
            />

            {/* Chatbot Window Top Bar */}
            <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/90 bg-slate-50/90 px-5 py-3.5 dark:border-slate-800/90 dark:bg-[#0E172C]">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#5271FF] to-[#3B6EF5] text-white shadow-sm shadow-[#5271FF]/30">
                  <Bot className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      Do It AI
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                      Online · 100+ Engines
                    </span>
                  </div>
                  <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    Brand-aware SEO &amp; authority content strategist
                  </p>
                </div>
              </div>

              <Link
                href="/what-our-ai-tool-can-do"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#4361EE] transition hover:text-[#2E5CE0] dark:text-[#9aabff] dark:hover:text-white"
              >
                <span>Capabilities</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {/* Live Visual Chatbot Feed */}
            <div className="relative space-y-4 px-5 py-6 sm:px-7">
              {/* Sample User Message */}
              <div className="flex justify-end">
                <div className="flex max-w-lg items-start gap-2.5">
                  <div className="rounded-2xl rounded-tr-sm bg-[#3B6EF5] px-4 py-3 text-xs leading-relaxed font-medium text-white shadow-sm sm:text-sm">
                    Audit my landing page for 2027 SEO, E-E-A-T authority, and AI
                    Overview readiness.
                  </div>
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    <User className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>
              </div>

              {/* Sample Assistant Message */}
              <div className="flex items-start gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#5271FF]/15 text-[#4361EE] dark:bg-[#5271FF]/25 dark:text-[#9aabff]">
                  <Bot className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0 max-w-2xl flex-1 space-y-2.5">
                  {/* Live Animated Agent Status Chip */}
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-[11px] font-semibold text-[#4361EE] dark:border-[#5271FF]/40 dark:bg-[#5271FF]/15 dark:text-[#a8b8ff]">
                    <span
                      aria-hidden="true"
                      className="h-3 w-3 shrink-0 rounded-full border-2 border-[#5271FF] border-t-transparent dark:border-[#8BA3FF] dark:border-t-transparent"
                      style={{ animation: "homeChatSpin 0.9s linear infinite" }}
                    />
                    <span>Running 36-factor URL &amp; Schema audit...</span>
                  </div>

                  {/* Structured Assistant Reply Bubble */}
                  <div className="rounded-2xl rounded-tl-sm border border-slate-300/90 bg-slate-50/90 p-4 dark:border-slate-800 dark:bg-[#111827]">
                    <p className="text-xs leading-relaxed text-slate-800 sm:text-sm dark:text-slate-200">
                      Audit complete. Your heading hierarchy and pixel widths are
                      healthy, and I prepared a{" "}
                      <strong className="font-semibold text-slate-900 dark:text-white">
                        JSON-LD SoftwareApplication + Speakable schema
                      </strong>{" "}
                      plus 3 high-impact E-E-A-T upgrades ready to apply.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-300/80 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        On-Page 94/100
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        AI Overview Citations Ready
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg border border-slate-300/90 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-[#0B1221] dark:text-slate-300">
                        3 Actionable Fixes
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Interactive Prompt Dock */}
            <div className="relative border-t border-slate-200/90 bg-slate-50/80 px-5 py-4 sm:px-7 dark:border-slate-800/90 dark:bg-[#0E172C]/90">
              {/* Clickable Starter Chips */}
              <div className="mb-3 flex flex-wrap gap-2">
                {PROMPT_SUGGESTIONS.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleSelectSuggestion(item.prompt)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300/90 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-[#5271FF] hover:bg-[#5271FF]/10 hover:text-[#4361EE] dark:border-slate-700/80 dark:bg-[#111827] dark:text-slate-200 dark:hover:border-[#5271FF] dark:hover:text-[#9aabff]"
                  >
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>

              {/* Live Input + Redirect Send Button */}
              <form onSubmit={handleLaunch}>
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                  <input
                    type="text"
                    value={promptInput}
                    onChange={(e) => setPromptInput(e.target.value)}
                    placeholder="Ask Do It AI anything — audit a URL, write an E-E-A-T brief, or generate schema..."
                    className="min-h-[48px] flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-500 shadow-2xs transition focus:border-[#5271FF] focus:outline-none focus:ring-2 focus:ring-[#5271FF]/25 dark:border-slate-700 dark:bg-[#0B1221] dark:text-white dark:placeholder-slate-400"
                  />
                  <button
                    type="submit"
                    className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5271FF] to-[#3B6EF5] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#5271FF]/25 transition hover:opacity-95 active:scale-[0.98]"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>Chat in Do It AI</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
