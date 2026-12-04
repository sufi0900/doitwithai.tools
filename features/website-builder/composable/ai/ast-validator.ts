import { z } from "zod";
import {
  COMPOSABLE_ACCENT_OPTIONS,
  COMPOSABLE_RADIUS_OPTIONS,
  COMPOSABLE_SURFACE_OPTIONS,
  COMPOSABLE_THEME_MODES,
  REGISTERED_COMPOSABLE_BLOCK_TYPES,
  normalizeComposablePageSlug,
  normalizeComposableSiteSlug,
  sanitizePuckData,
  validateComposableSiteDocument,
  type ComposableBlockNode,
  type ComposablePageRecord,
  type ComposableSiteDocument,
  type ComposableThemeTokens,
} from "../schema";
import { resolveSafeVideoEmbedUrl, sanitizeEmbedHtml } from "../sanitize-html";
import { safeHref } from "../tokens";

export type GenerateSiteArchetype =
  | "auto"
  | "multi-tool-hub"
  | "single-tool-app"
  | "saas-product"
  | "analytics-dashboard"
  | "agency-portfolio"
  | "editorial-landing";

export interface GenerateSiteRequest {
  prompt: string;
  projectId?: string;
  siteName?: string;
  preferredArchetype?: GenerateSiteArchetype;
  preferredThemeMode?: (typeof COMPOSABLE_THEME_MODES)[number];
  pageCount?: number;
  deterministicOnly?: boolean;
}

export interface SanitizeRepairResult {
  site: ComposableSiteDocument;
  warnings: string[];
  repairedBlockCount: number;
  droppedBlockCount: number;
}

const ARCHETYPE_OPTIONS = [
  "auto",
  "multi-tool-hub",
  "single-tool-app",
  "saas-product",
  "analytics-dashboard",
  "agency-portfolio",
  "editorial-landing",
] as const;

let cachedGenerateRequestSchema: z.ZodType<GenerateSiteRequest> | null = null;

/**
 * Lazy Zod schema for POST /api/website-builder/composable/generate
 * so Cloudflare Worker cold starts avoid top-level schema allocation.
 */
export function getGenerateRequestSchema(): z.ZodType<GenerateSiteRequest> {
  if (cachedGenerateRequestSchema) {
    return cachedGenerateRequestSchema;
  }

  cachedGenerateRequestSchema = z.object({
    prompt: z
      .string()
      .trim()
      .min(6, "Describe your website in at least 6 characters.")
      .max(2000, "Prompt must be 2,000 characters or fewer."),
    projectId: z.string().trim().min(1).max(120).optional(),
    siteName: z.string().trim().min(1).max(120).optional(),
    preferredArchetype: z.enum(ARCHETYPE_OPTIONS).optional(),
    preferredThemeMode: z.enum(COMPOSABLE_THEME_MODES).optional(),
    pageCount: z.number().int().min(1).max(6).optional(),
    deterministicOnly: z.boolean().optional(),
  });

  return cachedGenerateRequestSchema;
}

const HREF_KEY_RE = /(href|url)$/i;

function sanitizePropTree(
  blockType: string,
  props: Record<string, unknown>,
  warnings: string[],
): { cleaned: Record<string, unknown>; repaired: boolean } {
  let repaired = false;

  const walk = (value: unknown, keyName?: string): unknown => {
    if (typeof value === "string") {
      if (blockType === "CustomHtmlEmbed" && keyName === "html") {
        const cleanHtml = sanitizeEmbedHtml(value);
        if (cleanHtml !== value) {
          repaired = true;
          warnings.push("Sanitized unsafe HTML inside CustomHtmlEmbed.");
        }
        return cleanHtml;
      }

      if (blockType === "VideoEmbedCard" && keyName === "videoUrl") {
        const trimmed = value.trim();
        if (!trimmed) return "";
        const resolved = resolveSafeVideoEmbedUrl(trimmed);
        if (!resolved) {
          repaired = true;
          warnings.push("Cleared unsupported videoUrl on VideoEmbedCard.");
          return "";
        }
        return trimmed;
      }

      if (keyName && HREF_KEY_RE.test(keyName)) {
        const trimmed = value.trim();
        if (!trimmed) return "";
        const cleanedHref = safeHref(trimmed);
        if (cleanedHref !== trimmed) {
          repaired = true;
          warnings.push(`Sanitized unsafe link on ${blockType}.${keyName}.`);
        }
        return cleanedHref;
      }

      return value;
    }

    if (Array.isArray(value)) {
      return value.map((item) => walk(item));
    }

    if (value && typeof value === "object") {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
        out[k] = walk(v, k);
      }
      return out;
    }

    return value;
  };

  const cleaned = walk(props) as Record<string, unknown>;
  return { cleaned, repaired };
}

function normalizeThemeTokens(
  rawTheme: unknown,
  fallback?: Partial<ComposableThemeTokens>,
): ComposableThemeTokens {
  const obj =
    rawTheme && typeof rawTheme === "object" && !Array.isArray(rawTheme)
      ? (rawTheme as Record<string, unknown>)
      : {};

  const mode = COMPOSABLE_THEME_MODES.includes(
    obj.mode as (typeof COMPOSABLE_THEME_MODES)[number],
  )
    ? (obj.mode as ComposableThemeTokens["mode"])
    : fallback?.mode ?? "auto";

  const surface = COMPOSABLE_SURFACE_OPTIONS.includes(
    obj.surface as (typeof COMPOSABLE_SURFACE_OPTIONS)[number],
  )
    ? (obj.surface as ComposableThemeTokens["surface"])
    : fallback?.surface ?? "crisp-light";

  const accent = COMPOSABLE_ACCENT_OPTIONS.includes(
    obj.accent as (typeof COMPOSABLE_ACCENT_OPTIONS)[number],
  )
    ? (obj.accent as ComposableThemeTokens["accent"])
    : fallback?.accent ?? "cobalt";

  const radius = COMPOSABLE_RADIUS_OPTIONS.includes(
    obj.radius as (typeof COMPOSABLE_RADIUS_OPTIONS)[number],
  )
    ? (obj.radius as ComposableThemeTokens["radius"])
    : fallback?.radius ?? "soft";

  return { mode, surface, accent, radius };
}

/**
 * Strips unregistered blocks, sanitizes URLs/HTML/video embeds, guarantees
 * unique slugs + a valid `home` page, and validates with the lazy Zod schema.
 */
export function sanitizeAndRepairComposableSite(
  rawCandidate: unknown,
  options: {
    projectId: string;
    fallbackName: string;
    fallbackTheme?: Partial<ComposableThemeTokens>;
  },
): SanitizeRepairResult {
  const warnings: string[] = [];
  let repairedBlockCount = 0;
  let droppedBlockCount = 0;

  const candidate =
    rawCandidate && typeof rawCandidate === "object" && !Array.isArray(rawCandidate)
      ? (rawCandidate as Record<string, unknown>)
      : {};

  const rawName =
    typeof candidate.name === "string" && candidate.name.trim()
      ? candidate.name.trim().slice(0, 120)
      : options.fallbackName.trim().slice(0, 120) || "Composable Studio Site";

  const rawSlug =
    typeof candidate.slug === "string" && candidate.slug.trim()
      ? candidate.slug
      : rawName;

  const cleanSlug = normalizeComposableSiteSlug(rawSlug);
  const theme = normalizeThemeTokens(candidate.theme, options.fallbackTheme);

  const rawPages = Array.isArray(candidate.pages) ? candidate.pages : [];
  const usedSlugs = new Set<string>();
  const cleanPages: ComposablePageRecord[] = [];

  for (let pageIdx = 0; pageIdx < rawPages.length && cleanPages.length < 12; pageIdx += 1) {
    const rawPage = rawPages[pageIdx];
    if (!rawPage || typeof rawPage !== "object" || Array.isArray(rawPage)) {
      continue;
    }

    const pageObj = rawPage as Record<string, unknown>;
    const rawPageTitle =
      typeof pageObj.title === "string" && pageObj.title.trim()
        ? pageObj.title.trim().slice(0, 120)
        : pageIdx === 0
          ? "Home"
          : `Page ${pageIdx + 1}`;

    let pageSlug = normalizeComposablePageSlug(
      typeof pageObj.slug === "string" && pageObj.slug.trim()
        ? pageObj.slug
        : pageIdx === 0
          ? "home"
          : rawPageTitle,
    );

    if (pageIdx === 0 && pageSlug !== "home") {
      pageSlug = "home";
    }
    if (usedSlugs.has(pageSlug)) {
      pageSlug = `${pageSlug}-${pageIdx + 1}`;
    }
    usedSlugs.add(pageSlug);

    const rawData =
      pageObj.data && typeof pageObj.data === "object" && !Array.isArray(pageObj.data)
        ? (pageObj.data as Record<string, unknown>)
        : {
            root: { props: { title: `${rawName} — ${rawPageTitle}` } },
            content: Array.isArray(pageObj.content) ? pageObj.content : [],
          };

    const rawContentCount = Array.isArray(rawData.content) ? rawData.content.length : 0;
    const sanitizedData = sanitizePuckData(rawData, REGISTERED_COMPOSABLE_BLOCK_TYPES);
    const droppedOnPage = Math.max(0, rawContentCount - sanitizedData.content.length);
    if (droppedOnPage > 0) {
      droppedBlockCount += droppedOnPage;
      warnings.push(
        `Removed ${droppedOnPage} unregistered block(s) from page "${pageSlug}".`,
      );
    }

    const repairedContent: ComposableBlockNode[] = sanitizedData.content.map(
      (node, blockIdx) => {
        const { cleaned, repaired } = sanitizePropTree(
          node.type,
          node.props,
          warnings,
        );
        if (repaired) repairedBlockCount += 1;
        if (typeof cleaned.id !== "string" || !cleaned.id.trim()) {
          cleaned.id = `${node.type.toLowerCase()}-${pageSlug}-${blockIdx + 1}`;
          repairedBlockCount += 1;
        }
        return { type: node.type, props: cleaned };
      },
    );

    if (repairedContent.length === 0) {
      repairedBlockCount += 1;
      repairedContent.push({
        type: "HeroCenteredEditorial",
        props: {
          id: `hero-${pageSlug}-1`,
          variant: theme.surface,
          eyebrow: rawName.toUpperCase(),
          heading: rawPageTitle,
          subheading: `Structured composable page for ${rawName}.`,
          primaryCtaLabel: "Explore Tools",
          primaryCtaHref: "/tools",
          secondaryCtaLabel: "",
          secondaryCtaHref: "",
        },
      });
    }

    const seoDescription =
      typeof pageObj.seoDescription === "string" && pageObj.seoDescription.trim()
        ? pageObj.seoDescription.trim().slice(0, 320)
        : `${rawName} — ${rawPageTitle}`;

    cleanPages.push({
      slug: pageSlug,
      title: rawPageTitle,
      seoDescription,
      data: {
        ...sanitizedData,
        root: {
          props: {
            ...sanitizedData.root.props,
            title:
              typeof sanitizedData.root.props.title === "string" &&
              sanitizedData.root.props.title.trim()
                ? sanitizedData.root.props.title
                : `${rawName} — ${rawPageTitle}`,
          },
        },
        content: repairedContent,
      },
    });
  }

  if (cleanPages.length === 0) {
    warnings.push("No valid pages found in AI output; synthesized starter Home page.");
    cleanPages.push({
      slug: "home",
      title: "Home",
      seoDescription: `${rawName} — built with the DoItWithAI Composable Engine.`,
      data: {
        root: { props: { title: `${rawName} — Home` } },
        content: [
          {
            type: "HeroSplitMedia",
            props: {
              id: "hero-home-fallback-1",
              variant: theme.surface,
              mediaPosition: "right",
              eyebrow: rawName.toUpperCase(),
              heading: `${rawName} — Built with Composable Blocks`,
              subheading:
                "Edit every section visually in Puck or refine layouts with the AI Website Agent.",
              primaryCtaLabel: "Get Started",
              primaryCtaHref: "#features",
              secondaryCtaLabel: "Explore Tools",
              secondaryCtaHref: "/tools",
            },
          },
        ],
      },
    });
  }

  const assembled: ComposableSiteDocument = {
    schemaVersion: 1,
    engine: "composable",
    projectId: options.projectId.trim() || `composable-${Date.now()}`,
    name: rawName,
    slug: cleanSlug,
    revision: 1,
    updatedAt: new Date().toISOString(),
    theme,
    activePageSlug: cleanPages[0].slug,
    pages: cleanPages,
  };

  const validated = validateComposableSiteDocument(assembled);

  return {
    site: validated,
    warnings,
    repairedBlockCount,
    droppedBlockCount,
  };
}
