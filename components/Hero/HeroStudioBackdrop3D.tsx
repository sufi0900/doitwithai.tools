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

interface KpiCard {
  label: string;
  value: string;
  badge: string;
  accent: "emerald" | "brand" | "sky";
  icon: typeof KeyRound;
  targetTab?: StudioTabId;
}

const SIDEBAR_ITEMS: Array<{
  id: StudioTabId;
  label: string;
  shortLabel: string;
  icon: typeof KeyRound;
}> = [
  { id: "keywords", label: "Keyword Research", shortLabel: "Keywords", icon: KeyRound },
  { id: "overview", label: "Overview & Brand DNA", shortLabel: "Overview", icon: LayoutDashboard },
  { id: "writer", label: "Content Writer", shortLabel: "Writer", icon: FilePenLine },
  { id: "social", label: "Social & Video Studio", shortLabel: "Social", icon: Share2 },
  { id: "newsletter", label: "Email Newsletter", shortLabel: "Newsletter", icon: Mail },
  { id: "onpage", label: "On-Page SEO", shortLabel: "On-Page", icon: Search },
  { id: "technical", label: "Technical SEO", shortLabel: "Technical", icon: ShieldCheck },
  { id: "offpage", label: "Off-Page SEO", shortLabel: "Off-Page", icon: Globe },
  { id: "planner", label: "Editorial Planner", shortLabel: "Planner", icon: Calendar },
  { id: "prompts", label: "Prompts & DoIt AI", shortLabel: "DoIt AI", icon: Bot },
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

const WRITER_ACTIONS = [
  { id: "table", label: "Add Comparison Table", result: "4-column matrix inserted under H2 #3" },
  { id: "aeo", label: "Tighten AEO Answer", result: "Opening summary locked to 44 words" },
  { id: "faq", label: "Inject FAQ Schema", result: "5 PAA questions synced to JSON-LD" },
];

const BRAND_TONES = [
  {
    id: "practitioner",
    label: "Practitioner",
    sample: "Lead with concrete benchmarks, exact sitemap links, and zero generic filler.",
  },
  {
    id: "executive",
    label: "Executive",
    sample: "Concise ROI framing, strategic trade-offs, and crisp decision tables for leaders.",
  },
  {
    id: "conversational",
    label: "Conversational",
    sample: "Warm, peer-level walkthroughs that break down technical SEO without jargon.",
  },
];

const SOCIAL_CHANNELS = [
  {
    name: "Instagram 4:5",
    format: "7-Slide Carousel",
    hook: "Stop publishing generic AI drafts that Google ignores.",
    preview: "Hook slide + 5 E-E-A-T checklist frames + save-worthy CTA slide.",
    cta: "Save this checklist before publishing your next post.",
  },
  {
    name: "LinkedIn",
    format: "Authority Post",
    hook: "Most AI blogs stall because they skip live sitemap context.",
    preview: "Executive teardown with 3 concrete metrics and clean spacing.",
    cta: "Comment 'AUDIT' for our full 36-point on-page checklist.",
  },
  {
    name: "YouTube",
    format: "Script & Chapters",
    hook: "0:00 — Why 90% of AI articles stall on page 3 (and the 4-step fix).",
    preview: "60s Shorts hook + 8-minute walkthrough outline & pinned comment.",
    cta: "Full written breakdown linked in the pinned comment.",
  },
  {
    name: "X Thread",
    format: "6-Post Thread",
    hook: "1/ We audited 168 pages for Google AI Overviews. What got cited:",
    preview: "Contrarian opening insight + numbered playbook + article link.",
    cta: "Bookmark thread 1/6 and steal the schema template below.",
  },
  {
    name: "Pinterest 2:3",
    format: "Infographic Pin",
    hook: "2026 E-E-A-T SEO Content Checklist (Free Visual Guide)",
    preview: "Vertical 2:3 SEO checklist pin with keyword-rich description.",
    cta: "Click through to download the interactive checklist.",
  },
  {
    name: "TikTok 9:16",
    format: "Short Script",
    hook: "3-second visual hook: Watch an outline turn into a cited draft.",
    preview: "3-second visual pattern interrupt + rapid-fire 3-step demo.",
    cta: "Try the workflow free — link in bio.",
  },
  {
    name: "Threads",
    format: "Conversational",
    hook: "Internal linking beats publishing 5x more unlinked posts.",
    preview: "Short punchy takeaway built to spark replies from founders.",
    cta: "How many internal links do you add per new guide?",
  },
  {
    name: "Newsletter",
    format: "Weekly Digest",
    hook: "Subject: How to make Google & AI Search cite your articles first",
    preview: "Subject line A/B variants + executive summary + primary CTA.",
    cta: "Read the full 2,480-word breakdown inside.",
  },
];

const NEWSLETTER_SUBJECTS = [
  {
    subject: "How to make Google & AI Search cite your articles first",
    openRate: "44.8%",
    angle: "Curiosity + Authority",
  },
  {
    subject: "The 168-URL internal linking blueprint (zero cannibalization)",
    openRate: "46.2%",
    angle: "Specific Proof",
  },
  {
    subject: "4 E-E-A-T signals every 2026 article needs before publishing",
    openRate: "43.5%",
    angle: "Checklist Hook",
  },
];

const ESP_TARGETS = ["Beehiiv", "ConvertKit", "Substack", "Clean HTML"];

const ONPAGE_CHECKS = [
  { id: "h1", item: "Single H1 + Clean H2/H3 Hierarchy", status: "Pass", score: "100%" },
  { id: "aeo", item: "50-Word AEO Direct Answer Opening", status: "Pass", score: "98%" },
  { id: "schema", item: "JSON-LD Article + FAQPage Schema", status: "Pass", score: "96%" },
  { id: "links", item: "Contextual Sitemap Internal Links (8/8)", status: "Pass", score: "95%" },
  { id: "nlp", item: "Missing 2 Secondary NLP Entities", status: "1-Click Fix", score: "88%" },
];

const TECHNICAL_BOTS = [
  { bot: "Googlebot", access: "Allowed", sitemap: "Indexed" },
  { bot: "GPTBot / OAI-SearchBot", access: "Allowed", sitemap: "Verified" },
  { bot: "PerplexityBot", access: "Allowed", sitemap: "Verified" },
  { bot: "ClaudeBot", access: "Allowed", sitemap: "Verified" },
];

const TECHNICAL_FILES: Record<string, { title: string; snippet: string }> = {
  "robots.txt": {
    title: "robots.txt (Edge Verified)",
    snippet: "User-agent: GPTBot / PerplexityBot / ClaudeBot → Allow: / · Sitemap: /sitemap.xml",
  },
  "llms.txt": {
    title: "llms.txt (AI Discovery Ready)",
    snippet: "Structured brand index with 12 pillar guides, 100+ free tools, and canonical URLs.",
  },
  "sitemap.xml": {
    title: "sitemap.xml (168 Live URLs)",
    snippet: "Zero 404s, zero redirect chains, lastmod timestamps synced on every deploy.",
  },
};

const OFFPAGE_TARGETS = [
  {
    id: "data",
    asset: "2026 AI Search Citation Benchmark",
    type: "Original Data Asset",
    targets: "14 SaaS & SEO newsletters · DR 72+",
    pitch: "Share exclusive 168-page AI Overviews dataset with embeddable chart credit.",
  },
  {
    id: "tool",
    asset: "Interactive E-E-A-T Score Calculator",
    type: "Free Linkable Tool",
    targets: "22 agency resource pages · DR 65+",
    pitch: "Offer free no-signup E-E-A-T audit widget for agency SEO resource hubs.",
  },
  {
    id: "sheet",
    asset: "Schema & llms.txt Quick Matrix",
    type: "Visual Cheat Sheet",
    targets: "18 developer & SEO blogs · DR 68+",
    pitch: "Provide copy-ready JSON-LD + llms.txt matrix for technical SEO roundups.",
  },
];

const PLANNER_SLOTS = [
  { day: "Mon 15", title: "Google AI Overviews Ranking Signals", status: "Ready", channel: "Blog + 10 Social" },
  { day: "Wed 17", title: "Internal Linking Automation Guide", status: "Drafting", channel: "Blog + Digest" },
  { day: "Fri 19", title: "Core Web Vitals INP Deep Dive", status: "Scheduled", channel: "Blog + Video" },
  { day: "Mon 22", title: "Topic Cluster Cannibalization Audit", status: "Ready", channel: "Blog + Carousel" },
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

const COPILOT_PLAYBOOKS = [
  {
    id: "striking",
    label: "Boost Striking-Distance",
    output: "3 posts ranking #6–#11 ready for 4 internal links + FAQ schema refresh (+31% est. clicks).",
  },
  {
    id: "cluster",
    label: "30-Day Cluster Plan",
    output: "12 net-new topics sequenced 3x/week with zero overlap against 168 synced URLs.",
  },
  {
    id: "launch",
    label: "10-Channel Launch Pack",
    output: "1 pillar article auto-expanded into Instagram, LinkedIn, YouTube, X, and Email Digest.",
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
  const [activeWriterAction, setActiveWriterAction] = useState("table");
  const [activeTone, setActiveTone] = useState("practitioner");
  const [activeChannel, setActiveChannel] = useState(SOCIAL_CHANNELS[0].name);
  const [intentFilter, setIntentFilter] = useState<string>("All");
  const [subjectIndex, setSubjectIndex] = useState(0);
  const [activeEsp, setActiveEsp] = useState(ESP_TARGETS[0]);
  const [onPagePatched, setOnPagePatched] = useState(false);
  const [activeTechFile, setActiveTechFile] = useState<string>("robots.txt");
  const [activeOffpageId, setActiveOffpageId] = useState(OFFPAGE_TARGETS[0].id);
  const [plannerFilter, setPlannerFilter] = useState<string>("All");
  const [activePromptCat, setActivePromptCat] = useState(PROMPT_PACKS[0].category);
  const [activeCopilotId, setActiveCopilotId] = useState(COPILOT_PLAYBOOKS[0].id);

  // Full-scale, immersive 3D perspective tilt driven by CSS variables (--hero-px, --hero-py)
  // so cursor parallax stays 100% GPU-composited with zero React re-renders.
  const transformStyle = motionAllowed
    ? "perspective(1500px) rotateX(calc(15.5deg - var(--hero-py, 0) * 2.2deg)) rotateY(calc(-7.5deg + var(--hero-px, 0) * 2.5deg)) rotateZ(calc(-1.3deg + var(--hero-px, 0) * 0.45deg)) translate3d(calc(var(--hero-px, 0) * -6px), calc(var(--hero-py, 0) * -6px), 0) scale(1.02)"
    : "perspective(1500px) rotateX(15.5deg) rotateY(-7.5deg) rotateZ(-1.3deg) translate3d(0px, 0px, 0) scale(1.02)";

  const currentBatch = KEYWORD_BATCHES[batchIndex % KEYWORD_BATCHES.length];
  const visibleKeywords =
    intentFilter === "All"
      ? currentBatch
      : currentBatch.filter((row) => row.intent === intentFilter);
  const currentWriterMode =
    WRITER_MODES.find((m) => m.id === activeWriterMode) || WRITER_MODES[0];
  const currentWriterAction =
    WRITER_ACTIONS.find((a) => a.id === activeWriterAction) || WRITER_ACTIONS[0];
  const currentTone =
    BRAND_TONES.find((t) => t.id === activeTone) || BRAND_TONES[0];
  const currentSocial =
    SOCIAL_CHANNELS.find((c) => c.name === activeChannel) || SOCIAL_CHANNELS[0];
  const currentNewsletter = NEWSLETTER_SUBJECTS[subjectIndex % NEWSLETTER_SUBJECTS.length];
  const currentTechFile = TECHNICAL_FILES[activeTechFile] || TECHNICAL_FILES["robots.txt"];
  const currentOffpage =
    OFFPAGE_TARGETS.find((o) => o.id === activeOffpageId) || OFFPAGE_TARGETS[0];
  const visiblePlannerSlots =
    plannerFilter === "All"
      ? PLANNER_SLOTS
      : PLANNER_SLOTS.filter((s) => s.status === plannerFilter);
  const currentPrompt =
    PROMPT_PACKS.find((p) => p.category === activePromptCat) || PROMPT_PACKS[0];
  const currentCopilot =
    COPILOT_PLAYBOOKS.find((c) => c.id === activeCopilotId) || COPILOT_PLAYBOOKS[0];
  const activeTabLabel =
    SIDEBAR_ITEMS.find((item) => item.id === activeTab)?.label || "Studio Workspace";

  // Dynamic Row 1 KPIs per active workspace module
  const kpiByTab: Record<StudioTabId, KpiCard[]> = {
    keywords: [
      { label: "Brand DNA & Sitemap", value: "168 URLs", badge: "Synced", accent: "emerald", icon: Globe, targetTab: "overview" },
      { label: "Keyword Clusters", value: "70 Net-New", badge: `Batch ${batchIndex + 1}/3`, accent: "brand", icon: KeyRound, targetTab: "keywords" },
      { label: "E-E-A-T Content Score", value: "94 / 100", badge: "Verified", accent: "emerald", icon: BarChart3, targetTab: "writer" },
      { label: "Social & Video Studio", value: "10 Channels", badge: "Ready", accent: "sky", icon: Share2, targetTab: "social" },
    ],
    overview: [
      { label: "Synced Sitemap", value: "168 URLs", badge: "Live", accent: "emerald", icon: Globe },
      { label: "Brand Voice Match", value: "98%", badge: currentTone.label, accent: "brand", icon: Sparkles },
      { label: "Topic Pillar Hubs", value: "12 Hubs", badge: "Mapped", accent: "sky", icon: LayoutDashboard },
      { label: "Published Guides", value: "42 Live", badge: "Indexed", accent: "emerald", icon: CheckCircle2 },
    ],
    writer: [
      { label: "Active Draft Length", value: "2,480 words", badge: "12 H2/H3s", accent: "brand", icon: FilePenLine },
      { label: "E-E-A-T Content Score", value: "94 / 100", badge: "Verified", accent: "emerald", icon: BarChart3 },
      { label: "Sitemap Internal Links", value: "8 / 8", badge: "Verified", accent: "sky", icon: Link2 },
      { label: "AI Visual Studio", value: "3 Assets", badge: "16:9 Ready", accent: "brand", icon: Sparkles },
    ],
    social: [
      { label: "Distribution Channels", value: "10 / 10", badge: "Synced", accent: "sky", icon: Share2 },
      { label: "Active Channel", value: currentSocial.name, badge: currentSocial.format, accent: "brand", icon: Sparkles },
      { label: "Carousel & Scripts", value: "7 Slides", badge: "Brand Blue", accent: "emerald", icon: FilePenLine },
      { label: "Repurpose Speed", value: "1 Click", badge: "Auto-Pack", accent: "sky", icon: Bot },
    ],
    newsletter: [
      { label: "Subject Variants", value: `Variant ${subjectIndex + 1}/3`, badge: "A/B Ready", accent: "brand", icon: Mail },
      { label: "Projected Open Rate", value: currentNewsletter.openRate, badge: currentNewsletter.angle, accent: "emerald", icon: BarChart3 },
      { label: "Estimated Read Time", value: "2 min", badge: "Scannable", accent: "sky", icon: CheckCircle2 },
      { label: "ESP Export Target", value: activeEsp, badge: "Clean HTML", accent: "brand", icon: Share2 },
    ],
    onpage: [
      { label: "On-Page SEO Score", value: onPagePatched ? "99 / 100" : "94 / 100", badge: onPagePatched ? "Patched" : "+5 Fix", accent: "emerald", icon: Search },
      { label: "AEO Direct Answer", value: "45 Words", badge: "Pass", accent: "emerald", icon: CheckCircle2 },
      { label: "Schema Markup", value: "Article + FAQ", badge: "Valid JSON", accent: "brand", icon: Wrench },
      { label: "NLP Entity Coverage", value: onPagePatched ? "26 / 26" : "24 / 26", badge: onPagePatched ? "Complete" : "2 Missing", accent: "sky", icon: BarChart3 },
    ],
    technical: [
      { label: "Largest Contentful Paint", value: "1.2s", badge: "Good", accent: "emerald", icon: ShieldCheck },
      { label: "Interaction to Next Paint", value: "64ms", badge: "Fast", accent: "emerald", icon: BarChart3 },
      { label: "Layout Shift (CLS)", value: "0.01", badge: "Stable", accent: "sky", icon: CheckCircle2 },
      { label: "AI Crawlers Allowed", value: "4 / 4 Bots", badge: "Verified", accent: "brand", icon: Bot },
    ],
    offpage: [
      { label: "Outreach Targets", value: "54 Sites", badge: "Qualified", accent: "brand", icon: Globe },
      { label: "Avg Domain Rating", value: "DR 69", badge: "High Auth", accent: "emerald", icon: BarChart3 },
      { label: "Linkable Assets", value: "3 Live", badge: "Active", accent: "sky", icon: Link2 },
      { label: "PR Pitch Angles", value: "6 Ready", badge: "Personalized", accent: "brand", icon: Mail },
    ],
    planner: [
      { label: "Monthly Cadence", value: "12 Posts", badge: "3x / Week", accent: "brand", icon: Calendar },
      { label: "Ready to Publish", value: "4 Drafts", badge: "Verified", accent: "emerald", icon: CheckCircle2 },
      { label: "Authority Auto-Space", value: "Active", badge: "Zero Overlap", accent: "sky", icon: Sparkles },
      { label: "Linked Social Packs", value: "120 Assets", badge: "Synced", accent: "brand", icon: Share2 },
    ],
    prompts: [
      { label: "Prompt Vault Library", value: "650+ Prompts", badge: "Curated", accent: "brand", icon: Bot },
      { label: "Active Category", value: currentPrompt.category, badge: currentPrompt.count, accent: "sky", icon: Sparkles },
      { label: "Brand DNA Context", value: "Injected", badge: "Auto-Sync", accent: "emerald", icon: Globe },
      { label: "Saved Playbooks", value: "18 Flows", badge: "1-Click Run", accent: "brand", icon: LayoutDashboard },
    ],
  };

  const activeKpis = kpiByTab[activeTab];

  const accentBadgeClass = (accent: KpiCard["accent"]) => {
    if (accent === "emerald") return "text-emerald-600 dark:text-emerald-400";
    if (accent === "sky") return "text-sky-600 dark:text-sky-400";
    return "text-[#4361EE] dark:text-[#8CA3FF]";
  };

  const accentIconClass = (accent: KpiCard["accent"]) => {
    if (accent === "emerald") return "text-emerald-500";
    if (accent === "sky") return "text-sky-500";
    return "text-[#5271FF]";
  };

  return (
    <div
      className="pointer-events-auto absolute inset-x-0 top-5 bottom-4 z-[1] overflow-hidden select-none sm:top-6 sm:bottom-5"
      style={{ contain: "layout style paint" }}
    >
      <div className="mx-auto flex h-full w-full max-w-[1480px] items-start justify-center px-3 pt-1 sm:px-6 sm:pt-2">
        <div
          className="relative w-full max-w-[1340px] opacity-[0.48] transition-[transform,opacity] duration-300 ease-out will-change-transform hover:opacity-[0.64] dark:opacity-[0.48] dark:hover:opacity-[0.64] motion-reduce:transition-none"
          style={{
            transform: transformStyle,
            transformOrigin: "center top",
            transformStyle: "preserve-3d",
          }}
        >
          {/* Multi-Layer 3D Depth Extrusion & Ground Contact Shadow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-2 top-5 -bottom-5 rounded-[28px] bg-gradient-to-b from-[#5271FF]/24 via-indigo-400/18 to-slate-900/24 blur-[14px] dark:from-[#5271FF]/32 dark:via-[#1E293B]/75 dark:to-black/85"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-1 top-2.5 -bottom-2.5 rounded-[22px] border border-[#5271FF]/25 bg-gradient-to-b from-[#5271FF]/18 via-indigo-300/18 to-slate-400/28 dark:border-[#5271FF]/30 dark:from-[#5271FF]/24 dark:via-[#1E293B]/70 dark:to-black/80"
          />

          {/* Main Interactive 3D Studio Shell Frame */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-300 bg-white/95 text-slate-900 shadow-[0_32px_70px_-18px_rgba(30,58,138,0.32),0_18px_36px_-12px_rgba(82,113,255,0.22),0_2px_0_0_rgba(255,255,255,0.9)_inset] dark:border-slate-700/90 dark:bg-[#0B1221]/95 dark:text-slate-100 dark:shadow-[0_46px_110px_-18px_rgba(0,0,0,0.88),0_0_65px_-16px_rgba(82,113,255,0.34),0_1px_0_0_rgba(148,163,184,0.18)_inset]">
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
                  className="flex items-center gap-2 rounded-md px-1.5 py-0.5 text-[11px] font-bold text-slate-800 transition-colors hover:bg-slate-200/70 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#5271FF] text-[9px] font-extrabold text-white">
                    DI
                  </span>
                  <span>Do It With AI Studio</span>
                  <span className="text-slate-400">/</span>
                  <span className="font-semibold text-[#4361EE] dark:text-[#8CA3FF]">
                    {activeTabLabel}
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
                  className={`hidden items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] font-semibold transition-colors sm:inline-flex ${
                    activeTab === "prompts"
                      ? "border-slate-300 bg-slate-200/80 text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-700/80"
                  }`}
                >
                  <Sparkles className="h-3 w-3 text-[#5271FF]" />
                  DoIt AI
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("writer")}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#5271FF] px-2.5 py-1 text-[10px] font-bold text-white shadow-sm transition-colors hover:bg-[#4361EE]"
                >
                  Write Article
                </button>
              </div>
            </div>

            {/* Studio Body: Left Interactive Sidebar + Full Dynamic Right Workspace */}
            <div className="grid grid-cols-12">
              {/* Left Studio Sidebar */}
              <aside className="col-span-3 hidden border-r border-slate-200 bg-slate-50/85 p-3 lg:block xl:col-span-2 dark:border-slate-800/90 dark:bg-[#0A101E]">
                <button
                  type="button"
                  onClick={() => setActiveTab("overview")}
                  className="w-full rounded-xl border border-slate-200/90 bg-white p-2.5 text-left transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111A2E] dark:hover:bg-slate-800/70"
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
                        doitwithai.tools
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
                        className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium transition-colors ${
                          isActive
                            ? "bg-slate-200/85 font-semibold text-slate-900 shadow-[inset_2px_0_0_#5271FF] dark:bg-slate-800/90 dark:text-white"
                            : "text-slate-600 hover:bg-slate-200/50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100"
                        }`}
                      >
                        <Icon
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isActive ? "text-[#5271FF] dark:text-[#8CA3FF]" : "opacity-80"
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </aside>

              {/* Main Studio Workspace Grid (All 3 Content Rows Morph Per Selected Tab) */}
              <div className="col-span-12 space-y-3 p-3.5 pb-4 lg:col-span-9 xl:col-span-10">
                {/* Row 1: 4 Dynamic KPI Cards for Active Module */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {activeKpis.map((kpi) => {
                    const KpiIcon = kpi.icon;
                    return (
                      <button
                        key={`${activeTab}-${kpi.label}`}
                        type="button"
                        onClick={() => {
                          if (kpi.targetTab) setActiveTab(kpi.targetTab);
                        }}
                        className="rounded-xl border border-slate-200 bg-slate-50/90 p-3 text-left transition-colors hover:bg-slate-100/80 dark:border-slate-800 dark:bg-[#111A2E]/90 dark:hover:bg-slate-800/60"
                      >
                        <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                          <span className="truncate">{kpi.label}</span>
                          <KpiIcon className={`h-3.5 w-3.5 shrink-0 ${accentIconClass(kpi.accent)}`} />
                        </div>
                        <div className="mt-1.5 flex items-baseline gap-2">
                          <span className="truncate text-lg font-extrabold text-slate-900 dark:text-white">
                            {kpi.value}
                          </span>
                          <span className={`truncate text-[10px] font-bold ${accentBadgeClass(kpi.accent)}`}>
                            {kpi.badge}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Row 2: Dynamic 12-Column Primary Workbench (Left 7 + Right 5 Both Morph Per Module) */}
                <div className="grid grid-cols-12 gap-3">
                  {/* Row 2 Left (7 cols) */}
                  <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3.5 md:col-span-7 dark:border-slate-800 dark:bg-[#111A2E]/85">
                    {activeTab === "keywords" && (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
                          <div>
                            <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900 dark:text-white">
                              <span>Keyword Research &amp; Topic Clusters</span>
                              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
                                70 Net-New
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">
                              Cannibalization-checked against 168 live sitemap URLs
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
                                <div className="truncate font-bold text-slate-800 dark:text-slate-100">
                                  {row.keyword}
                                </div>
                                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                                  {row.cluster} · {row.kd}
                                </div>
                              </div>
                              <span className="hidden rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[9px] font-semibold text-slate-600 sm:inline-flex dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                {row.intent}
                              </span>
                              <button
                                type="button"
                                onClick={() => setActiveTab("writer")}
                                className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[9px] font-semibold text-[#4361EE] transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-[#93B4FF] dark:hover:bg-slate-700"
                              >
                                {row.social}
                              </button>
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {activeTab === "overview" && (
                      <>
                        <div className="flex items-center justify-between pb-2.5">
                          <div>
                            <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                              Overview &amp; Brand DNA Profile
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">
                              Voice, audience ICP &amp; 168 sitemap URLs synced across every Studio tool
                            </div>
                          </div>
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
                            Brand DNA 100%
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2.5 text-[10px]">
                          {[
                            ["Editorial Voice", `${currentTone.label} · Evidence-Backed`],
                            ["Target Audience ICP", "Founders, SEO Leads & Agencies"],
                            ["Live XML Sitemap", "168 Indexed URLs · 12 Pillar Hubs"],
                            ["Author Entity Graph", "Verified Bio + SameAs Schema"],
                          ].map(([label, val]) => (
                            <div
                              key={label}
                              className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900/75"
                            >
                              <div className="font-semibold text-slate-500 dark:text-slate-400">
                                {label}
                              </div>
                              <div className="mt-0.5 font-bold text-slate-900 dark:text-white">
                                {val}
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {activeTab === "writer" && (
                      <>
                        <div className="flex items-center justify-between pb-2.5">
                          <div>
                            <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                              E-E-A-T Content Writer Canvas
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">
                              Draft: Google AI Overviews Ranking Signals (2,480 words)
                            </div>
                          </div>
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
                            94 / 100 E-E-A-T
                          </span>
                        </div>
                        <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3 text-[10px] dark:border-slate-800 dark:bg-slate-900/75">
                          <div className="font-bold text-slate-900 dark:text-white">
                            H1: How to Structure Long-Form Articles for Google E-E-A-T &amp; AI Search
                          </div>
                          <div className="leading-relaxed text-slate-600 dark:text-slate-300">
                            45-word AEO direct answer verified with 2 authoritative citations and contextual internal link to{" "}
                            <span className="font-semibold text-[#4361EE] dark:text-[#8CA3FF]">
                              /tools/eeat-content-auditor
                            </span>
                            .
                          </div>
                          <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-2 dark:border-slate-800">
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                              8 Sitemap Links
                            </span>
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                              3 AI Infographics
                            </span>
                            <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-700 dark:text-emerald-300">
                              {currentWriterAction.result}
                            </span>
                          </div>
                        </div>
                      </>
                    )}

                    {activeTab === "social" && (
                      <>
                        <div className="flex items-center justify-between pb-2">
                          <div>
                            <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                              10-Channel Social &amp; Video Studio
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">
                              Native format preview for {currentSocial.name}
                            </div>
                          </div>
                          <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[9px] font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                            {currentSocial.format}
                          </span>
                        </div>
                        <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3 text-[10px] dark:border-slate-800 dark:bg-slate-900/75">
                          <div className="font-bold text-slate-900 dark:text-white">
                            &ldquo;{currentSocial.hook}&rdquo;
                          </div>
                          <div className="text-slate-600 dark:text-slate-300">
                            {currentSocial.preview}
                          </div>
                          <div className="border-t border-slate-100 pt-2 text-[9px] font-semibold text-[#4361EE] dark:border-slate-800 dark:text-[#8CA3FF]">
                            CTA: {currentSocial.cta}
                          </div>
                        </div>
                      </>
                    )}

                    {activeTab === "newsletter" && (
                      <>
                        <div className="flex items-center justify-between pb-2.5">
                          <div>
                            <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                              Email Newsletter Studio
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">
                              1-click Article-to-Newsletter digest ready for {activeEsp}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSubjectIndex((i) => (i + 1) % NEWSLETTER_SUBJECTS.length)}
                            className="rounded-md border border-slate-300 bg-white px-2 py-0.5 text-[9px] font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                          >
                            Cycle Subject ({subjectIndex + 1}/3)
                          </button>
                        </div>
                        <div className="rounded-lg border border-slate-200 bg-white p-3 text-[10px] dark:border-slate-800 dark:bg-slate-900/75">
                          <div className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">
                            Subject Line ({currentNewsletter.angle})
                          </div>
                          <div className="mt-0.5 font-bold text-slate-900 dark:text-white">
                            {currentNewsletter.subject}
                          </div>
                          <div className="mt-2 border-t border-slate-100 pt-2 text-slate-600 dark:border-slate-800 dark:text-slate-300">
                            Executive 3-bullet summary, key E-E-A-T takeaway, and direct link back to your published article — formatted cleanly for {activeEsp}.
                          </div>
                        </div>
                      </>
                    )}

                    {activeTab === "onpage" && (
                      <>
                        <div className="flex items-center justify-between pb-2">
                          <div>
                            <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                              On-Page SEO &amp; AEO Workbench
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">
                              36-factor heading, entity, schema &amp; internal link inspection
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
                        <div className="space-y-1.5">
                          {ONPAGE_CHECKS.map((chk) => (
                            <div
                              key={chk.id}
                              className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] dark:border-slate-800 dark:bg-slate-900/75"
                            >
                              <span className="truncate font-semibold text-slate-700 dark:text-slate-200">
                                {chk.item}
                              </span>
                              <span className="ml-2 shrink-0 font-bold text-emerald-600 dark:text-emerald-400">
                                {chk.status === "1-Click Fix" && onPagePatched ? "Fixed" : chk.score}
                              </span>
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {activeTab === "technical" && (
                      <>
                        <div className="flex items-center justify-between pb-2">
                          <div>
                            <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                              Technical SEO &amp; AI Crawler Matrix
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">
                              Core Web Vitals, robots.txt &amp; llms.txt verification
                            </div>
                          </div>
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
                            All Checks Pass
                          </span>
                        </div>
                        <div className="divide-y divide-slate-200/80 rounded-lg border border-slate-200 bg-white px-3 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/75">
                          {TECHNICAL_BOTS.map((row) => (
                            <div
                              key={row.bot}
                              className="flex items-center justify-between py-2 text-[10px]"
                            >
                              <span className="font-bold text-slate-800 dark:text-slate-100">
                                {row.bot}
                              </span>
                              <span className="text-slate-500 dark:text-slate-400">{row.sitemap}</span>
                              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                {row.access}
                              </span>
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {activeTab === "offpage" && (
                      <>
                        <div className="flex items-center justify-between pb-2">
                          <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white">
                            <Link2 className="h-3.5 w-3.5 text-[#5271FF]" />
                            <span>Off-Page SEO &amp; Backlink Engine</span>
                          </div>
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                            54 Targets Found
                          </span>
                        </div>
                        <div className="space-y-1.5">
                          {OFFPAGE_TARGETS.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setActiveOffpageId(item.id)}
                              className={`w-full rounded-lg border px-3 py-2 text-left text-[10px] transition-colors ${
                                activeOffpageId === item.id
                                  ? "border-slate-400 bg-slate-100 dark:border-slate-600 dark:bg-slate-800"
                                  : "border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/75 dark:hover:bg-slate-800/60"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-slate-900 dark:text-white">
                                  {item.asset}
                                </span>
                                <span className="font-semibold text-[#4361EE] dark:text-[#8CA3FF]">
                                  {item.type}
                                </span>
                              </div>
                              <div className="mt-0.5 text-slate-500 dark:text-slate-400">
                                {item.targets}
                              </div>
                            </button>
                          ))}
                        </div>
                      </>
                    )}

                    {activeTab === "planner" && (
                      <>
                        <div className="flex items-center justify-between pb-2">
                          <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                            Editorial Planner &amp; Smart Queue
                          </div>
                          <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                            Authority Auto-Space Active
                          </span>
                        </div>
                        <div className="space-y-1.5">
                          {visiblePlannerSlots.map((slot) => (
                            <div
                              key={slot.day}
                              className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[10px] dark:border-slate-800 dark:bg-slate-900/75"
                            >
                              <div className="min-w-0 pr-2">
                                <div className="truncate font-bold text-slate-900 dark:text-white">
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
                      </>
                    )}

                    {activeTab === "prompts" && (
                      <>
                        <div className="flex items-center justify-between pb-2">
                          <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                            650+ Prompt Vault &amp; DoIt AI Strategist
                          </div>
                          <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                            {currentPrompt.count}
                          </span>
                        </div>
                        <div className="mb-2 flex flex-wrap gap-1.5">
                          {PROMPT_PACKS.map((pack) => (
                            <button
                              key={pack.category}
                              type="button"
                              onClick={() => setActivePromptCat(pack.category)}
                              className={`rounded-md border px-2 py-0.5 text-[9px] font-semibold transition-colors ${
                                activePromptCat === pack.category
                                  ? "border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900"
                                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                              }`}
                            >
                              {pack.category}
                            </button>
                          ))}
                        </div>
                        <div className="rounded-lg border border-slate-200 bg-white p-3 text-[10px] leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900/75 dark:text-slate-200">
                          {currentPrompt.sample}
                        </div>
                      </>
                    )}
                  </div>

                  {/* Row 2 Right (5 cols): Dynamic Companion Inspector Panel per Active Module */}
                  <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3.5 md:col-span-5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                    {(activeTab === "keywords" || activeTab === "writer") && (
                      <>
                        <div className="flex items-center justify-between">
                          <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                            E-E-A-T Content Writer
                          </div>
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="h-3 w-3" />
                            94 / 100
                          </span>
                        </div>

                        <div className="mt-2.5 space-y-2">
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

                        <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-slate-200/80 pt-2.5 dark:border-slate-800/80">
                          {WRITER_MODES.map((mode) => (
                            <button
                              key={mode.id}
                              type="button"
                              onClick={() => setActiveWriterMode(mode.id)}
                              className={`rounded-md px-2 py-0.5 text-[9px] font-semibold transition-colors ${
                                activeWriterMode === mode.id
                                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                              }`}
                            >
                              {mode.label}
                            </button>
                          ))}
                        </div>

                        <div className="mt-2 rounded-lg border border-slate-200/90 bg-white p-2 text-[10px] dark:border-slate-800 dark:bg-slate-900/70">
                          <div className="font-bold text-slate-800 dark:text-slate-100">
                            {currentWriterMode.headline}
                          </div>
                          <div className="mt-0.5 text-slate-500 dark:text-slate-400">
                            {currentWriterMode.detail}
                          </div>
                        </div>
                      </>
                    )}

                    {activeTab === "overview" && (
                      <>
                        <div className="flex items-center justify-between">
                          <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                            Sitemap Pillar Coverage
                          </div>
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                            12 Hubs Live
                          </span>
                        </div>
                        <div className="mt-2.5 space-y-2">
                          {[
                            { label: "AI Content Writing", pct: "96%" },
                            { label: "On-Page & AEO Guides", pct: "92%" },
                            { label: "Technical SEO Tools", pct: "89%" },
                            { label: "Social Repurposing", pct: "94%" },
                          ].map((p) => (
                            <div key={p.label}>
                              <div className="flex justify-between text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                                <span>{p.label}</span>
                                <span>{p.pct}</span>
                              </div>
                              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                                <div className="h-full rounded-full bg-[#5271FF]" style={{ width: p.pct }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {activeTab === "social" && (
                      <>
                        <div className="flex items-center justify-between">
                          <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                            Channel Readiness Score
                          </div>
                          <span className="text-[10px] font-bold text-sky-600 dark:text-sky-400">
                            {currentSocial.format}
                          </span>
                        </div>
                        <div className="mt-2.5 space-y-2 text-[10px]">
                          {[
                            ["Scroll-Stop Hook", "96 / 100"],
                            ["Brand Voice Parity", "98 / 100"],
                            ["Visual Aspect Fit", "100% Native"],
                            ["Article Link Placement", "Verified"],
                          ].map(([k, v]) => (
                            <div
                              key={k}
                              className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-900/75"
                            >
                              <span className="font-semibold text-slate-600 dark:text-slate-300">{k}</span>
                              <span className="font-bold text-slate-900 dark:text-white">{v}</span>
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {activeTab === "newsletter" && (
                      <>
                        <div className="flex items-center justify-between">
                          <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                            A/B Subject Line Predictor
                          </div>
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                            {currentNewsletter.openRate} Est.
                          </span>
                        </div>
                        <div className="mt-2.5 space-y-1.5">
                          {NEWSLETTER_SUBJECTS.map((item, idx) => (
                            <button
                              key={item.subject}
                              type="button"
                              onClick={() => setSubjectIndex(idx)}
                              className={`w-full rounded-lg border px-2.5 py-1.5 text-left text-[10px] transition-colors ${
                                subjectIndex === idx
                                  ? "border-slate-400 bg-slate-100 dark:border-slate-600 dark:bg-slate-800"
                                  : "border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/75"
                              }`}
                            >
                              <div className="flex items-center justify-between font-bold text-slate-800 dark:text-white">
                                <span>Variant {idx + 1} · {item.angle}</span>
                                <span className="text-emerald-600 dark:text-emerald-400">{item.openRate}</span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </>
                    )}

                    {activeTab === "onpage" && (
                      <>
                        <div className="flex items-center justify-between">
                          <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                            SERP &amp; AEO Health Meter
                          </div>
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                            {onPagePatched ? "99 / 100" : "94 / 100"}
                          </span>
                        </div>
                        <div className="mt-2.5 space-y-2">
                          {[
                            { label: "Heading Hierarchy", pct: "100%" },
                            { label: "AEO Citation Snippet", pct: "98%" },
                            { label: "JSON-LD Schema", pct: "96%" },
                            { label: "NLP Entity Density", pct: onPagePatched ? "100%" : "88%" },
                          ].map((m) => (
                            <div key={m.label}>
                              <div className="flex justify-between text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                                <span>{m.label}</span>
                                <span>{m.pct}</span>
                              </div>
                              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                                <div className="h-full rounded-full bg-emerald-500" style={{ width: m.pct }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {activeTab === "technical" && (
                      <>
                        <div className="flex items-center justify-between">
                          <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                            Edge Performance Telemetry
                          </div>
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                            99 / 100
                          </span>
                        </div>
                        <div className="mt-2.5 grid grid-cols-2 gap-2 text-[10px]">
                          {[
                            ["TTFB (Edge)", "42ms"],
                            ["SSL / HSTS", "Strict"],
                            ["Broken Links", "0 Found"],
                            ["Canonical Tags", "168 / 168"],
                          ].map(([k, v]) => (
                            <div
                              key={k}
                              className="rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900/75"
                            >
                              <div className="text-slate-500 dark:text-slate-400">{k}</div>
                              <div className="mt-0.5 font-extrabold text-slate-900 dark:text-white">{v}</div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {activeTab === "offpage" && (
                      <>
                        <div className="flex items-center justify-between">
                          <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                            Active Outreach Pitch
                          </div>
                          <span className="text-[10px] font-bold text-[#4361EE] dark:text-[#8CA3FF]">
                            {currentOffpage.type}
                          </span>
                        </div>
                        <div className="mt-2.5 rounded-lg border border-slate-200 bg-white p-3 text-[10px] dark:border-slate-800 dark:bg-slate-900/75">
                          <div className="font-bold text-slate-900 dark:text-white">
                            {currentOffpage.asset}
                          </div>
                          <div className="mt-1.5 leading-relaxed text-slate-600 dark:text-slate-300">
                            {currentOffpage.pitch}
                          </div>
                          <div className="mt-2 border-t border-slate-100 pt-2 text-[9px] font-semibold text-emerald-600 dark:border-slate-800 dark:text-emerald-400">
                            {currentOffpage.targets}
                          </div>
                        </div>
                      </>
                    )}

                    {activeTab === "planner" && (
                      <>
                        <div className="flex items-center justify-between">
                          <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                            Publishing Velocity
                          </div>
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                            On Track
                          </span>
                        </div>
                        <div className="mt-2.5 space-y-2">
                          {[
                            { label: "Week 1 Cluster", pct: "100%" },
                            { label: "Week 2 Pillar + Spokes", pct: "85%" },
                            { label: "Social Distribution Sync", pct: "95%" },
                            { label: "Newsletter Digest Queue", pct: "100%" },
                          ].map((w) => (
                            <div key={w.label}>
                              <div className="flex justify-between text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                                <span>{w.label}</span>
                                <span>{w.pct}</span>
                              </div>
                              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                                <div className="h-full rounded-full bg-[#5271FF]" style={{ width: w.pct }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {activeTab === "prompts" && (
                      <>
                        <div className="flex items-center justify-between">
                          <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                            Active Brand Variables
                          </div>
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                            Auto-Injected
                          </span>
                        </div>
                        <div className="mt-2.5 space-y-1.5 text-[10px]">
                          {[
                            ["{{brand_voice}}", "Practitioner & Direct"],
                            ["{{sitemap_urls}}", "168 Live URLs"],
                            ["{{target_icp}}", "Founders & SEO Teams"],
                            ["{{output_format}}", "E-E-A-T + Schema Ready"],
                          ].map(([k, v]) => (
                            <div
                              key={k}
                              className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-900/75"
                            >
                              <span className="font-mono text-[9px] font-bold text-[#4361EE] dark:text-[#8CA3FF]">
                                {k}
                              </span>
                              <span className="font-semibold text-slate-700 dark:text-slate-200">{v}</span>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Row 3 (Fully Exposed Below Hero CTAs & Video): Dynamic Module Action Workbench */}
                {activeTab === "keywords" && (
                  <div className="grid grid-cols-12 gap-3">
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
                            onClick={() => setActiveChannel(channel.name)}
                            className={`rounded-md border px-2 py-0.5 text-[9px] font-semibold transition-colors ${
                              activeChannel === channel.name
                                ? "border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-700"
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
                      className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 text-left transition-colors hover:bg-slate-100/80 md:col-span-4 dark:border-slate-800 dark:bg-[#111A2E]/85 dark:hover:bg-slate-800/60"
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
                      className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 text-left transition-colors hover:bg-slate-100/80 md:col-span-3 dark:border-slate-800 dark:bg-[#111A2E]/85 dark:hover:bg-slate-800/60"
                    >
                      <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-slate-900 dark:text-white">
                        <Bot className="h-3.5 w-3.5 text-[#5271FF]" />
                        <span>DoIt AI Copilot</span>
                      </div>
                      <div className="mt-1.5 rounded-lg border border-slate-200 bg-white p-2 text-[10px] leading-snug text-slate-700 dark:border-slate-800 dark:bg-slate-900/75 dark:text-slate-300">
                        3 striking-distance articles ready for internal link boost &amp; carousel pack.
                      </div>
                    </button>
                  </div>
                )}

                {activeTab === "overview" && (
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-6 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                          Brand DNA Voice Calibration
                        </span>
                        <span className="text-[9px] font-bold text-[#4361EE] dark:text-[#8CA3FF]">
                          Live Preview
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {BRAND_TONES.map((tone) => (
                          <button
                            key={tone.id}
                            type="button"
                            onClick={() => setActiveTone(tone.id)}
                            className={`rounded-md border px-2.5 py-0.5 text-[9px] font-semibold transition-colors ${
                              activeTone === tone.id
                                ? "border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            }`}
                          >
                            {tone.label}
                          </button>
                        ))}
                      </div>
                      <div className="mt-2 rounded-lg bg-white px-2.5 py-1.5 text-[10px] text-slate-600 dark:bg-slate-900/75 dark:text-slate-300">
                        {currentTone.sample}
                      </div>
                    </div>

                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-6 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                        Connected Website &amp; Publishing Channels
                      </div>
                      <div className="mt-2 grid grid-cols-3 gap-2 text-center text-[10px]">
                        {[
                          ["XML Sitemap", "168 URLs"],
                          ["CMS Sync", "WordPress / API"],
                          ["Author Schema", "Verified"],
                        ].map(([k, v]) => (
                          <div key={k} className="rounded-lg bg-white p-2 dark:bg-slate-900/75">
                            <div className="text-[9px] text-slate-500 dark:text-slate-400">{k}</div>
                            <div className="mt-0.5 font-bold text-slate-900 dark:text-white">{v}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "writer" && (
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-7 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                          1-Click Inline AI Enhancements
                        </span>
                        <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                          Zero Rewrites Needed
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {WRITER_ACTIONS.map((act) => (
                          <button
                            key={act.id}
                            type="button"
                            onClick={() => setActiveWriterAction(act.id)}
                            className={`rounded-md border px-2.5 py-0.5 text-[9px] font-semibold transition-colors ${
                              activeWriterAction === act.id
                                ? "border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            }`}
                          >
                            {act.label}
                          </button>
                        ))}
                      </div>
                      <div className="mt-2 rounded-lg bg-white px-2.5 py-1.5 text-[10px] text-slate-700 dark:bg-slate-900/75 dark:text-slate-200">
                        <strong className="text-emerald-600 dark:text-emerald-400">Applied:</strong>{" "}
                        {currentWriterAction.result}
                      </div>
                    </div>

                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                        Ready to Export &amp; Repurpose
                      </div>
                      <div className="mt-2 grid grid-cols-4 gap-1.5 text-center text-[9px] font-bold">
                        {["HTML", "Markdown", "DOCX", "PDF"].map((fmt) => (
                          <div key={fmt} className="rounded-lg bg-white py-2 text-slate-800 dark:bg-slate-900/75 dark:text-slate-100">
                            {fmt}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "social" && (
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-8 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                          Switch Native Platform Format
                        </span>
                        <span className="text-[9px] font-bold text-[#4361EE] dark:text-[#8CA3FF]">
                          {currentSocial.name} · {currentSocial.format}
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {SOCIAL_CHANNELS.map((channel) => (
                          <button
                            key={channel.name}
                            type="button"
                            onClick={() => setActiveChannel(channel.name)}
                            className={`rounded-md border px-2 py-0.5 text-[9px] font-semibold transition-colors ${
                              activeChannel === channel.name
                                ? "border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            }`}
                          >
                            {channel.name}
                          </button>
                        ))}
                      </div>
                      <div className="mt-2 rounded-lg bg-white px-2.5 py-1.5 text-[10px] text-slate-700 dark:bg-slate-900/75 dark:text-slate-200">
                        <strong>Hook:</strong> &ldquo;{currentSocial.hook}&rdquo; — {currentSocial.preview}
                      </div>
                    </div>

                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-4 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                        Call-to-Action Output
                      </div>
                      <div className="mt-2 rounded-lg bg-white p-2.5 text-[10px] leading-snug text-slate-700 dark:bg-slate-900/75 dark:text-slate-200">
                        {currentSocial.cta}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "newsletter" && (
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-7 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                          ESP Export Format Switcher
                        </span>
                        <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                          Ready for {activeEsp}
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {ESP_TARGETS.map((esp) => (
                          <button
                            key={esp}
                            type="button"
                            onClick={() => setActiveEsp(esp)}
                            className={`rounded-md border px-2.5 py-0.5 text-[9px] font-semibold transition-colors ${
                              activeEsp === esp
                                ? "border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            }`}
                          >
                            {esp}
                          </button>
                        ))}
                      </div>
                      <div className="mt-2 rounded-lg bg-white px-2.5 py-1.5 text-[10px] text-slate-600 dark:bg-slate-900/75 dark:text-slate-300">
                        Clean inline CSS + verified UTM tracking links pre-formatted for <strong>{activeEsp}</strong>.
                      </div>
                    </div>

                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                        Active Subject Line
                      </div>
                      <div className="mt-2 rounded-lg bg-white p-2 text-[10px] font-semibold text-slate-800 dark:bg-slate-900/75 dark:text-slate-100">
                        {currentNewsletter.subject}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "onpage" && (
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-7 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                          1-Click On-Page AI Patcher
                        </span>
                        <button
                          type="button"
                          onClick={() => setOnPagePatched((p) => !p)}
                          className="rounded-md bg-slate-900 px-2.5 py-0.5 text-[9px] font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900"
                        >
                          {onPagePatched ? "Reset Audit" : "Apply AI Patch → 99/100"}
                        </button>
                      </div>
                      <div className="mt-2 rounded-lg bg-white px-2.5 py-2 text-[10px] text-slate-700 dark:bg-slate-900/75 dark:text-slate-200">
                        {onPagePatched
                          ? "All 26 NLP entities, FAQPage JSON-LD schema, and 8 contextual sitemap links verified at 99/100."
                          : "Detected 2 missing secondary NLP entities in H2 #4. Click Apply AI Patch to insert naturally."}
                      </div>
                    </div>

                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                        Google SERP Preview
                      </div>
                      <div className="mt-1.5 rounded-lg bg-white p-2 text-[10px] dark:bg-slate-900/75">
                        <div className="truncate font-bold text-[#4361EE] dark:text-[#8CA3FF]">
                          AI Content Writer for Google E-E-A-T &amp; AI Search
                        </div>
                        <div className="truncate text-[9px] text-slate-500 dark:text-slate-400">
                          doitwithai.tools/ai-content-writer · Rich FAQ Schema Active
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "technical" && (
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-7 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                          Crawl &amp; AI Discovery File Inspector
                        </span>
                        <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                          {currentTechFile.title}
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {Object.keys(TECHNICAL_FILES).map((fileKey) => (
                          <button
                            key={fileKey}
                            type="button"
                            onClick={() => setActiveTechFile(fileKey)}
                            className={`rounded-md border px-2.5 py-0.5 font-mono text-[9px] font-semibold transition-colors ${
                              activeTechFile === fileKey
                                ? "border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            }`}
                          >
                            {fileKey}
                          </button>
                        ))}
                      </div>
                      <div className="mt-2 rounded-lg bg-white px-2.5 py-1.5 text-[10px] text-slate-600 dark:bg-slate-900/75 dark:text-slate-300">
                        {currentTechFile.snippet}
                      </div>
                    </div>

                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                        Core Web Vitals Field Status
                      </div>
                      <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
                        <div className="rounded-lg bg-white px-2 py-1.5 dark:bg-slate-900/75">
                          <div className="text-[9px] text-slate-500">LCP</div>
                          <div className="text-[11px] font-extrabold text-emerald-600 dark:text-emerald-400">1.2s</div>
                        </div>
                        <div className="rounded-lg bg-white px-2 py-1.5 dark:bg-slate-900/75">
                          <div className="text-[9px] text-slate-500">INP</div>
                          <div className="text-[11px] font-extrabold text-emerald-600 dark:text-emerald-400">64ms</div>
                        </div>
                        <div className="rounded-lg bg-white px-2 py-1.5 dark:bg-slate-900/75">
                          <div className="text-[9px] text-slate-500">CLS</div>
                          <div className="text-[11px] font-extrabold text-emerald-600 dark:text-emerald-400">0.01</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "offpage" && (
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-8 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                          Switch Linkable Asset Campaign
                        </span>
                        <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                          {currentOffpage.targets}
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {OFFPAGE_TARGETS.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setActiveOffpageId(item.id)}
                            className={`rounded-md border px-2.5 py-0.5 text-[9px] font-semibold transition-colors ${
                              activeOffpageId === item.id
                                ? "border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            }`}
                          >
                            {item.type}
                          </button>
                        ))}
                      </div>
                      <div className="mt-2 rounded-lg bg-white px-2.5 py-1.5 text-[10px] text-slate-700 dark:bg-slate-900/75 dark:text-slate-200">
                        <strong>Pitch Angle:</strong> {currentOffpage.pitch}
                      </div>
                    </div>

                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-4 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                        Anchor Diversity
                      </div>
                      <div className="mt-2 rounded-lg bg-white p-2 text-[10px] text-slate-600 dark:bg-slate-900/75 dark:text-slate-300">
                        68% Branded · 22% Partial Match · 10% Natural URL — zero over-optimization risk.
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "planner" && (
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-7 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                          Filter Editorial Queue Status
                        </span>
                        <span className="text-[9px] font-bold text-[#4361EE] dark:text-[#8CA3FF]">
                          {visiblePlannerSlots.length} Items Shown
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {["All", "Ready", "Drafting", "Scheduled"].map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setPlannerFilter(st)}
                            className={`rounded-md border px-2.5 py-0.5 text-[9px] font-semibold transition-colors ${
                              plannerFilter === st
                                ? "border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                      <div className="mt-2 rounded-lg bg-white px-2.5 py-1.5 text-[10px] text-slate-600 dark:bg-slate-900/75 dark:text-slate-300">
                        Next slot: <strong>{visiblePlannerSlots[0]?.day || "Mon 15"}</strong> —{" "}
                        {visiblePlannerSlots[0]?.title || "Google AI Overviews Ranking Signals"}
                      </div>
                    </div>

                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                        Cross-Channel Sync
                      </div>
                      <div className="mt-2 rounded-lg bg-white p-2 text-[10px] text-slate-600 dark:bg-slate-900/75 dark:text-slate-300">
                        Every scheduled article auto-queues its 10-channel social pack and weekly email digest.
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "prompts" && (
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-8 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                          DoIt AI Strategist Quick Playbooks
                        </span>
                        <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                          Brand DNA Grounded
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {COPILOT_PLAYBOOKS.map((pb) => (
                          <button
                            key={pb.id}
                            type="button"
                            onClick={() => setActiveCopilotId(pb.id)}
                            className={`rounded-md border px-2.5 py-0.5 text-[9px] font-semibold transition-colors ${
                              activeCopilotId === pb.id
                                ? "border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            }`}
                          >
                            {pb.label}
                          </button>
                        ))}
                      </div>
                      <div className="mt-2 rounded-lg bg-white px-2.5 py-1.5 text-[10px] text-slate-700 dark:bg-slate-900/75 dark:text-slate-200">
                        {currentCopilot.output}
                      </div>
                    </div>

                    <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-4 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                        Vault Coverage
                      </div>
                      <div className="mt-2 rounded-lg bg-white p-2 text-[10px] text-slate-600 dark:bg-slate-900/75 dark:text-slate-300">
                        650+ structured prompts across AEO, SEO Audits, Writing, and 10-Channel Social.
                      </div>
                    </div>
                  </div>
                )}

                {/* Row 4: Full Bottom Interactive Module Dock (All 10 Studio Modules Clickable Here Too) */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/90 px-3.5 py-2 text-[10px] dark:border-slate-800 dark:bg-[#111A2E]/90">
                  <div className="flex items-center gap-2 font-semibold text-slate-600 dark:text-slate-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span>
                      Active View:{" "}
                      <strong className="text-slate-900 dark:text-white">{activeTabLabel}</strong>
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    {SIDEBAR_ITEMS.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`rounded-md px-2 py-0.5 text-[9px] font-semibold transition-colors ${
                          activeTab === tab.id
                            ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                            : "text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                        }`}
                      >
                        {tab.shortLabel}
                      </button>
                    ))}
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
