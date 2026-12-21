"use client";

import React, { useState } from "react";
import {
  Activity,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Code,
  Compass,
  Cpu,
  Database,
  Download,
  FileText,
  Globe,
  Layers,
  Lightbulb,
  Link2,
  Lock,
  Rocket,
  RotateCcw,
  Search,
  Settings,
  Shield,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import type {
  InfographicStageIconKey,
  InfographicSurfacePreset,
  WriterAiImageOverlay,
  WriterAiImageRecord,
  WriterAiInfographicStageSlot,
  WriterAiStatCard,
} from "./types";

export interface SurfaceThemeTokens {
  label: string;
  isLight: boolean;
  bgHex: string;
  bgGradEndHex: string;
  dotColor: string;
  cardBg: string;
  cardBorder: string;
  titleColor: string;
  subtitleColor: string;
  bodyColor: string;
  mutedColor: string;
  pillBg: string;
  pillText: string;
  footerBg: string;
  barTrackBg: string;
}

export const SURFACE_THEMES: Record<InfographicSurfacePreset, SurfaceThemeTokens> = {
  "obsidian-dark": {
    label: "Obsidian Dark",
    isLight: false,
    bgHex: "#090E1A",
    bgGradEndHex: "#0F172A",
    dotColor: "rgba(148, 163, 184, 0.12)",
    cardBg: "#111827",
    cardBorder: "rgba(148, 163, 184, 0.18)",
    titleColor: "#F8FAFC",
    subtitleColor: "#94A3B8",
    bodyColor: "#CBD5E1",
    mutedColor: "#94A3B8",
    pillBg: "rgba(30, 41, 59, 0.9)",
    pillText: "#CBD5E1",
    footerBg: "rgba(15, 23, 42, 0.95)",
    barTrackBg: "rgba(51, 65, 85, 0.78)",
  },
  "editorial-white": {
    label: "Editorial White",
    isLight: true,
    bgHex: "#FFFFFF",
    bgGradEndHex: "#F8FAFC",
    dotColor: "rgba(15, 23, 42, 0.07)",
    cardBg: "#FFFFFF",
    cardBorder: "#E2E8F0",
    titleColor: "#0F172A",
    subtitleColor: "#475569",
    bodyColor: "#334155",
    mutedColor: "#64748B",
    pillBg: "#F1F5F9",
    pillText: "#334155",
    footerBg: "#F8FAFC",
    barTrackBg: "#E2E8F0",
  },
  "warm-paper": {
    label: "Warm Paper",
    isLight: true,
    bgHex: "#FAF7F2",
    bgGradEndHex: "#F3EDE2",
    dotColor: "rgba(120, 113, 108, 0.10)",
    cardBg: "#FFFFFF",
    cardBorder: "#E7E0D4",
    titleColor: "#1C1917",
    subtitleColor: "#57534E",
    bodyColor: "#44403C",
    mutedColor: "#78716C",
    pillBg: "#F5F0E6",
    pillText: "#44403C",
    footerBg: "#F3EDE2",
    barTrackBg: "#E7E0D4",
  },
  "midnight-navy": {
    label: "Midnight Navy",
    isLight: false,
    bgHex: "#060B18",
    bgGradEndHex: "#0C1933",
    dotColor: "rgba(56, 189, 248, 0.11)",
    cardBg: "#0E172C",
    cardBorder: "rgba(56, 189, 248, 0.22)",
    titleColor: "#FFFFFF",
    subtitleColor: "#93C5FD",
    bodyColor: "#E2E8F0",
    mutedColor: "#94A3B8",
    pillBg: "rgba(15, 23, 42, 0.92)",
    pillText: "#BAE6FD",
    footerBg: "rgba(10, 18, 36, 0.95)",
    barTrackBg: "rgba(30, 58, 138, 0.45)",
  },
  "soft-slate": {
    label: "Soft Slate",
    isLight: false,
    bgHex: "#111622",
    bgGradEndHex: "#1A2234",
    dotColor: "rgba(203, 213, 225, 0.09)",
    cardBg: "#1E2638",
    cardBorder: "rgba(203, 213, 225, 0.16)",
    titleColor: "#F8FAFC",
    subtitleColor: "#94A3B8",
    bodyColor: "#E2E8F0",
    mutedColor: "#94A3B8",
    pillBg: "rgba(30, 41, 59, 0.85)",
    pillText: "#E2E8F0",
    footerBg: "rgba(15, 23, 42, 0.9)",
    barTrackBg: "rgba(71, 85, 105, 0.65)",
  },
};

function getSurfaceTokens(overlay?: WriterAiImageOverlay): SurfaceThemeTokens {
  const key: InfographicSurfacePreset =
    overlay?.surfacePreset && overlay.surfacePreset in SURFACE_THEMES
      ? overlay.surfacePreset
      : "obsidian-dark";
  return SURFACE_THEMES[key];
}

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
  lineWidth = 1.4,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

function drawCleanBrandSurfaceCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  tokens: SurfaceThemeTokens,
  accentHex: string,
) {
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, tokens.bgHex);
  grad.addColorStop(1, tokens.bgGradEndHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = tokens.dotColor;
  for (let gx = 24; gx < width; gx += 28) {
    for (let gy = 24; gy < height; gy += 28) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, width, 4);
}

function StageIconSvg({
  iconKey,
  colorHex,
  sizeClass = "h-4 w-4",
}: {
  iconKey: InfographicStageIconKey;
  colorHex: string;
  sizeClass?: string;
}) {
  const props = {
    className: `${sizeClass} shrink-0`,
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
    case "cpu":
      return <Cpu {...props} />;
    case "globe":
      return <Globe {...props} />;
    case "bar-chart":
      return <BarChart3 {...props} />;
    case "check-circle":
      return <CheckCircle2 {...props} />;
    case "compass":
      return <Compass {...props} />;
    case "database":
      return <Database {...props} />;
    case "code":
      return <Code {...props} />;
    case "users":
      return <Users {...props} />;
    case "lock":
      return <Lock {...props} />;
    case "rocket":
      return <Rocket {...props} />;
    case "award":
      return <Award {...props} />;
    case "book-open":
      return <BookOpen {...props} />;
    case "link":
      return <Link2 {...props} />;
    case "lightbulb":
      return <Lightbulb {...props} />;
    case "activity":
      return <Activity {...props} />;
    default:
      return <Sparkles {...props} />;
  }
}

function drawCanvasStatCard(
  ctx: CanvasRenderingContext2D,
  card: WriterAiStatCard,
  tokens: SurfaceThemeTokens,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  drawRoundedPanel(ctx, x, y, w, h, 14, tokens.cardBg, tokens.cardBorder, 1.2);

  ctx.fillStyle = card.accentHex;
  ctx.fillRect(x + 16, y, w - 32, 3);

  ctx.fillStyle = tokens.titleColor;
  ctx.font = "800 16px Inter, system-ui, sans-serif";
  ctx.fillText(`${card.cardNumber}. ${card.title}`.slice(0, 36), x + 20, y + 32);

  const badgeText = card.sourceBadge.slice(0, 24);
  ctx.font = "600 11px Inter, system-ui, sans-serif";
  const badgeW = Math.min(175, ctx.measureText(badgeText).width + 18);
  drawRoundedPanel(
    ctx,
    x + w - badgeW - 16,
    y + 14,
    badgeW,
    22,
    11,
    tokens.pillBg,
    tokens.cardBorder,
    1,
  );
  ctx.fillStyle = tokens.pillText;
  ctx.fillText(badgeText, x + w - badgeW - 7, y + 29);

  ctx.fillStyle = tokens.subtitleColor;
  ctx.font = "500 12px Inter, system-ui, sans-serif";
  ctx.fillText(card.subtitle.slice(0, 64), x + 20, y + 52);

  ctx.fillStyle = card.accentHex;
  ctx.font = "900 30px Inter, system-ui, sans-serif";
  ctx.fillText(card.heroMetric.slice(0, 12), x + 20, y + 104);

  ctx.fillStyle = tokens.bodyColor;
  ctx.font = "400 12.5px Inter, system-ui, sans-serif";
  let ey = y + 128;
  for (const line of wrapCanvasText(ctx, card.explanation, 220, 4)) {
    ctx.fillText(line, x + 20, ey);
    ey += 17;
  }

  const chartX = x + 262;
  const chartW = w - 282;

  if (card.chartType === "donut-ring") {
    const cx = chartX + chartW / 2;
    const cy = y + 128;
    const r = 46;
    const pct = Math.max(5, Math.min(100, card.donutPercent ?? 45)) / 100;

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = tokens.barTrackBg;
    ctx.lineWidth = 11;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
    ctx.strokeStyle = card.accentHex;
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = tokens.titleColor;
    ctx.font = "800 17px Inter, system-ui, sans-serif";
    ctx.fillText(
      (card.donutCenterValue || `${Math.round(pct * 100)}%`).slice(0, 7),
      cx,
      cy + 3,
    );
    ctx.fillStyle = tokens.mutedColor;
    ctx.font = "700 8.5px Inter, system-ui, sans-serif";
    ctx.fillText(
      (card.donutCenterLabel || "SHARE").toUpperCase().slice(0, 10),
      cx,
      cy + 18,
    );
    ctx.textAlign = "left";
  } else if (
    card.chartType === "stacked-split" &&
    card.bars &&
    card.bars.length >= 2
  ) {
    const b0 = card.bars[0];
    const b1 = card.bars[1];
    const total = Math.max(1, b0.percent + b1.percent);
    const pct0 = Math.round((b0.percent / total) * 100);
    const pct1 = 100 - pct0;
    const w0 = Math.round((pct0 / 100) * chartW);
    const barY = y + 96;
    const barH = 26;

    ctx.fillStyle = b0.colorHex || "#F59E0B";
    ctx.beginPath();
    ctx.roundRect(chartX, barY, Math.max(24, w0), barH, [6, 0, 0, 6]);
    ctx.fill();

    ctx.fillStyle = b1.colorHex || "#475569";
    ctx.beginPath();
    ctx.roundRect(
      chartX + w0,
      barY,
      Math.max(24, chartW - w0),
      barH,
      [0, 6, 6, 0],
    );
    ctx.fill();

    ctx.fillStyle = "#0F172A";
    ctx.font = "800 11px Inter, system-ui, sans-serif";
    ctx.fillText(`${pct0}%`, chartX + 10, barY + 17);

    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(`${pct1}%`, chartX + w0 + 8, barY + 17);

    ctx.fillStyle = tokens.bodyColor;
    ctx.font = "500 11px Inter, system-ui, sans-serif";
    ctx.fillText(`● ${b0.label}   ● ${b1.label}`, chartX, barY + 46);
  } else if (card.bars && card.bars.length >= 2) {
    let by = y + 92;
    for (const bar of card.bars.slice(0, 2)) {
      ctx.fillStyle = tokens.bodyColor;
      ctx.font = "600 12px Inter, system-ui, sans-serif";
      ctx.fillText(bar.label.slice(0, 24), chartX, by);

      ctx.textAlign = "right";
      ctx.fillStyle = bar.colorHex || card.accentHex;
      ctx.font = "700 12px Inter, system-ui, sans-serif";
      ctx.fillText(bar.valueText.slice(0, 16), chartX + chartW, by);
      ctx.textAlign = "left";

      ctx.fillStyle = tokens.barTrackBg;
      ctx.beginPath();
      ctx.roundRect(chartX, by + 8, chartW, 13, 6.5);
      ctx.fill();

      const fillW = Math.max(
        14,
        Math.round((Math.min(100, bar.percent) / 100) * chartW),
      );
      ctx.fillStyle = bar.colorHex || card.accentHex;
      ctx.beginPath();
      ctx.roundRect(chartX, by + 8, fillW, 13, 6.5);
      ctx.fill();

      by += 48;
    }
  }
}

/**
 * Exports any V4 Clean Brand Surface Infographic or Photo Visual to a crisp 1200×675 PNG.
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

  const overlay = record.overlay;
  const tokens = getSurfaceTokens(overlay);
  const accentHex = overlay?.brandAccentHex || "#38BDF8";

  if (record.imageDataUrl && record.mode !== "hybrid-infographic") {
    const baseImg = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Failed to load base AI image."));
      img.src = record.imageDataUrl;
    });
    if (record.mode === "editorial-photo" || !overlay) {
      canvas.width = baseImg.naturalWidth || width;
      canvas.height = baseImg.naturalHeight || height;
      ctx.drawImage(baseImg, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL("image/png");
    }
    const scale = Math.max(width / baseImg.width, height / baseImg.height);
    const drawW = baseImg.width * scale;
    const drawH = baseImg.height * scale;
    ctx.drawImage(
      baseImg,
      (width - drawW) / 2,
      (height - drawH) / 2,
      drawW,
      drawH,
    );
  } else {
    drawCleanBrandSurfaceCanvas(ctx, width, height, tokens, accentHex);
  }

  if (record.mode !== "editorial-photo" && overlay) {
    const layout = overlay.layout || "pillar-anatomy";
    const stages = overlay.stages || [];

    if (
      record.mode === "hybrid-infographic" &&
      layout === "stats-dashboard" &&
      overlay.statsCards &&
      overlay.statsCards.length >= 2
    ) {
      const eyebrowText = (
        overlay.eyebrow || "DATA INTELLIGENCE REPORT"
      ).toUpperCase();
      ctx.font = "700 11px Inter, system-ui, sans-serif";
      const ew = Math.min(420, ctx.measureText(eyebrowText).width + 24);
      drawRoundedPanel(ctx, 40, 22, ew, 24, 12, tokens.pillBg, accentHex, 1);
      ctx.fillStyle = accentHex;
      ctx.fillText(eyebrowText, 52, 38);

      ctx.fillStyle = tokens.titleColor;
      ctx.font = "900 30px Inter, system-ui, sans-serif";
      ctx.fillText(overlay.headline.slice(0, 56), 40, 82);

      if (overlay.subheading) {
        ctx.fillStyle = tokens.subtitleColor;
        ctx.font = "500 13.5px Inter, system-ui, sans-serif";
        ctx.fillText(overlay.subheading.slice(0, 100), 40, 106);
      }

      if (overlay.strategicPivotBadge) {
        drawRoundedPanel(
          ctx,
          width - 275,
          30,
          235,
          56,
          12,
          tokens.cardBg,
          accentHex,
          1.4,
        );
        ctx.textAlign = "right";
        ctx.fillStyle = accentHex;
        ctx.font = "700 10.5px Inter, system-ui, sans-serif";
        ctx.fillText(overlay.strategicPivotBadge.label, width - 54, 51);
        ctx.fillStyle = tokens.titleColor;
        ctx.font = "800 15px Inter, system-ui, sans-serif";
        ctx.fillText(
          overlay.strategicPivotBadge.value.slice(0, 26),
          width - 54,
          73,
        );
        ctx.textAlign = "left";
      }

      const cardW = 548;
      const cardH = 224;
      overlay.statsCards.slice(0, 4).forEach((card, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        drawCanvasStatCard(
          ctx,
          card,
          tokens,
          40 + col * (cardW + 24),
          128 + row * (cardH + 18),
          cardW,
          cardH,
        );
      });

      ctx.fillStyle = tokens.footerBg;
      ctx.fillRect(0, height - 46, width, 46);
      ctx.fillStyle = tokens.titleColor;
      ctx.font = "700 12px Inter, system-ui, sans-serif";
      if (overlay.keyTakeaway) {
        ctx.fillText(
          `Key Takeaway: ${overlay.keyTakeaway.slice(0, 96)}`,
          40,
          height - 19,
        );
      }
      if (overlay.sourcesLine) {
        ctx.textAlign = "right";
        ctx.fillStyle = tokens.mutedColor;
        ctx.font = "500 11px Inter, system-ui, sans-serif";
        ctx.fillText(overlay.sourcesLine.slice(0, 72), width - 40, height - 19);
        ctx.textAlign = "left";
      }
      return canvas.toDataURL("image/png");
    }

    if (
      record.mode === "hybrid-infographic" &&
      layout === "pillar-anatomy" &&
      overlay.pillarColumns &&
      overlay.pillarColumns.length >= 2
    ) {
      ctx.fillStyle = accentHex;
      ctx.font = "700 12px Inter, system-ui, sans-serif";
      ctx.fillText(
        (overlay.eyebrow || "STRATEGIC PILLAR BREAKDOWN").toUpperCase(),
        44,
        44,
      );
      ctx.fillStyle = tokens.titleColor;
      ctx.font = "900 32px Inter, system-ui, sans-serif";
      ctx.fillText(overlay.headline.slice(0, 58), 44, 84);
      if (overlay.subheading) {
        ctx.fillStyle = tokens.subtitleColor;
        ctx.font = "500 14px Inter, system-ui, sans-serif";
        ctx.fillText(overlay.subheading.slice(0, 108), 44, 110);
      }

      const cols = overlay.pillarColumns.slice(0, 3);
      const colW = 356;
      const gap = 22;
      cols.forEach((col, idx) => {
        const x = 44 + idx * (colW + gap);
        const y = 138;
        const h = 456;
        drawRoundedPanel(ctx, x, y, colW, h, 16, tokens.cardBg, tokens.cardBorder);
        ctx.fillStyle = col.colorHex;
        ctx.fillRect(x + 18, y, colW - 36, 4);

        ctx.fillStyle = col.colorHex;
        ctx.font = "800 11px Inter, system-ui, sans-serif";
        ctx.fillText(col.badge, x + 22, y + 34);

        ctx.fillStyle = tokens.titleColor;
        ctx.font = "800 20px Inter, system-ui, sans-serif";
        let cy = y + 66;
        for (const tl of wrapCanvasText(ctx, col.title, colW - 44, 2)) {
          ctx.fillText(tl, x + 22, cy);
          cy += 25;
        }

        ctx.fillStyle = tokens.subtitleColor;
        ctx.font = "500 13.5px Inter, system-ui, sans-serif";
        cy += 6;
        for (const sl of wrapCanvasText(ctx, col.summary, colW - 44, 3)) {
          ctx.fillText(sl, x + 22, cy);
          cy += 19;
        }

        cy += 18;
        ctx.fillStyle = tokens.bodyColor;
        ctx.font = "500 14px Inter, system-ui, sans-serif";
        for (const bullet of col.bullets.slice(0, 3)) {
          for (const bl of wrapCanvasText(ctx, `▸ ${bullet}`, colW - 44, 3)) {
            ctx.fillText(bl, x + 22, cy);
            cy += 21;
          }
          cy += 12;
        }
      });

      if (overlay.keyTakeaway) {
        ctx.fillStyle = tokens.footerBg;
        ctx.fillRect(0, height - 48, width, 48);
        ctx.fillStyle = tokens.titleColor;
        ctx.font = "700 13px Inter, system-ui, sans-serif";
        ctx.fillText(
          `Key Takeaway: ${overlay.keyTakeaway.slice(0, 115)}`,
          44,
          height - 19,
        );
      }
      return canvas.toDataURL("image/png");
    }

    if (
      record.mode === "hybrid-infographic" &&
      layout === "checklist" &&
      overlay.checklistItems &&
      overlay.checklistItems.length >= 2
    ) {
      ctx.fillStyle = accentHex;
      ctx.font = "700 12px Inter, system-ui, sans-serif";
      ctx.fillText(
        (overlay.eyebrow || "ACTIONABLE EXECUTION CHECKLIST").toUpperCase(),
        44,
        44,
      );
      ctx.fillStyle = tokens.titleColor;
      ctx.font = "900 32px Inter, system-ui, sans-serif";
      ctx.fillText(overlay.headline.slice(0, 58), 44, 84);

      const items = overlay.checklistItems.slice(0, 6);
      const cardW = 544;
      const cardH = 148;
      items.forEach((item, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const x = 44 + col * (cardW + 24);
        const y = 118 + row * (cardH + 16);
        drawRoundedPanel(ctx, x, y, cardW, cardH, 14, tokens.cardBg, tokens.cardBorder);

        const pColor =
          item.priority === "High Impact"
            ? "#F43F5E"
            : item.priority === "Quick Win"
              ? "#10B981"
              : "#38BDF8";
        ctx.fillStyle = pColor;
        ctx.font = "800 11px Inter, system-ui, sans-serif";
        ctx.fillText(
          `✓ ${item.category.toUpperCase()} · ${item.priority.toUpperCase()}`,
          x + 20,
          y + 30,
        );

        ctx.fillStyle = tokens.titleColor;
        ctx.font = "800 18px Inter, system-ui, sans-serif";
        ctx.fillText(item.title.slice(0, 44), x + 20, y + 60);

        ctx.fillStyle = tokens.bodyColor;
        ctx.font = "400 14px Inter, system-ui, sans-serif";
        let dy = y + 88;
        for (const dl of wrapCanvasText(ctx, item.detail, cardW - 40, 2)) {
          ctx.fillText(dl, x + 20, dy);
          dy += 20;
        }
      });
      return canvas.toDataURL("image/png");
    }

    if (
      record.mode === "hybrid-infographic" &&
      layout === "custom-svg" &&
      overlay.customSvg
    ) {
      ctx.fillStyle = accentHex;
      ctx.font = "700 12px Inter, system-ui, sans-serif";
      ctx.fillText((overlay.eyebrow || "CUSTOM VECTOR DIAGRAM").toUpperCase(), 44, 38);
      ctx.fillStyle = tokens.titleColor;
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
        // Keep clean surface + header
      }
      return canvas.toDataURL("image/png");
    }

    ctx.fillStyle = accentHex;
    ctx.font = "700 13px Inter, system-ui, sans-serif";
    ctx.fillText((overlay.eyebrow || "EDITORIAL VISUAL").toUpperCase(), 48, 52);

    ctx.fillStyle = tokens.titleColor;
    ctx.font = "900 34px Inter, system-ui, sans-serif";
    let hy = 94;
    for (const line of wrapCanvasText(ctx, overlay.headline, width - 96, 2)) {
      ctx.fillText(line, 48, hy);
      hy += 42;
    }

    if (layout === "comparison" && overlay.comparison) {
      const cardTop = hy + 18;
      const cardW = 536;
      const cardH = height - cardTop - 44;
      [overlay.comparison.left, overlay.comparison.right].forEach((col, i) => {
        const x = 48 + i * (cardW + 32);
        drawRoundedPanel(ctx, x, cardTop, cardW, cardH, 16, tokens.cardBg, tokens.cardBorder);
        ctx.fillStyle = i === 0 ? "#38BDF8" : "#10B981";
        ctx.fillRect(x + 18, cardTop, cardW - 36, 4);
        ctx.fillStyle = tokens.titleColor;
        ctx.font = "800 22px Inter, system-ui, sans-serif";
        ctx.fillText(col.title.slice(0, 34), x + 26, cardTop + 48);
        ctx.fillStyle = tokens.bodyColor;
        ctx.font = "500 16px Inter, system-ui, sans-serif";
        let py = cardTop + 92;
        for (const pt of col.points.slice(0, 3)) {
          for (const pl of wrapCanvasText(ctx, `• ${pt}`, cardW - 52, 3)) {
            ctx.fillText(pl, x + 26, py);
            py += 24;
          }
          py += 14;
        }
      });
    } else if (stages.length >= 3) {
      const count = Math.min(stages.length, layout === "timeline" || layout === "funnel" ? 5 : 4);
      const gap = 16;
      const cardW = Math.floor((width - 96 - gap * (count - 1)) / count);
      const cardY = hy + 28;
      const cardH = height - cardY - 52;
      stages.slice(0, count).forEach((st, idx) => {
        const x = 48 + idx * (cardW + gap);
        drawRoundedPanel(ctx, x, cardY, cardW, cardH, 14, tokens.cardBg, tokens.cardBorder);
        ctx.fillStyle = st.colorHex;
        ctx.fillRect(x + 14, cardY, cardW - 28, 4);
        ctx.font = "800 12px Inter, system-ui, sans-serif";
        ctx.fillText(st.tag || `STEP 0${idx + 1}`, x + 16, cardY + 34);
        ctx.fillStyle = tokens.titleColor;
        ctx.font = "800 16px Inter, system-ui, sans-serif";
        let ty = cardY + 64;
        for (const tl of wrapCanvasText(ctx, st.title, cardW - 32, 3)) {
          ctx.fillText(tl, x + 16, ty);
          ty += 21;
        }
        ctx.fillStyle = tokens.bodyColor;
        ctx.font = "400 13.5px Inter, system-ui, sans-serif";
        ty += 12;
        for (const dl of wrapCanvasText(ctx, st.detail, cardW - 32, 7)) {
          ctx.fillText(dl, x + 16, ty);
          ty += 19;
        }
      });
    } else if (overlay.subheading) {
      ctx.fillStyle = tokens.bodyColor;
      ctx.font = "400 22px Inter, system-ui, sans-serif";
      let sy = hy + 18;
      for (const sl of wrapCanvasText(ctx, overlay.subheading, 760, 4)) {
        ctx.fillText(sl, 48, sy);
        sy += 32;
      }
    }
  }

  return canvas.toDataURL("image/png");
}

function StatCardMiniChart({
  card,
  tokens,
}: {
  card: WriterAiStatCard;
  tokens: SurfaceThemeTokens;
}) {
  if (card.chartType === "donut-ring") {
    const pct = Math.max(5, Math.min(100, card.donutPercent ?? 45));
    const r = 40;
    const circ = 2 * Math.PI * r;
    const dash = (pct / 100) * circ;
    return (
      <div className="flex shrink-0 items-center justify-center">
        <svg
          viewBox="0 0 112 112"
          className="h-[96px] w-[96px]"
          role="img"
          aria-label={`${card.title}: ${card.donutCenterValue || `${pct}%`}`}
        >
          <circle
            cx="56"
            cy="56"
            r={r}
            fill="none"
            stroke={tokens.barTrackBg}
            strokeWidth="10"
          />
          <circle
            cx="56"
            cy="56"
            r={r}
            fill="none"
            stroke={card.accentHex}
            strokeWidth="10"
            strokeDasharray={`${dash} ${circ}`}
            strokeLinecap="round"
            transform="rotate(-90 56 56)"
          />
          <text
            x="56"
            y="54"
            textAnchor="middle"
            fill={tokens.titleColor}
            fontSize="15"
            fontWeight="800"
          >
            {(card.donutCenterValue || `${pct}%`).slice(0, 7)}
          </text>
          <text
            x="56"
            y="69"
            textAnchor="middle"
            fill={tokens.mutedColor}
            fontSize="7.5"
            fontWeight="700"
          >
            {(card.donutCenterLabel || "SHARE").toUpperCase().slice(0, 10)}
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
        <div
          className="flex h-6 w-full overflow-hidden rounded-md text-[10px] font-extrabold"
          style={{ backgroundColor: tokens.barTrackBg }}
        >
          <div
            className="flex items-center justify-center px-1.5 text-slate-950"
            style={{
              width: `${pct0}%`,
              backgroundColor: b0.colorHex || "#F59E0B",
            }}
          >
            <span className="truncate">{pct0}%</span>
          </div>
          <div
            className="flex items-center justify-center px-1.5 text-white"
            style={{
              width: `${pct1}%`,
              backgroundColor: b1.colorHex || "#475569",
            }}
          >
            <span className="truncate">{pct1}%</span>
          </div>
        </div>
        <div
          className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px]"
          style={{ color: tokens.bodyColor }}
        >
          <span className="inline-flex items-center gap-1">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: b0.colorHex || "#F59E0B" }}
            />
            {b0.label} ({pct0}%)
          </span>
          <span className="inline-flex items-center gap-1">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: b1.colorHex || "#475569" }}
            />
            {b1.label} ({pct1}%)
          </span>
        </div>
        {card.footnote ? (
          <p
            className="text-[10px] leading-snug"
            style={{ color: tokens.mutedColor }}
          >
            {card.footnote}
          </p>
        ) : null}
      </div>
    );
  }

  const bars = card.bars || [];
  return (
    <div className="flex-1 space-y-2.5">
      {bars.slice(0, 2).map((bar, idx) => (
        <div key={`${card.id}-bar-${idx}`} className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-[10px]">
            <span className="font-medium" style={{ color: tokens.bodyColor }}>
              {bar.label}
            </span>
            <span
              className="shrink-0 font-bold"
              style={{ color: bar.colorHex || card.accentHex }}
            >
              {bar.valueText}
            </span>
          </div>
          <div
            className="h-2.5 w-full overflow-hidden rounded-full"
            style={{ backgroundColor: tokens.barTrackBg }}
          >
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

function StatsDashboardInfographicOverlay({
  overlay,
  tokens,
  accentHex,
  editable,
  onHeadlineBlur,
}: {
  overlay: WriterAiImageOverlay;
  tokens: SurfaceThemeTokens;
  accentHex: string;
  editable?: boolean;
  onHeadlineBlur?: (val: string) => void;
}) {
  const cards = (overlay.statsCards || []).slice(0, 4);
  return (
    <div
      className="relative z-10 flex min-h-[380px] flex-col justify-between p-5 sm:p-6"
      data-testid="stats-dashboard-overlay"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <span
            className="inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em]"
            style={{
              borderColor: `${accentHex}55`,
              backgroundColor: `${accentHex}18`,
              color: accentHex,
            }}
          >
            {overlay.eyebrow || "DATA INTELLIGENCE REPORT"}
          </span>
          <h3
            contentEditable={editable}
            suppressContentEditableWarning
            onBlur={(e) => onHeadlineBlur?.(e.currentTarget.textContent || "")}
            className={`mt-1.5 text-lg font-black leading-tight tracking-tight sm:text-2xl break-words ${
              editable ? "rounded px-1 outline-dashed outline-1 outline-sky-400" : ""
            }`}
            style={{ color: tokens.titleColor }}
          >
            {overlay.headline}
          </h3>
          {overlay.subheading ? (
            <p
              className="mt-1 text-xs leading-snug break-words"
              style={{ color: tokens.subtitleColor }}
            >
              {overlay.subheading}
            </p>
          ) : null}
        </div>

        {overlay.strategicPivotBadge ? (
          <div
            className="shrink-0 rounded-xl border px-3.5 py-2 text-right shadow-xs"
            style={{
              borderColor: `${accentHex}55`,
              backgroundColor: tokens.cardBg,
            }}
          >
            <div
              className="text-[10px] font-bold uppercase tracking-wider"
              style={{ color: accentHex }}
            >
              {overlay.strategicPivotBadge.label}
            </div>
            <div
              className="mt-0.5 text-xs font-black sm:text-sm"
              style={{ color: tokens.titleColor }}
            >
              {overlay.strategicPivotBadge.value}
            </div>
          </div>
        ) : null}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
        {cards.map((card) => (
          <div
            key={card.id}
            className="relative flex flex-col justify-between overflow-hidden rounded-xl border p-4 shadow-xs"
            style={{
              backgroundColor: tokens.cardBg,
              borderColor: tokens.cardBorder,
            }}
          >
            <div
              className="absolute inset-x-3 top-0 h-[3px] rounded-b-full"
              style={{ backgroundColor: card.accentHex }}
            />
            <div className="flex items-start justify-between gap-2 pt-0.5">
              <div className="min-w-0">
                <h4
                  className="text-xs font-extrabold leading-snug sm:text-sm break-words"
                  style={{ color: tokens.titleColor }}
                >
                  {card.cardNumber}. {card.title}
                </h4>
                <p
                  className="mt-0.5 text-[10px] leading-snug break-words"
                  style={{ color: tokens.subtitleColor }}
                >
                  {card.subtitle}
                </p>
              </div>
              <span
                className="shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-semibold"
                style={{
                  borderColor: tokens.cardBorder,
                  backgroundColor: tokens.pillBg,
                  color: tokens.pillText,
                }}
              >
                {card.sourceBadge}
              </span>
            </div>

            <div className="mt-3.5 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="shrink-0 sm:w-[44%]">
                <div
                  className="whitespace-nowrap text-2xl font-black leading-none tracking-tight"
                  style={{ color: card.accentHex }}
                >
                  {card.heroMetric}
                </div>
                <p
                  className="mt-2 text-[11px] leading-snug break-words"
                  style={{ color: tokens.bodyColor }}
                >
                  {card.explanation}
                </p>
              </div>
              <StatCardMiniChart card={card} tokens={tokens} />
            </div>
          </div>
        ))}
      </div>

      {overlay.keyTakeaway || overlay.sourcesLine ? (
        <div
          className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 text-[11px]"
          style={{ borderColor: tokens.cardBorder }}
        >
          {overlay.keyTakeaway ? (
            <p
              className="min-w-0 flex-1 break-words"
              style={{ color: tokens.bodyColor }}
            >
              <span
                className="font-extrabold"
                style={{ color: tokens.titleColor }}
              >
                Key Takeaway:{" "}
              </span>
              {overlay.keyTakeaway}
            </p>
          ) : null}
          {overlay.sourcesLine ? (
            <span
              className="shrink-0 text-[10px]"
              style={{ color: tokens.mutedColor }}
            >
              {overlay.sourcesLine}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function PillarAnatomyInfographicOverlay({
  overlay,
  tokens,
  accentHex,
  editable,
  onHeadlineBlur,
}: {
  overlay: WriterAiImageOverlay;
  tokens: SurfaceThemeTokens;
  accentHex: string;
  editable?: boolean;
  onHeadlineBlur?: (val: string) => void;
}) {
  const cols = (overlay.pillarColumns || []).slice(0, 3);
  return (
    <div
      className="relative z-10 flex min-h-[380px] flex-col justify-between p-5 sm:p-6"
      data-testid="pillar-anatomy-overlay"
    >
      <div>
        <span
          className="inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em]"
          style={{
            borderColor: `${accentHex}55`,
            backgroundColor: `${accentHex}18`,
            color: accentHex,
          }}
        >
          {overlay.eyebrow || "STRATEGIC PILLAR BREAKDOWN"}
        </span>
        <h3
          contentEditable={editable}
          suppressContentEditableWarning
          onBlur={(e) => onHeadlineBlur?.(e.currentTarget.textContent || "")}
          className={`mt-1.5 text-lg font-black leading-tight tracking-tight sm:text-2xl break-words ${
            editable ? "rounded px-1 outline-dashed outline-1 outline-sky-400" : ""
          }`}
          style={{ color: tokens.titleColor }}
        >
          {overlay.headline}
        </h3>
        {overlay.subheading ? (
          <p
            className="mt-1 text-xs leading-snug break-words"
            style={{ color: tokens.subtitleColor }}
          >
            {overlay.subheading}
          </p>
        ) : null}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {cols.map((col) => (
          <div
            key={col.id}
            className="relative flex flex-col justify-between overflow-hidden rounded-xl border p-4 shadow-xs"
            style={{
              backgroundColor: tokens.cardBg,
              borderColor: tokens.cardBorder,
            }}
          >
            <div
              className="absolute inset-x-3 top-0 h-[3px] rounded-b-full"
              style={{ backgroundColor: col.colorHex }}
            />
            <div>
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span
                  className="text-[10px] font-extrabold uppercase tracking-wider"
                  style={{ color: col.colorHex }}
                >
                  {col.badge}
                </span>
                <span
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border"
                  style={{
                    backgroundColor: `${col.colorHex}18`,
                    borderColor: `${col.colorHex}45`,
                  }}
                >
                  <StageIconSvg iconKey={col.iconKey} colorHex={col.colorHex} />
                </span>
              </div>

              <h4
                className="mt-2.5 text-sm font-black leading-snug break-words"
                style={{ color: tokens.titleColor }}
              >
                {col.title}
              </h4>
              <p
                className="mt-1 text-[11px] leading-snug break-words"
                style={{ color: tokens.subtitleColor }}
              >
                {col.summary}
              </p>

              <ul className="mt-3 space-y-2 border-t pt-3" style={{ borderColor: tokens.cardBorder }}>
                {col.bullets.slice(0, 3).map((b, idx) => (
                  <li
                    key={`${col.id}-b-${idx}`}
                    className="flex items-start gap-2 text-[11px] leading-snug break-words"
                    style={{ color: tokens.bodyColor }}
                  >
                    <span
                      className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: col.colorHex }}
                    />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      {overlay.keyTakeaway ? (
        <div
          className="mt-4 border-t pt-2.5 text-[11px]"
          style={{ borderColor: tokens.cardBorder, color: tokens.bodyColor }}
        >
          <span className="font-extrabold" style={{ color: tokens.titleColor }}>
            Key Takeaway:{" "}
          </span>
          {overlay.keyTakeaway}
        </div>
      ) : null}
    </div>
  );
}

function ChecklistInfographicOverlay({
  overlay,
  tokens,
  accentHex,
  editable,
  onHeadlineBlur,
}: {
  overlay: WriterAiImageOverlay;
  tokens: SurfaceThemeTokens;
  accentHex: string;
  editable?: boolean;
  onHeadlineBlur?: (val: string) => void;
}) {
  const items = (overlay.checklistItems || []).slice(0, 6);
  return (
    <div
      className="relative z-10 flex min-h-[380px] flex-col justify-between p-5 sm:p-6"
      data-testid="checklist-overlay"
    >
      <div>
        <span
          className="inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em]"
          style={{
            borderColor: `${accentHex}55`,
            backgroundColor: `${accentHex}18`,
            color: accentHex,
          }}
        >
          {overlay.eyebrow || "ACTIONABLE EXECUTION CHECKLIST"}
        </span>
        <h3
          contentEditable={editable}
          suppressContentEditableWarning
          onBlur={(e) => onHeadlineBlur?.(e.currentTarget.textContent || "")}
          className="mt-1.5 text-lg font-black leading-tight sm:text-2xl break-words"
          style={{ color: tokens.titleColor }}
        >
          {overlay.headline}
        </h3>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {items.map((item) => {
          const badgeHex =
            item.priority === "High Impact"
              ? "#F43F5E"
              : item.priority === "Quick Win"
                ? "#10B981"
                : accentHex;
          return (
            <div
              key={item.id}
              className="flex items-start gap-3 rounded-xl border p-3.5 shadow-xs"
              style={{
                backgroundColor: tokens.cardBg,
                borderColor: tokens.cardBorder,
              }}
            >
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0"
                style={{ color: badgeHex }}
                aria-hidden
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span
                    className="text-xs font-extrabold leading-snug break-words"
                    style={{ color: tokens.titleColor }}
                  >
                    {item.title}
                  </span>
                  <span
                    className="rounded-full px-2 py-0.5 text-[9px] font-bold uppercase"
                    style={{
                      backgroundColor: `${badgeHex}1F`,
                      color: badgeHex,
                    }}
                  >
                    {item.priority}
                  </span>
                </div>
                <p
                  className="mt-1 text-[11px] leading-snug break-words"
                  style={{ color: tokens.bodyColor }}
                >
                  {item.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ProcessFlowInfographicOverlay({
  overlay,
  tokens,
  accentHex,
}: {
  overlay: WriterAiImageOverlay;
  tokens: SurfaceThemeTokens;
  accentHex: string;
}) {
  const steps = (overlay.stages || []).slice(0, 4);
  return (
    <div
      className="relative z-10 flex min-h-[360px] flex-col justify-between p-5 sm:p-6"
      data-testid="process-flow-overlay"
    >
      <div>
        <span
          className="inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em]"
          style={{
            borderColor: `${accentHex}55`,
            backgroundColor: `${accentHex}18`,
            color: accentHex,
          }}
        >
          {overlay.eyebrow || "CONNECTED WORKFLOW"}
        </span>
        <h3
          className="mt-1.5 text-lg font-black leading-tight sm:text-2xl break-words"
          style={{ color: tokens.titleColor }}
        >
          {overlay.headline}
        </h3>
        {overlay.subheading ? (
          <p
            className="mt-1 text-xs leading-snug break-words"
            style={{ color: tokens.subtitleColor }}
          >
            {overlay.subheading}
          </p>
        ) : null}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-4">
        {steps.map((st, idx) => (
          <div key={st.slotId} className="relative flex items-stretch">
            <div
              className="flex flex-1 flex-col justify-between rounded-xl border p-4 shadow-xs"
              style={{
                backgroundColor: tokens.cardBg,
                borderColor: tokens.cardBorder,
              }}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[11px] font-black text-white"
                    style={{ backgroundColor: st.colorHex }}
                  >
                    0{st.stepNumber}
                  </span>
                  <StageIconSvg iconKey={st.iconKey} colorHex={st.colorHex} />
                </div>
                <div
                  className="mt-3 text-xs font-extrabold leading-snug break-words"
                  style={{ color: st.colorHex }}
                >
                  {st.title}
                </div>
                <p
                  className="mt-1.5 text-[11px] leading-relaxed break-words"
                  style={{ color: tokens.bodyColor }}
                >
                  {st.detail}
                </p>
              </div>
              {st.tag ? (
                <div
                  className="mt-3 border-t pt-2 text-[9px] font-bold uppercase tracking-wider"
                  style={{
                    borderColor: tokens.cardBorder,
                    color: tokens.mutedColor,
                  }}
                >
                  {st.tag}
                </div>
              ) : null}
            </div>
            {idx < steps.length - 1 ? (
              <div className="hidden items-center justify-center pl-1 md:flex">
                <ArrowRight
                  className="h-4 w-4 shrink-0"
                  style={{ color: tokens.mutedColor }}
                  aria-hidden
                />
              </div>
            ) : null}
          </div>
        ))}
      </div>

      {overlay.keyTakeaway ? (
        <div
          className="mt-4 border-t pt-2.5 text-[11px]"
          style={{ borderColor: tokens.cardBorder, color: tokens.bodyColor }}
        >
          <span className="font-extrabold" style={{ color: tokens.titleColor }}>
            Key Takeaway:{" "}
          </span>
          {overlay.keyTakeaway}
        </div>
      ) : null}
    </div>
  );
}

function CustomSvgInfographicOverlay({
  overlay,
  tokens,
  accentHex,
}: {
  overlay: WriterAiImageOverlay;
  tokens: SurfaceThemeTokens;
  accentHex: string;
}) {
  return (
    <div
      className="relative z-10 flex min-h-[380px] flex-col justify-between p-5 sm:p-6"
      data-testid="custom-svg-overlay"
    >
      <div>
        <span
          className="inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em]"
          style={{
            borderColor: `${accentHex}55`,
            backgroundColor: `${accentHex}18`,
            color: accentHex,
          }}
        >
          {overlay.eyebrow || "CUSTOM VECTOR DIAGRAM"}
        </span>
        <h3
          className="mt-1.5 text-lg font-black leading-tight sm:text-xl break-words"
          style={{ color: tokens.titleColor }}
        >
          {overlay.headline}
        </h3>
      </div>

      {overlay.customSvg ? (
        <div
          className="mt-3 w-full overflow-hidden rounded-xl border p-2 [&_svg]:h-auto [&_svg]:w-full"
          style={{
            borderColor: tokens.cardBorder,
            backgroundColor: tokens.cardBg,
          }}
          dangerouslySetInnerHTML={{ __html: overlay.customSvg }}
        />
      ) : null}

      {overlay.keyTakeaway ? (
        <div
          className="mt-3 border-t pt-2 text-[11px]"
          style={{ borderColor: tokens.cardBorder, color: tokens.bodyColor }}
        >
          <span className="font-bold" style={{ color: tokens.titleColor }}>
            Key Takeaway:{" "}
          </span>
          {overlay.keyTakeaway}
        </div>
      ) : null}
    </div>
  );
}

function FunnelInfographicOverlay({
  eyebrow,
  headline,
  stages,
  tokens,
  accentHex,
}: {
  eyebrow?: string;
  headline: string;
  stages: WriterAiInfographicStageSlot[];
  tokens: SurfaceThemeTokens;
  accentHex: string;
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
    <div className="relative z-10 flex min-h-[360px] flex-col justify-between p-4 sm:p-6">
      <div className="text-center">
        <span
          className="inline-block rounded-full border px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em]"
          style={{
            borderColor: `${accentHex}55`,
            backgroundColor: `${accentHex}18`,
            color: accentHex,
          }}
        >
          {eyebrow || "5-STAGE OPTIMIZATION FUNNEL"}
        </span>
        <h3
          className="mt-1.5 text-base font-black uppercase tracking-wide sm:text-xl break-words"
          style={{ color: tokens.titleColor }}
        >
          {headline}
        </h3>
      </div>

      <div className="mt-3 grid grid-cols-1 items-center gap-2.5 md:grid-cols-12">
        <div className="space-y-2 md:col-span-4">
          {funnelStages.map((stage) => (
            <div
              key={stage.slotId}
              className="flex items-start gap-2.5 rounded-xl border px-3 py-2 shadow-xs"
              style={{
                backgroundColor: tokens.cardBg,
                borderColor: `${stage.colorHex}66`,
              }}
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
                  <div
                    className="mt-0.5 text-[9px] font-semibold uppercase tracking-wider"
                    style={{ color: tokens.mutedColor }}
                  >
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
            className="h-[275px] w-full max-w-[250px]"
            role="img"
            aria-label="5-stage conical funnel diagram"
          >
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
                  <line
                    x1={x2Top - 6}
                    y1={midY}
                    x2={258}
                    y2={midY}
                    stroke={st.colorHex}
                    strokeWidth="1.5"
                    strokeDasharray="3 2"
                  />
                  <polygon
                    points={`${x1Top},${yTop} ${x2Top},${yTop} ${x2Bot},${yBot} ${x1Bot},${yBot}`}
                    fill={st.colorHex}
                    fillOpacity="0.72"
                    stroke={st.colorHex}
                    strokeWidth="1.5"
                  />
                  <ellipse
                    cx={cx}
                    cy={yBot}
                    rx={t.botW / 2}
                    ry={7}
                    fill={st.colorHex}
                    fillOpacity="0.88"
                  />
                  <ellipse
                    cx={cx}
                    cy={yTop}
                    rx={t.topW / 2}
                    ry={9}
                    fill={st.colorHex}
                    fillOpacity="0.32"
                    stroke="#FFFFFF"
                    strokeOpacity="0.7"
                    strokeWidth="1.2"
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
              className="break-words rounded-xl border px-3 py-2 text-[11px] leading-snug shadow-xs"
              style={{
                backgroundColor: tokens.cardBg,
                borderColor: tokens.cardBorder,
                color: tokens.bodyColor,
              }}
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
  subheading,
  stages,
  tokens,
  accentHex,
}: {
  eyebrow?: string;
  headline: string;
  subheading?: string;
  stages: WriterAiInfographicStageSlot[];
  tokens: SurfaceThemeTokens;
  accentHex: string;
}) {
  const nodes = stages.slice(0, 5);
  return (
    <div className="relative z-10 flex min-h-[360px] flex-col justify-between p-5 sm:p-6">
      <div>
        <span
          className="inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.15em]"
          style={{
            borderColor: `${accentHex}55`,
            backgroundColor: `${accentHex}18`,
            color: accentHex,
          }}
        >
          {eyebrow || "STRATEGIC EXECUTION ROADMAP"}
        </span>
        <h3
          className="mt-1.5 text-lg font-black tracking-tight sm:text-2xl break-words"
          style={{ color: tokens.titleColor }}
        >
          {headline}
        </h3>
        {subheading ? (
          <p
            className="mt-1 text-xs leading-snug break-words"
            style={{ color: tokens.subtitleColor }}
          >
            {subheading}
          </p>
        ) : null}
      </div>

      <div className="relative mt-5">
        <div
          className="hidden sm:block absolute left-6 right-6 top-3 h-[2px]"
          style={{ backgroundColor: `${accentHex}44` }}
          aria-hidden
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
          {nodes.map((node) => (
            <div key={node.slotId} className="relative flex flex-col">
              <div className="mb-2.5 flex items-center gap-2">
                <span
                  className="relative z-10 inline-flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-black text-white shadow-xs"
                  style={{ backgroundColor: node.colorHex }}
                >
                  0{node.stepNumber}
                </span>
                {node.tag ? (
                  <span
                    className="text-[9px] font-bold uppercase tracking-wider"
                    style={{ color: tokens.mutedColor }}
                  >
                    {node.tag}
                  </span>
                ) : null}
              </div>

              <div
                className="flex flex-1 flex-col justify-between rounded-xl border p-3.5 shadow-xs"
                style={{
                  backgroundColor: tokens.cardBg,
                  borderColor: `${node.colorHex}55`,
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5">
                    <div
                      className="break-words text-xs font-extrabold leading-snug"
                      style={{ color: node.colorHex }}
                    >
                      {node.title}
                    </div>
                    <StageIconSvg
                      iconKey={node.iconKey}
                      colorHex={node.colorHex}
                    />
                  </div>
                  <p
                    className="mt-2 break-words text-[11px] leading-relaxed"
                    style={{ color: tokens.bodyColor }}
                  >
                    {node.detail}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function HybridAiVisualRenderer({
  record,
  onReplaceClick,
  onRevertClick,
  onHeadlineEdit,
  editable = false,
  showToolbar = true,
  className = "",
}: {
  record: WriterAiImageRecord;
  onReplaceClick?: () => void;
  onRevertClick?: () => void;
  onHeadlineEdit?: (newHeadline: string) => void;
  editable?: boolean;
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
  const tokens = getSurfaceTokens(overlay);
  const accentHex = overlay?.brandAccentHex || "#38BDF8";
  const layout = overlay?.layout || "pillar-anatomy";
  const stages = overlay?.stages || [];

  const isStructuredInfographicMode =
    record.mode === "hybrid-infographic" || record.mode === "ai-infographic";
  const isStatsDashboard =
    isStructuredInfographicMode &&
    layout === "stats-dashboard" &&
    Boolean(overlay?.statsCards && overlay.statsCards.length >= 2);
  const isPillarAnatomy =
    isStructuredInfographicMode &&
    layout === "pillar-anatomy" &&
    Boolean(overlay?.pillarColumns && overlay.pillarColumns.length >= 2);
  const isChecklist =
    isStructuredInfographicMode &&
    layout === "checklist" &&
    Boolean(overlay?.checklistItems && overlay.checklistItems.length >= 2);
  const isProcessFlow =
    isStructuredInfographicMode &&
    (layout === "process-flow" || layout === "steps") &&
    stages.length >= 3;
  const isCustomSvg =
    isStructuredInfographicMode &&
    layout === "custom-svg" &&
    Boolean(overlay?.customSvg);
  const isFunnel =
    isStructuredInfographicMode &&
    layout === "funnel" &&
    stages.length >= 3;
  const isTimeline =
    isStructuredInfographicMode &&
    layout === "timeline" &&
    stages.length >= 3;
  const isComparison =
    isStructuredInfographicMode &&
    layout === "comparison" &&
    Boolean(overlay?.comparison);

  const showPhotoBackground =
    Boolean(record.imageDataUrl) && record.mode !== "hybrid-infographic";
  const isStandaloneFullImage =
    showPhotoBackground && (record.mode === "editorial-photo" || !overlay);

  return (
    <figure
      className={`group relative overflow-hidden rounded-2xl border shadow-sm ${className}`}
      style={{
        borderColor: tokens.cardBorder,
        backgroundColor: tokens.bgHex,
      }}
    >
      <div
        className="relative w-full overflow-hidden"
        style={
          showPhotoBackground
            ? undefined
            : {
                backgroundImage: `radial-gradient(${tokens.dotColor} 1px, transparent 1px), linear-gradient(135deg, ${tokens.bgHex} 0%, ${tokens.bgGradEndHex} 100%)`,
                backgroundSize: "24px 24px, 100% 100%",
              }
        }
      >
        {!showPhotoBackground && record.mode !== "editorial-photo" ? (
          <div
            className="h-[3px] w-full"
            style={{ backgroundColor: accentHex }}
          />
        ) : null}

        {showPhotoBackground ? (
          <>
            <img
              src={record.imageDataUrl}
              alt={overlay?.altText || record.artDirectionSummary}
              className={
                isStandaloneFullImage
                  ? "block h-auto w-full object-contain"
                  : "absolute inset-0 h-full w-full object-cover"
              }
            />
            {!isStandaloneFullImage ? (
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    overlay?.theme === "light"
                      ? "linear-gradient(135deg, rgba(255,255,255,0.84) 0%, rgba(248,250,252,0.74) 100%)"
                      : "linear-gradient(135deg, rgba(9,13,22,0.76) 0%, rgba(15,23,42,0.64) 100%)",
                }}
              />
            ) : null}
          </>
        ) : null}

        {record.mode !== "editorial-photo" && overlay ? (
          isStatsDashboard ? (
            <StatsDashboardInfographicOverlay
              overlay={overlay}
              tokens={tokens}
              accentHex={accentHex}
              editable={editable}
              onHeadlineBlur={onHeadlineEdit}
            />
          ) : isPillarAnatomy ? (
            <PillarAnatomyInfographicOverlay
              overlay={overlay}
              tokens={tokens}
              accentHex={accentHex}
              editable={editable}
              onHeadlineBlur={onHeadlineEdit}
            />
          ) : isChecklist ? (
            <ChecklistInfographicOverlay
              overlay={overlay}
              tokens={tokens}
              accentHex={accentHex}
              editable={editable}
              onHeadlineBlur={onHeadlineEdit}
            />
          ) : isProcessFlow ? (
            <ProcessFlowInfographicOverlay
              overlay={overlay}
              tokens={tokens}
              accentHex={accentHex}
            />
          ) : isCustomSvg ? (
            <CustomSvgInfographicOverlay
              overlay={overlay}
              tokens={tokens}
              accentHex={accentHex}
            />
          ) : isFunnel ? (
            <FunnelInfographicOverlay
              eyebrow={overlay.eyebrow}
              headline={overlay.headline}
              stages={stages}
              tokens={tokens}
              accentHex={accentHex}
            />
          ) : isTimeline ? (
            <TimelineInfographicOverlay
              eyebrow={overlay.eyebrow}
              headline={overlay.headline}
              subheading={overlay.subheading}
              stages={stages}
              tokens={tokens}
              accentHex={accentHex}
            />
          ) : isComparison && overlay.comparison ? (
            <div className="relative z-10 flex flex-col justify-center p-5 sm:p-7">
              {overlay.eyebrow ? (
                <span
                  className="inline-block text-[10px] font-bold uppercase tracking-[0.14em]"
                  style={{ color: accentHex }}
                >
                  {overlay.eyebrow}
                </span>
              ) : null}
              <h3
                className="mt-1.5 text-lg font-black leading-snug tracking-tight sm:text-2xl break-words"
                style={{ color: tokens.titleColor }}
              >
                {overlay.headline}
              </h3>

              <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {[
                  { data: overlay.comparison.left, color: "#38BDF8" },
                  { data: overlay.comparison.right, color: "#10B981" },
                ].map(({ data, color }, colIdx) => (
                  <div
                    key={`cmp-col-${colIdx}`}
                    className="relative overflow-hidden rounded-xl border p-4 shadow-xs"
                    style={{
                      backgroundColor: tokens.cardBg,
                      borderColor: tokens.cardBorder,
                    }}
                  >
                    <div
                      className="absolute inset-x-3 top-0 h-[3px] rounded-b-full"
                      style={{ backgroundColor: color }}
                    />
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <span
                        className="text-sm font-extrabold break-words"
                        style={{ color: tokens.titleColor }}
                      >
                        {data.title}
                      </span>
                      {data.badge ? (
                        <span
                          className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold"
                          style={{
                            backgroundColor: `${color}22`,
                            color,
                          }}
                        >
                          {data.badge}
                        </span>
                      ) : null}
                    </div>
                    <ul
                      className="mt-3 space-y-2 text-xs leading-snug"
                      style={{ color: tokens.bodyColor }}
                    >
                      {data.points.slice(0, 3).map((pt, idx) => (
                        <li
                          key={`cmp-${colIdx}-${idx}`}
                          className="flex items-start gap-2 break-words"
                        >
                          <span
                            className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: color }}
                            aria-hidden
                          />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div
              className="relative z-10 flex min-h-[240px] sm:min-h-[300px] flex-col justify-center p-6 sm:p-10"
              style={
                showPhotoBackground
                  ? {
                      background:
                        "linear-gradient(90deg, rgba(11,15,25,0.92) 0%, rgba(11,15,25,0.75) 58%, rgba(11,15,25,0.18) 100%)",
                    }
                  : undefined
              }
            >
              <div className="max-w-full sm:max-w-[72%]">
                {overlay.eyebrow ? (
                  <span
                    className="inline-block text-[11px] font-bold uppercase tracking-[0.14em]"
                    style={{ color: accentHex }}
                  >
                    {overlay.eyebrow}
                  </span>
                ) : null}
                <h3
                  className="mt-2 text-xl font-black leading-tight tracking-tight sm:text-3xl break-words"
                  style={{
                    color: showPhotoBackground ? "#FFFFFF" : tokens.titleColor,
                  }}
                >
                  {overlay.headline}
                </h3>
                {overlay.subheading ? (
                  <p
                    className="mt-2.5 text-xs leading-relaxed sm:text-sm break-words"
                    style={{
                      color: showPhotoBackground ? "#E2E8F0" : tokens.bodyColor,
                    }}
                  >
                    {overlay.subheading}
                  </p>
                ) : null}
              </div>
            </div>
          )
        ) : isStandaloneFullImage ? null : (
          <div className="min-h-[240px]" aria-hidden />
        )}
      </div>

      {overlay?.messengerTrace ? (
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2 text-[11px]"
          style={{
            borderColor: tokens.cardBorder,
            backgroundColor: tokens.footerBg,
            color: tokens.bodyColor,
          }}
        >
          <div className="flex items-center gap-1.5">
            {overlay.messengerTrace.webResearchGrounded ? (
              <Globe className="h-3.5 w-3.5 text-emerald-500" aria-hidden />
            ) : (
              <Sparkles className="h-3.5 w-3.5" style={{ color: accentHex }} aria-hidden />
            )}
            <span className="font-semibold" style={{ color: tokens.titleColor }}>
              Infographic Studio:
            </span>
            <span>{overlay.messengerTrace.visualSkeletonSummary}</span>
          </div>
          <span
            className="rounded px-2 py-0.5 font-mono text-[10px]"
            style={{
              backgroundColor: tokens.pillBg,
              color: tokens.pillText,
            }}
          >
            {overlay.messengerTrace.researchStatus === "live-web-grounded"
              ? `Live Web Research (${overlay.messengerTrace.researchSourceCount || 1}+ sources)`
              : overlay.messengerTrace.researchStatus === "ai-synthesis"
                ? "Editorial Synthesis"
                : "Structured Framework"}
          </span>
        </div>
      ) : null}

      {showToolbar ? (
        <figcaption
          className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 text-xs"
          style={{
            borderColor: tokens.cardBorder,
            backgroundColor: tokens.footerBg,
            color: tokens.bodyColor,
          }}
        >
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-500">
              <Sparkles className="h-3 w-3" aria-hidden />
              <span>
                {record.mode === "hybrid-infographic"
                  ? "Vector Diagram"
                  : record.mode === "ai-poster"
                    ? "AI Infographic"
                    : record.mode === "ai-infographic"
                      ? "AI Backdrop + Cards"
                      : record.mode === "editorial-photo"
                        ? "Editorial Photo"
                        : "Featured Banner"}
              </span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleDownloadPng()}
              disabled={exporting}
              className="inline-flex h-7 items-center gap-1 rounded-md border px-2.5 text-[11px] font-semibold transition disabled:opacity-50"
              style={{
                borderColor: tokens.cardBorder,
                color: tokens.titleColor,
              }}
            >
              <Download className="h-3 w-3" aria-hidden />
              <span>{exporting ? "Exporting..." : "1200×675 PNG"}</span>
            </button>
            {onReplaceClick ? (
              <button
                type="button"
                onClick={onReplaceClick}
                className="inline-flex h-7 items-center gap-1 rounded-md bg-[#3B5BDB] px-2.5 text-[11px] font-semibold text-white transition hover:bg-[#324EC2]"
              >
                <Sparkles className="h-3 w-3" aria-hidden />
                <span>Regenerate</span>
              </button>
            ) : null}
            {onRevertClick ? (
              <button
                type="button"
                onClick={onRevertClick}
                className="inline-flex h-7 items-center gap-1 rounded-md border px-2 text-[11px] font-medium transition"
                style={{
                  borderColor: tokens.cardBorder,
                  color: tokens.mutedColor,
                }}
              >
                <RotateCcw className="h-3 w-3" aria-hidden />
                <span>Revert</span>
              </button>
            ) : null}
          </div>
        </figcaption>
      ) : null}
    </figure>
  );
}
