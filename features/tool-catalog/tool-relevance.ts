import type { CatalogTool } from "./catalog";

export interface RelevantLink {
  href: string;
  label: string;
  title: string;
}

const GENERIC_AI_SEO_GUIDE = "/ai-seo/what-is-ai-seo";

/**
 * Only these core AI SEO overview tools should display the general
 * "What is AI SEO" guide when no narrower guide is present.
 * All other tools hide generic fallbacks so "Read guide" only appears
 * when a genuinely topic-matched blog post exists.
 */
const CORE_AI_SEO_OVERVIEW_SLUGS = new Set<string>([
  "on-page-ai-seo-analyzer",
  "ai-mode-llm-seo-tracker",
  "claude-copilot-seo-analyzer",
]);

export function getRelevantToolGuide(tool: CatalogTool): RelevantLink | null {
  const guides = tool.relatedGuides ?? [];
  if (!guides.length) return null;

  // Prefer a specific, non-generic blog article first
  const specific = guides.find(
    (g) => g?.path && g.path !== GENERIC_AI_SEO_GUIDE,
  );
  if (specific) {
    return {
      href: specific.path,
      label: "Read guide",
      title: specific.title || "Read related guide",
    };
  }

  // Only allow the general AI SEO overview guide on core AI SEO overview tools
  if (CORE_AI_SEO_OVERVIEW_SLUGS.has(tool.slug)) {
    const first = guides[0];
    if (first?.path) {
      return {
        href: first.path,
        label: "Read guide",
        title: first.title || "Understand SEO and AI search",
      };
    }
  }

  return null;
}

/**
 * Maps tools strictly to verified live `/prompts/[slug]` libraries.
 * Returns null if no genuinely relevant prompt library exists so the link hides cleanly.
 */
export function getRelevantToolPrompt(tool: CatalogTool): RelevantLink | null {
  const slug = tool.slug.toLowerCase();

  // Exclude pure utility converters / calculators that have no prompt library
  if (
    slug.includes("calculator") ||
    slug.includes("extractor") ||
    slug.includes("utm-link") ||
    slug.includes("thumbnail-grabber") ||
    slug.includes("article-to-pdf") ||
    slug.includes("article-to-word") ||
    slug.includes("article-to-epub") ||
    slug.includes("article-to-mp3") ||
    slug.includes("article-to-markdown") ||
    slug.includes("article-to-html") ||
    slug.includes("indexnow") ||
    slug.includes("disavow")
  ) {
    return null;
  }

  // Meta tags, slugs, SERP snippets, OG/Twitter preview
  if (
    slug.includes("meta-title") ||
    slug.includes("meta-description") ||
    slug.includes("slug-generator") ||
    slug.includes("serp-") ||
    slug.includes("ctr-")
  ) {
    return {
      href: "/prompts/chatgpt-prompts-for-meta-title-and-meta-description",
      label: "Prompts",
      title: "Meta Title & Description Prompts",
    };
  }

  // Headings & TOC
  if (
    slug.includes("heading") ||
    slug.includes("h1-") ||
    slug.includes("table-of-contents")
  ) {
    return {
      href: "/prompts/heading-structure-prompts",
      label: "Prompts",
      title: "Heading Structure Prompts",
    };
  }

  // Topic clusters & topical maps
  if (
    slug.includes("cluster") ||
    slug.includes("topical-map") ||
    slug.includes("cannibalization") ||
    slug.includes("internal-link")
  ) {
    return {
      href: "/prompts/topic-clustering-topical-authority-prompts",
      label: "Prompts",
      title: "Topic Clustering & Authority Prompts",
    };
  }

  // Keyword research & intent
  if (slug.includes("keyword") || slug.includes("striking-distance")) {
    return {
      href: "/prompts/keyword-research-prompts",
      label: "Prompts",
      title: "Keyword Research Prompts",
    };
  }

  // Search intent & audience research
  if (slug.includes("intent") || slug.includes("audience") || slug.includes("buyer-search")) {
    return {
      href: "/prompts/chatgpt-prompts-for-search-intent",
      label: "Prompts",
      title: "Search Intent Prompts",
    };
  }

  // AI Search / GEO / AEO / Citations / llms.txt / Featured Snippets
  if (
    slug.includes("ai-mode") ||
    slug.includes("ai-citation") ||
    slug.includes("brand-visibility") ||
    slug.includes("llms-txt") ||
    slug.includes("featured-snippet") ||
    slug.includes("semantic-entity") ||
    slug.includes("information-gain")
  ) {
    return {
      href: "/prompts/ai-search-aeo-geo-visibility-prompts",
      label: "Prompts",
      title: "AI Search & GEO Visibility Prompts",
    };
  }

  // Local SEO & Google Business Profile
  if (
    slug.includes("local-") ||
    slug.includes("google-business") ||
    slug.includes("google-review") ||
    slug.includes("nap-consistency")
  ) {
    return {
      href: "/prompts/local-seo-google-business-profile-prompts",
      label: "Prompts",
      title: "Local SEO & GBP Prompts",
    };
  }

  // Off-page, link building, digital PR, outreach
  if (
    slug.includes("backlink") ||
    slug.includes("outreach") ||
    slug.includes("journalist") ||
    slug.includes("broken-link") ||
    slug.includes("unlinked-brand") ||
    slug.includes("link-placement") ||
    slug.includes("anchor-text")
  ) {
    return {
      href: "/prompts/link-building-digital-pr-outreach-prompts",
      label: "Prompts",
      title: "Link Building & Digital PR Prompts",
    };
  }

  // Technical SEO & Schema
  if (
    slug.includes("schema") ||
    slug.includes("structured-data") ||
    slug.includes("robots-txt") ||
    slug.includes("sitemap") ||
    slug.includes("redirect") ||
    slug.includes("hreflang") ||
    slug.includes("core-web-vitals") ||
    slug.includes("outbound-link")
  ) {
    return {
      href: "/prompts/technical-seo-audit-schema-prompts",
      label: "Prompts",
      title: "Technical SEO & Schema Prompts",
    };
  }

  // LinkedIn B2B
  if (slug.includes("linkedin")) {
    return {
      href: "/prompts/linkedin-personal-branding-b2b-prompts",
      label: "Prompts",
      title: "LinkedIn B2B Branding Prompts",
    };
  }

  // YouTube, TikTok & Short-Form Video
  if (
    slug.includes("youtube") ||
    slug.includes("tiktok") ||
    slug.includes("video-script") ||
    slug.includes("ugc-video") ||
    slug.includes("video-transcript")
  ) {
    return {
      href: "/prompts/youtube-shorts-video-script-prompts",
      label: "Prompts",
      title: "YouTube & Short-Form Video Prompts",
    };
  }

  // Infographics, Charts, Diagrams, Visual Cards
  if (
    slug.includes("infographic") ||
    slug.includes("chart") ||
    slug.includes("diagram") ||
    slug.includes("pinterest") ||
    slug.includes("quote-stat")
  ) {
    return {
      href: "/prompts/infographic-data-visualization-prompts",
      label: "Prompts",
      title: "Infographic & Visual Prompts",
    };
  }

  // Social Media & Content Repurposing
  if (
    slug.includes("facebook") ||
    slug.includes("instagram") ||
    slug.includes("social-") ||
    slug.includes("newsletter") ||
    slug.includes("podcast")
  ) {
    return {
      href: "/prompts/content-repurposing-social-media-prompts",
      label: "Prompts",
      title: "Content Repurposing & Social Prompts",
    };
  }

  // Readability, E-E-A-T, Content Evidence, Originality
  if (
    slug.includes("readability") ||
    slug.includes("eeat") ||
    slug.includes("evidence") ||
    slug.includes("originality") ||
    slug.includes("decay")
  ) {
    return {
      href: "/prompts/readability-editing-prompts",
      label: "Prompts",
      title: "Readability & Editorial Prompts",
    };
  }

  // On-Page SEO & Content Writing
  if (
    slug.includes("on-page") ||
    slug.includes("outline") ||
    slug.includes("faq") ||
    slug.includes("summarizer") ||
    slug.includes("comparison-page") ||
    slug.includes("introduction")
  ) {
    return {
      href: "/prompts/on-page-seo-content-writing-prompts",
      label: "Prompts",
      title: "On-Page SEO & Writing Prompts",
    };
  }

  return null;
}
