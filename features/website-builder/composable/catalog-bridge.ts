import {
  categories as CATALOG_CATEGORIES,
  categoryPath,
  featuredTools,
  toolPath,
  tools as CATALOG_TOOLS,
  type CatalogTool,
} from "@/features/tool-catalog/catalog";
import {
  getAuthenticToolTransferProfile,
  type ToolTransferKpiStat,
} from "@/features/website-builder/tools/authentic-tool-transfer-config";

export interface ComposableCatalogToolSummary {
  slug: string;
  name: string;
  shortDescription: string;
  category: string;
  categorySlug: string;
  href: string;
  badge: string;
  kpiStats: ToolTransferKpiStat[];
}

export interface ComposableCatalogCategorySummary {
  slug: string;
  name: string;
  count: number;
  href: string;
}

const SLUG_ALIASES: Record<string, string> = {
  "ai-faq-snippet-generator": "ai-faq-generator",
  "faq-generator": "ai-faq-generator",
  "meta-title-description-generator": "meta-title-generator",
  "onpage-ai-seo-analyzer": "on-page-ai-seo-analyzer",
  "json-ld-schema-generator": "schema-markup-generator",
  "keyword-clustering": "keyword-clustering-tool",
  "readability-eeat-scorer": "readability-checker",
};

const CATEGORY_NAME_MAP = new Map<string, string>(
  CATALOG_CATEGORIES.map((category) => [category.slug, category.name]),
);

const TOOL_MAP = new Map<string, CatalogTool>(
  CATALOG_TOOLS.map((tool) => [tool.slug, tool]),
);

function resolveCanonicalSlug(rawSlug?: string | null): string | null {
  if (!rawSlug) return null;
  const cleaned = rawSlug.trim().toLowerCase();
  if (!cleaned) return null;
  const mapped = SLUG_ALIASES[cleaned] ?? cleaned;
  if (TOOL_MAP.has(mapped)) return mapped;
  const stripped = mapped.replace(/-\d+$/, "");
  const fallback = SLUG_ALIASES[stripped] ?? stripped;
  return TOOL_MAP.has(fallback) ? fallback : null;
}

function toSummary(tool: CatalogTool): ComposableCatalogToolSummary {
  const primaryCategorySlug =
    Array.isArray(tool.categories) && tool.categories.length > 0
      ? tool.categories[0]
      : "ai-seo";
  const categoryName =
    CATEGORY_NAME_MAP.get(primaryCategorySlug) ?? "AI Tools";

  const profileSlug =
    tool.slug === "schema-markup-generator"
      ? "json-ld-schema-generator"
      : tool.slug === "keyword-clustering-tool"
        ? "keyword-clustering"
        : tool.slug === "readability-checker"
          ? "readability-eeat-scorer"
          : tool.slug;

  const profile = getAuthenticToolTransferProfile(profileSlug);

  return {
    slug: tool.slug,
    name: tool.name,
    shortDescription: tool.description,
    category: categoryName,
    categorySlug: primaryCategorySlug,
    href: toolPath(tool.slug),
    badge: tool.kind || categoryName,
    kpiStats: profile.kpiStats,
  };
}

export const DEFAULT_FLAGSHIP_TOOL_SLUGS = [
  "on-page-ai-seo-analyzer",
  "meta-title-generator",
  "schema-markup-generator",
  "keyword-clustering-tool",
  "readability-checker",
  "ai-faq-generator",
] as const;

export function getComposableCatalogTools(options?: {
  slugsCsv?: string;
  categorySlug?: string;
  maxItems?: number;
}): ComposableCatalogToolSummary[] {
  const maxItems = Math.min(Math.max(options?.maxItems ?? 9, 1), 24);
  const slugsCsv = options?.slugsCsv?.trim() ?? "";
  const categorySlug = options?.categorySlug?.trim().toLowerCase() ?? "";

  if (slugsCsv) {
    const picked: ComposableCatalogToolSummary[] = [];
    const seen = new Set<string>();
    for (const rawPart of slugsCsv.split(",")) {
      const resolved = resolveCanonicalSlug(rawPart);
      if (!resolved || seen.has(resolved)) continue;
      const found = TOOL_MAP.get(resolved);
      if (found) {
        seen.add(resolved);
        picked.push(toSummary(found));
      }
      if (picked.length >= maxItems) break;
    }
    if (picked.length > 0) {
      return picked;
    }
  }

  if (categorySlug && categorySlug !== "all") {
    const filtered = CATALOG_TOOLS.filter(
      (tool) =>
        Array.isArray(tool.categories) &&
        tool.categories.some((c) => c.toLowerCase() === categorySlug),
    );
    if (filtered.length > 0) {
      return filtered.slice(0, maxItems).map(toSummary);
    }
  }

  const orderedDefault: CatalogTool[] = [];
  const added = new Set<string>();

  for (const slug of DEFAULT_FLAGSHIP_TOOL_SLUGS) {
    const item = TOOL_MAP.get(slug);
    if (item && !added.has(item.slug)) {
      added.add(item.slug);
      orderedDefault.push(item);
    }
  }

  for (const item of featuredTools) {
    if (!added.has(item.slug)) {
      added.add(item.slug);
      orderedDefault.push(item);
    }
  }

  for (const item of CATALOG_TOOLS) {
    if (!added.has(item.slug)) {
      added.add(item.slug);
      orderedDefault.push(item);
    }
    if (orderedDefault.length >= maxItems) break;
  }

  return orderedDefault.slice(0, maxItems).map(toSummary);
}

export function getComposableCatalogCategories(): ComposableCatalogCategorySummary[] {
  return CATALOG_CATEGORIES.map((category) => {
    const count = CATALOG_TOOLS.filter(
      (tool) =>
        Array.isArray(tool.categories) &&
        tool.categories.includes(category.slug),
    ).length;
    return {
      slug: category.slug,
      name: category.name,
      count,
      href: categoryPath(category.slug),
    };
  });
}

export function getSingleToolSummary(
  slug?: string | null,
): ComposableCatalogToolSummary {
  const resolved =
    resolveCanonicalSlug(slug) ??
    resolveCanonicalSlug(DEFAULT_FLAGSHIP_TOOL_SLUGS[0]) ??
    CATALOG_TOOLS[0]?.slug ??
    "on-page-ai-seo-analyzer";
  const tool = TOOL_MAP.get(resolved) ?? CATALOG_TOOLS[0];
  if (tool) {
    return toSummary(tool);
  }
  return {
    slug: "on-page-ai-seo-analyzer",
    name: "On-page AI SEO Analyzer",
    shortDescription:
      "Audit your page in one workspace with practical evidence checks.",
    category: "AI SEO",
    categorySlug: "ai-seo",
    href: "/tools/on-page-ai-seo-analyzer",
    badge: "Audit & improve",
    kpiStats: getAuthenticToolTransferProfile("on-page-ai-seo-analyzer").kpiStats,
  };
}
