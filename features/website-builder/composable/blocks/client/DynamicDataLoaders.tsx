"use client";

import React from "react";
import dynamic from "next/dynamic";

function ChartLoadingSkeleton({ label }: { label: string }) {
  return (
    <section className="px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl rounded-xl border border-slate-200 bg-slate-50/70 p-6 dark:border-white/[0.08] dark:bg-[#181C24]">
        <div className="text-sm font-semibold text-slate-600 dark:text-slate-300">
          {label}
        </div>
        <div className="mt-4 h-56 animate-pulse rounded-lg bg-slate-200/70 dark:bg-white/[0.06]" />
      </div>
    </section>
  );
}

export const DynamicSortableDataGrid = dynamic(
  () =>
    import("./SortableDataGridImpl").then((mod) => mod.SortableDataGridImpl),
  {
    ssr: false,
    loading: () => <ChartLoadingSkeleton label="Loading interactive data grid…" />,
  },
);

export const DynamicRechartsSeries = dynamic(
  () => import("./RechartsBlocksImpl").then((mod) => mod.RechartsSeriesImpl),
  {
    ssr: false,
    loading: () => <ChartLoadingSkeleton label="Loading interactive chart…" />,
  },
);

export const DynamicRechartsPieDonut = dynamic(
  () => import("./RechartsBlocksImpl").then((mod) => mod.RechartsPieDonutImpl),
  {
    ssr: false,
    loading: () => <ChartLoadingSkeleton label="Loading breakdown chart…" />,
  },
);

export const DynamicEChartsFunnel = dynamic(
  () => import("./EChartsBlocksImpl").then((mod) => mod.EChartsFunnelImpl),
  {
    ssr: false,
    loading: () => <ChartLoadingSkeleton label="Loading conversion funnel…" />,
  },
);

export const DynamicEChartsHeatmap = dynamic(
  () => import("./EChartsBlocksImpl").then((mod) => mod.EChartsHeatmapImpl),
  {
    ssr: false,
    loading: () => <ChartLoadingSkeleton label="Loading engagement heatmap…" />,
  },
);
