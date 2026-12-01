"use client";

import React, { useState } from "react";
import { Download, RotateCcw, Sparkles } from "lucide-react";
import type { WriterAiImageRecord } from "./types";

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    } else {
      current = test;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawRoundedPanel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke: string,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

/**
 * Flattens the Cloudflare AI backdrop + crisp HTML/SVG typography into a single
 * publish-ready 1200x630 PNG directly in the browser (zero server CPU cost).
 */
export async function exportHybridVisualToPngDataUrl(
  record: WriterAiImageRecord,
): Promise<string> {
  const width = 1200;
  const height = 630;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return record.imageDataUrl;

  const img = new Image();
  img.crossOrigin = "anonymous";
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("Could not load AI image for export."));
    img.src = record.imageDataUrl;
  });

  const scale = Math.max(width / img.width, height / img.height);
  const drawW = img.width * scale;
  const drawH = img.height * scale;
  ctx.drawImage(img, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);

  if (record.mode !== "editorial-photo" && record.overlay) {
    const overlay = record.overlay;
    const isComparison =
      record.mode === "hybrid-infographic" &&
      overlay.layout === "comparison" &&
      Boolean(overlay.comparison);
    const isSteps =
      record.mode === "hybrid-infographic" &&
      overlay.layout === "steps" &&
      overlay.points.length > 0;

    if (isComparison && overlay.comparison) {
      ctx.fillStyle = "rgba(11, 15, 25, 0.70)";
      ctx.fillRect(0, 0, width, height);

      let headerY = 66;
      if (overlay.eyebrow) {
        ctx.fillStyle = "#93C5FD";
        ctx.font = "700 16px Inter, system-ui, sans-serif";
        ctx.fillText(overlay.eyebrow.toUpperCase(), 56, headerY);
        headerY += 42;
      }

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 38px Inter, system-ui, sans-serif";
      const titleLines = wrapCanvasText(ctx, overlay.headline, width - 112, 2);
      for (const line of titleLines) {
        ctx.fillText(line, 56, headerY);
        headerY += 46;
      }

      const cardTop = Math.max(176, headerY + 14);
      const cardW = 524;
      const cardH = height - cardTop - 44;
      const cols = [
        {
          x: 56,
          data: overlay.comparison.left,
          fill: "rgba(15, 23, 42, 0.86)",
          stroke: "rgba(96, 165, 250, 0.45)",
          badgeColor: "#93C5FD",
        },
        {
          x: 620,
          data: overlay.comparison.right,
          fill: "rgba(28, 22, 16, 0.86)",
          stroke: "rgba(251, 191, 36, 0.45)",
          badgeColor: "#FCD34D",
        },
      ];

      for (const col of cols) {
        drawRoundedPanel(ctx, col.x, cardTop, cardW, cardH, 16, col.fill, col.stroke);
        let cy = cardTop + 40;
        if (col.data.badge) {
          ctx.fillStyle = col.badgeColor;
          ctx.font = "700 14px Inter, system-ui, sans-serif";
          ctx.fillText(col.data.badge.toUpperCase(), col.x + 28, cy);
          cy += 30;
        }
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "700 26px Inter, system-ui, sans-serif";
        ctx.fillText(col.data.title.slice(0, 34), col.x + 28, cy);
        cy += 42;

        ctx.fillStyle = "#E2E8F0";
        ctx.font = "500 18px Inter, system-ui, sans-serif";
        for (const pt of col.data.points.slice(0, 3)) {
          const lines = wrapCanvasText(ctx, `• ${pt}`, cardW - 56, 2);
          for (const pl of lines) {
            ctx.fillText(pl, col.x + 28, cy);
            cy += 26;
          }
          cy += 12;
        }
      }
      return canvas.toDataURL("image/png");
    }

    if (isSteps) {
      ctx.fillStyle = "rgba(11, 15, 25, 0.72)";
      ctx.fillRect(0, 0, width, height);

      let headerY = 74;
      if (overlay.eyebrow) {
        ctx.fillStyle = "#93C5FD";
        ctx.font = "700 16px Inter, system-ui, sans-serif";
        ctx.fillText(overlay.eyebrow.toUpperCase(), 56, headerY);
        headerY += 42;
      }
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 38px Inter, system-ui, sans-serif";
      for (const line of wrapCanvasText(ctx, overlay.headline, width - 112, 2)) {
        ctx.fillText(line, 56, headerY);
        headerY += 46;
      }

      const items = overlay.points.slice(0, 3);
      const cardW = 342;
      const gap = 30;
      const cardTop = Math.max(198, headerY + 18);
      const cardH = height - cardTop - 52;
      items.forEach((pt, idx) => {
        const x = 56 + idx * (cardW + gap);
        drawRoundedPanel(
          ctx,
          x,
          cardTop,
          cardW,
          cardH,
          16,
          "rgba(15, 23, 42, 0.85)",
          "rgba(148, 163, 184, 0.3)",
        );
        ctx.fillStyle = "#93C5FD";
        ctx.font = "700 22px Inter, system-ui, sans-serif";
        ctx.fillText(`0${idx + 1}`, x + 26, cardTop + 46);
        ctx.fillStyle = "#F1F5F9";
        ctx.font = "500 20px Inter, system-ui, sans-serif";
        let py = cardTop + 92;
        for (const pl of wrapCanvasText(ctx, pt, cardW - 52, 5)) {
          ctx.fillText(pl, x + 26, py);
          py += 30;
        }
      });
      return canvas.toDataURL("image/png");
    }

    const grad = ctx.createLinearGradient(0, 0, width * 0.88, 0);
    grad.addColorStop(0, "rgba(15, 17, 22, 0.92)");
    grad.addColorStop(0.6, "rgba(15, 17, 22, 0.76)");
    grad.addColorStop(1, "rgba(15, 17, 22, 0.18)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    let y = 88;
    if (overlay.eyebrow) {
      ctx.fillStyle = "#7892FF";
      ctx.font = "700 18px Inter, system-ui, sans-serif";
      ctx.fillText(overlay.eyebrow.toUpperCase(), 64, y);
      y += 44;
    }

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 44px Inter, system-ui, sans-serif";
    const titleLines = wrapCanvasText(ctx, overlay.headline, 680, 3);
    for (const line of titleLines) {
      ctx.fillText(line, 64, y);
      y += 54;
    }

    if (overlay.subheading && record.mode === "featured-banner") {
      y += 10;
      ctx.fillStyle = "#CBD5E1";
      ctx.font = "400 22px Inter, system-ui, sans-serif";
      const subLines = wrapCanvasText(ctx, overlay.subheading, 640, 3);
      for (const line of subLines) {
        ctx.fillText(line, 64, y);
        y += 32;
      }
    }

    if (record.mode === "hybrid-infographic" && overlay.points.length > 0) {
      y += 14;
      for (let i = 0; i < Math.min(overlay.points.length, 4); i += 1) {
        const pt = overlay.points[i];
        ctx.fillStyle = "rgba(59, 91, 219, 0.30)";
        ctx.fillRect(64, y - 24, 34, 34);
        ctx.fillStyle = "#93C5FD";
        ctx.font = "700 16px Inter, system-ui, sans-serif";
        ctx.fillText(`0${i + 1}`, 71, y - 2);

        ctx.fillStyle = "#F1F5F9";
        ctx.font = "500 20px Inter, system-ui, sans-serif";
        const ptLines = wrapCanvasText(ctx, pt, 620, 2);
        for (const pl of ptLines) {
          ctx.fillText(pl, 114, y - 2);
          y += 28;
        }
        y += 14;
      }
    }
  }

  return canvas.toDataURL("image/png");
}

export function HybridAiVisualRenderer({
  record,
  onReplaceClick,
  onRestoreOriginal,
  showToolbar = true,
  className = "",
}: {
  record: WriterAiImageRecord;
  onReplaceClick?: () => void;
  onRestoreOriginal?: () => void;
  showToolbar?: boolean;
  className?: string;
}) {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      const pngUrl = await exportHybridVisualToPngDataUrl(record);
      const a = document.createElement("a");
      a.href = pngUrl;
      a.download = `${record.target}-${record.mode}-1200x630.png`;
      a.click();
    } finally {
      setDownloading(false);
    }
  };

  const overlay = record.overlay;
  const isComparison =
    record.mode === "hybrid-infographic" &&
    overlay?.layout === "comparison" &&
    Boolean(overlay.comparison);
  const isSteps =
    record.mode === "hybrid-infographic" &&
    overlay?.layout === "steps" &&
    (overlay.points?.length || 0) > 0;

  return (
    <figure
      className={`group relative overflow-hidden rounded-2xl border border-slate-200 bg-[#14171D] dark:border-white/[0.09] ${className}`}
    >
      <div className="relative min-h-[260px] sm:min-h-[340px] w-full overflow-hidden">
        <img
          src={record.imageDataUrl}
          alt={overlay?.altText || record.artDirectionSummary}
          className="absolute inset-0 h-full w-full object-cover"
        />

        {record.mode !== "editorial-photo" && overlay ? (
          isComparison && overlay.comparison ? (
            <div className="relative z-10 flex min-h-[260px] sm:min-h-[340px] flex-col justify-center bg-[#0B0F19]/68 p-5 text-white sm:p-8">
              {overlay.eyebrow ? (
                <span className="inline-block text-[10px] font-bold uppercase tracking-[0.14em] text-[#93C5FD]">
                  {overlay.eyebrow}
                </span>
              ) : null}

              <h3 className="mt-1.5 text-lg font-extrabold leading-snug tracking-tight sm:text-2xl break-words">
                {overlay.headline}
              </h3>

              <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-blue-400/25 bg-[#0F172A]/82 p-3.5 backdrop-blur-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white sm:text-sm break-words">
                      {overlay.comparison.left.title}
                    </span>
                    {overlay.comparison.left.badge ? (
                      <span className="shrink-0 rounded bg-blue-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-blue-200">
                        {overlay.comparison.left.badge}
                      </span>
                    ) : null}
                  </div>
                  <ul className="mt-2 space-y-1.5 text-xs leading-snug text-slate-200">
                    {overlay.comparison.left.points.slice(0, 3).map((pt, idx) => (
                      <li key={`cmp-left-${idx}`} className="flex items-start gap-1.5 break-words">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" aria-hidden />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-amber-400/25 bg-[#1B1510]/82 p-3.5 backdrop-blur-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white sm:text-sm break-words">
                      {overlay.comparison.right.title}
                    </span>
                    {overlay.comparison.right.badge ? (
                      <span className="shrink-0 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200">
                        {overlay.comparison.right.badge}
                      </span>
                    ) : null}
                  </div>
                  <ul className="mt-2 space-y-1.5 text-xs leading-snug text-slate-200">
                    {overlay.comparison.right.points.slice(0, 3).map((pt, idx) => (
                      <li key={`cmp-right-${idx}`} className="flex items-start gap-1.5 break-words">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" aria-hidden />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : isSteps ? (
            <div className="relative z-10 flex min-h-[260px] sm:min-h-[340px] flex-col justify-center bg-[#0B0F19]/70 p-5 text-white sm:p-8">
              {overlay.eyebrow ? (
                <span className="inline-block text-[10px] font-bold uppercase tracking-[0.14em] text-[#93C5FD]">
                  {overlay.eyebrow}
                </span>
              ) : null}
              <h3 className="mt-1.5 text-lg font-extrabold leading-snug tracking-tight sm:text-2xl break-words">
                {overlay.headline}
              </h3>
              <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {overlay.points.slice(0, 3).map((point, idx) => (
                  <div
                    key={`step-${idx}`}
                    className="rounded-xl border border-white/15 bg-[#0F172A]/82 p-3 backdrop-blur-xs"
                  >
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-[#3B5BDB]/45 text-[10px] font-bold text-[#93C5FD]">
                      0{idx + 1}
                    </span>
                    <p className="mt-2 text-xs leading-snug text-slate-100 break-words">
                      {point}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="relative z-10 flex min-h-[260px] sm:min-h-[340px] flex-col justify-center bg-gradient-to-r from-[#0F1116]/92 via-[#0F1116]/76 to-[#0F1116]/20 p-5 text-white sm:p-8">
              <div className="max-w-full sm:max-w-[68%]">
                {overlay.eyebrow ? (
                  <span className="inline-block text-[11px] font-bold uppercase tracking-[0.14em] text-[#7892FF]">
                    {overlay.eyebrow}
                  </span>
                ) : null}

                <h3 className="mt-2 text-lg font-extrabold leading-tight tracking-tight sm:text-2xl break-words">
                  {overlay.headline}
                </h3>

                {record.mode === "featured-banner" && overlay.subheading ? (
                  <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-slate-200 sm:text-sm break-words">
                    {overlay.subheading}
                  </p>
                ) : null}

                {record.mode === "hybrid-infographic" &&
                overlay.points.length > 0 ? (
                  <ul className="mt-3.5 space-y-2">
                    {overlay.points.slice(0, 4).map((point, idx) => (
                      <li
                        key={`${point.slice(0, 16)}-${idx}`}
                        className="flex items-start gap-2.5 text-xs leading-snug text-slate-100 sm:text-sm break-words"
                      >
                        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[#3B5BDB]/40 text-[10px] font-bold text-[#93C5FD]">
                          0{idx + 1}
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>
          )
        ) : (
          <div className="aspect-[1200/630] w-full" aria-hidden />
        )}
      </div>

      {showToolbar ? (
        <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#14171D] px-4 py-2.5 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
              AI Visual · {record.mode}
            </span>
            <span className="hidden text-[11px] text-slate-400 sm:inline">
              {record.modelUsed.replace("@cf/", "")}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onReplaceClick ? (
              <button
                type="button"
                onClick={onReplaceClick}
                className="inline-flex h-7 items-center gap-1 rounded-md bg-[#3B5BDB] px-2.5 text-[11px] font-semibold text-white transition hover:bg-[#324EC2]"
              >
                <Sparkles className="h-3 w-3" aria-hidden />
                <span>Replace with AI Image</span>
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => void handleDownload()}
              disabled={downloading}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-white/15 px-2.5 text-[11px] font-medium text-slate-200 transition hover:bg-white/10 disabled:opacity-40"
            >
              <Download className="h-3 w-3" aria-hidden />
              <span>{downloading ? "Exporting..." : "1200×630 PNG"}</span>
            </button>
            {onRestoreOriginal ? (
              <button
                type="button"
                onClick={onRestoreOriginal}
                className="inline-flex h-7 items-center gap-1 rounded-md border border-white/15 px-2.5 text-[11px] font-medium text-slate-300 transition hover:bg-white/10"
              >
                <RotateCcw className="h-3 w-3" aria-hidden />
                <span>Restore Original</span>
              </button>
            ) : null}
          </div>
        </figcaption>
      ) : null}
    </figure>
  );
}
