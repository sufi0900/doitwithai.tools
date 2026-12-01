import React, { type ReactElement } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import {
  getComposableCatalogCategories,
  getComposableCatalogTools,
  getSingleToolSummary,
} from "../catalog-bridge";
import {
  CARD_BORDERS,
  CARD_SHADOWS,
  CARD_SURFACES,
  ELEVATED_PANEL_SURFACES,
  GRID_COLS_2_3_4,
  MUTED_TEXT,
  SECTION_SURFACES,
  SUBTLE_META_TEXT,
  asArray,
  asBoolean,
  asString,
  pickBorder,
  pickColumns,
  pickShadow,
  pickSurface,
  renderLucideIcon,
  safeRender,
  type CardBorderVariant,
  type CardShadowVariant,
  type SurfaceVariant,
} from "../tokens";
import {
  SingleToolWorkspaceClient,
  SyncedWriterBlogClient,
  ToolDirectoryGridClient,
  ToolHubHeroClient,
  type SingleToolWorkspaceLayout,
  type SyncedWriterBlogVariant,
  type SyncedWriterPostItem,
  type ToolDirectoryGridVariant,
  type ToolHubHeroVariant,
} from "./client/InteractiveToolBlockIslands";

export interface ToolHubHeroBlockProps {
  id?: string;
  variant: ToolHubHeroVariant;
  eyebrow: string;
  heading: string;
  subheading: string;
  searchPlaceholder: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  toolSlugsCsv: string;
  maxQuickTools: number;
}

export interface ToolDirectoryGridBlockProps {
  id?: string;
  variant: ToolDirectoryGridVariant;
  columns: 2 | 3 | 4;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  heading: string;
  subheading: string;
  categorySlug: string;
  toolSlugsCsv: string;
  maxItems: number;
  showSearch: boolean;
}

export interface SingleToolHeroWorkspaceBlockProps {
  id?: string;
  layout: SingleToolWorkspaceLayout;
  surface: SurfaceVariant;
  toolSlug: string;
  eyebrow: string;
  heading: string;
  subheading: string;
  inputLabel: string;
  defaultInput: string;
  runButtonLabel: string;
}

export interface ToolCategorySpotlightBlockProps {
  id?: string;
  columns: 2 | 3 | 4;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  categorySlug: string;
  heading: string;
  subheading: string;
  maxItems: number;
  ctaLabel: string;
}

export interface ToolComparisonMatrixBlockProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  heading: string;
  subheading: string;
  toolSlugsCsv: string;
  maxTools: number;
}

export interface SyncedWriterBlogGridBlockProps {
  id?: string;
  variant: SyncedWriterBlogVariant;
  columns: 2 | 3;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  heading: string;
  subheading: string;
  posts: SyncedWriterPostItem[];
}

export type ToolBlockComponents = {
  ToolHubHeroBlock: ToolHubHeroBlockProps;
  ToolDirectoryGridBlock: ToolDirectoryGridBlockProps;
  SingleToolHeroWorkspaceBlock: SingleToolHeroWorkspaceBlockProps;
  ToolCategorySpotlightBlock: ToolCategorySpotlightBlockProps;
  ToolComparisonMatrixBlock: ToolComparisonMatrixBlockProps;
  SyncedWriterBlogGridBlock: SyncedWriterBlogGridBlockProps;
};

const VALID_HERO_VARIANTS = new Set<ToolHubHeroVariant>([
  "matte-search-first",
  "split-live-mini",
  "centered-editorial",
  "bento-quick-launch",
  "minimal-typographic",
]);

const VALID_DIRECTORY_VARIANTS = new Set<ToolDirectoryGridVariant>([
  "clean-4-element",
  "compact-icon-row",
  "category-buckets",
  "bento-featured",
  "searchable-table",
]);

const VALID_SINGLE_LAYOUTS = new Set<SingleToolWorkspaceLayout>([
  "overlapping-card",
  "split-input-preview",
  "full-bleed",
]);

const VALID_BLOG_VARIANTS = new Set<SyncedWriterBlogVariant>([
  "editorial-cards",
  "magazine-featured",
  "compact-list",
]);

const DEFAULT_SYNCED_POSTS: SyncedWriterPostItem[] = [
  {
    slug: "what-is-ai-seo",
    title: "Understand SEO and AI Search Without Guesswork",
    excerpt:
      "How clean headings, entity coverage, and concise direct answers earn organic visibility.",
    category: "AI SEO",
    date: "2026",
    readTime: "5 min read",
    href: "/ai-seo/what-is-ai-seo",
  },
  {
    slug: "meta-title-guide",
    title: "Write Click-Worthy Meta Titles Checked to 600px",
    excerpt:
      "Match search intent first, front-load primary keywords cleanly, and verify desktop + mobile truncation.",
    category: "On-Page SEO",
    date: "2026",
    readTime: "4 min read",
    href: "/ai-seo/meta-title",
  },
  {
    slug: "schema-markup-optimization",
    title: "Validate Connected JSON-LD @graph Entities Before Publishing",
    excerpt:
      "Eliminate broken structured data by inspecting required fields across FAQPage, Article, and SoftwareApplication.",
    category: "Technical SEO",
    date: "2026",
    readTime: "6 min read",
    href: "/ai-seo/schema-markup-optimization",
  },
];

export const toolRenderComponents: {
  [K in keyof ToolBlockComponents]: {
    render: (props: ToolBlockComponents[K]) => ReactElement;
  };
} = {
  ToolHubHeroBlock: {
    render: (props) =>
      safeRender("ToolHubHeroBlock", () => {
        const variant = VALID_HERO_VARIANTS.has(props.variant)
          ? props.variant
          : "matte-search-first";
        const maxQuickTools =
          typeof props.maxQuickTools === "number" && props.maxQuickTools > 0
            ? Math.min(props.maxQuickTools, 12)
            : 6;
        const tools = getComposableCatalogTools({
          slugsCsv: asString(props.toolSlugsCsv),
          maxItems: maxQuickTools,
        });

        return (
          <ToolHubHeroClient
            variant={variant}
            eyebrow={asString(props.eyebrow, "LIVE CATALOG · PLATFORM DEFAULT API")}
            heading={asString(props.heading, "Interactive AI & SEO Tools Directory")}
            subheading={asString(
              props.subheading,
              "Launch authentic browser workspaces immediately. Every tool links to its dedicated full-featured workspace.",
            )}
            searchPlaceholder={asString(
              props.searchPlaceholder,
              "Search SEO analyzers, schema generators, content tools...",
            )}
            primaryCtaLabel={asString(props.primaryCtaLabel, "Explore Live Tools")}
            primaryCtaHref={asString(props.primaryCtaHref, "#tools-directory")}
            tools={tools}
          />
        );
      }),
  },

  ToolDirectoryGridBlock: {
    render: (props) =>
      safeRender("ToolDirectoryGridBlock", () => {
        const variant = VALID_DIRECTORY_VARIANTS.has(props.variant)
          ? props.variant
          : "clean-4-element";
        const columns = pickColumns(props.columns, 3);
        const surface = pickSurface(props.surface, "crisp-light");
        const border = pickBorder(props.border, "hairline");
        const shadow = pickShadow(props.shadow, "soft");
        const maxItems =
          typeof props.maxItems === "number" && props.maxItems > 0
            ? Math.min(props.maxItems, 24)
            : 9;

        const tools = getComposableCatalogTools({
          slugsCsv: asString(props.toolSlugsCsv),
          categorySlug: asString(props.categorySlug),
          maxItems,
        });
        const categories = getComposableCatalogCategories().map((cat) => ({
          slug: cat.slug,
          name: cat.name,
        }));

        return (
          <ToolDirectoryGridClient
            variant={variant}
            columns={columns}
            surface={surface}
            border={border}
            shadow={shadow}
            heading={asString(props.heading, "All Interactive Tools")}
            subheading={asString(
              props.subheading,
              "Filter by task or category and open any authentic workspace in one click.",
            )}
            showSearch={asBoolean(props.showSearch, true)}
            tools={tools}
            categories={categories}
          />
        );
      }),
  },

  SingleToolHeroWorkspaceBlock: {
    render: (props) =>
      safeRender("SingleToolHeroWorkspaceBlock", () => {
        const layout = VALID_SINGLE_LAYOUTS.has(props.layout)
          ? props.layout
          : "overlapping-card";
        const surface = pickSurface(props.surface, "crisp-light");
        const tool = getSingleToolSummary(asString(props.toolSlug, "on-page-ai-seo-analyzer"));

        return (
          <SingleToolWorkspaceClient
            layout={layout}
            surface={surface}
            eyebrow={asString(props.eyebrow, `LIVE WORKSPACE · ${tool.category.toUpperCase()}`)}
            heading={asString(props.heading, tool.name)}
            subheading={asString(props.subheading, tool.shortDescription)}
            inputLabel={asString(props.inputLabel, "Target URL, topic, or draft content")}
            defaultInput={asString(
              props.defaultInput,
              "technical seo checklist for SaaS product pages",
            )}
            runButtonLabel={asString(props.runButtonLabel, "Run Quick Preview")}
            tool={tool}
          />
        );
      }),
  },

  ToolCategorySpotlightBlock: {
    render: (props) =>
      safeRender("ToolCategorySpotlightBlock", () => {
        const surface = pickSurface(props.surface, "crisp-light");
        const border = pickBorder(props.border, "hairline");
        const shadow = pickShadow(props.shadow, "soft");
        const columns = pickColumns(props.columns, 3);
        const categorySlug = asString(props.categorySlug, "ai-seo");
        const maxItems =
          typeof props.maxItems === "number" && props.maxItems > 0
            ? Math.min(props.maxItems, 12)
            : 3;

        const tools = getComposableCatalogTools({
          categorySlug,
          maxItems,
        });
        const matchedCat =
          getComposableCatalogCategories().find((c) => c.slug === categorySlug) ??
          getComposableCatalogCategories()[0];

        const cardSurface =
          surface === "matte-dark"
            ? CARD_SURFACES["matte-dark"]
            : ELEVATED_PANEL_SURFACES[surface];

        return (
          <section
            className={`${SECTION_SURFACES[surface]} px-4 py-14 sm:px-6 sm:py-16 lg:px-8`}
          >
            <div className="mx-auto max-w-6xl">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-2xl">
                  <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                    {asString(
                      props.heading,
                      `${matchedCat?.name ?? "AI SEO"} Spotlight`,
                    )}
                  </h2>
                  {asString(props.subheading).trim() ? (
                    <p className={`mt-2.5 text-base leading-relaxed ${MUTED_TEXT[surface]}`}>
                      {props.subheading}
                    </p>
                  ) : null}
                </div>
                {matchedCat ? (
                  <Link
                    href={matchedCat.href}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#3B5BDB] hover:underline dark:text-[#7892FF]"
                  >
                    <span>
                      {asString(props.ctaLabel, `Browse ${matchedCat.count} ${matchedCat.name} tools`)}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                ) : null}
              </div>

              <div className={`mt-8 grid gap-4 ${GRID_COLS_2_3_4[columns]}`}>
                {tools.map((tool) => (
                  <Link
                    key={tool.slug}
                    href={tool.href}
                    className={`group flex flex-col justify-between rounded-xl p-5 transition hover:border-[#3B5BDB]/60 ${cardSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
                  >
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#3B5BDB]/10 text-[#3B5BDB] dark:text-[#7892FF]">
                          {renderLucideIcon("search", "h-4 w-4")}
                        </span>
                        <h3 className="text-base font-semibold group-hover:text-[#3B5BDB] dark:group-hover:text-[#7892FF]">
                          {tool.name}
                        </h3>
                      </div>
                      <p className={`mt-3 line-clamp-2 text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
                        {tool.shortDescription}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs dark:border-white/[0.08]">
                      <span className={SUBTLE_META_TEXT[surface]}>{tool.badge}</span>
                      <span className="font-medium text-[#3B5BDB] dark:text-[#7892FF]">
                        Open &rarr;
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );
      }),
  },

  ToolComparisonMatrixBlock: {
    render: (props) =>
      safeRender("ToolComparisonMatrixBlock", () => {
        const surface = pickSurface(props.surface, "crisp-light");
        const border = pickBorder(props.border, "hairline");
        const maxTools =
          typeof props.maxTools === "number" && props.maxTools >= 2
            ? Math.min(props.maxTools, 4)
            : 3;

        const tools = getComposableCatalogTools({
          slugsCsv: asString(props.toolSlugsCsv),
          maxItems: maxTools,
        });
        const panelSurface =
          surface === "matte-dark"
            ? CARD_SURFACES["matte-dark"]
            : ELEVATED_PANEL_SURFACES[surface];

        return (
          <section
            className={`${SECTION_SURFACES[surface]} px-4 py-14 sm:px-6 sm:py-16 lg:px-8`}
          >
            <div className="mx-auto max-w-6xl">
              <div className="max-w-2xl">
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  {asString(props.heading, "Compare Live Workspace Capabilities")}
                </h2>
                {asString(props.subheading).trim() ? (
                  <p className={`mt-2.5 text-base leading-relaxed ${MUTED_TEXT[surface]}`}>
                    {props.subheading}
                  </p>
                ) : null}
              </div>

              <div
                className={`mt-8 overflow-x-auto rounded-xl ${panelSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS.soft}`}
              >
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-white/[0.08]">
                      <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider">
                        Workspace Spec
                      </th>
                      {tools.map((tool) => (
                        <th key={tool.slug} className="px-5 py-3.5 text-xs font-semibold">
                          <Link
                            href={tool.href}
                            className="text-[#3B5BDB] hover:underline dark:text-[#7892FF]"
                          >
                            {tool.name}
                          </Link>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-white/[0.08]">
                    <tr>
                      <td className="px-5 py-3 font-medium">Category</td>
                      {tools.map((tool) => (
                        <td key={tool.slug} className={`px-5 py-3 text-xs ${MUTED_TEXT[surface]}`}>
                          {tool.category}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-5 py-3 font-medium">Primary Output</td>
                      {tools.map((tool) => (
                        <td key={tool.slug} className="px-5 py-3 text-xs font-semibold">
                          {tool.kpiStats[0]?.value} · {tool.kpiStats[0]?.label}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-5 py-3 font-medium">API Credential Mode</td>
                      {tools.map((tool) => (
                        <td key={tool.slug} className="px-5 py-3 text-xs">
                          <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                            <Check className="h-3.5 w-3.5" aria-hidden />
                            Platform Default + BYOK
                          </span>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-5 py-3 font-medium">Dedicated Workspace</td>
                      {tools.map((tool) => (
                        <td key={tool.slug} className="px-5 py-3 text-xs">
                          <Link
                            href={tool.href}
                            className="inline-flex items-center gap-1 font-semibold text-[#3B5BDB] hover:underline dark:text-[#7892FF]"
                          >
                            <span>Open {tool.slug}</span>
                            <ArrowRight className="h-3 w-3" aria-hidden />
                          </Link>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        );
      }),
  },

  SyncedWriterBlogGridBlock: {
    render: (props) =>
      safeRender("SyncedWriterBlogGridBlock", () => {
        const variant = VALID_BLOG_VARIANTS.has(props.variant)
          ? props.variant
          : "editorial-cards";
        const columns: 2 | 3 = props.columns === 2 ? 2 : 3;
        const surface = pickSurface(props.surface, "crisp-light");
        const border = pickBorder(props.border, "hairline");
        const shadow = pickShadow(props.shadow, "soft");

        const rawPosts = asArray<Partial<SyncedWriterPostItem>>(props.posts);
        const initialPosts: SyncedWriterPostItem[] = (
          rawPosts.length > 0 ? rawPosts : DEFAULT_SYNCED_POSTS
        ).map((item, idx) => ({
          slug: asString(item?.slug, `guide-${idx + 1}`),
          title: asString(item?.title, `SEO Guide ${idx + 1}`),
          excerpt: asString(item?.excerpt, "Practical step-by-step guidance."),
          category: asString(item?.category, "Editorial Guide"),
          date: asString(item?.date, "2026"),
          readTime: asString(item?.readTime, "4 min read"),
          href: asString(item?.href, "/guides"),
        }));

        return (
          <SyncedWriterBlogClient
            variant={variant}
            columns={columns}
            surface={surface}
            border={border}
            shadow={shadow}
            heading={asString(props.heading, "Guides Synced from AI Content Writer")}
            subheading={asString(
              props.subheading,
              "Editorial resources connected to your interactive tools and 1-click Writer Studio pipeline.",
            )}
            initialPosts={initialPosts}
          />
        );
      }),
  },
};
