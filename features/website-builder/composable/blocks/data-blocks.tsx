import React, { type ReactElement } from "react";
import {
  CARD_BORDERS,
  CARD_SHADOWS,
  CARD_SURFACES,
  ELEVATED_PANEL_SURFACES,
  GRID_COLS_2_3_4,
  MUTED_TEXT,
  SECTION_SURFACES,
  SUBTLE_META_TEXT,
  asArray,
  asString,
  pickBorder,
  pickShadow,
  pickSurface,
  safeRender,
  type CardBorderVariant,
  type CardShadowVariant,
  type SurfaceVariant,
} from "../tokens";
import {
  DynamicEChartsFunnel,
  DynamicEChartsHeatmap,
  DynamicRechartsPieDonut,
  DynamicRechartsSeries,
  DynamicSortableDataGrid,
} from "./client/DynamicDataLoaders";
import type { SortableGridRow } from "./client/SortableDataGridImpl";
import type {
  PieChartSlice,
  SeriesChartPoint,
} from "./client/RechartsBlocksImpl";
import type {
  FunnelStageItem,
  HeatmapCellItem,
} from "./client/EChartsBlocksImpl";

export interface SortableDataGridProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  heading: string;
  subheading: string;
  primaryColumnLabel: string;
  metricColumnLabel: string;
  pageSize: number;
  rows: SortableGridRow[];
}

export interface BarLineAreaChartProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  chartType: "bar" | "line" | "area";
  heading: string;
  subheading: string;
  primaryLabel: string;
  secondaryLabel: string;
  points: SeriesChartPoint[];
}

export interface PieDonutChartProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  variant: "donut" | "pie";
  heading: string;
  subheading: string;
  slices: PieChartSlice[];
}

export interface FunnelChartBlockProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  heading: string;
  subheading: string;
  stages: FunnelStageItem[];
}

export interface HeatmapChartBlockProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  heading: string;
  subheading: string;
  cells: HeatmapCellItem[];
}

export interface KpiMetricItem {
  label: string;
  value: string;
  delta: string;
  trend: "up" | "down" | "neutral";
  note?: string;
}

export interface KpiMetricStripProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  heading: string;
  subheading: string;
  metrics: KpiMetricItem[];
}

export type DataBlockComponents = {
  SortableDataGrid: SortableDataGridProps;
  BarLineAreaChart: BarLineAreaChartProps;
  PieDonutChart: PieDonutChartProps;
  FunnelChartBlock: FunnelChartBlockProps;
  HeatmapChartBlock: HeatmapChartBlockProps;
  KpiMetricStrip: KpiMetricStripProps;
};

const TREND_PILL_CLASSES: Record<KpiMetricItem["trend"], string> = {
  up: "bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  down: "bg-rose-500/10 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  neutral: "bg-slate-200/70 text-slate-700 dark:bg-white/10 dark:text-slate-300",
};

const SPARKLINE_POINTS: Record<KpiMetricItem["trend"], string> = {
  up: "2,20 16,17 30,18 44,11 58,12 72,4",
  down: "2,6 16,8 30,11 44,15 58,17 72,21",
  neutral: "2,13 16,12 30,14 44,13 58,13 72,12",
};

const DEFAULT_GRID_ROWS: SortableGridRow[] = [
  { label: "On-page AI SEO Analyzer", category: "AI SEO", metric: 96, metricUnit: "score", delta: "+14%", status: "positive" },
  { label: "Meta Title Generator", category: "On-Page", metric: 92, metricUnit: "score", delta: "+11%", status: "positive" },
  { label: "Schema Markup Generator", category: "Technical", metric: 89, metricUnit: "score", delta: "+8%", status: "positive" },
  { label: "Readability & E-E-A-T", category: "Writing", metric: 84, metricUnit: "score", delta: "+4%", status: "neutral" },
  { label: "Keyword Clustering Tool", category: "Keywords", metric: 78, metricUnit: "score", delta: "-2%", status: "warning" },
  { label: "AI FAQ Generator", category: "AEO", metric: 91, metricUnit: "score", delta: "+9%", status: "positive" },
];

const DEFAULT_SERIES_POINTS: SeriesChartPoint[] = [
  { label: "Week 1", primary: 1240, secondary: 420 },
  { label: "Week 2", primary: 1680, secondary: 590 },
  { label: "Week 3", primary: 2150, secondary: 760 },
  { label: "Week 4", primary: 2890, secondary: 980 },
  { label: "Week 5", primary: 3420, secondary: 1210 },
];

const DEFAULT_PIE_SLICES: PieChartSlice[] = [
  { name: "AI SEO Audits", value: 44 },
  { name: "Metadata & SERP", value: 26 },
  { name: "Structured Data", value: 18 },
  { name: "Readability & AEO", value: 12 },
];

const DEFAULT_FUNNEL_STAGES: FunnelStageItem[] = [
  { stage: "Organic Visitors", value: 10000 },
  { stage: "Directory Engaged", value: 5800 },
  { stage: "Tool Launched", value: 3400 },
  { stage: "Export Completed", value: 1650 },
];

const DEFAULT_HEATMAP_CELLS: HeatmapCellItem[] = [
  { xLabel: "Mon", yLabel: "Morning", value: 32 },
  { xLabel: "Tue", yLabel: "Morning", value: 48 },
  { xLabel: "Wed", yLabel: "Morning", value: 64 },
  { xLabel: "Thu", yLabel: "Morning", value: 55 },
  { xLabel: "Fri", yLabel: "Morning", value: 42 },
  { xLabel: "Mon", yLabel: "Afternoon", value: 58 },
  { xLabel: "Tue", yLabel: "Afternoon", value: 76 },
  { xLabel: "Wed", yLabel: "Afternoon", value: 88 },
  { xLabel: "Thu", yLabel: "Afternoon", value: 81 },
  { xLabel: "Fri", yLabel: "Afternoon", value: 63 },
];

export const dataRenderComponents: {
  [K in keyof DataBlockComponents]: {
    render: (props: DataBlockComponents[K]) => ReactElement;
  };
} = {
  SortableDataGrid: {
    render: (props) =>
      safeRender("SortableDataGrid", () => {
        const rawRows = asArray<Partial<SortableGridRow>>(props.rows);
        const rows: SortableGridRow[] = (
          rawRows.length > 0 ? rawRows : DEFAULT_GRID_ROWS
        ).map((row, idx) => ({
          label: asString(row?.label, `Item ${idx + 1}`),
          category: asString(row?.category, "General"),
          metric: typeof row?.metric === "number" && Number.isFinite(row.metric) ? row.metric : 80,
          metricUnit: asString(row?.metricUnit),
          delta: asString(row?.delta, "+5%"),
          status:
            row?.status === "positive" ||
            row?.status === "warning" ||
            row?.status === "neutral"
              ? row.status
              : "neutral",
        }));

        return (
          <DynamicSortableDataGrid
            surface={pickSurface(props.surface, "crisp-light")}
            border={pickBorder(props.border, "hairline")}
            shadow={pickShadow(props.shadow, "soft")}
            heading={asString(props.heading, "Sortable Performance Grid")}
            subheading={asString(
              props.subheading,
              "Sort columns, search globally, or inspect the responsive mobile list view.",
            )}
            primaryColumnLabel={asString(props.primaryColumnLabel, "Tool / Asset")}
            metricColumnLabel={asString(props.metricColumnLabel, "Benchmark")}
            pageSize={typeof props.pageSize === "number" ? props.pageSize : 5}
            rows={rows}
          />
        );
      }),
  },

  BarLineAreaChart: {
    render: (props) =>
      safeRender("BarLineAreaChart", () => {
        const rawPoints = asArray<Partial<SeriesChartPoint>>(props.points);
        const points: SeriesChartPoint[] = (
          rawPoints.length > 0 ? rawPoints : DEFAULT_SERIES_POINTS
        ).map((pt, idx) => ({
          label: asString(pt?.label, `P${idx + 1}`),
          primary: typeof pt?.primary === "number" && Number.isFinite(pt.primary) ? pt.primary : 100,
          secondary:
            typeof pt?.secondary === "number" && Number.isFinite(pt.secondary)
              ? pt.secondary
              : undefined,
        }));
        const chartType =
          props.chartType === "line" || props.chartType === "area"
            ? props.chartType
            : "bar";

        return (
          <DynamicRechartsSeries
            surface={pickSurface(props.surface, "crisp-light")}
            border={pickBorder(props.border, "hairline")}
            shadow={pickShadow(props.shadow, "soft")}
            chartType={chartType}
            heading={asString(props.heading, "Weekly Workspace Throughput")}
            subheading={asString(props.subheading)}
            primaryLabel={asString(props.primaryLabel, "Tool Runs")}
            secondaryLabel={asString(props.secondaryLabel, "Exports")}
            points={points}
          />
        );
      }),
  },

  PieDonutChart: {
    render: (props) =>
      safeRender("PieDonutChart", () => {
        const rawSlices = asArray<Partial<PieChartSlice>>(props.slices);
        const slices: PieChartSlice[] = (
          rawSlices.length > 0 ? rawSlices : DEFAULT_PIE_SLICES
        ).map((slice, idx) => ({
          name: asString(slice?.name, `Segment ${idx + 1}`),
          value: typeof slice?.value === "number" && Number.isFinite(slice.value) ? slice.value : 10,
        }));

        return (
          <DynamicRechartsPieDonut
            surface={pickSurface(props.surface, "warm-paper")}
            border={pickBorder(props.border, "hairline")}
            shadow={pickShadow(props.shadow, "soft")}
            variant={props.variant === "pie" ? "pie" : "donut"}
            heading={asString(props.heading, "Distribution Breakdown")}
            subheading={asString(props.subheading)}
            slices={slices}
          />
        );
      }),
  },

  FunnelChartBlock: {
    render: (props) =>
      safeRender("FunnelChartBlock", () => {
        const rawStages = asArray<Partial<FunnelStageItem>>(props.stages);
        const stages: FunnelStageItem[] = (
          rawStages.length > 0 ? rawStages : DEFAULT_FUNNEL_STAGES
        ).map((stage, idx) => ({
          stage: asString(stage?.stage, `Stage ${idx + 1}`),
          value:
            typeof stage?.value === "number" && Number.isFinite(stage.value)
              ? stage.value
              : 1000,
        }));

        return (
          <DynamicEChartsFunnel
            surface={pickSurface(props.surface, "crisp-light")}
            border={pickBorder(props.border, "hairline")}
            shadow={pickShadow(props.shadow, "soft")}
            heading={asString(props.heading, "Conversion Funnel (Apache ECharts)")}
            subheading={asString(props.subheading)}
            stages={stages}
          />
        );
      }),
  },

  HeatmapChartBlock: {
    render: (props) =>
      safeRender("HeatmapChartBlock", () => {
        const rawCells = asArray<Partial<HeatmapCellItem>>(props.cells);
        const cells: HeatmapCellItem[] = (
          rawCells.length > 0 ? rawCells : DEFAULT_HEATMAP_CELLS
        ).map((cell) => ({
          xLabel: asString(cell?.xLabel, "Mon"),
          yLabel: asString(cell?.yLabel, "AM"),
          value: typeof cell?.value === "number" && Number.isFinite(cell.value) ? cell.value : 25,
        }));

        return (
          <DynamicEChartsHeatmap
            surface={pickSurface(props.surface, "warm-paper")}
            border={pickBorder(props.border, "hairline")}
            shadow={pickShadow(props.shadow, "soft")}
            heading={asString(props.heading, "Weekly Engagement Heatmap (Apache ECharts)")}
            subheading={asString(props.subheading)}
            cells={cells}
          />
        );
      }),
  },

  KpiMetricStrip: {
    render: (props) =>
      safeRender("KpiMetricStrip", () => {
        const surface = pickSurface(props.surface, "crisp-light");
        const border = pickBorder(props.border, "hairline");
        const shadow = pickShadow(props.shadow, "soft");
        const rawMetrics = asArray<Partial<KpiMetricItem>>(props.metrics);
        const metrics: KpiMetricItem[] = (
          rawMetrics.length > 0
            ? rawMetrics
            : [
                { label: "Total Composable Blocks", value: "44", delta: "7 categories", trend: "up", note: "MIT / Apache-2.0 / ISC" },
                { label: "Public Edge CPU Target", value: "< 5 ms", delta: "-95% load", trend: "up", note: "Edge RSC cached" },
                { label: "Interactive Catalog Links", value: "126+", delta: "Live tools", trend: "neutral", note: "Platform Default key" },
                { label: "Raw Eval Scripts", value: "0", delta: "Sanitized", trend: "up", note: "Zero XSS vectors" },
              ]
        ).map((item, idx) => ({
          label: asString(item?.label, `Metric ${idx + 1}`),
          value: asString(item?.value, "100%"),
          delta: asString(item?.delta, "Steady"),
          trend:
            item?.trend === "up" || item?.trend === "down" || item?.trend === "neutral"
              ? item.trend
              : "neutral",
          note: asString(item?.note),
        }));

        const colsClass =
          metrics.length === 2
            ? GRID_COLS_2_3_4[2]
            : metrics.length === 3
              ? GRID_COLS_2_3_4[3]
              : GRID_COLS_2_3_4[4];
        const cardSurface =
          surface === "matte-dark"
            ? CARD_SURFACES["matte-dark"]
            : ELEVATED_PANEL_SURFACES[surface];

        return (
          <section
            className={`${SECTION_SURFACES[surface]} px-4 py-12 sm:px-6 lg:px-8`}
          >
            <div className="mx-auto max-w-6xl">
              {asString(props.heading).trim() ? (
                <div className="mb-6 max-w-2xl">
                  <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                    {props.heading}
                  </h2>
                  {asString(props.subheading).trim() ? (
                    <p className={`mt-2 text-base leading-relaxed ${MUTED_TEXT[surface]}`}>
                      {props.subheading}
                    </p>
                  ) : null}
                </div>
              ) : null}

              <div className={`grid gap-4 ${colsClass}`}>
                {metrics.map((metric, idx) => (
                  <article
                    key={`${metric.label}-${idx}`}
                    className={`rounded-xl p-5 ${cardSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-medium ${SUBTLE_META_TEXT[surface]}`}>
                        {metric.label}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold tabular-nums ${TREND_PILL_CLASSES[metric.trend]}`}
                      >
                        {metric.delta}
                      </span>
                    </div>

                    <div className="mt-3 flex items-end justify-between gap-3">
                      <div className="text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">
                        {metric.value}
                      </div>
                      <svg
                        viewBox="0 0 74 24"
                        className="h-6 w-16 shrink-0 text-[#3B5BDB] dark:text-[#60A5FA]"
                        aria-hidden
                      >
                        <polyline
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points={SPARKLINE_POINTS[metric.trend]}
                        />
                      </svg>
                    </div>

                    {metric.note ? (
                      <div className={`mt-2 text-xs ${SUBTLE_META_TEXT[surface]}`}>
                        {metric.note}
                      </div>
                    ) : null}
                  </article>
                ))}
              </div>
            </div>
          </section>
        );
      }),
  },
};
