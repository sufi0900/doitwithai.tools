import React from "react";
import {
  ArrowDown,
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
      "border-sky-500/25 bg-sky-500/10 text-sky-600 dark:border-sky-400/20 dark:bg-sky-400/10 dark:text-sky-300",
  },
  {
    icon: FileCode2,
    ext: ".md",
    name: "Markdown",
    desc: "Frontmatter-ready for Docs, Git & headless blogs",
    accent:
      "border-violet-500/25 bg-violet-500/10 text-violet-600 dark:border-violet-400/20 dark:bg-violet-400/10 dark:text-violet-300",
  },
  {
    icon: FileText,
    ext: ".docx",
    name: "Microsoft Word",
    desc: "Client review & agency handoff ready",
    accent:
      "border-blue-500/25 bg-blue-500/10 text-blue-600 dark:border-blue-400/20 dark:bg-blue-400/10 dark:text-blue-300",
  },
  {
    icon: Download,
    ext: ".pdf",
    name: "Print-Ready PDF",
    desc: "Clean editorial layout for sharing & archiving",
    accent:
      "border-rose-500/25 bg-rose-500/10 text-rose-600 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-300",
  },
  {
    icon: FileJson,
    ext: ".json",
    name: "Article JSON",
    desc: "Structured sections, metadata & schema payload",
    accent:
      "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-300",
  },
  {
    icon: ImageIcon,
    ext: ".png",
    name: "1200×630 Banner",
    desc: "Google Discover & Open Graph cover export",
    accent:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300",
  },
  {
    icon: Layers,
    ext: ".svg",
    name: "Inline Vector SVGs",
    desc: "Crisp section infographics at any resolution",
    accent:
      "border-indigo-500/25 bg-indigo-500/10 text-indigo-600 dark:border-indigo-400/20 dark:bg-indigo-400/10 dark:text-indigo-300",
  },
  {
    icon: Webhook,
    ext: "POST",
    name: "Custom Webhook",
    desc: "Push finished payloads to your own pipeline",
    accent:
      "border-teal-500/25 bg-teal-500/10 text-teal-600 dark:border-teal-400/20 dark:bg-teal-400/10 dark:text-teal-300",
  },
];

const DISCONNECTED_TOOLS = [
  {
    icon: Search,
    tag: "01 · Research",
    name: "Keyword & Topic Tools",
    pain: "Static CSV exports that never sync with live drafts",
    iconStyle:
      "border-sky-500/25 bg-sky-500/10 text-sky-600 dark:border-sky-400/20 dark:bg-sky-400/10 dark:text-sky-300",
    y: 50,
    delay: "0s",
  },
  {
    icon: MessageSquare,
    tag: "02 · Drafting",
    name: "Generic AI Chat Tabs",
    pain: "Zero memory of your sitemap, offers, or author bio",
    iconStyle:
      "border-violet-500/25 bg-violet-500/10 text-violet-600 dark:border-violet-400/20 dark:bg-violet-400/10 dark:text-violet-300",
    y: 150,
    delay: "0.55s",
  },
  {
    icon: BarChart3,
    tag: "03 · Optimization",
    name: "Standalone SEO Scorers",
    pain: "Constant copy-pasting back and forth just to optimize",
    iconStyle:
      "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-300",
    y: 250,
    delay: "1.1s",
  },
  {
    icon: ImageIcon,
    tag: "04 · Visuals",
    name: "Design & Stock Photo Apps",
    pain: "Separate tools for photos, charts & 1200×630 covers",
    iconStyle:
      "border-rose-500/25 bg-rose-500/10 text-rose-600 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-300",
    y: 350,
    delay: "1.65s",
  },
  {
    icon: Share2,
    tag: "05 · Distribution",
    name: "Social & Newsletter Tools",
    pain: "Re-explaining every post across distribution apps",
    iconStyle:
      "border-teal-500/25 bg-teal-500/10 text-teal-600 dark:border-teal-400/20 dark:bg-teal-400/10 dark:text-teal-300",
    y: 450,
    delay: "2.2s",
  },
];

export function PortableExportsSection() {
  return (
    <section
      aria-labelledby="exports-heading"
      className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_20px_50px_-28px_rgba(15,23,42,0.18)] dark:border-slate-800/90 dark:bg-[#0D1426] dark:shadow-[0_26px_65px_-28px_rgba(0,0,0,0.75)] sm:p-9"
    >
      {/* Subtle Ambient Corner Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#5271FF]/12 blur-3xl dark:bg-[#5271FF]/18"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl dark:bg-emerald-400/12"
      />

      <div className="relative z-10 mx-auto max-w-2xl text-center">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4A6CF7] dark:text-[#93B4FF]">
          Portable Exports · Zero Vendor Lock-In
        </p>
        <h2
          id="exports-heading"
          className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
        >
          Export clean, production-ready assets to any CMS
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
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
              className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-gradient-to-b from-slate-50/85 to-white p-4 shadow-[0_6px_18px_-14px_rgba(15,23,42,0.18)] transition duration-200 hover:-translate-y-0.5 hover:border-[#5271FF]/50 hover:shadow-[0_14px_28px_-16px_rgba(82,113,255,0.3)] dark:border-slate-800/90 dark:from-[#121C33] dark:to-[#0A1120] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] dark:hover:border-[#5271FF]/50"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border shadow-xs transition duration-200 group-hover:scale-[1.04] ${item.accent}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="rounded-md border border-slate-200/80 bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-slate-500 dark:border-slate-700/80 dark:bg-slate-900/90 dark:text-slate-300">
                    {item.ext}
                  </span>
                </div>
                <h3 className="mt-3.5 text-[13.5px] font-bold tracking-tight text-slate-900 dark:text-white">
                  {item.name}
                </h3>
                <p className="mt-1 text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom CMS Compatibility Strip */}
      <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/85 px-4 py-3 text-[11.5px] font-medium text-slate-600 dark:border-slate-800/90 dark:bg-[#090F1E]/90 dark:text-slate-300">
        <span className="inline-flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
          Clean semantic markup with zero bloat
        </span>
        <span className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400">
          WordPress · Webflow · Ghost · Shopify · Next.js · Notion
        </span>
      </div>
    </section>
  );
}

export function WorkflowConsolidationSection() {
  return (
    <section aria-labelledby="stack-comparison-heading">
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
          18% { opacity: 0.3; }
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
            rgba(82, 113, 255, 0.85) 26%,
            rgba(147, 180, 255, 0.96) 46%,
            rgba(52, 211, 153, 0.85) 66%,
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
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4A6CF7] dark:text-[#93B4FF]">
          Workflow Consolidation
        </p>
        <h2
          id="stack-comparison-heading"
          className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
        >
          Replace five disconnected content tools with one unified Studio
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          One Brand DNA profile, one synced sitemap, and one editorial workspace—eliminating
          tab-switching and copy-paste drift from keyword research through distribution.
        </p>
      </div>

      {/* 5 Refined Left Tool Cards -> Curved Animated SVG Beams -> 1 Clean Shining Studio Hub Mockup */}
      <div className="mt-10 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-[minmax(0,0.95fr)_116px_minmax(0,1.15fr)] lg:gap-0">
        {/* LEFT COLUMN: 5 Elevated Disconnected Tool Nodes */}
        <div className="flex flex-col justify-between gap-3">
          {DISCONNECTED_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <div
                key={tool.name}
                className="group relative flex flex-1 items-center gap-3.5 rounded-2xl border border-slate-200/90 bg-gradient-to-b from-white to-slate-50/90 px-4 py-3.5 shadow-[0_6px_18px_-12px_rgba(15,23,42,0.18)] transition duration-200 hover:-translate-y-[1px] hover:border-[#5271FF]/45 hover:shadow-[0_14px_28px_-16px_rgba(82,113,255,0.35)] dark:border-slate-800/90 dark:from-[#10192D] dark:to-[#0B1222] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_24px_-16px_rgba(0,0,0,0.6)] dark:hover:border-[#5271FF]/45"
              >
                <span
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border shadow-xs transition duration-200 group-hover:scale-[1.03] ${tool.iconStyle}`}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </span>

                <div className="min-w-0 flex-1 pr-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[13px] font-bold tracking-tight text-slate-900 dark:text-white sm:text-[13.5px]">
                      {tool.name}
                    </p>
                    <span className="hidden shrink-0 rounded-md border border-slate-200/80 bg-slate-100/80 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-slate-500 dark:border-slate-700/70 dark:bg-slate-800/70 dark:text-slate-400 sm:inline-block">
                      {tool.tag}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11.5px] leading-snug text-slate-500 dark:text-slate-400">
                    {tool.pain}
                  </p>
                </div>

                {/* Right-Edge Node Exit Port (Desktop) */}
                <span
                  aria-hidden="true"
                  className="hidden h-2.5 w-2.5 rounded-full border-2 border-[#5271FF]/70 bg-white shadow-[0_0_8px_rgba(82,113,255,0.5)] dark:bg-[#0D1424] lg:absolute lg:-right-[5px] lg:top-1/2 lg:block lg:-translate-y-1/2"
                />
              </div>
            );
          })}
        </div>

        {/* CENTER BRIDGE: Animated 5-to-1 Converging Bezier Connector Nodes (Desktop) */}
        <div className="relative hidden lg:block" aria-hidden="true">
          <svg
            viewBox="0 0 116 500"
            preserveAspectRatio="none"
            className="h-full w-full overflow-visible"
          >
            <defs>
              <linearGradient id="consolidationBeamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#5271FF" stopOpacity="0.15" />
                <stop offset="55%" stopColor="#7C9AFF" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#34D399" stopOpacity="1" />
              </linearGradient>
            </defs>

            {DISCONNECTED_TOOLS.map((tool) => {
              const pathD = `M 0 ${tool.y} C 62 ${tool.y}, 54 250, 116 250`;
              return (
                <g key={tool.name}>
                  <path
                    d={pathD}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    vectorEffect="non-scaling-stroke"
                    className="text-slate-300/80 dark:text-slate-700/80"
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
          <span className="inline-flex items-center gap-2 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3.5 py-1.5 font-mono text-[11px] font-semibold text-[#4A6CF7] dark:text-[#93B4FF]">
            <ArrowDown className="h-3.5 w-3.5" />
            5 separate tools converge into 1 Studio
          </span>
        </div>

        {/* RIGHT COLUMN: Single Clean Unified Studio Hub with Miniature App Mockup */}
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

              <div className="relative z-10">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#5271FF] to-indigo-600 text-white shadow-md shadow-[#5271FF]/35">
                      <Sparkles className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-lg">
                        Do It With AI Studio
                      </h3>
                      <p className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                        One unified editorial workspace
                      </p>
                    </div>
                  </div>

                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[10.5px] font-bold text-emerald-700 dark:text-emerald-300">
                    5 Tools → 1 Studio
                  </span>
                </div>

                <p className="mt-3.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-[13px]">
                  Every stage from live SERP research to AI visuals and 1-click publishing runs
                  together inside one Brand DNA workspace.
                </p>
              </div>

              {/* Centerpiece: Crisp Miniature Studio UI Mockup */}
              <div className="relative z-10 my-5 overflow-hidden rounded-xl border border-slate-200/90 bg-slate-50/90 shadow-[0_14px_34px_-16px_rgba(15,23,42,0.35)] dark:border-slate-700/75 dark:bg-[#070D1B] dark:shadow-[0_18px_40px_-14px_rgba(0,0,0,0.75)]">
                <div className="flex items-center justify-between border-b border-slate-200/80 bg-white/90 px-3.5 py-2 dark:border-slate-800 dark:bg-[#0D162B]">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2 w-2 rounded-full bg-rose-400/90" />
                    <span className="h-2 w-2 rounded-full bg-amber-400/90" />
                    <span className="h-2 w-2 rounded-full bg-emerald-400/90" />
                  </div>
                  <span className="font-mono text-[10px] font-medium text-slate-400 dark:text-slate-500">
                    studio.doitwithai.tools
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[9.5px] font-bold text-emerald-600 dark:text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Synced
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3.5 p-3.5 sm:grid-cols-[1.35fr_0.85fr]">
                  <div className="rounded-lg border border-slate-200/80 bg-white p-3 dark:border-slate-800/90 dark:bg-[#0B1224]">
                    <div className="relative flex h-16 items-end justify-between overflow-hidden rounded-md bg-gradient-to-br from-[#1E3A8A] via-[#314BCE] to-[#0F766E] p-2.5">
                      <div className="space-y-1">
                        <span className="block h-1.5 w-14 rounded-full bg-white/80" />
                        <span className="block h-1 w-24 rounded-full bg-white/45" />
                      </div>
                      <span className="rounded bg-slate-950/55 px-1.5 py-0.5 font-mono text-[8.5px] font-semibold text-emerald-200 backdrop-blur-xs">
                        16:9 AI Cover
                      </span>
                    </div>

                    <div className="mt-3 space-y-2">
                      <div className="h-2.5 w-4/5 rounded-full bg-slate-800/85 dark:bg-slate-200/90" />
                      <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700/80" />
                      <div className="h-1.5 w-11/12 rounded-full bg-slate-200 dark:bg-slate-700/80" />
                      <div className="h-1.5 w-3/4 rounded-full bg-slate-200 dark:bg-slate-700/80" />
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-md border border-[#5271FF]/25 bg-[#5271FF]/10 px-2 py-0.5 text-[9.5px] font-semibold text-[#4A6CF7] dark:text-[#93B4FF]">
                        Brand DNA
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[9.5px] font-semibold text-emerald-700 dark:text-emerald-300">
                        Sitemap Links
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between gap-2.5 rounded-lg border border-slate-200/80 bg-white p-3 dark:border-slate-800/90 dark:bg-[#0B1224]">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
                          Live Score
                        </p>
                        <p className="mt-0.5 text-lg font-extrabold leading-none text-emerald-600 dark:text-emerald-400">
                          94
                          <span className="text-[10px] font-semibold text-slate-400">/100</span>
                        </p>
                      </div>
                      <svg viewBox="0 0 36 36" className="h-10 w-10 shrink-0 -rotate-90">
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

                    <div className="space-y-1.5">
                      {["SERP & E-E-A-T", "Visuals Ready", "1-Click Publish"].map((label) => (
                        <div
                          key={label}
                          className="flex items-center gap-1.5 rounded-md border border-slate-200/75 bg-slate-50/90 px-2 py-1 text-[10px] font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900/75 dark:text-slate-200"
                        >
                          <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-500" />
                          <span className="truncate">{label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/90 px-3.5 py-2.5 text-[11px] font-medium text-slate-600 dark:border-slate-800 dark:bg-[#0F1830]/90 dark:text-slate-300">
                <span>Zero tab-switching · Zero copy-paste drift</span>
                <span className="font-mono font-semibold text-[#4A6CF7] dark:text-[#93B4FF]">
                  100% Brand Synced
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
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
