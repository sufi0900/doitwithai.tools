import { promptCategories, type CategoryId } from "./catalog";
import { promptDetails, promptPath, publishedPrompts } from "./details";

export interface PromptShowcaseItem {
  id: string;
  slug: string;
  href: string;
  category: Exclude<CategoryId, "all">;
  categoryLabel: string;
  title: string;
  shortTitle: string;
  overview: string;
  promptCount: number;
  cover?: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
  inputs: string[];
  template: string;
  example: Record<string, string>;
  checks: string[];
  outcome: string;
  tool: {
    name: string;
    href: string;
  };
}

export interface PromptShowcaseSummary {
  totalPrompts: number;
  totalLibraries: number;
  libraries: PromptShowcaseItem[];
}

const SHORT_LABEL_OVERRIDES: Record<string, string> = {
  "on-page-seo-writing": "On-Page & SEO Writing",
  "topic-clustering-authority": "Topic Clusters & Pillars",
  "ai-search-aeo-geo": "AI Search (AEO / GEO)",
  "infographic-data-visualization": "Infographics & Charts",
  "linkedin-personal-branding": "LinkedIn B2B Growth",
  "content-repurposing": "Content Repurposing",
  "keyword-research": "Keyword Research",
  "youtube-video-scripts": "YouTube & Video Scripts",
  "link-building-digital-pr": "Link Building & PR",
  "local-seo-gbp": "Local SEO & GBP",
  "technical-seo-audit-schema": "Technical SEO & Schema",
};

const WRITER_PRIORITY_ORDER = [
  "on-page-seo-writing",
  "topic-clustering-authority",
  "ai-search-aeo-geo",
  "infographic-data-visualization",
  "linkedin-personal-branding",
  "content-repurposing",
  "keyword-research",
  "youtube-video-scripts",
  "link-building-digital-pr",
  "local-seo-gbp",
  "technical-seo-audit-schema",
];

function deriveShortTitle(id: string, fullTitle: string): string {
  if (SHORT_LABEL_OVERRIDES[id]) return SHORT_LABEL_OVERRIDES[id];
  return fullTitle
    .replace(/^\d+\+?\s+(?:ChatGPT|AI)\s+Prompts?\s+for\s+/i, "")
    .replace(/^\d+\+?\s+/i, "")
    .replace(/\s*\(\d{4}\)\s*$/i, "")
    .split(/[—–|]/)[0]
    .trim();
}

/**
 * Dynamically computes total prompt counts, total published libraries, and
 * lightweight showcase metadata directly from the live prompt registry.
 * Adding prompts or publishing new guides automatically updates all numbers.
 */
export function getPromptShowcaseSummary(
  mode: "writer" | "homepage" = "homepage",
): PromptShowcaseSummary {
  const categoryNameById = new Map<string, string>(
    promptCategories.map((c) => [c.id, c.name]),
  );

  const items: PromptShowcaseItem[] = [];
  for (const preview of publishedPrompts) {
    const detail = promptDetails[preview.id];
    if (!detail || !detail.ready) continue;
    const promptCount = Math.max(1, detail.promptCount ?? 1);
    items.push({
      id: preview.id,
      slug: detail.slug,
      href: promptPath(preview.id),
      category: preview.category,
      categoryLabel: categoryNameById.get(preview.category) ?? "Workflow",
      title: detail.title,
      shortTitle: deriveShortTitle(preview.id, detail.title),
      overview: detail.overview || preview.description,
      promptCount,
      ...(detail.cover ? { cover: detail.cover } : {}),
      inputs: preview.inputs,
      template: preview.template,
      example: detail.example || {},
      checks: preview.checks,
      outcome: preview.outcome,
      tool: preview.tool,
    });
  }

  // For the AI Content Writer landing page, surface writing/authority/repurposing packs first
  const libraries =
    mode === "writer"
      ? [...items].sort((a, b) => {
          const ai = WRITER_PRIORITY_ORDER.indexOf(a.id);
          const bi = WRITER_PRIORITY_ORDER.indexOf(b.id);
          const rankA = ai === -1 ? 999 : ai;
          const rankB = bi === -1 ? 999 : bi;
          return rankA - rankB;
        })
      : items;

  const totalPrompts = libraries.reduce((sum, item) => sum + item.promptCount, 0);

  return {
    totalPrompts,
    totalLibraries: libraries.length,
    libraries,
  };
}
