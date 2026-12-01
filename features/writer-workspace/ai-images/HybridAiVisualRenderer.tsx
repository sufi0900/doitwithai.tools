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

  // Cover-fit image onto 1200x630
  const scale = Math.max(width / img.width, height / img.height);
  const drawW = img.width * scale;
  const drawH = img.height * scale;
  ctx.drawImage(img, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);

  if (record.mode !== "editorial-photo" && record.overlay) {
    const grad = ctx.createLinearGradient(0, 0, width * 0.85, 0);
    grad.addColorStop(0, "rgba(15, 17, 22, 0.90)");
    grad.addColorStop(0.58, "rgba(15, 17, 22, 0.72)");
    grad.addColorStop(1, "rgba(15, 17, 22, 0.18)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    let y = 92;
    if (record.overlay.eyebrow) {
      ctx.fillStyle = "#7892FF";
      ctx.font = "700 18px Inter, system-ui, sans-serif";
      ctx.fillText(record.overlay.eyebrow.toUpperCase(), 64, y);
      y += 46;
    }

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 46px Inter, system-ui, sans-serif";
    const titleLines = wrapCanvasText(ctx, record.overlay.headline, 680, 3);
    for (const line of titleLines) {
      ctx.fillText(line, 64, y);
      y += 56;
    }

    if (record.overlay.subheading && record.mode === "featured-banner") {
      y += 10;
      ctx.fillStyle = "#CBD5E1";
      ctx.font = "400 22px Inter, system-ui, sans-serif";
      const subLines = wrapCanvasText(ctx, record.overlay.subheading, 640, 3);
      for (const line of subLines) {
        ctx.fillText(line, 64, y);
        y += 32;
      }
    }

    if (record.mode === "hybrid-infographic" && record.overlay.points.length > 0) {
      y += 14;
      for (let i = 0; i < Math.min(record.overlay.points.length, 4); i += 1) {
        const pt = record.overlay.points[i];
        ctx.fillStyle = "rgba(59, 91, 219, 0.28)";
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

  return (
    <figure
      className={`group relative overflow-hidden rounded-2xl border border-slate-200 bg-[#14171D] dark:border-white/[0.09] ${className}`}
    >
      <div className="relative aspect-[1200/630] w-full overflow-hidden">
        <img
          src={record.imageDataUrl}
          alt={record.overlay?.altText || record.artDirectionSummary}
          className="h-full w-full object-cover"
        />

        {record.mode !== "editorial-photo" && record.overlay ? (
          <div className="absolute inset-0 flex flex-col justify-center bg-gradient-to-r from-[#0F1116]/90 via-[#0F1116]/72 to-[#0F1116]/15 p-6 text-white sm:p-10">
            <div className="max-w-[64%]">
              {record.overlay.eyebrow ? (
                <span className="inline-block text-[11px] font-bold uppercase tracking-[0.14em] text-[#7892FF]">
                  {record.overlay.eyebrow}
                </span>
              ) : null}

              <h3 className="mt-2 text-xl font-extrabold leading-tight tracking-tight sm:text-3xl">
                {record.overlay.headline}
              </h3>

              {record.mode === "featured-banner" && record.overlay.subheading ? (
                <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-slate-200 sm:text-sm">
                  {record.overlay.subheading}
                </p>
              ) : null}

              {record.mode === "hybrid-infographic" &&
              record.overlay.points.length > 0 ? (
                <ul className="mt-4 space-y-2">
                  {record.overlay.points.slice(0, 4).map((point, idx) => (
                    <li
                      key={`${point.slice(0, 16)}-${idx}`}
                      className="flex items-start gap-2.5 text-xs leading-snug text-slate-100 sm:text-sm"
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
        ) : null}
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

          <div className="flex items-center gap-2">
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
