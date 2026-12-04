import React, { type ReactElement } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import {
  CARD_BORDERS,
  CARD_SHADOWS,
  CARD_SURFACES,
  CONTAINER_MAX_WIDTH,
  ELEVATED_PANEL_SURFACES,
  GRID_COLS_2_3_4,
  MUTED_TEXT,
  SECONDARY_BTN,
  SECTION_PADDING,
  SECTION_SURFACES,
  SUBTLE_META_TEXT,
  asArray,
  asString,
  pickBorder,
  pickColumns,
  pickShadow,
  pickSurface,
  renderLucideIcon,
  safeHref,
  safeRender,
  type CardBorderVariant,
  type CardShadowVariant,
  type ContainerWidthVariant,
  type IconKey,
  type PaddingVariant,
  type SurfaceVariant,
} from "../tokens";

export interface SiteHeaderProps {
  id?: string;
  brandName: string;
  logoText: string;
  surface: SurfaceVariant;
  links: Array<{ label: string; href: string }>;
  ctaLabel: string;
  ctaHref: string;
}

export interface SiteFooterProps {
  id?: string;
  brandName: string;
  tagline: string;
  surface: SurfaceVariant;
  columns: Array<{
    title: string;
    links: Array<{ label: string; href: string }>;
  }>;
  copyright: string;
}

export interface ContainerSectionProps {
  id?: string;
  surface: SurfaceVariant;
  width: ContainerWidthVariant;
  padding: PaddingVariant;
  eyebrow: string;
  heading: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface TwoColumnSplitProps {
  id?: string;
  surface: SurfaceVariant;
  ratio: "50-50" | "60-40" | "40-60";
  mediaPosition: "right" | "left";
  eyebrow: string;
  heading: string;
  body: string;
  bullets: Array<{ text: string }>;
  ctaLabel: string;
  ctaHref: string;
  panelTitle: string;
  panelCaption: string;
  panelStatValue: string;
  panelStatLabel: string;
}

export interface GridColumnsProps {
  id?: string;
  columns: 2 | 3 | 4;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  heading: string;
  subheading: string;
  items: Array<{
    icon?: IconKey;
    badge?: string;
    title: string;
    description: string;
    href?: string;
    linkLabel?: string;
  }>;
}

export interface SpacerDividerProps {
  id?: string;
  surface: SurfaceVariant;
  height: "sm" | "md" | "lg";
  line: "none" | "hairline" | "labeled";
  label: string;
}

export type LayoutBlockComponents = {
  SiteHeader: SiteHeaderProps;
  SiteFooter: SiteFooterProps;
  ContainerSection: ContainerSectionProps;
  TwoColumnSplit: TwoColumnSplitProps;
  GridColumns: GridColumnsProps;
  SpacerDivider: SpacerDividerProps;
};

const SPACER_HEIGHTS = {
  sm: "py-4",
  md: "py-8",
  lg: "py-14",
} as const;

const SPLIT_GRID = {
  "50-50": { primary: "lg:col-span-6", secondary: "lg:col-span-6" },
  "60-40": { primary: "lg:col-span-7", secondary: "lg:col-span-5" },
  "40-60": { primary: "lg:col-span-5", secondary: "lg:col-span-7" },
} as const;

export const layoutRenderComponents: {
  [K in keyof LayoutBlockComponents]: {
    render: (props: LayoutBlockComponents[K]) => ReactElement;
  };
} = {
  SiteHeader: {
    render: (props) =>
      safeRender("SiteHeader", () => {
        const surface = pickSurface(props.surface, "crisp-light");
        const brandName = asString(props.brandName, "DoItWithAI Studio");
        const logoText = asString(props.logoText, brandName.slice(0, 2).toUpperCase());
        const links = asArray<{ label?: string; href?: string }>(props.links).slice(0, 5);
        const ctaLabel = asString(props.ctaLabel).trim();

        const headerSurfaceClass =
          surface === "matte-dark"
            ? "bg-[#14171D]/95 text-slate-100 border-b border-white/[0.08]"
            : surface === "warm-paper"
              ? "bg-[#FAF7F2]/95 text-slate-900 border-b border-stone-200 dark:bg-[#181614]/95 dark:text-stone-100 dark:border-white/[0.08]"
              : "bg-white/95 text-slate-900 border-b border-slate-200 dark:bg-[#14171D]/95 dark:text-slate-100 dark:border-white/[0.08]";

        return (
          <header className={`sticky top-0 z-30 backdrop-blur ${headerSurfaceClass}`}>
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:gap-4 sm:px-6 lg:px-8">
              <Link
                href="/"
                className="flex min-w-0 flex-1 items-center gap-2 text-sm font-bold tracking-tight sm:gap-2.5 sm:text-base"
              >
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#3B5BDB] text-xs font-extrabold text-white">
                  {logoText.slice(0, 2)}
                </span>
                <span className="truncate">{brandName}</span>
              </Link>

              <nav
                aria-label="Site navigation"
                className="flex max-w-[60%] shrink-0 items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:max-w-none sm:gap-2"
              >
                {links.map((item, idx) => (
                  <a
                    key={`${asString(item?.label)}-${idx}`}
                    href={safeHref(item?.href)}
                    className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition sm:px-3 sm:text-sm ${
                      surface === "matte-dark"
                        ? "text-slate-300 hover:bg-white/[0.08] hover:text-white"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white"
                    }`}
                  >
                    {asString(item?.label, "Link")}
                  </a>
                ))}
              </nav>

              {ctaLabel ? (
                <a
                  href={safeHref(props.ctaHref)}
                  className="hidden h-9 shrink-0 items-center justify-center rounded-lg bg-[#3B5BDB] px-3.5 text-xs font-semibold text-white transition hover:bg-[#324EC2] sm:inline-flex"
                >
                  {ctaLabel}
                </a>
              ) : null}
            </div>
          </header>
        );
      }),
  },

  SiteFooter: {
    render: (props) =>
      safeRender("SiteFooter", () => {
        const surface = pickSurface(props.surface, "matte-dark");
        const brandName = asString(props.brandName, "DoItWithAI Studio");
        const tagline = asString(
          props.tagline,
          "Structured web experiences built with composable sections and fast server rendering.",
        );
        const columns = asArray<{
          title?: string;
          links?: Array<{ label?: string; href?: string }>;
        }>(props.columns).slice(0, 3);
        const copyright = asString(
          props.copyright,
          `© ${new Date().getFullYear()} ${brandName}. All rights reserved.`,
        );

        return (
          <footer
            className={`${SECTION_SURFACES[surface]} border-t border-slate-200 px-4 py-12 dark:border-white/[0.08] sm:px-6 lg:px-8`}
          >
            <div className="mx-auto max-w-6xl">
              <div className="grid gap-10 md:grid-cols-12">
                <div className="md:col-span-5">
                  <div className="flex items-center gap-2.5 text-base font-bold tracking-tight">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#3B5BDB] text-xs font-extrabold text-white">
                      {brandName.slice(0, 2).toUpperCase()}
                    </span>
                    <span>{brandName}</span>
                  </div>
                  <p className={`mt-3 max-w-sm text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
                    {tagline}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
                  {columns.map((col, idx) => (
                    <div key={`${asString(col?.title)}-${idx}`}>
                      <h3 className="text-xs font-semibold uppercase tracking-wider">
                        {asString(col?.title, "Resources")}
                      </h3>
                      <ul className="mt-3 space-y-2 text-sm">
                        {asArray<{ label?: string; href?: string }>(col?.links).map(
                          (link, linkIdx) => (
                            <li key={`${asString(link?.label)}-${linkIdx}`}>
                              <a
                                href={safeHref(link?.href)}
                                className={`transition hover:underline ${MUTED_TEXT[surface]}`}
                              >
                                {asString(link?.label, "Link")}
                              </a>
                            </li>
                          ),
                        )}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div
                className={`mt-10 border-t border-slate-200 pt-6 text-xs dark:border-white/[0.08] ${SUBTLE_META_TEXT[surface]}`}
              >
                {copyright}
              </div>
            </div>
          </footer>
        );
      }),
  },

  ContainerSection: {
    render: (props) =>
      safeRender("ContainerSection", () => {
        const surface = pickSurface(props.surface, "crisp-light");
        const width: ContainerWidthVariant =
          typeof props.width === "string" && props.width in CONTAINER_MAX_WIDTH
            ? (props.width as ContainerWidthVariant)
            : "standard";
        const padding: PaddingVariant =
          typeof props.padding === "string" && props.padding in SECTION_PADDING
            ? (props.padding as PaddingVariant)
            : "standard";
        const eyebrow = asString(props.eyebrow).trim();
        const ctaLabel = asString(props.ctaLabel).trim();

        return (
          <section
            className={`${SECTION_SURFACES[surface]} ${SECTION_PADDING[padding]} px-4 sm:px-6 lg:px-8`}
          >
            <div className={`mx-auto ${CONTAINER_MAX_WIDTH[width]}`}>
              {eyebrow ? (
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#3B5BDB] dark:text-[#60A5FA]">
                  {eyebrow}
                </p>
              ) : null}
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                {asString(props.heading, "Structured Content Container")}
              </h2>
              {asString(props.body).trim() ? (
                <p className={`mt-3 max-w-3xl text-base leading-relaxed ${MUTED_TEXT[surface]}`}>
                  {props.body}
                </p>
              ) : null}
              {ctaLabel ? (
                <div className="mt-6">
                  <a
                    href={safeHref(props.ctaHref)}
                    className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-sm font-semibold transition ${SECONDARY_BTN[surface]}`}
                  >
                    <span>{ctaLabel}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </a>
                </div>
              ) : null}
            </div>
          </section>
        );
      }),
  },

  TwoColumnSplit: {
    render: (props) =>
      safeRender("TwoColumnSplit", () => {
        const surface = pickSurface(props.surface, "crisp-light");
        const ratio =
          typeof props.ratio === "string" && props.ratio in SPLIT_GRID
            ? (props.ratio as keyof typeof SPLIT_GRID)
            : "50-50";
        const mediaLeft = props.mediaPosition === "left";
        const bullets = asArray<{ text?: string }>(props.bullets);
        const ctaLabel = asString(props.ctaLabel).trim();
        const eyebrow = asString(props.eyebrow).trim();
        const gridCols = SPLIT_GRID[ratio];

        const copyBlock = (
          <div className={gridCols.primary}>
            {eyebrow ? (
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#3B5BDB] dark:text-[#60A5FA]">
                {eyebrow}
              </p>
            ) : null}
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              {asString(props.heading, "Aligned Strategy & Execution")}
            </h2>
            {asString(props.body).trim() ? (
              <p className={`mt-3.5 text-base leading-relaxed ${MUTED_TEXT[surface]}`}>
                {props.body}
              </p>
            ) : null}
            {bullets.length > 0 ? (
              <ul className="mt-5 space-y-2.5 text-sm">
                {bullets.map((bullet, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#3B5BDB] dark:text-[#60A5FA]"
                      aria-hidden
                    />
                    <span className={MUTED_TEXT[surface]}>
                      {asString(bullet?.text, "Verified capability")}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
            {ctaLabel ? (
              <div className="mt-6">
                <a
                  href={safeHref(props.ctaHref)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-5 text-sm font-semibold text-white transition hover:bg-[#324EC2]"
                >
                  <span>{ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </a>
              </div>
            ) : null}
          </div>
        );

        const panelBlock = (
          <div className={gridCols.secondary}>
            <div
              className={`rounded-xl p-6 sm:p-8 ${ELEVATED_PANEL_SURFACES[surface]} ${CARD_BORDERS.hairline} ${CARD_SHADOWS.soft}`}
            >
              {asString(props.panelStatValue).trim() ? (
                <div className="mb-5 border-b border-slate-200 pb-5 dark:border-white/[0.08]">
                  <div className="text-3xl font-bold tracking-tight text-[#3B5BDB] tabular-nums dark:text-[#60A5FA] sm:text-4xl">
                    {props.panelStatValue}
                  </div>
                  <div className={`mt-1 text-xs font-medium uppercase tracking-wider ${SUBTLE_META_TEXT[surface]}`}>
                    {asString(props.panelStatLabel, "Measured Benchmark")}
                  </div>
                </div>
              ) : null}
              <h3 className="text-lg font-semibold">
                {asString(props.panelTitle, "Deterministic Architecture")}
              </h3>
              <p className={`mt-2 text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
                {asString(
                  props.panelCaption,
                  "Every visual update maps cleanly to structured schema fields with predictable spacing and contrast.",
                )}
              </p>
            </div>
          </div>
        );

        return (
          <section
            className={`${SECTION_SURFACES[surface]} px-4 py-14 sm:px-6 sm:py-16 lg:px-8`}
          >
            <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-12">
              {mediaLeft ? (
                <>
                  {panelBlock}
                  {copyBlock}
                </>
              ) : (
                <>
                  {copyBlock}
                  {panelBlock}
                </>
              )}
            </div>
          </section>
        );
      }),
  },

  GridColumns: {
    render: (props) =>
      safeRender("GridColumns", () => {
        const surface = pickSurface(props.surface, "crisp-light");
        const border = pickBorder(props.border, "hairline");
        const shadow = pickShadow(props.shadow, "soft");
        const columns = pickColumns(props.columns, 3);
        const items = asArray<GridColumnsProps["items"][number]>(props.items);
        const cardSurface =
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
                  {asString(props.heading, "Structured Multi-Column Grid")}
                </h2>
                {asString(props.subheading).trim() ? (
                  <p className={`mt-2.5 text-base leading-relaxed ${MUTED_TEXT[surface]}`}>
                    {props.subheading}
                  </p>
                ) : null}
              </div>

              <div className={`mt-8 grid gap-4 ${GRID_COLS_2_3_4[columns]}`}>
                {items.map((item, idx) => (
                  <article
                    key={`${asString(item?.title, "column")}-${idx}`}
                    className={`flex flex-col justify-between rounded-xl p-5 ${cardSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#3B5BDB]/10 text-[#3B5BDB] dark:bg-[#4F6BFF]/15 dark:text-[#7892FF]">
                          {renderLucideIcon(item?.icon, "h-4 w-4")}
                        </span>
                        {asString(item?.badge).trim() ? (
                          <span className={`text-xs font-medium ${SUBTLE_META_TEXT[surface]}`}>
                            {item.badge}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="mt-4 text-base font-semibold">
                        {asString(item?.title, `Column ${idx + 1}`)}
                      </h3>
                      <p className={`mt-2 text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
                        {asString(item?.description)}
                      </p>
                    </div>

                    {asString(item?.linkLabel).trim() && asString(item?.href).trim() ? (
                      <div className="mt-4 pt-2">
                        <a
                          href={safeHref(item.href)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#3B5BDB] hover:underline dark:text-[#7892FF]"
                        >
                          <span>{item.linkLabel}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                        </a>
                      </div>
                    ) : null}
                  </article>
                ))}
              </div>
            </div>
          </section>
        );
      }),
  },

  SpacerDivider: {
    render: (props) =>
      safeRender("SpacerDivider", () => {
        const surface = pickSurface(props.surface, "crisp-light");
        const height =
          typeof props.height === "string" && props.height in SPACER_HEIGHTS
            ? (props.height as keyof typeof SPACER_HEIGHTS)
            : "md";
        const line =
          props.line === "none" || props.line === "labeled"
            ? props.line
            : "hairline";
        const label = asString(props.label).trim();

        return (
          <div
            className={`${SECTION_SURFACES[surface]} ${SPACER_HEIGHTS[height]} px-4 sm:px-6 lg:px-8`}
          >
            <div className="mx-auto max-w-6xl">
              {line === "none" ? null : line === "labeled" && label ? (
                <div className="flex items-center gap-4">
                  <div className="h-px flex-1 bg-slate-200 dark:bg-white/[0.08]" />
                  <span className={`text-xs font-semibold uppercase tracking-widest ${SUBTLE_META_TEXT[surface]}`}>
                    {label}
                  </span>
                  <div className="h-px flex-1 bg-slate-200 dark:bg-white/[0.08]" />
                </div>
              ) : (
                <div className="h-px w-full bg-slate-200 dark:bg-white/[0.08]" />
              )}
            </div>
          </div>
        );
      }),
  },
};
