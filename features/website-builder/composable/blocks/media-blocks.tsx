import React, { type ReactElement } from "react";
import { Clock, PlayCircle } from "lucide-react";
import { resolveSafeVideoEmbedUrl } from "../sanitize-html";
import {
  CARD_BORDERS,
  CARD_SHADOWS,
  ELEVATED_PANEL_SURFACES,
  MUTED_TEXT,
  SECTION_SURFACES,
  SUBTLE_META_TEXT,
  asArray,
  asString,
  pickBorder,
  pickShadow,
  pickSurface,
  safeRender,
  type CardBorderVariant,
  type CardShadowVariant,
  type SurfaceVariant,
} from "../tokens";
import {
  BeforeAfterSliderClient,
  ImageGalleryCarouselClient,
  InteractiveStatsRowClient,
  ModalDialogTriggerClient,
  TabsShowcaseClient,
} from "./client/InteractiveMediaIslands";

function asNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

export interface ImageGalleryCarouselProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  heading: string;
  subheading: string;
  items: Array<{
    title: string;
    caption: string;
    tag?: string;
    imageUrl?: string;
    imageAlt?: string;
  }>;
}

export interface BeforeAfterSliderProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  heading: string;
  subheading: string;
  beforeLabel: string;
  beforeTitle: string;
  beforeMetric: string;
  beforeDescription: string;
  afterLabel: string;
  afterTitle: string;
  afterMetric: string;
  afterDescription: string;
  initialPosition: number;
}

export interface VideoEmbedCardProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  heading: string;
  subheading: string;
  videoUrl: string;
  durationLabel: string;
  highlights: Array<{ text: string }>;
}

export interface TabsShowcaseProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  heading: string;
  subheading: string;
  tabs: Array<{
    id: string;
    label: string;
    title: string;
    description: string;
    metricValue?: string;
    metricLabel?: string;
    bullets: Array<{ text: string }>;
    ctaLabel?: string;
    ctaHref?: string;
  }>;
}

export interface ModalDialogTriggerProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  heading: string;
  description: string;
  triggerLabel: string;
  modalTitle: string;
  modalBody: string;
  modalPoints: Array<{ text: string }>;
  ctaLabel: string;
  ctaHref: string;
}

export interface InteractiveStatsRowProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  heading: string;
  subheading: string;
  segments: Array<{
    id: string;
    label: string;
    stats: Array<{ value: string; label: string; note?: string }>;
  }>;
}

export type MediaBlockComponents = {
  ImageGalleryCarousel: ImageGalleryCarouselProps;
  BeforeAfterSlider: BeforeAfterSliderProps;
  VideoEmbedCard: VideoEmbedCardProps;
  TabsShowcase: TabsShowcaseProps;
  ModalDialogTrigger: ModalDialogTriggerProps;
  InteractiveStatsRow: InteractiveStatsRowProps;
};

export const mediaRenderComponents: {
  [K in keyof MediaBlockComponents]: {
    render: (props: MediaBlockComponents[K]) => ReactElement;
  };
} = {
  ImageGalleryCarousel: {
    render: (props) =>
      safeRender("ImageGalleryCarousel", () => {
        const surface = pickSurface(props.surface, "crisp-light");
        const border = pickBorder(props.border, "hairline");
        const shadow = pickShadow(props.shadow, "soft");
        const rawItems = asArray<ImageGalleryCarouselProps["items"][number]>(
          props.items,
        );
        const items = (
          rawItems.length > 0
            ? rawItems
            : [
                {
                  tag: "Studio View",
                  title: "Visual Drag & Drop Canvas",
                  caption:
                    "Reorder sections cleanly while maintaining discrete Tailwind tokens.",
                },
                {
                  tag: "Edge RSC",
                  title: "Static-Cached Public Delivery",
                  caption:
                    "Visitors receive fast server-rendered markup on every page.",
                },
                {
                  tag: "SEO Tools",
                  title: "Direct Interactive Links",
                  caption:
                    "Connect tool directories straight into dedicated /tools/[slug] apps.",
                },
              ]
        ).map((item, idx) => ({
          title: asString(item?.title, `Showcase Slide ${idx + 1}`),
          caption: asString(
            item?.caption,
            "Structured visual frame ready for Light and Dark modes.",
          ),
          tag: asString(item?.tag),
          imageUrl: asString(item?.imageUrl),
          imageAlt: asString(item?.imageAlt),
        }));

        return (
          <ImageGalleryCarouselClient
            surface={surface}
            border={border}
            shadow={shadow}
            heading={asString(props.heading, "Visual Walkthrough Gallery")}
            subheading={asString(props.subheading)}
            items={items}
          />
        );
      }),
  },

  BeforeAfterSlider: {
    render: (props) =>
      safeRender("BeforeAfterSlider", () => (
        <BeforeAfterSliderClient
          surface={pickSurface(props.surface, "warm-paper")}
          border={pickBorder(props.border, "hairline")}
          heading={asString(props.heading, "Before & After Optimization")}
          subheading={asString(props.subheading)}
          beforeLabel={asString(props.beforeLabel, "Before")}
          beforeTitle={asString(props.beforeTitle, "Uncached Dynamic SSR")}
          beforeMetric={asString(props.beforeMetric, "122 ms CPU")}
          beforeDescription={asString(
            props.beforeDescription,
            "Root dynamic opt-ins trigger repeated server work on every public request.",
          )}
          afterLabel={asString(props.afterLabel, "After")}
          afterTitle={asString(props.afterTitle, "Edge-Cached Composable RSC")}
          afterMetric={asString(props.afterMetric, "< 5 ms CPU")}
          afterDescription={asString(
            props.afterDescription,
            "Deterministic Block AST streams clean static-cached HTML across edge nodes.",
          )}
          initialPosition={asNumber(props.initialPosition, 65)}
        />
      )),
  },

  VideoEmbedCard: {
    render: (props) =>
      safeRender("VideoEmbedCard", () => {
        const surface = pickSurface(props.surface, "crisp-light");
        const border = pickBorder(props.border, "hairline");
        const shadow = pickShadow(props.shadow, "soft");
        const safeVideo = resolveSafeVideoEmbedUrl(props.videoUrl);
        const highlights = asArray<{ text?: string }>(props.highlights);

        return (
          <section
            className={`${SECTION_SURFACES[surface]} px-4 py-14 sm:px-6 sm:py-16 lg:px-8`}
          >
            <div className="mx-auto max-w-5xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                    {asString(props.heading, "Product Walkthrough")}
                  </h2>
                  {asString(props.subheading).trim() ? (
                    <p className={`mt-2 text-base leading-relaxed ${MUTED_TEXT[surface]}`}>
                      {props.subheading}
                    </p>
                  ) : null}
                </div>
                {asString(props.durationLabel).trim() ? (
                  <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${SUBTLE_META_TEXT[surface]}`}>
                    <Clock className="h-3.5 w-3.5" aria-hidden />
                    {props.durationLabel}
                  </span>
                ) : null}
              </div>

              <div
                className={`mt-7 overflow-hidden rounded-xl ${ELEVATED_PANEL_SURFACES[surface]} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
              >
                {safeVideo ? (
                  <div className="aspect-video w-full bg-black">
                    <iframe
                      src={safeVideo.embedUrl}
                      title={asString(props.heading, `${safeVideo.provider} Video`)}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-video w-full flex-col items-center justify-center bg-[#14171D] px-6 text-center text-slate-100">
                    <PlayCircle className="h-12 w-12 text-[#60A5FA]" aria-hidden />
                    <div className="mt-3 text-base font-semibold">
                      {asString(props.heading, "Verified Video Walkthrough Frame")}
                    </div>
                    <p className="mt-1 max-w-md text-xs text-slate-400">
                      Paste a verified YouTube, Vimeo, or Loom URL in the inspector to render a responsive embed player.
                    </p>
                  </div>
                )}

                {highlights.length > 0 ? (
                  <div className="flex flex-wrap gap-4 border-t border-slate-200 px-5 py-3.5 text-xs dark:border-white/[0.08]">
                    {highlights.map((item, idx) => (
                      <span key={idx} className={MUTED_TEXT[surface]}>
                        &bull; {asString(item?.text, "Key timestamp")}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </section>
        );
      }),
  },

  TabsShowcase: {
    render: (props) =>
      safeRender("TabsShowcase", () => {
        const rawTabs = asArray<TabsShowcaseProps["tabs"][number]>(props.tabs);
        const tabs = (
          rawTabs.length > 0
            ? rawTabs
            : [
                {
                  id: "tab-seo",
                  label: "Technical SEO",
                  title: "28-Point Automated Page Inspection",
                  description:
                    "Audit heading hierarchy, canonical signals, and entity readiness inside one unified workspace.",
                  metricValue: "0–100",
                  metricLabel: "Weighted Audit Score",
                  bullets: [
                    { text: "Detects missing or duplicate H1–H3 structure" },
                    { text: "Exports prioritized action fixes" },
                  ],
                  ctaLabel: "Open SEO Analyzer",
                  ctaHref: "/tools/on-page-ai-seo-analyzer",
                },
                {
                  id: "tab-schema",
                  label: "JSON-LD Graph",
                  title: "Connected Entity Structured Data",
                  description:
                    "Generate validated Article, FAQPage, and SoftwareApplication JSON-LD without syntax typos.",
                  metricValue: "@graph",
                  metricLabel: "Google Rich Result Ready",
                  bullets: [
                    { text: "Validates required schema properties" },
                    { text: "1-click copy & snippet inspection" },
                  ],
                  ctaLabel: "Open Schema Generator",
                  ctaHref: "/tools/schema-markup-generator",
                },
              ]
        ).map((tab, idx) => ({
          id: asString(tab?.id, `tab-${idx + 1}`),
          label: asString(tab?.label, `Tab ${idx + 1}`),
          title: asString(tab?.title, `Workflow ${idx + 1}`),
          description: asString(tab?.description),
          metricValue: asString(tab?.metricValue),
          metricLabel: asString(tab?.metricLabel),
          bullets: asArray<{ text?: string }>(tab?.bullets).map((b) => ({
            text: asString(b?.text, "Verified step"),
          })),
          ctaLabel: asString(tab?.ctaLabel),
          ctaHref: asString(tab?.ctaHref),
        }));

        return (
          <TabsShowcaseClient
            surface={pickSurface(props.surface, "crisp-light")}
            border={pickBorder(props.border, "hairline")}
            shadow={pickShadow(props.shadow, "soft")}
            heading={asString(props.heading, "Explore Workflows by Task")}
            subheading={asString(props.subheading)}
            tabs={tabs}
          />
        );
      }),
  },

  ModalDialogTrigger: {
    render: (props) =>
      safeRender("ModalDialogTrigger", () => (
        <ModalDialogTriggerClient
          surface={pickSurface(props.surface, "crisp-light")}
          border={pickBorder(props.border, "hairline")}
          heading={asString(props.heading, "Need a Guided Breakdown?")}
          description={asString(
            props.description,
            "Open the summary sheet without leaving this page.",
          )}
          triggerLabel={asString(props.triggerLabel, "View Checklist Details")}
          modalTitle={asString(props.modalTitle, "Composable Architecture Summary")}
          modalBody={asString(
            props.modalBody,
            "Every block validates strictly before save and renders cleanly on Cloudflare Workers.",
          )}
          modalPoints={asArray<{ text?: string }>(props.modalPoints).map((p) => ({
            text: asString(p?.text, "Key safeguard"),
          }))}
          ctaLabel={asString(props.ctaLabel, "Explore Tools")}
          ctaHref={asString(props.ctaHref, "/tools")}
        />
      )),
  },

  InteractiveStatsRow: {
    render: (props) =>
      safeRender("InteractiveStatsRow", () => {
        const rawSegments = asArray<InteractiveStatsRowProps["segments"][number]>(
          props.segments,
        );
        const segments = (
          rawSegments.length > 0
            ? rawSegments
            : [
                {
                  id: "edge",
                  label: "Edge SSR",
                  stats: [
                    { value: "44", label: "Core Composable Blocks", note: "MIT / Apache-2.0 / ISC" },
                    { value: "< 5 ms", label: "Target Cached CPU", note: "Cloudflare Edge HIT" },
                    { value: "0", label: "Raw Eval Scripts", note: "Zero XSS surface" },
                    { value: "100%", label: "Mobile & Dark Ready", note: "WCAG AA tokens" },
                  ],
                },
                {
                  id: "tools",
                  label: "Tool Hub",
                  stats: [
                    { value: "126+", label: "Catalog Tools Linked", note: "Authentic routes" },
                    { value: "Platform", label: "Default API Mode", note: "Optional BYOK override" },
                    { value: "5", label: "Directory Card Variants", note: "Instant layout switch" },
                    { value: "1-Click", label: "Writer Sync Support", note: "AI Content Writer" },
                  ],
                },
              ]
        ).map((seg, idx) => ({
          id: asString(seg?.id, `seg-${idx + 1}`),
          label: asString(seg?.label, `View ${idx + 1}`),
          stats: asArray<{ value?: string; label?: string; note?: string }>(
            seg?.stats,
          ).map((s, sIdx) => ({
            value: asString(s?.value, "100%"),
            label: asString(s?.label, `Metric ${sIdx + 1}`),
            note: asString(s?.note),
          })),
        }));

        return (
          <InteractiveStatsRowClient
            surface={pickSurface(props.surface, "warm-paper")}
            border={pickBorder(props.border, "hairline")}
            heading={asString(props.heading, "Live Performance & Architecture Metrics")}
            subheading={asString(props.subheading)}
            segments={segments}
          />
        );
      }),
  },
};
