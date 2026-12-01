import React, { type ReactElement } from "react";
import { ArrowRight, Check } from "lucide-react";
import {
  CARD_BORDERS,
  CARD_SHADOWS,
  CARD_SURFACES,
  CTA_VARIANTS,
  ELEVATED_PANEL_SURFACES,
  GRID_COLS_2_3_4,
  MUTED_TEXT,
  SECONDARY_BTN,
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
  safeHref,
  safeRender,
  type CardBorderVariant,
  type CardShadowVariant,
  type IconKey,
  type SurfaceVariant,
} from "../tokens";
import {
  EmblaTestimonialCarouselClient,
  FaqAccordionClient,
} from "./client/InteractiveBlockIslands";

export interface FeatureBentoGridProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  heading: string;
  subheading: string;
  leadBadge: string;
  leadTitle: string;
  leadDescription: string;
  leadMetric: string;
  items: Array<{
    icon?: IconKey;
    badge?: string;
    title: string;
    description: string;
  }>;
}

export interface IconCardGridProps {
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
    ctaLabel?: string;
  }>;
}

export interface PricingTierTableProps {
  id?: string;
  surface: SurfaceVariant;
  heading: string;
  subheading: string;
  tiers: Array<{
    name: string;
    price: string;
    period: string;
    description: string;
    badge?: string;
    highlighted?: boolean;
    ctaLabel: string;
    ctaHref: string;
    features: Array<{ text: string }>;
  }>;
}

export interface TestimonialCarouselProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  heading: string;
  subheading: string;
  items: Array<{
    quote: string;
    author: string;
    role?: string;
    company?: string;
    metric?: string;
  }>;
}

export interface LogoCloudProps {
  id?: string;
  surface: SurfaceVariant;
  variant: "row" | "grid";
  heading: string;
  logos: Array<{ name: string; category?: string }>;
}

export interface ComparisonTableProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  heading: string;
  subheading: string;
  primaryColumnLabel: string;
  secondaryColumnLabel: string;
  rows: Array<{
    feature: string;
    primaryValue: string;
    secondaryValue: string;
  }>;
}

export interface TimelineStepsProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  layout: "horizontal" | "vertical";
  heading: string;
  subheading: string;
  steps: Array<{
    stepNumber: string;
    title: string;
    description: string;
    duration?: string;
  }>;
}

export interface FaqAccordionProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  heading: string;
  subheading: string;
  defaultOpenFirst: boolean;
  items: Array<{ question: string; answer: string }>;
}

export interface RichTextArticleProps {
  id?: string;
  surface: SurfaceVariant;
  width: "editorial" | "wide";
  eyebrow: string;
  heading: string;
  lead: string;
  body: string;
  calloutTitle: string;
  calloutBody: string;
}

export interface CtaBannerProps {
  id?: string;
  variant: "cobalt" | "matte-dark" | "crisp-light";
  heading: string;
  description: string;
  buttonLabel: string;
  buttonHref: string;
}

export interface FeatureGridProps {
  id?: string;
  columns: 2 | 3;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  heading: string;
  subheading: string;
  items: Array<{ badge?: string; title: string; description: string }>;
}

export interface RichTextBlockProps {
  id?: string;
  width: "narrow" | "wide";
  surface: SurfaceVariant;
  heading: string;
  body: string;
}

export type MarketingBlockComponents = {
  FeatureBentoGrid: FeatureBentoGridProps;
  IconCardGrid: IconCardGridProps;
  PricingTierTable: PricingTierTableProps;
  TestimonialCarousel: TestimonialCarouselProps;
  LogoCloud: LogoCloudProps;
  ComparisonTable: ComparisonTableProps;
  TimelineSteps: TimelineStepsProps;
  FaqAccordion: FaqAccordionProps;
  RichTextArticle: RichTextArticleProps;
  CtaBanner: CtaBannerProps;
  FeatureGrid: FeatureGridProps;
  RichTextBlock: RichTextBlockProps;
};

export const marketingRenderComponents: {
  [K in keyof MarketingBlockComponents]: {
    render: (props: MarketingBlockComponents[K]) => ReactElement;
  };
} = {
  FeatureBentoGrid: {
    render: (props) =>
      safeRender("FeatureBentoGrid", () => {
        const surface = pickSurface(props.surface, "crisp-light");
        const border = pickBorder(props.border, "hairline");
        const shadow = pickShadow(props.shadow, "soft");
        const items = asArray<FeatureBentoGridProps["items"][number]>(props.items).slice(0, 5);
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
                  {asString(props.heading, "Core Capabilities")}
                </h2>
                {asString(props.subheading).trim() ? (
                  <p className={`mt-2.5 text-base leading-relaxed ${MUTED_TEXT[surface]}`}>
                    {props.subheading}
                  </p>
                ) : null}
              </div>

              <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
                <article
                  className={`flex flex-col justify-between rounded-xl p-6 lg:col-span-2 ${cardSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#3B5BDB] dark:text-[#7892FF]">
                        {asString(props.leadBadge, "Flagship Architecture")}
                      </span>
                      {asString(props.leadMetric).trim() ? (
                        <span className="rounded-md bg-[#3B5BDB]/10 px-2.5 py-1 text-xs font-semibold text-[#3B5BDB] tabular-nums dark:text-[#7892FF]">
                          {props.leadMetric}
                        </span>
                      ) : null}
                    </div>
                    <h3 className="mt-3 text-xl font-bold tracking-tight">
                      {asString(props.leadTitle, "Structured Sections Over Brittle Templates")}
                    </h3>
                    <p className={`mt-2.5 max-w-2xl text-sm leading-relaxed sm:text-base ${MUTED_TEXT[surface]}`}>
                      {asString(
                        props.leadDescription,
                        "Compose responsive pages with discrete surface tokens, isolated error boundaries, and zero manual CSS cleanup.",
                      )}
                    </p>
                  </div>
                </article>

                {items.map((item, idx) => (
                  <article
                    key={`${asString(item?.title, "bento")}-${idx}`}
                    className={`rounded-xl p-6 ${cardSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
                  >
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
                      {asString(item?.title, `Capability ${idx + 1}`)}
                    </h3>
                    <p className={`mt-2 text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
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

  IconCardGrid: {
    render: (props) =>
      safeRender("IconCardGrid", () => {
        const surface = pickSurface(props.surface, "crisp-light");
        const border = pickBorder(props.border, "hairline");
        const shadow = pickShadow(props.shadow, "soft");
        const columns = pickColumns(props.columns, 3);
        const items = asArray<IconCardGridProps["items"][number]>(props.items);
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
                  {asString(props.heading, "Focused Workflows")}
                </h2>
                {asString(props.subheading).trim() ? (
                  <p className={`mt-2.5 text-base leading-relaxed ${MUTED_TEXT[surface]}`}>
                    {props.subheading}
                  </p>
                ) : null}
              </div>

              <div className={`mt-8 grid gap-4 ${GRID_COLS_2_3_4[columns]}`}>
                {items.map((item, idx) => {
                  const ctaLabel = asString(item?.ctaLabel).trim();
                  const href = asString(item?.href).trim();
                  return (
                    <article
                      key={`${asString(item?.title, "icon-card")}-${idx}`}
                      className={`flex flex-col justify-between rounded-xl p-5 ${cardSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
                    >
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#3B5BDB]/10 text-[#3B5BDB] dark:bg-[#4F6BFF]/15 dark:text-[#7892FF]">
                            {renderLucideIcon(item?.icon, "h-4 w-4")}
                          </span>
                          <h3 className="text-base font-semibold">
                            {asString(item?.title, `Workflow ${idx + 1}`)}
                          </h3>
                        </div>
                        <p className={`mt-3 line-clamp-2 text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
                          {asString(item?.description)}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs dark:border-white/[0.08]">
                        <span className={SUBTLE_META_TEXT[surface]}>
                          {asString(item?.badge, "Modular Block")}
                        </span>
                        {href ? (
                          <a
                            href={safeHref(href)}
                            className="inline-flex items-center gap-1 font-medium text-[#3B5BDB] hover:underline dark:text-[#7892FF]"
                          >
                            <span>{ctaLabel || "Open"}</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                          </a>
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        );
      }),
  },

  PricingTierTable: {
    render: (props) =>
      safeRender("PricingTierTable", () => {
        const surface = pickSurface(props.surface, "crisp-light");
        const tiers = asArray<PricingTierTableProps["tiers"][number]>(props.tiers).slice(0, 4);
        const firstHighlightedIdx = tiers.findIndex((tier) => Boolean(tier?.highlighted));
        const colsClass =
          tiers.length === 2 ? GRID_COLS_2_3_4[2] : GRID_COLS_2_3_4[3];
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
                  {asString(props.heading, "Transparent Pricing")}
                </h2>
                {asString(props.subheading).trim() ? (
                  <p className={`mt-2.5 text-base leading-relaxed ${MUTED_TEXT[surface]}`}>
                    {props.subheading}
                  </p>
                ) : null}
              </div>

              <div className={`mt-8 grid gap-5 ${colsClass}`}>
                {tiers.map((tier, idx) => {
                  const isPrimaryHighlight =
                    firstHighlightedIdx >= 0 ? idx === firstHighlightedIdx : false;
                  const tierFeatures = asArray<{ text?: string }>(tier?.features);

                  return (
                    <article
                      key={`${asString(tier?.name, "tier")}-${idx}`}
                      className={`flex flex-col justify-between rounded-xl p-6 ${cardSurface} ${
                        isPrimaryHighlight
                          ? "border-2 border-[#3B5BDB] shadow-lg dark:border-[#4F6BFF]"
                          : `${CARD_BORDERS.hairline} ${CARD_SHADOWS.soft}`
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-lg font-bold">
                            {asString(tier?.name, `Plan ${idx + 1}`)}
                          </h3>
                          {asString(tier?.badge).trim() ? (
                            <span
                              className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                                isPrimaryHighlight
                                  ? "bg-[#3B5BDB] text-white"
                                  : "bg-slate-200/70 text-slate-700 dark:bg-white/10 dark:text-slate-200"
                              }`}
                            >
                              {tier.badge}
                            </span>
                          ) : null}
                        </div>

                        <div className="mt-4 flex items-baseline gap-1.5">
                          <span className="text-3xl font-bold tracking-tight tabular-nums">
                            {asString(tier?.price, "$0")}
                          </span>
                          {asString(tier?.period).trim() ? (
                            <span className={`text-xs ${SUBTLE_META_TEXT[surface]}`}>
                              {tier.period}
                            </span>
                          ) : null}
                        </div>

                        {asString(tier?.description).trim() ? (
                          <p className={`mt-2.5 text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
                            {tier.description}
                          </p>
                        ) : null}

                        <ul className="mt-5 space-y-2.5 border-t border-slate-200/80 pt-5 text-sm dark:border-white/[0.08]">
                          {tierFeatures.map((feat, fIdx) => (
                            <li key={fIdx} className="flex items-start gap-2">
                              <Check
                                className="mt-0.5 h-4 w-4 shrink-0 text-[#3B5BDB] dark:text-[#60A5FA]"
                                aria-hidden
                              />
                              <span className={MUTED_TEXT[surface]}>
                                {asString(feat?.text, "Included feature")}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-6">
                        <a
                          href={safeHref(tier?.ctaHref)}
                          className={`inline-flex h-10 w-full items-center justify-center rounded-lg px-4 text-sm font-semibold transition ${
                            isPrimaryHighlight
                              ? "bg-[#3B5BDB] text-white hover:bg-[#324EC2]"
                              : SECONDARY_BTN[surface]
                          }`}
                        >
                          {asString(tier?.ctaLabel, "Select Plan")}
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        );
      }),
  },

  TestimonialCarousel: {
    render: (props) =>
      safeRender("TestimonialCarousel", () => {
        const surface = pickSurface(props.surface, "crisp-light");
        const border = pickBorder(props.border, "hairline");
        const shadow = pickShadow(props.shadow, "soft");
        const items = asArray<TestimonialCarouselProps["items"][number]>(props.items).map(
          (item) => ({
            quote: asString(item?.quote, "Clean execution and measurable speed."),
            author: asString(item?.author, "Editorial Lead"),
            role: asString(item?.role),
            company: asString(item?.company),
            metric: asString(item?.metric),
          }),
        );

        return (
          <EmblaTestimonialCarouselClient
            surface={surface}
            border={border}
            shadow={shadow}
            heading={asString(props.heading, "What Teams Ship Faster")}
            subheading={asString(props.subheading)}
            items={items}
          />
        );
      }),
  },

  LogoCloud: {
    render: (props) =>
      safeRender("LogoCloud", () => {
        const surface = pickSurface(props.surface, "crisp-light");
        const isGrid = props.variant === "grid";
        const logos = asArray<{ name?: string; category?: string }>(props.logos);

        return (
          <section
            className={`${SECTION_SURFACES[surface]} px-4 py-10 sm:px-6 sm:py-12 lg:px-8`}
          >
            <div className="mx-auto max-w-6xl">
              {asString(props.heading).trim() ? (
                <p className={`text-center text-xs font-semibold uppercase tracking-[0.14em] ${SUBTLE_META_TEXT[surface]}`}>
                  {props.heading}
                </p>
              ) : null}

              <div
                className={`mt-6 ${
                  isGrid
                    ? "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
                    : "flex flex-wrap items-center justify-center gap-x-8 gap-y-4"
                }`}
              >
                {logos.map((logo, idx) => (
                  <div
                    key={`${asString(logo?.name, "logo")}-${idx}`}
                    className={
                      isGrid
                        ? `rounded-xl border border-slate-200/80 px-4 py-3 text-center dark:border-white/[0.08] ${ELEVATED_PANEL_SURFACES[surface]}`
                        : "text-center"
                    }
                  >
                    <div className="text-sm font-bold tracking-tight opacity-85">
                      {asString(logo?.name, `Partner ${idx + 1}`)}
                    </div>
                    {asString(logo?.category).trim() ? (
                      <div className={`text-[11px] ${SUBTLE_META_TEXT[surface]}`}>
                        {logo.category}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      }),
  },

  ComparisonTable: {
    render: (props) =>
      safeRender("ComparisonTable", () => {
        const surface = pickSurface(props.surface, "crisp-light");
        const border = pickBorder(props.border, "hairline");
        const rows = asArray<ComparisonTableProps["rows"][number]>(props.rows);
        const panelSurface =
          surface === "matte-dark"
            ? CARD_SURFACES["matte-dark"]
            : ELEVATED_PANEL_SURFACES[surface];

        return (
          <section
            className={`${SECTION_SURFACES[surface]} px-4 py-14 sm:px-6 sm:py-16 lg:px-8`}
          >
            <div className="mx-auto max-w-5xl">
              <div className="max-w-2xl">
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  {asString(props.heading, "Side-by-Side Comparison")}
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
                        Capability
                      </th>
                      <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#3B5BDB] dark:text-[#7892FF]">
                        {asString(props.primaryColumnLabel, "Composable Engine")}
                      </th>
                      <th className={`px-5 py-3.5 text-xs font-semibold uppercase tracking-wider ${SUBTLE_META_TEXT[surface]}`}>
                        {asString(props.secondaryColumnLabel, "Manual Raw Code")}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-white/[0.08]">
                    {rows.map((row, idx) => (
                      <tr key={`${asString(row?.feature, "row")}-${idx}`}>
                        <td className="px-5 py-3.5 font-medium">
                          {asString(row?.feature, `Row ${idx + 1}`)}
                        </td>
                        <td className="px-5 py-3.5 font-semibold">
                          {asString(row?.primaryValue, "Included")}
                        </td>
                        <td className={`px-5 py-3.5 ${MUTED_TEXT[surface]}`}>
                          {asString(row?.secondaryValue, "Manual setup")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        );
      }),
  },

  TimelineSteps: {
    render: (props) =>
      safeRender("TimelineSteps", () => {
        const surface = pickSurface(props.surface, "crisp-light");
        const border = pickBorder(props.border, "hairline");
        const isVertical = props.layout === "vertical";
        const steps = asArray<TimelineStepsProps["steps"][number]>(props.steps);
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
                  {asString(props.heading, "Step-by-Step Workflow")}
                </h2>
                {asString(props.subheading).trim() ? (
                  <p className={`mt-2.5 text-base leading-relaxed ${MUTED_TEXT[surface]}`}>
                    {props.subheading}
                  </p>
                ) : null}
              </div>

              <div
                className={`mt-8 ${
                  isVertical
                    ? "space-y-4"
                    : "grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4"
                }`}
              >
                {steps.map((step, idx) => (
                  <div
                    key={`${asString(step?.title, "step")}-${idx}`}
                    className={`rounded-xl p-5 ${cardSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS.soft}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-7 items-center rounded-md bg-[#3B5BDB]/10 px-2.5 text-xs font-bold text-[#3B5BDB] tabular-nums dark:text-[#7892FF]">
                        {asString(step?.stepNumber, `0${idx + 1}`)}
                      </span>
                      {asString(step?.duration).trim() ? (
                        <span className={`text-xs ${SUBTLE_META_TEXT[surface]}`}>
                          {step.duration}
                        </span>
                      ) : null}
                    </div>
                    <h3 className="mt-3.5 text-base font-semibold">
                      {asString(step?.title, `Step ${idx + 1}`)}
                    </h3>
                    <p className={`mt-2 text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
                      {asString(step?.description)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      }),
  },

  FaqAccordion: {
    render: (props) =>
      safeRender("FaqAccordion", () => {
        const surface = pickSurface(props.surface, "crisp-light");
        const border = pickBorder(props.border, "hairline");
        const items = asArray<FaqAccordionProps["items"][number]>(props.items).map(
          (item) => ({
            question: asString(item?.question, "Frequently asked question"),
            answer: asString(item?.answer, "Clear answer copy."),
          }),
        );

        return (
          <FaqAccordionClient
            surface={surface}
            border={border}
            heading={asString(props.heading, "Frequently Asked Questions")}
            subheading={asString(props.subheading)}
            defaultOpenFirst={asBoolean(props.defaultOpenFirst, true)}
            items={items}
          />
        );
      }),
  },

  RichTextArticle: {
    render: (props) =>
      safeRender("RichTextArticle", () => {
        const surface = pickSurface(props.surface, "crisp-light");
        const widthClass =
          props.width === "wide" ? "max-w-4xl" : "max-w-[720px]";
        const paragraphs = asString(props.body)
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean);
        const calloutTitle = asString(props.calloutTitle).trim();
        const calloutBody = asString(props.calloutBody).trim();

        return (
          <section
            className={`${SECTION_SURFACES[surface]} px-4 py-14 sm:px-6 sm:py-16 lg:px-8`}
          >
            <article className={`mx-auto ${widthClass}`}>
              {asString(props.eyebrow).trim() ? (
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#3B5BDB] dark:text-[#60A5FA]">
                  {props.eyebrow}
                </p>
              ) : null}
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                {asString(props.heading, "Editorial Guide")}
              </h2>
              {asString(props.lead).trim() ? (
                <p className={`mt-4 text-lg leading-relaxed ${MUTED_TEXT[surface]}`}>
                  {props.lead}
                </p>
              ) : null}

              <div className="mt-6 space-y-4 text-base leading-[1.7] opacity-90">
                {paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              {calloutTitle || calloutBody ? (
                <aside
                  className={`mt-8 rounded-xl border-l-4 border-[#3B5BDB] p-5 ${CARD_SURFACES[surface]} border border-slate-200 dark:border-white/[0.08]`}
                >
                  {calloutTitle ? (
                    <h3 className="text-sm font-semibold">{calloutTitle}</h3>
                  ) : null}
                  {calloutBody ? (
                    <p className={`mt-1.5 text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
                      {calloutBody}
                    </p>
                  ) : null}
                </aside>
              ) : null}
            </article>
          </section>
        );
      }),
  },

  CtaBanner: {
    render: (props) =>
      safeRender("CtaBanner", () => {
        const variant =
          typeof props.variant === "string" && props.variant in CTA_VARIANTS
            ? (props.variant as keyof typeof CTA_VARIANTS)
            : "cobalt";
        const isLight = variant === "crisp-light";
        const buttonLabel = asString(props.buttonLabel).trim();

        return (
          <section className="px-4 py-12 sm:px-6 lg:px-8">
            <div
              className={`mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-2xl p-8 sm:flex-row sm:items-center sm:p-10 ${CTA_VARIANTS[variant]}`}
            >
              <div className="max-w-2xl">
                <h2 className="text-2xl font-bold tracking-tight">
                  {asString(props.heading, "Ready to publish your site?")}
                </h2>
                {asString(props.description).trim() ? (
                  <p
                    className={`mt-2 text-sm leading-relaxed sm:text-base ${isLight ? "opacity-80" : "text-white/85"}`}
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

  FeatureGrid: {
    render: (props) =>
      safeRender("FeatureGrid", () => {
        const surface = pickSurface(props.surface, "crisp-light");
        const border = pickBorder(props.border, "hairline");
        const shadow = pickShadow(props.shadow, "soft");
        const colsClass =
          props.columns === 2
            ? "grid-cols-1 md:grid-cols-2"
            : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";
        const items = asArray<FeatureGridProps["items"][number]>(props.items);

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
        const surface = pickSurface(props.surface, "crisp-light");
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
};
