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
  MessageSquare,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";

type StudioTabId =
  | "overview"
  | "keywords"
  | "writer"
  | "social"
  | "newsletter"
  | "onpage"
  | "technical"
  | "offpage"
  | "planner"
  | "prompts"
  | "doitai";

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
  { id: "overview", label: "Overview & Brand DNA", shortLabel: "Overview", icon: LayoutDashboard },
  { id: "keywords", label: "Keyword Research", shortLabel: "Keywords", icon: KeyRound },
  { id: "writer", label: "Content Writer", shortLabel: "Writer", icon: FilePenLine },
  { id: "social", label: "Social & Video Studio", shortLabel: "Social", icon: Share2 },
  { id: "newsletter", label: "Email Newsletter", shortLabel: "Newsletter", icon: Mail },
  { id: "onpage", label: "On-Page SEO", shortLabel: "On-Page", icon: Search },
  { id: "technical", label: "Technical SEO", shortLabel: "Technical", icon: ShieldCheck },
  { id: "offpage", label: "Off-Page SEO", shortLabel: "Off-Page", icon: Globe },
  { id: "planner", label: "Editorial Planner", shortLabel: "Planner", icon: Calendar },
  { id: "prompts", label: "Prompt Vault", shortLabel: "Prompts", icon: Sparkles },
  { id: "doitai", label: "DoIt AI Chat", shortLabel: "DoIt AI", icon: MessageSquare },
];

const KEYWORD_BATCHES = [
  [
    { keyword: "ai seo audit workflow comparison", cluster: "Workflow Comparison", vol: "2.4k/mo", intent: "Comparison", kd: "KD 22" },
    { keyword: "structured data markup checklist", cluster: "Technical Schema", vol: "3.1k/mo", intent: "Informational", kd: "KD 14" },
    { keyword: "multi-platform social authority playbook", cluster: "Social Strategy", vol: "1.9k/mo", intent: "Commercial", kd: "KD 19" },
    { keyword: "e-e-a-t citation readiness guide", cluster: "AEO & GEO", vol: "2.8k/mo", intent: "Informational", kd: "KD 16" },
    { keyword: "google ai overviews optimization checklist", cluster: "AEO & GEO", vol: "4.2k/mo", intent: "Informational", kd: "KD 21" },
  ],
  [
    { keyword: "google ai overviews ranking signals", cluster: "AEO & GEO", vol: "5.1k/mo", intent: "Informational", kd: "KD 24" },
    { keyword: "internal linking automation for blogs", cluster: "Site Architecture", vol: "1.6k/mo", intent: "Commercial", kd: "KD 18" },
    { keyword: "brand dna tone consistency checklist", cluster: "Brand Strategy", vol: "1.2k/mo", intent: "Informational", kd: "KD 12" },
    { keyword: "multi-channel content calendar template", cluster: "Editorial Ops", vol: "3.4k/mo", intent: "Comparison", kd: "KD 21" },
    { keyword: "llms.txt setup for saas websites", cluster: "Technical Schema", vol: "2.2k/mo", intent: "Informational", kd: "KD 13" },
  ],
  [
    { keyword: "core web vitals inp optimization guide", cluster: "Technical SEO", vol: "2.9k/mo", intent: "Informational", kd: "KD 26" },
    { keyword: "best ai writer for long-form seo posts", cluster: "Product Comparison", vol: "6.3k/mo", intent: "Comparison", kd: "KD 29" },
    { keyword: "topic cluster cannibalization audit", cluster: "Keyword Strategy", vol: "1.8k/mo", intent: "Commercial", kd: "KD 15" },
    { keyword: "high-authority backlink outreach prompts", cluster: "Off-Page SEO", vol: "1.5k/mo", intent: "Informational", kd: "KD 17" },
    { keyword: "schema json-ld generator for blogs", cluster: "Technical Schema", vol: "3.7k/mo", intent: "Commercial", kd: "KD 19" },
  ],
];

const EEAT_BARS = [
  { label: "Experience", score: 94, width: "94%" },
  { label: "Expertise", score: 96, width: "96%" },
  { label: "Authority", score: 91, width: "91%" },
  { label: "Trust & Citations", score: 95, width: "95%" },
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
    code: "IG",
    badgeClass: "bg-pink-500/15 text-pink-600 dark:text-pink-300",
    format: "7-Slide Carousel",
    hook: "Stop publishing generic AI drafts that Google ignores.",
    preview: "Hook slide + 5 E-E-A-T checklist frames + save-worthy CTA slide.",
    cta: "Save this checklist before publishing your next post.",
  },
  {
    name: "LinkedIn",
    code: "IN",
    badgeClass: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
    format: "Authority Post",
    hook: "Most AI blogs stall because they skip live sitemap context.",
    preview: "Executive teardown with 3 concrete metrics and clean spacing.",
    cta: "Comment 'AUDIT' for our full 36-point on-page checklist.",
  },
  {
    name: "YouTube",
    code: "YT",
    badgeClass: "bg-rose-500/15 text-rose-600 dark:text-rose-300",
    format: "Script & Chapters",
    hook: "0:00 — Why 90% of AI articles stall on page 3 (and the 4-step fix).",
    preview: "60s Shorts hook + 8-minute walkthrough outline & pinned comment.",
    cta: "Full written breakdown linked in the pinned comment.",
  },
  {
    name: "X Thread",
    code: "X",
    badgeClass: "bg-slate-900/10 text-slate-800 dark:bg-slate-200/15 dark:text-slate-100",
    format: "6-Post Thread",
    hook: "1/ We audited 168 pages for Google AI Overviews. What got cited:",
    preview: "Contrarian opening insight + numbered playbook + article link.",
    cta: "Bookmark thread 1/6 and steal the schema template below.",
  },
  {
    name: "Pinterest 2:3",
    code: "PN",
    badgeClass: "bg-red-500/15 text-red-600 dark:text-red-300",
    format: "Infographic Pin",
    hook: "2027 E-E-A-T SEO Content Checklist (Free Visual Guide)",
    preview: "Vertical 2:3 SEO checklist pin with keyword-rich description.",
    cta: "Click through to download the interactive checklist.",
  },
  {
    name: "TikTok 9:16",
    code: "TT",
    badgeClass: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300",
    format: "Short Script",
    hook: "3-second visual hook: Watch an outline turn into a cited draft.",
    preview: "3-second visual pattern interrupt + rapid-fire 3-step demo.",
    cta: "Try the workflow free — link in bio.",
  },
  {
    name: "Threads",
    code: "TH",
    badgeClass: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-300",
    format: "Conversational",
    hook: "Internal linking beats publishing 5x more unlinked posts.",
    preview: "Short punchy takeaway built to spark replies from founders.",
    cta: "How many internal links do you add per new guide?",
  },
  {
    name: "Facebook",
    code: "FB",
    badgeClass: "bg-blue-500/15 text-blue-600 dark:text-blue-300",
    format: "Community Post",
    hook: "New 2027 E-E-A-T workflow breakdown is live inside Studio.",
    preview: "Discussion prompt + 3 takeaways + direct link card.",
    cta: "Read the full guide and share your workflow below.",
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
    subject: "4 E-E-A-T signals every 2027 article needs before publishing",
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
    asset: "2027 AI Search Citation Benchmark",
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

const CALENDAR_DAYS = [
  { day: 15, dow: "Mon", title: "AI Overviews Signals", type: "Blog", status: "Ready" },
  { day: 16, dow: "Tue", title: "7-Slide IG Carousel", type: "Social", status: "Scheduled" },
  { day: 17, dow: "Wed", title: "Internal Link Guide", type: "Blog", status: "Drafting" },
  { day: 18, dow: "Thu", title: "Weekly SEO Digest", type: "Email", status: "Ready" },
  { day: 19, dow: "Fri", title: "CWV INP Deep Dive", type: "Blog", status: "Scheduled" },
  { day: 20, dow: "Sat", title: "60s YouTube Short", type: "Video", status: "Scheduled" },
  { day: 21, dow: "Sun", title: "Auto-Space Buffer", type: "Queue", status: "Ready" },
  { day: 22, dow: "Mon", title: "Cannibalization Audit", type: "Blog", status: "Ready" },
  { day: 23, dow: "Tue", title: "LinkedIn Teardown", type: "Social", status: "Scheduled" },
  { day: 24, dow: "Wed", title: "Schema JSON-LD Pack", type: "Blog", status: "Drafting" },
  { day: 25, dow: "Thu", title: "Founder Newsletter", type: "Email", status: "Ready" },
  { day: 26, dow: "Fri", title: "Off-Page PR Pitch", type: "Blog", status: "Scheduled" },
  { day: 27, dow: "Sat", title: "X 6-Post Thread", type: "Social", status: "Scheduled" },
  { day: 28, dow: "Sun", title: "Monthly KPI Rollup", type: "Queue", status: "Ready" },
];

const PROMPT_CARDS = [
  {
    id: "p1",
    category: "AEO & GEO",
    title: "AI Overviews Direct-Answer Rewriter",
    desc: "Convert top 3 H2 openings into 45-word cited answers for Google AI Overviews.",
  },
  {
    id: "p2",
    category: "Keyword Strategy",
    title: "Zero-Cannibalization Cluster Architect",
    desc: "Group 40 search queries into pillar-and-spoke hubs mapped to live sitemap URLs.",
  },
  {
    id: "p3",
    category: "Technical SEO",
    title: "JSON-LD @graph Schema Builder",
    desc: "Generate valid SoftwareApplication + FAQPage + BreadcrumbList structured data.",
  },
  {
    id: "p4",
    category: "Social & Video",
    title: "Guided Platform-Native Authority Post",
    desc: "Draft dwell-time LinkedIn carousels, 2:3 SEO Pins, and hook-first video blueprints grounded in Brand DNA.",
  },
  {
    id: "p5",
    category: "AEO & GEO",
    title: "E-E-A-T Evidence & Citation Auditor",
    desc: "Flag unsupported claims and suggest concrete practitioner metrics & comparisons.",
  },
  {
    id: "p6",
    category: "Keyword Strategy",
    title: "Striking-Distance Quick Win Finder",
    desc: "Identify #6–#15 URLs ready for internal link boosts and meta title upgrades.",
  },
];

const DOIT_CHAT_THREADS = [
  {
    id: "striking",
    label: "Audit Striking-Distance Pages",
    userMsg: "Which pages on doitwithai.tools can jump to page 1 fastest this week?",
    aiReply:
      "Found 3 high-opportunity pages ranking #6–#11. Adding 4 contextual internal links from your AI Content Writer hub and a 45-word AEO answer block projects +31% organic clicks.",
    tags: ["3 URLs Ready", "4 Internal Links", "FAQ Schema"],
  },
  {
    id: "cluster",
    label: "Build 30-Day Cluster Plan",
    userMsg: "Plan 12 net-new articles with zero overlap against our 168 synced URLs.",
    aiReply:
      "Generated a 3x/week editorial sequence across AEO, Technical Schema, and Content Distribution. Zero cannibalization conflicts detected against your live XML sitemap.",
    tags: ["12 Net-New Posts", "0 Conflicts", "Auto-Spaced"],
  },
  {
    id: "launch",
    label: "Draft Guided Social Angles",
    userMsg: "Give me platform-native post ideas for LinkedIn, Pinterest, and YouTube Shorts from our Brand DNA.",
    aiReply:
      "Created 3 proof-backed post ideas: a 6-slide LinkedIn teardown, a 4-way keyword-aligned Pinterest visual brief, and a 45s YouTube Short blueprint—each scored against 2027 platform rules.",
    tags: ["14+ Platforms", "Effort Score 94", "Direct OAuth Ready"],
  },
];

function CircularScoreRing({
  score,
  label,
  color = "#10B981",
}: {
  score: number;
  label: string;
  color?: string;
}) {
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.max(0, Math.min(100, score)) / 100) * circumference;

  return (
    <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
      <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          className="text-slate-200 dark:text-slate-800"
        />
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-base font-extrabold leading-none text-slate-900 dark:text-white">
          {score}
        </span>
        <span className="mt-0.5 text-[8px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {label}
        </span>
      </div>
    </div>
  );
}

interface HeroStudioBackdrop3DProps {
  motionAllowed: boolean;
}

export const HeroStudioBackdrop3D = memo(function HeroStudioBackdrop3D({
  motionAllowed,
}: HeroStudioBackdrop3DProps) {
  const [activeTab, setActiveTab] = useState<StudioTabId>("overview");
  const [batchIndex, setBatchIndex] = useState(0);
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
  const [promptFilter, setPromptFilter] = useState<string>("All");
  const [activeChatId, setActiveChatId] = useState(DOIT_CHAT_THREADS[0].id);

  // GPU-composited 3D perspective tilt driven by CSS variables (--hero-px, --hero-py)
  const transformStyle = motionAllowed
    ? "perspective(1500px) rotateX(calc(15.5deg - var(--hero-py, 0) * 2.2deg)) rotateY(calc(-7.5deg + var(--hero-px, 0) * 2.5deg)) rotateZ(calc(-1.3deg + var(--hero-px, 0) * 0.45deg)) translate3d(calc(var(--hero-px, 0) * -6px), calc(var(--hero-py, 0) * -6px), 0) scale(1.02)"
    : "perspective(1500px) rotateX(15.5deg) rotateY(-7.5deg) rotateZ(-1.3deg) translate3d(0px, 0px, 0) scale(1.02)";

  const currentBatch = KEYWORD_BATCHES[batchIndex % KEYWORD_BATCHES.length];
  const visibleKeywords =
    intentFilter === "All"
      ? currentBatch
      : currentBatch.filter((row) => row.intent === intentFilter);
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
  const visiblePrompts =
    promptFilter === "All"
      ? PROMPT_CARDS
      : PROMPT_CARDS.filter((p) => p.category === promptFilter);
  const currentChat =
    DOIT_CHAT_THREADS.find((c) => c.id === activeChatId) || DOIT_CHAT_THREADS[0];
  const activeTabLabel =
    SIDEBAR_ITEMS.find((item) => item.id === activeTab)?.label || "Overview & Brand DNA";

  const kpiByTab: Record<StudioTabId, KpiCard[]> = {
    overview: [
      { label: "Brand DNA & Sitemap", value: "168 URLs", badge: "Synced", accent: "emerald", icon: Globe, targetTab: "overview" },
      { label: "Keyword Clusters", value: "70 Net-New", badge: `Batch ${batchIndex + 1}/3`, accent: "brand", icon: KeyRound, targetTab: "keywords" },
      { label: "E-E-A-T Content Score", value: "94 / 100", badge: "Verified", accent: "emerald", icon: BarChart3, targetTab: "writer" },
      { label: "Social & Video Studio", value: "14+ Platforms", badge: "Guided", accent: "sky", icon: Share2, targetTab: "social" },
    ],
    keywords: [
      { label: "Net-New Opportunities", value: "70 Keywords", badge: `Batch ${batchIndex + 1}/3`, accent: "brand", icon: KeyRound },
      { label: "Avg Keyword Difficulty", value: "KD 18", badge: "Low Comp", accent: "emerald", icon: BarChart3 },
      { label: "Topic Pillar Clusters", value: "12 Hubs", badge: "Grouped", accent: "sky", icon: LayoutDashboard },
      { label: "Cannibalization Check", value: "0 Conflicts", badge: "168 URLs", accent: "emerald", icon: CheckCircle2 },
    ],
    writer: [
      { label: "Active Draft Length", value: "2,480 words", badge: "12 H2/H3s", accent: "brand", icon: FilePenLine },
      { label: "E-E-A-T Content Score", value: "94 / 100", badge: "Verified", accent: "emerald", icon: BarChart3 },
      { label: "Sitemap Internal Links", value: "8 / 8", badge: "Mapped", accent: "sky", icon: Link2 },
      { label: "AI Visual Studio", value: "3 Assets", badge: "16:9 Ready", accent: "brand", icon: Sparkles },
    ],
    social: [
      { label: "Supported Platforms", value: "14+ Channels", badge: "OAuth + Copy", accent: "sky", icon: Share2 },
      { label: "Selected Platform", value: currentSocial.name, badge: currentSocial.format, accent: "brand", icon: Sparkles },
      { label: "Playbook Engine", value: "3-Stage", badge: "Media-Gated", accent: "emerald", icon: FilePenLine },
      { label: "Effort & CA Score", value: "94 / 100", badge: "Verified", accent: "sky", icon: Bot },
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
      { label: "Ready to Publish", value: "6 Slots", badge: "Verified", accent: "emerald", icon: CheckCircle2 },
      { label: "Authority Auto-Space", value: "Active", badge: "Zero Overlap", accent: "sky", icon: Sparkles },
      { label: "AI Team Briefs", value: "22 Agents", badge: "Daily Sync", accent: "brand", icon: Share2 },
    ],
    prompts: [
      { label: "Prompt Vault Library", value: "650+ Prompts", badge: "Curated", accent: "brand", icon: Sparkles },
      { label: "Active Filter", value: promptFilter, badge: `${visiblePrompts.length} Cards`, accent: "sky", icon: LayoutDashboard },
      { label: "Brand DNA Context", value: "Injected", badge: "Auto-Sync", accent: "emerald", icon: Globe },
      { label: "Saved Workflows", value: "18 Flows", badge: "1-Click Copy", accent: "brand", icon: CheckCircle2 },
    ],
    doitai: [
      { label: "DoIt AI Strategist", value: "Online", badge: "Grounded", accent: "emerald", icon: MessageSquare },
      { label: "Live Sitemap Context", value: "168 URLs", badge: "Indexed", accent: "brand", icon: Globe },
      { label: "Brand Voice Memory", value: "98% Match", badge: "Active", accent: "sky", icon: Sparkles },
      { label: "Actionable Playbooks", value: "3 Ready", badge: "1-Click Run", accent: "emerald", icon: Bot },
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
                  onClick={() => setActiveTab("doitai")}
                  className={`hidden items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] font-semibold transition-colors sm:inline-flex ${
                    activeTab === "doitai"
                      ? "border-slate-300 bg-slate-200/80 text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-700/80"
                  }`}
                >
                  <MessageSquare className="h-3 w-3 text-[#5271FF]" />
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

            {/* Studio Body: Fixed-Height Shell so Switching Tabs Never Jumps or Shrinks */}
            <div className="grid grid-cols-12">
              {/* Left Studio Sidebar (All 11 Modules) */}
              <aside className="col-span-3 hidden border-r border-slate-200 bg-slate-50/85 p-3 lg:block xl:col-span-2 dark:border-slate-800/90 dark:bg-[#0A101E]">
                <button
                  type="button"
                  onClick={() => setActiveTab("overview")}
                  className="w-full rounded-xl border border-slate-200/90 bg-white p-2 text-left transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111A2E] dark:hover:bg-slate-800/70"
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

                <div className="mt-2.5 space-y-0.5">
                  {SIDEBAR_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveTab(item.id)}
                        className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[10.5px] font-medium transition-colors ${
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

              {/* Fixed-Height Right Workspace Canvas (Zero Height Shift Across All 11 Tabs) */}
              <div className="col-span-12 flex flex-col justify-between gap-3 p-3.5 lg:col-span-9 lg:h-[516px] xl:col-span-10">
                {/* Row 1: 4 Dynamic Module KPIs */}
                <div className="grid shrink-0 grid-cols-2 gap-3 sm:grid-cols-4">
                  {activeKpis.map((kpi) => {
                    const KpiIcon = kpi.icon;
                    return (
                      <button
                        key={`${activeTab}-${kpi.label}`}
                        type="button"
                        onClick={() => {
                          if (kpi.targetTab) setActiveTab(kpi.targetTab);
                        }}
                        className="rounded-xl border border-slate-200 bg-slate-50/90 p-2.5 text-left transition-colors hover:bg-slate-100/80 dark:border-slate-800 dark:bg-[#111A2E]/90 dark:hover:bg-slate-800/60"
                      >
                        <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                          <span className="truncate">{kpi.label}</span>
                          <KpiIcon className={`h-3.5 w-3.5 shrink-0 ${accentIconClass(kpi.accent)}`} />
                        </div>
                        <div className="mt-1 flex items-baseline gap-2">
                          <span className="truncate text-base font-extrabold text-slate-900 dark:text-white">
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

                {/* Row 2: Main Dynamic Module Workspace (flex-1 so height stays locked) */}
                <div className="min-h-0 flex-1 overflow-hidden">
                  {/* 1. OVERVIEW & BRAND DNA (Initial Default Hub View) */}
                  {activeTab === "overview" && (
                    <div className="grid h-full grid-cols-12 gap-3">
                      <div className="col-span-12 flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/85 p-3.5 md:col-span-7 dark:border-slate-800 dark:bg-[#111A2E]/85">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                              Overview &amp; Brand DNA Sync
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">
                              Voice, ICP &amp; 168 sitemap URLs powering every Studio tool
                            </div>
                          </div>
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
                            Brand DNA 100%
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-[10px]">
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
                      </div>

                      <div className="col-span-12 flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/85 p-3.5 md:col-span-5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                        <div className="flex items-center justify-between">
                          <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                            Sitemap Pillar Coverage
                          </div>
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                            12 Hubs Live
                          </span>
                        </div>
                        <div className="space-y-2">
                          {[
                            { label: "AI Content Writing", pct: "96%" },
                            { label: "On-Page & AEO Guides", pct: "92%" },
                            { label: "Technical SEO Tools", pct: "89%" },
                            { label: "Guided Social Authority", pct: "94%" },
                          ].map((p) => (
                            <div key={p.label}>
                              <div className="flex justify-between text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                                <span>{p.label}</span>
                                <span>{p.pct}</span>
                              </div>
                              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                                <div className="h-full rounded-full bg-gradient-to-r from-[#5271FF] to-sky-400" style={{ width: p.pct }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 2. KEYWORD RESEARCH (100% Dedicated Keyword List + Cluster Breakdown) */}
                  {activeTab === "keywords" && (
                    <div className="grid h-full grid-cols-12 gap-3">
                      <div className="col-span-12 flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/85 p-3.5 md:col-span-8 dark:border-slate-800 dark:bg-[#111A2E]/85">
                        <div className="flex items-center justify-between gap-2 pb-1.5">
                          <div>
                            <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                              Keyword Opportunities ({visibleKeywords.length} Shown · Batch {batchIndex + 1}/3)
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">
                              Zero overlap against your 168 synced sitemap URLs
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

                        <div className="divide-y divide-slate-200/80 border-t border-slate-200/80 dark:divide-slate-800/80 dark:border-slate-800/80">
                          {visibleKeywords.map((row) => (
                            <div
                              key={row.keyword}
                              className="flex items-center justify-between gap-2 py-1.5 text-[10.5px]"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="truncate font-bold text-slate-800 dark:text-slate-100">
                                  {row.keyword}
                                </div>
                                <div className="text-[9.5px] text-slate-500 dark:text-slate-400">
                                  {row.cluster}
                                </div>
                              </div>
                              <span className="hidden text-[9.5px] font-semibold text-slate-600 sm:inline dark:text-slate-300">
                                {row.vol}
                              </span>
                              <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
                                {row.kd}
                              </span>
                              <span className="hidden rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[9px] font-semibold text-slate-600 sm:inline-flex dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                {row.intent}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="col-span-12 flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/85 p-3.5 md:col-span-4 dark:border-slate-800 dark:bg-[#111A2E]/85">
                        <div className="flex items-center justify-between">
                          <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                            Topic Cluster Density
                          </div>
                          <span className="text-[10px] font-bold text-[#4361EE] dark:text-[#8CA3FF]">
                            70 Total
                          </span>
                        </div>
                        <div className="space-y-2.5">
                          {[
                            { label: "AEO & AI Overviews", count: "24 kws", pct: "88%" },
                            { label: "Technical Schema", count: "18 kws", pct: "72%" },
                            { label: "Workflow Comparison", count: "15 kws", pct: "62%" },
                            { label: "Distribution Ops", count: "13 kws", pct: "54%" },
                          ].map((c) => (
                            <div key={c.label}>
                              <div className="flex justify-between text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                                <span>{c.label}</span>
                                <span>{c.count}</span>
                              </div>
                              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                                <div className="h-full rounded-full bg-[#5271FF]" style={{ width: c.pct }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 3. CONTENT WRITER (Article Editor Canvas + E-E-A-T Live Bars) */}
                  {activeTab === "writer" && (
                    <div className="grid h-full grid-cols-12 gap-3">
                      <div className="col-span-12 flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/85 p-3.5 md:col-span-7 dark:border-slate-800 dark:bg-[#111A2E]/85">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                              Long-Form E-E-A-T Article Editor
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">
                              Draft: Google AI Overviews Ranking Signals (2,480 words)
                            </div>
                          </div>
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
                            Auto-Saved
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
                          <div className="grid grid-cols-2 gap-1.5 border-t border-slate-100 pt-2 text-[9.5px] dark:border-slate-800">
                            <div className="rounded bg-slate-50 px-2 py-1 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                              H2 · 4 Core E-E-A-T Citation Signals
                            </div>
                            <div className="rounded bg-slate-50 px-2 py-1 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                              H2 · Live Sitemap Internal Linking
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="col-span-12 flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/85 p-3.5 md:col-span-5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                        <div className="flex items-center justify-between">
                          <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                            Live E-E-A-T Quality Meter
                          </div>
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="h-3 w-3" />
                            94 / 100
                          </span>
                        </div>
                        <div className="space-y-2.5">
                          {EEAT_BARS.map((bar) => (
                            <div key={bar.label}>
                              <div className="flex justify-between text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                                <span>{bar.label}</span>
                                <span>{bar.score}%</span>
                              </div>
                              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                                <div className="h-full rounded-full bg-gradient-to-r from-[#5271FF] to-sky-400" style={{ width: bar.width }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 4. SOCIAL & VIDEO STUDIO (Full Platform Cards Grid with Icons/Badges) */}
                  {activeTab === "social" && (
                    <div className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/85 p-3.5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                            14+ Platform-Native Social &amp; Video Studio
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            Platform DNA audit, grounded post ideas, media gates &amp; direct OAuth publishing
                          </div>
                        </div>
                        <span className="rounded-md bg-[#5271FF]/15 px-2 py-0.5 text-[9.5px] font-bold text-[#4361EE] dark:text-[#8CA3FF]">
                          {currentSocial.name} · {currentSocial.format}
                        </span>
                      </div>

                      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {SOCIAL_CHANNELS.map((ch) => {
                          const selected = activeChannel === ch.name;
                          return (
                            <button
                              key={ch.name}
                              type="button"
                              onClick={() => setActiveChannel(ch.name)}
                              className={`flex flex-col justify-between rounded-lg border p-2.5 text-left transition-colors ${
                                selected
                                  ? "border-[#5271FF] bg-white shadow-sm dark:border-[#5271FF] dark:bg-slate-800/90"
                                  : "border-slate-200 bg-white/85 hover:bg-white dark:border-slate-800 dark:bg-slate-900/75 dark:hover:bg-slate-800/60"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1.5">
                                <span className={`inline-flex h-6 w-6 items-center justify-center rounded-md text-[9px] font-extrabold ${ch.badgeClass}`}>
                                  {ch.code}
                                </span>
                                <span className="truncate text-[9px] font-semibold text-slate-500 dark:text-slate-400">
                                  {ch.format}
                                </span>
                              </div>
                              <div className="mt-2 truncate text-[10.5px] font-bold text-slate-900 dark:text-white">
                                {ch.name}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 5. EMAIL NEWSLETTER (Composer Preview + A/B Subject Predictor) */}
                  {activeTab === "newsletter" && (
                    <div className="grid h-full grid-cols-12 gap-3">
                      <div className="col-span-12 flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/85 p-3.5 md:col-span-7 dark:border-slate-800 dark:bg-[#111A2E]/85">
                        <div className="flex items-center justify-between">
                          <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                            Newsletter Issue Composer ({activeEsp})
                          </div>
                          <span className="text-[9.5px] font-bold text-emerald-600 dark:text-emerald-400">
                            {currentNewsletter.openRate} Est. Open
                          </span>
                        </div>
                        <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3 text-[10px] dark:border-slate-800 dark:bg-slate-900/75">
                          <div className="flex items-center justify-between border-b border-slate-100 pb-1.5 text-[9.5px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                            <span>From: Do It With AI Weekly</span>
                            <span>Audience: All Subscribers</span>
                          </div>
                          <div className="font-bold text-slate-900 dark:text-white">
                            Subject: {currentNewsletter.subject}
                          </div>
                          <div className="leading-relaxed text-slate-600 dark:text-slate-300">
                            • Key E-E-A-T ranking shift across 168 audited URLs<br />
                            • 1-click internal linking checklist with zero cannibalization<br />
                            • Direct link CTA to your published long-form guide
                          </div>
                        </div>
                      </div>

                      <div className="col-span-12 flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/85 p-3.5 md:col-span-5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                        <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                          A/B Subject Line Variants
                        </div>
                        <div className="space-y-2">
                          {NEWSLETTER_SUBJECTS.map((item, idx) => (
                            <button
                              key={item.subject}
                              type="button"
                              onClick={() => setSubjectIndex(idx)}
                              className={`w-full rounded-lg border p-2 text-left text-[10px] transition-colors ${
                                subjectIndex === idx
                                  ? "border-[#5271FF] bg-white dark:bg-slate-800"
                                  : "border-slate-200 bg-white/80 hover:bg-white dark:border-slate-800 dark:bg-slate-900/75"
                              }`}
                            >
                              <div className="flex items-center justify-between font-bold text-slate-800 dark:text-white">
                                <span>Variant {idx + 1} · {item.angle}</span>
                                <span className="text-emerald-600 dark:text-emerald-400">{item.openRate}</span>
                              </div>
                              <div className="mt-0.5 truncate text-[9.5px] text-slate-500 dark:text-slate-400">
                                {item.subject}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 6. ON-PAGE SEO (36-Factor Audit + Circular SVG Score Gauge) */}
                  {activeTab === "onpage" && (
                    <div className="grid h-full grid-cols-12 gap-3">
                      <div className="col-span-12 flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/85 p-3.5 md:col-span-7 dark:border-slate-800 dark:bg-[#111A2E]/85">
                        <div className="flex items-center justify-between pb-1.5">
                          <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                            On-Page SEO &amp; AEO Factor Audit
                          </div>
                          <span className="text-[9.5px] font-bold text-emerald-600 dark:text-emerald-400">
                            {onPagePatched ? "5 / 5 Passed" : "4 / 5 Passed"}
                          </span>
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
                      </div>

                      <div className="col-span-12 flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/85 p-3.5 md:col-span-5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                        <div className="flex items-center gap-3">
                          <CircularScoreRing
                            score={onPagePatched ? 99 : 94}
                            label="SEO Score"
                            color="#10B981"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                              AEO Citation Readiness
                            </div>
                            <div className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                              {onPagePatched
                                ? "All 26 NLP entities & FAQ schema patched."
                                : "Apply 1-click patch to reach 99/100."}
                            </div>
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          {[
                            { label: "Heading Hierarchy", pct: "100%" },
                            { label: "JSON-LD Schema", pct: "96%" },
                            { label: "NLP Entity Density", pct: onPagePatched ? "100%" : "88%" },
                          ].map((m) => (
                            <div key={m.label}>
                              <div className="flex justify-between text-[9.5px] font-semibold text-slate-600 dark:text-slate-300">
                                <span>{m.label}</span>
                                <span>{m.pct}</span>
                              </div>
                              <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                                <div className="h-full rounded-full bg-emerald-500" style={{ width: m.pct }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 7. TECHNICAL SEO (AI Crawler Matrix + Circular CWV Health Gauge) */}
                  {activeTab === "technical" && (
                    <div className="grid h-full grid-cols-12 gap-3">
                      <div className="col-span-12 flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/85 p-3.5 md:col-span-7 dark:border-slate-800 dark:bg-[#111A2E]/85">
                        <div className="flex items-center justify-between pb-1.5">
                          <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                            Technical SEO &amp; AI Crawler Matrix
                          </div>
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
                            4 / 4 Allowed
                          </span>
                        </div>
                        <div className="divide-y divide-slate-200/80 rounded-lg border border-slate-200 bg-white px-3 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/75">
                          {TECHNICAL_BOTS.map((row) => (
                            <div key={row.bot} className="flex items-center justify-between py-2 text-[10px]">
                              <span className="font-bold text-slate-800 dark:text-slate-100">{row.bot}</span>
                              <span className="text-slate-500 dark:text-slate-400">{row.sitemap}</span>
                              <span className="font-bold text-emerald-600 dark:text-emerald-400">{row.access}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="col-span-12 flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/85 p-3.5 md:col-span-5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                        <div className="flex items-center gap-3">
                          <CircularScoreRing score={99} label="CWV Edge" color="#5271FF" />
                          <div className="min-w-0">
                            <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                              Cloudflare Edge Health
                            </div>
                            <div className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                              42ms TTFB · Strict HSTS · 0 Broken URLs
                            </div>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-[10px]">
                          <div className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-900/75">
                            <div className="text-[9px] text-slate-500">Canonical Tags</div>
                            <div className="font-bold text-slate-900 dark:text-white">168 / 168</div>
                          </div>
                          <div className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-900/75">
                            <div className="text-[9px] text-slate-500">Redirect Chains</div>
                            <div className="font-bold text-emerald-600 dark:text-emerald-400">0 Found</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 8. OFF-PAGE SEO (Backlink Assets + Anchor Diversity Bars) */}
                  {activeTab === "offpage" && (
                    <div className="grid h-full grid-cols-12 gap-3">
                      <div className="col-span-12 flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/85 p-3.5 md:col-span-7 dark:border-slate-800 dark:bg-[#111A2E]/85">
                        <div className="flex items-center justify-between pb-1.5">
                          <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white">
                            <Link2 className="h-3.5 w-3.5 text-[#5271FF]" />
                            <span>Off-Page Backlink Campaigns</span>
                          </div>
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                            54 Qualified Sites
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
                                  ? "border-[#5271FF] bg-white dark:bg-slate-800"
                                  : "border-slate-200 bg-white/80 hover:bg-white dark:border-slate-800 dark:bg-slate-900/75"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-slate-900 dark:text-white">{item.asset}</span>
                                <span className="font-semibold text-[#4361EE] dark:text-[#8CA3FF]">{item.type}</span>
                              </div>
                              <div className="mt-0.5 text-slate-500 dark:text-slate-400">{item.targets}</div>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="col-span-12 flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/85 p-3.5 md:col-span-5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                        <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                          Authority &amp; Anchor Profile
                        </div>
                        <div className="space-y-2.5">
                          {[
                            { label: "Branded Anchors", pct: "68%" },
                            { label: "Partial-Match SEO", pct: "22%" },
                            { label: "Natural Naked URLs", pct: "10%" },
                            { label: "High-DR Referrals (DR 65+)", pct: "84%" },
                          ].map((b) => (
                            <div key={b.label}>
                              <div className="flex justify-between text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                                <span>{b.label}</span>
                                <span>{b.pct}</span>
                              </div>
                              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                                <div className="h-full rounded-full bg-[#5271FF]" style={{ width: b.pct }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 9. EDITORIAL PLANNER (Full-Width 2-Week Visual Content Calendar Grid) */}
                  {activeTab === "planner" && (
                    <div className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/85 p-3.5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                          Editorial Publishing Calendar — January 2027
                        </div>
                        <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                          Authority Auto-Space Active
                        </span>
                      </div>

                      <div className="mt-2 grid grid-cols-7 gap-1.5">
                        {CALENDAR_DAYS.map((slot) => {
                          const matches = plannerFilter === "All" || slot.status === plannerFilter;
                          return (
                            <div
                              key={slot.day}
                              className={`flex flex-col justify-between rounded-lg border p-2 text-[9px] transition-opacity ${
                                matches
                                  ? "border-slate-200 bg-white opacity-100 dark:border-slate-800 dark:bg-slate-900/80"
                                  : "border-slate-200/50 bg-white/40 opacity-35 dark:border-slate-800/50 dark:bg-slate-900/30"
                              }`}
                            >
                              <div className="flex items-center justify-between text-[8.5px] font-bold text-slate-400">
                                <span>{slot.dow}</span>
                                <span className="text-slate-700 dark:text-slate-200">{slot.day}</span>
                              </div>
                              <div className="mt-1.5 truncate font-bold text-slate-900 dark:text-white">
                                {slot.title}
                              </div>
                              <div className="mt-1 flex items-center justify-between">
                                <span className="rounded bg-[#5271FF]/15 px-1 py-0.5 text-[8px] font-bold text-[#4361EE] dark:text-[#8CA3FF]">
                                  {slot.type}
                                </span>
                                <span className="text-[8px] font-semibold text-emerald-600 dark:text-emerald-400">
                                  {slot.status}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 10. PROMPT VAULT (Clean Card Grid of Reusable Prompts) */}
                  {activeTab === "prompts" && (
                    <div className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/85 p-3.5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                          650+ Curated SEO &amp; Content Prompt Vault
                        </div>
                        <span className="text-[10px] font-semibold text-[#4361EE] dark:text-[#8CA3FF]">
                          Brand DNA Auto-Injected
                        </span>
                      </div>

                      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {visiblePrompts.slice(0, 6).map((card) => (
                          <div
                            key={card.id}
                            className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-2.5 text-[10px] dark:border-slate-800 dark:bg-slate-900/75"
                          >
                            <div>
                              <span className="inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[8.5px] font-bold text-[#4361EE] dark:bg-slate-800 dark:text-[#8CA3FF]">
                                {card.category}
                              </span>
                              <div className="mt-1 truncate font-bold text-slate-900 dark:text-white">
                                {card.title}
                              </div>
                              <div className="mt-0.5 line-clamp-2 text-[9px] text-slate-500 dark:text-slate-400">
                                {card.desc}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 11. DOIT AI CHAT (Dedicated Conversational Strategist Workspace) */}
                  {activeTab === "doitai" && (
                    <div className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/85 p-3.5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white">
                          <Bot className="h-3.5 w-3.5 text-[#5271FF]" />
                          <span>DoIt AI Strategist Chat</span>
                        </div>
                        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
                          Grounded in 168 URLs
                        </span>
                      </div>

                      <div className="my-2 space-y-2 text-[10px]">
                        <div className="ml-auto max-w-[82%] rounded-xl rounded-tr-sm bg-[#5271FF] px-3 py-2 font-medium text-white">
                          {currentChat.userMsg}
                        </div>
                        <div className="mr-auto max-w-[90%] rounded-xl rounded-tl-sm border border-slate-200 bg-white p-2.5 text-slate-700 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-200">
                          <div className="leading-relaxed">{currentChat.aiReply}</div>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {currentChat.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded bg-slate-100 px-1.5 py-0.5 text-[8.5px] font-bold text-[#4361EE] dark:bg-slate-800 dark:text-[#8CA3FF]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[10px] text-slate-400 dark:border-slate-700 dark:bg-slate-900/80">
                        <span>Ask DoIt AI about rankings, internal links, or content gaps…</span>
                        <span className="rounded bg-[#5271FF] px-2 py-0.5 text-[9px] font-bold text-white">
                          Send
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Row 3 (Exposed Bottom Interactive Strip): Consistent Height Across All 11 Tabs */}
                <div className="shrink-0">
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
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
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
                        <div className="mt-1.5 truncate rounded-lg bg-white px-2.5 py-1.5 text-[10px] text-slate-600 dark:bg-slate-900/75 dark:text-slate-300">
                          {currentTone.sample}
                        </div>
                      </div>

                      <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-6 dark:border-slate-800 dark:bg-[#111A2E]/85">
                        <div className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                          Connected Website &amp; Live Studio Sync
                        </div>
                        <div className="mt-2 grid grid-cols-3 gap-2 text-center text-[10px]">
                          {[
                            ["XML Sitemap", "168 URLs"],
                            ["AI Engines", "AEO Ready"],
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

                  {activeTab === "keywords" && (
                    <div className="grid grid-cols-12 gap-3">
                      <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-8 dark:border-slate-800 dark:bg-[#111A2E]/85">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                            Filter Keywords by Search Intent
                          </span>
                          <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                            {visibleKeywords.length} Matching Keywords
                          </span>
                        </div>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {["All", "Informational", "Comparison", "Commercial"].map((intent) => (
                            <button
                              key={intent}
                              type="button"
                              onClick={() => setIntentFilter(intent)}
                              className={`rounded-md border px-2.5 py-0.5 text-[9px] font-semibold transition-colors ${
                                intentFilter === intent
                                  ? "border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900"
                                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                              }`}
                            >
                              {intent}
                            </button>
                          ))}
                        </div>
                        <div className="mt-1.5 truncate rounded-lg bg-white px-2.5 py-1.5 text-[10px] text-slate-600 dark:bg-slate-900/75 dark:text-slate-300">
                          Top Pick: <strong>{visibleKeywords[0]?.keyword}</strong> ({visibleKeywords[0]?.vol} · {visibleKeywords[0]?.kd})
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveTab("writer")}
                        className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 text-left transition-colors hover:bg-slate-100 md:col-span-4 dark:border-slate-800 dark:bg-[#111A2E]/85 dark:hover:bg-slate-800/60"
                      >
                        <div className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                          Send to Content Writer →
                        </div>
                        <div className="mt-1.5 rounded-lg bg-white p-2 text-[10px] text-slate-600 dark:bg-slate-900/75 dark:text-slate-300">
                          Launch a full E-E-A-T draft directly from any keyword cluster.
                        </div>
                      </button>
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
                            Applied Live
                          </span>
                        </div>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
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
                        <div className="mt-1.5 truncate rounded-lg bg-white px-2.5 py-1.5 text-[10px] text-slate-700 dark:bg-slate-900/75 dark:text-slate-200">
                          <strong className="text-emerald-600 dark:text-emerald-400">Done:</strong>{" "}
                          {currentWriterAction.result}
                        </div>
                      </div>

                      <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                        <div className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                          Ready to Export &amp; Publish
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
                            {currentSocial.name} — Live Hook &amp; Format Preview
                          </span>
                          <span className="text-[9px] font-bold text-[#4361EE] dark:text-[#8CA3FF]">
                            {currentSocial.format}
                          </span>
                        </div>
                        <div className="mt-1.5 rounded-lg bg-white px-2.5 py-2 text-[10px] text-slate-700 dark:bg-slate-900/75 dark:text-slate-200">
                          <strong>&ldquo;{currentSocial.hook}&rdquo;</strong> — {currentSocial.preview}
                        </div>
                      </div>

                      <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-4 dark:border-slate-800 dark:bg-[#111A2E]/85">
                        <div className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                          Platform CTA
                        </div>
                        <div className="mt-1.5 rounded-lg bg-white p-2 text-[10px] text-slate-700 dark:bg-slate-900/75 dark:text-slate-200">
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
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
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
                        <div className="mt-1.5 truncate rounded-lg bg-white px-2.5 py-1.5 text-[10px] text-slate-600 dark:bg-slate-900/75 dark:text-slate-300">
                          Clean inline CSS + verified UTM links pre-formatted for <strong>{activeEsp}</strong>.
                        </div>
                      </div>

                      <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                        <div className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                          Active Subject Line
                        </div>
                        <div className="mt-1.5 truncate rounded-lg bg-white p-2 text-[10px] font-semibold text-slate-800 dark:bg-slate-900/75 dark:text-slate-100">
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
                        <div className="mt-1.5 rounded-lg bg-white px-2.5 py-2 text-[10px] text-slate-700 dark:bg-slate-900/75 dark:text-slate-200">
                          {onPagePatched
                            ? "All 26 NLP entities, FAQPage JSON-LD schema, and 8 sitemap links verified at 99/100."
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
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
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
                        <div className="mt-1.5 truncate rounded-lg bg-white px-2.5 py-1.5 text-[10px] text-slate-600 dark:bg-slate-900/75 dark:text-slate-300">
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
                            Active PR Pitch Angle
                          </span>
                          <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                            {currentOffpage.targets}
                          </span>
                        </div>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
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
                        <div className="mt-1.5 truncate rounded-lg bg-white px-2.5 py-1.5 text-[10px] text-slate-700 dark:bg-slate-900/75 dark:text-slate-200">
                          {currentOffpage.pitch}
                        </div>
                      </div>

                      <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-4 dark:border-slate-800 dark:bg-[#111A2E]/85">
                        <div className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                          Outreach Status
                        </div>
                        <div className="mt-1.5 rounded-lg bg-white p-2 text-[10px] text-slate-600 dark:bg-slate-900/75 dark:text-slate-300">
                          54 verified editor contacts matched by topical authority.
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === "planner" && (
                    <div className="grid grid-cols-12 gap-3">
                      <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-7 dark:border-slate-800 dark:bg-[#111A2E]/85">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                            Highlight Calendar Slots by Status
                          </span>
                          <span className="text-[9px] font-bold text-[#4361EE] dark:text-[#8CA3FF]">
                            Filter: {plannerFilter}
                          </span>
                        </div>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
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
                        <div className="mt-1.5 truncate rounded-lg bg-white px-2.5 py-1.5 text-[11px] text-slate-600 dark:bg-slate-900/75 dark:text-slate-300">
                          Every campaign syncs website articles, email newsletters &amp; guided social slots in one calendar.
                        </div>
                      </div>

                      <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-5 dark:border-slate-800 dark:bg-[#111A2E]/85">
                        <div className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                          Next Publish Window
                        </div>
                        <div className="mt-1.5 rounded-lg bg-white p-2 text-[10px] text-slate-600 dark:bg-slate-900/75 dark:text-slate-300">
                          <strong>Mon 15</strong> · AI Overviews Signals + 7-Slide IG Carousel
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === "prompts" && (
                    <div className="grid grid-cols-12 gap-3">
                      <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-8 dark:border-slate-800 dark:bg-[#111A2E]/85">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                            Filter Prompt Vault Category
                          </span>
                          <span className="text-[9px] font-bold text-[#4361EE] dark:text-[#8CA3FF]">
                            {visiblePrompts.length} Templates Shown
                          </span>
                        </div>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {["All", "AEO & GEO", "Keyword Strategy", "Technical SEO", "Social & Video"].map((cat) => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setPromptFilter(cat)}
                              className={`rounded-md border px-2.5 py-0.5 text-[9px] font-semibold transition-colors ${
                                promptFilter === cat
                                  ? "border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900"
                                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                              }`}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveTab("doitai")}
                        className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 text-left transition-colors hover:bg-slate-100 md:col-span-4 dark:border-slate-800 dark:bg-[#111A2E]/85 dark:hover:bg-slate-800/60"
                      >
                        <div className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                          Open in DoIt AI Chat →
                        </div>
                        <div className="mt-1.5 rounded-lg bg-white p-2 text-[10px] text-slate-600 dark:bg-slate-900/75 dark:text-slate-300">
                          Run any saved vault prompt with your live Brand DNA.
                        </div>
                      </button>
                    </div>
                  )}

                  {activeTab === "doitai" && (
                    <div className="grid grid-cols-12 gap-3">
                      <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-8 dark:border-slate-800 dark:bg-[#111A2E]/85">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                            Try a Live Strategist Prompt
                          </span>
                          <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                            Click to Switch Chat
                          </span>
                        </div>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {DOIT_CHAT_THREADS.map((th) => (
                            <button
                              key={th.id}
                              type="button"
                              onClick={() => setActiveChatId(th.id)}
                              className={`rounded-md border px-2.5 py-0.5 text-[9px] font-semibold transition-colors ${
                                activeChatId === th.id
                                  ? "border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900"
                                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                              }`}
                            >
                              {th.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="col-span-12 rounded-xl border border-slate-200 bg-slate-50/85 p-3 md:col-span-4 dark:border-slate-800 dark:bg-[#111A2E]/85">
                        <div className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                          Workspace Grounding
                        </div>
                        <div className="mt-1.5 rounded-lg bg-white p-2 text-[10px] text-slate-600 dark:bg-slate-900/75 dark:text-slate-300">
                          Reads Brand DNA, 168 URLs &amp; active drafts automatically.
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Row 4: Full Bottom Module Dock (All 11 Studio Views Clickable) */}
                <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/90 px-3 py-1.5 text-[10px] dark:border-slate-800 dark:bg-[#111A2E]/90">
                  <div className="flex items-center gap-2 font-semibold text-slate-600 dark:text-slate-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span>
                      Active:{" "}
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
