export type TabId = "editor" | "score" | "meta" | "readability" | "keywords" | "social";
export type BlockKind = "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "ul";

export interface EditorBlock {
  id: string;
  kind: BlockKind;
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
}

export interface NlpTerm {
  term: string;
  used: number;
  target: number;
}

export interface ReadabilitySentence {
  id: string;
  lead: string;
  severity: "very-hard" | "hard" | "wordy" | "clean";
  original: string;
  simplified: string;
}

export interface KeywordRow {
  keyword: string;
  volume: string;
  kd: number;
  intent: "Commercial" | "Informational";
  opportunity: "High" | "Medium";
}

export interface SocialChannelPack {
  id: string;
  name: string;
  handle: string;
  brandBg: string;
  format: string;
  badge: string;
  headline: string;
  body: string;
  slideBullets: string[];
  stats: { likes: string; comments: string; shares: string };
  meta: string;
}

export const FEATURED_COVER_URL =
  "https://assets.doitwithai.tools/images/writer-landing/studio-featured-cover.jpeg";

export const INITIAL_BLOCKS: EditorBlock[] = [
  {
    id: "b1",
    kind: "h1",
    text: "How to Write Perfect Meta Descriptions with AI (2027 Guide)",
  },
  {
    id: "b2",
    kind: "p",
    text: "A high-converting meta description aligns directly with searcher intent, stays within Google's 920px desktop and 680px mobile limits, and gives readers a concrete reason to click before scanning competing results.",
  },
  {
    id: "b3",
    kind: "h2",
    text: "Why Pixel Width Matters More Than Character Count",
  },
  {
    id: "b4",
    kind: "p",
    text: "Google truncates search snippets based on rendered pixel width—not a fixed character cap. Wide characters like 'W' and 'M' consume nearly twice the space of 'i' or 'l', which is why live desktop and mobile SERP previews prevent awkward mid-sentence cutoffs.",
  },
  {
    id: "b5",
    kind: "h3",
    text: "3-Step Formula for Higher Organic CTR",
  },
  {
    id: "b6",
    kind: "ul",
    text: "• Front-load your primary keyword within the first 70 characters\n• State one verifiable benefit, metric, or workflow outcome\n• Pair desktop (920px) and mobile (680px) SERP checks before publishing",
  },
  {
    id: "b7",
    kind: "h2",
    text: "Structuring Snippets for Google AI Overviews & E-E-A-T",
  },
  {
    id: "b8",
    kind: "p",
    text: "Modern search rewards pages that answer the core question in the first 40 words under each H2, cite authoritative data, and connect related guides through clean sitemap internal links. When your meta description mirrors that exact lead, Google rewrites your snippet far less often.",
  },
  {
    id: "b9",
    kind: "h2",
    text: "Common Meta Description Mistakes That Trigger Rewrites",
  },
  {
    id: "b10",
    kind: "ul",
    text: "• Reusing generic boilerplate copy across dozens of blog or category URLs\n• Stuffing three keyword variants instead of writing a natural value proposition\n• Burying the concrete takeaway past 680px where mobile searchers never see it",
  },
  {
    id: "b11",
    kind: "h2",
    text: "Final Pre-Publish QA Checklist",
  },
  {
    id: "b12",
    kind: "p",
    text: "Before exporting to WordPress or your CMS, verify that your title tag stays under 600px, your meta description fits cleanly inside 680px on mobile, and your FAQPage JSON-LD schema matches the on-page answers below.",
  },
];

export const INITIAL_NLP_TERMS: NlpTerm[] = [
  { term: "meta description", used: 4, target: 4 },
  { term: "organic CTR", used: 3, target: 3 },
  { term: "pixel width", used: 2, target: 2 },
  { term: "search intent", used: 2, target: 2 },
  { term: "SERP snippet", used: 1, target: 2 },
  { term: "AI Overviews", used: 1, target: 2 },
  { term: "mobile truncation", used: 0, target: 1 },
  { term: "FAQPage schema", used: 0, target: 1 },
  { term: "click-through rate", used: 2, target: 2 },
  { term: "Brand DNA", used: 1, target: 1 },
];

export const INITIAL_READABILITY_SENTENCES: ReadabilitySentence[] = [
  {
    id: "r1",
    lead: "Collect",
    severity: "clean",
    original:
      "page-level data: URL, headline, primary keyword, and a brief outline of the page's core value.",
    simplified:
      "page-level data: URL, headline, primary keyword, and a brief outline of the page's core value.",
  },
  {
    id: "r2",
    lead: "Generate",
    severity: "very-hard",
    original:
      "the snippet by feeding structured page-level metadata, primary keywords, and competing SERP signals into the generator while simultaneously enforcing pixel-width thresholds and brand-voice constraints.",
    simplified:
      "the snippet by feeding your URL, keyword, and outline into Studio. Keep length between 150–160 characters so Google shows the full message.",
  },
  {
    id: "r3",
    lead: "Validate",
    severity: "very-hard",
    original:
      "quality systematically by benchmarking the draft against top-ranking competitor snippets, eliminating repetitive phrasing, and confirming alignment with your H1 headline before publishing.",
    simplified:
      "quality against top search results. Remove filler words and confirm alignment with your H1 headline.",
  },
  {
    id: "r4",
    lead: "Deploy",
    severity: "hard",
    original:
      "and test: insert the snippet into your CMS, run a Google Search Console preview, and watch click-through rate over the next 30 days.",
    simplified:
      "and test in your CMS. Track click-through rate in Google Search Console over the next 30 days.",
  },
  {
    id: "r5",
    lead: "Refresh",
    severity: "wordy",
    original:
      "underperforming pages in order to achieve significantly better organic visibility by basically reviewing CTR drops on a monthly cadence.",
    simplified: "underperforming pages every month to lift organic click-through rate.",
  },
];

export const KEYWORD_ROWS: KeywordRow[] = [
  { keyword: "ai meta description generator", volume: "14,800", kd: 28, intent: "Commercial", opportunity: "High" },
  { keyword: "meta description pixel width checker", volume: "6,400", kd: 21, intent: "Commercial", opportunity: "High" },
  { keyword: "how to optimize articles for ai overviews", volume: "9,200", kd: 32, intent: "Informational", opportunity: "High" },
  { keyword: "topical map seo template 2027", volume: "5,100", kd: 25, intent: "Informational", opportunity: "High" },
  { keyword: "internal linking audit checklist", volume: "4,300", kd: 36, intent: "Informational", opportunity: "Medium" },
  { keyword: "google serp snippet preview tool", volume: "11,200", kd: 24, intent: "Commercial", opportunity: "High" },
  { keyword: "eeat content optimization checklist", volume: "7,600", kd: 29, intent: "Informational", opportunity: "High" },
  { keyword: "ai seo content writer for agencies", volume: "8,900", kd: 34, intent: "Commercial", opportunity: "High" },
  { keyword: "why does google rewrite meta descriptions", volume: "5,800", kd: 19, intent: "Informational", opportunity: "High" },
  { keyword: "faqpage json ld schema generator", volume: "6,100", kd: 22, intent: "Commercial", opportunity: "High" },
  { keyword: "mobile serp truncation limit pixels", volume: "3,400", kd: 16, intent: "Informational", opportunity: "High" },
  { keyword: "brand voice guidelines for ai writing", volume: "4,700", kd: 27, intent: "Informational", opportunity: "Medium" },
  { keyword: "wordpress automated blog publishing seo", volume: "3,900", kd: 31, intent: "Commercial", opportunity: "Medium" },
  { keyword: "nlp entity coverage score calculator", volume: "2,800", kd: 18, intent: "Commercial", opportunity: "High" },
];

export const SOCIAL_PACKS: SocialChannelPack[] = [
  {
    id: "email",
    name: "Email Newsletter",
    handle: "Weekly Growth Brief",
    brandBg: "#10B981",
    format: "Subscriber Digest",
    badge: "Auto-Drafted",
    headline: "Subject: The 150-character fix lifting organic CTR this quarter",
    body: "Hi there,\n\nWe just published a step-by-step teardown on writing meta descriptions that survive Google's mobile truncation and earn AI Overview citations.\n\nInside the guide: live pixel limits, before/after rewrites, and a copyable pre-publish QA checklist.",
    slideBullets: [
      "Why 680px mobile width matters more than character count",
      "Before/after snippet rewrites with live SERP truncation guards",
      "Copyable FAQPage JSON-LD & internal-link QA checklist",
    ],
    stats: { likes: "44% Open", comments: "6.8% CTR", shares: "Ready" },
    meta: "Preview text: 78 chars · HTML + Markdown ready",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    handle: "YourBrand · Growth & SEO",
    brandBg: "#0A66C2",
    format: "Authority Post + Carousel",
    badge: "Direct OAuth",
    headline: "Why 90% of AI blog posts get skipped by Google AI Overviews",
    body: "Most teams prompt a blank chat box and hope it ranks.\n\nHere is the 4-step workflow we use instead:\n1. Pull live SERP gaps + sitemap internal links first\n2. Lead every H2 with a 40-word direct answer\n3. Pair sections with branded inline infographics\n4. Validate pixel width + JSON-LD before publishing\n\nSave this checklist for your next pillar guide.",
    slideBullets: [
      "Ground every draft in live SERP gaps + verified sitemap URLs",
      "Lead every H2 with a concise 40-word direct answer",
      "Verify numeric claims and ship valid FAQPage JSON-LD",
    ],
    stats: { likes: "418", comments: "47", shares: "89" },
    meta: "1,180 chars · 2027 LinkedIn Playbook",
  },
  {
    id: "x",
    name: "X (Twitter)",
    handle: "@yourbrand",
    brandBg: "#0F172A",
    format: "Connected Thread",
    badge: "Copy-Native",
    headline: "1/ Stop counting meta description characters. Google truncates by PIXELS.",
    body: "Desktop cuts off at ~920px. Mobile cuts off at ~680px.\n\nIf your value prop sits past character 115, mobile searchers never see it.\n\nHere's the exact 3-part formula to lift organic CTR without clickbait:",
    slideBullets: [
      "1/ Stop counting meta description characters. Google truncates by PIXELS (~920px desktop, ~680px mobile).",
      "2/ Front-load your primary keyword and concrete outcome in the first 70 characters so mobile searchers see it.",
      "3/ Match your meta lead to the 40-word answer under your first H2 so Google stops rewriting your snippet.",
    ],
    stats: { likes: "1.2K", comments: "64", shares: "312" },
    meta: "3 connected posts · 238/280 chars max",
  },
  {
    id: "instagram",
    name: "Instagram",
    handle: "@yourbrand.hq",
    brandBg: "#E1306C",
    format: "4:5 Visual Carousel",
    badge: "Visual Gate",
    headline: "Meta Description Formula That Lifts Organic Clicks",
    body: "Swipe through the exact 3-line framework:\n• Hook with the concrete outcome\n• Mirror the reader's exact query\n• End with a friction-free proof point\n\n#SEO #ContentMarketing #AISEO #DigitalMarketing",
    slideBullets: [
      "Cover Slide · High-contrast 4:5 typography hook (1080×1350)",
      "Body Slides · Desktop 920px vs. Mobile 680px truncation visual",
      "Final Slide · Saveable 3-point pre-publish CTR checklist",
    ],
    stats: { likes: "892", comments: "34", shares: "156" },
    meta: "Visual Required Gate · 4:5 Canvas Ready",
  },
  {
    id: "youtube",
    name: "YouTube",
    handle: "YourBrand Studio",
    brandBg: "#FF0000",
    format: "60s Shorts Script",
    badge: "Direct OAuth",
    headline: "[0:00–0:05 HOOK] Your blog post ranks #4 — here's why nobody clicks.",
    body: "[0:05–0:25] Google rewrites 60%+ of lazy meta descriptions because they miss search intent or overflow 680px on mobile.\n[0:25–0:50] Fix it in 30 seconds: put your target keyword in the first 70 characters and test pixel width before publishing.",
    slideBullets: [
      "0:00–0:05 · Pattern-interrupt CTR hook with live SERP visual",
      "0:05–0:35 · Desktop vs. mobile 680px truncation screen split",
      "0:35–0:55 · 30-second pixel-check walkthrough & CTA",
    ],
    stats: { likes: "2.4K", comments: "118", shares: "410" },
    meta: "Est. Duration: 54s · Shorts Cue Sheet Ready",
  },
];
