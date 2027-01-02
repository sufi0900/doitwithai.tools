export type FeaturesSocialChannelId =
  | "LinkedIn"
  | "Pinterest"
  | "Instagram"
  | "YouTube"
  | "TikTok"
  | "Substack"
  | "X"
  | "Threads"
  | "Facebook"
  | "Bluesky"
  | "Medium"
  | "Reddit"
  | "Quora";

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
  id: FeaturesSocialChannelId;
  name: string;
  studioTitle: string;
  category: "visual" | "video" | "editorial";
  aspectLabel: string;
  formatTag: string;
  publishMode: "oauth-text-image" | "oauth-video" | "copy-native";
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
  { id: "suite-explorer", label: "Studio Architecture", shortLabel: "Architecture", count: "14 Modules" },
  { id: "keyword-research", label: "Keyword Research", shortLabel: "Keywords", count: "Sitemap Diff" },
  { id: "content-writer", label: "Content Writer", shortLabel: "Writer & Visuals", count: "Editor + SVG" },
  { id: "integrations", label: "WordPress & GSC", shortLabel: "WP & GSC", count: "1-Click Sync" },
  { id: "social-studio", label: "Guided 14+ Social", shortLabel: "14+ Socials", count: "8 OAuth + 6 Copy" },
  { id: "team-growth", label: "22-Agent Team & Growth", shortLabel: "Team & Growth", count: "22 Agents + GSC" },
  { id: "seo-workbenches", label: "SEO Workbenches", shortLabel: "SEO Audits", count: "On / Tech / Off" },
  { id: "workspace-ops", label: "Planner, Vault & Copilot", shortLabel: "Ops & Tools", count: "950+ Prompts" },
];

export const STUDIO_PROOF_STATS = [
  { value: "14", label: "Connected Studio Modules" },
  { value: "14+", label: "Guided Social & Video Channels" },
  { value: "22", label: "Private AI Marketing Specialists" },
  { value: "36+", label: "Live On-Page SEO & GEO Signals" },
  { value: "50+", label: "Publishing Languages (Full RTL)" },
];

export const STUDIO_EXPLORER_TABS: StudioExplorerTab[] = [
  {
    id: "brand-dna",
    badge: "Foundation",
    title: "Brand DNA, Knowledge Vault (RAG) & Search Console",
    tagline: "Connect your website and upload your brand proof once so every Studio module stays grounded.",
    description:
      "Studio scans your domain to capture Brand DNA, indexes your XML sitemap, connects Google Search Console OAuth, and hosts your per-site Brand Knowledge Vault (browser-parsed PDFs, DOCX, URLs, YouTube transcripts, always-on editorial rules, and Vision proof images) powered by Selective Hybrid RAG.",
    href: "/studio/overview",
    ctaLabel: "Open Overview & Brand Vault",
    highlights: [
      "Per-site Brand Knowledge Vault (PDF, DOCX, URLs, YouTube, Brand Rules & Vision Proof Images)",
      "Selective Hybrid RAG (pgvector + Postgres FTS) retrieves only exact matching chunks with zero bloat",
      "Automatic Brand DNA, Author Profile & XML Sitemap sync per connected domain",
      "Google Search Console OAuth sync for real queries, clicks, CTR & cannibalization guards",
    ],
    workflowSteps: [
      { label: "1. Connect Domain", detail: "Enter your URL or connect Google Search Console OAuth." },
      { label: "2. Load Brand Vault", detail: "Upload PDFs, case studies, YouTube links, rules, and proof charts." },
      { label: "3. Selective RAG", detail: "Writer, Social, Team Feed & Copilot pull only exact topic matches." },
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
    title: "Keyword Research & Cannibalization-Free Clusters",
    tagline: "Uncover net-new search opportunities checked against every URL already on your site.",
    description:
      "Stop publishing duplicate articles that compete against yourself. Studio compares every generated or pasted keyword against your synced sitemap, groups opportunities into semantic clusters with search intent and funnel stage, and sends winners directly to Content Writer or Guided Social Studio.",
    href: "/studio/keywords",
    ctaLabel: "Open Keyword Research",
    highlights: [
      "Sitemap-aware cannibalization detection (Net-New vs. Existing Overlap)",
      "Semantic topic clustering with Search Intent, KD estimate, and TOFU/MOFU/BOFU tags",
      "Seed-angle ideation plus bulk Manual Paste keyword import",
      "Direct handoff to Content Writer or Guided 14+ Social Studio",
    ],
    workflowSteps: [
      { label: "1. Generate or Paste", detail: "Use Seed Angles or paste your own keyword list." },
      { label: "2. Deduplicate", detail: "Filter by Cluster, Intent, and Net-New sitemap status." },
      { label: "3. Route to Studio", detail: "Draft a full authority guide or start a grounded social campaign." },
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
      "Draft publication-ready articles grounded in your Brand DNA, Brand Knowledge Vault, 60-Second Voice-to-Text Expert Interview, Information Gain Gap Matrix, single-placement Vision proof images, deterministic Claim Verification Audit, auto-drafted Email Newsletters, and 1-Click WordPress Gutenberg publishing.",
    href: "/studio/writer",
    ctaLabel: "Open Content Writer",
    highlights: [
      "60-Second Voice-to-Text Expert Interview & Per-Article Proof Attachments (1-click save to Vault)",
      "Information Gain Gap Matrix + Live Google SERP competitor analysis on Pro & Agency",
      "Deterministic Exact-Number Claim Verification Audit + Single-Placement Vision Proof Images",
      "1-Click WordPress Gutenberg Publishing (Draft or Live) + Automatic Section SVG Infographics & AI Photos",
    ],
    workflowSteps: [
      { label: "1. Interview & Proof", detail: "Answer 60-sec expert prompts or attach PDFs, URLs, videos & charts." },
      { label: "2. Grounded Draft", detail: "Write with real sitemap links, section SVGs, proof images & CTAs." },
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
    badge: "Guided Distribution",
    title: "Guided 14+ Social & Video Strategist Studio",
    tagline: "Replace generic 1-click AI spam with 3-stage platform playbooks, media gates, and 8-channel Direct OAuth publishing.",
    description:
      "Every social channel enforces its own 2027 algorithm playbook through a 3-stage workflow—Platform DNA & Audit, Grounded Post Idea Cards, and Authority Composer—with media-gated visual/video blueprints, Neutral CA/PCA effort scoring, 8 Direct OAuth integrations, 6 Copy-Native playbooks, and auto-drafted Email Newsletters.",
    href: "/studio/social",
    ctaLabel: "Open Guided Social Studio",
    highlights: [
      "3-Stage Guided Flow: 01 Platform DNA & Audit -> 02 Grounded Idea Cards -> 03 Authority Composer",
      "8 Direct OAuth Channels (LinkedIn, Instagram, Facebook, Threads, Pinterest, Bluesky, YouTube Shorts & TikTok)",
      "6 Copy-Native Playbooks (Substack, Medium, X, Reddit, Quora) + Auto-Drafted Email Newsletters",
      "Media-Gated Visual & Video Blueprints plus Grit Miner Neutral CA/PCA effort scoring",
    ],
    workflowSteps: [
      { label: "1. Platform DNA", detail: "Lock channel positioning, visual rules, and connected OAuth status." },
      { label: "2. Idea Cards", detail: "Pick grounded angles tied to your published pages and Brand Vault." },
      { label: "3. Gate & Ship", detail: "Pass Visual/Proof gates and publish via Direct OAuth or Copy-Native." },
    ],
    metrics: [
      { label: "Direct OAuth", value: "8 Live APIs" },
      { label: "Playbooks", value: "14+ Channels" },
      { label: "Email Digest", value: "Auto-Drafted" },
    ],
  },
  {
    id: "team-feed",
    badge: "AI Team OS",
    title: "Private 22-Specialist AI Marketing Team News Feed",
    tagline: "A dedicated per-website news feed where 22 specialized AI teammates monitor SEO, social, and brand authority.",
    description:
      "Each connected domain gets its own private AI marketing team feed. Twenty-two specialists wake up on staggered schedules to surface concrete striking-distance briefs, platform-native content plays, and peer synergy threads inside Concept B 3D visual-first social cards—strictly gated to your plan's active channels.",
    href: "/studio/feed",
    ctaLabel: "Open AI Team News Feed",
    highlights: [
      "22 specialized marketing, SEO, social & editorial teammates with illustrated TeammateAvatar personas",
      "Concept B 3D visual-first vertical social cards with sensitivity gradients and peer synergy comments",
      "Unified Free (2) / Starter (3) / Pro & Agency (All) active-channel backend & frontend gating",
      "Zero cross-domain bleed—each connected website maintains its own isolated private feed",
    ],
    workflowSteps: [
      { label: "1. Activate Channels", detail: "Select active platforms for your site; inactive ones stay 100% idle." },
      { label: "2. Daily Briefs", detail: "Specialists drop actionable alerts, hooks & peer-reviewed angles." },
      { label: "3. Act in 1 Click", detail: "Send any specialist card straight to Writer or Guided Social Studio." },
    ],
    metrics: [
      { label: "Specialists", value: "22 Agents" },
      { label: "Isolation", value: "Per-Website" },
      { label: "Channel Gate", value: "Backend Synced" },
    ],
  },
  {
    id: "growth-tracker",
    badge: "Verifiable Proof",
    title: "Unified Growth Tracker & SHA-256 Public Embeds",
    tagline: "Track Google Search Console and 14 social platforms in one daily +Gain/-Drop ledger with verifiable public proof.",
    description:
      "Measure whether your daily publishing effort actually compounds. Growth Tracker logs daily GSC clicks, impressions, and social consistency across 14 channels with Rank Tiers, 28-day consistency heatmaps, automated daily Cron sync, and 4-channel SHA-256 cryptographically verifiable website embeds.",
    href: "/studio/growth",
    ctaLabel: "Open Growth Tracker",
    highlights: [
      "Unified GSC + 14-platform daily +Gain / -Drop delta ledger inside Studio",
      "28-Day Consistency Heatmap & Effort-vs-Growth correlation chart",
      "4-channel SHA-256 verifiable website embed pipeline (zero API credential exposure)",
      "Automated daily Cron sync & public authority Rank Tiers",
    ],
    workflowSteps: [
      { label: "1. Connect GSC & Socials", detail: "Link Search Console and active channels once per workspace." },
      { label: "2. Track Daily Deltas", detail: "Review daily +Gain / -Drop logs and 28-day consistency streaks." },
      { label: "3. Embed Live Proof", detail: "Publish SHA-256 verified growth badges on your own website." },
    ],
    metrics: [
      { label: "Sources", value: "GSC + 14 Socials" },
      { label: "Integrity", value: "SHA-256 Proof" },
      { label: "Cadence", value: "Daily Cron" },
    ],
  },
  {
    id: "seo-workbenches",
    badge: "Live Audits",
    title: "On-Page, Technical & Off-Page SEO Workbenches",
    tagline: "Three dedicated audit workbenches locked to your domain with auto-saved snapshot history.",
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
      "Keep every article and social campaign organized on a visual Editorial Planner, launch customizable variable-driven prompts from the 950+ Prompt Vault, and consult DoIt AI—your Brand Strategist copilot grounded in your active site's Brand DNA, Knowledge Vault, and sitemap.",
    href: "/studio/planner",
    ctaLabel: "Open Editorial Planner",
    highlights: [
      "Visual Editorial Calendar synced with articles, statuses, and guided social rollouts",
      "950+ curated SEO, AEO, GEO, writing, and video prompts with editable {{variables}}",
      "DoIt AI Brand Strategist grounded in your connected website, Brand Vault & sitemap URLs",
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
      { label: "Copilot", value: "Vault-Aware" },
    ],
  },
];

export const SOCIAL_PLATFORM_FEATURES: SocialPlatformFeature[] = [
  {
    id: "LinkedIn",
    name: "LinkedIn",
    studioTitle: "Authority Post & Carousel Strategist",
    category: "visual",
    aspectLabel: "1080 × 1350 (4:5)",
    formatTag: "B2B Carousel + Post",
    publishMode: "oauth-text-image",
    summary:
      "Enforces 210-character mobile hook folds, zero-link decay discipline, 4:5 carousel blueprints, and practitioner proof—with direct OAuth publishing for Personal & Company pages.",
    deliverables: [
      "Grounded Post Idea Cards pulled from your Brand Vault and live site pages",
      "Structured hook → lived proof → takeaway B2B copy + 4:5 carousel blueprint",
      "Direct OAuth publishing + Neutral CA/PCA effort score verification",
    ],
    href: "/studio/social?channel=LinkedIn",
  },
  {
    id: "Pinterest",
    name: "Pinterest",
    studioTitle: "Visual Search & 2:3 Tall Pin Strategist",
    category: "visual",
    aspectLabel: "1000 × 1500 (2:3)",
    formatTag: "2:3 Vertical SEO Pin",
    publishMode: "oauth-text-image",
    summary:
      "Built for Pinterest's visual search engine: enforces 4-way keyword alignment across OCR headline, Pin title (<100 chars), natural description, and keyword-named boards with 2:3 tall visual gates.",
    deliverables: [
      "2:3 vertical Pin blueprint with high-contrast OCR headline rules (3–8 words)",
      "4-way Pinterest SEO metadata (Title, 250–450 char description, board match)",
      "Direct Pinterest OAuth publish + 7–14 day destination URL cooldown tracking",
    ],
    href: "/studio/social?channel=Pinterest",
  },
  {
    id: "Instagram",
    name: "Instagram",
    studioTitle: "4:5 Carousel & Reels Blueprint Studio",
    category: "visual",
    aspectLabel: "1080 × 1350 (4:5)",
    formatTag: "Carousel + Reels Gate",
    publishMode: "oauth-text-image",
    summary:
      "Media-gated 4:5 carousel decks and Reels blueprints engineered for saves and shares, backed by JPEG/container validation and Direct Instagram Business OAuth publishing.",
    deliverables: [
      "Save-optimized 4:5 slide copy, cover hook, and structured visual brief",
      "Visual-required publish gate preventing bare text posts",
      "Direct Instagram Business publishing with automated container readiness polling",
    ],
    href: "/studio/social?channel=Instagram",
  },
  {
    id: "YouTube",
    name: "YouTube & Shorts",
    studioTitle: "Long-Form + 60s Shorts Video Studio",
    category: "video",
    aspectLabel: "16:9 / 9:16 Video",
    formatTag: "Shorts + Long-Form",
    publishMode: "oauth-video",
    summary:
      "Timestamped Shorts scripts and long-form outlines with 0–3s retention hooks, A/B titles, chapters, thumbnail briefs, and direct MP4 YouTube Shorts publishing on Pro & Agency.",
    deliverables: [
      "Beat-by-beat 60s Shorts script + full long-form chapter outline",
      "3 A/B-testable title angles, SEO description, tags, and thumbnail visual brief",
      "Direct YouTube Shorts vertical MP4 upload unlocked on Pro & Agency",
    ],
    href: "/studio/social?channel=YouTube",
  },
  {
    id: "TikTok",
    name: "TikTok",
    studioTitle: "Short-Form Hook & 9:16 Video Studio",
    category: "video",
    aspectLabel: "1080 × 1920 (9:16)",
    formatTag: "9:16 Shootable Script",
    publishMode: "oauth-video",
    summary:
      "3-second pattern-interrupt hooks, 30–60s shootable beat sheets, on-screen text cues, TikTok search captions, and direct vertical MP4 uploads on Pro & Agency.",
    deliverables: [
      "Multiple 0–3s retention hooks calibrated to your topic and audience",
      "Shot-by-shot spoken script with B-roll cues and on-screen callouts",
      "TikTok SEO caption + direct MP4 publishing on Pro & Agency",
    ],
    href: "/studio/social?channel=TikTok",
  },
  {
    id: "Substack",
    name: "Substack",
    studioTitle: "Notes & Long-Form Newsletter Playbook",
    category: "editorial",
    aspectLabel: "Editorial + Notes",
    formatTag: "Newsletter + Notes",
    publishMode: "copy-native",
    summary:
      "Dedicated Substack strategist covering both punchy Substack Notes for subscriber discovery and deep essay/newsletter sections grounded in your Brand Knowledge Vault.",
    deliverables: [
      "High-signal Substack Notes designed for restacks and subscriber discovery",
      "Long-form issue sections with sharp subheads and practitioner proof",
      "Clean copy-native workflow with Markdown & rich-text formatting preserved",
    ],
    href: "/studio/social?channel=Substack",
  },
  {
    id: "X",
    name: "X (Twitter)",
    studioTitle: "Connected Thread & Data Card Studio",
    category: "editorial",
    aspectLabel: "1600 × 900 (16:9)",
    formatTag: "Connected Thread",
    publishMode: "copy-native",
    summary:
      "Tight, bookmark-worthy connected threads with per-post character discipline, concrete proof hooks, and 16:9 companion data card briefs built for zero-fluff organic reach.",
    deliverables: [
      "Numbered multi-post threads with live 280-character pacing guards",
      "Zero external-link penalty structure (reply link strategy built in)",
      "1-click per-post or full-thread copy with 16:9 chart visual brief",
    ],
    href: "/studio/social?channel=X",
  },
  {
    id: "Threads",
    name: "Threads",
    studioTitle: "Conversational Takeaway & Self-Reply Studio",
    category: "editorial",
    aspectLabel: "1080 × 1350 (4:5)",
    formatTag: "Conversation + Reply",
    publishMode: "oauth-text-image",
    summary:
      "Sharp opening takes paired with focused Topic Tags and follow-up self-replies to drive reply depth—with direct OAuth publishing via official Threads integration.",
    deliverables: [
      "Conversational hook + optional 4:5 visual proof card brief",
      "Focused Topic Tag aligned to your niche conversation graph",
      "Direct OAuth publishing to your connected Threads profile",
    ],
    href: "/studio/social?channel=Threads",
  },
  {
    id: "Facebook",
    name: "Facebook",
    studioTitle: "Page Visual & Discussion Strategist",
    category: "visual",
    aspectLabel: "1600 × 900 (16:9)",
    formatTag: "Page Post + Visual",
    publishMode: "oauth-text-image",
    summary:
      "Community-first discussion hooks and clean widescreen visual briefs tailored for Facebook Pages, backed by direct Meta Page OAuth publishing.",
    deliverables: [
      "Widescreen 16:9 visual brief + discussion-first Page copy",
      "Link-placement strategy tuned for Meta feed retention",
      "Direct Facebook Page publishing straight from Authority Composer",
    ],
    href: "/studio/social?channel=Facebook",
  },
  {
    id: "Bluesky",
    name: "Bluesky",
    studioTitle: "Open-Protocol Thread & Proof Studio",
    category: "editorial",
    aspectLabel: "300-Char Thread",
    formatTag: "AT Protocol Thread",
    publishMode: "oauth-text-image",
    summary:
      "Authentic, practitioner-first Bluesky posts and connected 300-character threads with clean image alt-text compliance and instant Direct OAuth publishing.",
    deliverables: [
      "300-character paced posts & connected multi-post skeet threads",
      "Mandatory accessible image alt-text check built into the composer",
      "Direct AT Protocol publishing straight from Studio",
    ],
    href: "/studio/social?channel=Bluesky",
  },
  {
    id: "Medium",
    name: "Medium",
    studioTitle: "Canonical Syndication & Essay Studio",
    category: "editorial",
    aspectLabel: "Long-Form Essay",
    formatTag: "Canonical Repurpose",
    publishMode: "copy-native",
    summary:
      "Reframes pillar articles into narrative-led Medium essays with publication-pitch intros, clean Markdown formatting, and canonical-URL checklists to protect your main domain's SEO.",
    deliverables: [
      "Narrative story lead tailored for Medium Boost & publication editors",
      "Canonical link & 5-tag taxonomy checklist to protect search rankings",
      "Clean copy-native Markdown & rich-text export",
    ],
    href: "/studio/social?channel=Medium",
  },
  {
    id: "Reddit",
    name: "Reddit",
    studioTitle: "Zero-Promo TL;DR Breakdown Studio",
    category: "editorial",
    aspectLabel: "1600 × 900 (16:9)",
    formatTag: "Community Case Study",
    publishMode: "copy-native",
    summary:
      "Anti-spam, zero-ban community breakdowns with subreddit alignment, upfront TL;DR data points, and genuine peer-discussion prompts.",
    deliverables: [
      "Subreddit-safe framing with zero promotional pitch triggers",
      "Upfront TL;DR summary backed by real numbers from your Brand Vault",
      "Natural closing discussion prompt designed for authentic comments",
    ],
    href: "/studio/social?channel=Reddit",
  },
  {
    id: "Quora",
    name: "Quora",
    studioTitle: "Evergreen Authority Answer Studio",
    category: "editorial",
    aspectLabel: "Direct Answer",
    formatTag: "Authority Answer",
    publishMode: "copy-native",
    summary:
      "Structured evergreen answers targeting high-intent Quora questions—opening with a 2-sentence direct answer followed by verifiable proof points.",
    deliverables: [
      "High-intent Quora question framing mapped to your niche keywords",
      "2-sentence direct answer lead + structured proof breakdown",
      "Clean copy-native formatting ready to paste without spam flags",
    ],
    href: "/studio/social?channel=Quora",
  },
];

export const EMAIL_NEWSLETTER_FEATURES = [
  "Auto-drafted alongside every finished article—or created standalone from any topic",
  "Includes A/B subject lines, preview preheaders, executive takeaway bullets, and a direct CTA",
  "Clean HTML email export ready for Beehiiv, Substack, ConvertKit, or Mailchimp",
  "Grounded in your Brand DNA and Brand Knowledge Vault with zero generic filler",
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
      "Visualize your entire content pipeline across drafts, ready articles, and guided social campaigns on a clean interactive calendar.",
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
    badgeText: "Vault-Aware Chat",
    description:
      "Work with a workspace-aware AI strategist that already knows your connected domain, Brand DNA, Brand Knowledge Vault, and synced sitemap URLs.",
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
      "Studio unites 14 connected modules in one workspace: Brand DNA & Brand Knowledge Vault (Selective Hybrid RAG), Google Search Console OAuth, Keyword Research, Authority AI Content Writer with Infographic & Photo Studio, 1-Click WordPress Publishing, Guided 14+ Social & Video Studio, Auto-Drafted Email Newsletters, Private 22-Agent AI Team News Feed, Unified Growth & Effort Tracker with SHA-256 Embeds, On-Page/Technical/Off-Page SEO Workbenches, Editorial Planner, 950+ Prompt Vault, and DoIt AI.",
  },
  {
    question: "How is Studio different from generic AI chat or single-purpose SEO tools?",
    answer:
      "Generic AI chats forget your domain, sitemap, and proof every session. Studio connects your website and Brand Knowledge Vault once, retrieves only exact matching facts via Selective Hybrid RAG, adds 60-second human practitioner insights, verifies numbers deterministically, and shares that context across writing, guided social distribution, your 22-agent AI Team, and live SEO workbenches.",
  },
  {
    question: "How does the Guided 14+ Social & Video Studio work—and which channels publish via Direct OAuth?",
    answer:
      "Instead of blasting generic identical captions across accounts, Guided Social Studio walks every post through 3 stages: Platform DNA & Audit, Grounded Post Idea Cards, and Authority Composer with media-gated visual/video blueprints. 8 channels support Direct OAuth publishing (LinkedIn, Instagram Business, Facebook Page, Threads, Pinterest, Bluesky, plus YouTube Shorts & TikTok MP4 uploads on Pro & Agency), while 6 channels (Substack, Medium, X, Reddit, Quora, and Email Newsletters) use tailored copy-native & HTML playbooks.",
  },
  {
    question: "What is the Private 22-Specialist AI Marketing Team News Feed?",
    answer:
      "Every connected website gets an isolated private feed staffed by 22 specialized SEO, social, and editorial AI teammates. They surface striking-distance opportunities, platform-native content plays, and peer-reviewed synergy threads—while strictly respecting your plan's active channel cap (Free: 2, Starter: 3, Pro & Agency: all channels) on both frontend and backend.",
  },
  {
    question: "How does the Unified Growth & Daily Effort Tracker prove real results?",
    answer:
      "Growth Tracker combines your Google Search Console data and 14 social channels into one daily +Gain / -Drop ledger alongside a 28-day consistency heatmap, Rank Tiers, and automated daily Cron sync. When you want to showcase real momentum publicly without exposing API credentials, publish a cryptographically verified SHA-256 embed directly on your website.",
  },
  {
    question: "How does the Brand Knowledge Vault & Selective Hybrid RAG work without bloating drafts?",
    answer:
      "Upload PDFs, DOCX files, reference URLs, YouTube transcripts, always-on editorial rules, and real proof screenshots once per website. Selective Hybrid RAG (pgvector + Postgres full-text search) retrieves only the exact chunks relevant to each section while keeping unrelated files excluded and strictly isolated per domain.",
  },
  {
    question: "What are the 60-Second Expert Interview and Deterministic Claim Verification Audit?",
    answer:
      "Before drafting, Studio generates keyword-specific practitioner prompts you can answer in 60 seconds via typing or Voice-to-Text to inject real first-hand E-E-A-T insights. After drafting, the deterministic Claim Verification Audit cross-checks exact numbers against your Brand Vault, Expert Interview, and Research Ledger—flagging any unverified stat as Needs Verification before publishing.",
  },
  {
    question: "How does Studio help content rank in Google Search and AI Overviews?",
    answer:
      "Studio pairs sitemap-aware cannibalization checks, 40-word direct-answer H2 leads, automatic internal links, verified external citations, built-in readability pacing, and 36+ On-Page & AI Citation Readiness checks—alongside robots.txt AI crawler audits (GPTBot, ClaudeBot, PerplexityBot) in Technical SEO.",
  },
  {
    question: "Can I publish directly to WordPress and connect Google Search Console on the Free plan?",
    answer:
      "Yes—both 1-Click WordPress Gutenberg Publishing and Google Search Console OAuth sync are included starting on the Free plan. Push Draft or Live posts with automatic Media Library image uploads and Yoast/Rank Math/AIOSEO meta sync, and sync GSC for real queries, clicks, CTR, and page-level cannibalization checks.",
  },
  {
    question: "Do I have to connect a website to start using Do It With AI Studio?",
    answer:
      "No. You can start immediately using Quick Article mode or our 100+ free browser tools without connecting a domain. Connecting your site unlocks Brand DNA extraction, Brand Knowledge Vault isolation, live sitemap internal linking, cannibalization guards, your private AI Team Feed, and all three live SEO Workbenches.",
  },
  {
    question: "Can I manage multiple websites or client domains in one account?",
    answer:
      "Yes. The Workspace Hub and top site switcher maintain isolated Brand DNA profiles, Brand Knowledge Vaults, XML sitemaps, keyword clusters, article libraries, social playbooks, private AI Team feeds, and saved SEO audit snapshots per domain.",
  },
  {
    question: "What export formats are available across Writer and Visual Studios?",
    answer:
      "Publish directly via 1-Click WordPress Gutenberg (Draft or Live with Media Library & Yoast/Rank Math/AIOSEO meta sync), or export clean HTML, Markdown, DOCX, PDF, and Article JSON from Content Writer, editable vector SVGs and 1200×630 Google Discover PNGs from Infographic Studio, and ready-to-send HTML issues from Email Newsletters.",
  },
];
