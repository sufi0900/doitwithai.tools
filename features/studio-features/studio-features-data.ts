import type { StudioSocialChannelId } from "@/lib/studio/social-infographic-bridge";

export interface FeatureJumpItem {
  id: string;
  label: string;
  shortLabel: string;
  count: string;
}

export interface StudioExplorerTab {
  id: string;
  badge: string;
  title: string;
  tagline: string;
  description: string;
  href: string;
  ctaLabel: string;
  highlights: string[];
  workflowSteps: Array<{ label: string; detail: string }>;
  metrics: Array<{ label: string; value: string }>;
}

export interface SocialPlatformFeature {
  id: StudioSocialChannelId;
  name: string;
  studioTitle: string;
  category: "visual" | "video" | "community";
  aspectLabel: string;
  formatTag: string;
  directPublish?: "text-image" | "video";
  summary: string;
  deliverables: string[];
  href: string;
}

export interface SeoWorkbenchCard {
  id: "on-page" | "technical" | "off-page";
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  ctaLabel: string;
  capabilities: string[];
  subViews: string[];
  overallScore: number;
  metrics: Array<{ label: string; value: string; score: number }>;
  auditChecks: Array<{ label: string; status: "pass" | "action"; note: string }>;
  sampleUrl: string;
}

export interface WorkspaceOpsCard {
  id: "planner" | "vault" | "copilot" | "standalone-tools";
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  ctaLabel: string;
  points: string[];
  badgeText: string;
}

export interface FeatureFaqItem {
  question: string;
  answer: string;
}

export const STUDIO_JUMP_ITEMS: FeatureJumpItem[] = [
  { id: "suite-explorer", label: "Studio Architecture", shortLabel: "Architecture", count: "11 Modules" },
  { id: "keyword-research", label: "Keyword Research", shortLabel: "Keywords", count: "Sitemap Diff" },
  { id: "content-writer", label: "Content Writer", shortLabel: "Writer & Visuals", count: "Editor + SVG" },
  { id: "integrations", label: "WordPress & GSC", shortLabel: "WP & GSC", count: "1-Click Sync" },
  { id: "social-studio", label: "Social & Video Studio", shortLabel: "10 Channels", count: "10 Platforms" },
  { id: "seo-workbenches", label: "SEO Workbenches", shortLabel: "SEO Audits", count: "On / Tech / Off" },
  { id: "workspace-ops", label: "Planner, Vault & Copilot", shortLabel: "Ops & Tools", count: "950+ Prompts" },
];

export const STUDIO_PROOF_STATS = [
  { value: "11", label: "Connected Studio Modules" },
  { value: "10", label: "Native Social & Video Channels" },
  { value: "SVG", label: "Editable Infographic Studio" },
  { value: "36+", label: "Live On-Page SEO & GEO Signals" },
  { value: "50+", label: "Publishing & Directive Languages" },
];

export const STUDIO_EXPLORER_TABS: StudioExplorerTab[] = [
  {
    id: "brand-dna",
    badge: "Foundation",
    title: "Overview, Brand DNA, Knowledge Vault & Search Console Sync",
    tagline: "Connect your website and upload your brand proof once so every Studio module stays grounded.",
    description:
      "Studio scans your domain to capture Brand DNA, indexes your XML sitemap, connects Google Search Console OAuth, and hosts your per-site Brand Knowledge Vault (PDFs, DOCX, URLs, YouTube transcripts, always-on editorial rules, and Vision proof images) powered by Selective Hybrid RAG.",
    href: "/studio/overview",
    ctaLabel: "Open Overview & Brand Vault",
    highlights: [
      "Per-site Brand Knowledge Vault (PDF, DOCX, URLs, YouTube, Brand Rules & Vision Proof Images)",
      "Selective Hybrid RAG (pgvector + Postgres FTS) pulls only matching section facts with zero bloat",
      "Automatic Brand DNA, logo, Author Profile & XML Sitemap sync per connected domain",
      "Google Search Console OAuth sync for real queries, clicks, CTR & cannibalization checks",
    ],
    workflowSteps: [
      { label: "1. Connect Domain", detail: "Enter your URL or connect Google Search Console OAuth." },
      { label: "2. Load Brand Vault", detail: "Upload PDFs, case studies, YouTube links, rules, and proof charts." },
      { label: "3. Selective RAG", detail: "Writer, Social, Newsletters & Copilot retrieve only exact topic matches." },
    ],
    metrics: [
      { label: "Retrieval", value: "Hybrid RAG" },
      { label: "Isolation", value: "Per-Site" },
      { label: "GSC Sync", value: "OAuth Live" },
    ],
  },
  {
    id: "keywords",
    badge: "Discovery",
    title: "Keyword Research & Topic Clusters",
    tagline: "Uncover net-new search opportunities checked against every URL already on your site.",
    description:
      "Stop publishing duplicate articles that compete against yourself. Studio compares every generated or pasted keyword against your synced sitemap, groups opportunities into semantic clusters with search intent and funnel stage, and sends winners directly to Content Writer or Social Studio in one click.",
    href: "/studio/keywords",
    ctaLabel: "Open Keyword Research",
    highlights: [
      "Sitemap-aware cannibalization detection (Net-New vs. Existing Overlap)",
      "Semantic topic clustering with Search Intent, KD estimate, and TOFU/MOFU/BOFU tags",
      "Seed-angle ideation plus bulk Manual Paste keyword import",
      "1-click handoff to Content Writer or direct multi-channel Social Post generation",
    ],
    workflowSteps: [
      { label: "1. Generate or Paste", detail: "Use Seed Angles or paste your own keyword list." },
      { label: "2. Deduplicate", detail: "Filter by Cluster, Intent, and Net-New sitemap status." },
      { label: "3. Ship to Studio", detail: "Draft a full article or generate social posts directly." },
    ],
    metrics: [
      { label: "Overlap Guard", value: "Sitemap Diff" },
      { label: "Funnel Tags", value: "TOFU–BOFU" },
      { label: "Handoff", value: "1-Click" },
    ],
  },
  {
    id: "writer",
    badge: "Flagship Engine",
    title: "Authority-First AI Content Writer & Visual Studio",
    tagline: "Human-backed, claim-verified long-form articles built for Google Search, AI Overviews, and leads.",
    description:
      "Draft publication-ready articles grounded in your Brand DNA, Selective Hybrid RAG Brand Knowledge Vault, 60-Second Voice-to-Text Expert Interview, Information Gain Gap Matrix, single-placement Vision proof images, deterministic Claim Verification Audit, and 1-Click WordPress Gutenberg publishing.",
    href: "/studio/writer",
    ctaLabel: "Open Content Writer",
    highlights: [
      "60-Second Voice-to-Text Expert Interview & Per-Article Proof Attachments (1-click save to Vault)",
      "Information Gain Gap Matrix + Live Google SERP competitor analysis on Pro & Agency",
      "Deterministic Exact-Number Claim Verification Audit + Single-Placement Vision Proof Images",
      "1-Click WordPress Gutenberg Publishing (Draft or Live) + Editable SVG Infographics & AI Photos",
    ],
    workflowSteps: [
      { label: "1. Interview & Proof", detail: "Answer 60-sec expert prompts or attach PDFs, URLs, videos & charts." },
      { label: "2. Selective RAG Draft", detail: "Generate grounded copy with real sitemap links, proof images & CTAs." },
      { label: "3. Verify & Publish", detail: "Pass Claim Verification Audit, then publish 1-Click to WordPress." },
    ],
    metrics: [
      { label: "Claim Audit", value: "Deterministic" },
      { label: "WordPress", value: "1-Click Blocks" },
      { label: "Languages", value: "50+ (RTL)" },
    ],
  },
  {
    id: "social-email",
    badge: "Distribution",
    title: "10-Channel Social Studio + 1-Click Direct Publishing",
    tagline: "Turn one article or keyword into platform-native campaigns—and publish live to 8 connected social accounts in 1 click.",
    description:
      "Repurpose any finished article—or start from a single keyword—into tailored copy, scripts, carousels, tall pins, and infographics for 10 social & video workspaces plus Email Newsletters. Connect Facebook Page, Instagram Business, Threads, LinkedIn, Pinterest, Bluesky, YouTube Shorts, and TikTok once to publish posts, infographics, and MP4 vertical videos directly from Studio.",
    href: "/studio/social",
    ctaLabel: "Open Social & Video Studio",
    highlights: [
      "Direct 1-Click Publishing to 8 connected platforms (Meta FB & IG, Threads, LinkedIn, Pinterest, Bluesky, YouTube Shorts & TikTok)",
      "10 dedicated social & video workspaces with native aspect ratios (4:5, 16:9, 2:3, 9:16)",
      "Direct vertical MP4 video uploads for YouTube Shorts & TikTok unlocked on Pro and Agency",
      "Dedicated Email Newsletter Studio with HTML export plus crisp PNG/SVG/ZIP visual packs",
    ],
    workflowSteps: [
      { label: "1. Connect Channels", detail: "Link WordPress and up to 8 social accounts once under Integrations." },
      { label: "2. Tailor Per Channel", detail: "Generate platform-native copy, scripts, and custom infographics." },
      { label: "3. Publish in 1 Click", detail: "Push live directly to your connected accounts or export PNG/SVG/HTML." },
    ],
    metrics: [
      { label: "Direct Publish", value: "8 Live APIs" },
      { label: "Workspaces", value: "10 + Email" },
      { label: "Video Upload", value: "Shorts/TikTok" },
    ],
  },
  {
    id: "seo-workbenches",
    badge: "Live Audits",
    title: "On-Page, Technical & Off-Page SEO Workbenches",
    tagline: "Three dedicated audit workbenches locked to your domain with auto-saved history.",
    description:
      "Diagnose real live URLs across 36+ On-Page SEO/AEO/GEO signals, Mobile & Desktop Core Web Vitals, AI bot crawlability, JSON-LD schema validity, domain authority gaps, linkability opportunities, and PR/outreach campaigns—all inside one connected Studio.",
    href: "/studio/on-page",
    ctaLabel: "Open SEO Workbenches",
    highlights: [
      "On-Page: 36+ SEO, AEO & GEO rubric checks, AI citation readiness & rewrite guidance",
      "Technical: Mobile/Desktop CWV (LCP, INP, CLS), Lighthouse, AI bot rules, redirects & schema",
      "Off-Page: Authority gap benchmarks, linkable asset audits, PR/HARO packs & Outreach CRM",
      "Auto-restore audit snapshots and URL history cards per connected site",
    ],
    workflowSteps: [
      { label: "1. Pick Sitemap URL", detail: "Select any synced page from your connected domain." },
      { label: "2. Run Diagnostics", detail: "Inspect On-Page, Technical CWV, or Off-Page authority gaps." },
      { label: "3. Fix & Re-Audit", detail: "Apply targeted fixes or send new linkable asset ideas to Writer." },
    ],
    metrics: [
      { label: "Workbenches", value: "3 Pillars" },
      { label: "On-Page", value: "36+ Signals" },
      { label: "Snapshots", value: "Auto-Saved" },
    ],
  },
  {
    id: "ops-copilot",
    badge: "Command & Scale",
    title: "Editorial Planner, Prompt Vault & DoIt AI Copilot",
    tagline: "Coordinate your publishing calendar, reusable prompts, and brand-aware AI strategist.",
    description:
      "Keep every article and social campaign organized on a visual Editorial Planner, launch customizable variable-driven prompts from the 950+ Prompt Vault, and consult DoIt AI—your Brand Strategist copilot grounded in your active site's Brand DNA and sitemap.",
    href: "/studio/planner",
    ctaLabel: "Open Editorial Planner",
    highlights: [
      "Visual Editorial Calendar synced with articles, statuses, and social campaigns",
      "950+ curated SEO, AEO, GEO, writing, and video prompts with editable {{variables}}",
      "DoIt AI Brand Strategist grounded in your connected website and sitemap URLs",
      "Instant access to 100+ free browser utilities and downloadable offline .ZIP packs",
    ],
    workflowSteps: [
      { label: "1. Plan Cadence", detail: "Schedule keywords, drafts, and social rollouts on the calendar." },
      { label: "2. Reuse Systems", detail: "Customize proven templates in the 950+ Prompt Vault." },
      { label: "3. Ask DoIt AI", detail: "Get site-specific strategy, gap analysis, and next-step actions." },
    ],
    metrics: [
      { label: "Prompt Vault", value: "950+ Systems" },
      { label: "Free Tools", value: "100+ Utilities" },
      { label: "Copilot", value: "Brand-Aware" },
    ],
  },
];

export const SOCIAL_PLATFORM_FEATURES: SocialPlatformFeature[] = [
  {
    id: "Instagram",
    name: "Instagram",
    studioTitle: "Visual & Carousel Studio",
    category: "visual",
    aspectLabel: "1080 × 1350 (4:5)",
    formatTag: "Carousel + Feed",
    directPublish: "text-image",
    summary:
      "4:5 multi-slide infographic carousels, step-by-step visual cards, and save-optimized feed captions built for Instagram reach.",
    deliverables: [
      "Multi-slide 4:5 carousel decks rendered from your article or keyword",
      "Slide hooks, structured captions, and niche hashtag groups",
      "1-click PNG slide export and full carousel .ZIP download",
    ],
    href: "/studio/social?channel=Instagram",
  },
  {
    id: "Facebook",
    name: "Facebook",
    studioTitle: "Visual & Post Studio",
    category: "visual",
    aspectLabel: "1600 × 900 (16:9)",
    formatTag: "Landscape Card + Post",
    directPublish: "text-image",
    summary:
      "Shareable widescreen infographics paired with community-first discussion hooks designed for Facebook Pages and Groups.",
    deliverables: [
      "16:9 widescreen infographic cards tailored for feed clarity",
      "Conversation-starter post copy and clear link/CTA framing",
      "Instant SVG/PNG visual export with editable headline overlays",
    ],
    href: "/studio/social?channel=Facebook",
  },
  {
    id: "LinkedIn",
    name: "LinkedIn",
    studioTitle: "Authority & Carousel Studio",
    category: "visual",
    aspectLabel: "1080 × 1350 (4:5)",
    formatTag: "B2B Carousel + Post",
    directPublish: "text-image",
    summary:
      "Executive frameworks, comparison boards, and B2B takeaway graphics crafted for founders, marketers, and domain experts.",
    deliverables: [
      "4:5 LinkedIn document-style carousel slides and framework visuals",
      "Structured hook → insight → takeaway B2B post formatting",
      "Clean copy and slide deck export ready for PDF/image upload",
    ],
    href: "/studio/social?channel=LinkedIn",
  },
  {
    id: "X",
    name: "X (Twitter)",
    studioTitle: "Thread & Visual Card Studio",
    category: "community",
    aspectLabel: "1600 × 900 (16:9)",
    formatTag: "Thread + Data Card",
    summary:
      "Tight, high-signal threads paired with widescreen data and comparison graphics engineered for bookmarks and reposts.",
    deliverables: [
      "Numbered multi-post thread breakdowns with tight character pacing",
      "16:9 data, comparison, and framework visual cards",
      "Editable thread blocks with 1-click copy per post or full thread",
    ],
    href: "/studio/social?channel=X",
  },
  {
    id: "Threads",
    name: "Threads",
    studioTitle: "Story & Takeaway Studio",
    category: "community",
    aspectLabel: "1080 × 1350 (4:5)",
    formatTag: "Conversation + Reply",
    directPublish: "text-image",
    summary:
      "Conversational takeaway hooks, focused Topic Tags, and follow-up self-replies built for natural Threads engagement.",
    deliverables: [
      "Opening take paired with a 4:5 visual takeaway card",
      "Focused Topic Tag suggestion for discovery feeds",
      "Follow-up self-reply prompt to sustain thread momentum",
    ],
    href: "/studio/social?channel=Threads",
  },
  {
    id: "Pinterest",
    name: "Pinterest",
    studioTitle: "Tall Infographic Pin Studio",
    category: "visual",
    aspectLabel: "1000 × 1500 (2:3)",
    formatTag: "Vertical SEO Pin",
    directPublish: "text-image",
    summary:
      "Vertical 2:3 step-by-step roadmaps, keyword-rich pin titles, board ideas, and evergreen resource graphics built for Pinterest search.",
    deliverables: [
      "Tall 2:3 vertical roadmap and checklist infographic pins",
      "Pinterest-SEO optimized Pin title, description, and board taxonomy",
      "High-resolution PNG/SVG downloads ready for scheduling",
    ],
    href: "/studio/social?channel=Pinterest",
  },
  {
    id: "YouTube",
    name: "YouTube & Video",
    studioTitle: "Full Video Package & Script Studio",
    category: "video",
    aspectLabel: "1600 × 900 (16:9)",
    formatTag: "Long-Form + Shorts",
    directPublish: "video",
    summary:
      "End-to-end YouTube production kits including long-form and Shorts scripts, A/B titles, descriptions, thumbnail concepts, and tags.",
    deliverables: [
      "Full long-form video script plus companion YouTube Shorts cut",
      "3 A/B-testable title options, SEO description, chapters, and tags",
      "16:9 thumbnail concept visual and on-screen callout cues",
    ],
    href: "/studio/social?channel=YouTube",
  },
  {
    id: "TikTok",
    name: "TikTok",
    studioTitle: "Short-Form Script & SEO Studio",
    category: "video",
    aspectLabel: "1080 × 1920 (9:16)",
    formatTag: "9:16 Shootable Script",
    directPublish: "video",
    summary:
      "3-second hook variants, 30–60 second beat-by-beat shootable scripts, on-screen text overlays, and TikTok search-optimized captions.",
    deliverables: [
      "Multiple 3-second retention hooks tailored to your topic",
      "Beat-by-beat 30–60s spoken script with visual/B-roll directions",
      "On-screen text cues, 9:16 companion visual, and TikTok SEO caption",
    ],
    href: "/studio/social?channel=TikTok",
  },
  {
    id: "Reddit",
    name: "Reddit",
    studioTitle: "TL;DR Breakdown Studio",
    category: "community",
    aspectLabel: "1600 × 900 (16:9)",
    formatTag: "Community Post",
    summary:
      "Non-promotional community posts with subreddit targeting, upfront TL;DR summaries, and shadowban-safe discussion prompts.",
    deliverables: [
      "Subreddit targeting recommendations aligned with topic intent",
      "Zero-fluff value breakdown with upfront TL;DR and real takeaways",
      "Shadowban-safe discussion prompt + optional 16:9 visual chart",
    ],
    href: "/studio/social?channel=Reddit",
  },
  {
    id: "Quora",
    name: "Quora",
    studioTitle: "Expert Answer Studio",
    category: "community",
    aspectLabel: "1600 × 900 (16:9)",
    formatTag: "Direct Authority Answer",
    summary:
      "Structured answers with target question framing, 2-sentence direct answer leads, and clear proof explanations.",
    deliverables: [
      "Target question framing aligned with evergreen Quora search traffic",
      "2-sentence direct answer lead followed by structured proof points",
      "Optional 16:9 explanatory diagram to strengthen answer clarity",
    ],
    href: "/studio/social?channel=Quora",
  },
];

export const EMAIL_NEWSLETTER_FEATURES = [
  "Converts any finished article or topic keyword into a structured newsletter issue",
  "Generates high-open subject lines, preview preheaders, executive summaries, and clean CTAs",
  "Pairs every issue with customizable header infographics (Executive Brief, Process Flow, Key Metrics)",
  "Exports clean HTML email markup, plain-text copy, and high-res PNG/SVG header assets",
];

export const SEO_WORKBENCHES: SeoWorkbenchCard[] = [
  {
    id: "on-page",
    eyebrow: "Workbench 01 · Relevance & AEO",
    title: "On-Page SEO & AI Citation Workbench",
    description:
      "Audit any live page on your connected domain across 36+ On-Page SEO, Answer Engine Optimization (AEO), and Generative Engine Optimization (GEO) signals.",
    href: "/studio/on-page",
    ctaLabel: "Open On-Page SEO",
    sampleUrl: "northstarops.io/guides/b2b-onboarding-emails",
    overallScore: 91,
    metrics: [
      { label: "On-Page Signal Score", value: "91 / 100", score: 91 },
      { label: "AI Citation Readiness", value: "88 / 100", score: 88 },
      { label: "Semantic Topic Coverage", value: "94%", score: 94 },
    ],
    auditChecks: [
      { label: "H1–H3 Hierarchy & Intent Match", status: "pass", note: "1 H1, 6 H2s cleanly nested" },
      { label: "40-Word Direct Answer Lead", status: "pass", note: "Structured for AI Overviews" },
      { label: "Missing NLP Entity Coverage", status: "action", note: "Add 2 high-signal terms" },
    ],
    capabilities: [
      "36+ live webpage & HTML checks with prioritized fixes",
      "AI Citation Readiness, Information Gain, and direct-answer rubric scoring",
      "Heading hierarchy, metadata pixel checks, and semantic coverage diagnostics",
      "Auto-saved URL audit history with 1-click re-audits",
    ],
    subViews: ["36+ Rubric Audit", "AEO & GEO Signals", "Meta & Headings", "Audit History"],
  },
  {
    id: "technical",
    eyebrow: "Workbench 02 · Speed & Crawlability",
    title: "Technical SEO & Core Web Vitals Workbench",
    description:
      "Inspect real HTTP status chains, Mobile & Desktop Core Web Vitals, 4-category Lighthouse diagnostics, AI crawler rules, JSON-LD schema, and live link health.",
    href: "/studio/technical",
    ctaLabel: "Open Technical SEO",
    sampleUrl: "northstarops.io/sitemap.xml · Mobile & Desktop",
    overallScore: 94,
    metrics: [
      { label: "Largest Contentful Paint (LCP)", value: "1.6s · Good", score: 92 },
      { label: "Interaction to Next Paint (INP)", value: "84ms · Good", score: 95 },
      { label: "AI Crawler Access (robots.txt)", value: "4 / 4 Allowed", score: 100 },
    ],
    auditChecks: [
      { label: "GPTBot, ClaudeBot & PerplexityBot", status: "pass", note: "Explicitly allowed in robots.txt" },
      { label: "JSON-LD Article & Breadcrumb Schema", status: "pass", note: "Zero syntax or missing fields" },
      { label: "Hero Image Preload Hint", status: "action", note: "Shave ~180ms on mobile LCP" },
    ],
    capabilities: [
      "Mobile & Desktop Core Web Vitals (LCP, INP, CLS, FCP, TBT) + affected resources",
      "HTTP redirect chain tracing, canonicals, HTTPS/HSTS & security headers",
      "robots.txt AI bot permission inspector (GPTBot, ClaudeBot, PerplexityBot, Google-Extended)",
      "Live JSON-LD structured data validation, broken link checks & hreflang audit",
    ],
    subViews: ["Core Web Vitals", "Crawl & AI Bots", "Redirects & Headers", "Schema & Links"],
  },
  {
    id: "off-page",
    eyebrow: "Workbench 03 · Authority & PR",
    title: "Off-Page SEO, Backlink Radar & Outreach CRM",
    description:
      "Benchmark domain authority against competitors, uncover page-level linkability plays, generate PR/HARO outreach packs, and manage prospects in a built-in CRM.",
    href: "/studio/off-page",
    ctaLabel: "Open Off-Page SEO",
    sampleUrl: "northstarops.io vs. 3 Page-One Competitors",
    overallScore: 84,
    metrics: [
      { label: "Linkable Asset Readiness", value: "84 / 100", score: 84 },
      { label: "Anchor Text Diversity", value: "Healthy · 78%", score: 78 },
      { label: "Active PR Prospects", value: "14 Queued", score: 70 },
    ],
    auditChecks: [
      { label: "Branded vs. Exact-Match Anchors", status: "pass", note: "Balanced natural ratio" },
      { label: "Original Data / Calculator Hook", status: "pass", note: "High editorial citation fit" },
      { label: "Unlinked Brand Mentions Found", status: "action", note: "6 outreach drafts ready in CRM" },
    ],
    capabilities: [
      "Domain Authority gap benchmarks and page-level linkability audits",
      "Citation targets, prospecting search operators & broken-link plays",
      "Verified backlink checker, anchor-text diversity summary & disavow helpers",
      "AI PR/HARO outreach email packs + built-in prospect status Outreach CRM",
    ],
    subViews: ["Link Opportunities", "Authority Gap", "Backlinks & Anchors", "PR & Outreach CRM"],
  },
];

export const WORKSPACE_OPS_CARDS: WorkspaceOpsCard[] = [
  {
    id: "planner",
    eyebrow: "Scheduling",
    title: "Editorial Planner & Publishing Calendar",
    badgeText: "Idea → Published",
    description:
      "Visualize your entire content pipeline across drafts, ready articles, and multi-channel social campaigns on a clean interactive calendar.",
    href: "/studio/planner",
    ctaLabel: "Open Planner",
    points: [
      "Monthly & upcoming schedule views synced with Studio articles",
      "Status tracking from Idea → Drafting → Ready → Published",
      "Spot publishing gaps at a glance across your active website",
    ],
  },
  {
    id: "vault",
    eyebrow: "Prompt Systems",
    title: "950+ Curated SEO Prompt Vault",
    badgeText: "Live {{variables}}",
    description:
      "Access structured prompt systems for AEO/GEO, Keyword Research, On-Page SEO, Technical Schema, Local SEO, Infographics, and Video Scripts.",
    href: "/studio/vault",
    ctaLabel: "Open Prompt Vault",
    points: [
      "Live inline {{variable}} editing before copying or running",
      "Organized by SEO workflow, search intent, and content format",
      "Also browsable publicly across our dedicated Prompt Library",
    ],
  },
  {
    id: "copilot",
    eyebrow: "AI Strategist",
    title: "DoIt AI Brand Strategist Copilot",
    badgeText: "Site-Aware Chat",
    description:
      "Work with a workspace-aware AI strategist that already knows your connected domain, Brand DNA, synced sitemap URLs, and active content goals.",
    href: "/studio/do-it-ai",
    ctaLabel: "Launch DoIt AI",
    points: [
      "Grounded in your live site profile—no repeated context pasting",
      "Recommends high-leverage SEO fixes, topic clusters, and repurposing angles",
      "Available globally inside Studio via the top-bar DoIt AI drawer",
    ],
  },
  {
    id: "standalone-tools",
    eyebrow: "Open Ecosystem",
    title: "100+ Free Browser Tools & Offline .ZIP Packs",
    badgeText: "Zero Lock-In",
    description:
      "Need a single utility fast without opening a full project? Use 100+ free AI & SEO tools directly in your browser or download portable .ZIP packs.",
    href: "/tools",
    ctaLabel: "Browse 100+ Tools",
    points: [
      "Schema, SERP preview, GSC CTR, Infographic, Local SEO & Video utilities",
      "Downloadable .ZIP offline tools for local or team embed use",
      "Bookmarks and recently used tools synced with your account",
    ],
  },
];

export const STUDIO_FEATURES_FAQS: FeatureFaqItem[] = [
  {
    question: "What is included inside Do It With AI Studio?",
    answer:
      "Studio unites 11 connected modules in one workspace: Brand DNA & Sitemap Sync, Google Search Console OAuth, Keyword Research, AI SEO Content Writer with Infographic Studio, 1-Click WordPress Publishing, 10-Channel Social & Video Studio, Email Newsletters, On-Page, Technical & Off-Page SEO, Editorial Planner, Prompt Vault, and DoIt AI.",
  },
  {
    question: "How is Studio different from generic AI chat or single-purpose SEO tools?",
    answer:
      "Generic AI chats forget your domain, sitemap, and brand voice every session. Studio syncs your Brand DNA, live XML sitemap, and Google Search Console data once, then shares that exact context across cannibalization-free keyword research, internal linking, 10-channel social campaigns, and live SEO workbenches.",
  },
  {
    question: "Which social media and video platforms does Social Studio support—and which support 1-click direct publishing?",
    answer:
      "Social & Video Studio generates platform-native campaigns across 10 workspaces (Instagram, Facebook, LinkedIn, X, Threads, Pinterest, YouTube, TikTok, Reddit, and Quora) plus Email Newsletters. In addition, you can connect and publish directly in 1 click to 8 live platforms: Facebook Page, Instagram Business, Threads, LinkedIn, Pinterest, Bluesky, YouTube Shorts, and TikTok (with direct vertical MP4 uploads unlocked on Pro and Agency).",
  },
  {
    question: "Can I generate social media posts without writing an article first?",
    answer:
      "Yes. You can repurpose any finished article from Content Writer across all 10 channels in one click, or generate platform-native social posts directly from any keyword inside Keyword Research or any individual Social Studio channel with full Brand DNA context automatically.",
  },
  {
    question: "How does Studio help content rank in Google Search and AI Overviews?",
    answer:
      "Studio combines sitemap-aware cannibalization checks, direct-answer section framing, automatic internal links, verified external citations, built-in readability control, and 36+ On-Page & AI Citation Readiness checks—alongside robots.txt AI crawler audits in Technical SEO.",
  },
  {
    question: "Do I have to connect a website to start using Do It With AI Studio?",
    answer:
      "No. You can start immediately using Quick Article mode, direct social campaigns, or our 100+ free browser tools without connecting a domain. Connecting your site unlocks Brand DNA extraction, live sitemap internal linking, cannibalization guards, and all three live SEO Workbenches.",
  },
  {
    question: "Can I manage multiple websites or client domains in one account?",
    answer:
      "Yes. The Workspace Hub and top website switcher let you maintain dedicated Brand DNA profiles, synced XML sitemaps, keyword clusters, article libraries, 10-channel social packs, and saved SEO audit histories per website with strict site-level isolation across every Studio module.",
  },
  {
    question: "Which plans include Live Google SERP & Real-Time Web Research?",
    answer:
      "Free and Starter plans use Standard Studio Research—combining your Brand DNA, synced XML sitemap internal linking, brief directives, and verified references for structured drafts. Pro and Agency plans unlock Live Google SERP & Real-Time Web Research, adding real-time authoritative citations, live competitor H2 & word-count benchmarks, and People Also Ask insights.",
  },
  {
    question: "Can I publish directly to WordPress and connect Google Search Console?",
    answer:
      "Yes—both 1-Click WordPress Gutenberg Publishing and Google Search Console OAuth sync are included starting on the Free plan. Connect WordPress to push Draft or Live posts with automatic Media Library image uploads and Yoast/Rank Math/AIOSEO meta sync, and connect Google Search Console to pull real queries, clicks, CTR, and page-level cannibalization checks.",
  },
  {
    question: "How does the Brand Knowledge Vault & Selective Hybrid RAG work across Studio?",
    answer:
      "Each connected website has its own isolated Brand Knowledge Vault where you can upload PDFs, DOCX files, reference URLs, YouTube transcripts, always-on editorial rules, and real proof screenshots. Selective Hybrid RAG (pgvector + Postgres full-text search) retrieves only the exact chunks relevant to each article section so unrelated files never bloat or derail drafts—and Pro/Agency plans sync your Vault across Social Studio, Newsletters, and DoIt AI Copilot.",
  },
  {
    question: "What are the 60-Second Expert Interview and Deterministic Claim Verification Audit?",
    answer:
      "Before drafting, Studio generates keyword-specific practitioner prompts you can answer in 60 seconds via typing or Voice-to-Text to inject real first-hand E-E-A-T insights. After drafting, the deterministic Claim Verification Audit cross-checks exact numbers and units against your Brand Vault, Expert Interview, and Research Ledger—flagging any unverified statistic as Needs Verification before you publish.",
  },
  {
    question: "What export formats are available across Writer and Visual Studios?",
    answer:
      "Publish directly via 1-Click WordPress Gutenberg (Draft or Live with automatic Media Library uploads and Yoast/Rank Math/AIOSEO meta sync), or export clean HTML, Markdown, DOCX, PDF, and Article JSON from Content Writer, editable vector SVGs and high-res PNGs from Infographic Studio, multi-slide .ZIP carousel packs from Social Studio, and ready-to-send HTML issues from Email Newsletters.",
  },
];
