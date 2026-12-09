"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bot,
  KeyRound,
  Layers,
  MessageSquareText,
  Search,
  Sparkles,
  Wand2,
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
    label: "Write pixel-checked meta titles",
    prompt:
      "Generate 6 high-CTR, pixel-checked meta titles and descriptions for an authority SEO guide",
  },
  {
    icon: "🧠",
    label: "Build an E-E-A-T article brief",
    prompt:
      "Create a search-backed E-E-A-T article outline with People Also Ask questions and entity coverage",
  },
  {
    icon: "🗺️",
    label: "10-step post-keyword execution plan",
    prompt:
      "What should I do after keyword research? Give me a complete 10-step SEO execution playbook",
  },
  {
    icon: "📍",
    label: "Optimize for Google & AI Overviews",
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
      className="home-section border-b border-slate-200/90 bg-[#f4f7fc] dark:border-slate-800/80 dark:bg-[#0D1527]"
    >
      <div className="home-shell">
        <div className="home-section-head">
          <div>
            <p className="home-eyebrow inline-flex items-center gap-1.5">
              <Sparkles size={14} className="text-[#5271ff]" />
              <span>Brand &amp; SEO AI Agent · Live Chat Workspace</span>
            </p>
            <h2 id="do-it-ai-title" className="home-title">
              Chat with Do It AI — your brand-aware SEO &amp; content strategist
            </h2>
            <p className="home-description">
              Ask questions in plain language, run live 36-factor URL audits,
              validate SERP pixel widths, cluster keywords, and trigger
              specialized SEO engines directly inside one interactive chat.
            </p>
          </div>
          <Link
            className="home-text-link shrink-0"
            href="/what-our-ai-tool-can-do"
          >
            See what Do It AI can do{" "}
            <ArrowRight aria-hidden className="h-4 w-4" />
          </Link>
        </div>

        {/* Interactive Prompt Launcher Card */}
        <div className="rounded-3xl border border-slate-300/90 bg-white p-5 shadow-[0_18px_42px_-20px_rgba(15,23,42,0.18)] dark:border-slate-800 dark:bg-[#111827] dark:shadow-[0_20px_48px_-22px_rgba(0,0,0,0.7)] sm:p-7">
          <form onSubmit={handleLaunch} className="relative">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  placeholder="Ask Do It AI: Audit a webpage URL, draft an E-E-A-T brief, check SERP pixels, or build JSON-LD schema..."
                  className="w-full rounded-2xl border border-slate-300/90 bg-slate-50 py-3.5 pl-11 pr-4 text-sm text-slate-900 placeholder-slate-500 transition focus:border-[#5271FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5271FF]/25 dark:border-slate-700/80 dark:bg-[#0B1120] dark:text-white dark:placeholder-slate-400 dark:focus:bg-[#0B1120]"
                />
              </div>
              <button
                type="submit"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#5271FF] to-[#4361EE] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#5271FF]/25 transition hover:opacity-95 active:scale-95"
              >
                <Wand2 size={16} />
                <span>Chat in Do It AI</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </form>

          {/* Instant Starter Prompts */}
          <div className="mt-4 border-t border-slate-200/90 pt-4 dark:border-slate-800">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Launch a one-click chat workflow:
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {PROMPT_SUGGESTIONS.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectSuggestion(item.prompt)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300/80 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#5271FF] hover:bg-[#5271FF]/10 hover:text-[#4361EE] dark:border-slate-700/80 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-[#5271FF] dark:hover:text-[#9aabff]"
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4 Core Pillars */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-300/90 bg-white p-5 shadow-xs transition hover:border-[#5271FF]/60 dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5271FF]/10 text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#9aabff]">
              <MessageSquareText size={20} />
            </div>
            <h3 className="mt-3.5 text-base font-bold text-slate-900 dark:text-white">
              Brand-Aware Chat Agent
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              Discuss strategy, page fixes, and content angles with an AI agent
              grounded in real SEO rules instead of generic chatbot guesses.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-300/90 bg-white p-5 shadow-xs transition hover:border-[#5271FF]/60 dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5271FF]/10 text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#9aabff]">
              <Layers size={20} />
            </div>
            <h3 className="mt-3.5 text-base font-bold text-slate-900 dark:text-white">
              100+ Deterministic Engines
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              Wired directly into real calculators for SERP pixel widths,
              Schema.org JSON-LD validation, heading hierarchies, and keyword
              clustering.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-300/90 bg-white p-5 shadow-xs transition hover:border-[#5271FF]/60 dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5271FF]/10 text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#9aabff]">
              <Bot size={20} />
            </div>
            <h3 className="mt-3.5 text-base font-bold text-slate-900 dark:text-white">
              AI Search (AEO &amp; GEO) Ready
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              Structures content with clear answer blocks, factual evidence, and
              entity markup to earn citations in Perplexity, ChatGPT, and Google
              AI Overviews.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-300/90 bg-white p-5 shadow-xs transition hover:border-[#5271FF]/60 dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5271FF]/10 text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#9aabff]">
              <KeyRound size={20} />
            </div>
            <h3 className="mt-3.5 text-base font-bold text-slate-900 dark:text-white">
              Default Cloud + BYOK Privacy
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              Works out-of-the-box with our cloud API, or connect your personal
              Gemini/OpenAI key for 100% private client-side execution.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
