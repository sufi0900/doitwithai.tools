"use client";

import React, { useState } from "react";
import {
  Cpu,
  Download,
  FileText,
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
  WriterAiImageRecord,
  WriterAiInfographicStageSlot,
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

/**
 * Draws a glowing 3D conical funnel tier on the HTML5 2D Canvas for PNG export
 * matching the live SVG Funnel Infographic diagram.
 */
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
 * Rasterizes a composition from its preview SVG, or flattens a legacy visual.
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
  if (!ctx) throw new Error("PNG export is unavailable in this browser.");

  const img = new Image();
  img.crossOrigin = "anonymous";
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("Could not load AI image for export."));
    img.src = record.imageDataUrl;
  });

  if (record.composition) {
    const scale = Math.min(2, 3600 / Math.max(img.naturalWidth, img.naturalHeight));
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/png");
  }

  const scale = Math.max(width / img.width, height / img.height);
  const drawW = img.width * scale;
  const drawH = img.height * scale;
  ctx.drawImage(img, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);

  if (record.mode !== "editorial-photo" && record.overlay) {
    const overlay = record.overlay;
    const layout = overlay.layout || "funnel";
    const stages = overlay.stages || [];

    // 1. FUNNEL ARCHETYPE EXPORT (5-Tier 3D Conical Funnel + Left Titles + Right Callouts)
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
        (overlay.eyebrow || "STEP-BY-STEP OPTIMIZATION FUNNEL").toUpperCase(),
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
      const tierH = 88;
      const radii = [
        { top: 155, bottom: 122 },
        { top: 122, bottom: 94 },
        { top: 94, bottom: 68 },
        { top: 68, bottom: 44 },
        { top: 44, bottom: 24 },
      ];

      funnelStages.forEach((stage, idx) => {
        const topY = startY + idx * tierH;
        const bottomY = topY + tierH - 8;
        const midY = (topY + bottomY) / 2;
        const r = radii[idx] || { top: 44, bottom: 24 };

        drawCanvasFunnelTier(
          ctx,
          cx,
          topY,
          bottomY,
          r.top,
          r.bottom,
          13,
          stage.colorHex,
        );

        const leftBoxX = 44;
        const leftBoxW = 335;
        drawRoundedPanel(
          ctx,
          leftBoxX,
          topY + 4,
          leftBoxW,
          tierH - 16,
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
          tierH - 16,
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

    // 2. TIMELINE / ROADMAP ARCHETYPE EXPORT (5 Connected Milestone Nodes)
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
          360,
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

    // 3. COMPARISON ARCHETYPE EXPORT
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
      const titleLines = wrapCanvasText(ctx, overlay.headline, width - 112, 2);
      for (const line of titleLines) {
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
        drawRoundedPanel(
          ctx,
          col.x,
          cardTop,
          cardW,
          cardH,
          16,
          col.fill,
          col.stroke,
        );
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

    // 4. 4-STAGE PROCESS GRID (`steps`) EXPORT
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
      const cardH = 216;
      gridStages.forEach((st, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const x = 56 + col * (cardW + 32);
        const y = 132 + row * (cardH + 24);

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
        ctx.font = "800 21px Inter, system-ui, sans-serif";
        ctx.fillText(st.title.slice(0, 42), x + 24, y + 68);

        ctx.fillStyle = "#CBD5E1";
        ctx.font = "500 17px Inter, system-ui, sans-serif";
        let py = y + 104;
        for (const pl of wrapCanvasText(ctx, st.detail, cardW - 48, 3)) {
          ctx.fillText(pl, x + 24, py);
          py += 25;
        }
      });

      return canvas.toDataURL("image/png");
    }

    // 5. FEATURED BANNER / SPLIT-LEFT EXPORT
    const grad = ctx.createLinearGradient(0, 0, width * 0.88, 0);
    grad.addColorStop(0, "rgba(11, 15, 25, 0.92)");
    grad.addColorStop(0.6, "rgba(11, 15, 25, 0.76)");
    grad.addColorStop(1, "rgba(11, 15, 25, 0.18)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    let y = 88;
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

    if (overlay.subheading && record.mode === "featured-banner") {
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
 * Interactive 5-Tier 3D Conical Funnel Vector Diagram + Left Stage Icons + Right Callouts
 * (Modeled directly after the Gemini reference infographic in image_93b1bf.jpg).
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
    <div className="relative z-10 flex min-h-[340px] flex-col justify-between bg-[#060A17]/84 p-4 text-white sm:p-6">
      <div className="text-center">
        <span className="inline-block rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-sky-300">
          {eyebrow || "5-STAGE OPTIMIZATION FUNNEL"}
        </span>
        <h3 className="mt-1.5 text-base font-black uppercase tracking-wide text-white sm:text-xl">
          {headline}
        </h3>
      </div>

      <div className="mt-3 grid grid-cols-1 items-center gap-2.5 md:grid-cols-12">
        <div className="space-y-2 md:col-span-4">
          {funnelStages.map((stage) => (
            <div
              key={stage.slotId}
              className="flex items-center gap-2.5 rounded-xl border bg-[#0F172A]/90 px-3 py-2 shadow-sm backdrop-blur-xs"
              style={{ borderColor: `${stage.colorHex}66` }}
            >
              <div
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border"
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
                  className="break-words text-[11px] font-extrabold tracking-tight sm:text-xs"
                  style={{ color: stage.colorHex }}
                >
                  {stage.title}
                </div>
                {stage.tag ? (
                  <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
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
                  <stop
                    offset="0%"
                    stopColor={st.colorHex}
                    stopOpacity="0.42"
                  />
                  <stop
                    offset="50%"
                    stopColor={st.colorHex}
                    stopOpacity="0.88"
                  />
                  <stop
                    offset="100%"
                    stopColor={st.colorHex}
                    stopOpacity="0.42"
                  />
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
              className="rounded-xl border border-white/12 bg-[#0F172A]/88 px-3 py-2 text-[11px] leading-snug text-slate-100 shadow-sm backdrop-blur-xs"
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

/**
 * Interactive 5-Node Timeline / Roadmap Overlay.
 */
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
        <h3 className="mt-1.5 text-lg font-black tracking-tight text-white sm:text-xl">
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
                className="mt-2 text-xs font-extrabold leading-snug"
                style={{ color: node.colorHex }}
              >
                {node.title}
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-200">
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

/**
 * Interactive 4-Stage Process Grid (`steps`) Overlay.
 */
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
        <h3 className="mt-1.5 text-lg font-black tracking-tight text-white sm:text-xl">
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
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="inline-flex h-5 w-5 items-center justify-center rounded text-[10px] font-black text-white"
                  style={{ backgroundColor: st.colorHex }}
                >
                  0{st.stepNumber}
                </span>
                <span
                  className="text-xs font-extrabold"
                  style={{ color: st.colorHex }}
                >
                  {st.title}
                </span>
              </div>
              <StageIconSvg iconKey={st.iconKey} colorHex={st.colorHex} />
            </div>
            <p className="mt-2 text-xs leading-snug text-slate-200">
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
  const [downloadError, setDownloadError] = useState(false);
  const composition = record.composition;
  const sources = composition?.sources.filter(({ url }) => /^https?:\/\//i.test(url)) || [];
  const downloadName = composition ? `${record.target}-infographic-${composition.format}` : `${record.target}-${record.mode}-1200x630`;

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    setDownloadError(false);
    try {
      const pngUrl = await exportHybridVisualToPngDataUrl(record);
      const a = document.createElement("a");
      a.href = pngUrl;
      a.download = `${downloadName}.png`;
      a.click();
    } catch {
      setDownloadError(true);
    } finally {
      setDownloading(false);
    }
  };

  const overlay = record.overlay;
  const layout = overlay?.layout || "funnel";
  const stages = overlay?.stages || [];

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
      {composition ? (
        <img
          src={record.imageDataUrl}
          alt={record.artDirectionSummary}
          width={record.width}
          height={record.height}
          className="mx-auto block h-auto max-w-full"
        />
      ) : (
      <div className="relative min-h-[280px] sm:min-h-[360px] w-full overflow-hidden">
        <img
          src={record.imageDataUrl}
          alt={overlay?.altText || record.artDirectionSummary}
          className="absolute inset-0 h-full w-full object-cover"
        />

        {record.mode !== "editorial-photo" && overlay ? (
          isFunnel ? (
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

      )}

      {sources.length > 0 && (
        <details className="border-t border-white/10 px-4 py-3 text-xs text-slate-200">
          <summary className="cursor-pointer font-semibold">Sources ({sources.length})</summary>
          <ol className="mt-2 list-decimal space-y-2 pl-5">
            {sources.map((source) => (
              <li key={source.id}>
                <a className="break-words underline underline-offset-2" href={source.url} target="_blank" rel="noreferrer">{source.title}</a>
              </li>
            ))}
          </ol>
        </details>
      )}

      {overlay?.messengerTrace ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#0F1420] px-4 py-2 text-[11px] text-slate-300">
          <div className="flex items-center gap-1.5">
            <Cpu className="h-3.5 w-3.5 text-sky-400" aria-hidden />
            <span className="font-semibold text-sky-300">
              Visual-Text Messenger V2:
            </span>
            <span>{overlay.messengerTrace.visualSkeletonSummary}</span>
          </div>
          <span className="rounded bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] text-sky-200">
            {overlay.messengerTrace.slotCount} slots filled via{" "}
            {overlay.messengerTrace.textStrategistSource}
          </span>
        </div>
      ) : null}

      {showToolbar ? (
        <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#14171D] px-4 py-2.5 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
              {composition ? "Infographic" : `AI Visual · ${record.mode}`}
            </span>
            <span className="hidden text-[11px] text-slate-400 sm:inline">
              {composition ? `${record.width} × ${record.height}` : record.modelUsed.replace("@cf/", "")}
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
                <span>{composition?.scene ? "Edit infographic" : composition ? "Create editable version" : "Replace with AI Image"}</span>
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => void handleDownload()}
              disabled={downloading}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-white/15 px-2.5 text-[11px] font-medium text-slate-200 transition hover:bg-white/10 disabled:opacity-40"
            >
              <Download className="h-3 w-3" aria-hidden />
              <span>{downloading ? "Exporting…" : composition ? "PNG" : "1200×630 PNG"}</span>
            </button>
            {composition && record.imageDataUrl.startsWith("data:image/svg+xml;base64,") && (
              <a
                href={record.imageDataUrl}
                download={`${downloadName}.svg`}
                className="inline-flex h-7 items-center rounded-md border border-white/15 px-2.5 text-[11px] font-medium text-slate-200 hover:bg-white/10"
              >
                SVG
              </a>
            )}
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
      {downloadError && <p className="px-4 pb-3 text-xs text-rose-200" role="alert">PNG export failed. Try again or download SVG.</p>}
    </figure>
  );
}
