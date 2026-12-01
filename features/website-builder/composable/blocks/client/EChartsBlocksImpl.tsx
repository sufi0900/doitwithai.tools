"use client";

import React, { useEffect, useRef } from "react";
import * as echarts from "echarts/core";
import { FunnelChart, HeatmapChart } from "echarts/charts";
import {
  GridComponent,
  LegendComponent,
  TooltipComponent,
  VisualMapComponent,
} from "echarts/components";
import { SVGRenderer } from "echarts/renderers";
import {
  CARD_BORDERS,
  CARD_SHADOWS,
  CARD_SURFACES,
  ELEVATED_PANEL_SURFACES,
  MUTED_TEXT,
  SECTION_SURFACES,
  SUBTLE_META_TEXT,
  type CardBorderVariant,
  type CardShadowVariant,
  type SurfaceVariant,
} from "../../tokens";

echarts.use([
  FunnelChart,
  HeatmapChart,
  GridComponent,
  LegendComponent,
  TooltipComponent,
  VisualMapComponent,
  SVGRenderer,
]);

export interface FunnelStageItem {
  stage: string;
  value: number;
}

export interface HeatmapCellItem {
  xLabel: string;
  yLabel: string;
  value: number;
}

export function EChartsFunnelImpl({
  surface,
  border,
  shadow,
  heading,
  subheading,
  stages,
}: {
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  heading: string;
  subheading: string;
  stages: FunnelStageItem[];
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDarkSurface = surface === "matte-dark";
  const panelSurface = isDarkSurface
    ? CARD_SURFACES["matte-dark"]
    : ELEVATED_PANEL_SURFACES[surface];

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const chart = echarts.init(el, undefined, { renderer: "svg" });
    chart.setOption({
      color: ["#3B5BDB", "#4F6BFF", "#6366F1", "#10B981", "#0EA5E9"],
      tooltip: { trigger: "item", formatter: "{b}: {c}" },
      series: [
        {
          name: heading,
          type: "funnel",
          left: "8%",
          top: 16,
          bottom: 16,
          width: "84%",
          sort: "descending",
          gap: 4,
          label: {
            show: true,
            position: "inside",
            color: "#FFFFFF",
            fontSize: 12,
          },
          itemStyle: { borderColor: "transparent", borderWidth: 1 },
          data: stages.map((item) => ({
            name: item.stage,
            value: item.value,
          })),
        },
      ],
    });

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => chart.resize())
        : null;
    observer?.observe(el);

    return () => {
      observer?.disconnect();
      chart.dispose();
    };
  }, [heading, stages]);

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
            <p className={`mt-2 text-base leading-relaxed ${MUTED_TEXT[surface]}`}>
              {subheading}
            </p>
          ) : null}
        </div>

        <div
          className={`mt-7 rounded-xl p-5 sm:p-6 ${panelSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
        >
          <div ref={containerRef} className="h-[290px] w-full" aria-label={heading} />

          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-slate-200 pt-4 dark:border-white/[0.08] sm:grid-cols-4">
            {stages.slice(0, 4).map((stage, idx) => (
              <div key={`${stage.stage}-${idx}`}>
                <div className={`text-xs ${SUBTLE_META_TEXT[surface]}`}>
                  {stage.stage}
                </div>
                <div className="text-sm font-bold tabular-nums">
                  {stage.value.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function EChartsHeatmapImpl({
  surface,
  border,
  shadow,
  heading,
  subheading,
  cells,
}: {
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  heading: string;
  subheading: string;
  cells: HeatmapCellItem[];
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDarkSurface = surface === "matte-dark";
  const panelSurface = isDarkSurface
    ? CARD_SURFACES["matte-dark"]
    : ELEVATED_PANEL_SURFACES[surface];

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const xLabels = Array.from(new Set(cells.map((c) => c.xLabel)));
    const yLabels = Array.from(new Set(cells.map((c) => c.yLabel)));
    const xIdx = new Map(xLabels.map((label, idx) => [label, idx]));
    const yIdx = new Map(yLabels.map((label, idx) => [label, idx]));

    let maxVal = 1;
    const tuples: Array<[number, number, number]> = [];
    for (const c of cells) {
      const xi = xIdx.get(c.xLabel) ?? 0;
      const yi = yIdx.get(c.yLabel) ?? 0;
      const val = Number.isFinite(c.value) ? c.value : 0;
      if (val > maxVal) maxVal = val;
      tuples.push([xi, yi, val]);
    }

    const axisLabelColor = isDarkSurface ? "#CBD5E1" : "#475569";

    const chart = echarts.init(el, undefined, { renderer: "svg" });
    chart.setOption({
      tooltip: { position: "top" },
      grid: { top: 20, right: 20, bottom: 52, left: 68 },
      xAxis: {
        type: "category",
        data: xLabels,
        splitArea: { show: true },
        axisLabel: { color: axisLabelColor, fontSize: 11 },
      },
      yAxis: {
        type: "category",
        data: yLabels,
        splitArea: { show: true },
        axisLabel: { color: axisLabelColor, fontSize: 11 },
      },
      visualMap: {
        min: 0,
        max: maxVal,
        calculable: false,
        orient: "horizontal",
        left: "center",
        bottom: 4,
        textStyle: { color: axisLabelColor, fontSize: 11 },
        inRange: {
          color: ["#DBEAFE", "#93C5FD", "#3B82F6", "#1D4ED8"],
        },
      },
      series: [
        {
          name: heading,
          type: "heatmap",
          data: tuples,
          label: { show: true, fontSize: 11 },
        },
      ],
    });

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => chart.resize())
        : null;
    observer?.observe(el);

    return () => {
      observer?.disconnect();
      chart.dispose();
    };
  }, [cells, heading, isDarkSurface]);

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
            <p className={`mt-2 text-base leading-relaxed ${MUTED_TEXT[surface]}`}>
              {subheading}
            </p>
          ) : null}
        </div>

        <div
          className={`mt-7 rounded-xl p-5 sm:p-6 ${panelSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
        >
          <div ref={containerRef} className="h-[300px] w-full" aria-label={heading} />
        </div>
      </div>
    </section>
  );
}
