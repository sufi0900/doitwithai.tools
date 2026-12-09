import { toolPath, tools } from "@/features/tool-catalog/catalog";
import { getTopicMeta } from "@/features/tool-catalog/discovery";
import { promptDetails } from "@/features/prompts/details";
import type { GlobalSearchItem } from "./types";

const STUDIO_AND_CORE_ITEMS: GlobalSearchItem[] = [
  {
    id: "studio-home",
    title: "My DIY Studio Dashboard",
    description:
      "Connect your website once to unlock Brand DNA, Content Studio, SEO workbenches, and 10-channel distribution.",
    href: "/studio",
    type: "studio",
    badge: "Studio",
    keywords: ["dashboard", "workspace", "brand dna", "onboarding", "studio"],
  },
  {
    id: "studio-agent",
    title: "Brand Strategist AI Agent",
    description:
      "Your site-aware AI strategist connected to Brand DNA, saved articles, keywords, and live web intelligence.",
    href: "/studio/do-it-ai",
    type: "studio",
    badge: "AI Agent",
    keywords: ["bot", "chat", "strategist", "ai agent", "brand dna", "assistant"],
  },
  {
    id: "studio-writer",
    title: "AI Content Writer Studio",
    description:
      "Draft SEO & AEO-ready pillar articles grounded in your Brand DNA with real internal links and visuals.",
    href: "/ai-content-writer",
    type: "studio",
    badge: "Content Studio",
    keywords: ["blog writer", "article writer", "content writing", "seo writer", "infographic"],
  },
  {
    id: "studio-onpage",
    title: "On-Page SEO Workbench",
    description:
      "Audit any URL across 36+ SERP, entity coverage, and AI-citation factors with 1-click fixes.",
    href: "/studio/on-page",
    type: "studio",
    badge: "SEO Studio",
    keywords: ["on-page", "audit", "serp", "title", "meta", "citations", "aeo", "geo"],
  },
  {
    id: "studio-technical",
    title: "Technical SEO Workbench",
    description:
      "Inspect Core Web Vitals (LCP, INP, CLS), @graph JSON-LD schema, sitemaps, and /llms.txt.",
    href: "/studio/technical",
    type: "studio",
    badge: "SEO Studio",
    keywords: ["technical seo", "cwv", "core web vitals", "schema", "llms.txt", "crawl"],
  },
  {
    id: "studio-offpage",
    title: "Off-Page SEO & Backlink Radar",
    description:
      "Track Domain Rating momentum, referring domains, dofollow health, and outreach opportunities.",
    href: "/studio/off-page",
    type: "studio",
    badge: "SEO Studio",
    keywords: ["off-page", "backlinks", "domain rating", "outreach", "authority", "link building"],
  },
  {
    id: "studio-social",
    title: "10-Channel Social Distribution Studio",
    description:
      "Turn 1 article into native LinkedIn carousels, X threads, TikTok/YouTube scripts, pins, and Reddit posts.",
    href: "/studio/social",
    type: "studio",
    badge: "Distribution",
    keywords: ["social media", "repurpose", "linkedin", "twitter", "tiktok", "instagram", "youtube"],
  },
  {
    id: "studio-email",
    title: "Email Newsletter Studio",
    description:
      "Repurpose your published guides into ready-to-send subject lines, previews, and newsletter digests.",
    href: "/studio/email",
    type: "studio",
    badge: "Distribution",
    keywords: ["email", "newsletter", "digest", "campaign"],
  },
  {
    id: "do-it-ai-workspace",
    title: "Do It AI Command Workspace",
    description:
      "Run 90+ specialized SEO, AEO/GEO, content, and visual tools from one unified AI workspace.",
    href: "/do-it-ai",
    type: "studio",
    badge: "Workspace",
    keywords: ["do it ai", "command", "tools", "chat", "agent"],
  },
  {
    id: "page-tools",
    title: "All 90+ AI & SEO Tools Directory",
    description:
      "Browse every free algorithmic and AI-assisted SEO, writing, schema, and visual tool.",
    href: "/tools",
    type: "page",
    badge: "Directory",
    keywords: ["tools", "catalog", "free tools", "seo tools"],
  },
  {
    id: "page-downloadable",
    title: "Download & Embed 90+ Portable AI Tools (.ZIP)",
    description:
      "Run our AI SEO tools locally on your PC offline with Bring Your Own Key (BYOK) privacy.",
    href: "/tools/downloadable-ai-tools",
    type: "page",
    badge: "Portable .ZIP",
    keywords: ["download", "zip", "offline", "local", "byok", "embed", "portable"],
  },
  {
    id: "page-prompts",
    title: "650+ SEO, Content & B2B Prompt Packs",
    description:
      "Copy-paste engineered prompts for topical authority, AEO/GEO, technical SEO, and LinkedIn growth.",
    href: "/prompts",
    type: "page",
    badge: "Prompts",
    keywords: ["prompts", "chatgpt prompts", "templates", "library"],
  },
  {
    id: "page-free-resources",
    title: "Free AI Resources Library",
    description:
      "Download free checklists, templates, guides, and ready-to-use AI marketing resources.",
    href: "/free-ai-resources",
    type: "resource",
    badge: "Free Resources",
    keywords: ["free", "resources", "downloads", "templates", "checklists"],
  },
  {
    id: "page-seo-hub",
    title: "AI SEO Strategy Hub & Guides",
    description:
      "Deep-dive guides on traditional SEO, Generative Engine Optimization (GEO), and Answer Engine Optimization (AEO).",
    href: "/ai-seo",
    type: "page",
    badge: "SEO Hub",
    keywords: ["blog", "articles", "guides", "ai seo", "geo", "aeo"],
  },
  {
    id: "page-ai-tools-hub",
    title: "AI Tools Reviews & Playbooks",
    description:
      "Hands-on tutorials, tool comparisons, and practical workflows for modern AI software.",
    href: "/ai-tools",
    type: "page",
    badge: "Blog",
    keywords: ["ai tools", "reviews", "tutorials", "blog"],
  },
  {
    id: "page-ai-code",
    title: "Build with AI (Code & Automation)",
    description:
      "Engineering guides for building AI apps, Next.js workflows, and automated marketing pipelines.",
    href: "/ai-code",
    type: "page",
    badge: "Build",
    keywords: ["code", "coding", "developers", "automation", "nextjs"],
  },
  {
    id: "page-learn-earn",
    title: "AI Learn & Earn Guides",
    description:
      "Actionable playbooks for freelancers, creators, and agencies monetizing AI skills.",
    href: "/ai-learn-earn",
    type: "page",
    badge: "Learn & Earn",
    keywords: ["monetize", "freelance", "agency", "earn", "money"],
  },
  {
    id: "page-pricing",
    title: "Plans & Pricing",
    description:
      "Compare Free vs. Studio Pro plans, generation quotas, and multi-site Brand DNA features.",
    href: "/pricing",
    type: "page",
    badge: "Pricing",
    keywords: ["pricing", "plans", "free", "pro", "cost", "subscription"],
  },
  {
    id: "page-faq",
    title: "Frequently Asked Questions (FAQ)",
    description:
      "Answers on Brand DNA, Google AI content policy, AEO/GEO citations, /llms.txt, and privacy.",
    href: "/faq",
    type: "page",
    badge: "Help",
    keywords: ["faq", "help", "questions", "support", "privacy", "llms.txt"],
  },
  {
    id: "page-about",
    title: "About Do It With AI Tools",
    description:
      "Our mission, founder story, and how we engineer tools for modern search surfaces.",
    href: "/about",
    type: "page",
    badge: "About",
    keywords: ["about", "founder", "sufian mustafa", "mission", "vision"],
  },
  {
    id: "page-contact",
    title: "Contact Us",
    description:
      "Get in touch for support, partnerships, custom workflows, or feedback.",
    href: "/contact",
    type: "page",
    badge: "Contact",
    keywords: ["contact", "email", "support", "help"],
  },
];

let cachedIndex: GlobalSearchItem[] | null = null;

function buildStaticIndex(): GlobalSearchItem[] {
  if (cachedIndex) return cachedIndex;

  const toolItems: GlobalSearchItem[] = tools.map((tool) => {
    const primaryTopic = tool.topics?.[0] ? getTopicMeta(tool.topics[0]) : null;
    const badge = primaryTopic?.shortName || tool.kind || "Tool";
    return {
      id: `tool-${tool.slug}`,
      title: tool.name,
      description: tool.description,
      href: toolPath(tool.slug),
      type: "tool",
      badge,
      keywords: [
        tool.slug.replace(/-/g, " "),
        tool.kind || "",
        badge,
        ...(tool.tags ?? []),
        ...(tool.topics ?? []),
      ],
    };
  });

  const promptItems: GlobalSearchItem[] = Object.entries(promptDetails).map(
    ([key, detail]) => ({
      id: `prompt-${key}`,
      title: detail.title,
      description: detail.overview || detail.description || "",
      href: `/prompts/${detail.slug}`,
      type: "prompt",
      badge: detail.promptCount ? `${detail.promptCount} Prompts` : "Prompt Pack",
      keywords: [detail.slug.replace(/-/g, " "), "prompts", "chatgpt", "template"],
    })
  );

  cachedIndex = [...STUDIO_AND_CORE_ITEMS, ...toolItems, ...promptItems];
  return cachedIndex;
}

export const QUICK_ACCESS_ITEMS: GlobalSearchItem[] = [
  STUDIO_AND_CORE_ITEMS[1], // Brand Strategist AI Agent
  STUDIO_AND_CORE_ITEMS[2], // AI Content Writer Studio
  STUDIO_AND_CORE_ITEMS[3], // On-Page SEO Workbench
  STUDIO_AND_CORE_ITEMS[4], // Technical SEO Workbench
  STUDIO_AND_CORE_ITEMS[9], // All 90+ AI & SEO Tools
  STUDIO_AND_CORE_ITEMS[12], // Free AI Resources Library
];

export function searchStaticIndex(
  rawQuery: string,
  limit = 24
): GlobalSearchItem[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return [];

  const tokens = query.split(/\s+/).filter(Boolean);
  const index = buildStaticIndex();

  const scored: { item: GlobalSearchItem; score: number }[] = [];

  for (const item of index) {
    const titleLower = item.title.toLowerCase();
    const descLower = item.description.toLowerCase();
    const kwLower = (item.keywords ?? []).join(" ").toLowerCase();
    const badgeLower = item.badge.toLowerCase();

    let score = 0;

    if (titleLower === query) {
      score += 120;
    } else if (titleLower.startsWith(query)) {
      score += 95;
    } else if (titleLower.includes(query)) {
      score += 75;
    }

    if (kwLower.includes(query)) {
      score += 45;
    }
    if (descLower.includes(query)) {
      score += 30;
    }
    if (badgeLower.includes(query)) {
      score += 20;
    }

    // Multi-word partial token matching
    if (tokens.length > 1) {
      let matchedTokens = 0;
      for (const token of tokens) {
        if (titleLower.includes(token)) {
          score += 22;
          matchedTokens += 1;
        } else if (kwLower.includes(token)) {
          score += 14;
          matchedTokens += 1;
        } else if (descLower.includes(token)) {
          score += 8;
          matchedTokens += 1;
        }
      }
      if (matchedTokens === tokens.length) {
        score += 25;
      }
    }

    if (score > 0) {
      // Slight priority boost for Studio workbenches and flagship tools
      if (item.type === "studio") score += 6;
      scored.push({ item, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((entry) => entry.item);
}
