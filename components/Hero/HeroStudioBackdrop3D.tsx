"use client";

import { memo } from "react";
import {
  BarChart3,
  Bot,
  Calendar,
  CheckCircle2,
  FilePenLine,
  Globe,
  KeyRound,
  LayoutDashboard,
  Mail,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";

const SIDEBAR_ITEMS = [
  { label: "Keyword Research", icon: KeyRound, active: true },
  { label: "Overview & Brand DNA", icon: LayoutDashboard, active: false },
  { label: "Content Writer", icon: FilePenLine, active: false },
  { label: "Social & Video Studio", icon: Share2, active: false },
  { label: "Email Newsletter", icon: Mail, active: false },
  { label: "On-Page SEO", icon: Search, active: false },
  { label: "Technical SEO", icon: ShieldCheck, active: false },
  { label: "Off-Page SEO", icon: Globe, active: false },
  { label: "Editorial Planner", icon: Calendar, active: false },
  { label: "Prompts & DoIt AI", icon: Bot, active: false },
];

const KEYWORD_ROWS = [
  {
    keyword: "ai seo audit workflow comparison",
    cluster: "Workflow Comparison",
    intent: "Comparison",
    kd: "KD 22",
    social: "10/10 social",
  },
  {
    keyword: "structured data markup checklist",
    cluster: "Technical Schema",
    intent: "Informational",
    kd: "KD 14",
    social: "10/10 social",
  },
  {
    keyword: "ai content repurposing pipeline",
    cluster: "Distribution Ops",
    intent: "Commercial",
    kd: "KD 19",
    social: "8/10 social",
  },
  {
    keyword: "e-e-a-t citation readiness guide",
    cluster: "AEO & GEO",
    intent: "Informational",
    kd: "KD 16",
    social: "10/10 social",
  },
];

const EEAT_BARS = [
  { label: "Experience", score: 94, width: "94%" },
  { label: "Expertise", score: 96, width: "96%" },
  { label: "Authority", score: 91, width: "91%" },
  { label: "Trust & Citations", score: 95, width: "95%" },
];

const SOCIAL_PILLS = [
  "Instagram 4:5",
  "LinkedIn",
  "YouTube",
  "X Thread",
  "Pinterest 2:3",
  "TikTok 9:16",
  "Threads",
  "Newsletter",
];

interface HeroStudioBackdrop3DProps {
  motionAllowed: boolean;
}

export const HeroStudioBackdrop3D = memo(function HeroStudioBackdrop3D({
  motionAllowed,
}: HeroStudioBackdrop3DProps) {
  // Calm, grounded 3D perspective tilt driven by CSS custom properties (--hero-px, --hero-py)
  // so cursor parallax stays 100% GPU-composited with zero React re-renders.
  const transformStyle = motionAllowed
    ? "perspective(1650px) rotateX(calc(15deg - var(--hero-py, 0) * 2.2deg)) rotateY(calc(-7deg + var(--hero-px, 0) * 2.6deg)) rotateZ(calc(-1.4deg + var(--hero-px, 0) * 0.45deg)) translate3d(calc(var(--hero-px, 0) * -6px), calc(var(--hero-py, 0) * -7px), 0) scale(1.03)"
    : "perspective(1650px) rotateX(15deg) rotateY(-7deg) rotateZ(-1.4deg) translate3d(0px, 0px, 0) scale(1.03)";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-8 -bottom-24 z-0 overflow-hidden select-none sm:top-10"
      style={{
        contain: "layout style paint",
        maskImage:
          "radial-gradient(ellipse 96% 88% at 54% 44%, rgba(0,0,0,0.96) 36%, rgba(0,0,0,0.5) 74%, transparent 100%)",
        WebkitMaskImage:
          "radial-gradient(ellipse 96% 88% at 54% 44%, rgba(0,0,0,0.96) 36%, rgba(0,0,0,0.5) 74%, transparent 100%)",
      }}
    >
      <div className="mx-auto flex h-full w-full max-w-[1460px] items-start justify-center px-3 sm:px-6">
        <div
          className="relative w-full max-w-[1320px] opacity-[0.38] blur-[0.45px] transition-transform duration-500 ease-out will-change-transform dark:opacity-[0.42] dark:blur-[0.45px] motion-reduce:transition-none"
          style={{
            transform: transformStyle,
            transformOrigin: "center top",
            transformStyle: "preserve-3d",
          }}
        >
          {/* 3D Depth Extrusion Plate */}
          <div className="absolute -inset-x-1 top-3 -bottom-3 rounded-[22px] bg-gradient-to-b from-[#5271FF]/20 via-indigo-400/15 to-slate-400/20 blur-[1px] dark:from-[#5271FF]/25 dark:via-[#1E293B]/60 dark:to-black/70" />

          {/* Main Studio Shell Frame */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-300/90 bg-white/95 text-slate-900 shadow-[0_38px_90px_-22px_rgba(30,58,138,0.22),0_12px_28px_-10px_rgba(82,113,255,0.16)] dark:border-slate-700/80 dark:bg-[#0B1221]/95 dark:text-slate-100 dark:shadow-[0_42px_100px_-20px_rgba(0,0,0,0.8),0_0_55px_-18px_rgba(82,113,255,0.28)]">
            {/* Studio Top Bar */}
            <div className="flex items-center justify-between border-b border-slate-200/90 bg-slate-50/95 px-4 py-2.5 dark:border-slate-800 dark:bg-[#0D1526]">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                </div>
                <div className="flex items-center gap-2 text-[11px] font-bold text-slate-800 dark:text-slate-200">
                  <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#5271FF] text-[9px] font-extrabold text-white">
                    DI
                  </span>
                  <span>Do It With AI Studio</span>
                  <span className="text-slate-400">/</span>
                  <span className="font-semibold text-[#4361EE] dark:text-[#8CA3FF]">
                    doitwithai.tools
                  </span>
                </div>
                <span className="hidden rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 sm:inline-flex dark:text-emerald-300">
                  168 URLs synced
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-600 sm:inline-flex dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300">
                  <Sparkles className="h-3 w-3 text-[#5271FF]" />
                  DoIt AI
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#5271FF] px-2.5 py-1 text-[10px] font-bold text-white">
                  Write Article
                </span>
              </div>
            </div>

            {/* Studio Body: Left Sidebar + Multi-Panel Dashboard Canvas */}
            <div className="grid grid-cols-12">
              {/* Left Studio Sidebar */}
              <aside className="col-span-3 hidden border-r border-slate-200/85 bg-slate-50/75 p-3 lg:block xl:col-span-2 dark:border-slate-800/90 dark:bg-[#0A101E]">
                <div className="rounded-xl border border-slate-200/90 bg-white p-2.5 dark:border-slate-800 dark:bg-[#111A2E]">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#5271FF]/15 text-[10px] font-extrabold text-[#4361EE] dark:text-[#93B4FF]">
                      DI
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-[11px] font-bold text-slate-800 dark:text-white">
                        Do It With AI
                      </div>
                      <div className="truncate text-[9px] text-slate-500 dark:text-slate-400">
                        Brand DNA Active
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-3 space-y-1">
                  {SIDEBAR_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.label}
                        className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ${
                          item.active
                            ? "bg-[#5271FF]/12 text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#93B4FF]"
                            : "text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </div>
                    );
                  })}
                </div>
              </aside>

              {/* Main Studio Workspace Grid */}
              <div className="col-span-12 space-y-3.5 p-4 lg:col-span-9 xl:col-span-10">
                {/* Row 1: 4 Live Studio KPI Cards */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#111A2E]/90">
                    <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                      <span>Brand DNA &amp; Sitemap</span>
                      <Globe className="h-3.5 w-3.5 text-[#5271FF]" />
                    </div>
                    <div className="mt-1.5 flex items-baseline gap-2">
                      <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                        168 URLs
                      </span>
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                        Synced
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#111A2E]/90">
                    <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                      <span>Keyword Clusters</span>
                      <KeyRound className="h-3.5 w-3.5 text-[#5271FF]" />
                    </div>
                    <div className="mt-1.5 flex items-baseline gap-2">
                      <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                        70 Net-New
                      </span>
                      <span className="text-[10px] font-bold text-[#4361EE] dark:text-[#8CA3FF]">
                        0 Overlap
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#111A2E]/90">
                    <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                      <span>E-E-A-T Content Score</span>
                      <BarChart3 className="h-3.5 w-3.5 text-emerald-500" />
                    </div>
                    <div className="mt-1.5 flex items-baseline gap-2">
                      <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                        94 / 100
                      </span>
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                        Verified
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#111A2E]/90">
                    <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                      <span>Social &amp; Video Studio</span>
                      <Share2 className="h-3.5 w-3.5 text-sky-500" />
                    </div>
                    <div className="mt-1.5 flex items-baseline gap-2">
                      <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                        10 Channels
                      </span>
                      <span className="text-[10px] font-bold text-sky-600 dark:text-sky-400">
                        Ready
                      </span>
                    </div>
                  </div>
                </div>

                {/* Row 2: Keyword Intelligence Table + Content Writer & E-E-A-T Panel */}
                <div className="grid grid-cols-12 gap-3.5">
                  {/* Left: Keyword Research & Topic Clusters Panel */}
                  <div className="col-span-12 rounded-xl border border-slate-200/90 bg-slate-50/75 p-3.5 md:col-span-7 dark:border-slate-800 dark:bg-[#111A2E]/85">
                    <div className="flex items-center justify-between pb-2.5">
                      <div>
                        <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                          Keyword Research &amp; Topic Clusters
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          Cannibalization-checked against 168 live sitemap URLs
                        </div>
                      </div>
                      <span className="rounded-md bg-[#5271FF]/15 px-2 py-0.5 text-[10px] font-bold text-[#4361EE] dark:text-[#93B4FF]">
                        + Generate AI Ideas
                      </span>
                    </div>

                    <div className="divide-y divide-slate-200/80 border-t border-slate-200/80 dark:divide-slate-800/80 dark:border-slate-800/80">
                      {KEYWORD_ROWS.map((row) => (
                        <div
                          key={row.keyword}
                          className="flex items-center justify-between gap-2 py-2 text-[11px]"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="truncate font-bold text-slate-800 dark:text-slate-100">
                              {row.keyword}
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">
                              {row.cluster} · {row.kd}
                            </div>
                          </div>
                          <span className="hidden rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[9px] font-semibold text-slate-600 sm:inline-flex dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {row.intent}
                          </span>
                          <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[9px] font-bold text-amber-700 dark:text-amber-300">
                            {row.social}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right: Content Writer, E-E-A-T & AI Visual Studio Panel */}
                  <div className="col-span-12 rounded-xl border border-slate-200/90 bg-slate-50/75 p-3.5 md:col-span-5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                        E-E-A-T Content Writer
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" />
                        94 / 100
                      </span>
                    </div>

                    <div className="mt-3 space-y-2">
                      {EEAT_BARS.map((bar) => (
                        <div key={bar.label}>
                          <div className="flex items-center justify-between text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                            <span>{bar.label}</span>
                            <span>{bar.score}%</span>
                          </div>
                          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#5271FF] to-sky-400"
                              style={{ width: bar.width }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-200/80 pt-2.5 dark:border-slate-800/80">
                      <span className="rounded-md bg-[#5271FF]/12 px-2 py-0.5 text-[9px] font-bold text-[#4361EE] dark:text-[#93B4FF]">
                        AI Visual Studio
                      </span>
                      <span className="rounded-md bg-emerald-500/12 px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
                        8 Sitemap Links
                      </span>
                      <span className="rounded-md bg-sky-500/12 px-2 py-0.5 text-[9px] font-bold text-sky-700 dark:text-sky-300">
                        Inline AI Edits
                      </span>
                    </div>
                  </div>
                </div>

                {/* Row 3: 10-Channel Distribution + Technical SEO CWV + DoIt AI Strip */}
                <div className="grid grid-cols-12 gap-3.5">
                  <div className="col-span-12 rounded-xl border border-slate-200/90 bg-slate-50/75 p-3 md:col-span-5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                    <div className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                      10-Channel Social &amp; Email Distribution
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {SOCIAL_PILLS.map((pill) => (
                        <span
                          key={pill}
                          className="rounded-md border border-slate-200/90 bg-white px-2 py-0.5 text-[9px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300"
                        >
                          {pill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="col-span-12 rounded-xl border border-slate-200/90 bg-slate-50/75 p-3 md:col-span-4 dark:border-slate-800 dark:bg-[#111A2E]/85">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                        On-Page &amp; Technical SEO
                      </span>
                      <Wrench className="h-3 w-3 text-[#5271FF]" />
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
                      <div className="rounded-lg bg-white px-2 py-1.5 dark:bg-slate-800/80">
                        <div className="text-[9px] text-slate-500 dark:text-slate-400">LCP</div>
                        <div className="text-[11px] font-extrabold text-emerald-600 dark:text-emerald-400">
                          1.2s
                        </div>
                      </div>
                      <div className="rounded-lg bg-white px-2 py-1.5 dark:bg-slate-800/80">
                        <div className="text-[9px] text-slate-500 dark:text-slate-400">INP</div>
                        <div className="text-[11px] font-extrabold text-emerald-600 dark:text-emerald-400">
                          64ms
                        </div>
                      </div>
                      <div className="rounded-lg bg-white px-2 py-1.5 dark:bg-slate-800/80">
                        <div className="text-[9px] text-slate-500 dark:text-slate-400">AI Bots</div>
                        <div className="text-[11px] font-extrabold text-[#4361EE] dark:text-[#8CA3FF]">
                          Pass
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="col-span-12 rounded-xl border border-slate-200/90 bg-slate-50/75 p-3 md:col-span-3 dark:border-slate-800 dark:bg-[#111A2E]/85">
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-slate-900 dark:text-white">
                      <Bot className="h-3.5 w-3.5 text-[#5271FF]" />
                      <span>DoIt AI Copilot</span>
                    </div>
                    <div className="mt-1.5 rounded-lg border border-[#5271FF]/25 bg-[#5271FF]/8 p-2 text-[10px] leading-snug text-slate-700 dark:text-slate-300">
                      3 striking-distance articles ready for internal link boost &amp; carousel pack.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
