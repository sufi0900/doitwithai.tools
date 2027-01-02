"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bot,
  FileText,
  Gauge,
  SearchCheck,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  type LucideIcon,
} from "lucide-react";

const STARTER_PROMPTS: Array<{ icon: LucideIcon; label: string; prompt: string }> = [
  {
    icon: SearchCheck,
    label: "Audit on-page SEO & schema",
    prompt:
      "Audit on-page SEO, heading hierarchy, and JSON-LD schema for my target URL",
  },
  {
    icon: Target,
    label: "Write pixel-checked meta titles",
    prompt:
      "Generate 6 high-CTR, pixel-checked meta titles and descriptions for my landing page",
  },
  {
    icon: FileText,
    label: "Build an E-E-A-T article brief",
    prompt:
      "Create a search-backed E-E-A-T article outline with People Also Ask questions and entity coverage",
  },
  {
    icon: Sparkles,
    label: "Optimize for Google & AI Overviews",
    prompt:
      "How should I structure my page content and schema to rank on Google and earn AI Overview citations?",
  },
  {
    icon: ShieldCheck,
    label: "Check technical SEO & Core Web Vitals",
    prompt:
      "Run a technical SEO and Core Web Vitals checklist for my website and prioritize the top fixes",
  },
  {
    icon: Gauge,
    label: "Diagnose a weekly reach drop",
    prompt:
      "Review my latest Search Console and social growth deltas and suggest my top 3 recovery actions",
  },
];

export default function HomeDoItAiSection() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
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

  const handleFillPrompt = (prompt: string) => {
    setPromptInput(prompt);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  };

  return (
    <section
      id="do-it-ai-hub"
      aria-labelledby="do-it-ai-title"
      className="relative overflow-hidden border-b border-slate-200/90 bg-[#f4f7fc] py-16 sm:py-20 lg:py-24 dark:border-slate-800/80 dark:bg-[#0D1527]"
    >
      <style>{`
        @keyframes homeDoItInputPulse {
          0%, 100% {
            box-shadow: 0 0 0 0 rgba(82, 113, 255, 0.34), 0 12px 32px -12px rgba(82, 113, 255, 0.32);
          }
          50% {
            box-shadow: 0 0 0 7px rgba(82, 113, 255, 0), 0 16px 40px -10px rgba(82, 113, 255, 0.52);
          }
        }
        @keyframes homeDoItInputShimmer {
          0% { transform: translateX(-140%) skewX(-18deg); opacity: 0; }
          25% { opacity: 0.45; }
          60% { transform: translateX(260%) skewX(-18deg); opacity: 0; }
          100% { transform: translateX(260%) skewX(-18deg); opacity: 0; }
        }
        @keyframes homeDoItBorderGlow {
          0% { background-position: 0% 50%; }
          100% { background-position: 220% 50%; }
        }
      `}</style>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Clean Full-Size Empty Chatbot Canvas */}
        <div className="relative flex min-h-[500px] flex-col justify-between overflow-hidden rounded-[30px] border border-slate-300/90 bg-white shadow-[0_28px_72px_-24px_rgba(15,23,42,0.16)] sm:min-h-[540px] dark:border-slate-800 dark:bg-[#0B1221] dark:shadow-[0_32px_84px_-24px_rgba(0,0,0,0.75)]">
          {/* Subtle ambient top radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_at_top,rgba(82,113,255,0.12),transparent_70%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(82,113,255,0.18),transparent_70%)]"
          />

          {/* Minimal Top Bar */}
          <div className="relative flex items-center justify-between gap-3 border-b border-slate-200/80 bg-slate-50/80 px-6 py-4 dark:border-slate-800/80 dark:bg-[#0E172C]/80">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#5271FF] to-[#3B6EF5] text-white shadow-sm shadow-[#5271FF]/30">
                <Bot className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="flex items-center gap-2.5">
                <span className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
                  Do It AI
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                  Online
                </span>
              </div>
            </div>

            <Link
              href="/do-it-ai"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4361EE] transition hover:text-[#2E5CE0] dark:text-[#9aabff] dark:hover:text-white"
            >
              <span>Open Full Workspace</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* Clean Empty-State Center Stage */}
          <div className="relative flex flex-1 flex-col items-center justify-center px-6 py-12 text-center sm:px-10">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#5271FF]/25 bg-gradient-to-br from-[#5271FF]/15 to-[#3B6EF5]/10 text-[#4361EE] shadow-sm dark:border-[#5271FF]/35 dark:from-[#5271FF]/25 dark:to-[#3B6EF5]/15 dark:text-[#9aabff]">
              <Sparkles className="h-7 w-7" aria-hidden="true" />
            </div>

            <h2
              id="do-it-ai-title"
              className="mt-5 max-w-2xl text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-[36px] lg:leading-[1.18] dark:text-white"
            >
              Meet DoIt AI — your site-connected Studio Copilot
            </h2>

            <p className="mt-2.5 max-w-xl text-sm text-slate-600 sm:text-base dark:text-slate-400">
              Built right into your Studio workspace—pick a starter prompt below
              or ask anything about your SEO, content plan, or site audits.
            </p>

            {/* Centered Click-to-Fill Starter Prompts (Crisp Vector Icons — Zero Emoji Fluff) */}
            <div className="mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-2.5">
              {STARTER_PROMPTS.map((item) => {
                const Icon = item.icon;
                const isSelected = promptInput === item.prompt;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleFillPrompt(item.prompt)}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition sm:text-[13px] ${
                      isSelected
                        ? "border-[#5271FF] bg-[#5271FF]/12 text-[#4361EE] shadow-xs dark:border-[#6B8AFF] dark:bg-[#5271FF]/25 dark:text-white"
                        : "border-slate-300/90 bg-slate-50/90 text-slate-700 hover:border-[#5271FF]/70 hover:bg-[#5271FF]/8 hover:text-[#4361EE] dark:border-slate-700/90 dark:bg-[#111827] dark:text-slate-200 dark:hover:border-[#5271FF] dark:hover:text-[#9aabff]"
                    }`}
                  >
                    <Icon
                      className="h-3.5 w-3.5 shrink-0 text-[#4361EE] dark:text-[#93B4FF]"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Pulsing & Shimmering Input Dock */}
          <div className="relative border-t border-slate-200/80 bg-slate-50/75 px-5 py-5 sm:px-8 sm:py-6 dark:border-slate-800/80 dark:bg-[#0E172C]/75">
            <form onSubmit={handleLaunch} className="mx-auto max-w-4xl">
              {/* Animated Shimmering + Pulsing Border Wrapper */}
              <div
                className="relative rounded-2xl p-[1.5px]"
                style={{
                  backgroundImage:
                    "linear-gradient(120deg, rgba(82,113,255,0.35), rgba(82,113,255,0.95), rgba(96,165,250,0.9), rgba(82,113,255,0.35))",
                  backgroundSize: "220% 220%",
                  animation:
                    "homeDoItBorderGlow 4s linear infinite, homeDoItInputPulse 2.6s ease-in-out infinite",
                }}
              >
                <div className="relative flex flex-col gap-2 overflow-hidden rounded-[14.5px] bg-white p-2 sm:flex-row sm:items-center dark:bg-[#0B1221]">
                  {/* Traveling Shimmer Sweep across Input Field */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#5271FF]/12 to-transparent dark:via-white/[0.08]"
                    style={{
                      animation: "homeDoItInputShimmer 3.8s ease-in-out infinite",
                    }}
                  />

                  <input
                    ref={inputRef}
                    type="text"
                    value={promptInput}
                    onChange={(e) => setPromptInput(e.target.value)}
                    placeholder="Ask Do It AI anything — audit a URL, draft an E-E-A-T brief, or check SEO..."
                    className="relative min-h-[48px] flex-1 bg-transparent px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-500 focus:outline-none sm:text-[15px] dark:text-white dark:placeholder-slate-400"
                    aria-label="Message Do It AI"
                  />

                  <button
                    type="submit"
                    className="relative inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5271FF] to-[#3B6EF5] px-6 py-3 text-sm font-bold text-white shadow-md shadow-[#5271FF]/30 transition hover:opacity-95 active:scale-[0.98]"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>Send</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
