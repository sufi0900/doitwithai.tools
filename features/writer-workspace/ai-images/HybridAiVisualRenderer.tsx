"use client";

import React, { useState } from "react";
import {
  Cpu,
  Download,
  FileText,
  Globe,
  Layers,
  RotateCcw,
  Search,
  Settings,
  Shield,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import type {
  InfographicStageIconKey,
  WriterAiImageOverlay,
  WriterAiImageRecord,
  WriterAiInfographicStageSlot,
  WriterAiStatCard,
} from "./types";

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
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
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
  lineWidth = 1.5,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

function StageIconSvg({
  iconKey,
  colorHex,
}: {
  iconKey: InfographicStageIconKey;
  colorHex: string;
}) {
  const props = {
    className: "h-4 w-4 shrink-0",
    style: { color: colorHex },
    "aria-hidden": true as const,
  };
  switch (iconKey) {
    case "search":
      return <Search {...props} />;
    case "file-text":
      return <FileText {...props} />;
    case "settings":
      return <Settings {...props} />;
    case "target":
      return <Target {...props} />;
    case "trending-up":
      return <TrendingUp {...props} />;
    case "layers":
      return <Layers {...props} />;
    case "zap":
      return <Zap {...props} />;
    case "shield":
      return <Shield {...props} />;
    default:
      return <Sparkles {...props} />;
  }
}

function drawCanvasFunnelTier(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  bottomY: number,
  topRx: number,
  bottomRx: number,
  ry: number,
  colorHex: string,
) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - topRx, topY);
  ctx.lineTo(cx + topRx, topY);
  ctx.lineTo(cx + bottomRx, bottomY);
  ctx.lineTo(cx - bottomRx, bottomY);
  ctx.closePath();

  const bodyGrad = ctx.createLinearGradient(cx - topRx, topY, cx + topRx, bottomY);
  bodyGrad.addColorStop(0, `${colorHex}55`);
  bodyGrad.addColorStop(0.5, `${colorHex}CC`);
  bodyGrad.addColorStop(1, `${colorHex}44`);
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.strokeStyle = colorHex;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(cx, bottomY, bottomRx, ry * 0.72, 0, 0, Math.PI * 2);
  ctx.fillStyle = `${colorHex}88`;
  ctx.fill();
  ctx.strokeStyle = colorHex;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(cx, topY, topRx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = `${colorHex}33`;
  ctx.fill();
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a single Stat Card on the 1200x675 Canvas2D export matching the live
 * `StatsDashboardInfographicOverlay` component (Donut Ring, Dual Bar, Stacked Split, Before->After).
 */
function drawCanvasStatCard(
  ctx: CanvasRenderingContext2D,
  card: WriterAiStatCard,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  drawRoundedPanel(
    ctx,
    x,
    y,
    w,
    h,
    14,
    "rgba(15, 23, 42, 0.90)",
    "rgba(148, 163, 184, 0.24)",
    1.2,
  );

  // Top colored accent bar
  ctx.fillStyle = card.accentHex;
  ctx.fillRect(x + 14, y, w - 28, 3);

  // Title & subtitle
  ctx.fillStyle = "#F8FAFC";
  ctx.font = "800 17px Inter, system-ui, sans-serif";
  ctx.fillText(`${card.cardNumber}. ${card.title}`.slice(0, 38), x + 20, y + 32);

  // Source badge top-right
  const badgeText = card.sourceBadge.slice(0, 26);
  ctx.font = "600 11px Inter, system-ui, sans-serif";
  const badgeW = Math.min(185, ctx.measureText(badgeText).width + 18);
  drawRoundedPanel(
    ctx,
    x + w - badgeW - 16,
    y + 14,
    badgeW,
    22,
    11,
    "rgba(30, 41, 59, 0.92)",
    "rgba(148, 163, 184, 0.28)",
    1,
  );
  ctx.fillStyle = "#CBD5E1";
  ctx.fillText(badgeText, x + w - badgeW - 7, y + 29);

  ctx.fillStyle = "#94A3B8";
  ctx.font = "500 12px Inter, system-ui, sans-serif";
  ctx.fillText(card.subtitle.slice(0, 68), x + 20, y + 52);

  // Left column: Hero metric + explanation
  ctx.fillStyle = card.accentHex;
  ctx.font = "900 32px Inter, system-ui, sans-serif";
  ctx.fillText(card.heroMetric.slice(0, 16), x + 20, y + 106);

  ctx.fillStyle = "#CBD5E1";
  ctx.font = "400 13px Inter, system-ui, sans-serif";
  const expLines = wrapCanvasText(ctx, card.explanation, 225, 4);
  let ey = y + 130;
  for (const line of expLines) {
    ctx.fillText(line, x + 20, ey);
    ey += 18;
  }

  // Right column: Chart visualization
  const chartX = x + 265;
  const chartW = w - 285;

  if (card.chartType === "donut-ring") {
    const cx = chartX + chartW / 2;
    const cy = y + 128;
    const r = 46;
    const pct = Math.max(5, Math.min(100, card.donutPercent ?? 45)) / 100;

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(51, 65, 85, 0.85)";
    ctx.lineWidth = 12;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
    ctx.strokeStyle = card.accentHex;
    ctx.lineWidth = 12;
    ctx.lineCap = "round";
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 18px Inter, system-ui, sans-serif";
    ctx.fillText(card.donutCenterValue || `${Math.round(pct * 100)}%`, cx, cy + 4);
    ctx.fillStyle = "#94A3B8";
    ctx.font = "700 9px Inter, system-ui, sans-serif";
    ctx.fillText((card.donutCenterLabel || "SHARE").toUpperCase(), cx, cy + 20);
    ctx.textAlign = "left";
  } else if (card.chartType === "stacked-split" && card.bars && card.bars.length >= 2) {
    const b0 = card.bars[0];
    const b1 = card.bars[1];
    const total = Math.max(1, b0.percent + b1.percent);
    const w0 = Math.round((b0.percent / total) * chartW);
    const barY = y + 96;
    const barH = 26;

    ctx.fillStyle = b0.colorHex || "#F59E0B";
    ctx.beginPath();
    ctx.roundRect(chartX, barY, Math.max(24, w0), barH, [6, 0, 0, 6]);
    ctx.fill();

    ctx.fillStyle = b1.colorHex || "#475569";
    ctx.beginPath();
    ctx.roundRect(chartX + w0, barY, Math.max(24, chartW - w0), barH, [0, 6, 6, 0]);
    ctx.fill();

    ctx.fillStyle = "#0F172A";
    ctx.font = "800 11px Inter, system-ui, sans-serif";
    ctx.fillText(b0.valueText, chartX + 10, barY + 17);

    ctx.fillStyle = "#F8FAFC";
    ctx.fillText(b1.valueText, chartX + w0 + 8, barY + 17);

    // Legend
    ctx.fillStyle = "#CBD5E1";
    ctx.font = "500 11px Inter, system-ui, sans-serif";
    ctx.fillText(`● ${b0.label}   ● ${b1.label}`, chartX, barY + 46);
    if (card.footnote) {
      ctx.fillStyle = "#94A3B8";
      ctx.font = "400 11px Inter, system-ui, sans-serif";
      const fnLines = wrapCanvasText(ctx, card.footnote, chartW, 2);
      let fy = barY + 66;
      for (const fl of fnLines) {
        ctx.fillText(fl, chartX, fy);
        fy += 15;
      }
    }
  } else if (card.bars && card.bars.length >= 2) {
    let by = y + 92;
    for (const bar of card.bars.slice(0, 2)) {
      ctx.fillStyle = "#E2E8F0";
      ctx.font = "600 12px Inter, system-ui, sans-serif";
      ctx.fillText(bar.label.slice(0, 26), chartX, by);

      ctx.textAlign = "right";
      ctx.fillStyle = bar.colorHex || card.accentHex;
      ctx.font = "700 12px Inter, system-ui, sans-serif";
      ctx.fillText(bar.valueText, chartX + chartW, by);
      ctx.textAlign = "left";

      ctx.fillStyle = "rgba(51, 65, 85, 0.75)";
      ctx.beginPath();
      ctx.roundRect(chartX, by + 8, chartW, 14, 7);
      ctx.fill();

      const fillW = Math.max(14, Math.round((Math.min(100, bar.percent) / 100) * chartW));
      ctx.fillStyle = bar.colorHex || card.accentHex;
      ctx.beginPath();
      ctx.roundRect(chartX, by + 8, fillW, 14, 7);
      ctx.fill();

      by += 48;
    }
  }
}

/**
 * Flattens the Cloudflare AI backdrop + Universal V3 Vector Infographic
 * (Stats Dashboard, Custom SVG, Funnel, Timeline, Comparison, Steps, or Banner)
 * into a publish-ready 1200×675 PNG directly in the browser.
 */
export async function exportHybridVisualToPngDataUrl(
  record: WriterAiImageRecord,
): Promise<string> {
  const width = 1200;
  const height = 675;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable.");

  const baseImg = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load base AI image."));
    img.src = record.imageDataUrl;
  });

  const scale = Math.max(width / baseImg.width, height / baseImg.height);
  const drawW = baseImg.width * scale;
  const drawH = baseImg.height * scale;
  ctx.drawImage(baseImg, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);

  if (record.mode !== "editorial-photo" && record.overlay) {
    const overlay = record.overlay;
    const layout = overlay.layout || "steps";
    const stages = overlay.stages || [];

    // 1. STATS DASHBOARD (2x2 Mixed Data-Visualization Intelligence Grid)
    if (
      record.mode === "hybrid-infographic" &&
      layout === "stats-dashboard" &&
      overlay.statsCards &&
      overlay.statsCards.length >= 2
    ) {
      ctx.fillStyle = "rgba(6, 11, 24, 0.88)";
      ctx.fillRect(0, 0, width, height);

      // Eyebrow pill
      const eyebrowText = (overlay.eyebrow || "DATA INTELLIGENCE REPORT").toUpperCase();
      ctx.font = "700 12px Inter, system-ui, sans-serif";
      const ew = Math.min(420, ctx.measureText(eyebrowText).width + 26);
      drawRoundedPanel(
        ctx,
        40,
        24,
        ew,
        26,
        13,
        "rgba(56, 189, 248, 0.14)",
        "rgba(56, 189, 248, 0.35)",
        1,
      );
      ctx.fillStyle = "#38BDF8";
      ctx.fillText(eyebrowText, 53, 41);

      // Headline & subheading
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "900 32px Inter, system-ui, sans-serif";
      ctx.fillText(overlay.headline.slice(0, 56), 40, 86);

      if (overlay.subheading) {
        ctx.fillStyle = "#94A3B8";
        ctx.font = "500 14px Inter, system-ui, sans-serif";
        ctx.fillText(overlay.subheading.slice(0, 102), 40, 110);
      }

      // Strategic Pivot badge top-right
      if (overlay.strategicPivotBadge) {
        drawRoundedPanel(
          ctx,
          width - 280,
          36,
          240,
          56,
          12,
          "rgba(16, 185, 129, 0.12)",
          "rgba(16, 185, 129, 0.48)",
          1.4,
        );
        ctx.textAlign = "right";
        ctx.fillStyle = "#6EE7B7";
        ctx.font = "700 11px Inter, system-ui, sans-serif";
        ctx.fillText(overlay.strategicPivotBadge.label, width - 56, 57);
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "800 16px Inter, system-ui, sans-serif";
        ctx.fillText(overlay.strategicPivotBadge.value.slice(0, 26), width - 56, 79);
        ctx.textAlign = "left";
      }

      // 2x2 Stat Cards
      const cardW = 548;
      const cardH = 224;
      overlay.statsCards.slice(0, 4).forEach((card, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const cx = 40 + col * (cardW + 24);
        const cy = 132 + row * (cardH + 18);
        drawCanvasStatCard(ctx, card, cx, cy, cardW, cardH);
      });

      // Bottom Key Takeaway & Sources Footer
      ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
      ctx.fillRect(0, height - 46, width, 46);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 12px Inter, system-ui, sans-serif";
      const tk = overlay.keyTakeaway
        ? `Key Takeaway: ${overlay.keyTakeaway.slice(0, 96)}`
        : "";
      ctx.fillText(tk, 40, height - 19);

      if (overlay.sourcesLine) {
        ctx.textAlign = "right";
        ctx.fillStyle = "#94A3B8";
        ctx.font = "500 11px Inter, system-ui, sans-serif";
        ctx.fillText(overlay.sourcesLine.slice(0, 74), width - 40, height - 19);
        ctx.textAlign = "left";
      }

      return canvas.toDataURL("image/png");
    }

    // 2. CUSTOM SVG DIAGRAM EXPORT (rasterize SVG layer onto Canvas2D)
    if (
      record.mode === "hybrid-infographic" &&
      layout === "custom-svg" &&
      overlay.customSvg
    ) {
      ctx.fillStyle = "rgba(7, 11, 25, 0.86)";
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = "#38BDF8";
      ctx.font = "700 13px Inter, system-ui, sans-serif";
      ctx.fillText((overlay.eyebrow || "CUSTOM VECTOR DIAGRAM").toUpperCase(), 44, 38);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 28px Inter, system-ui, sans-serif";
      ctx.fillText(overlay.headline.slice(0, 62), 44, 72);

      try {
        const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
          overlay.customSvg,
        )}`;
        const svgImg = await new Promise<HTMLImageElement>((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => reject(new Error("SVG rasterization failed"));
          img.src = svgDataUrl;
        });
        ctx.drawImage(svgImg, 24, 86, width - 48, height - 134);
      } catch {
        // Backdrop + header still preserved cleanly
      }

      if (overlay.keyTakeaway) {
        ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
        ctx.fillRect(0, height - 42, width, 42);
        ctx.fillStyle = "#E2E8F0";
        ctx.font = "600 12px Inter, system-ui, sans-serif";
        ctx.fillText(`Key Takeaway: ${overlay.keyTakeaway.slice(0, 118)}`, 44, height - 17);
      }

      return canvas.toDataURL("image/png");
    }

    // 3. FUNNEL ARCHETYPE EXPORT
    if (
      record.mode === "hybrid-infographic" &&
      layout === "funnel" &&
      stages.length >= 3
    ) {
      ctx.fillStyle = "rgba(6, 10, 22, 0.84)";
      ctx.fillRect(0, 0, width, height);

      ctx.textAlign = "center";
      ctx.fillStyle = "#38BDF8";
      ctx.font = "700 13px Inter, system-ui, sans-serif";
      ctx.fillText(
        (overlay.eyebrow || "5-STAGE OPTIMIZATION FUNNEL").toUpperCase(),
        width / 2,
        42,
      );

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 32px Inter, system-ui, sans-serif";
      ctx.fillText(overlay.headline.toUpperCase().slice(0, 54), width / 2, 78);
      ctx.textAlign = "left";

      const funnelStages = stages.slice(0, 5);
      const cx = width / 2;
      const startY = 122;
      const tierH = 98;
      const radii = [
        { top: 155, bottom: 122 },
        { top: 122, bottom: 94 },
        { top: 94, bottom: 68 },
        { top: 68, bottom: 44 },
        { top: 44, bottom: 24 },
      ];

      funnelStages.forEach((stage, idx) => {
        const topY = startY + idx * tierH;
        const bottomY = topY + tierH - 10;
        const midY = (topY + bottomY) / 2;
        const r = radii[idx] || { top: 44, bottom: 24 };

        drawCanvasFunnelTier(ctx, cx, topY, bottomY, r.top, r.bottom, 13, stage.colorHex);

        const leftBoxX = 44;
        const leftBoxW = 335;
        drawRoundedPanel(
          ctx,
          leftBoxX,
          topY + 4,
          leftBoxW,
          tierH - 18,
          12,
          "rgba(15, 23, 42, 0.88)",
          `${stage.colorHex}88`,
        );

        ctx.beginPath();
        ctx.moveTo(leftBoxX + leftBoxW, midY);
        ctx.lineTo(cx - (r.top + r.bottom) / 2 - 6, midY);
        ctx.strokeStyle = stage.colorHex;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.fillStyle = stage.colorHex;
        ctx.font = "800 15px Inter, system-ui, sans-serif";
        const leftTitleLines = wrapCanvasText(ctx, stage.title, leftBoxW - 28, 2);
        let ly = topY + 28;
        for (const lLine of leftTitleLines) {
          ctx.fillText(lLine, leftBoxX + 14, ly);
          ly += 19;
        }
        if (stage.tag) {
          ctx.fillStyle = "#94A3B8";
          ctx.font = "700 11px Inter, system-ui, sans-serif";
          ctx.fillText(`STAGE 0${idx + 1} · ${stage.tag}`, leftBoxX + 14, ly + 2);
        }

        const rightBoxX = 820;
        const rightBoxW = 336;
        ctx.beginPath();
        ctx.moveTo(cx + (r.top + r.bottom) / 2 + 6, midY);
        ctx.lineTo(rightBoxX, midY);
        ctx.strokeStyle = stage.colorHex;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(rightBoxX, midY, 4, 0, Math.PI * 2);
        ctx.fillStyle = stage.colorHex;
        ctx.fill();

        drawRoundedPanel(
          ctx,
          rightBoxX,
          topY + 4,
          rightBoxW,
          tierH - 18,
          12,
          "rgba(15, 23, 42, 0.88)",
          "rgba(148, 163, 184, 0.28)",
        );

        ctx.fillStyle = "#F1F5F9";
        ctx.font = "500 14px Inter, system-ui, sans-serif";
        const rightLines = wrapCanvasText(ctx, stage.detail, rightBoxW - 28, 3);
        let ryText = topY + 26;
        for (const rLine of rightLines) {
          ctx.fillText(rLine, rightBoxX + 14, ryText);
          ryText += 18;
        }
      });

      return canvas.toDataURL("image/png");
    }

    // 4. TIMELINE / ROADMAP EXPORT
    if (
      record.mode === "hybrid-infographic" &&
      layout === "timeline" &&
      stages.length >= 3
    ) {
      ctx.fillStyle = "rgba(7, 11, 24, 0.85)";
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = "#38BDF8";
      ctx.font = "700 14px Inter, system-ui, sans-serif";
      ctx.fillText(
        (overlay.eyebrow || "STRATEGIC EXECUTION TIMELINE").toUpperCase(),
        52,
        52,
      );

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 34px Inter, system-ui, sans-serif";
      ctx.fillText(overlay.headline.slice(0, 56), 52, 92);

      const nodes = stages.slice(0, 5);
      const trackY = 175;
      ctx.beginPath();
      ctx.moveTo(80, trackY);
      ctx.lineTo(width - 80, trackY);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
      ctx.lineWidth = 3;
      ctx.stroke();

      const cardW = 206;
      const gap = 16;
      nodes.forEach((node, idx) => {
        const x = 52 + idx * (cardW + gap);
        const centerX = x + cardW / 2;

        ctx.beginPath();
        ctx.arc(centerX, trackY, 16, 0, Math.PI * 2);
        ctx.fillStyle = node.colorHex;
        ctx.fill();

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "800 13px Inter, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`0${idx + 1}`, centerX, trackY + 5);
        ctx.textAlign = "left";

        drawRoundedPanel(
          ctx,
          x,
          216,
          cardW,
          395,
          14,
          "rgba(15, 23, 42, 0.90)",
          `${node.colorHex}88`,
        );

        ctx.fillStyle = node.colorHex;
        ctx.font = "700 12px Inter, system-ui, sans-serif";
        ctx.fillText(node.tag || `PHASE 0${idx + 1}`, x + 16, 246);

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "800 16px Inter, system-ui, sans-serif";
        let ty = 274;
        for (const line of wrapCanvasText(ctx, node.title, cardW - 32, 3)) {
          ctx.fillText(line, x + 16, ty);
          ty += 21;
        }

        ctx.fillStyle = "#CBD5E1";
        ctx.font = "500 14px Inter, system-ui, sans-serif";
        ty += 12;
        for (const line of wrapCanvasText(ctx, node.detail, cardW - 32, 7)) {
          ctx.fillText(line, x + 16, ty);
          ty += 20;
        }
      });

      return canvas.toDataURL("image/png");
    }

    // 5. COMPARISON EXPORT
    if (
      record.mode === "hybrid-infographic" &&
      layout === "comparison" &&
      overlay.comparison
    ) {
      ctx.fillStyle = "rgba(8, 12, 22, 0.80)";
      ctx.fillRect(0, 0, width, height);

      let headerY = 62;
      if (overlay.eyebrow) {
        ctx.fillStyle = "#38BDF8";
        ctx.font = "700 15px Inter, system-ui, sans-serif";
        ctx.fillText(overlay.eyebrow.toUpperCase(), 56, headerY);
        headerY += 40;
      }

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 36px Inter, system-ui, sans-serif";
      for (const line of wrapCanvasText(ctx, overlay.headline, width - 112, 2)) {
        ctx.fillText(line, 56, headerY);
        headerY += 44;
      }

      const cardTop = Math.max(170, headerY + 12);
      const cardW = 524;
      const cardH = height - cardTop - 42;
      const cols = [
        {
          x: 56,
          data: overlay.comparison.left,
          fill: "rgba(15, 23, 42, 0.88)",
          stroke: "rgba(96, 165, 250, 0.5)",
          badgeColor: "#93C5FD",
        },
        {
          x: 620,
          data: overlay.comparison.right,
          fill: "rgba(12, 28, 24, 0.88)",
          stroke: "rgba(16, 185, 129, 0.55)",
          badgeColor: "#6EE7B7",
        },
      ];

      for (const col of cols) {
        drawRoundedPanel(ctx, col.x, cardTop, cardW, cardH, 16, col.fill, col.stroke);
        let cy = cardTop + 38;
        if (col.data.badge) {
          ctx.fillStyle = col.badgeColor;
          ctx.font = "700 13px Inter, system-ui, sans-serif";
          ctx.fillText(col.data.badge.toUpperCase(), col.x + 28, cy);
          cy += 28;
        }
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "800 25px Inter, system-ui, sans-serif";
        ctx.fillText(col.data.title.slice(0, 34), col.x + 28, cy);
        cy += 40;

        ctx.fillStyle = "#E2E8F0";
        ctx.font = "500 18px Inter, system-ui, sans-serif";
        for (const pt of col.data.points.slice(0, 3)) {
          const lines = wrapCanvasText(ctx, `• ${pt}`, cardW - 56, 3);
          for (const pl of lines) {
            ctx.fillText(pl, col.x + 28, cy);
            cy += 26;
          }
          cy += 14;
        }
      }

      return canvas.toDataURL("image/png");
    }

    // 6. 4-STAGE PROCESS GRID (`steps`) EXPORT
    if (
      record.mode === "hybrid-infographic" &&
      layout === "steps" &&
      stages.length >= 3
    ) {
      ctx.fillStyle = "rgba(8, 12, 24, 0.82)";
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = "#38BDF8";
      ctx.font = "700 14px Inter, system-ui, sans-serif";
      ctx.fillText(
        (overlay.eyebrow || "4-STAGE ARCHITECTURE WORKFLOW").toUpperCase(),
        56,
        54,
      );

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 34px Inter, system-ui, sans-serif";
      ctx.fillText(overlay.headline.slice(0, 58), 56, 94);

      const gridStages = stages.slice(0, 4);
      const cardW = 528;
      const cardH = 232;
      gridStages.forEach((st, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const x = 56 + col * (cardW + 32);
        const y = 136 + row * (cardH + 24);

        drawRoundedPanel(
          ctx,
          x,
          y,
          cardW,
          cardH,
          16,
          "rgba(15, 23, 42, 0.88)",
          `${st.colorHex}88`,
        );

        ctx.fillStyle = st.colorHex;
        ctx.font = "800 14px Inter, system-ui, sans-serif";
        ctx.fillText(`STEP 0${idx + 1} · ${st.tag || "CORE"}`, x + 24, y + 36);

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "800 20px Inter, system-ui, sans-serif";
        let ty = y + 68;
        for (const tl of wrapCanvasText(ctx, st.title, cardW - 48, 2)) {
          ctx.fillText(tl, x + 24, ty);
          ty += 25;
        }

        ctx.fillStyle = "#CBD5E1";
        ctx.font = "500 16px Inter, system-ui, sans-serif";
        let py = ty + 10;
        for (const pl of wrapCanvasText(ctx, st.detail, cardW - 48, 4)) {
          ctx.fillText(pl, x + 24, py);
          py += 24;
        }
      });

      return canvas.toDataURL("image/png");
    }

    // 7. FEATURED BANNER / SPLIT-LEFT EXPORT
    const grad = ctx.createLinearGradient(0, 0, width * 0.88, 0);
    grad.addColorStop(0, "rgba(11, 15, 25, 0.92)");
    grad.addColorStop(0.6, "rgba(11, 15, 25, 0.76)");
    grad.addColorStop(1, "rgba(11, 15, 25, 0.18)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    let y = 96;
    if (overlay.eyebrow) {
      ctx.fillStyle = "#38BDF8";
      ctx.font = "700 18px Inter, system-ui, sans-serif";
      ctx.fillText(overlay.eyebrow.toUpperCase(), 64, y);
      y += 44;
    }

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 44px Inter, system-ui, sans-serif";
    for (const line of wrapCanvasText(ctx, overlay.headline, 680, 3)) {
      ctx.fillText(line, 64, y);
      y += 54;
    }

    if (overlay.subheading) {
      y += 10;
      ctx.fillStyle = "#CBD5E1";
      ctx.font = "400 22px Inter, system-ui, sans-serif";
      for (const line of wrapCanvasText(ctx, overlay.subheading, 640, 3)) {
        ctx.fillText(line, 64, y);
        y += 32;
      }
    }
  }

  return canvas.toDataURL("image/png");
}

/**
 * Mini Vector Chart Renderer inside each card of the 2×2 Statistical Intelligence Dashboard.
 */
function StatCardMiniChart({ card }: { card: WriterAiStatCard }) {
  if (card.chartType === "donut-ring") {
    const pct = Math.max(5, Math.min(100, card.donutPercent ?? 45));
    const r = 34;
    const circ = 2 * Math.PI * r;
    const dash = (pct / 100) * circ;
    return (
      <div className="flex shrink-0 items-center justify-center">
        <svg
          viewBox="0 0 92 92"
          className="h-[88px] w-[88px]"
          role="img"
          aria-label={`${card.title}: ${card.donutCenterValue || `${pct}%`}`}
        >
          <circle
            cx="46"
            cy="46"
            r={r}
            fill="none"
            stroke="rgba(51,65,85,0.85)"
            strokeWidth="9"
          />
          <circle
            cx="46"
            cy="46"
            r={r}
            fill="none"
            stroke={card.accentHex}
            strokeWidth="9"
            strokeDasharray={`${dash} ${circ}`}
            strokeLinecap="round"
            transform="rotate(-90 46 46)"
          />
          <text
            x="46"
            y="45"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="14"
            fontWeight="800"
          >
            {card.donutCenterValue || `${pct}%`}
          </text>
          <text
            x="46"
            y="59"
            textAnchor="middle"
            fill="#94A3B8"
            fontSize="7"
            fontWeight="700"
          >
            {(card.donutCenterLabel || "SHARE").toUpperCase()}
          </text>
        </svg>
      </div>
    );
  }

  if (card.chartType === "stacked-split" && card.bars && card.bars.length >= 2) {
    const b0 = card.bars[0];
    const b1 = card.bars[1];
    const total = Math.max(1, b0.percent + b1.percent);
    const pct0 = Math.round((b0.percent / total) * 100);
    const pct1 = 100 - pct0;
    return (
      <div className="flex-1 space-y-2">
        <div className="flex h-6 w-full overflow-hidden rounded-md bg-slate-800 text-[10px] font-extrabold">
          <div
            className="flex items-center justify-center px-1.5 text-slate-950"
            style={{
              width: `${pct0}%`,
              backgroundColor: b0.colorHex || "#F59E0B",
            }}
          >
            <span className="truncate">{b0.valueText}</span>
          </div>
          <div
            className="flex items-center justify-center px-1.5 text-slate-100"
            style={{
              width: `${pct1}%`,
              backgroundColor: b1.colorHex || "#475569",
            }}
          >
            <span className="truncate">{b1.valueText}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-300">
          <span className="inline-flex items-center gap-1">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: b0.colorHex || "#F59E0B" }}
            />
            {b0.label}
          </span>
          <span className="inline-flex items-center gap-1">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: b1.colorHex || "#475569" }}
            />
            {b1.label}
          </span>
        </div>
        {card.footnote ? (
          <p className="text-[10px] leading-snug text-slate-400">
            {card.footnote}
          </p>
        ) : null}
      </div>
    );
  }

  // dual-bar & before-after
  const bars = card.bars || [];
  return (
    <div className="flex-1 space-y-2.5">
      {bars.slice(0, 2).map((bar, idx) => (
        <div key={`${card.id}-bar-${idx}`} className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-[10px]">
            <span className="font-medium text-slate-200">{bar.label}</span>
            <span
              className="shrink-0 font-bold"
              style={{ color: bar.colorHex || card.accentHex }}
            >
              {bar.valueText}
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90">
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.max(8, Math.min(100, bar.percent))}%`,
                backgroundColor: bar.colorHex || card.accentHex,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Universal V3 2×2 Statistical Data-Visualization Dashboard Overlay
 * (Matches the Antigravity intelligence grid benchmark with Donut, Dual Bar,
 * Stacked Split, Before->After Delta, Strategic Pivot Pill, Key Takeaway & Sources).
 */
function StatsDashboardInfographicOverlay({
  overlay,
}: {
  overlay: WriterAiImageOverlay;
}) {
  const cards = (overlay.statsCards || []).slice(0, 4);
  return (
    <div
      className="relative z-10 flex min-h-[380px] flex-col justify-between bg-[#060B18]/88 p-4 text-white sm:p-6"
      data-testid="stats-dashboard-overlay"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <span className="inline-block rounded-full border border-sky-400/30 bg-sky-500/12 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-sky-300">
            {overlay.eyebrow || "DATA INTELLIGENCE REPORT • 2025–2026"}
          </span>
          <h3 className="mt-1.5 text-lg font-black leading-tight tracking-tight text-white sm:text-2xl break-words">
            {overlay.headline}
          </h3>
          {overlay.subheading ? (
            <p className="mt-1 text-xs leading-snug text-slate-400 break-words">
              {overlay.subheading}
            </p>
          ) : null}
        </div>

        {overlay.strategicPivotBadge ? (
          <div className="shrink-0 rounded-xl border border-emerald-400/40 bg-emerald-500/12 px-3.5 py-2 text-right shadow-sm backdrop-blur-xs">
            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              {overlay.strategicPivotBadge.label}
            </div>
            <div className="mt-0.5 text-xs font-black text-white sm:text-sm">
              {overlay.strategicPivotBadge.value}
            </div>
          </div>
        ) : null}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        {cards.map((card) => (
          <div
            key={card.id}
            className="relative flex flex-col justify-between overflow-hidden rounded-xl border border-white/12 bg-[#0E1629]/90 p-3.5 shadow-sm backdrop-blur-xs"
          >
            <div
              className="absolute inset-x-3 top-0 h-[3px] rounded-b-full"
              style={{ backgroundColor: card.accentHex }}
            />
            <div className="flex items-start justify-between gap-2 pt-0.5">
              <div className="min-w-0">
                <h4 className="text-xs font-extrabold leading-snug text-white sm:text-sm break-words">
                  {card.cardNumber}. {card.title}
                </h4>
                <p className="mt-0.5 text-[10px] leading-snug text-slate-400 break-words">
                  {card.subtitle}
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-white/15 bg-slate-800/90 px-2 py-0.5 text-[9px] font-semibold text-slate-200">
                {card.sourceBadge}
              </span>
            </div>

            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="sm:w-[44%] shrink-0">
                <div
                  className="text-xl font-black leading-none tracking-tight sm:text-2xl"
                  style={{ color: card.accentHex }}
                >
                  {card.heroMetric}
                </div>
                <p className="mt-1.5 text-[11px] leading-snug text-slate-300 break-words">
                  {card.explanation}
                </p>
              </div>
              <StatCardMiniChart card={card} />
            </div>
          </div>
        ))}
      </div>

      {overlay.keyTakeaway || overlay.sourcesLine ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-[11px]">
          {overlay.keyTakeaway ? (
            <p className="min-w-0 flex-1 text-slate-200 break-words">
              <span className="font-extrabold text-white">Key Takeaway: </span>
              {overlay.keyTakeaway}
            </p>
          ) : null}
          {overlay.sourcesLine ? (
            <span className="shrink-0 text-[10px] text-slate-400">
              {overlay.sourcesLine}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/**
 * Universal V3 Open-Ended Bespoke SVG Diagram Overlay (Venn, SWOT, Flywheel, Architecture).
 */
function CustomSvgInfographicOverlay({
  overlay,
}: {
  overlay: WriterAiImageOverlay;
}) {
  return (
    <div
      className="relative z-10 flex min-h-[380px] flex-col justify-between bg-[#070B19]/86 p-4 text-white sm:p-6"
      data-testid="custom-svg-overlay"
    >
      <div>
        <span className="inline-block rounded-full border border-sky-400/30 bg-sky-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-sky-300">
          {overlay.eyebrow || "CUSTOM VECTOR DIAGRAM"}
        </span>
        <h3 className="mt-1.5 text-lg font-black leading-tight text-white sm:text-xl break-words">
          {overlay.headline}
        </h3>
        {overlay.subheading ? (
          <p className="mt-0.5 text-xs text-slate-400 break-words">
            {overlay.subheading}
          </p>
        ) : null}
      </div>

      {overlay.customSvg ? (
        <div
          className="mt-3 w-full overflow-hidden rounded-xl border border-white/10 bg-[#0B1120]/70 p-2 [&_svg]:h-auto [&_svg]:w-full"
          dangerouslySetInnerHTML={{ __html: overlay.customSvg }}
        />
      ) : null}

      {overlay.keyTakeaway || overlay.sourcesLine ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2 text-[11px]">
          {overlay.keyTakeaway ? (
            <p className="min-w-0 flex-1 text-slate-200 break-words">
              <span className="font-bold text-white">Key Takeaway: </span>
              {overlay.keyTakeaway}
            </p>
          ) : null}
          {overlay.sourcesLine ? (
            <span className="shrink-0 text-[10px] text-slate-400">
              {overlay.sourcesLine}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/**
 * Interactive 5-Tier 3D Conical Funnel Overlay (full word-wrapping — zero truncation).
 */
function FunnelInfographicOverlay({
  eyebrow,
  headline,
  stages,
}: {
  eyebrow?: string;
  headline: string;
  stages: WriterAiInfographicStageSlot[];
}) {
  const funnelStages = stages.slice(0, 5);
  const tiers = [
    { topW: 220, botW: 174, y: 12, h: 48 },
    { topW: 174, botW: 132, y: 66, h: 48 },
    { topW: 132, botW: 96, y: 120, h: 48 },
    { topW: 96, botW: 64, y: 174, h: 48 },
    { topW: 64, botW: 36, y: 228, h: 52 },
  ];

  return (
    <div className="relative z-10 flex min-h-[360px] flex-col justify-between bg-[#060A17]/84 p-4 text-white sm:p-6">
      <div className="text-center">
        <span className="inline-block rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-sky-300">
          {eyebrow || "5-STAGE OPTIMIZATION FUNNEL"}
        </span>
        <h3 className="mt-1.5 text-base font-black uppercase tracking-wide text-white sm:text-xl break-words">
          {headline}
        </h3>
      </div>

      <div className="mt-3 grid grid-cols-1 items-center gap-2.5 md:grid-cols-12">
        <div className="space-y-2 md:col-span-4">
          {funnelStages.map((stage) => (
            <div
              key={stage.slotId}
              className="flex items-start gap-2.5 rounded-xl border bg-[#0F172A]/90 px-3 py-2 shadow-sm backdrop-blur-xs"
              style={{ borderColor: `${stage.colorHex}66` }}
            >
              <div
                className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border"
                style={{
                  backgroundColor: `${stage.colorHex}20`,
                  borderColor: `${stage.colorHex}66`,
                }}
              >
                <StageIconSvg
                  iconKey={stage.iconKey}
                  colorHex={stage.colorHex}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div
                  className="break-words whitespace-normal text-[11px] font-extrabold leading-snug tracking-tight sm:text-xs"
                  style={{ color: stage.colorHex }}
                >
                  {stage.title}
                </div>
                {stage.tag ? (
                  <div className="mt-0.5 text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                    Stage 0{stage.stepNumber} · {stage.tag}
                  </div>
                ) : null}
              </div>
            </div>
          ))}
        </div>

        <div className="hidden md:col-span-4 md:flex md:items-center md:justify-center">
          <svg
            viewBox="0 0 260 296"
            className="h-[275px] w-full max-w-[250px] drop-shadow-[0_0_24px_rgba(56,189,248,0.22)]"
            role="img"
            aria-label="5-stage conical funnel diagram"
          >
            <defs>
              {funnelStages.map((st, idx) => (
                <linearGradient
                  key={`grad-${st.slotId}`}
                  id={`funnel-tier-grad-${idx}`}
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor={st.colorHex} stopOpacity="0.42" />
                  <stop offset="50%" stopColor={st.colorHex} stopOpacity="0.88" />
                  <stop offset="100%" stopColor={st.colorHex} stopOpacity="0.42" />
                </linearGradient>
              ))}
            </defs>

            {funnelStages.map((st, idx) => {
              const t = tiers[idx] || tiers[tiers.length - 1];
              const cx = 130;
              const x1Top = cx - t.topW / 2;
              const x2Top = cx + t.topW / 2;
              const x1Bot = cx - t.botW / 2;
              const x2Bot = cx + t.botW / 2;
              const yTop = t.y;
              const yBot = t.y + t.h;
              const midY = (yTop + yBot) / 2;

              return (
                <g key={`svg-tier-${st.slotId}`}>
                  <line
                    x1={2}
                    y1={midY}
                    x2={x1Top + 6}
                    y2={midY}
                    stroke={st.colorHex}
                    strokeWidth="1.5"
                    strokeDasharray="3 2"
                  />
                  <circle cx={6} cy={midY} r={3} fill={st.colorHex} />
                  <line
                    x1={x2Top - 6}
                    y1={midY}
                    x2={258}
                    y2={midY}
                    stroke={st.colorHex}
                    strokeWidth="1.5"
                    strokeDasharray="3 2"
                  />
                  <circle cx={254} cy={midY} r={3} fill={st.colorHex} />

                  <polygon
                    points={`${x1Top},${yTop} ${x2Top},${yTop} ${x2Bot},${yBot} ${x1Bot},${yBot}`}
                    fill={`url(#funnel-tier-grad-${idx})`}
                    stroke={st.colorHex}
                    strokeWidth="1.5"
                  />
                  <ellipse
                    cx={cx}
                    cy={yBot}
                    rx={t.botW / 2}
                    ry={7}
                    fill={st.colorHex}
                    fillOpacity="0.65"
                    stroke={st.colorHex}
                    strokeWidth="1.2"
                  />
                  <ellipse
                    cx={cx}
                    cy={yTop}
                    rx={t.topW / 2}
                    ry={9}
                    fill={st.colorHex}
                    fillOpacity="0.28"
                    stroke="#FFFFFF"
                    strokeOpacity="0.8"
                    strokeWidth="1.3"
                  />
                  <text
                    x={cx}
                    y={midY + 4}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="11"
                    fontWeight="800"
                  >
                    0{idx + 1}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="space-y-2 md:col-span-4">
          {funnelStages.map((stage) => (
            <div
              key={`detail-${stage.slotId}`}
              className="break-words rounded-xl border border-white/12 bg-[#0F172A]/88 px-3 py-2 text-[11px] leading-snug text-slate-100 shadow-sm backdrop-blur-xs"
            >
              <span
                className="mr-1.5 inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: stage.colorHex }}
              />
              {stage.detail}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TimelineInfographicOverlay({
  eyebrow,
  headline,
  stages,
}: {
  eyebrow?: string;
  headline: string;
  stages: WriterAiInfographicStageSlot[];
}) {
  const nodes = stages.slice(0, 5);
  return (
    <div className="relative z-10 flex min-h-[340px] flex-col justify-between bg-[#070B18]/86 p-5 text-white sm:p-6">
      <div>
        <span className="inline-block rounded-full border border-sky-400/30 bg-sky-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.15em] text-sky-300">
          {eyebrow || "STRATEGIC EXECUTION ROADMAP"}
        </span>
        <h3 className="mt-1.5 text-lg font-black tracking-tight text-white sm:text-xl break-words">
          {headline}
        </h3>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-5">
        {nodes.map((node) => (
          <div
            key={node.slotId}
            className="flex flex-col justify-between rounded-xl border bg-[#0F172A]/90 p-3 backdrop-blur-xs"
            style={{ borderColor: `${node.colorHex}66` }}
          >
            <div>
              <div className="flex items-center justify-between gap-1.5">
                <span
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-black text-white"
                  style={{ backgroundColor: node.colorHex }}
                >
                  0{node.stepNumber}
                </span>
                <StageIconSvg
                  iconKey={node.iconKey}
                  colorHex={node.colorHex}
                />
              </div>
              <div
                className="mt-2 break-words text-xs font-extrabold leading-snug"
                style={{ color: node.colorHex }}
              >
                {node.title}
              </div>
              <p className="mt-1.5 break-words text-[11px] leading-relaxed text-slate-200">
                {node.detail}
              </p>
            </div>
            {node.tag ? (
              <div className="mt-2 border-t border-white/10 pt-1.5 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                {node.tag}
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

function StepsGridInfographicOverlay({
  eyebrow,
  headline,
  stages,
}: {
  eyebrow?: string;
  headline: string;
  stages: WriterAiInfographicStageSlot[];
}) {
  const gridStages = stages.slice(0, 4);
  return (
    <div className="relative z-10 flex min-h-[340px] flex-col justify-between bg-[#070B18]/84 p-5 text-white sm:p-6">
      <div>
        <span className="inline-block rounded-full border border-sky-400/30 bg-sky-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.15em] text-sky-300">
          {eyebrow || "4-STAGE ARCHITECTURE WORKFLOW"}
        </span>
        <h3 className="mt-1.5 text-lg font-black tracking-tight text-white sm:text-xl break-words">
          {headline}
        </h3>
      </div>

      <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {gridStages.map((st) => (
          <div
            key={st.slotId}
            className="rounded-xl border bg-[#0F172A]/88 p-3.5 backdrop-blur-xs"
            style={{ borderColor: `${st.colorHex}66` }}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2">
                <span
                  className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-[10px] font-black text-white"
                  style={{ backgroundColor: st.colorHex }}
                >
                  0{st.stepNumber}
                </span>
                <span
                  className="break-words text-xs font-extrabold leading-snug"
                  style={{ color: st.colorHex }}
                >
                  {st.title}
                </span>
              </div>
              <StageIconSvg iconKey={st.iconKey} colorHex={st.colorHex} />
            </div>
            <p className="mt-2 break-words text-xs leading-snug text-slate-200">
              {st.detail}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HybridAiVisualRenderer({
  record,
  onReplaceClick,
  onRevertClick,
  showToolbar = true,
  className = "",
}: {
  record: WriterAiImageRecord;
  onReplaceClick?: () => void;
  onRevertClick?: () => void;
  showToolbar?: boolean;
  className?: string;
}) {
  const [exporting, setExporting] = useState(false);

  const handleDownloadPng = async () => {
    try {
      setExporting(true);
      const dataUrl = await exportHybridVisualToPngDataUrl(record);
      const anchor = document.createElement("a");
      anchor.href = dataUrl;
      anchor.download = `${record.id || "ai-visual"}.png`;
      anchor.click();
    } finally {
      setExporting(false);
    }
  };

  const overlay = record.overlay;
  const layout = overlay?.layout || "steps";
  const stages = overlay?.stages || [];

  const isStatsDashboard =
    record.mode === "hybrid-infographic" &&
    layout === "stats-dashboard" &&
    Boolean(overlay?.statsCards && overlay.statsCards.length >= 2);
  const isCustomSvg =
    record.mode === "hybrid-infographic" &&
    layout === "custom-svg" &&
    Boolean(overlay?.customSvg);
  const isFunnel =
    record.mode === "hybrid-infographic" &&
    layout === "funnel" &&
    stages.length >= 3;
  const isTimeline =
    record.mode === "hybrid-infographic" &&
    layout === "timeline" &&
    stages.length >= 3;
  const isComparison =
    record.mode === "hybrid-infographic" &&
    layout === "comparison" &&
    Boolean(overlay?.comparison);
  const isStepsGrid =
    record.mode === "hybrid-infographic" &&
    layout === "steps" &&
    stages.length >= 3;

  return (
    <figure
      className={`group relative overflow-hidden rounded-2xl border border-slate-200 bg-[#0B0F19] dark:border-white/[0.12] ${className}`}
    >
      <div className="relative min-h-[280px] sm:min-h-[380px] w-full overflow-hidden">
        <img
          src={record.imageDataUrl}
          alt={overlay?.altText || record.artDirectionSummary}
          className="absolute inset-0 h-full w-full object-cover"
        />

        {record.mode !== "editorial-photo" && overlay ? (
          isStatsDashboard ? (
            <StatsDashboardInfographicOverlay overlay={overlay} />
          ) : isCustomSvg ? (
            <CustomSvgInfographicOverlay overlay={overlay} />
          ) : isFunnel ? (
            <FunnelInfographicOverlay
              eyebrow={overlay.eyebrow}
              headline={overlay.headline}
              stages={stages}
            />
          ) : isTimeline ? (
            <TimelineInfographicOverlay
              eyebrow={overlay.eyebrow}
              headline={overlay.headline}
              stages={stages}
            />
          ) : isStepsGrid ? (
            <StepsGridInfographicOverlay
              eyebrow={overlay.eyebrow}
              headline={overlay.headline}
              stages={stages}
            />
          ) : isComparison && overlay.comparison ? (
            <div className="relative z-10 flex min-h-[280px] sm:min-h-[360px] flex-col justify-center bg-[#0B0F19]/78 p-5 text-white sm:p-8">
              {overlay.eyebrow ? (
                <span className="inline-block text-[10px] font-bold uppercase tracking-[0.14em] text-sky-300">
                  {overlay.eyebrow}
                </span>
              ) : null}
              <h3 className="mt-1.5 text-lg font-extrabold leading-snug tracking-tight sm:text-2xl break-words">
                {overlay.headline}
              </h3>

              <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-blue-400/30 bg-[#0F172A]/88 p-3.5 backdrop-blur-xs">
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
                      <li
                        key={`cmp-left-${idx}`}
                        className="flex items-start gap-1.5 break-words"
                      >
                        <span
                          className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400"
                          aria-hidden
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-emerald-400/30 bg-[#0C1D18]/88 p-3.5 backdrop-blur-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white sm:text-sm break-words">
                      {overlay.comparison.right.title}
                    </span>
                    {overlay.comparison.right.badge ? (
                      <span className="shrink-0 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-200">
                        {overlay.comparison.right.badge}
                      </span>
                    ) : null}
                  </div>
                  <ul className="mt-2 space-y-1.5 text-xs leading-snug text-slate-200">
                    {overlay.comparison.right.points
                      .slice(0, 3)
                      .map((pt, idx) => (
                        <li
                          key={`cmp-right-${idx}`}
                          className="flex items-start gap-1.5 break-words"
                        >
                          <span
                            className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400"
                            aria-hidden
                          />
                          <span>{pt}</span>
                        </li>
                      ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <div className="relative z-10 flex min-h-[280px] sm:min-h-[360px] flex-col justify-center bg-gradient-to-r from-[#0B0F19]/92 via-[#0B0F19]/78 to-[#0B0F19]/20 p-5 text-white sm:p-8">
              <div className="max-w-full sm:max-w-[68%]">
                {overlay.eyebrow ? (
                  <span className="inline-block text-[11px] font-bold uppercase tracking-[0.14em] text-sky-400">
                    {overlay.eyebrow}
                  </span>
                ) : null}
                <h3 className="mt-2 text-xl font-extrabold leading-tight tracking-tight sm:text-2xl break-words">
                  {overlay.headline}
                </h3>
                {overlay.subheading ? (
                  <p className="mt-2 text-xs leading-relaxed text-slate-200 sm:text-sm break-words">
                    {overlay.subheading}
                  </p>
                ) : null}
              </div>
            </div>
          )
        ) : (
          <div className="min-h-[280px] sm:min-h-[360px]" aria-hidden />
        )}
      </div>

      {overlay?.messengerTrace ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#0F1420] px-4 py-2 text-[11px] text-slate-300">
          <div className="flex items-center gap-1.5">
            {overlay.messengerTrace.webResearchGrounded ? (
              <Globe className="h-3.5 w-3.5 text-emerald-400" aria-hidden />
            ) : (
              <Cpu className="h-3.5 w-3.5 text-sky-400" aria-hidden />
            )}
            <span className="font-semibold text-sky-300">
              Universal Messenger V3:
            </span>
            <span>{overlay.messengerTrace.visualSkeletonSummary}</span>
          </div>
          <span className="rounded bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] text-sky-200">
            {overlay.messengerTrace.webResearchGrounded
              ? `Web-Researched (${overlay.messengerTrace.researchSourceCount || 1}+ sources) · `
              : ""}
            {overlay.messengerTrace.textStrategistSource}
          </span>
        </div>
      ) : null}

      {showToolbar ? (
        <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#14171D] px-4 py-2.5 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
              <Sparkles className="h-3 w-3" aria-hidden />
              <span>AI Visual · {record.mode}</span>
            </span>
            <span className="hidden text-[11px] text-slate-400 sm:inline">
              {record.modelUsed.replace("@cf/", "")}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleDownloadPng()}
              disabled={exporting}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2.5 text-[11px] font-semibold text-white transition hover:bg-white/10 disabled:opacity-50"
            >
              <Download className="h-3 w-3" aria-hidden />
              <span>{exporting ? "Exporting..." : "1200×675 PNG"}</span>
            </button>
            {onReplaceClick ? (
              <button
                type="button"
                onClick={onReplaceClick}
                className="inline-flex h-7 items-center gap-1 rounded-md border border-[#7892FF]/40 bg-[#3B5BDB]/20 px-2.5 text-[11px] font-semibold text-[#C7D2FE] transition hover:bg-[#3B5BDB]/35"
              >
                <Sparkles className="h-3 w-3" aria-hidden />
                <span>Regenerate</span>
              </button>
            ) : null}
            {onRevertClick ? (
              <button
                type="button"
                onClick={onRevertClick}
                className="inline-flex h-7 items-center gap-1 rounded-md border border-white/15 bg-transparent px-2 text-[11px] font-medium text-slate-300 transition hover:bg-white/10"
              >
                <RotateCcw className="h-3 w-3" aria-hidden />
                <span>Revert to SVG</span>
              </button>
            ) : null}
          </div>
        </figcaption>
      ) : null}
    </figure>
  );
}
