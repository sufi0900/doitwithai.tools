"use client";

import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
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

export interface SeriesChartPoint {
  label: string;
  primary: number;
  secondary?: number;
}

export interface PieChartSlice {
  name: string;
  value: number;
}

const CHART_PALETTE = [
  "#3B5BDB",
  "#10B981",
  "#6366F1",
  "#F59E0B",
  "#64748B",
];

export function RechartsSeriesImpl({
  surface,
  border,
  shadow,
  chartType,
  heading,
  subheading,
  primaryLabel,
  secondaryLabel,
  points,
}: {
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  chartType: "bar" | "line" | "area";
  heading: string;
  subheading: string;
  primaryLabel: string;
  secondaryLabel: string;
  points: SeriesChartPoint[];
}) {
  const isDarkSurface = surface === "matte-dark";
  const axisStroke = isDarkSurface ? "#94A3B8" : "#64748B";
  const gridStroke = isDarkSurface ? "rgba(255,255,255,0.08)" : "#E2E8F0";
  const panelSurface = isDarkSurface
    ? CARD_SURFACES["matte-dark"]
    : ELEVATED_PANEL_SURFACES[surface];
  const hasSecondary = points.some(
    (p) => typeof p.secondary === "number" && Number.isFinite(p.secondary),
  );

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
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === "line" ? (
                <LineChart data={points} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
                  <CartesianGrid stroke={gridStroke} strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" stroke={axisStroke} fontSize={12} tickLine={false} />
                  <YAxis stroke={axisStroke} fontSize={12} tickLine={false} width={44} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line
                    type="monotone"
                    dataKey="primary"
                    name={primaryLabel}
                    stroke="#3B5BDB"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                  {hasSecondary ? (
                    <Line
                      type="monotone"
                      dataKey="secondary"
                      name={secondaryLabel}
                      stroke="#10B981"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  ) : null}
                </LineChart>
              ) : chartType === "area" ? (
                <AreaChart data={points} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
                  <CartesianGrid stroke={gridStroke} strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" stroke={axisStroke} fontSize={12} tickLine={false} />
                  <YAxis stroke={axisStroke} fontSize={12} tickLine={false} width={44} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Area
                    type="monotone"
                    dataKey="primary"
                    name={primaryLabel}
                    stroke="#3B5BDB"
                    fill="#3B5BDB"
                    fillOpacity={0.18}
                    strokeWidth={2}
                  />
                  {hasSecondary ? (
                    <Area
                      type="monotone"
                      dataKey="secondary"
                      name={secondaryLabel}
                      stroke="#10B981"
                      fill="#10B981"
                      fillOpacity={0.14}
                      strokeWidth={2}
                    />
                  ) : null}
                </AreaChart>
              ) : (
                <BarChart data={points} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
                  <CartesianGrid stroke={gridStroke} strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" stroke={axisStroke} fontSize={12} tickLine={false} />
                  <YAxis stroke={axisStroke} fontSize={12} tickLine={false} width={44} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar
                    dataKey="primary"
                    name={primaryLabel}
                    fill="#3B5BDB"
                    radius={[6, 6, 0, 0]}
                  />
                  {hasSecondary ? (
                    <Bar
                      dataKey="secondary"
                      name={secondaryLabel}
                      fill="#10B981"
                      radius={[6, 6, 0, 0]}
                    />
                  ) : null}
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}

export function RechartsPieDonutImpl({
  surface,
  border,
  shadow,
  variant,
  heading,
  subheading,
  slices,
}: {
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  variant: "donut" | "pie";
  heading: string;
  subheading: string;
  slices: PieChartSlice[];
}) {
  const panelSurface =
    surface === "matte-dark"
      ? CARD_SURFACES["matte-dark"]
      : ELEVATED_PANEL_SURFACES[surface];
  const total = slices.reduce((sum, s) => sum + (Number.isFinite(s.value) ? s.value : 0), 0);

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
          className={`mt-7 grid items-center gap-6 rounded-xl p-5 sm:p-6 lg:grid-cols-12 ${panelSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
        >
          <div className="h-[260px] w-full lg:col-span-6">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={slices}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={variant === "donut" ? 62 : 0}
                  outerRadius={96}
                  paddingAngle={variant === "donut" ? 3 : 0}
                >
                  {slices.map((slice, idx) => (
                    <Cell
                      key={`${slice.name}-${idx}`}
                      fill={CHART_PALETTE[idx % CHART_PALETTE.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-3 lg:col-span-6">
            {slices.map((slice, idx) => {
              const pct = total > 0 ? Math.round((slice.value / total) * 100) : 0;
              const swatchColor = CHART_PALETTE[idx % CHART_PALETTE.length];
              return (
                <div
                  key={`${slice.name}-${idx}`}
                  className="flex items-center justify-between gap-4 rounded-lg border border-slate-200/80 px-4 py-2.5 text-sm dark:border-white/[0.08]"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-3 w-3 shrink-0 rounded-xs"
                      style={{ backgroundColor: swatchColor }}
                      aria-hidden
                    />
                    <span className="font-medium">{slice.name}</span>
                  </div>
                  <div className="flex items-center gap-3 tabular-nums">
                    <span className="font-semibold">{slice.value.toLocaleString()}</span>
                    <span className={`text-xs ${SUBTLE_META_TEXT[surface]}`}>
                      {pct}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
