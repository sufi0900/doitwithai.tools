"use client";

import { memo, useState } from "react";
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

type StudioTabId =
  | "keywords"
  | "overview"
  | "writer"
  | "social"
  | "newsletter"
  | "onpage"
  | "technical"
  | "offpage"
  | "planner"
  | "prompts";

const SIDEBAR_ITEMS: Array<{
  id: StudioTabId;
  label: string;
  icon: typeof KeyRound;
}> = [
  { id: "keywords", label: "Keyword Research", icon: KeyRound },
  { id: "overview", label: "Overview & Brand DNA", icon: LayoutDashboard },
  { id: "writer", label: "Content Writer", icon: FilePenLine },
  { id: "social", label: "Social & Video Studio", icon: Share2 },
  { id: "newsletter", label: "Email Newsletter", icon: Mail },
  { id: "onpage", label: "On-Page SEO", icon: Search },
  { id: "technical", label: "Technical SEO", icon: ShieldCheck },
  { id: "offpage", label: "Off-Page SEO", icon: Globe },
  { id: "planner", label: "Editorial Planner", icon: Calendar },
  { id: "prompts", label: "Prompts & DoIt AI", icon: Bot },
];

const KEYWORD_BATCHES = [
  [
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
  ],
  [
    {
      keyword: "google ai overviews ranking signals",
      cluster: "AEO & GEO",
      intent: "Informational",
      kd: "KD 24",
      social: "10/10 social",
    },
    {
      keyword: "internal linking automation for blogs",
      cluster: "Site Architecture",
      intent: "Commercial",
      kd: "KD 18",
      social: "9/10 social",
    },
    {
      keyword: "brand dna tone consistency checklist",
      cluster: "Brand Strategy",
      intent: "Informational",
      kd: "KD 12",
      social: "10/10 social",
    },
    {
      keyword: "multi-channel content calendar template",
      cluster: "Editorial Ops",
      intent: "Transactional",
      kd: "KD 21",
      social: "10/10 social",
    },
  ],
  [
    {
      keyword: "core web vitals inp optimization guide",
      cluster: "Technical SEO",
      intent: "Informational",
      kd: "KD 26",
      social: "8/10 social",
    },
    {
      keyword: "best ai writer for long-form seo posts",
      cluster: "Product Comparison",
      intent: "Comparison",
      kd: "KD 29",
      social: "10/10 social",
    },
    {
      keyword: "topic cluster cannibalization audit",
      cluster: "Keyword Strategy",
      intent: "Commercial",
      kd: "KD 15",
      social: "10/10 social",
    },
    {
      keyword: "high-authority backlink outreach prompts",
      cluster: "Off-Page SEO",
      intent: "Informational",
      kd: "KD 17",
      social: "9/10 social",
    },
  ],
];

const EEAT_BARS = [
  { label: "Experience", score: 94, width: "94%" },
  { label: "Expertise", score: 96, width: "96%" },
  { label: "Authority", score: 91, width: "91%" },
  { label: "Trust & Citations", score: 95, width: "95%" },
];

const WRITER_MODES = [
  {
    id: "visuals",
    label: "AI Visual Studio",
    headline: "3 custom 16:9 diagrams + featured artwork queued",
    detail: "Auto-matched to Brand Blue (#5271FF) with zero watermark and clean alt text.",
  },
  {
    id: "links",
    label: "8 Sitemap Links",
    headline: "8 verified internal links mapped from live sitemap",
    detail: "Balanced across guides, tools, and pillar hubs — zero duplicate anchors.",
  },
  {
    id: "edits",
    label: "Inline AI Edits",
    headline: "Section-level diff & fact-check active",
    detail: "Tighten tone, add comparison tables, or expand FAQs in one click.",
  },
];

const SOCIAL_CHANNELS: Array<{
  name: string;
  format: string;
  preview: string;
}> = [
  {
    name: "Instagram 4:5",
    format: "7-Slide Carousel",
    preview: "Hook slide + 5 E-E-A-T checklist frames + save-worthy CTA slide.",
  },
  {
    name: "LinkedIn",
    format: "Authority Post",
    preview: "Executive teardown with 3 concrete metrics and clean spacing.",
  },
  {
    name: "YouTube",
    format: "Script & Chapters",
    preview: "60s Shorts hook + 8-minute walkthrough outline & pinned comment.",
  },
  {
    name: "X Thread",
    format: "6-Post Thread",
    preview: "Contrarian opening insight + numbered playbook + article link.",
  },
  {
    name: "Pinterest 2:3",
    format: "Infographic Pin",
    preview: "Vertical 2:3 SEO checklist pin with keyword-rich description.",
  },
  {
    name: "TikTok 9:16",
    format: "Short Script",
    preview: "3-second visual pattern interrupt + rapid-fire 3-step demo.",
  },
  {
    name: "Threads",
    format: "Conversational",
    preview: "Short punchy takeaway built to spark replies from founders.",
  },
  {
    name: "Newsletter",
    format: "Weekly Digest",
    preview: "Subject line A/B variants + executive summary + primary CTA.",
  },
];

const TAB_BANNERS: Record<
  StudioTabId,
  { title: string; subtitle: string; badge: string; actionLabel: string }
> = {
  keywords: {
    title: "Keyword Research & Topic Clusters",
    subtitle: "Cannibalization-checked against 168 live sitemap URLs",
    badge: "70 Net-New",
    actionLabel: "+ Generate AI Ideas",
  },
  overview: {
    title: "Overview & Brand DNA Sync",
    subtitle: "Voice, positioning, audience ICP & live sitemap indexed",
    badge: "Brand DNA 100%",
    actionLabel: "Re-Sync Sitemap",
  },
  writer: {
    title: "E-E-A-T Content Writer Studio",
    subtitle: "Structured briefs, cited sections, internal links & custom visuals",
    badge: "94 / 100 E-E-A-T",
    actionLabel: "Draft Next Section",
  },
  social: {
    title: "10-Channel Social & Video Studio",
    subtitle: "Repurpose any article into native posts across all 10 platforms",
    badge: "10 Channels Live",
    actionLabel: "Generate All 10",
  },
  newsletter: {
    title: "Email Newsletter Studio",
    subtitle: "Turn long-form guides into high-open-rate subscriber digests",
    badge: "Ready to Export",
    actionLabel: "Build Digest",
  },
  onpage: {
    title: "On-Page SEO & AEO Workbench",
    subtitle: "Heading hierarchy, entity coverage, schema & 1-click AI patches",
    badge: "Score 96 / 100",
    actionLabel: "Run Live Audit",
  },
  technical: {
    title: "Technical SEO & Core Web Vitals",
    subtitle: "LCP 1.2s · INP 64ms · AI crawler access & robots.txt verified",
    badge: "All Checks Pass",
    actionLabel: "Inspect CWV",
  },
  offpage: {
    title: "Off-Page SEO & Backlink Engine",
    subtitle: "Linkable asset ideas, citation targets & ego-bait outreach",
    badge: "18 Targets Found",
    actionLabel: "Find Links",
  },
  planner: {
    title: "Editorial Planner & Smart Queue",
    subtitle: "Authority Auto-Space scheduling with zero topic overlap",
    badge: "12 Scheduled",
    actionLabel: "Auto-Space Month",
  },
  prompts: {
    title: "650+ Prompt Vault & DoIt AI Copilot",
    subtitle: "Context-aware strategist grounded in your Brand DNA & audits",
    badge: "650+ Prompts",
    actionLabel: "Ask DoIt AI",
  },
};

interface HeroStudioBackdrop3DProps {
  motionAllowed: boolean;
}

export const HeroStudioBackdrop3D = memo(function HeroStudioBackdrop3D({
  motionAllowed,
}: HeroStudioBackdrop3DProps) {
  const [activeTab, setActiveTab] = useState<StudioTabId>("keywords");
  const [batchIndex, setBatchIndex] = useState(0);
  const [activeWriterMode, setActiveWriterMode] = useState("visuals");
  const [activeChannel, setActiveChannel] = useState(SOCIAL_CHANNELS[0].name);
  const [intentFilter, setIntentFilter] = useState<string>("All");

  // Deeper, crisp 3D perspective tilt driven by CSS custom properties (--hero-px, --hero-py)
  // so cursor parallax stays 100% GPU-composited with zero React re-renders.
  const transformStyle = motionAllowed
    ? "perspective(1500px) rotateX(calc(16.5deg - var(--hero-py, 0) * 2.4deg)) rotateY(calc(-8deg + var(--hero-px, 0) * 2.8deg)) rotateZ(calc(-1.5deg + var(--hero-px, 0) * 0.5deg)) translate3d(calc(var(--hero-px, 0) * -7px), calc(var(--hero-py, 0) * -8px), 0) scale(1.04)"
    : "perspective(1500px) rotateX(16.5deg) rotateY(-8deg) rotateZ(-1.5deg) translate3d(0px, 0px, 0) scale(1.04)";

  const currentBatch = KEYWORD_BATCHES[batchIndex % KEYWORD_BATCHES.length];
  const visibleKeywords =
    intentFilter === "All"
      ? currentBatch
      : currentBatch.filter((row) => row.intent === intentFilter);
  const currentBanner = TAB_BANNERS[activeTab];
  const currentWriterMode =
    WRITER_MODES.find((m) => m.id === activeWriterMode) || WRITER_MODES[0];
  const currentSocial =
    SOCIAL_CHANNELS.find((c) => c.name === activeChannel) || SOCIAL_CHANNELS[0];

  const handlePrimaryAction = () => {
    if (activeTab === "keywords") {
      setBatchIndex((prev) => (prev + 1) % KEYWORD_BATCHES.length);
      setIntentFilter("All");
      return;
    }
    if (activeTab === "writer") {
      const idx = WRITER_MODES.findIndex((m) => m.id === activeWriterMode);
      setActiveWriterMode(WRITER_MODES[(idx + 1) % WRITER_MODES.length].id);
      return;
    }
    if (activeTab === "social" || activeTab === "newsletter") {
      const idx = SOCIAL_CHANNELS.findIndex((c) => c.name === activeChannel);
      setActiveChannel(SOCIAL_CHANNELS[(idx + 1) % SOCIAL_CHANNELS.length].name);
      return;
    }
    setActiveTab("keywords");
    setBatchIndex((prev) => (prev + 1) % KEYWORD_BATCHES.length);
  };

  return (
    <div
      className="pointer-events-auto absolute inset-x-0 top-6 bottom-0 z-[1] overflow-hidden select-none sm:top-8"
      style={{
        contain: "layout style paint",
        maskImage:
          "radial-gradient(ellipse 98% 96% at 52% 48%, rgba(0,0,0,0.98) 46%, rgba(0,0,0,0.72) 82%, rgba(0,0,0,0.22) 100%)",
        WebkitMaskImage:
          "radial-gradient(ellipse 98% 96% at 52% 48%, rgba(0,0,0,0.98) 46%, rgba(0,0,0,0.72) 82%, rgba(0,0,0,0.22) 100%)",
      }}
    >
      <div className="mx-auto flex h-full w-full max-w-[1480px] items-start justify-center px-3 sm:px-6">
        <div
          className="relative w-full max-w-[1340px] opacity-[0.52] transition-[transform,opacity] duration-500 ease-out will-change-transform hover:opacity-[0.68] dark:opacity-[0.48] dark:hover:opacity-[0.64] motion-reduce:transition-none"
          style={{
            transform: transformStyle,
            transformOrigin: "center top",
            transformStyle: "preserve-3d",
          }}
        >
          {/* Multi-Layer 3D Depth Extrusion & Ground Contact Shadow (Light & Dark Mode Tuned) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-2 top-5 -bottom-6 rounded-[28px] bg-gradient-to-b from-[#5271FF]/28 via-indigo-400/20 to-slate-900/25 blur-[14px] dark:from-[#5271FF]/35 dark:via-[#1E293B]/75 dark:to-black/85"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-1 top-2.5 -bottom-2.5 rounded-[22px] border border-[#5271FF]/25 bg-gradient-to-b from-[#5271FF]/20 via-indigo-300/20 to-slate-400/30 dark:border-[#5271FF]/30 dark:from-[#5271FF]/25 dark:via-[#1E293B]/70 dark:to-black/80"
          />

          {/* Main Interactive 3D Studio Shell Frame */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-300 bg-white/95 text-slate-900 shadow-[0_32px_70px_-18px_rgba(30,58,138,0.34),0_18px_36px_-12px_rgba(82,113,255,0.24),0_2px_0_0_rgba(255,255,255,0.9)_inset] dark:border-slate-700/90 dark:bg-[#0B1221]/95 dark:text-slate-100 dark:shadow-[0_46px_110px_-18px_rgba(0,0,0,0.88),0_0_65px_-16px_rgba(82,113,255,0.36),0_1px_0_0_rgba(148,163,184,0.18)_inset]">
            {/* Studio Top Bar */}
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/95 px-4 py-2.5 dark:border-slate-800 dark:bg-[#0D1526]">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400/90" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("overview")}
                  className="flex items-center gap-2 rounded-md px-1 py-0.5 text-[11px] font-bold text-slate-800 transition hover:bg-slate-200/70 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#5271FF] text-[9px] font-extrabold text-white">
                    DI
                  </span>
                  <span>Do It With AI Studio</span>
                  <span className="text-slate-400">/</span>
                  <span className="font-semibold text-[#4361EE] dark:text-[#8CA3FF]">
                    doitwithai.tools
                  </span>
                </button>
                <span className="hidden rounded-full border border-emerald-500/35 bg-emerald-500/12 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 sm:inline-flex dark:text-emerald-300">
                  168 URLs synced
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("prompts")}
                  className={`hidden items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] font-semibold transition sm:inline-flex ${
                    activeTab === "prompts"
                      ? "border-[#5271FF] bg-[#5271FF]/15 text-[#4361EE] dark:text-[#93B4FF]"
                      : "border-slate-200 bg-white text-slate-600 hover:border-[#5271FF]/50 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300"
                  }`}
                >
                  <Sparkles className="h-3 w-3 text-[#5271FF]" />
                  DoIt AI
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("writer")}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#5271FF] px-2.5 py-1 text-[10px] font-bold text-white shadow-sm transition hover:bg-[#4361EE]"
                >
                  Write Article
                </button>
              </div>
            </div>

            {/* Studio Body: Left Interactive Sidebar + Multi-Panel Dashboard Canvas */}
            <div className="grid grid-cols-12">
              {/* Left Studio Sidebar (All Tabs Clickable) */}
              <aside className="col-span-3 hidden border-r border-slate-200 bg-slate-50/85 p-3 lg:block xl:col-span-2 dark:border-slate-800/90 dark:bg-[#0A101E]">
                <button
                  type="button"
                  onClick={() => setActiveTab("overview")}
                  className="w-full rounded-xl border border-slate-200/90 bg-white p-2.5 text-left transition hover:border-[#5271FF]/50 dark:border-slate-800 dark:bg-[#111A2E]"
                >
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
                </button>

                <div className="mt-3 space-y-1">
                  {SIDEBAR_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveTab(item.id)}
                        className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-semibold transition ${
                          isActive
                            ? "bg-[#5271FF]/15 text-[#4361EE] shadow-[inset_2px_0_0_#5271FF] dark:bg-[#5271FF]/25 dark:text-[#93B4FF]"
                            : "text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </aside>

              {/* Main Studio Workspace Grid */}
              <div className="col-span-12 space-y-3.5 p-4 pb-8 lg:col-span-9 xl:col-span-10">
                {/* Row 1: 4 Clickable Live Studio KPI Cards */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <button
                    type="button"
                    onClick={() => setActiveTab("overview")}
                    className={`rounded-xl border p-3 text-left transition ${
                      activeTab === "overview"
                        ? "border-[#5271FF]/60 bg-[#5271FF]/8 dark:bg-[#5271FF]/15"
                        : "border-slate-200 bg-slate-50/90 hover:border-[#5271FF]/40 dark:border-slate-800 dark:bg-[#111A2E]/90"
                    }`}
                  >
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
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("keywords")}
                    className={`rounded-xl border p-3 text-left transition ${
                      activeTab === "keywords"
                        ? "border-[#5271FF]/60 bg-[#5271FF]/8 dark:bg-[#5271FF]/15"
                        : "border-slate-200 bg-slate-50/90 hover:border-[#5271FF]/40 dark:border-slate-800 dark:bg-[#111A2E]/90"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                      <span>Keyword Clusters</span>
                      <KeyRound className="h-3.5 w-3.5 text-[#5271FF]" />
                    </div>
                    <div className="mt-1.5 flex items-baseline gap-2">
                      <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                        70 Net-New
                      </span>
                      <span className="text-[10px] font-bold text-[#4361EE] dark:text-[#8CA3FF]">
                        Batch {batchIndex + 1}/3
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("writer")}
                    className={`rounded-xl border p-3 text-left transition ${
                      activeTab === "writer"
                        ? "border-[#5271FF]/60 bg-[#5271FF]/8 dark:bg-[#5271FF]/15"
                        : "border-slate-200 bg-slate-50/90 hover:border-[#5271FF]/40 dark:border-slate-800 dark:bg-[#111A2E]/90"
                    }`}
                  >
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
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("social")}
                    className={`rounded-xl border p-3 text-left transition ${
                      activeTab === "social" || activeTab === "newsletter"
                        ? "border-[#5271FF]/60 bg-[#5271FF]/8 dark:bg-[#5271FF]/15"
                        : "border-slate-200 bg-slate-50/90 hover:border-[#5271FF]/40 dark:border-slate-800 dark:bg-[#111A2E]/90"
                    }`}
                  >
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
                  </button>
                </div>

                {/* Row 2: Active Studio Panel + E-E-A-T Content Writer Panel */}
                <div className="grid grid-cols-12 gap-3.5">
                  {/* Left: Dynamic Active Panel */}
                  <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3.5 md:col-span-7 dark:border-slate-800 dark:bg-[#111A2E]/85">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900 dark:text-white">
                          <span>{currentBanner.title}</span>
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
                            {currentBanner.badge}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          {currentBanner.subtitle}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handlePrimaryAction}
                        className="rounded-md bg-[#5271FF]/15 px-2.5 py-1 text-[10px] font-bold text-[#4361EE] transition hover:bg-[#5271FF] hover:text-white dark:text-[#93B4FF] dark:hover:text-white"
                      >
                        {currentBanner.actionLabel}
                      </button>
                    </div>

                    {/* Interactive Intent Filter Pills */}
                    <div className="mb-2 flex flex-wrap gap-1.5">
                      {["All", "Informational", "Comparison", "Commercial"].map((intent) => (
                        <button
                          key={intent}
                          type="button"
                          onClick={() => {
                            setActiveTab("keywords");
                            setIntentFilter(intent);
                          }}
                          className={`rounded-full px-2 py-0.5 text-[9px] font-bold transition ${
                            intentFilter === intent && activeTab === "keywords"
                              ? "bg-[#5271FF] text-white"
                              : "border border-slate-200 bg-white text-slate-600 hover:border-[#5271FF]/50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          }`}
                        >
                          {intent}
                        </button>
                      ))}
                    </div>

                    <div className="divide-y divide-slate-200/80 border-t border-slate-200/80 dark:divide-slate-800/80 dark:border-slate-800/80">
                      {visibleKeywords.map((row) => (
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
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab("keywords");
                              setIntentFilter(row.intent);
                            }}
                            className="hidden rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[9px] font-semibold text-slate-600 transition hover:border-[#5271FF] sm:inline-flex dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          >
                            {row.intent}
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTab("social")}
                            className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[9px] font-bold text-amber-700 transition hover:bg-amber-500/25 dark:text-amber-300"
                          >
                            {row.social}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right: Interactive Content Writer & E-E-A-T Panel */}
                  <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3.5 md:col-span-5 dark:border-slate-800 dark:bg-[#111A2E]/85">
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
                      {WRITER_MODES.map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => {
                            setActiveTab("writer");
                            setActiveWriterMode(mode.id);
                          }}
                          className={`rounded-md px-2 py-0.5 text-[9px] font-bold transition ${
                            activeWriterMode === mode.id
                              ? "bg-[#5271FF] text-white shadow-sm"
                              : "bg-[#5271FF]/12 text-[#4361EE] hover:bg-[#5271FF]/25 dark:text-[#93B4FF]"
                          }`}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </div>

                    <div className="mt-2.5 rounded-lg border border-slate-200/90 bg-white p-2 text-[10px] dark:border-slate-800 dark:bg-slate-900/70">
                      <div className="font-bold text-slate-800 dark:text-slate-100">
                        {currentWriterMode.headline}
                      </div>
                      <div className="mt-0.5 text-slate-500 dark:text-slate-400">
                        {currentWriterMode.detail}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Row 3: Interactive 10-Channel Distribution + Technical SEO CWV + DoIt AI Strip */}
                <div className="grid grid-cols-12 gap-3.5">
                  <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                    <div className="flex items-center justify-between">
                      <div className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                        10-Channel Social &amp; Email Distribution
                      </div>
                      <span className="text-[9px] font-bold text-[#4361EE] dark:text-[#93B4FF]">
                        {currentSocial.format}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {SOCIAL_CHANNELS.map((channel) => (
                        <button
                          key={channel.name}
                          type="button"
                          onClick={() => {
                            setActiveTab("social");
                            setActiveChannel(channel.name);
                          }}
                          className={`rounded-md border px-2 py-0.5 text-[9px] font-semibold transition ${
                            activeChannel === channel.name
                              ? "border-[#5271FF] bg-[#5271FF] text-white"
                              : "border-slate-200 bg-white text-slate-700 hover:border-[#5271FF]/60 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300"
                          }`}
                        >
                          {channel.name}
                        </button>
                      ))}
                    </div>
                    <div className="mt-2 rounded-lg bg-white px-2.5 py-1.5 text-[10px] text-slate-600 dark:bg-slate-900/70 dark:text-slate-300">
                      <span className="font-bold text-slate-800 dark:text-white">
                        {currentSocial.name}:
                      </span>{" "}
                      {currentSocial.preview}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab("technical")}
                    className={`col-span-12 rounded-xl border p-3 text-left transition md:col-span-4 ${
                      activeTab === "technical" || activeTab === "onpage"
                        ? "border-[#5271FF]/60 bg-[#5271FF]/8 dark:bg-[#5271FF]/15"
                        : "border-slate-200 bg-slate-50/85 hover:border-[#5271FF]/40 dark:border-slate-800 dark:bg-[#111A2E]/85"
                    }`}
                  >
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
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("prompts")}
                    className={`col-span-12 rounded-xl border p-3 text-left transition md:col-span-3 ${
                      activeTab === "prompts"
                        ? "border-[#5271FF]/60 bg-[#5271FF]/8 dark:bg-[#5271FF]/15"
                        : "border-slate-200 bg-slate-50/85 hover:border-[#5271FF]/40 dark:border-slate-800 dark:bg-[#111A2E]/85"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-slate-900 dark:text-white">
                      <Bot className="h-3.5 w-3.5 text-[#5271FF]" />
                      <span>DoIt AI Copilot</span>
                    </div>
                    <div className="mt-1.5 rounded-lg border border-[#5271FF]/25 bg-[#5271FF]/8 p-2 text-[10px] leading-snug text-slate-700 dark:text-slate-300">
                      3 striking-distance articles ready for internal link boost &amp; carousel pack.
                    </div>
                  </button>
                </div>

                {/* Row 4: Bottom Live Pipeline Bar (Fills lower hero space cleanly) */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/90 px-3.5 py-2.5 text-[10px] dark:border-slate-800 dark:bg-[#111A2E]/90">
                  <div className="flex items-center gap-2 font-semibold text-slate-600 dark:text-slate-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span>
                      Active Workspace View:{" "}
                      <strong className="text-slate-900 dark:text-white">
                        {currentBanner.title}
                      </strong>
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(["planner", "onpage", "offpage", "newsletter"] as StudioTabId[]).map(
                      (quickTab) => (
                        <button
                          key={quickTab}
                          type="button"
                          onClick={() => setActiveTab(quickTab)}
                          className={`rounded-md px-2 py-0.5 text-[9px] font-bold capitalize transition ${
                            activeTab === quickTab
                              ? "bg-[#5271FF] text-white"
                              : "bg-white text-slate-600 hover:text-[#4361EE] dark:bg-slate-800 dark:text-slate-300"
                          }`}
                        >
                          {quickTab}
                        </button>
                      ),
                    )}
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
