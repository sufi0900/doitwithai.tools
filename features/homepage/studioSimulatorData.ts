export type StudioSimTabId =
  | "brand"
  | "keywords"
  | "writer"
  | "seo"
  | "distribution"
  | "copilot";

export interface SampleSiteProfile {
  id: string;
  domain: string;
  niche: string;
  urlsSynced: number;
  gscQueries: string;
  voiceTone: string;
  audience: string;
  authorName: string;
  authorRole: string;
  voiceTags: string[];
  topPages: Array<{ path: string; clicks: string; pos: string }>;
}

export const SAMPLE_SITES: SampleSiteProfile[] = [
  {
    id: "saas",
    domain: "acmesaas.io",
    niche: "B2B Workflow SaaS",
    urlsSynced: 142,
    gscQueries: "1,840 live queries",
    voiceTone: "Clear, authoritative & data-backed",
    audience: "Operations leads & SaaS founders",
    authorName: "Elena Vance",
    authorRole: "Head of Product Strategy",
    voiceTags: ["Direct answers first", "Concrete benchmarks", "Zero AI fluff"],
    topPages: [
      { path: "/guides/workflow-automation-roi", clicks: "4.2K/mo", pos: "#3.1" },
      { path: "/compare/zapier-alternatives", clicks: "2.9K/mo", pos: "#4.4" },
      { path: "/templates/onboarding-checklist", clicks: "1.8K/mo", pos: "#6.2" },
    ],
  },
  {
    id: "health",
    domain: "verdanthealth.co",
    niche: "Preventive Wellness & Nutrition",
    urlsSynced: 96,
    gscQueries: "1,120 live queries",
    voiceTone: "Warm, evidence-based & practical",
    audience: "Health-conscious professionals",
    authorName: "Dr. Marcus Lin",
    authorRole: "Clinical Nutrition Advisor",
    voiceTags: ["Peer-reviewed citations", "Plain-language clarity", "Actionable habits"],
    topPages: [
      { path: "/guides/magnesium-sleep-dosage", clicks: "6.1K/mo", pos: "#2.8" },
      { path: "/articles/gut-health-fiber-plan", clicks: "3.4K/mo", pos: "#5.1" },
      { path: "/tools/daily-protein-calculator", clicks: "2.7K/mo", pos: "#3.9" },
    ],
  },
  {
    id: "ecommerce",
    domain: "nordicgear.shop",
    niche: "Outdoor & Trail Equipment",
    urlsSynced: 218,
    gscQueries: "2,650 live queries",
    voiceTone: "Field-tested, crisp & trustworthy",
    audience: "Hikers, campers & ultralight travelers",
    authorName: "Soren Lindqvist",
    authorRole: "Lead Gear Tester",
    voiceTags: ["First-hand trail tests", "Spec comparisons", "Honest trade-offs"],
    topPages: [
      { path: "/guides/ultralight-tent-buying-guide", clicks: "5.5K/mo", pos: "#2.4" },
      { path: "/reviews/waterproof-shells-2026", clicks: "3.8K/mo", pos: "#4.0" },
      { path: "/guides/three-season-packing-list", clicks: "2.1K/mo", pos: "#7.3" },
    ],
  },
];

export interface StudioKeywordRow {
  keyword: string;
  volume: string;
  kd: number;
  intent: "Commercial" | "Informational" | "Comparison";
  gscRank: string;
  quickWin: boolean;
}

export const STUDIO_KEYWORDS: StudioKeywordRow[] = [
  {
    keyword: "ai seo workflow for small teams",
    volume: "2,400",
    kd: 21,
    intent: "Commercial",
    gscRank: "Pos #12 · Striking distance",
    quickWin: true,
  },
  {
    keyword: "how to rank in google ai overviews",
    volume: "4,900",
    kd: 28,
    intent: "Informational",
    gscRank: "Pos #14 · +380 imp/wk",
    quickWin: true,
  },
  {
    keyword: "wordpress automated internal linking",
    volume: "1,600",
    kd: 18,
    intent: "Commercial",
    gscRank: "Pos #11 · Page 2 cusp",
    quickWin: true,
  },
  {
    keyword: "e-e-a-t content audit checklist",
    volume: "3,100",
    kd: 24,
    intent: "Informational",
    gscRank: "New topic gap",
    quickWin: false,
  },
  {
    keyword: "best all-in-one seo content studio",
    volume: "1,900",
    kd: 31,
    intent: "Comparison",
    gscRank: "Pos #16 · High CTR gap",
    quickWin: true,
  },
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
    cta: "5/ Try the full workflow free at doitwithai.tools/studio",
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
    hook: "Subject: How to turn 1 Search Console gap into 10 channels of content",
    body: "Hi there — this week we published a step-by-step guide on turning striking-distance keywords (positions #11–#18) into authority articles that rank in both Google Search and AI Overviews—without juggling five subscriptions.",
    cta: "Button: Open the Guide & Try Studio Free",
    meta: "44% avg open-rate hook · Clean HTML ready",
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
      "\"wordpress automated internal linking\" — Position #11 (KD 18, 1,600/mo). Adding 3 internal links + FAQ schema can push this to top 5.",
      "\"ai seo workflow for small teams\" — Position #12 (KD 21, 2,400/mo). High commercial intent; missing a comparison block.",
      "\"how to rank in google ai overviews\" — Position #14 (+380 imp/wk). Needs a concise 45-word direct answer under H2 #1.",
    ],
    actionLabel: "Open in Keyword Planner",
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
    actionLabel: "Apply in SEO Workbenches",
    actionTab: "seo",
  },
  {
    id: "repurpose",
    label: "Repurpose latest article",
    prompt: "Turn my latest SEO guide into a LinkedIn post and X thread in my brand voice.",
    responseTitle: "Generated 5 channel-ready assets grounded in your Brand DNA:",
    bullets: [
      "LinkedIn Authority Post: Opens with your Page-2 audit stat and closes with a soft Studio CTA.",
      "5-Post X Thread: Crisp, scannable hook under 260 characters per tweet—zero generic hashtags.",
      "6-Slide Instagram Carousel + 45s YouTube Short script + Newsletter issue ready to copy.",
    ],
    actionLabel: "Preview in Social & Email Hub",
    actionTab: "distribution",
  },
  {
    id: "publish-plan",
    label: "Draft my next authority article",
    prompt: "Prepare an E-E-A-T article brief with sitemap internal links and WordPress export.",
    responseTitle: "Authority brief ready with 3 live sitemap links:",
    bullets: [
      "Target keyword: \"ai seo workflow for small teams\" (Commercial intent · 94/100 SEO score target).",
      "Auto-selected 3 contextual internal links from your synced sitemap + 2 verified industry benchmarks.",
      "Includes 1200×630 featured cover banner and 1-click WordPress Gutenberg publishing.",
    ],
    actionLabel: "Open in AI Content Writer",
    actionTab: "writer",
  },
];
