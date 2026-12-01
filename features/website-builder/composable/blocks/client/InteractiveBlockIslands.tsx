"use client";

import React, { useCallback, useEffect, useId, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronDown, ChevronLeft, ChevronRight, Search } from "lucide-react";
import {
  CARD_BORDERS,
  CARD_SHADOWS,
  CARD_SURFACES,
  ELEVATED_PANEL_SURFACES,
  MUTED_TEXT,
  SECTION_SURFACES,
  SUBTLE_META_TEXT,
  safeHref,
  type CardBorderVariant,
  type CardShadowVariant,
  type SurfaceVariant,
} from "../../tokens";

export interface TestimonialItem {
  quote: string;
  author: string;
  role?: string;
  company?: string;
  metric?: string;
}

export function EmblaTestimonialCarouselClient({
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
  items: TestimonialItem[];
}) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    loop: false,
    containScroll: "trimSnaps",
  });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(items.length > 1);
  const [snapCount, setSnapCount] = useState(Math.max(items.length, 1));

  const syncState = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
    setCanScrollPrev(emblaApi.canScrollPrev());
    setCanScrollNext(emblaApi.canScrollNext());
    setSnapCount(Math.max(emblaApi.scrollSnapList().length, 1));
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    syncState();
    emblaApi.on("select", syncState);
    emblaApi.on("reInit", syncState);
    return () => {
      emblaApi.off("select", syncState);
      emblaApi.off("reInit", syncState);
    };
  }, [emblaApi, syncState]);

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
            <span className={`mr-2 text-xs font-medium tabular-nums ${SUBTLE_META_TEXT[surface]}`}>
              {selectedIndex + 1} / {snapCount}
            </span>
            <button
              type="button"
              onClick={() => emblaApi?.scrollPrev()}
              disabled={!canScrollPrev}
              aria-label="Previous testimonials"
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
              disabled={!canScrollNext}
              aria-label="Next testimonials"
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
            {items.map((item, idx) => (
              <div
                key={`${item.author}-${idx}`}
                className="min-w-0 flex-[0_0_100%] pl-4 md:flex-[0_0_50%] lg:flex-[0_0_33.3333%]"
              >
                <article
                  className={`flex h-full flex-col justify-between rounded-xl p-6 ${cardSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
                >
                  <div>
                    {item.metric ? (
                      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#3B5BDB] tabular-nums dark:text-[#7892FF]">
                        {item.metric}
                      </p>
                    ) : null}
                    <blockquote className="text-sm leading-relaxed sm:text-[15px]">
                      &ldquo;{item.quote}&rdquo;
                    </blockquote>
                  </div>

                  <footer className="mt-5 border-t border-slate-200/80 pt-4 dark:border-white/[0.08]">
                    <div className="text-sm font-semibold">{item.author}</div>
                    {item.role || item.company ? (
                      <div className={`mt-0.5 text-xs ${SUBTLE_META_TEXT[surface]}`}>
                        {[item.role, item.company].filter(Boolean).join(" · ")}
                      </div>
                    ) : null}
                  </footer>
                </article>
              </div>
            ))}
          </div>
        </div>

        {snapCount > 1 ? (
          <div className="mt-5 flex items-center justify-center gap-1.5" role="tablist" aria-label="Testimonial slides">
            {Array.from({ length: snapCount }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Go to testimonial slide ${idx + 1}`}
                aria-selected={idx === selectedIndex}
                onClick={() => emblaApi?.scrollTo(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === selectedIndex
                    ? "w-6 bg-[#3B5BDB] dark:bg-[#4F6BFF]"
                    : "w-2 bg-slate-300 hover:bg-slate-400 dark:bg-white/20 dark:hover:bg-white/35"
                }`}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export interface FaqAccordionItem {
  question: string;
  answer: string;
}

export function FaqAccordionClient({
  surface,
  border,
  heading,
  subheading,
  defaultOpenFirst,
  items,
}: {
  surface: SurfaceVariant;
  border: CardBorderVariant;
  heading: string;
  subheading: string;
  defaultOpenFirst: boolean;
  items: FaqAccordionItem[];
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(
    defaultOpenFirst && items.length > 0 ? 0 : null,
  );
  const baseId = useId();

  return (
    <section
      className={`${SECTION_SURFACES[surface]} px-4 py-14 sm:px-6 sm:py-16 lg:px-8`}
    >
      <div className="mx-auto max-w-4xl">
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
          className={`mt-8 divide-y divide-slate-200 rounded-xl dark:divide-white/[0.08] ${ELEVATED_PANEL_SURFACES[surface]} ${CARD_BORDERS[border]}`}
        >
          {items.map((item, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `${baseId}-faq-panel-${idx}`;
            const buttonId = `${baseId}-faq-btn-${idx}`;

            return (
              <div key={`${item.question}-${idx}`} className="px-5 py-4 sm:px-6">
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left text-sm font-semibold sm:text-base"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#3B5BDB] dark:text-[#60A5FA]" : SUBTLE_META_TEXT[surface]
                      }`}
                      aria-hidden
                    />
                  </button>
                </h3>
                {isOpen ? (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className={`mt-3 text-sm leading-relaxed sm:text-[15px] ${MUTED_TEXT[surface]}`}
                  >
                    {item.answer}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function MatteDarkPromptFormClient({
  placeholder,
  ctaLabel,
  targetHref,
  presets,
}: {
  placeholder: string;
  ctaLabel: string;
  targetHref: string;
  presets: Array<{ label: string; query: string }>;
}) {
  const [query, setQuery] = useState("");
  const inputId = useId();
  const cleanTarget = safeHref(targetHref);

  const navigateWithQuery = (rawQuery: string) => {
    const trimmed = rawQuery.trim();
    const separator = cleanTarget.includes("?") ? "&" : "?";
    const destination =
      trimmed && cleanTarget !== "#"
        ? `${cleanTarget}${separator}q=${encodeURIComponent(trimmed)}`
        : cleanTarget;

    if (destination !== "#" && typeof window !== "undefined") {
      window.location.assign(destination);
    }
  };

  return (
    <div className="mx-auto mt-8 max-w-2xl">
      <form
        action={cleanTarget === "#" ? undefined : cleanTarget}
        method="GET"
        onSubmit={(e) => {
          e.preventDefault();
          navigateWithQuery(query);
        }}
        className="flex flex-col gap-2 rounded-xl border border-white/12 bg-[#1A1F29] p-2 sm:flex-row sm:items-center"
      >
        <label htmlFor={inputId} className="sr-only">
          {placeholder}
        </label>
        <div className="flex min-w-0 flex-1 items-center gap-2.5 px-2.5">
          <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
          <input
            id={inputId}
            name="q"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="h-10 w-full bg-transparent text-sm text-white placeholder:text-slate-400 outline-none"
          />
        </div>
        <button
          type="submit"
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-[#3B5BDB] px-5 text-sm font-semibold text-white transition hover:bg-[#324EC2]"
        >
          {ctaLabel}
        </button>
      </form>

      {presets.length > 0 ? (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          {presets.slice(0, 4).map((preset, idx) => (
            <button
              key={`${preset.label}-${idx}`}
              type="button"
              onClick={() => {
                setQuery(preset.query);
                navigateWithQuery(preset.query);
              }}
              className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-slate-300 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
            >
              {preset.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
