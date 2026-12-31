"use client";

import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Minus,
  Rss,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import type {
  CombinedSeriesPoint,
  VerificationTier,
} from "@/lib/social-tracker/types";

export function formatCompactNumber(num: number): string {
  if (!Number.isFinite(num)) return "0";
  const abs = Math.abs(num);
  if (abs >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (abs >= 10_000) return `${(num / 1_000).toFixed(1)}K`;
  if (abs >= 1_000) return `${(num / 1_000).toFixed(2)}K`;
  return Math.round(num).toLocaleString("en-US");
}

export function TrustTierBadge({
  tier,
  compact = false,
}: {
  tier: VerificationTier;
  compact?: boolean;
}) {
  if (tier === "api_verified") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
        <ShieldCheck size={12} aria-hidden="true" />
        <span>{compact ? "API" : "API Verified"}</span>
      </span>
    );
  }
  if (tier === "ownership_feed_verified") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-sky-500/25 bg-sky-500/10 px-2 py-0.5 text-[11px] font-medium text-sky-700 dark:text-sky-300">
        <Rss size={12} aria-hidden="true" />
        <span>{compact ? "Feed" : "Feed Verified"}</span>
      </span>
    );
  }
  if (tier === "identity_proof_audited") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-violet-500/25 bg-violet-500/10 px-2 py-0.5 text-[11px] font-medium text-violet-700 dark:text-violet-300">
        <UserCheck size={12} aria-hidden="true" />
        <span>{compact ? "Proof" : "Proof Audited"}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-slate-300/80 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-400">
      <AlertTriangle size={11} aria-hidden="true" />
      <span>{compact ? "Manual" : "Self-Reported"}</span>
    </span>
  );
}

export function DeltaPill({
  value,
  suffix = "",
  prefix = "",
  invertColor = false,
}: {
  value: number | null | undefined;
  suffix?: string;
  prefix?: string;
  invertColor?: boolean;
}) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-slate-500 dark:bg-white/[0.05] dark:text-slate-400">
        <Minus size={10} />
        <span>—</span>
      </span>
    );
  }

  const positive = value > 0;
  const negative = value < 0;
  const isGood = invertColor ? negative : positive;
  const isBad = invertColor ? positive : negative;

  const tone = isGood
    ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
    : isBad
      ? "bg-rose-500/10 text-rose-700 dark:text-rose-300"
      : "bg-slate-100 text-slate-600 dark:bg-white/[0.05] dark:text-slate-400";

  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${tone}`}
    >
      {positive ? (
        <ArrowUpRight size={11} aria-hidden="true" />
      ) : negative ? (
        <ArrowDownRight size={11} aria-hidden="true" />
      ) : (
        <Minus size={10} aria-hidden="true" />
      )}
      <span>
        {positive ? "+" : ""}
        {prefix}
        {Math.abs(value) >= 1000
          ? formatCompactNumber(value)
          : Number.isInteger(value)
            ? value
            : value.toFixed(1)}
        {suffix}
      </span>
    </span>
  );
}

function shortDateLabel(dateStr: string): string {
  if (!dateStr || dateStr.length < 10) return dateStr;
  return dateStr.slice(5);
}

export function UnifiedGrowthChart({
  data,
  mode,
  metric,
  height = 270,
}: {
  data: CombinedSeriesPoint[];
  mode: "absolute" | "delta";
  metric: "audience" | "scores";
  height?: number;
}) {
  if (!data || data.length === 0) {
    return (
      <div
        style={{ height }}
        className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-6 text-center dark:border-white/10 dark:bg-white/[0.02]"
      >
        <CheckCircle2 size={20} className="text-slate-400 dark:text-slate-500" />
        <p className="mt-2 text-xs font-medium text-slate-700 dark:text-slate-300">
          No snapshots recorded yet
        </p>
        <p className="mt-1 max-w-sm text-[11px] text-slate-500 dark:text-slate-400">
          Sync a connected channel or save your Day-0 baseline snapshot to generate your chronological growth curve.
        </p>
      </div>
    );
  }

  const hasGsc = data.some((d) => typeof d.gscClicks === "number");

  if (metric === "scores") {
    return (
      <div style={{ width: "100%", height }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="authFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4F6BFF" stopOpacity={0.18} />
                <stop offset="100%" stopColor="#4F6BFF" stopOpacity={0.01} />
              </linearGradient>
              <linearGradient id="momFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity={0.16} />
                <stop offset="100%" stopColor="#10B981" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.09} vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={shortDateLabel}
              tick={{ fontSize: 11, fill: "#64748B" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fontSize: 11, fill: "#64748B" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#181C24",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: "10px",
                fontSize: "12px",
                color: "#F8FAFC",
              }}
            />
            <Area
              type="monotone"
              dataKey="socialAuthority"
              name="Authority Level"
              stroke="#4F6BFF"
              strokeWidth={2}
              fill="url(#authFill)"
              dot={{ r: 2.5 }}
            />
            <Area
              type="monotone"
              dataKey="socialMomentum"
              name="Growth Momentum"
              stroke="#10B981"
              strokeWidth={2}
              fill="url(#momFill)"
              dot={{ r: 2.5 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -6, bottom: 0 }}>
          <defs>
            <linearGradient id="audFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4F6BFF" stopOpacity={0.18} />
              <stop offset="100%" stopColor="#4F6BFF" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.09} vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={shortDateLabel}
            tick={{ fontSize: 11, fill: "#64748B" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            yAxisId="left"
            tickFormatter={formatCompactNumber}
            tick={{ fontSize: 11, fill: "#64748B" }}
            axisLine={false}
            tickLine={false}
          />
          {hasGsc && (
            <YAxis
              yAxisId="right"
              orientation="right"
              tickFormatter={formatCompactNumber}
              tick={{ fontSize: 11, fill: "#10B981" }}
              axisLine={false}
              tickLine={false}
            />
          )}
          <Tooltip
            contentStyle={{
              backgroundColor: "#181C24",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "10px",
              fontSize: "12px",
              color: "#F8FAFC",
            }}
          />
          <Area
            yAxisId="left"
            type="monotone"
            dataKey={mode === "delta" ? "socialAudienceDelta" : "socialAudience"}
            name={mode === "delta" ? "Net Audience (+Δ)" : "Total Social Audience"}
            stroke="#4F6BFF"
            strokeWidth={2}
            fill="url(#audFill)"
            dot={{ r: 2.5 }}
          />
          {hasGsc && (
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="gscClicks"
              name="GSC Verified Clicks"
              stroke="#10B981"
              strokeWidth={2}
              dot={{ r: 3 }}
              connectNulls
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function GscPerformanceChart({
  daily,
  visibleSeries,
  height = 260,
}: {
  daily: Array<{
    date: string;
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  }>;
  visibleSeries: {
    clicks: boolean;
    impressions: boolean;
    ctr: boolean;
    position: boolean;
  };
  height?: number;
}) {
  if (!daily || daily.length === 0) {
    return (
      <div
        style={{ height }}
        className="flex items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-xs text-slate-500 dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-400"
      >
        No daily Search Console points available for this date range yet.
      </div>
    );
  }

  const normalized = daily.map((d) => ({
    ...d,
    ctrPct: Math.round(d.ctr * 1000) / 10,
    positionRounded: Math.round(d.position * 10) / 10,
  }));

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={normalized} margin={{ top: 10, right: 12, left: -8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.09} vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={shortDateLabel}
            tick={{ fontSize: 11, fill: "#64748B" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            yAxisId="left"
            tickFormatter={formatCompactNumber}
            tick={{ fontSize: 11, fill: "#64748B" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tickFormatter={formatCompactNumber}
            tick={{ fontSize: 11, fill: "#7C3AED" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#181C24",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "10px",
              fontSize: "12px",
              color: "#F8FAFC",
            }}
          />
          {visibleSeries.clicks && (
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="clicks"
              name="Clicks"
              stroke="#4F6BFF"
              strokeWidth={2.2}
              dot={false}
            />
          )}
          {visibleSeries.impressions && (
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="impressions"
              name="Impressions"
              stroke="#7C3AED"
              strokeWidth={2}
              dot={false}
            />
          )}
          {visibleSeries.ctr && (
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="ctrPct"
              name="CTR (%)"
              stroke="#10B981"
              strokeWidth={1.8}
              dot={false}
            />
          )}
          {visibleSeries.position && (
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="positionRounded"
              name="Avg Position"
              stroke="#F59E0B"
              strokeWidth={1.8}
              dot={false}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PlatformTrendChart({
  points,
  mode,
  primaryLabel,
  color,
  height = 230,
}: {
  points: Array<{
    date: string;
    primary: number;
    primaryDelta: number;
    authority: number;
    momentum: number;
  }>;
  mode: "absolute" | "delta";
  primaryLabel: string;
  color: string;
  height?: number;
}) {
  if (!points || points.length === 0) {
    return (
      <div
        style={{ height }}
        className="flex items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-xs text-slate-500 dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-400"
      >
        Sync or log your first check-in to plot {primaryLabel} progress over time.
      </div>
    );
  }

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 10, right: 12, left: -8, bottom: 0 }}>
          <defs>
            <linearGradient id="platFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color || "#4F6BFF"} stopOpacity={0.2} />
              <stop offset="100%" stopColor={color || "#4F6BFF"} stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.09} vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={shortDateLabel}
            tick={{ fontSize: 11, fill: "#64748B" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={formatCompactNumber}
            tick={{ fontSize: 11, fill: "#64748B" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#181C24",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "10px",
              fontSize: "12px",
              color: "#F8FAFC",
            }}
          />
          <Area
            type="monotone"
            dataKey={mode === "delta" ? "primaryDelta" : "primary"}
            name={mode === "delta" ? `${primaryLabel} (+Δ Since Join)` : primaryLabel}
            stroke={color || "#4F6BFF"}
            strokeWidth={2.2}
            fill="url(#platFill)"
            dot={{ r: 3 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
