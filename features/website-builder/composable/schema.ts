import { z } from "zod";

export const COMPOSABLE_SURFACE_OPTIONS = [
  "crisp-light",
  "matte-dark",
  "warm-paper",
] as const;

export const COMPOSABLE_ACCENT_OPTIONS = [
  "cobalt",
  "emerald",
  "indigo",
  "amber",
  "rose",
] as const;

export const COMPOSABLE_RADIUS_OPTIONS = ["sharp", "soft", "rounded"] as const;

export const COMPOSABLE_THEME_MODES = ["light", "dark", "auto"] as const;

export const REGISTERED_COMPOSABLE_BLOCK_TYPES = [
  "HeroSection",
  "FeatureGrid",
  "RichTextBlock",
  "CtaBanner",
] as const;

export type RegisteredComposableBlockType =
  (typeof REGISTERED_COMPOSABLE_BLOCK_TYPES)[number];

export interface ComposableThemeTokens {
  mode: (typeof COMPOSABLE_THEME_MODES)[number];
  surface: (typeof COMPOSABLE_SURFACE_OPTIONS)[number];
  accent: (typeof COMPOSABLE_ACCENT_OPTIONS)[number];
  radius: (typeof COMPOSABLE_RADIUS_OPTIONS)[number];
}

export interface ComposableBlockNode {
  type: string;
  props: Record<string, unknown>;
}

export interface ComposablePuckData {
  content: ComposableBlockNode[];
  root: {
    props: Record<string, unknown>;
  };
  zones?: Record<string, ComposableBlockNode[]>;
}

export interface ComposablePageRecord {
  slug: string;
  title: string;
  seoDescription?: string;
  data: ComposablePuckData;
}

export interface ComposableSiteDocument {
  schemaVersion: 1;
  engine: "composable";
  projectId: string;
  name: string;
  slug: string;
  revision: number;
  updatedAt: string;
  theme: ComposableThemeTokens;
  activePageSlug: string;
  pages: ComposablePageRecord[];
}

export const DEMO_COMPOSABLE_SLUG = "demo-composable";

let cachedComposableSiteSchema: z.ZodType<ComposableSiteDocument> | null = null;

/**
 * Lazy schema builder so Cloudflare Worker cold starts never pay top-level
 * Zod schema allocation cost on public routes (avoids Error 10021).
 */
export function getComposableSiteSchema(): z.ZodType<ComposableSiteDocument> {
  if (cachedComposableSiteSchema) {
    return cachedComposableSiteSchema;
  }

  const blockNodeSchema: z.ZodType<ComposableBlockNode> = z.object({
    type: z.string().trim().min(1).max(80),
    props: z.record(z.string(), z.unknown()),
  });

  const puckDataSchema: z.ZodType<ComposablePuckData> = z.object({
    content: z.array(blockNodeSchema).max(100),
    root: z.object({
      props: z.record(z.string(), z.unknown()),
    }),
    zones: z.record(z.string(), z.array(blockNodeSchema).max(60)).optional(),
  });

  const pageSchema: z.ZodType<ComposablePageRecord> = z.object({
    slug: z
      .string()
      .trim()
      .min(1)
      .max(80)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and single hyphens."),
    title: z.string().trim().min(1).max(120),
    seoDescription: z.string().trim().max(320).optional(),
    data: puckDataSchema,
  });

  const themeSchema: z.ZodType<ComposableThemeTokens> = z.object({
    mode: z.enum(COMPOSABLE_THEME_MODES),
    surface: z.enum(COMPOSABLE_SURFACE_OPTIONS),
    accent: z.enum(COMPOSABLE_ACCENT_OPTIONS),
    radius: z.enum(COMPOSABLE_RADIUS_OPTIONS),
  });

  cachedComposableSiteSchema = z.object({
    schemaVersion: z.literal(1),
    engine: z.literal("composable"),
    projectId: z.string().trim().min(1).max(120),
    name: z.string().trim().min(1).max(120),
    slug: z
      .string()
      .trim()
      .min(3)
      .max(80)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must contain lowercase letters, numbers, and hyphens."),
    revision: z.number().int().nonnegative(),
    updatedAt: z.string().trim().min(1),
    theme: themeSchema,
    activePageSlug: z.string().trim().min(1).max(80),
    pages: z.array(pageSchema).min(1).max(25),
  });

  return cachedComposableSiteSchema;
}

export function validateComposableSiteDocument(
  input: unknown,
): ComposableSiteDocument {
  return getComposableSiteSchema().parse(input);
}

export function safeValidateComposableSiteDocument(input: unknown) {
  return getComposableSiteSchema().safeParse(input);
}

function normalizeBlockList(
  rawList: unknown,
  allowedSet: Set<string>,
  prefix: string,
): ComposableBlockNode[] {
  if (!Array.isArray(rawList)) return [];
  const valid: ComposableBlockNode[] = [];

  for (let idx = 0; idx < rawList.length; idx += 1) {
    const item = rawList[idx];
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const candidate = item as { type?: unknown; props?: unknown };
    if (typeof candidate.type !== "string" || !allowedSet.has(candidate.type)) {
      continue;
    }
    const rawProps =
      candidate.props &&
      typeof candidate.props === "object" &&
      !Array.isArray(candidate.props)
        ? { ...(candidate.props as Record<string, unknown>) }
        : {};
    if (typeof rawProps.id !== "string" || !rawProps.id.trim()) {
      rawProps.id = `${candidate.type.toLowerCase()}-${prefix}-${idx + 1}`;
    }
    valid.push({
      type: candidate.type,
      props: rawProps,
    });
  }

  return valid;
}

/**
 * Removes unregistered or malformed blocks so corrupt AI JSON or stale storage
 * never crashes `<Puck>` or `<Render>`.
 */
export function sanitizePuckData(
  input: unknown,
  allowedTypes: readonly string[] = REGISTERED_COMPOSABLE_BLOCK_TYPES,
): ComposablePuckData {
  const allowedSet = new Set(allowedTypes);
  const record =
    input && typeof input === "object" && !Array.isArray(input)
      ? (input as {
          content?: unknown;
          root?: { props?: unknown } | unknown;
          zones?: unknown;
        })
      : {};

  const rootObj =
    record.root && typeof record.root === "object" && !Array.isArray(record.root)
      ? (record.root as { props?: unknown })
      : {};
  const rootProps =
    rootObj.props &&
    typeof rootObj.props === "object" &&
    !Array.isArray(rootObj.props)
      ? { ...(rootObj.props as Record<string, unknown>) }
      : {};

  const content = normalizeBlockList(record.content, allowedSet, "block");
  const cleanZones: Record<string, ComposableBlockNode[]> = {};

  if (
    record.zones &&
    typeof record.zones === "object" &&
    !Array.isArray(record.zones)
  ) {
    for (const [zoneKey, zoneValue] of Object.entries(record.zones)) {
      const sanitized = normalizeBlockList(zoneValue, allowedSet, zoneKey);
      if (sanitized.length > 0) {
        cleanZones[zoneKey] = sanitized;
      }
    }
  }

  return {
    content,
    root: { props: rootProps },
    ...(Object.keys(cleanZones).length > 0 ? { zones: cleanZones } : {}),
  };
}

export function normalizeComposablePageSlug(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  return cleaned || "page";
}

export function normalizeComposableSiteSlug(raw: string): string {
  const cleaned = normalizeComposablePageSlug(raw);
  if (cleaned.length >= 3) return cleaned;
  return `${cleaned}-site`.slice(0, 64);
}

export function createDefaultComposableSiteDocument({
  projectId,
  name,
  slug,
}: {
  projectId: string;
  name: string;
  slug?: string;
}): ComposableSiteDocument {
  const cleanName = name.trim().slice(0, 120) || "Composable Studio Site";
  const cleanSlug = normalizeComposableSiteSlug(slug || cleanName || projectId);
  const now = new Date().toISOString();

  return {
    schemaVersion: 1,
    engine: "composable",
    projectId: projectId.trim() || "demo",
    name: cleanName,
    slug: cleanSlug,
    revision: 1,
    updatedAt: now,
    theme: {
      mode: "auto",
      surface: "crisp-light",
      accent: "cobalt",
      radius: "soft",
    },
    activePageSlug: "home",
    pages: [
      {
        slug: "home",
        title: "Home",
        seoDescription: `${cleanName} — built with the DoItWithAI Composable Website Engine.`,
        data: {
          root: { props: { title: `${cleanName} — Home` } },
          content: [
            {
              type: "HeroSection",
              props: {
                id: "hero-home-1",
                variant: "matte-dark",
                align: "left",
                eyebrow: "COMPOSABLE ENGINE · EDGE-CACHED SSR",
                heading: `${cleanName}: Build & Edit Every Section Visually`,
                subheading:
                  "Compose structured marketing pages, tool hubs, and multi-page sites from verified blocks with zero runtime code generation.",
                primaryCtaLabel: "Explore Features",
                primaryCtaHref: "#features",
                secondaryCtaLabel: "About This Site",
                secondaryCtaHref: `/c/${cleanSlug}/about`,
              },
            },
            {
              type: "FeatureGrid",
              props: {
                id: "features-home-1",
                columns: 3,
                surface: "crisp-light",
                border: "hairline",
                shadow: "soft",
                heading: "Engineered for Speed, Structure & Control",
                subheading:
                  "Every section reads from one validated Block AST JSON document shared by visual drag-and-drop editing and server rendering.",
                items: [
                  {
                    badge: "Visual Editor",
                    title: "Drag, Reorder & Inspect Live",
                    description:
                      "Customize copy, layout density, surfaces, and borders directly in Puck without leaving the browser.",
                  },
                  {
                    badge: "Zero Crash AST",
                    title: "Strict Schema & Fault Isolation",
                    description:
                      "Unregistered blocks are filtered safely and per-block error boundaries prevent one bad block from breaking a page.",
                  },
                  {
                    badge: "Cloudflare Edge",
                    title: "Fast RSC Public Delivery",
                    description:
                      "Published composable sites stream clean HTML via React Server Components with CDN edge caching active.",
                  },
                ],
              },
            },
            {
              type: "CtaBanner",
              props: {
                id: "cta-home-1",
                variant: "cobalt",
                heading: "Ready to customize your layout?",
                description:
                  "Open this site in the visual studio to add pages, edit copy, and test responsive layouts in real time.",
                buttonLabel: "Open Visual Studio",
                buttonHref: `/ai-website-builder/custom/${projectId}`,
              },
            },
          ],
        },
      },
      {
        slug: "about",
        title: "About",
        seoDescription: `Learn more about ${cleanName} and its modular block architecture.`,
        data: {
          root: { props: { title: `${cleanName} — About` } },
          content: [
            {
              type: "HeroSection",
              props: {
                id: "hero-about-1",
                variant: "warm-paper",
                align: "left",
                eyebrow: "MULTI-PAGE ROUTING",
                heading: `About ${cleanName}`,
                subheading:
                  "Pages added in the Composable Studio automatically route cleanly under /c/<site-slug>/<page-slug>.",
                primaryCtaLabel: "Back to Home",
                primaryCtaHref: `/c/${cleanSlug}`,
                secondaryCtaLabel: "",
                secondaryCtaHref: "",
              },
            },
            {
              type: "RichTextBlock",
              props: {
                id: "richtext-about-1",
                width: "narrow",
                surface: "crisp-light",
                heading: "Why Block AST Beats Fragile Raw Codegen",
                body:
                  "Instead of regenerating brittle JSX on every edit, every section in this site is stored as strongly typed JSON with semantic Tailwind variants.\n\nEach block validates lazily on save, protects against invalid links, and isolates rendering errors cleanly.",
              },
            },
            {
              type: "CtaBanner",
              props: {
                id: "cta-about-1",
                variant: "matte-dark",
                heading: "Edit or add more pages anytime",
                description:
                  "Switch between pages in the Studio header or create a new page in one click.",
                buttonLabel: "Launch Composable Studio",
                buttonHref: `/ai-website-builder/custom/${projectId}`,
              },
            },
          ],
        },
      },
    ],
  };
}

export function getDemoComposableSiteDocument(): ComposableSiteDocument {
  return createDefaultComposableSiteDocument({
    projectId: "demo",
    name: "DoItWithAI Composable Demo",
    slug: DEMO_COMPOSABLE_SLUG,
  });
}
