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
  Link2,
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
      intent: "Comparison",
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
    detail: "Auto-matched to Brand Blue (#5271FF) with zero watermark and clean WCAG alt text.",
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
  hook: string;
  preview: string;
  cta: string;
}> = [
  {
    name: "Instagram 4:5",
    format: "7-Slide Carousel",
    hook: "Stop publishing generic AI drafts that Google ignores.",
    preview: "Hook slide + 5 E-E-A-T checklist frames + save-worthy summary card.",
    cta: "Save this 5-point audit checklist for your next article.",
  },
  {
    name: "LinkedIn",
    format: "Authority Post",
    hook: "Most AI blogs fail because they skip live sitemap context.",
    preview: "Executive teardown with 3 concrete SEO metrics, crisp spacing, and zero fluff.",
    cta: "Comment 'AUDIT' or read the full E-E-A-T breakdown below.",
  },
  {
    name: "YouTube",
    format: "Script & Chapters",
    hook: "0:00 — Why 90% of AI articles stall on page 3 (and the 4-step fix).",
    preview: "60s Shorts hook + 8-minute walkthrough chapters & pinned description CTA.",
    cta: "Try the free checklist linked in the description.",
  },
  {
    name: "X Thread",
    format: "6-Post Thread",
    hook: "1/ We audited 168 pages for Google AI Overviews. Here is what actually got cited:",
    preview: "Contrarian opening insight + numbered playbook + clean article link.",
    cta: "Bookmark this thread and test your next draft free.",
  },
  {
    name: "Pinterest 2:3",
    format: "Infographic Pin",
    hook: "2026 E-E-A-T SEO Content Checklist (Free Visual Guide)",
    preview: "Vertical 2:3 infographic pin with keyword-rich title and alt description.",
    cta: "Click through to download the complete checklist.",
  },
  {
    name: "TikTok 9:16",
    format: "Short Script",
    hook: "3-second visual hook: Watch an outline turn into a cited article in 60s.",
    preview: "Rapid-fire 3-step screen demo with on-screen captions and pacing cues.",
    cta: "Link in bio for the free Studio workspace.",
  },
  {
    name: "Threads",
    format: "Conversational",
    hook: "Unpopular SEO opinion: Internal linking beats publishing 5x more posts.",
    preview: "Short punchy takeaway engineered to spark replies from founders.",
    cta: "How many internal links do you add per post?",
  },
  {
    name: "Newsletter",
    format: "Weekly Digest",
    hook: "Subject: How to make Google & AI Search cite your articles first",
    preview: "Subject line A/B variants + executive summary + primary article CTA.",
    cta: "Read the 4-minute playbook ->",
  },
];

const NEWSLETTER_SUBJECTS = [
  "How to make Google & AI Search cite your articles first",
  "The 168-URL internal linking blueprint (zero cannibalization)",
  "4 E-E-A-T signals every 2026 article needs before publishing",
];

const ONPAGE_CHECKS = [
  { item: "Single H1 + Clean H2/H3 Hierarchy", status: "Pass", score: "100%" },
  { item: "50-Word AEO Direct Answer Opening", status: "Pass", score: "98%" },
  { item: "JSON-LD Article + FAQPage Schema", status: "Pass", score: "96%" },
  { item: "Contextual Sitemap Internal Links (8/8)", status: "Pass", score: "95%" },
  { item: "Missing 2 Secondary NLP Entities", status: "1-Click Fix", score: "88%" },
];

const TECHNICAL_BOTS = [
  { bot: "Googlebot", access: "Allowed", sitemap: "Indexed", status: "Healthy" },
  { bot: "GPTBot / OAI-SearchBot", access: "Allowed", sitemap: "Verified", status: "Healthy" },
  { bot: "PerplexityBot", access: "Allowed", sitemap: "Verified", status: "Healthy" },
  { bot: "ClaudeBot", access: "Allowed", sitemap: "Verified", status: "Healthy" },
];

const OFFPAGE_TARGETS = [
  {
    asset: "2026 AI Search Citation Benchmark Study",
    type: "Original Data Asset",
    targets: "14 SaaS & SEO newsletters",
    authority: "DR 72+ avg",
  },
  {
    asset: "Interactive E-E-A-T Content Score Calculator",
    type: "Free Linkable Tool",
    targets: "22 agency resource pages",
    authority: "DR 65+ avg",
  },
  {
    asset: "Schema Markup & llms.txt Quick-Reference Matrix",
    type: "Visual Cheat Sheet",
    targets: "18 developer & SEO blogs",
    authority: "DR 68+ avg",
  },
];

const PLANNER_SLOTS = [
  { day: "Mon 15", title: "Google AI Overviews Ranking Signals", status: "Ready", channel: "Blog + 10 Social" },
  { day: "Wed 17", title: "Internal Linking Automation Guide", status: "Drafting", channel: "Blog + Digest" },
  { day: "Fri 19", title: "Core Web Vitals INP Deep Dive", status: "Scheduled", channel: "Blog + Video" },
  { day: "Mon 22", title: "Topic Cluster Cannibalization Audit", status: "Queued", channel: "Blog + Carousel" },
];

const PROMPT_PACKS = [
  {
    category: "AEO & GEO",
    count: "91 prompts",
    sample: "Audit this draft for Google AI Overviews citation readiness and rewrite the top 3 H2 openings as 45-word direct answers.",
  },
  {
    category: "Keyword Strategy",
    count: "100 prompts",
    sample: "Cluster these 40 search queries into pillar-and-spoke groups with zero keyword cannibalization against our synced sitemap.",
  },
  {
    category: "Technical SEO",
    count: "84 prompts",
    sample: "Generate a valid JSON-LD @graph combining SoftwareApplication, BreadcrumbList, and FAQPage for this landing page.",
  },
  {
    category: "Social & Video",
    count: "95 prompts",
    sample: "Repurpose this 2,200-word guide into a 7-slide Instagram carousel, a LinkedIn teardown, and a 60-second YouTube Short script.",
  },
];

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
  const [subjectIndex, setSubjectIndex] = useState(0);
  const [onPagePatched, setOnPagePatched] = useState(false);
  const [activePromptCat, setActivePromptCat] = useState(PROMPT_PACKS[0].category);

  // Subtle 3D tilt driven by CSS custom properties (--hero-px, --hero-py)
  // so cursor parallax stays GPU-composited with zero React re-renders.
  const transformStyle = motionAllowed
    ? "perspective(1550px) rotateX(calc(13.5deg - var(--hero-py, 0) * 2deg)) rotateY(calc(-6.5deg + var(--hero-px, 0) * 2.2deg)) rotateZ(calc(-1.1deg + var(--hero-px, 0) * 0.35deg)) translate3d(calc(var(--hero-px, 0) * -5px), calc(var(--hero-py, 0) * -5px), 0) scale(0.955)"
    : "perspective(1550px) rotateX(13.5deg) rotateY(-6.5deg) rotateZ(-1.1deg) translate3d(0px, 0px, 0) scale(0.955)";

  const currentBatch = KEYWORD_BATCHES[batchIndex % KEYWORD_BATCHES.length];
  const visibleKeywords =
    intentFilter === "All"
      ? currentBatch
      : currentBatch.filter((row) => row.intent === intentFilter);
  const currentWriterMode =
    WRITER_MODES.find((m) => m.id === activeWriterMode) || WRITER_MODES[0];
  const currentSocial =
    SOCIAL_CHANNELS.find((c) => c.name === activeChannel) || SOCIAL_CHANNELS[0];
  const currentPrompt =
    PROMPT_PACKS.find((p) => p.category === activePromptCat) || PROMPT_PACKS[0];
  const activeTabLabel =
    SIDEBAR_ITEMS.find((item) => item.id === activeTab)?.label || "Studio Workspace";

  return (
    <div
      className="pointer-events-auto absolute inset-x-0 top-4 bottom-4 z-[1] overflow-hidden select-none sm:top-6 sm:bottom-6"
      style={{ contain: "layout style paint" }}
    >
      <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-center px-3 sm:px-6">
        <div
          className="relative w-full max-w-[1280px] opacity-[0.38] transition-[transform,opacity] duration-300 ease-out will-change-transform hover:opacity-[0.52] dark:opacity-[0.40] dark:hover:opacity-[0.56] motion-reduce:transition-none"
          style={{
            transform: transformStyle,
            transformOrigin: "center center",
            transformStyle: "preserve-3d",
          }}
        >
          {/* Grounded 3D Bevel & Contact Shadow (Complete Bottom Edge Visible) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-1.5 top-4 -bottom-4 rounded-[24px] bg-slate-900/18 blur-[16px] dark:bg-black/75"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0.5 top-2 -bottom-2 rounded-[20px] border border-slate-300/80 bg-slate-200/80 dark:border-slate-700/80 dark:bg-[#0D1629]"
          />

          {/* Main Interactive 3D Studio Frame (Complete Rounded Border) */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-300/95 bg-white text-slate-900 shadow-[0_24px_54px_-16px_rgba(15,23,42,0.22),0_1px_0_0_rgba(255,255,255,0.95)_inset] dark:border-slate-700/95 dark:bg-[#0B1221] dark:text-slate-100 dark:shadow-[0_32px_80px_-18px_rgba(0,0,0,0.85),0_1px_0_0_rgba(148,163,184,0.16)_inset]">
            {/* Studio Top Bar */}
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2 dark:border-slate-800 dark:bg-[#0D1526]">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400/85" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/85" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/85" />
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("overview")}
                  className="flex items-center gap-2 rounded-md px-1.5 py-0.5 text-[11px] font-bold text-slate-800 transition-colors hover:bg-slate-200/70 dark:text-slate-200 dark:hover:bg-slate-800/80"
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
                <span className="hidden rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 sm:inline-flex dark:text-emerald-300">
                  168 URLs synced
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("prompts")}
                  className={`hidden items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] font-semibold transition-colors sm:inline-flex ${
                    activeTab === "prompts"
                      ? "border-slate-300 bg-slate-200/80 text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  <Sparkles className="h-3 w-3 text-[#5271FF]" />
                  DoIt AI
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("writer")}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#5271FF] px-2.5 py-1 text-[10px] font-semibold text-white transition-colors hover:bg-[#4361EE]"
                >
                  Write Article
                </button>
              </div>
            </div>

            {/* Studio Body: Left Interactive Sidebar + Dynamic Right Workspace */}
            <div className="grid grid-cols-12">
              {/* Left Studio Sidebar */}
              <aside className="col-span-3 hidden border-r border-slate-200 bg-slate-50/90 p-2.5 lg:block xl:col-span-2 dark:border-slate-800/90 dark:bg-[#0A101E]">
                <button
                  type="button"
                  onClick={() => setActiveTab("overview")}
                  className="w-full rounded-lg border border-slate-200/90 bg-white p-2 text-left transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111A2E] dark:hover:bg-slate-800/70"
                >
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#5271FF]/15 text-[10px] font-extrabold text-[#4361EE] dark:text-[#93B4FF]">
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

                <div className="mt-2.5 space-y-0.5">
                  {SIDEBAR_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveTab(item.id)}
                        className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[11px] font-medium transition-colors ${
                          isActive
                            ? "bg-slate-200/85 font-semibold text-slate-900 dark:bg-slate-800/90 dark:text-white"
                            : "text-slate-600 hover:bg-slate-200/50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-100"
                        }`}
                      >
                        <Icon
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isActive ? "text-[#5271FF] dark:text-[#8CA3FF]" : "opacity-75"
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </aside>

              {/* Right Main Studio Canvas (Switches Full View per Active Tab) */}
              <div className="col-span-12 flex flex-col justify-between space-y-3 p-3.5 lg:col-span-9 xl:col-span-10">
                {/* Compact Top KPI Row */}
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <button
                    type="button"
                    onClick={() => setActiveTab("overview")}
                    className={`rounded-lg border p-2.5 text-left transition-colors ${
                      activeTab === "overview"
                        ? "border-slate-400 bg-slate-100 dark:border-slate-600 dark:bg-slate-800/90"
                        : "border-slate-200 bg-slate-50/90 hover:bg-slate-100/80 dark:border-slate-800 dark:bg-[#111A2E]/90 dark:hover:bg-slate-800/60"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-medium text-slate-500 dark:text-slate-400">
                      <span>Brand DNA &amp; Sitemap</span>
                      <Globe className="h-3.5 w-3.5 text-[#5271FF]" />
                    </div>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="text-base font-extrabold text-slate-900 dark:text-white">
                        168 URLs
                      </span>
                      <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                        Synced
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("keywords")}
                    className={`rounded-lg border p-2.5 text-left transition-colors ${
                      activeTab === "keywords"
                        ? "border-slate-400 bg-slate-100 dark:border-slate-600 dark:bg-slate-800/90"
                        : "border-slate-200 bg-slate-50/90 hover:bg-slate-100/80 dark:border-slate-800 dark:bg-[#111A2E]/90 dark:hover:bg-slate-800/60"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-medium text-slate-500 dark:text-slate-400">
                      <span>Keyword Clusters</span>
                      <KeyRound className="h-3.5 w-3.5 text-[#5271FF]" />
                    </div>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="text-base font-extrabold text-slate-900 dark:text-white">
                        70 Net-New
                      </span>
                      <span className="text-[10px] font-semibold text-[#4361EE] dark:text-[#8CA3FF]">
                        Batch {batchIndex + 1}/3
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("writer")}
                    className={`rounded-lg border p-2.5 text-left transition-colors ${
                      activeTab === "writer"
                        ? "border-slate-400 bg-slate-100 dark:border-slate-600 dark:bg-slate-800/90"
                        : "border-slate-200 bg-slate-50/90 hover:bg-slate-100/80 dark:border-slate-800 dark:bg-[#111A2E]/90 dark:hover:bg-slate-800/60"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-medium text-slate-500 dark:text-slate-400">
                      <span>E-E-A-T Content Score</span>
                      <BarChart3 className="h-3.5 w-3.5 text-emerald-500" />
                    </div>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="text-base font-extrabold text-slate-900 dark:text-white">
                        94 / 100
                      </span>
                      <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                        Verified
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("social")}
                    className={`rounded-lg border p-2.5 text-left transition-colors ${
                      activeTab === "social" || activeTab === "newsletter"
                        ? "border-slate-400 bg-slate-100 dark:border-slate-600 dark:bg-slate-800/90"
                        : "border-slate-200 bg-slate-50/90 hover:bg-slate-100/80 dark:border-slate-800 dark:bg-[#111A2E]/90 dark:hover:bg-slate-800/60"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-medium text-slate-500 dark:text-slate-400">
                      <span>Social &amp; Video Studio</span>
                      <Share2 className="h-3.5 w-3.5 text-sky-500" />
                    </div>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="text-base font-extrabold text-slate-900 dark:text-white">
                        10 Channels
                      </span>
                      <span className="text-[10px] font-semibold text-sky-600 dark:text-sky-400">
                        Ready
                      </span>
                    </div>
                  </button>
                </div>

                {/* DYNAMIC WORKSPACE BODY — Switches Fully Based on Selected Sidebar Tab */}
                {activeTab === "keywords" && (
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-7 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
                        <div>
                          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                            <span>Keyword Research &amp; Topic Clusters</span>
                            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9px] font-semibold text-emerald-700 dark:text-emerald-300">
                              Zero Cannibalization
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">
                            Checked against 168 synced sitemap URLs
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setBatchIndex((prev) => (prev + 1) % KEYWORD_BATCHES.length);
                            setIntentFilter("All");
                          }}
                          className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                        >
                          + Generate AI Ideas
                        </button>
                      </div>

                      <div className="mb-2 flex flex-wrap gap-1.5">
                        {["All", "Informational", "Comparison", "Commercial"].map((intent) => (
                          <button
                            key={intent}
                            type="button"
                            onClick={() => setIntentFilter(intent)}
                            className={`rounded-md px-2 py-0.5 text-[9px] font-semibold transition-colors ${
                              intentFilter === intent
                                ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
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
                            className="flex items-center justify-between gap-2 py-1.5 text-[11px]"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="truncate font-semibold text-slate-800 dark:text-slate-100">
                                {row.keyword}
                              </div>
                              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                                {row.cluster} · {row.kd}
                              </div>
                            </div>
                            <span className="hidden rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[9px] font-medium text-slate-600 sm:inline-flex dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                              {row.intent}
                            </span>
                            <button
                              type="button"
                              onClick={() => setActiveTab("writer")}
                              className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[9px] font-semibold text-[#4361EE] transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-[#93B4FF] dark:hover:bg-slate-700"
                            >
                              Draft →
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          E-E-A-T Readiness Preview
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          94 / 100
                        </span>
                      </div>
                      <div className="mt-2.5 space-y-2">
                        {EEAT_BARS.map((bar) => (
                          <div key={bar.label}>
                            <div className="flex items-center justify-between text-[10px] font-medium text-slate-600 dark:text-slate-300">
                              <span>{bar.label}</span>
                              <span>{bar.score}%</span>
                            </div>
                            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                              <div
                                className="h-full rounded-full bg-[#5271FF]"
                                style={{ width: bar.width }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 rounded-lg border border-slate-200 bg-white p-2 text-[10px] text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
                        <span className="font-semibold text-slate-800 dark:text-white">
                          Sitemap Lock Active:
                        </span>{" "}
                        New keyword briefs automatically link to 6–8 verified URLs without repeating existing slugs.
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "overview" && (
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-7 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="flex items-center justify-between pb-2">
                        <div>
                          <div className="text-xs font-bold text-slate-900 dark:text-white">
                            Overview &amp; Brand DNA Profile
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">
                            Shared automatically across Writer, SEO Workbenches &amp; Social Studio
                          </div>
                        </div>
                        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9px] font-semibold text-emerald-700 dark:text-emerald-300">
                          Brand DNA 100%
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[10px]">
                        <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900/70">
                          <div className="font-semibold text-slate-500 dark:text-slate-400">Editorial Voice</div>
                          <div className="mt-0.5 font-bold text-slate-900 dark:text-white">
                            Direct, Evidence-Backed, Practitioner
                          </div>
                        </div>
                        <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900/70">
                          <div className="font-semibold text-slate-500 dark:text-slate-400">Target Audience ICP</div>
                          <div className="mt-0.5 font-bold text-slate-900 dark:text-white">
                            Founders, SEO Leads &amp; Content Teams
                          </div>
                        </div>
                        <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900/70">
                          <div className="font-semibold text-slate-500 dark:text-slate-400">Live XML Sitemap</div>
                          <div className="mt-0.5 font-bold text-slate-900 dark:text-white">
                            168 Indexed URLs · 12 Pillar Hubs
                          </div>
                        </div>
                        <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900/70">
                          <div className="font-semibold text-slate-500 dark:text-slate-400">Author Authority</div>
                          <div className="mt-0.5 font-bold text-slate-900 dark:text-white">
                            Verified Bio + SameAs Entity Graph
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        Site Health Snapshot
                      </div>
                      <div className="mt-2.5 space-y-2 text-[10px]">
                        {[
                          ["On-Page E-E-A-T Average", "94 / 100"],
                          ["Core Web Vitals (LCP / INP)", "1.2s / 64ms"],
                          ["AI Search Crawler Access", "4 / 4 Allowed"],
                          ["Orphan Pages Detected", "0 Pages"],
                        ].map(([label, val]) => (
                          <div
                            key={label}
                            className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-900/70"
                          >
                            <span className="text-slate-600 dark:text-slate-300">{label}</span>
                            <span className="font-bold text-slate-900 dark:text-white">{val}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "writer" && (
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-7 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="flex items-center justify-between pb-2">
                        <div>
                          <div className="text-xs font-bold text-slate-900 dark:text-white">
                            E-E-A-T Content Writer Studio
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">
                            Active Draft: Google AI Overviews Ranking Signals (2,480 words)
                          </div>
                        </div>
                        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9px] font-semibold text-emerald-700 dark:text-emerald-300">
                          94 / 100 Score
                        </span>
                      </div>

                      <div className="space-y-1.5 rounded-lg border border-slate-200 bg-white p-2.5 text-[10px] dark:border-slate-800 dark:bg-slate-900/75">
                        <div className="font-bold text-slate-900 dark:text-white">
                          H1: How to Structure Long-Form Articles for Google E-E-A-T &amp; AI Search
                        </div>
                        <div className="text-slate-600 dark:text-slate-300">
                          Direct 45-word answer block verified with 2 primary source citations and 1 contextual internal link to <span className="font-semibold text-[#4361EE] dark:text-[#8CA3FF]">/tools/eeat-content-auditor</span>.
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {WRITER_MODES.map((mode) => (
                            <button
                              key={mode.id}
                              type="button"
                              onClick={() => setActiveWriterMode(mode.id)}
                              className={`rounded-md px-2 py-0.5 text-[9px] font-semibold transition-colors ${
                                activeWriterMode === mode.id
                                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                                  : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                              }`}
                            >
                              {mode.label}
                            </button>
                          ))}
                        </div>
                        <div className="mt-1.5 rounded-md border border-slate-200/80 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-950/60">
                          <div className="font-semibold text-slate-800 dark:text-slate-100">
                            {currentWriterMode.headline}
                          </div>
                          <div className="text-slate-500 dark:text-slate-400">
                            {currentWriterMode.detail}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        Live 4-Pillar E-E-A-T Breakdown
                      </div>
                      <div className="mt-2.5 space-y-2">
                        {EEAT_BARS.map((bar) => (
                          <div key={bar.label}>
                            <div className="flex items-center justify-between text-[10px] font-medium text-slate-600 dark:text-slate-300">
                              <span>{bar.label}</span>
                              <span>{bar.score}%</span>
                            </div>
                            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                              <div
                                className="h-full rounded-full bg-[#5271FF]"
                                style={{ width: bar.width }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] dark:border-slate-800 dark:bg-slate-900/70">
                        <span className="text-slate-600 dark:text-slate-300">Export Formats</span>
                        <span className="font-semibold text-slate-900 dark:text-white">HTML · MD · DOCX · PDF</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "social" && (
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-7 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="flex items-center justify-between pb-2">
                        <div>
                          <div className="text-xs font-bold text-slate-900 dark:text-white">
                            10-Channel Social &amp; Video Studio
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">
                            Click any channel to preview its native post format
                          </div>
                        </div>
                        <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[9px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          {currentSocial.format}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {SOCIAL_CHANNELS.map((channel) => (
                          <button
                            key={channel.name}
                            type="button"
                            onClick={() => setActiveChannel(channel.name)}
                            className={`rounded-md border px-2 py-1 text-[10px] font-medium transition-colors ${
                              activeChannel === channel.name
                                ? "border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                            }`}
                          >
                            {channel.name}
                          </button>
                        ))}
                      </div>

                      <div className="mt-2.5 rounded-lg border border-slate-200 bg-white p-2.5 text-[10px] dark:border-slate-800 dark:bg-slate-900/75">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {currentSocial.name} · {currentSocial.format}
                        </div>
                        <div className="mt-1 font-medium text-slate-800 dark:text-slate-200">
                          &ldquo;{currentSocial.hook}&rdquo;
                        </div>
                        <div className="mt-1 text-slate-500 dark:text-slate-400">
                          {currentSocial.preview}
                        </div>
                      </div>
                    </div>

                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        Distribution Checklist
                      </div>
                      <div className="mt-2 space-y-1.5 text-[10px]">
                        <div className="rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900/70">
                          <div className="font-semibold text-slate-800 dark:text-white">CTA Line</div>
                          <div className="text-slate-500 dark:text-slate-400">{currentSocial.cta}</div>
                        </div>
                        <div className="rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900/70">
                          <div className="font-semibold text-slate-800 dark:text-white">Visual Assets</div>
                          <div className="text-slate-500 dark:text-slate-400">
                            4:5 Carousel + 2:3 Pin + 16:9 Thumbnail synced to Brand DNA
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "newsletter" && (
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-7 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="flex items-center justify-between pb-2">
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          Email Newsletter Studio
                        </div>
                        <button
                          type="button"
                          onClick={() => setSubjectIndex((i) => (i + 1) % NEWSLETTER_SUBJECTS.length)}
                          className="rounded-md border border-slate-300 bg-white px-2 py-0.5 text-[9px] font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          Cycle Subject A/B ({subjectIndex + 1}/3)
                        </button>
                      </div>
                      <div className="rounded-lg border border-slate-200 bg-white p-2.5 text-[10px] dark:border-slate-800 dark:bg-slate-900/75">
                        <div className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">
                          Subject Line
                        </div>
                        <div className="mt-0.5 font-bold text-slate-900 dark:text-white">
                          {NEWSLETTER_SUBJECTS[subjectIndex]}
                        </div>
                        <div className="mt-2 border-t border-slate-100 pt-2 text-slate-600 dark:border-slate-800 dark:text-slate-300">
                          Executive 3-bullet summary, key E-E-A-T takeaway, and direct link back to your newly published guide — ready for Beehiiv, ConvertKit, or Substack.
                        </div>
                      </div>
                    </div>

                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        Edition Readiness
                      </div>
                      <div className="mt-2 space-y-1.5 text-[10px]">
                        {[
                          ["Subject Line Length", "48 chars (Optimal)"],
                          ["Preheader Snippet", "Generated"],
                          ["HTML / Markdown Export", "1-Click Ready"],
                        ].map(([k, v]) => (
                          <div
                            key={k}
                            className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-900/70"
                          >
                            <span className="text-slate-600 dark:text-slate-300">{k}</span>
                            <span className="font-semibold text-slate-900 dark:text-white">{v}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "onpage" && (
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="flex items-center justify-between pb-2">
                        <div>
                          <div className="text-xs font-bold text-slate-900 dark:text-white">
                            On-Page SEO &amp; AEO Workbench
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">
                            Live DOM, heading structure, entity coverage &amp; schema inspection
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setOnPagePatched((p) => !p)}
                          className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                        >
                          {onPagePatched ? "Patched (99/100)" : "Apply 1-Click Fix"}
                        </button>
                      </div>
                      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {ONPAGE_CHECKS.map((chk) => (
                          <div
                            key={chk.item}
                            className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] dark:border-slate-800 dark:bg-slate-900/70"
                          >
                            <span className="truncate font-medium text-slate-700 dark:text-slate-200">
                              {chk.item}
                            </span>
                            <span className="ml-2 shrink-0 font-bold text-emerald-600 dark:text-emerald-400">
                              {chk.status === "1-Click Fix" && onPagePatched ? "Fixed" : chk.score}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "technical" && (
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          Core Web Vitals
                        </span>
                        <Wrench className="h-3.5 w-3.5 text-[#5271FF]" />
                      </div>
                      <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
                        {[
                          ["LCP", "1.2s"],
                          ["INP", "64ms"],
                          ["CLS", "0.01"],
                        ].map(([metric, val]) => (
                          <div
                            key={metric}
                            className="rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900/75"
                          >
                            <div className="text-[9px] text-slate-500 dark:text-slate-400">{metric}</div>
                            <div className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                              {val}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-7 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        Search &amp; AI Crawler Access (robots.txt &amp; llms.txt)
                      </div>
                      <div className="mt-2 divide-y divide-slate-200/80 rounded-lg border border-slate-200 bg-white px-2.5 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/75">
                        {TECHNICAL_BOTS.map((row) => (
                          <div
                            key={row.bot}
                            className="flex items-center justify-between py-1.5 text-[10px]"
                          >
                            <span className="font-semibold text-slate-800 dark:text-slate-100">
                              {row.bot}
                            </span>
                            <span className="text-slate-500 dark:text-slate-400">{row.sitemap}</span>
                            <span className="font-bold text-emerald-600 dark:text-emerald-400">
                              {row.access}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "offpage" && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50/85 p-3 dark:border-slate-800 dark:bg-[#111A2E]/85">
                    <div className="flex items-center justify-between pb-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                        <Link2 className="h-3.5 w-3.5 text-[#5271FF]" />
                        <span>Off-Page SEO &amp; Linkable Asset Engine</span>
                      </div>
                      <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                        54 Verified Targets
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {OFFPAGE_TARGETS.map((item) => (
                        <div
                          key={item.asset}
                          className="rounded-lg border border-slate-200 bg-white p-2.5 text-[10px] dark:border-slate-800 dark:bg-slate-900/75"
                        >
                          <div className="text-[9px] font-semibold text-[#4361EE] dark:text-[#8CA3FF]">
                            {item.type}
                          </div>
                          <div className="mt-0.5 font-bold text-slate-900 dark:text-white">
                            {item.asset}
                          </div>
                          <div className="mt-1 text-slate-500 dark:text-slate-400">
                            {item.targets} · {item.authority}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === "planner" && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50/85 p-3 dark:border-slate-800 dark:bg-[#111A2E]/85">
                    <div className="flex items-center justify-between pb-2">
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        Editorial Planner &amp; Authority Auto-Space Queue
                      </div>
                      <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                        December 2026
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {PLANNER_SLOTS.map((slot) => (
                        <div
                          key={slot.day}
                          className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[10px] dark:border-slate-800 dark:bg-slate-900/75"
                        >
                          <div className="min-w-0 pr-2">
                            <div className="font-bold text-slate-900 dark:text-white">
                              {slot.day} · {slot.title}
                            </div>
                            <div className="text-slate-500 dark:text-slate-400">{slot.channel}</div>
                          </div>
                          <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-[9px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                            {slot.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === "prompts" && (
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-7 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="flex items-center justify-between pb-2">
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          Prompt Vault &amp; DoIt AI Strategist
                        </div>
                        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                          {currentPrompt.count}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {PROMPT_PACKS.map((pack) => (
                          <button
                            key={pack.category}
                            type="button"
                            onClick={() => setActivePromptCat(pack.category)}
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-medium transition-colors ${
                              activePromptCat === pack.category
                                ? "border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                            }`}
                          >
                            {pack.category}
                          </button>
                        ))}
                      </div>
                      <div className="mt-2 rounded-lg border border-slate-200 bg-white p-2.5 text-[10px] leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900/75 dark:text-slate-200">
                        {currentPrompt.sample}
                      </div>
                    </div>

                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                        <Bot className="h-3.5 w-3.5 text-[#5271FF]" />
                        <span>DoIt AI Copilot</span>
                      </div>
                      <div className="mt-2 rounded-lg border border-slate-200 bg-white p-2.5 text-[10px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/75 dark:text-slate-300">
                        3 striking-distance articles are ready for internal link reinforcement and a 10-channel social pack based on your Brand DNA.
                      </div>
                    </div>
                  </div>
                )}

                {/* Bottom Studio Status Footer (Cleanly Framed Inside Rounded Container) */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/90 px-3 py-2 text-[10px] dark:border-slate-800 dark:bg-[#111A2E]/90">
                  <div className="flex items-center gap-2 font-medium text-slate-600 dark:text-slate-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span>
                      Active Module:{" "}
                      <strong className="text-slate-900 dark:text-white">{activeTabLabel}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {(["keywords", "writer", "social", "technical", "prompts"] as StudioTabId[]).map(
                      (tabId) => (
                        <button
                          key={tabId}
                          type="button"
                          onClick={() => setActiveTab(tabId)}
                          className={`rounded-md px-2 py-0.5 text-[9px] font-semibold capitalize transition-colors ${
                            activeTab === tabId
                              ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                              : "text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                          }`}
                        >
                          {tabId}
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
