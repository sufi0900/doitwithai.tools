"use client";

import React, { useEffect, useState } from "react";
import {
  CaseStudyAssetSlot,
  getCaseStudyAssetUrl,
} from "@/lib/case-studies/registry";

interface CaseStudyFigureProps {
  slug: string;
  slot: CaseStudyAssetSlot;
  figureNumber: number;
}

export function CaseStudyFigure({
  slug,
  slot,
  figureNumber,
}: CaseStudyFigureProps) {
  const imageUrl = getCaseStudyAssetUrl(slug, slot.filename);
  const [imgFailed, setImgFailed] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        setZoom(1);
      } else if (e.key === "+" || e.key === "=") {
        setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))));
      } else if (e.key === "-") {
        setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))));
      } else if (e.key === "0") {
        setZoom(1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const openModal = () => {
    setZoom(1);
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
    setZoom(1);
  };

  return (
    <>
      <figure className="my-10 w-full overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-50 shadow-md transition-shadow hover:shadow-lg dark:border-slate-800 dark:bg-[#111827]">
        {imageUrl && !imgFailed ? (
          <div className="group relative bg-white dark:bg-[#0B1120]">
            <button
              type="button"
              onClick={openModal}
              aria-label={`Expand Figure ${figureNumber}: ${slot.title}`}
              className="block w-full cursor-zoom-in text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5271FF]"
            >
              <img
                src={imageUrl}
                alt={slot.title}
                loading="lazy"
                onError={() => setImgFailed(true)}
                className="block h-auto w-full object-contain transition-transform duration-200 group-hover:scale-[1.005]"
              />
              <span className="pointer-events-none absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-slate-900/80 px-3 py-1.5 text-xs font-semibold text-white opacity-0 shadow-sm backdrop-blur-sm transition-opacity duration-150 group-hover:opacity-100">
                <svg
                  className="h-3.5 w-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-1.35zM10.5 7.5v6m-3-3h6"
                  />
                </svg>
                Click to expand
              </span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center border-b border-dashed border-slate-300 bg-gradient-to-br from-slate-50 via-white to-blue-50/50 px-6 py-12 text-center dark:border-slate-700 dark:from-[#0F1523] dark:via-[#111827] dark:to-[#131C31]">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-xs font-semibold text-[#5271FF] dark:border-[#5271FF]/40 dark:bg-[#5271FF]/15 dark:text-[#8198FF]">
              <span>Figure {figureNumber}</span>
              <span aria-hidden="true">•</span>
              <span>{slot.aspectHint}</span>
            </div>
            <p className="max-w-xl text-base font-semibold text-slate-900 dark:text-white">
              {slot.title}
            </p>
            <p className="mt-2 max-w-lg text-sm text-slate-600 dark:text-slate-400">
              {slot.annotationPlan}
            </p>
            <div className="mt-4 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-700 dark:border-slate-700 dark:bg-[#0B1120] dark:text-slate-300">
              R2 Asset Filename: {slot.filename}
            </div>
          </div>
        )}
        <figcaption className="flex items-start gap-2.5 border-t border-slate-200/80 px-5 py-4 text-sm leading-relaxed text-slate-600 dark:border-slate-800/80 dark:text-slate-400">
          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#5271FF]/15 text-xs font-bold text-[#5271FF] dark:bg-[#5271FF]/20 dark:text-[#8198FF]">
            i
          </span>
          <span>
            <span className="font-semibold text-slate-900 dark:text-slate-200">
              Figure {figureNumber}:
            </span>{" "}
            {slot.caption}
          </span>
        </figcaption>
      </figure>

      {/* Fullscreen Lightbox Modal with Zoom Controls */}
      {isOpen && imageUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Figure ${figureNumber}: ${slot.title}`}
          onClick={closeModal}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 p-4 backdrop-blur-sm sm:p-8"
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close expanded image"
            className="fixed top-5 right-5 z-50 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-slate-900/90 text-white shadow-lg transition-colors hover:bg-slate-800"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>

          {/* Scrollable Zoom Viewport */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[84vh] max-w-[94vw] overflow-auto rounded-xl bg-white shadow-2xl"
          >
            <img
              src={imageUrl}
              alt={slot.title}
              style={{
                width: `${zoom * 100}%`,
                maxWidth: zoom === 1 ? "92vw" : "none",
                maxHeight: zoom === 1 ? "82vh" : "none",
              }}
              className="block h-auto object-contain transition-[width] duration-150"
            />
          </div>

          {/* Floating Bottom Zoom Controls (- / reset / +) */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-slate-900/90 px-4 py-2 text-white shadow-xl backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() =>
                setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))
              }
              disabled={zoom <= 1}
              aria-label="Zoom out"
              className="flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold transition-colors hover:bg-white/10 disabled:opacity-40"
            >
              −
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              aria-label="Reset zoom"
              className="flex h-8 items-center justify-center rounded-full px-2.5 text-xs font-semibold tabular-nums transition-colors hover:bg-white/10"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() =>
                setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))
              }
              disabled={zoom >= 2.5}
              aria-label="Zoom in"
              className="flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold transition-colors hover:bg-white/10 disabled:opacity-40"
            >
              +
            </button>
          </div>
        </div>
      )}
    </>
  );
}
