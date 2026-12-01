import React, { type ReactElement } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import {
  CARD_BORDERS,
  CARD_SHADOWS,
  ELEVATED_PANEL_SURFACES,
  HERO_SUBTEXT,
  HERO_SURFACES,
  MUTED_TEXT,
  SECONDARY_BTN,
  SUBTLE_META_TEXT,
  asArray,
  asString,
  pickSurface,
  safeHref,
  safeRender,
  type SurfaceVariant,
} from "../tokens";
import { MatteDarkPromptFormClient } from "./client/InteractiveBlockIslands";

export interface HeroSplitMediaProps {
  id?: string;
  variant: SurfaceVariant;
  mediaPosition: "right" | "left";
  eyebrow: string;
  heading: string;
  subheading: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  imageUrl: string;
  imageAlt: string;
  highlightTitle: string;
  metricValue: string;
  metricLabel: string;
  highlights: Array<{ label: string }>;
}

export interface HeroCenteredEditorialProps {
  id?: string;
  variant: SurfaceVariant;
  eyebrow: string;
  heading: string;
  subheading: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  metaLine: string;
}

export interface HeroMatteDarkPromptProps {
  id?: string;
  eyebrow: string;
  heading: string;
  subheading: string;
  placeholder: string;
  ctaLabel: string;
  targetHref: string;
  presets: Array<{ label: string; query: string }>;
}

export interface HeroProductShowcaseProps {
  id?: string;
  variant: SurfaceVariant;
  eyebrow: string;
  heading: string;
  subheading: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  showcaseTitle: string;
  showcaseBadge: string;
  stats: Array<{ value: string; label: string }>;
}

export interface HeroMinimalTypographicProps {
  id?: string;
  variant: SurfaceVariant;
  align: "left" | "center";
  heading: string;
  subheading: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  metaNote: string;
}

export interface HeroSectionProps {
  id?: string;
  variant: SurfaceVariant;
  align: "left" | "center";
  eyebrow: string;
  heading: string;
  subheading: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
}

export type HeroBlockComponents = {
  HeroSplitMedia: HeroSplitMediaProps;
  HeroCenteredEditorial: HeroCenteredEditorialProps;
  HeroMatteDarkPrompt: HeroMatteDarkPromptProps;
  HeroProductShowcase: HeroProductShowcaseProps;
  HeroMinimalTypographic: HeroMinimalTypographicProps;
  HeroSection: HeroSectionProps;
};

function safeImageSrc(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://")
  ) {
    return trimmed;
  }
  return null;
}

export const heroRenderComponents: {
  [K in keyof HeroBlockComponents]: {
    render: (props: HeroBlockComponents[K]) => ReactElement;
  };
} = {
  HeroSplitMedia: {
    render: (props) =>
      safeRender("HeroSplitMedia", () => {
        const variant = pickSurface(props.variant, "crisp-light");
        const mediaLeft = props.mediaPosition === "left";
        const primaryLabel = asString(props.primaryCtaLabel).trim();
        const secondaryLabel = asString(props.secondaryCtaLabel).trim();
        const imageSrc = safeImageSrc(props.imageUrl);
        const highlights = asArray<{ label?: string }>(props.highlights);

        const copyColumn = (
          <div className="lg:col-span-6">
            {asString(props.eyebrow).trim() ? (
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#3B5BDB] dark:text-[#60A5FA]">
                {props.eyebrow}
              </p>
            ) : null}
            <h1 className="mt-3 text-3xl font-bold tracking-[-0.02em] sm:text-5xl sm:leading-[1.08]">
              {asString(props.heading, "Launch High-Trust Web Experiences")}
            </h1>
            {asString(props.subheading).trim() ? (
              <p className={`mt-4 text-base leading-relaxed sm:text-lg ${HERO_SUBTEXT[variant]}`}>
                {props.subheading}
              </p>
            ) : null}
            {primaryLabel || secondaryLabel ? (
              <div className="mt-7 flex flex-wrap items-center gap-3">
                {primaryLabel ? (
                  <a
                    href={safeHref(props.primaryCtaHref)}
                    className="inline-flex h-11 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-5 text-sm font-semibold text-white transition hover:bg-[#324EC2]"
                  >
                    <span>{primaryLabel}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </a>
                ) : null}
                {secondaryLabel ? (
                  <a
                    href={safeHref(props.secondaryCtaHref)}
                    className={`inline-flex h-11 items-center rounded-lg px-5 text-sm font-semibold transition ${SECONDARY_BTN[variant]}`}
                  >
                    {secondaryLabel}
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>
        );

        const mediaColumn = (
          <div className="lg:col-span-6">
            {imageSrc ? (
              <div
                className={`overflow-hidden rounded-xl ${CARD_BORDERS.hairline} ${CARD_SHADOWS.elevated}`}
              >
                <img
                  src={imageSrc}
                  alt={asString(props.imageAlt, "Product preview")}
                  className="h-auto w-full object-cover"
                />
              </div>
            ) : (
              <div
                className={`rounded-xl p-6 sm:p-8 ${ELEVATED_PANEL_SURFACES[variant]} ${CARD_BORDERS.hairline} ${CARD_SHADOWS.elevated}`}
              >
                <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-4 dark:border-white/[0.08]">
                  <span className="text-sm font-semibold">
                    {asString(props.highlightTitle, "Production System Overview")}
                  </span>
                  {asString(props.metricValue).trim() ? (
                    <span className="rounded-md bg-[#3B5BDB]/10 px-2.5 py-1 text-xs font-bold text-[#3B5BDB] tabular-nums dark:text-[#7892FF]">
                      {props.metricValue} · {asString(props.metricLabel, "Verified")}
                    </span>
                  ) : null}
                </div>

                <ul className="mt-5 space-y-3 text-sm">
                  {(highlights.length > 0
                    ? highlights
                    : [
                        { label: "Deterministic section schema & zero runtime eval" },
                        { label: "Edge-cached React Server Component HTML" },
                        { label: "Direct Light & Dark mode contrast checks" },
                      ]
                  ).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#3B5BDB] dark:text-[#60A5FA]"
                        aria-hidden
                      />
                      <span className={MUTED_TEXT[variant]}>
                        {asString(item?.label, "Verified deliverable")}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );

        return (
          <section
            className={`${HERO_SURFACES[variant]} px-4 py-14 sm:px-6 sm:py-20 lg:px-8`}
          >
            <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-12">
              {mediaLeft ? (
                <>
                  {mediaColumn}
                  {copyColumn}
                </>
              ) : (
                <>
                  {copyColumn}
                  {mediaColumn}
                </>
              )}
            </div>
          </section>
        );
      }),
  },

  HeroCenteredEditorial: {
    render: (props) =>
      safeRender("HeroCenteredEditorial", () => {
        const variant = pickSurface(props.variant, "warm-paper");
        const primaryLabel = asString(props.primaryCtaLabel).trim();
        const secondaryLabel = asString(props.secondaryCtaLabel).trim();

        return (
          <section
            className={`${HERO_SURFACES[variant]} px-4 py-16 sm:px-6 sm:py-24 lg:px-8`}
          >
            <div className="mx-auto max-w-3xl text-center">
              {asString(props.eyebrow).trim() ? (
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#3B5BDB] dark:text-[#60A5FA]">
                  {props.eyebrow}
                </p>
              ) : null}
              <h1 className="mt-3 text-3xl font-bold tracking-[-0.02em] sm:text-5xl sm:leading-[1.08]">
                {asString(props.heading, "Clarity Before Decoration")}
              </h1>
              {asString(props.subheading).trim() ? (
                <p className={`mx-auto mt-5 max-w-2xl text-base leading-relaxed sm:text-lg ${HERO_SUBTEXT[variant]}`}>
                  {props.subheading}
                </p>
              ) : null}
              {primaryLabel || secondaryLabel ? (
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  {primaryLabel ? (
                    <a
                      href={safeHref(props.primaryCtaHref)}
                      className="inline-flex h-11 items-center rounded-lg bg-[#3B5BDB] px-6 text-sm font-semibold text-white transition hover:bg-[#324EC2]"
                    >
                      {primaryLabel}
                    </a>
                  ) : null}
                  {secondaryLabel ? (
                    <a
                      href={safeHref(props.secondaryCtaHref)}
                      className={`inline-flex h-11 items-center rounded-lg px-5 text-sm font-semibold transition ${SECONDARY_BTN[variant]}`}
                    >
                      {secondaryLabel}
                    </a>
                  ) : null}
                </div>
              ) : null}
              {asString(props.metaLine).trim() ? (
                <p className={`mt-6 text-xs font-medium ${SUBTLE_META_TEXT[variant]}`}>
                  {props.metaLine}
                </p>
              ) : null}
            </div>
          </section>
        );
      }),
  },

  HeroMatteDarkPrompt: {
    render: (props) =>
      safeRender("HeroMatteDarkPrompt", () => {
        const presets = asArray<{ label?: string; query?: string }>(props.presets).map(
          (item) => ({
            label: asString(item?.label, "Preset"),
            query: asString(item?.query, item?.label || ""),
          }),
        );

        return (
          <section className={`${HERO_SURFACES["matte-dark"]} px-4 py-16 sm:px-6 sm:py-22 lg:px-8`}>
            <div className="mx-auto max-w-4xl text-center">
              {asString(props.eyebrow).trim() ? (
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#60A5FA]">
                  {props.eyebrow}
                </p>
              ) : null}
              <h1 className="mt-3 text-3xl font-bold tracking-[-0.02em] text-white sm:text-5xl sm:leading-[1.08]">
                {asString(props.heading, "Find the Right Tool in Seconds")}
              </h1>
              {asString(props.subheading).trim() ? (
                <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  {props.subheading}
                </p>
              ) : null}

              <MatteDarkPromptFormClient
                placeholder={asString(props.placeholder, "Describe a task, keyword, or audit...")}
                ctaLabel={asString(props.ctaLabel, "Search Tools")}
                targetHref={asString(props.targetHref, "/tools")}
                presets={presets}
              />
            </div>
          </section>
        );
      }),
  },

  HeroProductShowcase: {
    render: (props) =>
      safeRender("HeroProductShowcase", () => {
        const variant = pickSurface(props.variant, "crisp-light");
        const primaryLabel = asString(props.primaryCtaLabel).trim();
        const stats = asArray<{ value?: string; label?: string }>(props.stats).slice(0, 4);

        return (
          <section className={`${HERO_SURFACES[variant]} px-4 pt-14 pb-16 sm:px-6 sm:pt-20 lg:px-8`}>
            <div className="mx-auto max-w-6xl">
              <div className="max-w-3xl">
                {asString(props.eyebrow).trim() ? (
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#3B5BDB] dark:text-[#60A5FA]">
                    {props.eyebrow}
                  </p>
                ) : null}
                <h1 className="mt-3 text-3xl font-bold tracking-[-0.02em] sm:text-5xl sm:leading-[1.08]">
                  {asString(props.heading, "Structured Product Workspace")}
                </h1>
                {asString(props.subheading).trim() ? (
                  <p className={`mt-4 text-base leading-relaxed sm:text-lg ${HERO_SUBTEXT[variant]}`}>
                    {props.subheading}
                  </p>
                ) : null}
                {primaryLabel ? (
                  <div className="mt-7">
                    <a
                      href={safeHref(props.primaryCtaHref)}
                      className="inline-flex h-11 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-5 text-sm font-semibold text-white transition hover:bg-[#324EC2]"
                    >
                      <span>{primaryLabel}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </a>
                  </div>
                ) : null}
              </div>

              <div
                className={`mt-10 rounded-xl p-6 sm:p-8 ${ELEVATED_PANEL_SURFACES[variant]} ${CARD_BORDERS.hairline} ${CARD_SHADOWS.elevated}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4 dark:border-white/[0.08]">
                  <strong className="text-sm font-semibold sm:text-base">
                    {asString(props.showcaseTitle, "Live Benchmark Snapshot")}
                  </strong>
                  <span className="rounded-md bg-[#3B5BDB]/10 px-2.5 py-1 text-xs font-semibold text-[#3B5BDB] dark:text-[#7892FF]">
                    {asString(props.showcaseBadge, "Edge Ready")}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {stats.map((stat, idx) => (
                    <div
                      key={`${asString(stat?.label)}-${idx}`}
                      className="rounded-lg border border-slate-200/80 p-4 dark:border-white/[0.08]"
                    >
                      <div className="text-2xl font-bold tracking-tight tabular-nums">
                        {asString(stat?.value, "100%")}
                      </div>
                      <div className={`mt-1 text-xs ${SUBTLE_META_TEXT[variant]}`}>
                        {asString(stat?.label, "Metric")}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      }),
  },

  HeroMinimalTypographic: {
    render: (props) =>
      safeRender("HeroMinimalTypographic", () => {
        const variant = pickSurface(props.variant, "crisp-light");
        const isCentered = props.align === "center";
        const primaryLabel = asString(props.primaryCtaLabel).trim();

        return (
          <section className={`${HERO_SURFACES[variant]} px-4 py-14 sm:px-6 sm:py-18 lg:px-8`}>
            <div className={`mx-auto max-w-5xl ${isCentered ? "text-center" : "text-left"}`}>
              <h1
                className={`text-3xl font-bold tracking-[-0.02em] sm:text-5xl sm:leading-[1.08] ${
                  isCentered ? "mx-auto max-w-3xl" : "max-w-4xl"
                }`}
              >
                {asString(props.heading, "Focused Headline")}
              </h1>
              {asString(props.subheading).trim() ? (
                <p
                  className={`mt-4 text-base leading-relaxed sm:text-lg ${HERO_SUBTEXT[variant]} ${
                    isCentered ? "mx-auto max-w-2xl" : "max-w-2xl"
                  }`}
                >
                  {props.subheading}
                </p>
              ) : null}
              <div
                className={`mt-6 flex flex-wrap items-center gap-4 ${
                  isCentered ? "justify-center" : "justify-start"
                }`}
              >
                {primaryLabel ? (
                  <a
                    href={safeHref(props.primaryCtaHref)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-5 text-sm font-semibold text-white transition hover:bg-[#324EC2]"
                  >
                    <span>{primaryLabel}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </a>
                ) : null}
                {asString(props.metaNote).trim() ? (
                  <span className={`text-xs font-medium ${SUBTLE_META_TEXT[variant]}`}>
                    {props.metaNote}
                  </span>
                ) : null}
              </div>
            </div>
          </section>
        );
      }),
  },

  HeroSection: {
    render: (props) =>
      safeRender("HeroSection", () => {
        const variant = pickSurface(props.variant, "matte-dark");
        const isCentered = props.align === "center";
        const primaryLabel = asString(props.primaryCtaLabel).trim();
        const secondaryLabel = asString(props.secondaryCtaLabel).trim();

        return (
          <section
            className={`${HERO_SURFACES[variant]} px-4 py-16 sm:px-6 lg:px-8 lg:py-24`}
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
                  className={`mt-5 text-base leading-relaxed sm:text-lg ${HERO_SUBTEXT[variant]} ${isCentered ? "mx-auto max-w-2xl" : "max-w-2xl"}`}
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
                      className={`inline-flex h-11 items-center justify-center rounded-lg px-5 text-sm font-semibold transition ${SECONDARY_BTN[variant]}`}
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
};
