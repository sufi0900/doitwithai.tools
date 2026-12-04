"use client";

import React, { useCallback, useEffect, useId, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  MoveHorizontal,
  X,
} from "lucide-react";
import {
  CARD_BORDERS,
  CARD_SHADOWS,
  CARD_SURFACES,
  ELEVATED_PANEL_SURFACES,
  MUTED_TEXT,
  SECONDARY_BTN,
  SECTION_SURFACES,
  SUBTLE_META_TEXT,
  safeHref,
  type CardBorderVariant,
  type CardShadowVariant,
  type SurfaceVariant,
} from "../../tokens";

export interface GallerySlideItem {
  title: string;
  caption: string;
  tag?: string;
  imageUrl?: string;
  imageAlt?: string;
}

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

export function ImageGalleryCarouselClient({
  surface,
  border,
  shadow,
  heading,
  subheading,
  items,
}: {
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  heading: string;
  subheading: string;
  items: GallerySlideItem[];
}) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    loop: false,
    containScroll: "trimSnaps",
  });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(items.length > 1);
  const [snapCount, setSnapCount] = useState(Math.max(items.length, 1));

  const sync = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
    setSnapCount(Math.max(emblaApi.scrollSnapList().length, 1));
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    sync();
    emblaApi.on("select", sync);
    emblaApi.on("reInit", sync);
    return () => {
      emblaApi.off("select", sync);
      emblaApi.off("reInit", sync);
    };
  }, [emblaApi, sync]);

  const cardSurface =
    surface === "matte-dark"
      ? CARD_SURFACES["matte-dark"]
      : ELEVATED_PANEL_SURFACES[surface];

  return (
    <section
      className={`${SECTION_SURFACES[surface]} overflow-hidden px-4 py-14 sm:px-6 sm:py-16 lg:px-8`}
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {heading}
            </h2>
            {subheading ? (
              <p className={`mt-2.5 text-base leading-relaxed ${MUTED_TEXT[surface]}`}>
                {subheading}
              </p>
            ) : null}
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className={`mr-1 text-xs font-medium tabular-nums ${SUBTLE_META_TEXT[surface]}`}>
              {selectedIndex + 1} / {snapCount}
            </span>
            <button
              type="button"
              onClick={() => emblaApi?.scrollPrev()}
              disabled={!canPrev}
              aria-label="Previous gallery slide"
              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition disabled:opacity-40 ${
                surface === "matte-dark"
                  ? "border-white/15 bg-[#1B2029] text-slate-100 hover:bg-white/10"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-[#181C24] dark:text-slate-100 dark:hover:bg-white/10"
              }`}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => emblaApi?.scrollNext()}
              disabled={!canNext}
              aria-label="Next gallery slide"
              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition disabled:opacity-40 ${
                surface === "matte-dark"
                  ? "border-white/15 bg-[#1B2029] text-slate-100 hover:bg-white/10"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-[#181C24] dark:text-slate-100 dark:hover:bg-white/10"
              }`}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div ref={emblaRef} className="mt-8 overflow-hidden">
          <div className="-ml-4 flex">
            {items.map((item, idx) => {
              const validSrc = safeImageSrc(item.imageUrl);
              return (
                <div
                  key={`${item.title}-${idx}`}
                  className="min-w-0 flex-[0_0_100%] pl-4 md:flex-[0_0_50%] lg:flex-[0_0_33.3333%]"
                >
                  <article
                    className={`flex h-full flex-col overflow-hidden rounded-xl ${cardSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
                  >
                    {validSrc ? (
                      <div className="aspect-[16/10] w-full overflow-hidden border-b border-slate-200 dark:border-white/[0.08]">
                        <img
                          src={validSrc}
                          alt={item.imageAlt || item.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex aspect-[16/10] w-full flex-col justify-between border-b border-slate-200 bg-[#14171D] p-5 text-slate-100 dark:border-white/[0.08]">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#60A5FA]">
                          {item.tag || `Frame 0${idx + 1}`}
                        </span>
                        <div className="text-lg font-bold tracking-tight">
                          {item.title}
                        </div>
                      </div>
                    )}

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        {item.tag && validSrc ? (
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#3B5BDB] dark:text-[#7892FF]">
                            {item.tag}
                          </span>
                        ) : null}
                        <h3 className="mt-1 text-base font-semibold">
                          {item.title}
                        </h3>
                        <p className={`mt-2 text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
                          {item.caption}
                        </p>
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export function BeforeAfterSliderClient({
  surface,
  border,
  heading,
  subheading,
  beforeLabel,
  beforeTitle,
  beforeMetric,
  beforeDescription,
  afterLabel,
  afterTitle,
  afterMetric,
  afterDescription,
  initialPosition,
}: {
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
}) {
  const safeInitial = Math.min(Math.max(initialPosition || 50, 15), 85);
  const [splitPct, setSplitPct] = useState(safeInitial);
  const sliderId = useId();
  const panelSurface =
    surface === "matte-dark"
      ? CARD_SURFACES["matte-dark"]
      : ELEVATED_PANEL_SURFACES[surface];

  const afterFavor = splitPct >= 50;

  return (
    <section
      className={`${SECTION_SURFACES[surface]} px-4 py-14 sm:px-6 sm:py-16 lg:px-8`}
    >
      <div className="mx-auto max-w-5xl">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {heading}
          </h2>
          {subheading ? (
            <p className={`mt-2.5 text-base leading-relaxed ${MUTED_TEXT[surface]}`}>
              {subheading}
            </p>
          ) : null}
        </div>

        <div
          className={`mt-8 rounded-xl p-5 sm:p-7 ${panelSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS.soft}`}
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div
              className={`rounded-xl border p-5 transition ${
                !afterFavor
                  ? "border-slate-400 dark:border-white/30"
                  : "border-slate-200 opacity-85 dark:border-white/[0.08]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`text-xs font-semibold uppercase tracking-wider ${SUBTLE_META_TEXT[surface]}`}>
                  {beforeLabel}
                </span>
                <span className="text-base font-bold tabular-nums">
                  {beforeMetric}
                </span>
              </div>
              <h3 className="mt-2.5 text-base font-semibold">{beforeTitle}</h3>
              <p className={`mt-2 text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
                {beforeDescription}
              </p>
            </div>

            <div
              className={`rounded-xl border p-5 transition ${
                afterFavor
                  ? "border-[#3B5BDB] dark:border-[#4F6BFF]"
                  : "border-slate-200 opacity-85 dark:border-white/[0.08]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#3B5BDB] dark:text-[#7892FF]">
                  {afterLabel}
                </span>
                <span className="text-base font-bold text-[#3B5BDB] tabular-nums dark:text-[#7892FF]">
                  {afterMetric}
                </span>
              </div>
              <h3 className="mt-2.5 text-base font-semibold">{afterTitle}</h3>
              <p className={`mt-2 text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
                {afterDescription}
              </p>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-200 pt-5 dark:border-white/[0.08]">
            <div className="flex items-center justify-between gap-2 text-xs font-medium">
              <label
                htmlFor={sliderId}
                className="inline-flex items-center gap-1.5"
              >
                <MoveHorizontal className="h-3.5 w-3.5 text-[#3B5BDB] dark:text-[#7892FF]" aria-hidden />
                <span>Adjust Comparison Focus</span>
              </label>
              <span className="tabular-nums text-[#3B5BDB] dark:text-[#7892FF]">
                {splitPct}% {afterLabel}
              </span>
            </div>
            <input
              id={sliderId}
              type="range"
              min={10}
              max={90}
              value={splitPct}
              onChange={(e) => setSplitPct(Number(e.target.value))}
              className="mt-2.5 w-full accent-[#3B5BDB]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export interface ShowcaseTabItem {
  id: string;
  label: string;
  title: string;
  description: string;
  metricValue?: string;
  metricLabel?: string;
  bullets: Array<{ text: string }>;
  ctaLabel?: string;
  ctaHref?: string;
}

export function TabsShowcaseClient({
  surface,
  border,
  shadow,
  heading,
  subheading,
  tabs,
}: {
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  heading: string;
  subheading: string;
  tabs: ShowcaseTabItem[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const baseId = useId();

  const safeIndex = activeIndex < tabs.length ? activeIndex : 0;
  const activeTab = tabs[safeIndex] ?? tabs[0];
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
            {heading}
          </h2>
          {subheading ? (
            <p className={`mt-2.5 text-base leading-relaxed ${MUTED_TEXT[surface]}`}>
              {subheading}
            </p>
          ) : null}
        </div>

        <div
          role="tablist"
          aria-label={heading}
          className="mt-7 flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {tabs.map((tab, idx) => {
            const selected = idx === safeIndex;
            return (
              <button
                key={`${tab.id}-${idx}`}
                id={`${baseId}-tab-${idx}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`${baseId}-panel`}
                onClick={() => setActiveIndex(idx)}
                className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                  selected
                    ? "bg-[#3B5BDB] text-white"
                    : surface === "matte-dark"
                      ? "bg-white/[0.06] text-slate-300 hover:bg-white/[0.12]"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/[0.12]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab ? (
          <div
            id={`${baseId}-panel`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-${safeIndex}`}
            className={`mt-5 grid gap-6 rounded-xl p-6 sm:p-8 lg:grid-cols-12 ${panelSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
          >
            <div className="lg:col-span-7">
              <h3 className="text-xl font-bold tracking-tight">
                {activeTab.title}
              </h3>
              <p className={`mt-3 text-sm leading-relaxed sm:text-base ${MUTED_TEXT[surface]}`}>
                {activeTab.description}
              </p>

              {activeTab.ctaLabel ? (
                <div className="mt-6">
                  <a
                    href={safeHref(activeTab.ctaHref || "#")}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-4 text-sm font-semibold text-white transition hover:bg-[#324EC2]"
                  >
                    <span>{activeTab.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </a>
                </div>
              ) : null}
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-5 dark:border-white/[0.08] dark:bg-white/[0.03] lg:col-span-5">
              {activeTab.metricValue ? (
                <div className="mb-4 border-b border-slate-200 pb-4 dark:border-white/[0.08]">
                  <div className="text-2xl font-bold tracking-tight text-[#3B5BDB] tabular-nums dark:text-[#7892FF]">
                    {activeTab.metricValue}
                  </div>
                  <div className={`text-xs ${SUBTLE_META_TEXT[surface]}`}>
                    {activeTab.metricLabel || "Verified outcome"}
                  </div>
                </div>
              ) : null}
              <ul className="space-y-2.5 text-sm">
                {activeTab.bullets.map((b, bIdx) => (
                  <li key={bIdx} className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#3B5BDB] dark:text-[#60A5FA]"
                      aria-hidden
                    />
                    <span className={MUTED_TEXT[surface]}>{b.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function ModalDialogTriggerClient({
  surface,
  border,
  heading,
  description,
  triggerLabel,
  modalTitle,
  modalBody,
  modalPoints,
  ctaLabel,
  ctaHref,
}: {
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
}) {
  const [open, setOpen] = useState(false);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <section
      className={`${SECTION_SURFACES[surface]} px-4 py-12 sm:px-6 lg:px-8`}
    >
      <div
        className={`mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 rounded-xl p-6 sm:flex-row sm:items-center sm:p-8 ${ELEVATED_PANEL_SURFACES[surface]} ${CARD_BORDERS[border]} ${CARD_SHADOWS.soft}`}
      >
        <div className="max-w-2xl">
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
            {heading}
          </h2>
          {description ? (
            <p className={`mt-2 text-sm leading-relaxed sm:text-base ${MUTED_TEXT[surface]}`}>
              {description}
            </p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-[#3B5BDB] px-5 text-sm font-semibold text-white transition hover:bg-[#324EC2]"
        >
          {triggerLabel}
        </button>
      </div>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-white/15 dark:bg-[#14171D] dark:text-slate-100"
          >
            <div className="flex items-start justify-between gap-4">
              <h3 id={titleId} className="text-lg font-bold tracking-tight">
                {modalTitle}
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {modalBody ? (
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {modalBody}
              </p>
            ) : null}

            {modalPoints.length > 0 ? (
              <ul className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm dark:border-white/10">
                {modalPoints.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#3B5BDB] dark:text-[#60A5FA]"
                      aria-hidden
                    />
                    <span className="text-slate-700 dark:text-slate-200">
                      {point.text}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className={`inline-flex h-9 items-center rounded-lg px-4 text-xs font-semibold transition ${SECONDARY_BTN["crisp-light"]}`}
              >
                Close
              </button>
              {ctaLabel ? (
                <a
                  href={safeHref(ctaHref)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-4 text-xs font-semibold text-white transition hover:bg-[#324EC2]"
                >
                  <span>{ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </a>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export interface StatsRowSegment {
  id: string;
  label: string;
  stats: Array<{ value: string; label: string; note?: string }>;
}

export function InteractiveStatsRowClient({
  surface,
  border,
  heading,
  subheading,
  segments,
}: {
  surface: SurfaceVariant;
  border: CardBorderVariant;
  heading: string;
  subheading: string;
  segments: StatsRowSegment[];
}) {
  const [selectedSegmentIdx, setSelectedSegmentIdx] = useState(0);
  const current = segments[selectedSegmentIdx] ?? segments[0];
  const cardSurface =
    surface === "matte-dark"
      ? CARD_SURFACES["matte-dark"]
      : ELEVATED_PANEL_SURFACES[surface];

  return (
    <section
      className={`${SECTION_SURFACES[surface]} px-4 py-14 sm:px-6 sm:py-16 lg:px-8`}
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {heading}
            </h2>
            {subheading ? (
              <p className={`mt-2 text-base leading-relaxed ${MUTED_TEXT[surface]}`}>
                {subheading}
              </p>
            ) : null}
          </div>

          {segments.length > 1 ? (
            <div className="inline-flex rounded-lg border border-slate-200 p-1 dark:border-white/10">
              {segments.map((seg, idx) => (
                <button
                  key={`${seg.id}-${idx}`}
                  type="button"
                  onClick={() => setSelectedSegmentIdx(idx)}
                  className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                    idx === selectedSegmentIdx
                      ? "bg-[#3B5BDB] text-white"
                      : MUTED_TEXT[surface]
                  }`}
                >
                  {seg.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(current?.stats ?? []).map((stat, idx) => (
            <div
              key={`${stat.label}-${idx}`}
              className={`rounded-xl p-5 ${cardSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS.soft}`}
            >
              <div className="text-2xl font-bold tracking-tight text-[#3B5BDB] tabular-nums dark:text-[#7892FF] sm:text-3xl">
                {stat.value}
              </div>
              <div className="mt-1.5 text-sm font-semibold">{stat.label}</div>
              {stat.note ? (
                <div className={`mt-1 text-xs ${SUBTLE_META_TEXT[surface]}`}>
                  {stat.note}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
