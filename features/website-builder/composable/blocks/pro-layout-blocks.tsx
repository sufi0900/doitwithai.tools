import React, { type ReactElement } from "react";
import { ArrowRight, CheckCircle2, Quote } from "lucide-react";
import {
  CARD_BORDERS,
  CARD_SHADOWS,
  CARD_SURFACES,
  ELEVATED_PANEL_SURFACES,
  MUTED_TEXT,
  SECTION_SURFACES,
  SUBTLE_META_TEXT,
  asArray,
  asBoolean,
  asString,
  pickBorder,
  pickShadow,
  pickSurface,
  renderLucideIcon,
  safeHref,
  safeRender,
  type CardBorderVariant,
  type CardShadowVariant,
  type IconKey,
  type SurfaceVariant,
} from "../tokens";
import {
  MegaHeaderBlockClient,
  StickyDocsSidebarLayoutClient,
  type DocsChapterItem,
  type MegaNavGroup,
} from "./client/ProNavigationIslands";

export interface MegaHeaderBlockProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  brandName: string;
  brandBadge?: string;
  navGroups: MegaNavGroup[];
  directLinks: Array<{ label: string; href: string }>;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  showThemeToggle?: boolean;
}

export interface RichMultiColumnFooterBlockProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  brandName: string;
  tagline: string;
  statusBadgeText: string;
  columns: Array<{
    heading: string;
    links: Array<{ label: string; href: string; badge?: string }>;
  }>;
  legalLinks: Array<{ label: string; href: string }>;
  copyrightText: string;
}

export interface BentoTileItem {
  tier: "hero" | "feature" | "metric" | "accent";
  badge: string;
  title: string;
  description: string;
  metricValue?: string;
  metricLabel?: string;
  icon?: IconKey;
  ctaLabel?: string;
  ctaHref?: string;
}

export interface AsymmetricBentoShowcaseProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  eyebrow: string;
  heading: string;
  subheading: string;
  tiles: BentoTileItem[];
}

export interface CaseStudySpotlightBlockProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  clientName: string;
  industryBadge: string;
  headline: string;
  challengeText: string;
  solutionText: string;
  quoteText: string;
  quoteAuthor: string;
  quoteRole: string;
  metrics: Array<{ value: string; label: string; delta?: string }>;
  ctaLabel: string;
  ctaHref: string;
}

export interface StickyDocsSidebarLayoutProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  eyebrow: string;
  heading: string;
  subheading: string;
  chapters: DocsChapterItem[];
}

export type ProLayoutBlockComponents = {
  MegaHeaderBlock: MegaHeaderBlockProps;
  RichMultiColumnFooterBlock: RichMultiColumnFooterBlockProps;
  AsymmetricBentoShowcase: AsymmetricBentoShowcaseProps;
  CaseStudySpotlightBlock: CaseStudySpotlightBlockProps;
  StickyDocsSidebarLayout: StickyDocsSidebarLayoutProps;
};

const DEFAULT_MEGA_GROUPS: MegaNavGroup[] = [
  {
    label: "Products",
    items: [
      {
        title: "AI Content Writer Studio",
        description: "SERP-grounded briefs, live NLP scoring, and Hybrid AI Visuals.",
        href: "/ai-content-writer",
        badge: "Flagship",
        icon: "file-text",
      },
      {
        title: "Composable Website Builder",
        description: "49+ modular blocks with edge-cached React Server Components.",
        href: "/ai-website-builder",
        badge: "New",
        icon: "layers",
      },
    ],
  },
  {
    label: "SEO & AI Tools",
    items: [
      {
        title: "On-Page AI SEO Analyzer",
        description: "28-point automated page structure & entity audit.",
        href: "/tools/on-page-ai-seo-analyzer",
        icon: "search",
      },
      {
        title: "JSON-LD Schema Generator",
        description: "Validated Article, FAQPage, and SoftwareApplication markup.",
        href: "/tools/schema-markup-generator",
        icon: "code",
      },
    ],
  },
];

const DEFAULT_BENTO_TILES: BentoTileItem[] = [
  {
    tier: "hero",
    badge: "TIER 1 · PRIMARY ARCHITECTURE",
    title: "12-Column Priority Bento System",
    description:
      "Hero tiles span 6 columns with guaranteed min-height to eliminate layout shifts while communicating visual hierarchy in under 6 seconds.",
    metricValue: "< 5 ms",
    metricLabel: "Edge RSC Cache Hit",
    icon: "zap",
    ctaLabel: "Explore Architecture",
    ctaHref: "/ai-website-builder",
  },
  {
    tier: "feature",
    badge: "TIER 2 · THEME ISOLATION",
    title: "Zero Dark/Light Leakage",
    description:
      "Scoped CSS custom properties guarantee WCAG AA (>= 4.5:1) contrast in both Light and Dark modes.",
    metricValue: "90 / 90",
    metricLabel: "WCAG AA Pairs Verified",
    icon: "shield",
  },
  {
    tier: "metric",
    badge: "TIER 3 · CATALOG BRIDGE",
    title: "Live /tools/[slug] Integration",
    description: "Connect directly to 126+ interactive tools with Platform Default keys.",
    metricValue: "126+",
    metricLabel: "Authentic Tools",
    icon: "wrench",
  },
  {
    tier: "accent",
    badge: "TIER 4 · FAULT ISOLATION",
    title: "Per-Block Error Boundaries",
    description: "Malformed props degrade gracefully without blanking a page.",
    metricValue: "100%",
    metricLabel: "Render Safe",
    icon: "check-circle",
  },
];

const DEFAULT_DOCS_CHAPTERS: DocsChapterItem[] = [
  {
    id: "getting-started",
    category: "01 · Foundation",
    title: "Composable Block AST & Edge RSC",
    summary:
      "Every page is stored as a strongly typed Puck JSON document validated lazily by Zod 4.6.7, avoiding runtime JSX compilation on Cloudflare Workers.",
    codeSnippet: `// Lazy schema validation protects Worker cold-start CPU\nconst validated = validateComposableSiteDocument(siteDoc);`,
    checklist: [
      "Keep all public pages edge-cached via React Server Components",
      "Wrap every block in <BlockErrorBoundary> for fault isolation",
      "Enforce safeHref() on all user-editable links",
    ],
  },
  {
    id: "theme-isolation",
    category: "02 · Theming",
    title: "Scoped Light & Dark Surface Tokens",
    summary:
      "Wrap studio previews and public sites in ComposableSiteThemeScope so light-mode pages never inherit accidental .dark classes from the parent shell.",
    codeSnippet: `<ComposableSiteThemeScope presetId="cobalt-slate" mode={site.theme.mode}>\n  <Render config={composableRenderConfig} data={page.data} />\n</ComposableSiteThemeScope>`,
    checklist: [
      "Verify body text contrast >= 4.5:1 across all 5 theme presets",
      "Use near-black #11141B–#181C24 elevation instead of harsh #000000",
    ],
  },
];

const BENTO_SPAN_CLASSES: Record<BentoTileItem["tier"], string> = {
  hero: "md:col-span-6 lg:col-span-7 min-h-[260px]",
  feature: "md:col-span-6 lg:col-span-5 min-h-[260px]",
  metric: "md:col-span-6 lg:col-span-6 min-h-[210px]",
  accent: "md:col-span-6 lg:col-span-6 min-h-[210px]",
};

export const proLayoutRenderComponents: {
  [K in keyof ProLayoutBlockComponents]: {
    render: (props: ProLayoutBlockComponents[K]) => ReactElement;
  };
} = {
  MegaHeaderBlock: {
    render: (props) =>
      safeRender("MegaHeaderBlock", () => {
        const rawGroups = asArray<MegaNavGroup>(props.navGroups);
        const navGroups = (rawGroups.length > 0 ? rawGroups : DEFAULT_MEGA_GROUPS).map(
          (g, idx) => ({
            label: asString(g?.label, `Menu ${idx + 1}`),
            items: asArray<MegaNavGroup["items"][number]>(g?.items).map((item, i) => ({
              title: asString(item?.title, `Item ${i + 1}`),
              description: asString(
                item?.description,
                "Structured capability with instant navigation.",
              ),
              href: asString(item?.href, "#"),
              badge: asString(item?.badge),
              icon: item?.icon,
            })),
          }),
        );

        const directLinks = asArray<{ label?: string; href?: string }>(
          props.directLinks,
        ).map((l, idx) => ({
          label: asString(l?.label, `Link ${idx + 1}`),
          href: asString(l?.href, "#"),
        }));

        return (
          <MegaHeaderBlockClient
            surface={pickSurface(props.surface, "crisp-light")}
            border={pickBorder(props.border, "hairline")}
            brandName={asString(props.brandName, "DoItWithAI Studio")}
            brandBadge={asString(props.brandBadge, "V4")}
            navGroups={navGroups}
            directLinks={
              directLinks.length > 0
                ? directLinks
                : [
                    { label: "Pricing", href: "#pricing" },
                    { label: "Docs", href: "#docs" },
                  ]
            }
            primaryCtaLabel={asString(props.primaryCtaLabel, "Launch Studio")}
            primaryCtaHref={asString(props.primaryCtaHref, "/ai-website-builder")}
            secondaryCtaLabel={asString(props.secondaryCtaLabel, "Browse Tools")}
            secondaryCtaHref={asString(props.secondaryCtaHref, "/tools")}
            showThemeToggle={asBoolean(props.showThemeToggle, true)}
          />
        );
      }),
  },

  RichMultiColumnFooterBlock: {
    render: (props) =>
      safeRender("RichMultiColumnFooterBlock", () => {
        const surface = pickSurface(props.surface, "matte-dark");
        const border = pickBorder(props.border, "hairline");
        const rawCols = asArray<RichMultiColumnFooterBlockProps["columns"][number]>(
          props.columns,
        );
        const columns = (
          rawCols.length > 0
            ? rawCols
            : [
                {
                  heading: "Platform",
                  links: [
                    { label: "AI Content Writer", href: "/ai-content-writer", badge: "Pro" },
                    { label: "AI Website Builder", href: "/ai-website-builder", badge: "V4" },
                    { label: "Free SEO & AI Tools", href: "/tools" },
                  ],
                },
                {
                  heading: "Flagship Tools",
                  links: [
                    { label: "On-Page AI SEO Analyzer", href: "/tools/on-page-ai-seo-analyzer" },
                    { label: "Meta Title Generator", href: "/tools/meta-title-generator" },
                    { label: "Schema Markup Generator", href: "/tools/schema-markup-generator" },
                  ],
                },
                {
                  heading: "Resources",
                  links: [
                    { label: "SEO Hub", href: "/seo-hub" },
                    { label: "Prompts Library", href: "/prompts" },
                    { label: "Documentation", href: "#docs" },
                  ],
                },
              ]
        ).map((col, idx) => ({
          heading: asString(col?.heading, `Column ${idx + 1}`),
          links: asArray<{ label?: string; href?: string; badge?: string }>(
            col?.links,
          ).map((l, lIdx) => ({
            label: asString(l?.label, `Link ${lIdx + 1}`),
            href: safeHref(l?.href || "#"),
            badge: asString(l?.badge),
          })),
        }));

        const legalLinks = asArray<{ label?: string; href?: string }>(
          props.legalLinks,
        ).map((l, idx) => ({
          label: asString(l?.label, `Policy ${idx + 1}`),
          href: safeHref(l?.href || "#"),
        }));

        const brandName = asString(props.brandName, "DoItWithAI.tools");

        return (
          <footer
            data-testid="rich-multi-column-footer"
            className={`${SECTION_SURFACES[surface]} ${CARD_BORDERS[border]} px-4 py-14 sm:px-6 lg:px-8`}
          >
            <div className="mx-auto max-w-7xl">
              <div className="grid gap-10 lg:grid-cols-12">
                <div className="space-y-3 lg:col-span-4">
                  <div className="flex items-center gap-2.5 text-base font-bold tracking-tight">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#3B5BDB] text-xs font-extrabold text-white">
                      {brandName.slice(0, 2).toUpperCase()}
                    </span>
                    <span>{brandName}</span>
                  </div>
                  <p className={`max-w-sm text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
                    {asString(
                      props.tagline,
                      "Modular AI website builder, SERP-grounded content studio, and 126+ practical SEO tools.",
                    )}
                  </p>
                  {asString(props.statusBadgeText, "All edge systems operational") ? (
                    <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      <span>
                        {asString(props.statusBadgeText, "All edge systems operational")}
                      </span>
                    </div>
                  ) : null}
                </div>

                <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 lg:col-span-8">
                  {columns.map((col, idx) => (
                    <div key={`${col.heading}-${idx}`}>
                      <h3 className="text-xs font-bold uppercase tracking-wider">
                        {col.heading}
                      </h3>
                      <ul className="mt-3.5 space-y-2.5 text-xs sm:text-sm">
                        {col.links.map((link, lIdx) => (
                          <li key={`${link.label}-${lIdx}`}>
                            <a
                              href={link.href}
                              className={`inline-flex items-center gap-1.5 transition hover:text-[#3B5BDB] dark:hover:text-[#7892FF] ${MUTED_TEXT[surface]}`}
                            >
                              <span>{link.label}</span>
                              {link.badge ? (
                                <span className="rounded bg-[#3B5BDB]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#3B5BDB] dark:text-[#93C5FD]">
                                  {link.badge}
                                </span>
                              ) : null}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-200/80 pt-6 text-xs dark:border-white/[0.08] sm:flex-row sm:items-center">
                <span className={SUBTLE_META_TEXT[surface]}>
                  {asString(
                    props.copyrightText,
                    `© ${new Date().getFullYear()} ${brandName}. Built on Composable Block AST.`,
                  )}
                </span>
                <div className="flex flex-wrap gap-4">
                  {(legalLinks.length > 0
                    ? legalLinks
                    : [
                        { label: "Privacy Policy", href: "/privacy-policy" },
                        { label: "Terms & Conditions", href: "/terms-and-conditions" },
                      ]
                  ).map((item, idx) => (
                    <a
                      key={`${item.label}-${idx}`}
                      href={item.href}
                      className={`hover:underline ${SUBTLE_META_TEXT[surface]}`}
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </footer>
        );
      }),
  },

  AsymmetricBentoShowcase: {
    render: (props) =>
      safeRender("AsymmetricBentoShowcase", () => {
        const surface = pickSurface(props.surface, "crisp-light");
        const border = pickBorder(props.border, "hairline");
        const shadow = pickShadow(props.shadow, "soft");
        const rawTiles = asArray<Partial<BentoTileItem>>(props.tiles);
        const tiles: BentoTileItem[] = (
          rawTiles.length > 0 ? rawTiles : DEFAULT_BENTO_TILES
        ).map((tile, idx) => ({
          tier:
            tile?.tier === "hero" ||
            tile?.tier === "feature" ||
            tile?.tier === "metric" ||
            tile?.tier === "accent"
              ? tile.tier
              : idx === 0
                ? "hero"
                : idx === 1
                  ? "feature"
                  : "metric",
          badge: asString(tile?.badge, `CAPABILITY 0${idx + 1}`),
          title: asString(tile?.title, `Bento Tile ${idx + 1}`),
          description: asString(
            tile?.description,
            "Priority-sized bento compartment with explicit min-height for zero layout shift.",
          ),
          metricValue: asString(tile?.metricValue),
          metricLabel: asString(tile?.metricLabel),
          icon: tile?.icon,
          ctaLabel: asString(tile?.ctaLabel),
          ctaHref: asString(tile?.ctaHref),
        }));

        const cardSurface =
          surface === "matte-dark"
            ? CARD_SURFACES["matte-dark"]
            : ELEVATED_PANEL_SURFACES[surface];

        return (
          <section
            data-testid="asymmetric-bento-showcase"
            className={`${SECTION_SURFACES[surface]} px-4 py-14 sm:px-6 sm:py-16 lg:px-8`}
          >
            <div className="mx-auto max-w-6xl">
              <div className="max-w-2xl">
                {asString(props.eyebrow).trim() ? (
                  <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#3B5BDB] dark:text-[#7892FF]">
                    {props.eyebrow}
                  </span>
                ) : null}
                <h2 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
                  {asString(props.heading, "Priority-Weighted Bento Architecture")}
                </h2>
                {asString(props.subheading).trim() ? (
                  <p className={`mt-2 text-base leading-relaxed ${MUTED_TEXT[surface]}`}>
                    {props.subheading}
                  </p>
                ) : null}
              </div>

              <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-12">
                {tiles.map((tile, idx) => (
                  <article
                    key={`${tile.title}-${idx}`}
                    className={`flex flex-col justify-between rounded-2xl p-6 ${BENTO_SPAN_CLASSES[tile.tier]} ${cardSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#3B5BDB] dark:text-[#7892FF]">
                          {tile.badge}
                        </span>
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#3B5BDB]/10 text-[#3B5BDB] dark:bg-[#7892FF]/15 dark:text-[#7892FF]">
                          {renderLucideIcon(tile.icon || "layers", "h-4 w-4")}
                        </span>
                      </div>
                      <h3 className="mt-3 text-lg font-bold tracking-tight sm:text-xl">
                        {tile.title}
                      </h3>
                      <p className={`mt-2 text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
                        {tile.description}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap items-end justify-between gap-3 border-t border-slate-200/70 pt-4 dark:border-white/[0.08]">
                      {tile.metricValue ? (
                        <div>
                          <div className="text-2xl font-extrabold tracking-tight text-[#3B5BDB] tabular-nums dark:text-[#7892FF]">
                            {tile.metricValue}
                          </div>
                          {tile.metricLabel ? (
                            <div className={`text-xs ${SUBTLE_META_TEXT[surface]}`}>
                              {tile.metricLabel}
                            </div>
                          ) : null}
                        </div>
                      ) : <span />}

                      {tile.ctaLabel ? (
                        <a
                          href={safeHref(tile.ctaHref || "#")}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3.5 text-xs font-semibold text-white transition hover:bg-[#324EC2]"
                        >
                          <span>{tile.ctaLabel}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                        </a>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        );
      }),
  },

  CaseStudySpotlightBlock: {
    render: (props) =>
      safeRender("CaseStudySpotlightBlock", () => {
        const surface = pickSurface(props.surface, "warm-paper");
        const border = pickBorder(props.border, "hairline");
        const shadow = pickShadow(props.shadow, "soft");
        const cardSurface =
          surface === "matte-dark"
            ? CARD_SURFACES["matte-dark"]
            : ELEVATED_PANEL_SURFACES[surface];

        const rawMetrics = asArray<{ value?: string; label?: string; delta?: string }>(
          props.metrics,
        );
        const metrics = (
          rawMetrics.length > 0
            ? rawMetrics
            : [
                { value: "< 5 ms", label: "Edge RSC Response", delta: "-95% CPU" },
                { value: "49+", label: "Composable Blocks", delta: "MIT / Apache-2.0" },
                { value: "90/90", label: "WCAG AA Contrast Pairs", delta: "Verified" },
              ]
        ).map((m, idx) => ({
          value: asString(m?.value, "100%"),
          label: asString(m?.label, `Outcome ${idx + 1}`),
          delta: asString(m?.delta),
        }));

        return (
          <section
            data-testid="case-study-spotlight-block"
            className={`${SECTION_SURFACES[surface]} px-4 py-14 sm:px-6 sm:py-16 lg:px-8`}
          >
            <div className="mx-auto max-w-6xl">
              <div
                className={`rounded-2xl p-6 sm:p-10 ${cardSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#3B5BDB] dark:text-[#7892FF]">
                    {asString(props.clientName, "ARCHITECTURE CASE STUDY")}
                  </span>
                  <span className="rounded-full bg-[#3B5BDB]/10 px-3 py-1 text-xs font-semibold text-[#3B5BDB] dark:bg-[#7892FF]/15 dark:text-[#7892FF]">
                    {asString(props.industryBadge, "Cloudflare Workers + Next.js RSC")}
                  </span>
                </div>

                <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                  {asString(
                    props.headline,
                    "How Composable Block AST Cut Worker CPU by 95% While Doubling Editing Speed",
                  )}
                </h2>

                <div className="mt-6 grid gap-6 lg:grid-cols-12">
                  <div className="space-y-4 lg:col-span-7">
                    <div className="rounded-xl border border-slate-200/80 p-4 dark:border-white/[0.08]">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        The Challenge
                      </div>
                      <p className={`mt-1.5 text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
                        {asString(
                          props.challengeText,
                          "Raw JSX code-generation builders suffer from brittle compile errors, broken dark-mode contrast, and heavy runtime overhead on edge workers.",
                        )}
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200/80 p-4 dark:border-white/[0.08]">
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                        <span>The Composable Solution</span>
                      </div>
                      <p className={`mt-1.5 text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
                        {asString(
                          props.solutionText,
                          "By pairing a lazy Zod-validated Puck JSON AST with scoped CSS custom properties and React Server Components, pages stream from edge cache in under 5 ms.",
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/60 p-5 dark:border-white/[0.08] dark:bg-white/[0.03] lg:col-span-5">
                    <div>
                      <Quote className="h-6 w-6 text-[#3B5BDB] dark:text-[#7892FF]" aria-hidden />
                      <blockquote className="mt-3 text-sm font-medium leading-relaxed">
                        &ldquo;
                        {asString(
                          props.quoteText,
                          "Every section edits visually in Puck or via the 7-tool AI Website Agent with instant 1-click Undo and zero layout shifts.",
                        )}
                        &rdquo;
                      </blockquote>
                    </div>
                    <div className="mt-4 border-t border-slate-200 pt-3 text-xs dark:border-white/[0.08]">
                      <div className="font-bold">
                        {asString(props.quoteAuthor, "Platform Engineering Blueprint")}
                      </div>
                      <div className={SUBTLE_META_TEXT[surface]}>
                        {asString(props.quoteRole, "DoItWithAI Composable Engine V4")}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-200 pt-6 dark:border-white/[0.08] sm:grid-cols-3">
                  {metrics.map((m, idx) => (
                    <div key={`${m.label}-${idx}`} className="flex items-baseline justify-between sm:block">
                      <div className="text-2xl font-extrabold tracking-tight text-[#3B5BDB] tabular-nums dark:text-[#7892FF]">
                        {m.value}
                      </div>
                      <div className="mt-1 text-xs font-semibold">{m.label}</div>
                      {m.delta ? (
                        <div className={`text-[11px] ${SUBTLE_META_TEXT[surface]}`}>
                          {m.delta}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>

                {asString(props.ctaLabel, "Inspect Live Architecture").trim() ? (
                  <div className="mt-6">
                    <a
                      href={safeHref(props.ctaHref || "/ai-website-builder")}
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-4 text-xs font-semibold text-white transition hover:bg-[#324EC2]"
                    >
                      <span>{asString(props.ctaLabel, "Inspect Live Architecture")}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </a>
                  </div>
                ) : null}
              </div>
            </div>
          </section>
        );
      }),
  },

  StickyDocsSidebarLayout: {
    render: (props) =>
      safeRender("StickyDocsSidebarLayout", () => {
        const rawChapters = asArray<Partial<DocsChapterItem>>(props.chapters);
        const chapters: DocsChapterItem[] = (
          rawChapters.length > 0 ? rawChapters : DEFAULT_DOCS_CHAPTERS
        ).map((ch, idx) => ({
          id: asString(ch?.id, `chapter-${idx + 1}`),
          category: asString(ch?.category, `0${idx + 1} · Guide`),
          title: asString(ch?.title, `Documentation Chapter ${idx + 1}`),
          summary: asString(
            ch?.summary,
            "Structured technical documentation block with sticky navigation and mobile pill fallback.",
          ),
          codeSnippet: asString(ch?.codeSnippet),
          checklist: asArray<string | { text?: string }>(ch?.checklist).map((item) =>
            typeof item === "string" ? item : asString(item?.text, "Verified step"),
          ),
        }));

        return (
          <StickyDocsSidebarLayoutClient
            surface={pickSurface(props.surface, "crisp-light")}
            border={pickBorder(props.border, "hairline")}
            shadow={pickShadow(props.shadow, "soft")}
            eyebrow={asString(props.eyebrow, "TECHNICAL DOCUMENTATION")}
            heading={asString(props.heading, "Interactive Architecture & Implementation Guide")}
            subheading={asString(
              props.subheading,
              "Switch chapters in the sticky sidebar on desktop or swipe the horizontal pill bar on mobile.",
            )}
            chapters={chapters}
          />
        );
      }),
  },
};

export const PRO_LAYOUT_BLOCKS = proLayoutRenderComponents;
