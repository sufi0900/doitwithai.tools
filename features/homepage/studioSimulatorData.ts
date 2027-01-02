export type StudioSimTabId =
  | "brand"
  | "keywords"
  | "writer"
  | "onpage"
  | "technical"
  | "offpage"
  | "distribution"
  | "planner"
  | "copilot";

export type StudioBlockKind = "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "ul";

export interface StudioEditorBlock {
  id: string;
  kind: StudioBlockKind;
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
}

export interface StudioNlpTerm {
  term: string;
  used: number;
  target: number;
}

export const STUDIO_COVER_URL =
  "https://assets.doitwithai.tools/images/writer-landing/studio-featured-cover.jpeg";

export interface SampleSiteProfile {
  id: string;
  domain: string;
  niche: string;
  urlsSynced: number;
  gscQueries: string;
  monthlyClicks: string;
  avgPosition: string;
  wpConnected: boolean;
  voiceTone: string;
  audience: string;
  authorName: string;
  authorRole: string;
  authorBio: string;
  toneScores: { formality: number; directness: number; depth: number };
  voiceTags: string[];
  bannedPhrases: string[];
  topPages: Array<{ path: string; cluster: string; clicks: string; pos: string }>;
}

export const SAMPLE_SITES: SampleSiteProfile[] = [
  {
    id: "saas",
    domain: "acmesaas.io",
    niche: "B2B Workflow SaaS",
    urlsSynced: 142,
    gscQueries: "1,840",
    monthlyClicks: "28.4K",
    avgPosition: "#8.4",
    wpConnected: true,
    voiceTone: "Clear, authoritative & data-backed",
    audience: "Operations leads & SaaS founders",
    authorName: "Elena Vance",
    authorRole: "Head of Product Strategy · 9 yrs B2B SaaS",
    authorBio: "Leads organic growth and workflow architecture across 40+ B2B teams.",
    toneScores: { formality: 68, directness: 92, depth: 86 },
    voiceTags: ["Direct answers first", "Concrete benchmarks", "Zero AI fluff", "Active voice"],
    bannedPhrases: ["In today's fast-paced world", "Game-changer", "Delve into", "Unlock the power"],
    topPages: [
      { path: "/guides/workflow-automation-roi", cluster: "Automation", clicks: "4.2K/mo", pos: "#3.1" },
      { path: "/compare/zapier-alternatives", cluster: "Comparisons", clicks: "2.9K/mo", pos: "#4.4" },
      { path: "/templates/onboarding-checklist", cluster: "Templates", clicks: "1.8K/mo", pos: "#6.2" },
      { path: "/guides/saas-topical-authority", cluster: "SEO Growth", clicks: "1.4K/mo", pos: "#7.8" },
    ],
  },
  {
    id: "health",
    domain: "verdanthealth.co",
    niche: "Preventive Wellness & Nutrition",
    urlsSynced: 96,
    gscQueries: "1,120",
    monthlyClicks: "19.7K",
    avgPosition: "#6.9",
    wpConnected: true,
    voiceTone: "Warm, evidence-based & practical",
    audience: "Health-conscious professionals",
    authorName: "Dr. Marcus Lin",
    authorRole: "Clinical Nutrition Advisor · RD, MS",
    authorBio: "Reviews clinical nutrition research and translates studies into daily habits.",
    toneScores: { formality: 62, directness: 84, depth: 91 },
    voiceTags: ["Peer-reviewed citations", "Plain-language clarity", "Actionable habits", "Empathetic"],
    bannedPhrases: ["Miracle cure", "Revolutionary secret", "Supercharge your life", "Dive deep"],
    topPages: [
      { path: "/guides/magnesium-sleep-dosage", cluster: "Sleep", clicks: "6.1K/mo", pos: "#2.8" },
      { path: "/articles/gut-health-fiber-plan", cluster: "Nutrition", clicks: "3.4K/mo", pos: "#5.1" },
      { path: "/tools/daily-protein-calculator", cluster: "Calculators", clicks: "2.7K/mo", pos: "#3.9" },
      { path: "/guides/electrolyte-hydration-guide", cluster: "Recovery", clicks: "1.9K/mo", pos: "#6.5" },
    ],
  },
  {
    id: "ecommerce",
    domain: "nordicgear.shop",
    niche: "Outdoor & Trail Equipment",
    urlsSynced: 218,
    gscQueries: "2,650",
    monthlyClicks: "41.2K",
    avgPosition: "#7.2",
    wpConnected: true,
    voiceTone: "Field-tested, crisp & trustworthy",
    audience: "Hikers, campers & ultralight travelers",
    authorName: "Soren Lindqvist",
    authorRole: "Lead Gear Tester · 3,200+ trail miles",
    authorBio: "Tests ultralight shelters, packs, and rain shells across Nordic mountain trails.",
    toneScores: { formality: 48, directness: 94, depth: 88 },
    voiceTags: ["First-hand trail tests", "Spec comparisons", "Honest trade-offs", "No hype"],
    bannedPhrases: ["Ultimate must-have", "Look no further", "Elevate your journey", "Seamless"],
    topPages: [
      { path: "/guides/ultralight-tent-buying-guide", cluster: "Shelters", clicks: "5.5K/mo", pos: "#2.4" },
      { path: "/reviews/waterproof-shells-2027", cluster: "Apparel", clicks: "3.8K/mo", pos: "#4.0" },
      { path: "/guides/three-season-packing-list", cluster: "Checklists", clicks: "2.1K/mo", pos: "#7.3" },
      { path: "/compare/down-vs-synthetic-quilts", cluster: "Sleep Systems", clicks: "1.6K/mo", pos: "#8.1" },
    ],
  },
];

export interface StudioKeywordRow {
  keyword: string;
  cluster: string;
  volume: string;
  kd: number;
  cpc: string;
  intent: "Commercial" | "Informational" | "Comparison";
  gscRank: string;
  serpFeatures: string[];
  quickWin: boolean;
}

export const STUDIO_KEYWORDS: StudioKeywordRow[] = [
  {
    keyword: "how to build topical authority for ai search",
    cluster: "Topical Authority",
    volume: "3,600",
    kd: 22,
    cpc: "$4.80",
    intent: "Informational",
    gscRank: "Pos #11 · +410 imp/wk",
    serpFeatures: ["AI Overview", "PAA"],
    quickWin: true,
  },
  {
    keyword: "ai seo workflow for small teams",
    cluster: "AI SEO Studio",
    volume: "2,400",
    kd: 21,
    cpc: "$6.20",
    intent: "Commercial",
    gscRank: "Pos #12 · Striking distance",
    serpFeatures: ["AI Overview"],
    quickWin: true,
  },
  {
    keyword: "how to rank in google ai overviews",
    cluster: "AI Search (GEO)",
    volume: "4,900",
    kd: 28,
    cpc: "$5.10",
    intent: "Informational",
    gscRank: "Pos #14 · +380 imp/wk",
    serpFeatures: ["AI Overview", "Snippet"],
    quickWin: true,
  },
  {
    keyword: "wordpress automated internal linking",
    cluster: "WordPress SEO",
    volume: "1,600",
    kd: 18,
    cpc: "$3.90",
    intent: "Commercial",
    gscRank: "Pos #11 · Page 2 cusp",
    serpFeatures: ["PAA"],
    quickWin: true,
  },
  {
    keyword: "e-e-a-t content audit checklist",
    cluster: "E-E-A-T & Quality",
    volume: "3,100",
    kd: 24,
    cpc: "$4.40",
    intent: "Informational",
    gscRank: "New topic gap",
    serpFeatures: ["AI Overview", "PAA"],
    quickWin: false,
  },
  {
    keyword: "best all-in-one seo content studio",
    cluster: "Comparisons",
    volume: "1,900",
    kd: 31,
    cpc: "$8.50",
    intent: "Comparison",
    gscRank: "Pos #16 · High CTR gap",
    serpFeatures: ["AI Overview"],
    quickWin: true,
  },
  {
    keyword: "schema markup for saas homepage",
    cluster: "Technical SEO",
    volume: "1,300",
    kd: 16,
    cpc: "$3.20",
    intent: "Informational",
    gscRank: "Pos #9 · CTR lift ready",
    serpFeatures: ["Snippet", "PAA"],
    quickWin: true,
  },
  {
    keyword: "brand voice guidelines for ai writing",
    cluster: "Brand DNA",
    volume: "2,200",
    kd: 19,
    cpc: "$4.10",
    intent: "Informational",
    gscRank: "New topic gap",
    serpFeatures: ["AI Overview"],
    quickWin: false,
  },
  {
    keyword: "multi-platform social authority playbook",
    cluster: "Social Studio",
    volume: "1,450",
    kd: 23,
    cpc: "$5.60",
    intent: "Commercial",
    gscRank: "Pos #15 · Striking distance",
    serpFeatures: ["PAA"],
    quickWin: true,
  },
];

export const INITIAL_STUDIO_ARTICLE_BLOCKS: StudioEditorBlock[] = [
  {
    id: "sb1",
    kind: "h1",
    text: "How to Build Topical Authority for Google & AI Overviews (2027 Playbook)",
  },
  {
    id: "sb2",
    kind: "p",
    text: "Topical authority is earned when your website covers a core subject thoroughly—connecting pillar guides, supporting articles, verified citations, and real first-hand proof through clean internal links so both Google Search and AI citation engines trust your brand.",
  },
  {
    id: "sb3",
    kind: "h2",
    text: "Why Disconnected AI Articles Fail to Build Authority",
  },
  {
    id: "sb4",
    kind: "p",
    text: "Publishing isolated posts from blank chat prompts leaves your site with overlapping keywords, zero internal link equity, and generic phrasing that search engines filter out. Connecting your live sitemap and Search Console data once ensures every new draft strengthens an existing topic cluster.",
  },
  {
    id: "sb5",
    kind: "h3",
    text: "The 4 Signals AI Overviews & Google E-E-A-T Reward",
  },
  {
    id: "sb6",
    kind: "ul",
    text: "• Direct 40-word answer blocks placed immediately beneath every question-led H2\n• Contextual internal links pointing to real, high-converting URLs on your synced sitemap\n• Named author credentials paired with verifiable benchmarks and external source citations\n• Clean JSON-LD schema linking Organization, Person, FAQPage, and Article entities",
  },
  {
    id: "sb7",
    kind: "h2",
    text: "Turning Striking-Distance Search Console Queries Into Pillar Wins",
  },
  {
    id: "sb8",
    kind: "p",
    text: "Start by auditing queries already ranking between positions #11 and #18 in Google Search Console. Updating those pages with missing NLP subtopics, fresh comparison tables, and 3–4 contextual internal links routinely lifts impressions within weeks.",
  },
  {
    id: "sb9",
    kind: "h2",
    text: "1-Click WordPress Publishing & Guided Social Workflows",
  },
  {
    id: "sb10",
    kind: "p",
    text: "Once your draft clears a 90+ Content & E-E-A-T score, push native Gutenberg blocks—complete with your 1200×630 featured banner and WCAG alt text—straight to WordPress, then craft platform-native posts across 14+ social channels with effort tracking.",
  },
];

export const INITIAL_STUDIO_NLP_TERMS: StudioNlpTerm[] = [
  { term: "topical authority", used: 3, target: 3 },
  { term: "AI Overviews", used: 3, target: 3 },
  { term: "internal links", used: 4, target: 3 },
  { term: "Search Console", used: 2, target: 2 },
  { term: "JSON-LD schema", used: 1, target: 2 },
  { term: "content cluster", used: 1, target: 2 },
];

export type SeoWorkbenchKey = "onpage" | "technical" | "offpage";

export interface SeoAuditItem {
  id: string;
  workbench: SeoWorkbenchKey;
  title: string;
  impact: "High" | "Medium";
  detail: string;
  fixResult: string;
  scoreBoost: number;
}

export const SEO_AUDIT_ITEMS: SeoAuditItem[] = [
  {
    id: "op-1",
    workbench: "onpage",
    title: "Meta description exceeds 920px mobile width",
    impact: "High",
    detail: "Current snippet truncates at 168 chars; tighten to 148 chars for full CTA visibility.",
    fixResult: "Trimmed to 146 chars (845px) with primary keyword front-loaded.",
    scoreBoost: 5,
  },
  {
    id: "op-2",
    workbench: "onpage",
    title: "Missing direct-answer summary under H2 #2",
    impact: "High",
    detail: "AI Overviews favor a concise 45-word answer block immediately below question headings.",
    fixResult: "Inserted 42-word structured answer block with verified data citation.",
    scoreBoost: 6,
  },
  {
    id: "op-3",
    workbench: "onpage",
    title: "3 orphan internal link opportunities detected",
    impact: "Medium",
    detail: "Your synced sitemap has 3 high-authority guides that can pass topical relevance here.",
    fixResult: "Wove 3 contextual internal links using natural anchor phrases.",
    scoreBoost: 4,
  },
  {
    id: "tech-1",
    workbench: "technical",
    title: "FAQPage & SoftwareApplication JSON-LD not linked",
    impact: "High",
    detail: "Connect @id references in one unified @graph so crawlers map product & FAQ entities.",
    fixResult: "Generated unified JSON-LD @graph with valid @id entity links.",
    scoreBoost: 6,
  },
  {
    id: "tech-2",
    workbench: "technical",
    title: "Hero banner missing explicit width/height & WebP preload",
    impact: "High",
    detail: "LCP measured at 2.9s on mobile; preloading the hero asset cuts render delay by ~640ms.",
    fixResult: "Added fetchPriority='high' preload and locked 16:9 aspect container (LCP 1.8s).",
    scoreBoost: 5,
  },
  {
    id: "tech-3",
    workbench: "technical",
    title: "2 canonical tags pointing to trailing-slash duplicates",
    impact: "Medium",
    detail: "Standardize canonical URLs to prevent crawl budget dilution across guide pages.",
    fixResult: "Normalized canonical headers across 2 affected URLs.",
    scoreBoost: 3,
  },
  {
    id: "off-1",
    workbench: "offpage",
    title: "14 unlinked brand mentions on industry newsletters",
    impact: "High",
    detail: "High-DR blogs cited your benchmark study without linking back to the source URL.",
    fixResult: "Drafted 14 personalized link-reclamation outreach emails ready to send.",
    scoreBoost: 5,
  },
  {
    id: "off-2",
    workbench: "offpage",
    title: "Competitor backlink gap: 9 resource pages missing you",
    impact: "Medium",
    detail: "Curated SEO & AI tool directories link to 3 rivals but omit your free tool library.",
    fixResult: "Queued 9 tailored resource-page pitches with unique value angles.",
    scoreBoost: 4,
  },
];

export interface DistributionChannelPack {
  id: string;
  label: string;
  format: string;
  hook: string;
  body: string;
  cta: string;
  meta: string;
}

export const DISTRIBUTION_PACKS: DistributionChannelPack[] = [
  {
    id: "linkedin",
    label: "LinkedIn",
    format: "Authority Post",
    hook: "Most teams don't have a content volume problem—they have a disconnected workflow problem.",
    body: "We audited 140+ pages stuck on Page 2. The pattern was identical: generic AI drafts with zero internal links, no Search Console context, and 5 separate tools stitched together.\n\nWhen you connect your sitemap and brand voice once, every draft starts grounded in your real business.",
    cta: "Read the full breakdown → doitwithai.tools/studio",
    meta: "Est. read: 28s · 3 hashtags included",
  },
  {
    id: "x",
    label: "X Thread",
    format: "5-Post Thread",
    hook: "1/ Why 90% of AI blog posts never crack Google's top 10 (or AI Overviews):",
    body: "2/ Blank chat tabs don't know your existing URLs, your tone, or which keywords sit at position #12 in Search Console.\n\n3/ Connect your domain once → auto-weave real internal links + verified citations → publish straight to WordPress Gutenberg in 1 click.",
    cta: "4/ Try the full workflow free at doitwithai.tools/studio",
    meta: "5 posts · Under 260 chars each",
  },
  {
    id: "instagram",
    label: "Instagram",
    format: "6-Slide Carousel",
    hook: "Slide 1: Stop Copy-Pasting Between 5 SEO Tools",
    body: "Slide 2: Connect your website & voice once\nSlide 3: Pull striking-distance Search Console keywords\nSlide 4: Draft E-E-A-T articles with real internal links\nSlide 5: Auto-upload visuals + publish to WordPress",
    cta: "Slide 6: Save this workflow · Link in bio to start free",
    meta: "6 visual slides · Brand Blue palette",
  },
  {
    id: "youtube",
    label: "YouTube Short",
    format: "45s Script",
    hook: "[0:00–0:04] Hook: Still pasting prompts into blank AI chats for your blog?",
    body: "[0:05–0:22] Show live site sync + Search Console striking-distance keywords.\n[0:23–0:38] Show 1-click E-E-A-T draft with custom cover image & WordPress Gutenberg publish.",
    cta: "[0:39–0:45] CTA: Start free with 2 monthly articles—link in pinned comment.",
    meta: "45 sec pacing · Visual cues included",
  },
  {
    id: "email",
    label: "Newsletter",
    format: "Digest Issue",
    hook: "Subject: How to turn 1 Search Console gap into compounding organic authority",
    body: "Hi there — this week we published a step-by-step guide on turning striking-distance keywords (positions #11–#18) into authority articles that rank in both Google Search and AI Overviews—without juggling five subscriptions.",
    cta: "Button: Open the Guide & Try Studio Free",
    meta: "44% avg open-rate hook · Clean HTML ready",
  },
];

export interface PlannerItem {
  day: string;
  dateLabel: string;
  title: string;
  channel: "WordPress" | "LinkedIn + X" | "Newsletter" | "SEO Refresh";
  status: "Scheduled" | "In Review" | "Published";
}

export const INITIAL_PLANNER_ITEMS: PlannerItem[] = [
  {
    day: "Mon",
    dateLabel: "Jan 5",
    title: "Topical Authority for AI Overviews (Pillar Guide)",
    channel: "WordPress",
    status: "Published",
  },
  {
    day: "Tue",
    dateLabel: "Jan 6",
    title: "5-Post X Thread + LinkedIn Authority Carousel",
    channel: "LinkedIn + X",
    status: "Scheduled",
  },
  {
    day: "Thu",
    dateLabel: "Jan 8",
    title: "WordPress Automated Internal Linking Guide",
    channel: "WordPress",
    status: "In Review",
  },
  {
    day: "Fri",
    dateLabel: "Jan 9",
    title: "Weekly Organic Growth Digest Issue #14",
    channel: "Newsletter",
    status: "Scheduled",
  },
];

export interface CopilotPromptPreset {
  id: string;
  label: string;
  prompt: string;
  responseTitle: string;
  bullets: string[];
  actionLabel: string;
  actionTab: StudioSimTabId;
}

export const COPILOT_PRESETS: CopilotPromptPreset[] = [
  {
    id: "gsc-wins",
    label: "Find quick-win GSC keywords",
    prompt: "Find my top 3 striking-distance keywords from Google Search Console.",
    responseTitle: "3 high-opportunity keywords sitting on Page 2:",
    bullets: [
      "\"how to build topical authority for ai search\" — Position #11 (KD 22, 3,600/mo). Adding 3 internal links + FAQ schema can push this to top 5.",
      "\"ai seo workflow for small teams\" — Position #12 (KD 21, 2,400/mo). High commercial intent; missing a comparison block.",
      "\"how to rank in google ai overviews\" — Position #14 (+380 imp/wk). Needs a concise 45-word direct answer under H2 #1.",
    ],
    actionLabel: "Open in Keyword Research",
    actionTab: "keywords",
  },
  {
    id: "audit-fix",
    label: "Audit my homepage SEO",
    prompt: "What are the highest-impact technical and on-page fixes right now?",
    responseTitle: "Top 3 priority fixes detected on your connected site:",
    bullets: [
      "Link FAQPage and SoftwareApplication schema inside one unified JSON-LD @graph (+6 health score).",
      "Tighten meta description from 168 to 146 characters so mobile SERPs never truncate your CTA.",
      "Preload hero poster image with fetchPriority='high' to bring mobile LCP from 2.9s under 1.9s.",
    ],
    actionLabel: "Open Technical SEO Workbench",
    actionTab: "technical",
  },
  {
    id: "repurpose",
    label: "Draft guided social angles",
    prompt: "Generate platform-native LinkedIn and X angles grounded in my Brand DNA and latest guide.",
    responseTitle: "Generated platform-native ideas grounded in your Brand DNA:",
    bullets: [
      "LinkedIn Authority Post: Opens with your Page-2 audit stat and follows 2027 dwell-time slide pacing.",
      "5-Post X Thread: Crisp, reply-first hook under 260 characters per post—zero generic hashtags.",
      "Media-gated Instagram Carousel blueprint, 45s YouTube Short script & Newsletter digest ready to customize.",
    ],
    actionLabel: "Open in Guided Social Studio",
    actionTab: "distribution",
  },
  {
    id: "publish-plan",
    label: "Draft my next authority article",
    prompt: "Prepare an E-E-A-T article brief with sitemap internal links and WordPress export.",
    responseTitle: "Authority brief ready with 3 live sitemap links:",
    bullets: [
      "Target keyword: \"how to build topical authority for ai search\" (94/100 SEO score target).",
      "Auto-selected 3 contextual internal links from your synced sitemap + 2 verified industry benchmarks.",
      "Includes 1200×630 featured cover banner and 1-click WordPress Gutenberg publishing.",
    ],
    actionLabel: "Open in AI Content Writer",
    actionTab: "writer",
  },
];

// ─── Phase 3: SEO Workbenches (On-Page, Technical & Off-Page) ─────────────────

export interface OnPageHeadingNode {
  id: string;
  tag: "H1" | "H2" | "H3";
  text: string;
  wordCount: number;
  hasDirectAnswer: boolean;
  linkedIssueId?: string;
}

export const ONPAGE_HEADING_TREE: OnPageHeadingNode[] = [
  {
    id: "oh-1",
    tag: "H1",
    text: "How to Build Topical Authority for Google & AI Overviews",
    wordCount: 9,
    hasDirectAnswer: true,
  },
  {
    id: "oh-2",
    tag: "H2",
    text: "Why Disconnected AI Articles Fail to Build Authority",
    wordCount: 8,
    hasDirectAnswer: true,
  },
  {
    id: "oh-3",
    tag: "H3",
    text: "The 4 Signals AI Overviews & Google E-E-A-T Reward",
    wordCount: 9,
    hasDirectAnswer: true,
  },
  {
    id: "oh-4",
    tag: "H2",
    text: "How to Turn Striking-Distance GSC Queries Into Pillar Wins",
    wordCount: 9,
    hasDirectAnswer: false,
    linkedIssueId: "op-2",
  },
  {
    id: "oh-5",
    tag: "H2",
    text: "1-Click WordPress Publishing & Guided Social Workflows",
    wordCount: 7,
    hasDirectAnswer: true,
  },
];

export interface OnPageEntityCoverage {
  entity: string;
  status: "covered" | "partial" | "missing";
  count: string;
}

export const ONPAGE_NLP_ENTITIES: OnPageEntityCoverage[] = [
  { entity: "Topical authority", status: "covered", count: "4/3" },
  { entity: "Google AI Overviews", status: "covered", count: "3/3" },
  { entity: "Internal link graph", status: "partial", count: "1/3" },
  { entity: "Search Console CTR", status: "covered", count: "2/2" },
  { entity: "JSON-LD @graph", status: "partial", count: "1/2" },
  { entity: "E-E-A-T author bio", status: "covered", count: "2/2" },
];

export interface TechnicalCrawlCheck {
  id: string;
  label: string;
  path: string;
  status: "pass" | "warn";
  fixedByIssueId?: string;
  passDetail: string;
  warnDetail: string;
}

export const TECHNICAL_CRAWL_CHECKS: TechnicalCrawlCheck[] = [
  {
    id: "tc-1",
    label: "XML Sitemap & Indexability",
    path: "/sitemap.xml",
    status: "pass",
    passDetail: "142/142 canonical URLs valid · HTTP 200",
    warnDetail: "142/142 canonical URLs valid · HTTP 200",
  },
  {
    id: "tc-2",
    label: "Robots.txt & AI Crawler Access",
    path: "/robots.txt",
    status: "pass",
    passDetail: "Googlebot, OAI-SearchBot & PerplexityBot allowed",
    warnDetail: "Googlebot, OAI-SearchBot & PerplexityBot allowed",
  },
  {
    id: "tc-3",
    label: "Canonical Tag Consistency",
    path: "/guides/* (2 URLs)",
    status: "warn",
    fixedByIssueId: "tech-3",
    passDetail: "All canonical headers normalized (no trailing-slash dupes)",
    warnDetail: "2 guide pages point to trailing-slash duplicates",
  },
  {
    id: "tc-4",
    label: "JSON-LD Structured Data",
    path: "@graph Entities",
    status: "warn",
    fixedByIssueId: "tech-1",
    passDetail: "Unified @graph linking Organization, Article & FAQPage",
    warnDetail: "FAQPage & SoftwareApplication not linked via @id",
  },
];

export interface OffPageProspect {
  id: string;
  domain: string;
  dr: number;
  traffic: string;
  type: "Unlinked Mention" | "Competitor Gap";
  pageTitle: string;
  context: string;
  contactRole: string;
  pitchSubject: string;
  pitchBody: string;
}

export const OFFPAGE_PROSPECTS: OffPageProspect[] = [
  {
    id: "opp-1",
    domain: "saasgrowthweekly.io",
    dr: 74,
    traffic: "86K/mo",
    type: "Unlinked Mention",
    pageTitle: "2027 B2B Organic Growth Benchmarks",
    context: "Cited your Page-2 striking-distance study in section 3 without a source hyperlink.",
    contactRole: "Managing Editor",
    pitchSubject: "Quick source link for your 2027 Organic Growth Benchmarks piece",
    pitchBody:
      "Hi team — loved your breakdown on Page-2 striking-distance keywords in the 2027 Organic Growth Benchmarks issue. I noticed you cited our study from {{domain}} in section 3 without a live link. Would you mind adding the direct source URL so readers can inspect the full dataset?",
  },
  {
    id: "opp-2",
    domain: "searchcraft.org",
    dr: 68,
    traffic: "54K/mo",
    type: "Competitor Gap",
    pageTitle: "Best AI SEO & Content Workflows (Curated List)",
    context: "Links to 3 competing writers but omits your all-in-one Studio & free SEO tool suite.",
    contactRole: "Editorial Lead",
    pitchSubject: "Addition idea for your Curated AI SEO Workflows guide",
    pitchBody:
      "Hi there — your curated AI SEO workflows guide is a go-to resource for lean marketing teams. Since you already cover single-purpose writers, {{domain}} might be a helpful addition: it connects Search Console, sitemap internal linking, and 100+ free browser SEO tools in one workspace. Happy to share a quick walkthrough if helpful.",
  },
  {
    id: "opp-3",
    domain: "martechradar.com",
    dr: 71,
    traffic: "112K/mo",
    type: "Unlinked Mention",
    pageTitle: "How Lean Teams Win Google AI Overviews",
    context: "Quoted your 40-word direct-answer H2 framework by brand name without linking.",
    contactRole: "Content Director",
    pitchSubject: "Thanks for quoting our AI Overviews framework!",
    pitchBody:
      "Hi — thanks for referencing our 40-word direct-answer framework in your AI Overviews article. If you're open to it, linking the brand mention back to {{domain}}/guides/topical-authority would give your readers the interactive checklist and schema examples behind the data.",
  },
  {
    id: "opp-4",
    domain: "productleddigest.co",
    dr: 63,
    traffic: "38K/mo",
    type: "Competitor Gap",
    pageTitle: "Free Technical SEO & Schema Tools for Founders",
    context: "Features 2 rival checkers; strong fit for your free JSON-LD & Core Web Vitals tools.",
    contactRole: "Founder & Editor",
    pitchSubject: "Free JSON-LD @graph & CWV toolkit for your founder resource page",
    pitchBody:
      "Hey — saw your founder resource list of free technical SEO tools. We maintain a zero-login JSON-LD @graph builder and Core Web Vitals diagnostic suite at {{domain}} that founders use alongside Search Console. Thought it could be a genuinely useful free addition for your readers.",
  },
  {
    id: "opp-5",
    domain: "indieops.dev",
    dr: 58,
    traffic: "29K/mo",
    type: "Unlinked Mention",
    pageTitle: "Automating WordPress Publishing Without Generic AI Fluff",
    context: "Mentioned your Gutenberg block publisher in the workflow comparison table.",
    contactRole: "Newsletter Author",
    pitchSubject: "Quick link addition for your WordPress publishing comparison",
    pitchBody:
      "Hi — appreciate you including {{domain}} in your WordPress Gutenberg publishing comparison! I noticed our row is plain text while the others link out—would you mind adding a direct link to {{domain}} so readers can test the sandbox directly?",
  },
  {
    id: "opp-6",
    domain: "seobenchmarks.net",
    dr: 66,
    traffic: "47K/mo",
    type: "Competitor Gap",
    pageTitle: "Top E-E-A-T Content Audit Checklists",
    context: "Links to 3 enterprise platforms; missing a lightweight Studio option for small teams.",
    contactRole: "Research Editor",
    pitchSubject: "E-E-A-T audit checklist resource for your 2027 roundup",
    pitchBody:
      "Hi — your E-E-A-T checklist roundup covers the enterprise suites well. For readers on smaller teams, we published an interactive E-E-A-T & NLP content audit checklist on {{domain}} with live Search Console scoring. Happy to send the exact anchor and summary if you'd like to include it.",
  },
];

// ─── Phase 4: Growth & AI Modules (Social Hub, Editorial Planner & Copilot) ───

export interface PlannerCalendarSlot {
  id: string;
  dayName: string;
  dateNum: number;
  monthLabel: string;
  items: Array<{
    id: string;
    title: string;
    channel: "WordPress" | "LinkedIn + X" | "Newsletter" | "SEO Refresh";
    status: "Published" | "Scheduled" | "In Review";
  }>;
}

export const INITIAL_PLANNER_CALENDAR: PlannerCalendarSlot[] = [
  {
    id: "d-5",
    dayName: "Mon",
    dateNum: 5,
    monthLabel: "Jan",
    items: [
      {
        id: "pi-1",
        title: "Topical Authority for AI Overviews",
        channel: "WordPress",
        status: "Published",
      },
    ],
  },
  {
    id: "d-6",
    dayName: "Tue",
    dateNum: 6,
    monthLabel: "Jan",
    items: [
      {
        id: "pi-2",
        title: "5-Post X Thread + LinkedIn Post",
        channel: "LinkedIn + X",
        status: "Scheduled",
      },
    ],
  },
  { id: "d-7", dayName: "Wed", dateNum: 7, monthLabel: "Jan", items: [] },
  {
    id: "d-8",
    dayName: "Thu",
    dateNum: 8,
    monthLabel: "Jan",
    items: [
      {
        id: "pi-3",
        title: "WordPress Automated Internal Linking",
        channel: "WordPress",
        status: "In Review",
      },
    ],
  },
  {
    id: "d-9",
    dayName: "Fri",
    dateNum: 9,
    monthLabel: "Jan",
    items: [
      {
        id: "pi-4",
        title: "Organic Growth Digest Issue #14",
        channel: "Newsletter",
        status: "Scheduled",
      },
    ],
  },
  { id: "d-10", dayName: "Sat", dateNum: 10, monthLabel: "Jan", items: [] },
  { id: "d-11", dayName: "Sun", dateNum: 11, monthLabel: "Jan", items: [] },
  {
    id: "d-12",
    dayName: "Mon",
    dateNum: 12,
    monthLabel: "Jan",
    items: [
      {
        id: "pi-5",
        title: "JSON-LD @graph Schema Refresh",
        channel: "SEO Refresh",
        status: "Scheduled",
      },
    ],
  },
  { id: "d-13", dayName: "Tue", dateNum: 13, monthLabel: "Jan", items: [] },
  {
    id: "d-14",
    dayName: "Wed",
    dateNum: 14,
    monthLabel: "Jan",
    items: [
      {
        id: "pi-6",
        title: "Instagram 6-Slide SEO Carousel",
        channel: "LinkedIn + X",
        status: "Scheduled",
      },
    ],
  },
  { id: "d-15", dayName: "Thu", dateNum: 15, monthLabel: "Jan", items: [] },
  {
    id: "d-16",
    dayName: "Fri",
    dateNum: 16,
    monthLabel: "Jan",
    items: [
      {
        id: "pi-7",
        title: "Organic Growth Digest Issue #15",
        channel: "Newsletter",
        status: "Scheduled",
      },
    ],
  },
  { id: "d-17", dayName: "Sat", dateNum: 17, monthLabel: "Jan", items: [] },
  { id: "d-18", dayName: "Sun", dateNum: 18, monthLabel: "Jan", items: [] },
];

export const COPILOT_PRESET_TOOLS: Record<string, string[]> = {
  "gsc-wins": ["Checked GSC (1,840 queries)", "Filtered Pos #11–#18", "Scored KD & CTR Gap"],
  "audit-fix": ["Scanned Sitemap (142 URLs)", "Audited JSON-LD @graph", "Measured Mobile LCP"],
  repurpose: ["Loaded Brand DNA Voice", "Checked 2027 Platform Rules", "Scored Effort & Proof Gate"],
  "publish-plan": ["Scanned Sitemap Links", "Pulled Author E-E-A-T", "Built Gutenberg Brief"],
};
