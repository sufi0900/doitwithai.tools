import React from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Code2,
  Download,
  FileCode2,
  FileJson,
  FileText,
  Image as ImageIcon,
  Layers,
  MessageSquare,
  Search,
  Share2,
  Sparkles,
  Webhook,
} from "lucide-react";

const REAL_EXPORTS = [
  {
    icon: Code2,
    ext: ".html",
    name: "Clean HTML",
    desc: "Paste-ready semantic markup for any CMS",
    accent:
      "border-sky-500/30 bg-sky-500/12 text-sky-700 dark:border-sky-400/20 dark:bg-sky-400/10 dark:text-sky-300",
  },
  {
    icon: FileCode2,
    ext: ".md",
    name: "Markdown",
    desc: "Frontmatter-ready for Docs, Git & headless blogs",
    accent:
      "border-violet-500/30 bg-violet-500/12 text-violet-700 dark:border-violet-400/20 dark:bg-violet-400/10 dark:text-violet-300",
  },
  {
    icon: FileText,
    ext: ".docx",
    name: "Microsoft Word",
    desc: "Client review & agency handoff ready",
    accent:
      "border-blue-500/30 bg-blue-500/12 text-blue-700 dark:border-blue-400/20 dark:bg-blue-400/10 dark:text-blue-300",
  },
  {
    icon: Download,
    ext: ".pdf",
    name: "Print-Ready PDF",
    desc: "Clean editorial layout for sharing & archiving",
    accent:
      "border-rose-500/30 bg-rose-500/12 text-rose-700 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-300",
  },
  {
    icon: FileJson,
    ext: ".json",
    name: "Article JSON",
    desc: "Structured sections, metadata & schema payload",
    accent:
      "border-amber-500/30 bg-amber-500/12 text-amber-700 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-300",
  },
  {
    icon: ImageIcon,
    ext: ".png",
    name: "1200×630 Banner",
    desc: "Google Discover & Open Graph cover export",
    accent:
      "border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300",
  },
  {
    icon: Layers,
    ext: ".svg",
    name: "Inline Vector SVGs",
    desc: "Crisp section infographics at any resolution",
    accent:
      "border-indigo-500/30 bg-indigo-500/12 text-indigo-700 dark:border-indigo-400/20 dark:bg-indigo-400/10 dark:text-indigo-300",
  },
  {
    icon: Webhook,
    ext: "POST",
    name: "Custom Webhook",
    desc: "Push finished payloads to your own pipeline",
    accent:
      "border-teal-500/30 bg-teal-500/12 text-teal-700 dark:border-teal-400/20 dark:bg-teal-400/10 dark:text-teal-300",
  },
];

const DISCONNECTED_TOOLS = [
  {
    icon: MessageSquare,
    tag: "01 · AI Writing",
    name: "AI Content Writer & Brand Voice",
    example: "e.g. Jasper Pro",
    monthlyCost: "$59/mo",
    pain: "Separate editor with zero live sitemap or Search Console context",
    iconStyle:
      "border-[#5271FF]/30 bg-[#5271FF]/12 text-[#3B5BDB] dark:border-[#6E8BFF]/25 dark:bg-[#5271FF]/15 dark:text-[#93B4FF]",
    y: 52,
    delay: "0s",
  },
  {
    icon: Search,
    tag: "02 · SERP & SEO",
    name: "SERP Briefs & Content Scorer",
    example: "e.g. Frase / Surfer",
    monthlyCost: "$49/mo",
    pain: "Constant copy-pasting back and forth just to score drafts",
    iconStyle:
      "border-sky-500/30 bg-sky-500/12 text-sky-700 dark:border-sky-400/20 dark:bg-sky-400/10 dark:text-sky-300",
    y: 148,
    delay: "0.55s",
  },
  {
    icon: ImageIcon,
    tag: "03 · Visuals",
    name: "AI Blog Visuals & Cover Design",
    example: "Image & design apps",
    monthlyCost: "$15/mo",
    pain: "Manual prompting, resizing 1200×630 covers & writing alt text",
    iconStyle:
      "border-rose-500/30 bg-rose-500/12 text-rose-700 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-300",
    y: 244,
    delay: "1.1s",
  },
  {
    icon: Share2,
    tag: "04 · Distribution",
    name: "Social & Newsletter Repurposing",
    example: "e.g. Taplio / Typefully",
    monthlyCost: "$29/mo",
    pain: "Rewriting the same article by hand across LinkedIn, X & email",
    iconStyle:
      "border-teal-500/30 bg-teal-500/12 text-teal-700 dark:border-teal-400/20 dark:bg-teal-400/10 dark:text-teal-300",
    y: 340,
    delay: "1.65s",
  },
  {
    icon: BarChart3,
    tag: "05 · Audits & Calendar",
    name: "Site Audits & Editorial Planner",
    example: "Audit & calendar add-ons",
    monthlyCost: "$20/mo",
    pain: "Disconnected spreadsheets and unlinked on-page / technical checks",
    iconStyle:
      "border-amber-500/30 bg-amber-500/12 text-amber-700 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-300",
    y: 436,
    delay: "2.2s",
  },
];

export function PortableExportsSection() {
  return (
    <section
      aria-labelledby="exports-heading"
      className="relative overflow-hidden rounded-3xl border border-slate-300/95 bg-white p-6 shadow-[0_20px_50px_-24px_rgba(15,23,42,0.2)] dark:border-slate-800/90 dark:bg-[#0D1426] dark:shadow-[0_26px_65px_-28px_rgba(0,0,0,0.75)] sm:p-9"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#5271FF]/14 blur-3xl dark:bg-[#5271FF]/18"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-emerald-400/12 blur-3xl dark:bg-emerald-400/12"
      />

      <div className="relative z-10 mx-auto max-w-2xl text-center">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4361EE] dark:text-[#93B4FF]">
          Portable Exports · Zero Vendor Lock-In
        </p>
        <h2
          id="exports-heading"
          className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
        >
          Export clean, production-ready assets to any CMS
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-400">
          Download your finished article, schema, inline visuals, and 1200×630 Discover banner in
          the exact format your publishing stack needs.
        </p>
      </div>

      <div className="relative z-10 mt-8 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {REAL_EXPORTS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.name}
              className="group relative flex flex-col justify-between rounded-2xl border border-slate-300/90 bg-gradient-to-b from-slate-50 to-white p-4 shadow-[0_8px_20px_-14px_rgba(15,23,42,0.2)] transition duration-200 hover:-translate-y-0.5 hover:border-[#5271FF]/60 hover:shadow-[0_14px_28px_-14px_rgba(82,113,255,0.34)] dark:border-slate-800/90 dark:from-[#121C33] dark:to-[#0A1120] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] dark:hover:border-[#5271FF]/50"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border shadow-xs transition duration-200 group-hover:scale-[1.04] ${item.accent}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="rounded-md border border-slate-300/80 bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-slate-700 dark:border-slate-700/80 dark:bg-slate-900/90 dark:text-slate-300">
                    {item.ext}
                  </span>
                </div>
                <h3 className="mt-3.5 text-[14px] font-bold tracking-tight text-slate-900 dark:text-white">
                  {item.name}
                </h3>
                <p className="mt-1 text-[12px] leading-relaxed text-slate-700 dark:text-slate-400">
                  {item.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-300/85 bg-slate-100/80 px-4 py-3 text-[11.5px] font-medium text-slate-700 dark:border-slate-800/90 dark:bg-[#090F1E]/90 dark:text-slate-300">
        <span className="inline-flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-500" />
          Clean semantic markup with zero bloat
        </span>
        <span className="font-mono text-[10.5px] font-semibold text-slate-600 dark:text-slate-400">
          WordPress · Webflow · Ghost · Shopify · Next.js · Notion
        </span>
      </div>
    </section>
  );
}

export function WorkflowConsolidationSection() {
  return (
    <section aria-labelledby="stack-comparison-heading" className="py-10 sm:py-14">
      <style>{`
        @keyframes consolidationFlow {
          0% { stroke-dashoffset: 256; }
          100% { stroke-dashoffset: 0; }
        }
        @keyframes consolidationBorderShine {
          0% { background-position: 0% 50%; }
          100% { background-position: 240% 50%; }
        }
        @keyframes consolidationSheen {
          0% { transform: translateX(-140%) skewX(-18deg); opacity: 0; }
          18% { opacity: 0.28; }
          52% { transform: translateX(250%) skewX(-18deg); opacity: 0; }
          100% { transform: translateX(250%) skewX(-18deg); opacity: 0; }
        }
        .consolidation-beam {
          stroke-dasharray: 42 214;
          animation: consolidationFlow 3.2s linear infinite;
        }
        .consolidation-shine-shell {
          padding: 1.5px;
          background: linear-gradient(
            115deg,
            rgba(82, 113, 255, 0.28) 0%,
            rgba(82, 113, 255, 0.88) 26%,
            rgba(147, 180, 255, 0.96) 46%,
            rgba(16, 185, 129, 0.88) 66%,
            rgba(82, 113, 255, 0.24) 100%
          );
          background-size: 240% 240%;
          animation: consolidationBorderShine 5.5s linear infinite;
        }
        .consolidation-sheen {
          animation: consolidationSheen 6.4s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .consolidation-beam,
          .consolidation-shine-shell,
          .consolidation-sheen {
            animation: none !important;
          }
        }
      `}</style>

      <div className="mx-auto max-w-3xl text-center">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4361EE] dark:text-[#93B4FF]">
          Workflow &amp; Cost Consolidation
        </p>
        <h2
          id="stack-comparison-heading"
          className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
        >
          Replace 5 disconnected content tools{" "}
          <span className="text-[#5271FF] dark:text-[#7C9AFF]">and ~$172/mo in bills</span>{" "}
          with one Studio
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
          One Brand DNA profile, live Google SERP research, AI visuals, WordPress publishing, and
          10-channel repurposing in one workspace—without juggling five separate subscriptions.
        </p>
      </div>

      {/* 5 Priced Disconnected Tool Cards -> Curved Animated SVG Beams -> 1 Unified Studio Hub with Prominent Pricing */}
      <div className="mt-10 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-[minmax(0,0.98fr)_108px_minmax(0,1.12fr)] lg:gap-0">
        {/* LEFT COLUMN: 5 Elevated Disconnected Tool Cards + Stacked Total Cost Footer */}
        <div className="flex flex-col justify-between gap-2.5">
          {DISCONNECTED_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <div
                key={tool.name}
                className="group relative flex flex-1 items-center gap-3.5 rounded-2xl border border-slate-300/90 bg-white px-4 py-3 shadow-[0_8px_20px_-12px_rgba(15,23,42,0.16)] transition duration-200 hover:-translate-y-[1px] hover:border-[#5271FF]/60 hover:shadow-[0_14px_28px_-16px_rgba(82,113,255,0.32)] dark:border-slate-800/90 dark:bg-gradient-to-b dark:from-[#10192D] dark:to-[#0B1222] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_24px_-16px_rgba(0,0,0,0.6)] dark:hover:border-[#5271FF]/45"
              >
                <span
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border shadow-xs transition duration-200 group-hover:scale-[1.03] ${tool.iconStyle}`}
                >
                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>

                <div className="min-w-0 flex-1 pr-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-bold tracking-tight text-slate-900 dark:text-white">
                        {tool.name}
                      </p>
                      <p className="text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
                        {tool.tag} · {tool.example}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-lg border border-rose-500/25 bg-rose-500/[0.08] px-2.5 py-1 font-mono text-xs font-extrabold tabular-nums text-rose-700 dark:border-rose-400/25 dark:bg-rose-500/15 dark:text-rose-300">
                      {tool.monthlyCost}
                    </span>
                  </div>
                  <p className="mt-1 text-[11.5px] leading-snug text-slate-600 dark:text-slate-400">
                    {tool.pain}
                  </p>
                </div>

                {/* Right-Edge Node Exit Port (Desktop) */}
                <span
                  aria-hidden="true"
                  className="hidden h-2.5 w-2.5 rounded-full border-2 border-[#5271FF]/80 bg-white shadow-[0_0_8px_rgba(82,113,255,0.5)] dark:bg-[#0D1424] lg:absolute lg:-right-[5px] lg:top-1/2 lg:block lg:-translate-y-1/2"
                />
              </div>
            );
          })}

          {/* Stacked Monthly Cost Summary Bar */}
          <div className="mt-1 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-500/30 bg-rose-50/85 px-4 py-3 dark:border-rose-500/25 dark:bg-rose-950/30">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                Typical 5-Tool Content Stack
              </p>
              <p className="text-[11.5px] text-slate-600 dark:text-slate-400">
                5 separate logins · Manual copy-paste between tabs
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono text-lg font-extrabold tabular-nums text-rose-700 line-through decoration-rose-500/70 decoration-2 dark:text-rose-300">
                ~$172/mo
              </p>
              <p className="font-mono text-[10px] font-semibold text-rose-600/90 dark:text-rose-400">
                ~$2,064 / year
              </p>
            </div>
          </div>
        </div>

        {/* CENTER BRIDGE: Animated 5-to-1 Converging Bezier Connector Nodes (Desktop) */}
        <div className="relative hidden lg:block" aria-hidden="true">
          <svg
            viewBox="0 0 108 560"
            preserveAspectRatio="none"
            className="h-full w-full overflow-visible"
          >
            <defs>
              <linearGradient id="consolidationBeamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#5271FF" stopOpacity="0.25" />
                <stop offset="55%" stopColor="#5271FF" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="1" />
              </linearGradient>
            </defs>

            {DISCONNECTED_TOOLS.map((tool) => {
              const pathD = `M 0 ${tool.y} C 58 ${tool.y}, 50 280, 108 280`;
              return (
                <g key={tool.name}>
                  <path
                    d={pathD}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    vectorEffect="non-scaling-stroke"
                    className="text-slate-400/75 dark:text-slate-700/80"
                  />
                  <path
                    d={pathD}
                    fill="none"
                    stroke="url(#consolidationBeamGrad)"
                    strokeWidth="2.25"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    className="consolidation-beam"
                    style={{ animationDelay: tool.delay }}
                  />
                </g>
              );
            })}
          </svg>

          <span className="absolute -right-[7px] top-1/2 z-20 grid h-3.5 w-3.5 -translate-y-1/2 place-items-center rounded-full bg-emerald-400/30 shadow-[0_0_14px_rgba(52,211,153,0.9)]">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
          </span>
        </div>

        {/* Mobile / Tablet Convergence Connector */}
        <div className="flex items-center justify-center lg:hidden" aria-hidden="true">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#5271FF]/35 bg-[#5271FF]/10 px-3.5 py-1.5 font-mono text-[11px] font-semibold text-[#4361EE] dark:text-[#93B4FF]">
            <ArrowDown className="h-3.5 w-3.5" />
            ~$172/mo (5 tools) → $19/mo (1 Studio)
          </span>
        </div>

        {/* RIGHT COLUMN: Unified Studio Hub — Prominent Pricing + Features + Miniature UI */}
        <div className="relative flex flex-col justify-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 rounded-[26px] bg-gradient-to-tr from-[#5271FF]/30 via-sky-400/18 to-emerald-400/28 opacity-75 blur-2xl"
          />

          <div className="consolidation-shine-shell relative h-full rounded-2xl shadow-[0_24px_60px_-20px_rgba(82,113,255,0.45)]">
            <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[14.5px] bg-white p-5 dark:bg-[#0B1224] sm:p-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#5271FF]/15 blur-3xl dark:bg-[#5271FF]/20"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-16 -left-12 h-52 w-52 rounded-full bg-emerald-400/10 blur-3xl dark:bg-emerald-400/15"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden rounded-[14.5px]"
              >
                <div className="consolidation-sheen absolute -inset-y-10 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent dark:via-[#93B4FF]/14" />
              </div>

              {/* Top Brand Row */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#5271FF] to-[#3B5BDB] text-white shadow-md shadow-[#5271FF]/35">
                    <Sparkles className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-lg">
                      Do It With AI Studio
                    </h3>
                    <p className="text-[11.5px] font-medium text-slate-600 dark:text-slate-400">
                      All 9 connected modules in one workspace
                    </p>
                  </div>
                </div>

                <span className="rounded-full border border-emerald-500/35 bg-emerald-500/12 px-2.5 py-1 font-mono text-[10.5px] font-bold text-emerald-700 dark:text-emerald-300">
                  Save ~$153/mo · 5 → 1
                </span>
              </div>

              {/* Prominent Price & Value Anchor Strip */}
              <div className="relative z-10 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#5271FF]/25 bg-gradient-to-r from-[#5271FF]/[0.08] via-[#5271FF]/[0.04] to-emerald-500/[0.08] px-4 py-3 dark:border-[#5271FF]/35 dark:from-[#5271FF]/20 dark:via-[#111B33] dark:to-emerald-500/15">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    $19
                  </span>
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    /mo Pro
                  </span>
                  <span className="ml-1.5 rounded-full border border-slate-300/80 bg-white px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-300">
                    or $0 Free to start
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono">
                    89% lower cost
                  </span>
                  <span className="hidden text-slate-500 sm:inline dark:text-slate-400">
                    · 1 login
                  </span>
                </div>
              </div>

              {/* Centerpiece: Crisp Miniature Studio UI Mockup */}
              <div className="relative z-10 my-4 overflow-hidden rounded-xl border border-slate-300/90 bg-slate-100/90 shadow-[0_14px_34px_-16px_rgba(15,23,42,0.28)] dark:border-slate-700/75 dark:bg-[#070D1B] dark:shadow-[0_18px_40px_-14px_rgba(0,0,0,0.75)]">
                <div className="flex items-center justify-between border-b border-slate-300/80 bg-white px-3.5 py-2 dark:border-slate-800 dark:bg-[#0D162B]">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2 w-2 rounded-full bg-rose-400/90" />
                    <span className="h-2 w-2 rounded-full bg-amber-400/90" />
                    <span className="h-2 w-2 rounded-full bg-emerald-400/90" />
                  </div>
                  <span className="font-mono text-[10px] font-semibold text-slate-500">
                    doitwithai.tools/studio
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9.5px] font-bold text-emerald-700 dark:text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Brand Synced
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 p-3.5 sm:grid-cols-[1.25fr_0.95fr]">
                  <div className="rounded-lg border border-slate-300/80 bg-white p-3 dark:border-slate-800/90 dark:bg-[#0B1224]">
                    <div className="relative flex h-16 items-end justify-between overflow-hidden rounded-md bg-gradient-to-br from-[#1E3A8A] via-[#314BCE] to-[#0F766E] p-2.5">
                      <div className="space-y-1">
                        <span className="block h-1.5 w-14 rounded-full bg-white/80" />
                        <span className="block h-1 w-24 rounded-full bg-white/45" />
                      </div>
                      <span className="rounded bg-slate-950/55 px-1.5 py-0.5 font-mono text-[8.5px] font-semibold text-emerald-200 backdrop-blur-xs">
                        1200×630 Cover
                      </span>
                    </div>

                    <div className="mt-2.5 space-y-1.5">
                      <div className="h-2.5 w-4/5 rounded-full bg-slate-800/85 dark:bg-slate-200/90" />
                      <div className="h-1.5 w-full rounded-full bg-slate-300/90 dark:bg-slate-700/80" />
                      <div className="h-1.5 w-11/12 rounded-full bg-slate-300/90 dark:bg-slate-700/80" />
                      <div className="h-1.5 w-3/4 rounded-full bg-slate-300/90 dark:bg-slate-700/80" />
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-md border border-[#5271FF]/30 bg-[#5271FF]/10 px-2 py-0.5 text-[9.5px] font-semibold text-[#4361EE] dark:text-[#93B4FF]">
                        Brand DNA
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[9.5px] font-semibold text-emerald-700 dark:text-emerald-300">
                        Live GSC + Sitemap
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between gap-2 rounded-lg border border-slate-300/80 bg-white p-3 dark:border-slate-800/90 dark:bg-[#0B1224]">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          E-E-A-T Score
                        </p>
                        <p className="mt-0.5 text-lg font-extrabold leading-none text-emerald-600 dark:text-emerald-400">
                          94
                          <span className="text-[10px] font-semibold text-slate-500">/100</span>
                        </p>
                      </div>
                      <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0 -rotate-90" aria-hidden="true">
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3.5"
                          className="text-slate-200 dark:text-slate-800"
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke="#10B981"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          strokeDasharray="88"
                          strokeDashoffset="6"
                        />
                      </svg>
                    </div>

                    <div className="space-y-1">
                      {[
                        "Live Google SERP & Briefs",
                        "25 Articles + 75 Visuals/mo",
                        "1-Click WordPress Publish",
                        "10-Channel Social + Audits",
                      ].map((label) => (
                        <div
                          key={label}
                          className="flex items-center gap-1.5 rounded-md border border-slate-200/80 bg-slate-50/90 px-2 py-1 text-[10px] font-semibold text-slate-800 dark:border-slate-800 dark:bg-slate-900/75 dark:text-slate-200"
                        >
                          <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-500" aria-hidden="true" />
                          <span className="truncate">{label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Footer */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href="/studio"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#5271FF] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#415FE8]"
                  >
                    <span>Start Free in Studio</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/pricing"
                    className="inline-flex items-center rounded-xl border border-slate-300/90 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#5271FF] hover:text-[#4361EE] dark:border-slate-700 dark:bg-[#0F1830] dark:text-slate-200 dark:hover:border-[#5271FF]"
                  >
                    Compare Plans
                  </Link>
                </div>
                <span className="font-mono text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">
                  No credit card required
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Honest Transparency Footnote */}
      <p className="mx-auto mt-5 max-w-3xl text-center text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
        Cost comparison reflects typical 2026 entry-level subscriptions for AI writing, SERP
        optimization, image generation, social repurposing, and site audit add-ons. Pairs cleanly
        alongside Ahrefs or Semrush if you also rely on enterprise backlink databases.
      </p>
    </section>
  );
}

export function RealExportAndValueSection() {
  return (
    <div className="space-y-14 sm:space-y-20">
      <PortableExportsSection />
      <WorkflowConsolidationSection />
    </div>
  );
}
