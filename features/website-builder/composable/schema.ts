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

export const PHASE_C2_BLOCK_CATEGORIES = {
  toolWebsite: [
    "ToolHubHeroBlock",
    "ToolDirectoryGridBlock",
    "SingleToolHeroWorkspaceBlock",
    "ToolCategorySpotlightBlock",
    "ToolComparisonMatrixBlock",
    "SyncedWriterBlogGridBlock",
  ],
  heroes: [
    "HeroSplitMedia",
    "HeroCenteredEditorial",
    "HeroMatteDarkPrompt",
    "HeroProductShowcase",
    "HeroMinimalTypographic",
  ],
  marketing: [
    "FeatureBentoGrid",
    "IconCardGrid",
    "PricingTierTable",
    "TestimonialCarousel",
    "LogoCloud",
    "ComparisonTable",
    "TimelineSteps",
    "FaqAccordion",
    "RichTextArticle",
    "CtaBanner",
  ],
  layout: [
    "SiteHeader",
    "SiteFooter",
    "ContainerSection",
    "TwoColumnSplit",
    "GridColumns",
    "SpacerDivider",
  ],
  legacyCompat: ["HeroSection", "FeatureGrid", "RichTextBlock"],
} as const;

export const COMPOSABLE_BLOCK_CATEGORIES = {
  ...PHASE_C2_BLOCK_CATEGORIES,
  mediaInteractive: [
    "ImageGalleryCarousel",
    "BeforeAfterSlider",
    "VideoEmbedCard",
    "TabsShowcase",
    "ModalDialogTrigger",
    "InteractiveStatsRow",
  ],
  dataCharts: [
    "SortableDataGrid",
    "BarLineAreaChart",
    "PieDonutChart",
    "FunnelChartBlock",
    "HeatmapChartBlock",
    "KpiMetricStrip",
  ],
  formsConversion: [
    "ContactLeadForm",
    "NewsletterSubscribeBar",
    "WaitlistCaptureCard",
    "BookingLinkBanner",
    "CustomHtmlEmbed",
  ],
} as const;

export const REGISTERED_COMPOSABLE_BLOCK_TYPES = [
  ...COMPOSABLE_BLOCK_CATEGORIES.layout,
  ...COMPOSABLE_BLOCK_CATEGORIES.heroes,
  ...COMPOSABLE_BLOCK_CATEGORIES.marketing,
  ...COMPOSABLE_BLOCK_CATEGORIES.mediaInteractive,
  ...COMPOSABLE_BLOCK_CATEGORIES.dataCharts,
  ...COMPOSABLE_BLOCK_CATEGORIES.formsConversion,
  ...COMPOSABLE_BLOCK_CATEGORIES.toolWebsite,
  ...COMPOSABLE_BLOCK_CATEGORIES.legacyCompat,
] as const;

export type RegisteredComposableBlockType =
  (typeof REGISTERED_COMPOSABLE_BLOCK_TYPES)[number];

export const V4_SANITIZABLE_BLOCK_TYPES = [
  "MegaHeaderBlock",
  "RichMultiColumnFooterBlock",
  "AsymmetricBentoShowcase",
  "CaseStudySpotlightBlock",
  "StickyDocsSidebarLayout",
  "InteractiveRoiCalculatorBlock",
  "MultiStepLeadWizardBlock",
  "CategorizedComparisonMatrixBlock",
  "ProductChangelogTimelineBlock",
  "TeamFounderGridBlock",
  "AnnouncementRibbonBlock",
  "InteractiveFaqCommandSearchBlock",
  "IntegrationEcosystemGridBlock",
  "LiveArchitectureSlaStatusBlock",
  "InteractivePlanRecommenderQuizBlock",
  "InteractiveProductTourTabsBlock",
  "BeforeAfterArchitectureSliderBlock",
  "ArchitectureDiagramFlowBlock",
  "PersonaAdaptiveHeroSwitcherBlock",
] as const;

export const ALL_SANITIZABLE_COMPOSABLE_BLOCK_TYPES = [
  ...REGISTERED_COMPOSABLE_BLOCK_TYPES,
  ...V4_SANITIZABLE_BLOCK_TYPES,
] as const;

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
  allowedTypes: readonly string[] = ALL_SANITIZABLE_COMPOSABLE_BLOCK_TYPES,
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
  const base = createDefaultComposableSiteDocument({
    projectId: "demo",
    name: "DoItWithAI Composable Demo",
    slug: DEMO_COMPOSABLE_SLUG,
  });

  const toolsPage: ComposablePageRecord = {
    slug: "tools",
    title: "Tools Hub",
    seoDescription:
      "Composable Multi-Tool and Single-Tool workspace blocks connected to authentic /tools/[slug] pages.",
    data: {
      root: { props: { title: `${base.name} — Tools Hub` } },
      content: [
        {
          type: "ToolHubHeroBlock",
          props: {
            id: "toolhub-hero-1",
            variant: "split-live-mini",
            eyebrow: "CATEGORY 7 · TOOL WEBSITE BLOCKS",
            heading: "Launch Your Own Multi-Tool SEO & AI Hub",
            subheading:
              "Every tool card links directly to its full authentic workspace with platform-default API credentials and optional BYOK.",
            searchPlaceholder: "Filter SEO analyzers, meta generators, schema builders...",
            primaryCtaLabel: "Open Featured Tool",
            primaryCtaHref: "/tools/on-page-ai-seo-analyzer",
            toolSlugsCsv:
              "on-page-ai-seo-analyzer,meta-title-generator,schema-markup-generator,keyword-clustering-tool,readability-checker,ai-faq-generator",
            maxQuickTools: 6,
          },
        },
        {
          type: "ToolDirectoryGridBlock",
          props: {
            id: "tool-dir-grid-1",
            variant: "clean-4-element",
            columns: 3,
            surface: "crisp-light",
            border: "hairline",
            shadow: "soft",
            heading: "Interactive Tool Directory",
            subheading:
              "Search by keyword or filter by category. Switch card styles anytime in the visual inspector.",
            categorySlug: "all",
            toolSlugsCsv: "",
            maxItems: 9,
            showSearch: true,
          },
        },
        {
          type: "SingleToolHeroWorkspaceBlock",
          props: {
            id: "single-tool-workspace-1",
            layout: "overlapping-card",
            surface: "warm-paper",
            toolSlug: "on-page-ai-seo-analyzer",
            eyebrow: "SINGLE-TOOL WORKSPACE BLOCK",
            heading: "On-Page AI SEO Analyzer Preview",
            subheading:
              "Test quick inputs inline or launch the complete full-page workspace on /tools/on-page-ai-seo-analyzer.",
            inputLabel: "Enter keyword, URL, or article section",
            defaultInput: "technical seo audit checklist for b2b saas pages",
            runButtonLabel: "Run Quick Preview",
          },
        },
        {
          type: "ToolCategorySpotlightBlock",
          props: {
            id: "tool-spotlight-1",
            columns: 3,
            surface: "crisp-light",
            border: "hairline",
            shadow: "soft",
            categorySlug: "content-writing",
            heading: "Content Writing & Clarity Spotlight",
            subheading:
              "Structured planning and readability tools pulled directly from the verified catalog.",
            maxItems: 3,
            ctaLabel: "Browse Content Writing Tools",
          },
        },
        {
          type: "ToolComparisonMatrixBlock",
          props: {
            id: "tool-compare-1",
            surface: "warm-paper",
            border: "hairline",
            heading: "Compare Flagship Tool Capabilities",
            subheading:
              "Side-by-side overview with direct links into each interactive /tools/[slug] workspace.",
            toolSlugsCsv:
              "on-page-ai-seo-analyzer,meta-title-generator,schema-markup-generator",
            maxTools: 3,
          },
        },
        {
          type: "SyncedWriterBlogGridBlock",
          props: {
            id: "synced-writer-blog-1",
            variant: "editorial-cards",
            columns: 3,
            surface: "crisp-light",
            border: "hairline",
            shadow: "soft",
            heading: "Synced Editorial Guides & Tool Playbooks",
            subheading:
              "Articles authored in AI Content Writer automatically surface cleanly beside your tool hub.",
            posts: [],
          },
        },
      ],
    },
  };

  const showcasePage: ComposablePageRecord = {
    slug: "showcase",
    title: "Blocks Showcase",
    seoDescription:
      "Complete showcase of Phase C2 layout, hero, and conversion marketing blocks.",
    data: {
      root: { props: { title: `${base.name} — Blocks Showcase` } },
      content: [
        {
          type: "HeroSplitMedia",
          props: {
            id: "showcase-hero-split-1",
            variant: "crisp-light",
            mediaPosition: "right",
            eyebrow: "PHASE C2 · COMPOSABLE BLOCK SYSTEM",
            heading: "Modular Layout, Hero & Marketing Building Blocks",
            subheading:
              "Designed around strict surface contrast, single primary actions, and zero raw JSX codegen.",
            primaryCtaLabel: "Inspect Tools Hub",
            primaryCtaHref: `/c/${base.slug}/tools`,
            secondaryCtaLabel: "Open Visual Studio",
            secondaryCtaHref: `/ai-website-builder/custom/${base.projectId}`,
            imageUrl: "",
            imageAlt: "Modular system preview",
            highlightTitle: "Verified Block Telemetry",
            metricValue: "27",
            metricLabel: "Core C2 Blocks",
            highlights: [
              { label: "Discrete surface & border enums protect Tailwind CSS purge safety" },
              { label: "Embla Carousel & FAQ islands run cleanly inside RSC trees" },
              { label: "Zero changes required to existing signature templates" },
            ],
          },
        },
        {
          type: "LogoCloud",
          props: {
            id: "showcase-logos-1",
            surface: "warm-paper",
            variant: "row",
            heading: "Built on Permissive Open-Source Primitives",
            logos: [
              { name: "Puck Core", category: "MIT Visual AST" },
              { name: "Embla Carousel", category: "MIT Slider" },
              { name: "Lucide Icons", category: "ISC Vector Icons" },
              { name: "Zod Schema", category: "MIT Validation" },
              { name: "Next.js RSC", category: "Edge SSR" },
            ],
          },
        },
        {
          type: "FeatureBentoGrid",
          props: {
            id: "showcase-bento-1",
            surface: "crisp-light",
            border: "hairline",
            shadow: "soft",
            heading: "Bento Feature Architecture",
            subheading: "Combine an asymmetric lead highlight with concise capability tiles.",
            leadBadge: "Zero-Build Composition",
            leadTitle: "One Schema Shared Between Studio Drag-and-Drop & Edge HTML",
            leadDescription:
              "Every block validates against a lazy Zod AST so AI generation, manual inspector changes, and public edge delivery read the exact same structure.",
            leadMetric: "< 5 ms Edge Hit",
            items: [
              {
                icon: "layers",
                badge: "Puck Categories",
                title: "Organized Component Drawer",
                description: "Group tool blocks, heroes, marketing sections, and layouts cleanly.",
              },
              {
                icon: "shield",
                badge: "Error Boundaries",
                title: "Per-Block Fault Isolation",
                description: "Malformed fields degrade gracefully without blanking the page.",
              },
              {
                icon: "zap",
                badge: "Tailwind Native",
                title: "Strict Discrete Variants",
                description: "Crushed contrast bugs via fixed Light & Dark surface maps.",
              },
              {
                icon: "code",
                badge: "URL Sanitized",
                title: "Safe Href Enforcement",
                description: "Blocks strip unsafe javascript: or data: URIs automatically.",
              },
            ],
          },
        },
        {
          type: "TimelineSteps",
          props: {
            id: "showcase-timeline-1",
            surface: "warm-paper",
            border: "hairline",
            layout: "horizontal",
            heading: "How Prompt-to-Website Stays Fast & Reliable",
            subheading: "Four predictable stages from clean intent to cached HTML.",
            steps: [
              {
                stepNumber: "01",
                duration: "Schema",
                title: "Pick Verified Blocks",
                description: "Select from structured hero, tool hub, pricing, and editorial primitives.",
              },
              {
                stepNumber: "02",
                duration: "Visual",
                title: "Drag & Refine in Puck",
                description: "Reorder sections, switch surfaces, and preview mobile viewports live.",
              },
              {
                stepNumber: "03",
                duration: "Tools",
                title: "Connect RealCatalog Tools",
                description: "Embed tool directories and quick runners backed by Platform Default keys.",
              },
              {
                stepNumber: "04",
                duration: "Publish",
                title: "Serve Edge-Cached RSC",
                description: "Stream clean static-cached HTML on Cloudflare Workers at minimal CPU.",
              },
            ],
          },
        },
        {
          type: "PricingTierTable",
          props: {
            id: "showcase-pricing-1",
            surface: "crisp-light",
            heading: "Simple Tiers for Builders & Agencies",
            subheading: "Manual visual editing costs zero AI tokens on every plan.",
            tiers: [
              {
                name: "Free Starter",
                price: "$0",
                period: "/ month",
                description: "Explore visual editing and static composable pages.",
                badge: "Always Free",
                highlighted: false,
                ctaLabel: "Start Editing",
                ctaHref: `/ai-website-builder/custom/${base.projectId}`,
                features: [
                  { text: "Unlimited manual visual drag-and-drop edits" },
                  { text: "Access to all 27 core composable blocks" },
                  { text: "Platform Default API on linked tool pages" },
                ],
              },
              {
                name: "Pro Creator",
                price: "$12",
                period: "/ month",
                description: "Ideal for multi-tool publishers and boutique SaaS builders.",
                badge: "Recommended",
                highlighted: true,
                ctaLabel: "Upgrade to Pro",
                ctaHref: "/pricing",
                features: [
                  { text: "AI Website Agent incremental page edits" },
                  { text: "Unlimited multi-page composable sites" },
                  { text: "Synced AI Content Writer publishing workflow" },
                ],
              },
              {
                name: "Agency Scale",
                price: "$29",
                period: "/ month",
                description: "Built for teams shipping client hubs and analytics suites.",
                badge: "Multi-Site",
                highlighted: false,
                ctaLabel: "Compare Plans",
                ctaHref: "/pricing",
                features: [
                  { text: "Priority LLM routing & bulk updates" },
                  { text: "Multi-site export & custom client workspaces" },
                  { text: "Dedicated tool comparison & directory blocks" },
                ],
              },
            ],
          },
        },
        {
          type: "ComparisonTable",
          props: {
            id: "showcase-compare-1",
            surface: "warm-paper",
            border: "hairline",
            heading: "Composable Block AST vs Raw Codegen",
            subheading: "Why structured visual trees outperform brittle raw JSX generation.",
            primaryColumnLabel: "Composable AST",
            secondaryColumnLabel: "Raw Codegen",
            rows: [
              {
                feature: "Bidirectional Visual + AI Edits",
                primaryValue: "Lossless JSON + Undo",
                secondaryValue: "Breaks when edited manually",
              },
              {
                feature: "Cloudflare Workers Runtime",
                primaryValue: "Zero runtime build (< 5ms RSC)",
                secondaryValue: "Requires heavy WebContainers",
              },
              {
                feature: "Interactive Tool Handoff",
                primaryValue: "Direct authentic /tools/[slug] links",
                secondaryValue: "Generic mock forms",
              },
            ],
          },
        },
        {
          type: "TestimonialCarousel",
          props: {
            id: "showcase-testimonials-1",
            surface: "crisp-light",
            border: "hairline",
            shadow: "soft",
            heading: "What Teams Notice Immediately",
            subheading: "Powered by MIT Embla Carousel with responsive 1/2/3 column snaps.",
            items: [
              {
                metric: "3x Faster Iteration",
                quote:
                  "Swapping tool directory styles from a 4-element grid to compact icon rows took one inspector click.",
                author: "Maya Lin",
                role: "Growth Lead",
                company: "Northstar SEO",
              },
              {
                metric: "0 Hydration Warnings",
                quote:
                  "Pages stream cleanly from server components while still giving editors full visual reorder controls.",
                author: "Daniel Brooks",
                role: "Principal Engineer",
                company: "Verge Labs",
              },
              {
                metric: "Direct Tool Conversions",
                quote:
                  "Clicking any directory card lands visitors straight inside the real interactive workspace without friction.",
                author: "Sana Patel",
                role: "Content Strategist",
                company: "RankCraft",
              },
              {
                metric: "Predictable Contrast",
                quote:
                  "Switching the studio between Light and Dark surfaces keeps every border and CTA readable automatically.",
                author: "Liam Carter",
                role: "Product Designer",
                company: "MetricGrid",
              },
            ],
          },
        },
        {
          type: "FaqAccordion",
          props: {
            id: "showcase-faq-1",
            surface: "warm-paper",
            border: "hairline",
            heading: "Composable Engine FAQ",
            subheading: "Common engineering and publishing questions.",
            defaultOpenFirst: true,
            items: [
              {
                question: "Does this affect the 16 existing Signature & 3D templates?",
                answer:
                  "No. Mode A Signature templates remain completely isolated and untouched. Composable sites live under their own engine and routes.",
              },
              {
                question: "How do the interactive tool blocks stay authentic?",
                answer:
                  "Tool blocks read live catalog slugs and route directly into your existing /tools/[slug] workspaces with Platform Default API credentials.",
              },
              {
                question: "Are all Phase C2 dependencies commercially safe?",
                answer:
                  "Yes. Puck core, Embla Carousel, Lucide icons, Zod, and Next.js primitives all use permissive MIT or ISC licenses.",
              },
            ],
          },
        },
      ],
    },
  };

  const dataPage: ComposablePageRecord = {
    slug: "data",
    title: "Data & Forms",
    seoDescription:
      "Phase C3 Data Grids, Recharts & Apache ECharts analytics, interactive media, and conversion forms.",
    data: {
      root: { props: { title: `${base.name} — Data & Forms` } },
      content: [
        {
          type: "KpiMetricStrip",
          props: {
            id: "data-kpi-1",
            surface: "crisp-light",
            border: "hairline",
            shadow: "soft",
            heading: "Phase C3 Analytics, Media & Conversion Suite",
            subheading:
              "Heavy data grid and chart libraries lazy-load asynchronously without slowing initial marketing page renders.",
            metrics: [
              { label: "Total Registered Blocks", value: "44", delta: "7 categories", trend: "up", note: "MIT / Apache-2.0 / ISC" },
              { label: "Lazy Chart Chunks", value: "5", delta: "ssr: false", trend: "up", note: "Zero marketing bloat" },
              { label: "Mobile Grid Mode", value: "Auto List", delta: "390px safe", trend: "neutral", note: "Zero overflow" },
              { label: "Sanitized Embeds", value: "100%", delta: "0 scripts", trend: "up", note: "Strict tag allowlist" },
            ],
          },
        },
        {
          type: "SortableDataGrid",
          props: {
            id: "data-grid-1",
            surface: "warm-paper",
            border: "hairline",
            shadow: "soft",
            heading: "Sortable Tool Performance Matrix (TanStack Table v9)",
            subheading:
              "Sort columns alphabetically or numerically, filter globally, or inspect the automatic mobile list view.",
            primaryColumnLabel: "Catalog Tool",
            metricColumnLabel: "Quality Score",
            pageSize: 5,
            rows: [
              { label: "On-page AI SEO Analyzer", category: "AI SEO", metric: 96, metricUnit: "pts", delta: "+14%", status: "positive" },
              { label: "Meta Title Generator", category: "On-Page", metric: 93, metricUnit: "pts", delta: "+11%", status: "positive" },
              { label: "Schema Markup Generator", category: "Technical", metric: 91, metricUnit: "pts", delta: "+9%", status: "positive" },
              { label: "Readability & E-E-A-T", category: "Content Writing", metric: 86, metricUnit: "pts", delta: "+5%", status: "neutral" },
              { label: "Keyword Clustering Tool", category: "Keywords", metric: 79, metricUnit: "pts", delta: "-2%", status: "warning" },
              { label: "AI FAQ Generator", category: "AEO", metric: 90, metricUnit: "pts", delta: "+8%", status: "positive" },
            ],
          },
        },
        {
          type: "BarLineAreaChart",
          props: {
            id: "data-bar-1",
            surface: "crisp-light",
            border: "hairline",
            shadow: "soft",
            chartType: "bar",
            heading: "Weekly Tool Sessions vs Exports (Recharts)",
            subheading: "Responsive SVG bar/line/area chart with clean grid hairlines.",
            primaryLabel: "Workspace Runs",
            secondaryLabel: "Exports Saved",
            points: [
              { label: "Week 1", primary: 1420, secondary: 510 },
              { label: "Week 2", primary: 1960, secondary: 720 },
              { label: "Week 3", primary: 2490, secondary: 980 },
              { label: "Week 4", primary: 3180, secondary: 1340 },
            ],
          },
        },
        {
          type: "PieDonutChart",
          props: {
            id: "data-donut-1",
            surface: "warm-paper",
            border: "hairline",
            shadow: "soft",
            variant: "donut",
            heading: "Workflow Share by Category (Recharts)",
            subheading: "Proportional distribution with accessible tabular breakdown.",
            slices: [
              { name: "AI SEO Audits", value: 46 },
              { name: "Metadata & SERP", value: 24 },
              { name: "JSON-LD Schema", value: 18 },
              { name: "Writing & AEO", value: 12 },
            ],
          },
        },
        {
          type: "FunnelChartBlock",
          props: {
            id: "data-funnel-1",
            surface: "crisp-light",
            border: "hairline",
            shadow: "soft",
            heading: "User Conversion Funnel (Apache ECharts SVG)",
            subheading: "Tree-shaken ECharts SVG funnel with responsive ResizeObserver.",
            stages: [
              { stage: "Landing Visitors", value: 10000 },
              { stage: "Directory Search", value: 6200 },
              { stage: "Interactive Run", value: 3800 },
              { stage: "Published Export", value: 1900 },
            ],
          },
        },
        {
          type: "HeatmapChartBlock",
          props: {
            id: "data-heatmap-1",
            surface: "warm-paper",
            border: "hairline",
            shadow: "soft",
            heading: "Engagement Activity Heatmap (Apache ECharts SVG)",
            subheading: "Weekly publishing intensity by day and window.",
            cells: [
              { xLabel: "Mon", yLabel: "Morning", value: 36 },
              { xLabel: "Tue", yLabel: "Morning", value: 52 },
              { xLabel: "Wed", yLabel: "Morning", value: 68 },
              { xLabel: "Thu", yLabel: "Morning", value: 61 },
              { xLabel: "Fri", yLabel: "Morning", value: 45 },
              { xLabel: "Mon", yLabel: "Afternoon", value: 60 },
              { xLabel: "Tue", yLabel: "Afternoon", value: 78 },
              { xLabel: "Wed", yLabel: "Afternoon", value: 92 },
              { xLabel: "Thu", yLabel: "Afternoon", value: 84 },
              { xLabel: "Fri", yLabel: "Afternoon", value: 67 },
            ],
          },
        },
        {
          type: "TabsShowcase",
          props: {
            id: "media-tabs-1",
            surface: "crisp-light",
            border: "hairline",
            shadow: "soft",
            heading: "Interactive Workflow Tabs",
            subheading: "Switch product views cleanly without cluttering the fold.",
            tabs: [
              {
                id: "seo",
                label: "Technical Audit",
                title: "Automated 28-Point SEO Inspection",
                description:
                  "Verify title tags, H1–H6 hierarchy, internal links, and AI search readiness inside one clean pane.",
                metricValue: "28 Checks",
                metricLabel: "Per Page Audit",
                bullets: [
                  { text: "Zero setup required with Platform Default credentials" },
                  { text: "Direct link to /tools/on-page-ai-seo-analyzer" },
                ],
                ctaLabel: "Open SEO Analyzer",
                ctaHref: "/tools/on-page-ai-seo-analyzer",
              },
              {
                id: "schema",
                label: "JSON-LD Builder",
                title: "Connected Entity Structured Data",
                description:
                  "Generate valid Schema.org JSON-LD blocks ready for rich results verification.",
                metricValue: "@graph",
                metricLabel: "Validated Markup",
                bullets: [
                  { text: "Supports Article, FAQPage, and SoftwareApplication" },
                  { text: "1-click copy & validator routing" },
                ],
                ctaLabel: "Open Schema Generator",
                ctaHref: "/tools/schema-markup-generator",
              },
            ],
          },
        },
        {
          type: "BeforeAfterSlider",
          props: {
            id: "media-before-after-1",
            surface: "warm-paper",
            border: "hairline",
            heading: "Before & After Edge Caching",
            subheading: "Slide between legacy dynamic rendering and static-cached Composable RSC.",
            beforeLabel: "Before",
            beforeTitle: "Uncached Root SSR",
            beforeMetric: "122 ms CPU",
            beforeDescription: "Every public request re-ran dynamic server logic unnecessarily.",
            afterLabel: "After",
            afterTitle: "Cached Edge RSC",
            afterMetric: "< 5 ms CPU",
            afterDescription: "Clean HTML streams globally from edge caches with private routes excluded.",
            initialPosition: 65,
          },
        },
        {
          type: "ImageGalleryCarousel",
          props: {
            id: "media-gallery-1",
            surface: "crisp-light",
            border: "hairline",
            shadow: "soft",
            heading: "System Surface Gallery (Embla)",
            subheading: "Responsive horizontal slider cleanly contained across desktop and mobile.",
            items: [
              { tag: "Studio", title: "Puck Drag & Drop Composer", caption: "7 clean component categories." },
              { tag: "Tools", title: "Live Catalog Bridge", caption: "Direct links into interactive /tools/[slug]." },
              { tag: "Edge", title: "RSC HTML Streaming", caption: "Fast public delivery with CDN headers." },
            ],
          },
        },
        {
          type: "ModalDialogTrigger",
          props: {
            id: "media-modal-1",
            surface: "warm-paper",
            border: "hairline",
            heading: "Architecture Safeguard Summary",
            description: "Inspect the licensing, sanitization, and bundle-split rules inside a clean modal dialog.",
            triggerLabel: "Open Architecture Notes",
            modalTitle: "Phase C3 Safeguards",
            modalBody: "All interactive data grids, charts, videos, and HTML embeds enforce strict security and bundle-splitting guardrails.",
            modalPoints: [
              { text: "TanStack Table v9, Recharts, and tree-shaken ECharts load lazily (ssr: false)." },
              { text: "CustomHtmlEmbed strips <script>, <iframe>, and event handlers." },
              { text: "VideoEmbedCard restricts embeds strictly to YouTube, Vimeo, and Loom." },
            ],
            ctaLabel: "Explore Live Tools",
            ctaHref: "/tools",
          },
        },
        {
          type: "InteractiveStatsRow",
          props: {
            id: "media-stats-row-1",
            surface: "crisp-light",
            border: "hairline",
            heading: "Interactive Telemetry Switcher",
            subheading: "Toggle views cleanly to inspect architecture vs catalog capacity.",
            segments: [
              {
                id: "blocks",
                label: "Block System",
                stats: [
                  { value: "44", label: "Core Composable Blocks", note: "7 structured categories" },
                  { value: "5", label: "Lazy Data Modules", note: "Zero bloat on Home" },
                  { value: "0", label: "MUI Commercial Locks", note: "100% MIT/Apache/ISC" },
                  { value: "16", label: "Signature Templates", note: "100% untouched" },
                ],
              },
              {
                id: "edge",
                label: "Cloudflare Budget",
                stats: [
                  { value: "< 5 ms", label: "Cached Edge CPU", note: "Public RSC routes" },
                  { value: "3600s", label: "ISR Revalidation", note: "SWR 86400s header" },
                  { value: "no-store", label: "Studio Privacy", note: "noindex + private" },
                  { value: "4.6.7", label: "Lazy Zod Engine", note: "Worker memory safe" },
                ],
              },
            ],
          },
        },
        {
          type: "NewsletterSubscribeBar",
          props: {
            id: "form-newsletter-1",
            surface: "warm-paper",
            border: "hairline",
            heading: "Get Weekly SEO & Composable Builder Notes",
            subheading: "Short engineering playbooks — unsubscribe anytime.",
            placeholder: "you@company.com",
            buttonLabel: "Subscribe",
            privacyNote: "Zero tracking bloat. Validated inline.",
            successMessage: "Subscribed — weekly notes confirmed.",
          },
        },
        {
          type: "ContactLeadForm",
          props: {
            id: "form-contact-1",
            surface: "crisp-light",
            border: "hairline",
            shadow: "soft",
            heading: "Request a Custom Integration",
            subheading: "Validate form fields cleanly client-side with zero page reload.",
            submitLabel: "Send Inquiry",
            successMessage: "Thanks — your message has been captured cleanly.",
            privacyNote: "We never share your email.",
          },
        },
        {
          type: "CustomHtmlEmbed",
          props: {
            id: "form-html-embed-1",
            surface: "warm-paper",
            border: "hairline",
            heading: "Sanitized Editorial HTML Embed",
            caption: "Tags allowlisted cleanly; scripts and inline handlers stripped automatically.",
            html: "<h3>Verified Release Summary</h3><p>Composable engine sites separate static <strong>editorial prose</strong> from interactive blocks, keeping pages fast and secure.</p><ul><li>Allowed links: <a href=\"/tools\">Browse Catalog Tools</a></li><li>Blocked automatically: scripts, iframes, and unsafe handlers</li></ul>",
          },
        },
      ],
    },
  };

  return {
    ...base,
    pages: [base.pages[0], toolsPage, showcasePage, dataPage, base.pages[1]],
  };
}
