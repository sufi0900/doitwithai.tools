import React, { type ReactElement, type ReactNode } from "react";
import Link from "next/link";
import type { Config } from "@puckeditor/core";
import type { ComposableSiteDocument } from "./schema";

export interface HeroSectionProps {
  id?: string;
  variant: "matte-dark" | "crisp-light" | "warm-paper";
  align: "left" | "center";
  eyebrow: string;
  heading: string;
  subheading: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
}

export interface FeatureGridItem {
  badge?: string;
  title: string;
  description: string;
}

export interface FeatureGridProps {
  id?: string;
  columns: 2 | 3;
  surface: "crisp-light" | "matte-dark" | "warm-paper";
  border: "none" | "hairline" | "solid";
  shadow: "none" | "soft" | "elevated";
  heading: string;
  subheading: string;
  items: FeatureGridItem[];
}

export interface RichTextBlockProps {
  id?: string;
  width: "narrow" | "wide";
  surface: "crisp-light" | "matte-dark" | "warm-paper";
  heading: string;
  body: string;
}

export interface CtaBannerProps {
  id?: string;
  variant: "cobalt" | "matte-dark" | "crisp-light";
  heading: string;
  description: string;
  buttonLabel: string;
  buttonHref: string;
}

export type ComposableBlockComponents = {
  HeroSection: HeroSectionProps;
  FeatureGrid: FeatureGridProps;
  RichTextBlock: RichTextBlockProps;
  CtaBanner: CtaBannerProps;
};

export function safeHref(raw: unknown): string {
  if (typeof raw !== "string") return "#";
  const value = raw.trim();
  if (!value) return "#";
  if (
    value.startsWith("/") ||
    value.startsWith("#") ||
    value.startsWith("https://") ||
    value.startsWith("http://") ||
    value.startsWith("mailto:")
  ) {
    return value;
  }
  return "#";
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function safeRender(
  blockName: string,
  fn: () => ReactElement,
): ReactElement {
  try {
    return fn();
  } catch {
    return (
      <section
        data-block-fallback="server"
        data-block-type={blockName}
        className="mx-auto my-3 max-w-5xl rounded-xl border border-slate-200 bg-slate-50 px-6 py-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
      >
        Section temporarily unavailable.
      </section>
    );
  }
}

const HERO_VARIANTS = {
  "matte-dark":
    "bg-[#14171D] text-slate-100 border-b border-white/[0.08]",
  "crisp-light":
    "bg-white text-slate-900 border-b border-slate-200 dark:bg-[#14171D] dark:text-slate-100 dark:border-white/[0.08]",
  "warm-paper":
    "bg-[#FAF7F2] text-slate-900 border-b border-stone-200 dark:bg-[#1B1917] dark:text-stone-100 dark:border-white/[0.08]",
} as const;

const HERO_SUBHEADING = {
  "matte-dark": "text-slate-300",
  "crisp-light": "text-slate-600 dark:text-slate-300",
  "warm-paper": "text-stone-600 dark:text-stone-300",
} as const;

const HERO_SECONDARY_BTN = {
  "matte-dark":
    "border-white/20 text-slate-100 hover:bg-white/[0.08]",
  "crisp-light":
    "border-slate-300 text-slate-800 hover:bg-slate-100 dark:border-white/20 dark:text-slate-100 dark:hover:bg-white/[0.08]",
  "warm-paper":
    "border-stone-300 text-stone-800 hover:bg-stone-200/60 dark:border-white/20 dark:text-stone-100 dark:hover:bg-white/[0.08]",
} as const;

const SECTION_SURFACES = {
  "crisp-light":
    "bg-white text-slate-900 dark:bg-[#0F1116] dark:text-slate-100",
  "matte-dark": "bg-[#14171D] text-slate-100",
  "warm-paper":
    "bg-[#FAF7F2] text-slate-900 dark:bg-[#181614] dark:text-stone-100",
} as const;

const CARD_SURFACES = {
  "crisp-light":
    "bg-slate-50/70 text-slate-900 dark:bg-[#161B24] dark:text-slate-100",
  "matte-dark": "bg-[#1A1E27] text-slate-100",
  "warm-paper":
    "bg-white text-slate-900 dark:bg-[#211E1B] dark:text-stone-100",
} as const;

const CARD_BORDERS = {
  none: "border border-transparent",
  hairline: "border border-slate-200 dark:border-white/[0.09]",
  solid: "border-2 border-slate-300 dark:border-white/20",
} as const;

const CARD_SHADOWS = {
  none: "shadow-none",
  soft: "shadow-sm",
  elevated: "shadow-lg",
} as const;

const CTA_VARIANTS = {
  cobalt: "bg-[#2563EB] text-white",
  "matte-dark": "bg-[#14171D] text-white border border-white/10",
  "crisp-light":
    "bg-slate-100 text-slate-900 border border-slate-200 dark:bg-[#1A1E27] dark:text-slate-100 dark:border-white/10",
} as const;

export const composableRenderConfig: Config<ComposableBlockComponents> = {
  components: {
    HeroSection: {
      render: (props) =>
        safeRender("HeroSection", () => {
          const variant =
            props.variant && props.variant in HERO_VARIANTS
              ? props.variant
              : "matte-dark";
          const isCentered = props.align === "center";
          const primaryLabel = asString(props.primaryCtaLabel).trim();
          const secondaryLabel = asString(props.secondaryCtaLabel).trim();

          return (
            <section
              className={`${HERO_VARIANTS[variant]} px-4 py-16 sm:px-6 lg:px-8 lg:py-24`}
            >
              <div
                className={`mx-auto max-w-6xl ${isCentered ? "text-center" : "text-left"}`}
              >
                {asString(props.eyebrow).trim() ? (
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#60A5FA]">
                    {props.eyebrow}
                  </p>
                ) : null}
                <h1
                  className={`mt-3 text-3xl font-bold tracking-tight sm:text-5xl sm:leading-[1.1] ${isCentered ? "mx-auto max-w-3xl" : "max-w-4xl"}`}
                >
                  {asString(props.heading, "Build Fast, Structured Websites")}
                </h1>
                {asString(props.subheading).trim() ? (
                  <p
                    className={`mt-5 text-base leading-relaxed sm:text-lg ${HERO_SUBHEADING[variant]} ${isCentered ? "mx-auto max-w-2xl" : "max-w-2xl"}`}
                  >
                    {props.subheading}
                  </p>
                ) : null}
                {primaryLabel || secondaryLabel ? (
                  <div
                    className={`mt-8 flex flex-wrap items-center gap-3 ${isCentered ? "justify-center" : "justify-start"}`}
                  >
                    {primaryLabel ? (
                      <a
                        href={safeHref(props.primaryCtaHref)}
                        className="inline-flex h-11 items-center justify-center rounded-lg bg-[#3B5BDB] px-5 text-sm font-semibold text-white transition hover:bg-[#324EC2]"
                      >
                        {primaryLabel}
                      </a>
                    ) : null}
                    {secondaryLabel ? (
                      <a
                        href={safeHref(props.secondaryCtaHref)}
                        className={`inline-flex h-11 items-center justify-center rounded-lg border px-5 text-sm font-semibold transition ${HERO_SECONDARY_BTN[variant]}`}
                      >
                        {secondaryLabel}
                      </a>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </section>
          );
        }),
    },

    FeatureGrid: {
      render: (props) =>
        safeRender("FeatureGrid", () => {
          const surface =
            props.surface && props.surface in SECTION_SURFACES
              ? props.surface
              : "crisp-light";
          const border =
            props.border && props.border in CARD_BORDERS
              ? props.border
              : "hairline";
          const shadow =
            props.shadow && props.shadow in CARD_SHADOWS
              ? props.shadow
              : "soft";
          const colsClass =
            props.columns === 2
              ? "grid-cols-1 md:grid-cols-2"
              : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";
          const items = Array.isArray(props.items) ? props.items : [];

          return (
            <section
              id="features"
              className={`${SECTION_SURFACES[surface]} px-4 py-16 sm:px-6 lg:px-8`}
            >
              <div className="mx-auto max-w-6xl">
                <div className="max-w-2xl">
                  <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                    {asString(props.heading, "Key Capabilities")}
                  </h2>
                  {asString(props.subheading).trim() ? (
                    <p className="mt-3 text-base leading-relaxed opacity-80">
                      {props.subheading}
                    </p>
                  ) : null}
                </div>

                <div className={`mt-10 grid gap-5 ${colsClass}`}>
                  {items.map((item, idx) => (
                    <article
                      key={`${asString(item?.title, "feature")}-${idx}`}
                      className={`rounded-2xl p-6 ${CARD_SURFACES[surface]} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
                    >
                      {asString(item?.badge).trim() ? (
                        <span className="inline-block rounded-full bg-blue-500/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                          {item.badge}
                        </span>
                      ) : null}
                      <h3 className="mt-3 text-lg font-semibold">
                        {asString(item?.title, `Feature ${idx + 1}`)}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed opacity-80">
                        {asString(item?.description)}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          );
        }),
    },

    RichTextBlock: {
      render: (props) =>
        safeRender("RichTextBlock", () => {
          const surface =
            props.surface && props.surface in SECTION_SURFACES
              ? props.surface
              : "crisp-light";
          const widthClass =
            props.width === "wide" ? "max-w-5xl" : "max-w-3xl";
          const paragraphs = asString(props.body)
            .split(/\n{2,}/)
            .map((p) => p.trim())
            .filter(Boolean);

          return (
            <section
              className={`${SECTION_SURFACES[surface]} px-4 py-14 sm:px-6 lg:px-8`}
            >
              <div className={`mx-auto ${widthClass}`}>
                {asString(props.heading).trim() ? (
                  <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                    {props.heading}
                  </h2>
                ) : null}
                <div className="mt-5 space-y-4 text-base leading-7 opacity-85">
                  {paragraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              </div>
            </section>
          );
        }),
    },

    CtaBanner: {
      render: (props) =>
        safeRender("CtaBanner", () => {
          const variant =
            props.variant && props.variant in CTA_VARIANTS
              ? props.variant
              : "cobalt";
          const isLight = variant === "crisp-light";
          const buttonLabel = asString(props.buttonLabel).trim();

          return (
            <section className="px-4 py-12 sm:px-6 lg:px-8">
              <div
                className={`mx-auto flex max-w-6xl flex-col justify-between gap-6 rounded-2xl p-8 sm:flex-row sm:items-center sm:p-10 ${CTA_VARIANTS[variant]}`}
              >
                <div className="max-w-2xl">
                  <h2 className="text-2xl font-bold tracking-tight">
                    {asString(props.heading, "Ready to get started?")}
                  </h2>
                  {asString(props.description).trim() ? (
                    <p
                      className={`mt-2 text-sm leading-relaxed sm:text-base ${isLight ? "text-slate-600 dark:text-slate-300" : "text-white/85"}`}
                    >
                      {props.description}
                    </p>
                  ) : null}
                </div>
                {buttonLabel ? (
                  <a
                    href={safeHref(props.buttonHref)}
                    className={`inline-flex h-11 shrink-0 items-center justify-center rounded-lg px-5 text-sm font-semibold transition ${
                      isLight
                        ? "bg-[#3B5BDB] text-white hover:bg-[#324EC2]"
                        : "bg-white text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    {buttonLabel}
                  </a>
                ) : null}
              </div>
            </section>
          );
        }),
    },
  },
};

export function ComposableSiteChrome({
  site,
  activePageSlug,
  children,
}: {
  site: ComposableSiteDocument;
  activePageSlug: string;
  children: ReactNode;
}) {
  const isDark = site.theme.mode === "dark";

  return (
    <div
      data-composable-site={site.slug}
      className={isDark ? "dark bg-[#0F1116] text-slate-100" : "bg-white text-slate-900 dark:bg-[#0F1116] dark:text-slate-100"}
    >
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-white/[0.08] dark:bg-[#14171D]/95">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:gap-4 sm:px-6 lg:px-8">
          <Link
            href={`/c/${site.slug}`}
            className="flex min-w-0 flex-1 items-center gap-2 text-sm font-bold tracking-tight sm:gap-2.5 sm:text-base"
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#3B5BDB] text-xs font-extrabold text-white">
              {site.name.slice(0, 2).toUpperCase()}
            </span>
            <span className="truncate">{site.name}</span>
          </Link>

          <nav
            aria-label="Composable site pages"
            className="flex max-w-[65%] shrink-0 items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:max-w-none sm:gap-2"
          >
            {site.pages.map((page) => {
              const href =
                page.slug === "home"
                  ? `/c/${site.slug}`
                  : `/c/${site.slug}/${page.slug}`;
              const active = page.slug === activePageSlug;
              return (
                <Link
                  key={page.slug}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition sm:px-3 sm:text-sm ${
                    active
                      ? "bg-slate-100 text-slate-950 dark:bg-white/10 dark:text-white"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                  }`}
                >
                  {page.title}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <div className="min-h-[calc(100vh-9rem)]">{children}</div>

      <footer className="border-t border-slate-200 bg-slate-50 px-4 py-8 text-xs text-slate-500 dark:border-white/[0.08] dark:bg-[#11141B] dark:text-slate-400 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <span>
            {site.name} · Built with DoItWithAI Composable Engine
          </span>
          <div className="flex items-center gap-4">
            <Link
              href={`/ai-website-builder/custom/${site.projectId}`}
              className="font-medium text-slate-700 hover:underline dark:text-slate-300"
            >
              Edit in Studio
            </Link>
            <Link
              href="/ai-website-builder"
              className="hover:underline"
            >
              DoItWithAI Builder
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
