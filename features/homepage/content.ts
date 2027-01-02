export const homepage = {
  brand: "Do It With AI",
  brandSlogan: "The authority-first AI SEO & Content Studio.",
  title:
    "Authority-First AI SEO & Content Studio of 2027 | Do It With AI",
  description:
    "Connect your website once to run AI SEO, create high-authority content for your website and 14+ social platforms, work with your 22-agent AI marketing team, and track daily growth.",
  eyebrow: "AUTHORITY-FIRST AI SEO & CONTENT STUDIO",
  headline:
    "Optimize your SEO and publish brand-personalized content for Google & AI.",
  heroDescription:
    "Connect your website once so your Studio actually understands your business—giving you one workspace to run SEO, write authority articles, craft platform-native posts for 14+ social & web channels, get proactive briefs from your 22-agent AI Team, and verify daily growth.",
  closingDescription:
    "Start free with 2 monthly articles, 1-click WordPress publishing, guided social workflows, and live Search Console + Growth tracking — or explore 100+ free SEO tools.",
  featuredToolSlugs: [
    "meta-title-generator",
    "meta-description-generator",
    "keyword-clustering-tool",
    "search-intent-checker",
    "readability-checker",
    "schema-markup-generator",
  ],
  learningSlugs: [
    "chatgpt-keyword-research",
    "ai-readability-tools",
    "meta-title",
  ],
  cards: [
    {
      title: "Write SEO articles & publish to WordPress in 1 click",
      body: "Draft complete, human-reviewed articles with native Gutenberg blocks, auto-uploaded Featured Banners & infographics, verified links, and Email Newsletters.",
      href: "/ai-content-writer",
      action: "Open AI Content Writer",
    },
    {
      title: "Sync Google Search Console & Brand DNA in Studio",
      body: "Connect your website once to pull live Search Console queries, discover low-competition keywords, run SEO audits, and organize your entire editorial workflow.",
      href: "/studio",
      action: "Open Studio Free",
    },
    {
      title: "Audit & optimize with 100+ free AI SEO tools",
      body: "Check SERP pixel widths, cluster keywords, validate JSON-LD schema, and copy 950+ structured prompts built for everyday SEO work.",
      href: "/tools",
      action: "Browse 100+ SEO Tools",
    },
  ],
};
export const workflows = [
  {
    title: "Plan your next article",
    description:
      "Explore topic ideas, group related keywords, and shape an outline around what your readers need.",
    primary: "article-outline-generator",
    supporting: ["topical-map-generator", "keyword-clustering-tool"],
    guideSlug: "chatgpt-keyword-research",
    color: "blue",
  },
  {
    title: "Prepare a page for publishing",
    description:
      "Compare titles and descriptions, choose a readable URL, and review structured data that matches your page.",
    primary: "meta-title-generator",
    supporting: ["meta-description-generator", "schema-markup-generator"],
    guideSlug: "meta-title",
    color: "purple",
  },
  {
    title: "Make content easier to understand",
    description:
      "Review readability and describe useful image details while keeping your meaning and context intact.",
    primary: "readability-checker",
    supporting: ["image-alt-text-generator", "h1-heading-generator"],
    guideSlug: "ai-readability-tools",
    color: "green",
  },
];

export interface HomepageFaqItem {
  question: string;
  answer: string;
}

export const HOMEPAGE_FAQS: HomepageFaqItem[] = [
  {
    question:
      "How is Do It With AI Studio different from ChatGPT or generic AI writers?",
    answer:
      "Blank AI chats start from zero on every prompt and produce generic drafts. Do It With AI Studio connects to your live website and per-site Brand Knowledge Vault once—combining Selective Hybrid RAG, a 60-Second Expert Interview, real sitemap links, and deterministic claim verification so every article is built around verified business proof.",
  },
  {
    question:
      "Can I train Studio on my own PDFs, case studies, YouTube videos, and screenshots?",
    answer:
      "Yes. Upload PDFs, DOCX files, reference URLs, YouTube transcripts, always-on editorial rules, and real proof screenshots to your per-site Brand Knowledge Vault. Selective Hybrid RAG retrieves only the exact chunks matching each article section (zero prompt bloat), while Vision AI extracts metrics from your real screenshots and embeds them once in the highest-relevance section on Pro and Agency plans.",
  },
  {
    question: "What is included in the Free plan, and do I need a credit card?",
    answer:
      "You can start free with no credit card required. The Free plan renews every month and includes 1 connected website, 2 full SEO articles, 6 custom AI visuals, 2 keyword discovery runs, 4 social posts, 1 audit per SEO workbench, 15 Studio Copilot messages, and direct WordPress and Google Search Console sync.",
  },
  {
    question: "How does Studio personalize content to my brand and website?",
    answer:
      "When you connect your domain, Studio analyzes your site structure, tone, target audience, and existing URLs. It uses that real context to weave accurate internal links, match your brand voice, and avoid generic AI filler across articles, newsletters, and social posts.",
  },
  {
    question: "Can I publish directly to WordPress and social media from Studio?",
    answer:
      "Yes. Studio supports 1-click WordPress Gutenberg publishing (with automatic Media Library uploads and Yoast/Rank Math/AIOSEO meta sync) alongside our Guided 14+ Platform Social & Video Studio—combining 2027 platform playbooks, media-gated quality checks, direct OAuth publishing across 8 connected platforms (LinkedIn, Pinterest, YouTube Shorts, TikTok, Instagram, Threads, Facebook, Bluesky), and copy-native workflows for Substack, Medium, X, Reddit, and Quora.",
  },
  {
    question: "What SEO, AI Team, and Growth Tracking workflows are built into Studio?",
    answer:
      "Studio unites Keyword Research and topic clustering, an AI Content Writer with Brand Knowledge Vault RAG and custom visuals, On-Page/Technical/Off-Page SEO audits, a Guided 14+ Platform Social & Video Studio, a private 22-specialist AI Marketing Team Feed, a daily Google Search Console + Social Growth & Effort Tracker with verifiable website embeds, Email Newsletters, an Editorial Planner, and 950+ engineered prompts.",
  },
  {
    question: "Are the 100+ free SEO tools still available without a paid plan?",
    answer:
      "Yes. Our entire library of 100+ standalone browser SEO and content utilities—including meta tag pixel checkers, schema validators, keyword clustering, and readability tools—remains freely accessible anytime from the Tools directory.",
  },
];
