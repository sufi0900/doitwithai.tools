"use client";

import React, { useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Printer } from "lucide-react";
import type { VectorCarouselSlideSpec } from "@/lib/studio/media-providers/types";

/**
 * Deterministic 1080×1350 (4:5) Enterprise Vector Carousel Renderer & Printable PDF Exporter.
 * Enforces LinkedIn Company Page 2027 visual discipline:
 *  - Exact sampled Brand DNA primary hex (70-80%)
 *  - Deep Anchor Backdrop (#0B1226)
 *  - Strictly ONE consistent translucent Deep Indigo Glass secondary surface across all pills, cards, swipe arrows & CTA
 *  - Identical circular -> swipe button on Slides 1..(N-1)
 *  - Single-focus CTA pill on Final Slide (zero stacked multi-button fake webpages)
 */
export function LinkedInVectorCarouselPreview({
  slides,
  brandHex,
  brandName,
  domainLabel,
  caBadgeText,
}: {
  slides: VectorCarouselSlideSpec[];
  brandHex: string;
  brandName: string;
  domainLabel: string;
  caBadgeText?: string | null;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  if (!slides || slides.length === 0) return null;

  const safeIndex = Math.min(activeIndex, slides.length - 1);
  const slide = slides[safeIndex]!;
  const isFinal = safeIndex === slides.length - 1 || slide.role === "cta";
  const primaryHex = /^#[0-9a-fA-F]{6}$/.test(brandHex) ? brandHex : "#5271FF";
  const total = slides.length;

  const handlePrintVectorPdf = () => {
    const win = window.open("", "_blank", "width=900,height=1100");
    if (!win) return;

    const escapeHtml = (s: string) =>
      s
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    const slideMarkup = slides
      .map((sl, idx) => {
        const finalSlide = idx === slides.length - 1 || sl.role === "cta";
        const counter = `${String(idx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
        return `
          <section class="slide">
            <div class="arch"></div>
            <div class="inner">
              <div class="top-row">
                ${sl.eyebrowPill ? `<span class="glass pill">${escapeHtml(sl.eyebrowPill)}</span>` : `<span></span>`}
                <span class="counter">${counter}</span>
              </div>
              <div class="center">
                ${sl.statCallout ? `<div class="stat-pill glass">${escapeHtml(sl.statCallout)}</div>` : ""}
                <h1 class="headline">${escapeHtml(sl.headline)}</h1>
                <p class="body-line">${escapeHtml(sl.bodyLine)}</p>
                ${sl.actionBar && !finalSlide ? `<div class="glass action-bar">${escapeHtml(sl.actionBar)}</div>` : ""}
                ${finalSlide ? `<div class="glass cta-pill">${escapeHtml(sl.ctaPillText || `Explore ${domainLabel} in the caption →`)}</div>` : ""}
              </div>
              <div class="bottom-row">
                <div class="source">
                  ${escapeHtml(
                    sl.sourceCitation ||
                      `${brandName} · ${domainLabel}${caBadgeText ? ` · ${caBadgeText}` : ""}`,
                  )}
                </div>
                ${
                  !finalSlide
                    ? `<div class="glass arrow-btn" aria-hidden="true">→</div>`
                    : `<div class="brand-tag">${escapeHtml(brandName)}</div>`
                }
              </div>
            </div>
          </section>
        `;
      })
      .join("\n");

    win.document.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(brandName)} — LinkedIn Vector Carousel (1080x1350)</title>
  <style>
    @page { size: 1080px 1350px; margin: 0; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    html, body { margin: 0; padding: 0; background: #0B1226; font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    .slide {
      position: relative;
      width: 1080px;
      height: 1350px;
      background: #0B1226;
      overflow: hidden;
      page-break-after: always;
      color: #FFFFFF;
    }
    .arch {
      position: absolute;
      inset: 34px;
      border-radius: 56px 56px 180px 56px;
      background: ${primaryHex};
    }
    .inner {
      position: relative;
      z-index: 2;
      height: 100%;
      padding: 88px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .glass {
      background: rgba(11, 18, 38, 0.56);
      border: 1.5px solid rgba(255, 255, 255, 0.28);
      color: #FFFFFF;
    }
    .top-row { display: flex; justify-content: space-between; align-items: center; }
    .pill {
      display: inline-block;
      padding: 12px 26px;
      border-radius: 999px;
      font-size: 24px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      white-space: nowrap;
    }
    .counter { font-size: 24px; font-weight: 700; opacity: 0.88; padding-right: 12px; }
    .center { display: flex; flex-direction: column; gap: 34px; }
    .stat-pill {
      align-self: flex-start;
      padding: 16px 34px;
      border-radius: 26px;
      font-size: 72px;
      font-weight: 900;
      letter-spacing: -0.03em;
      white-space: nowrap;
    }
    .headline {
      margin: 0;
      font-size: 82px;
      line-height: 1.05;
      font-weight: 900;
      letter-spacing: -0.035em;
    }
    .body-line {
      margin: 0;
      font-size: 40px;
      line-height: 1.32;
      font-weight: 500;
      color: rgba(255, 255, 255, 0.94);
    }
    .action-bar {
      padding: 26px 32px;
      border-radius: 24px;
      font-size: 30px;
      font-weight: 700;
      line-height: 1.3;
    }
    .cta-pill {
      align-self: flex-start;
      padding: 24px 40px;
      border-radius: 999px;
      font-size: 32px;
      font-weight: 800;
      white-space: nowrap;
    }
    .bottom-row { display: flex; justify-content: space-between; align-items: center; gap: 24px; }
    .source { font-size: 22px; font-weight: 600; opacity: 0.9; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .arrow-btn {
      width: 78px;
      height: 78px;
      border-radius: 999px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 36px;
      font-weight: 800;
      flex-shrink: 0;
    }
    .brand-tag { font-size: 24px; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase; opacity: 0.95; }
  </style>
</head>
<body>
  ${slideMarkup}
  <script>window.onload = function(){ setTimeout(function(){ window.print(); }, 250); };</script>
</body>
</html>`);
    win.document.close();
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5271FF] dark:text-[#9aabff]">
            Vector 4:5 PDF Deck ({total} slides · 1080×1350)
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Slide {safeIndex + 1} / {total}
          </span>
        </div>
        <button
          type="button"
          onClick={handlePrintVectorPdf}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#5271FF] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#415ce0]"
        >
          <Printer size={13} />
          Export Vector PDF (Save as PDF)
        </button>
      </div>

      {/* Live 4:5 Vector Slide Preview */}
      <div className="relative mx-auto aspect-[4/5] w-full max-w-[360px] overflow-hidden rounded-2xl bg-[#0B1226] p-3 shadow-lg">
        <div
          className="flex h-full w-full flex-col justify-between rounded-[24px] rounded-br-[64px] p-6 text-white"
          style={{ backgroundColor: primaryHex }}
        >
          <div className="flex items-center justify-between gap-2">
            {slide.eyebrowPill ? (
              <span className="inline-block truncate rounded-full border border-white/30 bg-[#0B1226]/55 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white">
                {slide.eyebrowPill}
              </span>
            ) : (
              <span />
            )}
            <span className="shrink-0 text-[11px] font-bold text-white/85">
              {String(safeIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
          </div>

          <div className="space-y-3">
            {slide.statCallout && (
              <div className="inline-block rounded-xl border border-white/30 bg-[#0B1226]/55 px-3.5 py-1.5 text-2xl font-black tracking-tight text-white">
                {slide.statCallout}
              </div>
            )}
            <h4 className="text-xl font-black leading-tight tracking-tight text-white">
              {slide.headline}
            </h4>
            <p className="text-xs leading-relaxed text-white/95">
              {slide.bodyLine}
            </p>
            {slide.actionBar && !isFinal && (
              <div className="rounded-xl border border-white/30 bg-[#0B1226]/55 px-3.5 py-2.5 text-[11px] font-semibold text-white">
                {slide.actionBar}
              </div>
            )}
            {isFinal && (
              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-[#0B1226]/60 px-4 py-2 text-xs font-bold text-white">
                <span>{slide.ctaPillText || `Open ${domainLabel} in caption`}</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 pt-2">
            <span className="truncate text-[10px] font-medium text-white/85">
              {slide.sourceCitation ||
                `${brandName} · ${domainLabel}${caBadgeText ? ` · ${caBadgeText}` : ""}`}
            </span>
            {!isFinal ? (
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/30 bg-[#0B1226]/55 text-white">
                <ArrowRight size={14} />
              </span>
            ) : (
              <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-white/90">
                {brandName}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Slide Navigation Dots & Arrows */}
      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
          disabled={safeIndex === 0}
          className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:border-[#5271FF] disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          aria-label="Previous slide"
        >
          <ChevronLeft size={14} />
        </button>
        <div className="flex items-center gap-1">
          {slides.map((sl, idx) => (
            <button
              key={sl.slideNumber}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`h-2 rounded-full transition-all ${
                idx === safeIndex
                  ? "w-5 bg-[#5271FF]"
                  : "w-2 bg-slate-300 hover:bg-slate-400 dark:bg-slate-700"
              }`}
              aria-label={`Slide ${idx + 1}`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => setActiveIndex((i) => Math.min(total - 1, i + 1))}
          disabled={safeIndex === total - 1}
          className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:border-[#5271FF] disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          aria-label="Next slide"
        >
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
