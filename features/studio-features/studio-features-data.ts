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

export interface WriterCapability {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  bullets: string[];
}

export interface SocialPlatformFeature {
  id: StudioSocialChannelId;
  name: string;
  studioTitle: string;
  category: "visual" | "video" | "community";
  aspectLabel: string;
  formatTag: string;
  summary: string;
  deliverables: string[];
  href: string;
}

export interface SeoWorkbenchCard {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  ctaLabel: string;
  capabilities: string[];
  subViews: string[];
}

export interface WorkspaceOpsCard {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  ctaLabel: string;
  points: string[];
}

export interface FeatureFaqItem {
  question: string;
  answer: string;
}

export const STUDIO_JUMP_ITEMS: FeatureJumpItem[] = [
  { id: "suite-explorer", label: "Studio Architecture", shortLabel: "Overview", count: "11 Modules" },
  { id: "keyword-research", label: "Keyword Research", shortLabel: "Keywords", count: "Cannibalization-Free" },
  { id: "content-writer", label: "Content Writer", shortLabel: "Article Writer", count: "E-E-A-T + Infographics" },
  { id: "social-studio", label: "Social & Video Studio", shortLabel: "10 Channels", count: "10 Platforms" },
  { id: "email-newsletter", label: "Email Newsletter", shortLabel: "Newsletter", count: "HTML + Graphics" },
  { id: "seo-workbenches", label: "SEO Workbenches", shortLabel: "SEO Audits", count: "On / Tech / Off" },
  { id: "workspace-ops", label: "Planner, Vault & Copilot", shortLabel: "Ops & Tools", count: "950+ Prompts" },
];

export const STUDIO_PROOF_STATS = [
  { value: "11", label: "Connected Studio Modules" },
  { value: "10", label: "Native Social & Video Channels" },
  { value: "25", label: "Editable Infographic Templates" },
  { value: "36+", label: "Live On-Page SEO & GEO Signals" },
  { value: "50+", label: "Publishing & Directive Languages" },
];

export const STUDIO_EXPLORER_TABS: StudioExplorerTab[] = [
  {
    id: "brand-dna",
    badge: "Foundation",
    title: "Overview, Brand DNA, Sitemap & Search Console Sync",
    tagline: "Connect your website once so every Studio module speaks in your real voice.",
    description:
      "Studio crawls your domain, extracts your Brand DNA—positioning, audience, tone, and editorial guardrails—indexes every live URL from your XML sitemap, and connects via Google Search Console OAuth so keyword ideation, internal linking, real queries, clicks, and cannibalization checks stay 100% grounded in live site data.",
    href: "/studio/overview",
    ctaLabel: "Open Overview & Brand DNA",
    highlights: [
      "Multi-website workspace hub with clean per-site isolation",
      "Automatic Brand DNA & Author Authority Profile extraction",
      "Live XML Sitemap & Google Search Console OAuth sync for real queries, clicks, and cannibalization checks",
      "Works with a connected website or in Quick Article mode",
    ],
    workflowSteps: [
      { label: "1. Connect Domain", detail: "Enter your URL or connect Google Search Console OAuth." },
      { label: "2. Sync Sitemap & GSC", detail: "Studio maps existing pages, real Search Console queries, clicks, and voice." },
      { label: "3. Shared Context Everywhere", detail: "Writer, Keywords, Social, and DoIt AI inherit your Brand DNA and live data." },
    ],
    metrics: [
      { label: "Context Scope", value: "Site-Wide" },
      { label: "GSC Sync", value: "OAuth Live" },
      { label: "Sync Source", value: "Sitemap + GSC" },
    ],
  },
  {
    id: "keywords",
    badge: "Discovery",
    title: "Keyword Research & Topic Clusters",
    tagline: "Generate net-new topic ideas verified against every URL already on your site.",
    description:
      "Stop publishing duplicate articles that compete against yourself. Studio compares every AI-generated or manually pasted keyword against your synced sitemap, groups opportunities into semantic clusters with search intent and funnel stage, and hands winners directly to the Content Writer or Social Studio in one click.",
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
      { label: "2. Filter & Deduplicate", detail: "Filter by Cluster, Status, and Net-New sitemap status." },
      { label: "3. Ship to Writer or Social", detail: "Draft a full E-E-A-T article or generate social posts directly." },
    ],
    metrics: [
      { label: "Overlap Guard", value: "Sitemap Diff" },
      { label: "Intent Mapping", value: "TOFU–BOFU" },
      { label: "Handoff", value: "1-Click" },
    ],
  },
  {
    id: "writer",
    badge: "Flagship Engine",
    title: "E-E-A-T Content Writer & Infographic Studio",
    tagline: "Research-backed long-form articles built for Google Search and AI Overviews.",
    description:
      "Draft complete, publication-ready articles grounded in your Brand DNA and synced XML sitemap—with automatic internal links, Live Google SERP & real-time competitor gap research on Pro & Agency, inline Article AI diff edits, 25 editable SVG infographic templates, AI editorial photography, live 0–100 SEO & 4-pillar E-E-A-T scoring, and 1-Click WordPress Gutenberg Publishing (Draft or Live) with automatic Media Library uploads and Yoast/Rank Math/AIOSEO meta sync.",
    href: "/studio/writer",
    ctaLabel: "Open Content Writer",
    highlights: [
      "Site-grounded Brand DNA & automatic sitemap internal links on all plans + Live Google SERP & real-time citations on Pro & Agency",
      "Live 0–100 Content Score blending SEO, NLP coverage, readability & 4-pillar E-E-A-T",
      "Built-in Infographic Studio (25 vector templates) + 1152×640 AI photos + 1200×630 covers",
      "1-Click WordPress Gutenberg Publishing (Draft or Live) with automatic Media Library image uploads & Yoast/Rank Math/AIOSEO meta sync, plus HTML/MD/DOCX/PDF exports",
    ],
    workflowSteps: [
      { label: "1. Brief & Outline", detail: "Lock search intent, headings, and Human Edge directives." },
      { label: "2. Draft & Visuals", detail: "Generate E-E-A-T copy, verified links, photos, and SVG infographics." },
      { label: "3. Publish or Export", detail: "Push 1-Click to WordPress (Draft or Live) with Media & SEO meta, or export HTML, MD, DOCX, or PDF." },
    ],
    metrics: [
      { label: "WordPress Push", value: "1-Click Blocks" },
      { label: "Export Formats", value: "HTML/MD/DOCX/PDF" },
      { label: "Languages", value: "50+ (RTL)" },
    ],
  },
  {
    id: "social-email",
    badge: "Distribution",
    title: "10-Channel Social, Video & Email Studio",
    tagline: "Turn one article or keyword into platform-native campaigns across 11 channels.",
    description:
      "Repurpose any finished article—or launch campaigns straight from a single keyword—into tailored copy, scripts, carousels, tall pins, and custom infographics for Instagram, Facebook, LinkedIn, X, Threads, Pinterest, YouTube, TikTok, Reddit, Quora, and Email Newsletters.",
    href: "/studio/social",
    ctaLabel: "Open Social & Video Studio",
    highlights: [
      "10 dedicated social & video workspaces with native aspect ratios (4:5, 16:9, 2:3, 9:16)",
      "Structured editors for hooks, carousel slides, video beats, hashtags, and CTAs",
      "Dedicated Email Newsletter Studio with subject lines, preheaders & header graphics",
      "Export crisp PNG/SVG visuals, multi-slide ZIP packs, and clean copy in one click",
    ],
    workflowSteps: [
      { label: "1. Pick Source", detail: "Select a published article or generate directly from any keyword." },
      { label: "2. Tailor Per Platform", detail: "Edit platform-native copy, scripts, and infographic templates." },
      { label: "3. Track & Export", detail: "Mark Ready / Customized / Posted and download production assets." },
    ],
    metrics: [
      { label: "Social Channels", value: "10 Native" },
      { label: "Email Kit", value: "HTML + Text" },
      { label: "Visual Engine", value: "SVG / PNG / ZIP" },
    ],
  },
  {
    id: "seo-workbenches",
    badge: "Live Audits",
    title: "On-Page, Technical & Off-Page SEO Workbenches",
    tagline: "Three dedicated audit workbenches locked to your domain with auto-saved history.",
    description:
      "Diagnose real live URLs across 36+ On-Page SEO/AEO/GEO signals, Mobile & Desktop Core Web Vitals, AI bot crawlability, JSON-LD schema validity, domain authority gaps, linkability opportunities, and PR/outreach campaigns—all from one connected Studio.",
    href: "/studio/on-page",
    ctaLabel: "Open SEO Workbenches",
    highlights: [
      "On-Page: 36+ SEO, AEO & GEO rubric checks, AI citation readiness & rewrite guidance",
      "Technical: Mobile/Desktop CWV (LCP, INP, CLS), Lighthouse, AI bot rules, redirects & schema",
      "Off-Page: Authority gap benchmarks, linkable asset audits, PR/HARO packs & Outreach CRM",
      "Auto-restore audit snapshots and URL history cards per connected site",
    ],
    workflowSteps: [
      { label: "1. Select Sitemap URL", detail: "Pick any synced page from your connected domain." },
      { label: "2. Run Live Diagnostics", detail: "Inspect On-Page, Technical CWV, or Off-Page authority gaps." },
      { label: "3. Fix & Re-Audit", detail: "Apply targeted fixes or send new linkable asset ideas to Writer." },
    ],
    metrics: [
      { label: "Workbenches", value: "3 Pillars" },
      { label: "On-Page Checks", value: "36+ Signals" },
      { label: "Audit History", value: "Auto-Saved" },
    ],
  },
  {
    id: "ops-copilot",
    badge: "Command & Scale",
    title: "Editorial Planner, Prompt Vault & DoIt AI Copilot",
    tagline: "Coordinate your publishing calendar, reusable prompts, and brand-aware AI assistant.",
    description:
      "Keep every article and social campaign organized on a visual Editorial Planner, launch customizable variable-driven prompts from the 950+ Prompt Vault, and consult DoIt AI—your Brand Strategist copilot grounded in your active site's Brand DNA and sitemap.",
    href: "/studio/planner",
    ctaLabel: "Open Editorial Planner",
    highlights: [
      "Visual Editorial Calendar synced with articles, statuses, and social campaigns",
      "950+ curated SEO, AEO, GEO, writing, and video prompts with editable {{variables}}",
      "DoIt AI Brand Strategist grounded in your connected website and sitemap URLs",
      "Seamless access to 100+ free browser tools and downloadable offline .ZIP packs",
    ],
    workflowSteps: [
      { label: "1. Plan Cadence", detail: "Schedule keywords, drafts, and social rollouts on the calendar." },
      { label: "2. Reuse Prompt Systems", detail: "Customize proven templates in the Prompt Vault." },
      { label: "3. Ask DoIt AI", detail: "Get site-specific strategy, gap analysis, and next-step actions." },
    ],
    metrics: [
      { label: "Prompt Library", value: "950+ Systems" },
      { label: "Free Browser Tools", value: "100+ Tools" },
      { label: "Copilot", value: "Brand-Aware" },
    ],
  },
];

export const KEYWORD_RESEARCH_PILLARS = [
  {
    title: "Sitemap-Aware Cannibalization Guard",
    description:
      "Every generated or pasted keyword is checked against your synced XML sitemap URLs and flagged as Net-New or overlapping—so you never waste effort competing against your own existing posts.",
  },
  {
    title: "Seed-Angle Ideation & Bulk Manual Paste",
    description:
      "Generate high-intent clusters automatically from your Brand DNA and optional Seed Angles, or paste your own keyword list from Search Console or external exports for instant structuring.",
  },
  {
    title: "Intent, Funnel & Cluster Filtering",
    description:
      "Automatically categorizes keywords by topical cluster, search intent (Informational, Comparison, Commercial, Transactional), estimated keyword difficulty (KD), and funnel stage (TOFU, MOFU, BOFU).",
  },
  {
    title: "1-Click Writer & Social Handoff",
    description:
      "Launch any keyword directly into the Content Writer with pre-filled brief context, or trigger Generate Social Post(s) Only to create platform-native social campaigns with clear lock status tracking.",
  },
];

export const WRITER_CAPABILITIES: WriterCapability[] = [
  {
    id: "brief-outline",
    eyebrow: "01 · Strategy & Structure",
    title: "Site-Grounded Briefs & Live SERP Outlines",
    description:
      "Start with a connected website or Quick Article mode. Every plan structures clean H1–H3 outlines from your Brand DNA and brief, while Pro & Agency layer in live Google SERP competitor H2 benchmarks and People Also Ask intelligence.",
    bullets: [
      "Dual mode: Connected Brand DNA or zero-setup Quick Article on every plan",
      "Live Google SERP competitor H2 gaps & People Also Ask research (Pro & Agency)",
      "Direct answer leads engineered for Featured Snippets and LLM citations",
    ],
  },
  {
    id: "eeat-scoring",
    eyebrow: "02 · Quality & Trust",
    title: "Live 0–100 Content Score & 4-Pillar E-E-A-T Audit",
    description:
      "Track real optimization signals while you edit—never publish blind. Studio scores core SEO structure alongside Experience, Expertise, Authoritativeness, and Trustworthiness.",
    bullets: [
      "Real-time NLP topic coverage, heading depth, and readability metrics",
      "4-pillar Google E-E-A-T breakdown with Human-Reviewed verification",
      "Pixel-checked Meta Title, Meta Description, and SERP snippet preview",
    ],
  },
  {
    id: "links-citations",
    eyebrow: "03 · Authority Graph",
    title: "Automatic Sitemap Internal Links & Verified Citations",
    description:
      "Eliminate orphan articles and hallucinated URLs. Every plan weaves contextual internal links from your live synced sitemap, while Pro & Agency add live real-time Google web research for up-to-date authoritative external citations.",
    bullets: [
      "Contextual internal links pulled directly from your synced site URLs (all plans)",
      "Real-time authoritative external citations & live web verification (Pro & Agency)",
      "Clean descriptive anchor text distribution without over-optimization",
    ],
  },
  {
    id: "human-edge",
    eyebrow: "04 · Voice & Global Reach",
    title: "Author Authority Profile & 50+ Language Directives",
    description:
      "Inject real first-hand expertise into every draft. Write your Author Prompt directives in whichever native language feels most natural—including Urdu, Arabic, Spanish, or French.",
    bullets: [
      "Persistent Author Bio and credentials linked to your Brand DNA",
      "Native-language Human Edge directives with 50+ target publishing languages",
      "Full right-to-left (RTL) writing and layout support",
    ],
  },
  {
    id: "article-ai",
    eyebrow: "05 · Precision Editing",
    title: "Inline Article AI with 1-Click Diff Review",
    description:
      "Highlight any sentence or section to sharpen a hook, add a concrete example, simplify tone, or expand technical depth—reviewing exact inline diffs before accepting.",
    bullets: [
      "Context-aware edits grounded in your live draft and Brand DNA",
      "Clean side-by-side / inline diff preview with 1-click accept or reject",
      "Preserves formatting, links, and section structure without rewrites",
    ],
  },
  {
    id: "visuals-exports",
    eyebrow: "06 · Visuals & Publishing",
    title: "1-Click WordPress Gutenberg, Visuals & Portable Exports",
    description:
      "Pair your prose with bespoke infographics and ship anywhere in seconds. Publish directly with 1-Click WordPress Gutenberg Publishing (Draft or Live) with automatic Media Library image uploads and Yoast/Rank Math/AIOSEO meta sync, or export clean files.",
    bullets: [
      "1-Click WordPress Gutenberg Publishing (Draft or Live) with automatic Media Library uploads & Yoast/Rank Math/AIOSEO meta sync",
      "25 editable SVG infographic templates + 1152×640 AI editorial photography + 1200×630 Discover covers",
      "Auto-scored WCAG alt text alongside clean HTML, Markdown, DOCX, PDF, and JSON exports",
    ],
  },
];

export const SOCIAL_PLATFORM_FEATURES: SocialPlatformFeature[] = [
  {
    id: "Instagram",
    name: "Instagram",
    studioTitle: "Instagram Visual & Carousel Studio",
    category: "visual",
    aspectLabel: "1080 × 1350 (4:5)",
    formatTag: "Carousel + Feed",
    summary:
      "High-craft 4:5 multi-slide infographic carousels, step-by-step visual cards, and save-optimized feed captions built for Instagram reach.",
    deliverables: [
      "Multi-slide 4:5 carousel decks rendered from your article or keyword",
      "Scroll-stopping slide hooks, structured captions, and niche hashtags",
      "1-click PNG slide export and full carousel .ZIP download",
    ],
    href: "/studio/social?channel=Instagram",
  },
  {
    id: "Facebook",
    name: "Facebook",
    studioTitle: "Facebook Visual & Post Studio",
    category: "visual",
    aspectLabel: "1600 × 900 (16:9)",
    formatTag: "Landscape Card + Post",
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
    studioTitle: "LinkedIn Authority & Carousel Studio",
    category: "visual",
    aspectLabel: "1080 × 1350 (4:5)",
    formatTag: "B2B Carousel + Authority Post",
    summary:
      "Executive frameworks, comparison boards, and B2B takeaway graphics crafted for founders, marketers, and subject-matter experts.",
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
    studioTitle: "X Thread & Visual Card Studio",
    category: "community",
    aspectLabel: "1600 × 900 (16:9)",
    formatTag: "Thread + Data Card",
    summary:
      "Punchy, high-signal threads paired with crisp widescreen data and comparison graphics engineered for bookmarks and reposts.",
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
    studioTitle: "Threads Story & Takeaway Studio",
    category: "community",
    aspectLabel: "1080 × 1350 (4:5)",
    formatTag: "Conversation + Self-Reply",
    summary:
      "Conversational takeaway hooks, focused Topic Tags, and 90-second self-reply follow-ups built for natural Threads engagement.",
    deliverables: [
      "Punchy opening take paired with a 4:5 visual takeaway card",
      "Curated Topic Tag suggestion for algorithmic discovery",
      "Follow-up self-reply prompt to sustain thread momentum",
    ],
    href: "/studio/social?channel=Threads",
  },
  {
    id: "Pinterest",
    name: "Pinterest",
    studioTitle: "Pinterest Tall Infographic Pin Studio",
    category: "visual",
    aspectLabel: "1000 × 1500 (2:3)",
    formatTag: "Vertical SEO Pin",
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
    studioTitle: "YouTube Full Video Package & Script Studio",
    category: "video",
    aspectLabel: "1600 × 900 (16:9)",
    formatTag: "Long-Form + Shorts Script",
    summary:
      "End-to-end YouTube production kits including long-form and Shorts scripts, A/B titles, Studio descriptions, thumbnail concepts, and tags.",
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
    studioTitle: "TikTok Short-Form Script & SEO Studio",
    category: "video",
    aspectLabel: "1080 × 1920 (9:16)",
    formatTag: "9:16 Shootable Script",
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
    studioTitle: "Reddit TL;DR Breakdown Studio",
    category: "community",
    aspectLabel: "1600 × 900 (16:9)",
    formatTag: "Zero-Fluff Community Post",
    summary:
      "Authentic, non-promotional community posts with subreddit targeting, upfront TL;DR summaries, and shadowban-safe discussion prompts.",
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
    studioTitle: "Quora Expert Answer Studio",
    category: "community",
    aspectLabel: "1600 × 900 (16:9)",
    formatTag: "Direct Authority Answer",
    summary:
      "High-trust expert answers with target question framing, 2-sentence direct answer leads, and structured proof explanations.",
    deliverables: [
      "Target question framing aligned with evergreen Quora search traffic",
      "2-sentence direct answer lead followed by structured proof points",
      "Optional 16:9 explanatory diagram to boost answer authority",
    ],
    href: "/studio/social?channel=Quora",
  },
];

export const EMAIL_NEWSLETTER_FEATURES = [
  "Transforms any finished article or topic keyword into a structured newsletter issue",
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
    capabilities: [
      "36+ live webpage & HTML checks with actionable prioritized fixes",
      "AI Citation Readiness, Information Gain, and E-E-A-T rubric scoring",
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
    capabilities: [
      "Domain Authority gap benchmarks and page-level linkability audits",
      "Ego-bait citation targets, prospecting search operators & broken-link plays",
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
    description:
      "Access battle-tested prompt systems for AEO/GEO, Keyword Research, On-Page SEO, Technical Schema, Local SEO, Infographics, and Video Scripts.",
    href: "/studio/vault",
    ctaLabel: "Open Prompt Vault",
    points: [
      "Live inline {{variable}} editing before copying or running",
      "Organized by SEO workflow, intent, and content format",
      "Also browsable publicly across our dedicated Prompt Library",
    ],
  },
  {
    id: "copilot",
    eyebrow: "AI Strategist",
    title: "DoIt AI Brand Strategist Copilot",
    description:
      "Chat with a workspace-aware AI strategist that already knows your connected domain, Brand DNA, synced sitemap URLs, and active content goals.",
    href: "/studio/do-it-ai",
    ctaLabel: "Launch DoIt AI",
    points: [
      "Grounded in your live site profile—no repeated context pasting",
      "Recommends high-leverage SEO fixes, topic clusters, and repurposing angles",
      "Available globally inside Studio via the top-bar DoIt AI drawer",
    ],
  },
  {
    id: "integrations",
    eyebrow: "Integrations",
    title: "1-Click WordPress Publishing & Google Search Console Sync",
    description:
      "Connect your WordPress site and Google Search Console OAuth per domain to push native Gutenberg posts with auto-uploaded visuals and pull real clicks, queries, and page gap data.",
    href: "/studio/integrations",
    ctaLabel: "Open Integrations",
    points: [
      "1-Click WordPress Gutenberg push (Draft or Live) with automatic Media Library uploads",
      "Automatic Yoast, Rank Math, and AIOSEO meta title & description synchronization",
      "Google Search Console OAuth sync for real queries, clicks, CTR, and page-gap detection",
    ],
  },
  {
    id: "standalone-tools",
    eyebrow: "Open Ecosystem",
    title: "100+ Free Browser Tools & Offline .ZIP Packs",
    description:
      "Need a single utility fast without opening a full project? Use 100+ free AI & SEO tools directly in the browser or download portable .ZIP packs.",
    href: "/tools",
    ctaLabel: "Browse 100+ Tools",
    points: [
      "Schema, SERP preview, GSC CTR, Infographic, Local SEO & Video utilities",
      "Zero-lock-in downloadable .ZIP offline tools for local or embed use",
      "Bookmarks and recently used tools synced with your account",
    ],
  },
];

export const STUDIO_FEATURES_FAQS: FeatureFaqItem[] = [
  {
    question: "What is included inside Do It With AI Studio?",
    answer:
      "Studio unites 11 connected modules in one workspace: Brand DNA & Sitemap Sync, Keyword Research, E-E-A-T Content Writer with Infographic Studio, 10-Channel Social & Video Studio, Email Newsletters, On-Page, Technical & Off-Page SEO, Editorial Planner, Prompt Vault, and DoIt AI.",
  },
  {
    question: "How is Studio different from disconnected AI chat or single-purpose SEO tools?",
    answer:
      "Generic AI chats forget your domain, sitemap, and brand voice every session. Studio syncs your Brand DNA and live XML sitemap once, then shares that exact context across cannibalization-free keyword research, internal linking, 10-channel social campaigns, and live SEO workbenches.",
  },
  {
    question: "Which social media and video platforms does Social Studio support?",
    answer:
      "Social & Video Studio includes 10 native workspaces: Instagram, Facebook, LinkedIn, X (Twitter), Threads, Pinterest, YouTube & Video, TikTok, Reddit, and Quora—plus Email Newsletters. Each platform ships with native aspect ratios, tailored copy or scripts, and custom SVG/PNG visuals.",
  },
  {
    question: "Can I generate social media posts without writing an article first?",
    answer:
      "Yes. You can either repurpose any finished article from Content Writer across all 10 channels in one click, or generate platform-native social posts directly from any keyword inside Keyword Research or any individual Social Studio channel with full Brand DNA context automatically.",
  },
  {
    question: "How does Studio help content rank in Google Search and AI Overviews?",
    answer:
      "Studio combines sitemap-aware cannibalization checks, direct-answer section framing, automatic internal links, verified external citations, 4-pillar Google E-E-A-T scoring, and 36+ On-Page & AI Citation Readiness checks—alongside robots.txt AI crawler audits in Technical SEO.",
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
      "Free and Starter plans use Standard Studio Research—combining your Brand DNA, synced XML sitemap internal linking, brief directives, and verified public references for structured, hallucination-free drafts. Pro and Agency plans unlock Live Google SERP & Real-Time Web Research, adding real-time authoritative citations, live competitor H2 & word-count benchmarks, and People Also Ask insights.",
  },
  {
    question: "Can I publish directly to WordPress and connect Google Search Console?",
    answer:
      "Yes — both 1-Click WordPress Gutenberg Publishing and Google Search Console OAuth sync are included starting on the Free plan. Connect WordPress to push Draft or Live posts with automatic Media Library image uploads and Yoast/Rank Math/AIOSEO meta sync, and connect Google Search Console to pull real queries, clicks, CTR, and page-level cannibalization checks.",
  },
  {
    question: "What export formats are available across Writer and Visual Studios?",
    answer:
      "Publish directly via 1-Click WordPress Gutenberg (Draft or Live with automatic Media Library uploads and Yoast/Rank Math/AIOSEO meta sync), or export clean HTML, Markdown, DOCX, PDF, and Article JSON from Content Writer, editable vector SVGs and high-res PNGs from Infographic Studio, multi-slide .ZIP carousel packs from Social Studio, and ready-to-send HTML issues from Email Newsletters.",
  },
];
