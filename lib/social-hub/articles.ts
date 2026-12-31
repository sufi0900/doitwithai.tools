export interface SocialHubArticleSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  callout?: {
    title: string;
    body: string;
  };
}

export interface SocialHubArticle {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  category: string;
  platformFocus: string;
  publishedAt: string;
  updatedAt: string;
  readMinutes: number;
  authorName: string;
  authorRole: string;
  keyTakeaways: string[];
  sections: SocialHubArticleSection[];
  faqs: Array<{ question: string; answer: string }>;
  relatedToolLinks: Array<{ label: string; href: string }>;
}

export const SOCIAL_HUB_ARTICLES: SocialHubArticle[] = [
  {
    slug: "platform-native-social-media-distribution-playbook",
    title:
      "The 2027 Platform-Native Social Media Distribution Playbook (Why Identical Cross-Posting Fails)",
    metaTitle:
      "Platform-Native Social Media Distribution Playbook (2027) | Do It With AI",
    metaDescription:
      "Learn how to engineer platform-native content across 14 social networks in 2027, measure real growth fairly from 0 followers, and compound organic reach with Google Search Console.",
    category: "Core Playbook",
    platformFocus: "Multi-Platform (14 Networks)",
    publishedAt: "2026-12-31",
    updatedAt: "2026-12-31",
    readMinutes: 11,
    authorName: "Sufian Mustafa",
    authorRole: "Founder & Builder, DoItWithAI.tools",
    keyTakeaways: [
      "Copy-pasting the exact same caption and link across LinkedIn, Pinterest, Threads, Reddit, and YouTube Shorts destroys organic reach because each 2027 feed ranks a completely different primary signal.",
      "Build from one authoritative core asset (original benchmark, tool, or field experiment), then engineer platform-native derivatives tailored to each network's retention, save, reply, or outbound-click mechanism.",
      "Pair social distribution with verified Google Search Console tracking so social impressions convert into branded search queries, backlinks, and durable organic clicks.",
      "Measure progress honestly with Dual-Axis scoring: Authority Level (logarithmic scale) paired with Growth Momentum (Log-Damped Fair Growth Index) backed by SHA-256 verified snapshots.",
    ],
    sections: [
      {
        id: "why-cross-posting-fails",
        heading: "1. Why Copy-Paste Cross-Posting Fails in 2027",
        paragraphs: [
          "Most solo founders and content teams treat social media distribution as a mechanical afterthought: publish a blog post, drop the link with an identical two-sentence summary into a scheduler, and blast it across six networks simultaneously. In 2027, every major social algorithm penalizes low-context link dumps and rewards platform-native consumption.",
          "Each network optimizes for a distinct user behavior. LinkedIn rewards dwell time, PDF document saves, and substantive comments from peers in your domain. Pinterest operates as a visual search engine where outbound click-through rate and evergreen saves matter far more than follower count. Threads elevates reply-to-like ratios and conversational quotes. Reddit and Hacker News reject overt promotion instantly while sending massive, high-intent traffic to genuine engineering breakdowns and verifiable data.",
        ],
        bullets: [
          "LinkedIn primary signal: dwell time + saves + domain-relevant comments on native carousels and experience-led posts.",
          "Pinterest primary signal: keyword-aligned visual search intent + outbound clicks + saves.",
          "Instagram & TikTok primary signal: 3-second hook retention, watch completion, saves, and DM shares per reach.",
          "Threads & Bluesky primary signal: conversational replies, quote chains, and starter-pack discovery.",
          "YouTube primary signal: packaging CTR (>=5%) paired with average view duration (>=45%).",
          "Reddit, Quora & Hacker News primary signal: non-promotional technical specificity and original proof.",
        ],
      },
      {
        id: "one-pillar-fourteen-native-formats",
        heading: "2. The 1-Pillar → 14-Native-Format Architecture",
        paragraphs: [
          "Platform-native execution does not mean inventing 14 unrelated ideas every week. It means investing 70% of your energy into one deeply researched, experience-backed pillar asset—such as an original benchmark study, an interactive free tool, or a verifiable growth experiment—and then translating the exact same insight into each platform's native grammar.",
        ],
        bullets: [
          "Pillar Asset (Website / SEO Hub): Full evidence, methodology, interactive calculator or checklist, structured schema, and internal links tracked in Google Search Console.",
          "LinkedIn Derivative: 6-to-8 slide visual framework carousel distilling the contrarian takeaway + a first-comment link or zero-link summary.",
          "YouTube Shorts / TikTok / IG Reels Derivative: 45-second screen-recorded walkthrough showing the live result in the first 3 seconds before explaining the method.",
          "Pinterest Derivative: High-contrast vertical 2:3 infographic pin targeting long-tail search phrases ('social media marketing checklist 2027') linking straight to the utility page.",
          "Threads / X / Bluesky Derivative: Crisp 3-to-5 post breakdown sharing one unexpected failure or hard metric, ending with an open question that invites real replies.",
          "Substack & Medium Derivative: Deeper narrative reflection or case study verified via official RSS, converting rented attention into owned email subscribers.",
          "Reddit / Quora / Hacker News Derivative: Pure value-first technical teardown answering a specific community bottleneck with zero sales pitch.",
        ],
        callout: {
          title: "The Authority-First Execution Rule",
          body: "Never distribute AI-generated fluff. Every social derivative should carry at least one concrete proof artifact: a live tool URL, a real screenshot, a measured before/after metric, or a specific mistake you fixed.",
        },
      },
      {
        id: "social-plus-gsc-compounding-flywheel",
        heading: "3. Connecting Social Distribution to Google Search Console (The Compounding Flywheel)",
        paragraphs: [
          "Social feeds have short half-lives: a great LinkedIn post peaks within 48 hours, and a Threads post fades in 12 hours. Google Search and AI answer engines (ChatGPT Search, Perplexity, Google AI Overviews) compound for years—but only when they detect real brand demand, authoritative citations, and fresh first-hand experience.",
          "When you track Google Search Console right beside your 14 social channels inside Do It With AI Studio (/studio/growth), you can spot the exact feedback loop: a viral Pinterest infographic or Reddit technical answer triggers branded searches, lifts striking-distance queries (positions 8–20) onto Page 1, and feeds your next wave of high-converting content.",
        ],
        bullets: [
          "Track Striking-Distance Queries (Positions 8–20) weekly in your Studio Search Console tab and turn each into a targeted social micro-series + on-page refresh.",
          "Archive verified Day-0 and weekly Google Search Console snapshots into your SHA-256 ledger so you can prove long-term organic progress beyond Google's rolling window.",
          "Use consistent canonical URLs and terminology anchored to your pillar hubs and glossary so both humans and AI crawlers connect your social authority directly to your domain.",
        ],
      },
      {
        id: "measuring-fairly-and-honestly",
        heading: "4. Measuring Growth Honestly From 0 Followers vs. 100K Followers",
        paragraphs: [
          "Traditional analytics either discourage beginners (making 0 → 120 followers look insignificant next to a 100K creator) or reward fake vanity screenshots. That is why we engineered a transparent Dual-Axis scoring system inside Do It With AI Studio:",
        ],
        bullets: [
          "Authority Level (0–100, Logarithmic Scale): Compresses orders of magnitude fairly (0 → 10 → 100 → 1K → 10K → 100K) weighted across each platform's custom 5-KPI algorithm rubric.",
          "Growth Momentum (0–100, Log-Damped Fair Growth Index): Measures active velocity (Δ / log10(start + 10)), engagement quality, and shipping cadence—so a consistent Day-1 builder can legitimately score 80+/100 Momentum while an inactive 50K account drops.",
          "4 Strict Anti-Fake Verification Tiers: API Verified (OAuth/Public API), Ownership + Feed Verified (RSS/Atom), Identity + Proof Audited (OAuth/Bio Token + SHA-256 R2 receipts + deterministic anomaly checks), and Self-Reported (capped at 0.5x weight and never awarded verified badges).",
        ],
      },
    ],
    faqs: [
      {
        question: "How many social media platforms should a solo founder focus on in 2027?",
        answer:
          "Start with 2 to 3 core platforms where your target audience actively researches solutions (for example LinkedIn + Pinterest + YouTube Shorts), master their native formats for 30 days, and expand systematically using a repeatable 1-pillar-to-multi-channel repurposing system.",
      },
      {
        question: "Does social media activity directly improve Google SEO rankings?",
        answer:
          "Social shares are not a direct Google ranking factor on their own, but platform-native distribution accelerates content discovery, drives branded search queries, earns natural backlinks from creators/journalists, and strengthens brand entity signals cited by AI search engines.",
      },
      {
        question: "How can I prove my social media growth metrics are real without leaking API keys?",
        answer:
          "Use server-side official OAuth/public API syncs combined with an append-only SHA-256 hash-chained audit ledger and public rate-limited verification endpoints—exactly how Do It With AI Studio's Growth Tracker operates.",
      },
    ],
    relatedToolLinks: [
      { label: "Open Studio Growth & GSC Tracker", href: "/studio/growth" },
      { label: "Blog to LinkedIn Carousel Tool", href: "/tools/blog-to-linkedin-carousel" },
      { label: "2027 Digital Marketing & AI Glossary", href: "/digital-marketing-ai-glossary" },
      { label: "AI Search Readiness Benchmark", href: "/case-studies/ai-search-readiness-benchmark" },
    ],
  },
];

export function getSocialHubArticleBySlug(slug: string): SocialHubArticle | null {
  const clean = (slug || "").trim().toLowerCase();
  return SOCIAL_HUB_ARTICLES.find((a) => a.slug === clean) ?? null;
}

export const SOCIAL_HUB_UPCOMING_SERIES = [
  {
    platform: "LinkedIn",
    title: "LinkedIn Organic Authority in 2027: Native Carousels, Dwell Time & Zero-Link Reach",
    status: "In Field Testing",
  },
  {
    platform: "Pinterest",
    title: "Pinterest Visual SEO Playbook: Driving Evergreen Outbound Clicks to SaaS & Tools",
    status: "In Field Testing",
  },
  {
    platform: "YouTube & Shorts",
    title: "YouTube Packaging CTR + Retention Loops for Solo Builders & SaaS Founders",
    status: "Planned Q1 2027",
  },
  {
    platform: "Threads & Bluesky",
    title: "Conversational Networks in 2027: Winning Reply-to-Like Ratios & Open-Graph Reach",
    status: "Planned Q1 2027",
  },
  {
    platform: "Reddit & Hacker News",
    title: "High-Trust Technical Communities: How to Share Benchmarks Without Getting Flagged",
    status: "Planned Q1 2027",
  },
  {
    platform: "Substack & Medium",
    title: "Converting Rented Social Feeds Into Owned Subscribers With Canonical Syndication",
    status: "Planned Q2 2027",
  },
];
