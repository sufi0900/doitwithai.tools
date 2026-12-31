"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Camera,
  CheckCircle2,
  Download,
  ExternalLink,
  FileSearch,
  Globe,
  Link2,
  Loader2,
  Lock,
  PenTool,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { STUDIO_TOKENS } from "../ui/StudioPrimitives";
import { DeltaPill, GscPerformanceChart, formatCompactNumber } from "./GrowthCharts";
import type { SocialTrackerGscSnapshotRow } from "@/lib/social-tracker/types";

interface GscQueryRow {
  query: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

interface GscPageRow {
  page: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

interface GscApiResponse {
  ok?: boolean;
  connected?: boolean;
  cached?: boolean;
  cachedAt?: string;
  fullInsightsUnlocked?: boolean;
  propertyUrl?: string;
  range?: { startDate: string; endDate: string };
  metadata?: {
    properties?: Array<string | { siteUrl: string; permissionLevel?: string }>;
  };
  totals?: { clicks: number; impressions: number; ctr: number; position: number };
  previousTotals?: { clicks: number; impressions: number; ctr: number; position: number } | null;
  deltas?: {
    clicksDeltaPct: number | null;
    impressionsDeltaPct: number | null;
    ctrDeltaPct: number | null;
    positionDelta: number | null;
    organicScore: number;
  } | null;
  queries?: GscQueryRow[];
  totalQueriesAvailable?: number;
  pages?: GscPageRow[];
  totalPagesAvailable?: number;
  strikingDistance?: GscQueryRow[];
  daily?: Array<{
    date: string;
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  }>;
  refreshCooldownSec?: number;
  error?: string;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function StudioGscTab({
  siteId,
  siteName,
  isBrandProfile,
  profileId,
  savedGscSnapshots,
  onSnapshotSaved,
}: {
  siteId?: string | null;
  siteName?: string;
  isBrandProfile?: boolean;
  profileId?: string | null;
  savedGscSnapshots: SocialTrackerGscSnapshotRow[];
  onSnapshotSaved: () => void;
}) {
  const validSiteId = Boolean(siteId && UUID_RE.test(siteId) && !isBrandProfile);
  const [days, setDays] = useState<7 | 28 | 90>(28);
  const [loading, setLoading] = useState(validSiteId);
  const [refreshing, setRefreshing] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [data, setData] = useState<GscApiResponse | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [subTab, setSubTab] = useState<"queries" | "pages" | "striking" | "snapshots">(
    "queries",
  );
  const [visibleSeries, setVisibleSeries] = useState({
    clicks: true,
    impressions: true,
    ctr: false,
    position: false,
  });

  const loadGsc = useCallback(
    async (forceRefresh = false) => {
      if (!validSiteId || !siteId) {
        setLoading(false);
        return;
      }
      if (forceRefresh) setRefreshing(true);
      else setLoading(true);
      setErrorMessage("");
      setStatusMessage("");
      try {
        const res = await authorizedWebsiteFetch(
          `/api/studio/integrations/gsc/data?siteId=${encodeURIComponent(siteId)}&days=${days}${
            forceRefresh ? "&refresh=1" : ""
          }`,
          { credentials: "include", cache: "no-store" },
        );
        const json = (await res.json().catch(() => ({}))) as GscApiResponse;
        if (!res.ok) {
          setErrorMessage(json.error || "Could not load Google Search Console data.");
        } else {
          setData(json);
          if (forceRefresh && json.refreshCooldownSec) {
            setStatusMessage(
              `Serving cached GSC data (manual refresh unlocks in ${Math.ceil(json.refreshCooldownSec / 60)}m).`,
            );
          } else if (forceRefresh) {
            setStatusMessage("Refreshed live data from Google Search Console.");
          }
        }
      } catch {
        setErrorMessage("Network error while fetching Google Search Console metrics.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [validSiteId, siteId, days],
  );

  useEffect(() => {
    void loadGsc(false);
  }, [loadGsc]);

  const handleConnect = async () => {
    if (!siteId) return;
    setConnecting(true);
    setErrorMessage("");
    try {
      const res = await authorizedWebsiteFetch("/api/studio/integrations/gsc/connect", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteId, returnTo: "/studio/growth?tab=gsc" }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        authUrl?: string;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.authUrl) {
        setErrorMessage(json.error || "Could not start Google Search Console OAuth.");
        return;
      }
      window.location.href = json.authUrl;
    } catch {
      setErrorMessage("Network error while starting Google Search Console OAuth.");
    } finally {
      setConnecting(false);
    }
  };

  const handleChangeProperty = async (propertyUrl: string) => {
    if (!siteId || !propertyUrl) return;
    setStatusMessage("");
    setErrorMessage("");
    const res = await authorizedWebsiteFetch("/api/studio/integrations/gsc/data", {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ siteId, propertyUrl }),
    });
    if (res.ok) {
      await loadGsc(true);
    } else {
      const j = (await res.json().catch(() => ({}))) as { error?: string };
      setErrorMessage(j.error || "Could not switch Search Console property.");
    }
  };

  const handleCaptureSnapshot = async () => {
    if (!profileId || !siteId) {
      setErrorMessage("Create your Growth Profile first (in Overview or Public Proof tab) to archive verified GSC snapshots.");
      return;
    }
    setCapturing(true);
    setErrorMessage("");
    setStatusMessage("");
    try {
      const res = await authorizedWebsiteFetch("/api/studio/growth/gsc/snapshot", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileId, siteId, windowDays: days }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setErrorMessage(json.error || "Could not archive GSC snapshot.");
      } else {
        setStatusMessage(
          `Verified ${days}-day Google Search Console snapshot saved to your SHA-256 audit ledger.`,
        );
        onSnapshotSaved();
      }
    } catch {
      setErrorMessage("Network error while saving verified GSC snapshot.");
    } finally {
      setCapturing(false);
    }
  };

  const handleExportCsv = () => {
    const rows =
      subTab === "pages"
        ? (data?.pages || []).map((p) => [p.page, p.clicks, p.impressions, (p.ctr * 100).toFixed(2), p.position.toFixed(1)])
        : (subTab === "striking" ? data?.strikingDistance || [] : data?.queries || []).map((q) => [
            q.query,
            q.clicks,
            q.impressions,
            (q.ctr * 100).toFixed(2),
            q.position.toFixed(1),
          ]);
    const header = [subTab === "pages" ? "Page" : "Query", "Clicks", "Impressions", "CTR (%)", "Avg Position"];
    const csv = [header, ...rows]
      .map((line) => line.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gsc-${subTab}-${days}d.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!validSiteId) {
    return (
      <div className={`p-8 text-center ${STUDIO_TOKENS.card}`}>
        <Globe size={24} className="mx-auto text-[#3B5BDB] dark:text-[#4F6BFF]" />
        <h2 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
          Attach a Website to Unlock Google Search Console Tracking
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          Your active workspace is currently a Brand Profile without a website URL. Connect a website in Overview to link Google Search Console and track live organic clicks, impressions, and striking-distance keywords.
        </p>
        <div className="mt-4">
          <Link href="/studio/overview?attachWebsite=1" className={STUDIO_TOKENS.primaryBtn}>
            <Globe size={13} />
            <span>Attach Website in Overview</span>
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className={`h-24 animate-pulse ${STUDIO_TOKENS.card}`} />
        <div className={`h-72 animate-pulse ${STUDIO_TOKENS.card}`} />
      </div>
    );
  }

  if (!data?.connected) {
    return (
      <div className={`p-8 text-center ${STUDIO_TOKENS.card}`}>
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <BarChart3 size={20} />
        </div>
        <h2 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
          Connect Google Search Console for {siteName || "Your Site"}
        </h2>
        <p className="mx-auto mt-1.5 max-w-lg text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          Connect read-only Google Search Console (`webmasters.readonly`) in one click to track live clicks, impressions, CTR, average rankings, Day-0 historical snapshots, and Page-2 striking-distance keyword wins inside your Studio.
        </p>
        {errorMessage && (
          <p className="mt-3 text-xs text-rose-600 dark:text-rose-400">{errorMessage}</p>
        )}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            disabled={connecting}
            onClick={() => void handleConnect()}
            className={STUDIO_TOKENS.primaryBtn}
          >
            {connecting ? <Loader2 size={14} className="animate-spin" /> : <Link2 size={14} />}
            <span>{connecting ? "Opening Google OAuth..." : "Connect Google Search Console"}</span>
          </button>
          <Link href="/studio/integrations" className={STUDIO_TOKENS.secondaryBtn}>
            <span>Manage Integrations</span>
          </Link>
        </div>
      </div>
    );
  }

  const totals = data.totals ?? { clicks: 0, impressions: 0, ctr: 0, position: 0 };
  const deltas = data.deltas;
  const fullUnlocked = data.fullInsightsUnlocked !== false;
  const properties = (data.metadata?.properties || []).map((entry) =>
    typeof entry === "string" ? entry : entry.siteUrl,
  );

  const metricToggleCards = [
    {
      key: "clicks" as const,
      label: "Total Clicks",
      value: totals.clicks.toLocaleString("en-US"),
      delta: deltas?.clicksDeltaPct,
      suffix: "%",
      accent: "#4F6BFF",
    },
    {
      key: "impressions" as const,
      label: "Total Impressions",
      value: formatCompactNumber(totals.impressions),
      delta: deltas?.impressionsDeltaPct,
      suffix: "%",
      accent: "#7C3AED",
    },
    {
      key: "ctr" as const,
      label: "Average CTR",
      value: `${(totals.ctr * 100).toFixed(2)}%`,
      delta: deltas?.ctrDeltaPct,
      suffix: "%",
      accent: "#10B981",
    },
    {
      key: "position" as const,
      label: "Average Position",
      value: totals.position > 0 ? totals.position.toFixed(1) : "—",
      delta: deltas?.positionDelta,
      suffix: " pos",
      accent: "#F59E0B",
    },
  ];

  return (
    <div className="space-y-5">
      {/* Control Toolbar */}
      <div className={`flex flex-wrap items-center justify-between gap-3 p-4 ${STUDIO_TOKENS.card}`}>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
            <ShieldCheck size={12} />
            <span>GSC API Verified</span>
          </span>
          {properties.length > 1 ? (
            <select
              aria-label="Search Console property"
              value={data.propertyUrl || ""}
              onChange={(e) => void handleChangeProperty(e.target.value)}
              className={STUDIO_TOKENS.select}
            >
              {properties.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          ) : (
            <span className="text-xs font-semibold text-slate-900 dark:text-white">
              {data.propertyUrl || "Connected Property"}
            </span>
          )}
          {data.range && (
            <span className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
              {data.range.startDate} → {data.range.endDate}
              {data.cached ? " · KV Cached (6h)" : " · Live"}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 text-[11px] font-medium dark:border-white/[0.08] dark:bg-[#14171D]">
            {([7, 28, 90] as const).map((w) => {
              const locked = !fullUnlocked && w !== 28;
              return (
                <button
                  key={w}
                  type="button"
                  disabled={locked}
                  onClick={() => setDays(w)}
                  title={locked ? "Upgrade to Starter+ for 7d and 90d GSC ranges" : undefined}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition ${
                    days === w
                      ? "bg-white text-slate-900 shadow-xs dark:bg-white/10 dark:text-white"
                      : locked
                        ? "cursor-not-allowed text-slate-400 dark:text-slate-600"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  {locked && <Lock size={10} />}
                  <span>{w}d</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={refreshing}
            onClick={() => void loadGsc(true)}
            className={STUDIO_TOKENS.secondaryBtn}
          >
            <RefreshCw size={12} className={refreshing ? "animate-spin" : ""} />
            <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
          </button>

          <button
            type="button"
            disabled={capturing}
            onClick={() => void handleCaptureSnapshot()}
            className={STUDIO_TOKENS.primaryBtn}
          >
            {capturing ? <Loader2 size={12} className="animate-spin" /> : <Camera size={12} />}
            <span>{capturing ? "Archiving..." : "Archive Verified Snapshot"}</span>
          </button>
        </div>
      </div>

      {(statusMessage || errorMessage) && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
            errorMessage
              ? "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          }`}
        >
          <CheckCircle2 size={14} className="shrink-0" />
          <span>{errorMessage || statusMessage}</span>
        </div>
      )}

      {/* Clickable 4-Metric Toggle Strip (Authentic GSC UX) */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metricToggleCards.map((card) => {
          const active = visibleSeries[card.key];
          return (
            <button
              key={card.key}
              type="button"
              onClick={() =>
                setVisibleSeries((prev) => ({ ...prev, [card.key]: !prev[card.key] }))
              }
              className={`rounded-xl border p-4 text-left transition ${
                active
                  ? "border-slate-300 bg-white shadow-xs dark:border-white/20 dark:bg-[#181C24]"
                  : "border-slate-200/70 bg-slate-50/70 opacity-70 hover:opacity-100 dark:border-white/[0.06] dark:bg-[#14171D]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: active ? card.accent : "#94A3B8" }}
                  />
                  {card.label}
                </span>
                {fullUnlocked && <DeltaPill value={card.delta} suffix={card.suffix} />}
              </div>
              <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-white">
                {card.value}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {active ? "Shown on chart" : "Click to plot"}
              </p>
            </button>
          );
        })}
      </div>

      {/* Main GSC Performance Graph */}
      <div className={`p-5 ${STUDIO_TOKENS.card}`}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Organic Search Trajectory ({days} Days)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Organic Search Score:{" "}
              <strong className="tabular-nums text-slate-900 dark:text-white">
                {deltas?.organicScore ?? 0}/100
              </strong>{" "}
              · Toggle cards above to compare Clicks, Impressions, CTR, and Position.
            </p>
          </div>
          {!fullUnlocked && (
            <Link
              href="/pricing"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#3B5BDB]/30 bg-[#3B5BDB]/10 px-2.5 py-1 text-[11px] font-semibold text-[#3B5BDB] dark:border-[#4F6BFF]/30 dark:text-[#7E96FF]"
            >
              <Lock size={11} />
              <span>Unlock 90d Ranges, Deltas & Full 50 Queries on Starter</span>
            </Link>
          )}
        </div>
        <GscPerformanceChart daily={data.daily || []} visibleSeries={visibleSeries} />
      </div>

      {/* Actionable Sub-Tables Connected Directly to Studio Writer & On-Page SEO */}
      <div className={`overflow-hidden ${STUDIO_TOKENS.card}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-white/[0.08]">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 text-xs dark:border-white/[0.08] dark:bg-[#14171D]">
            {[
              { id: "queries" as const, label: "Top Queries", count: data.queries?.length || 0 },
              { id: "pages" as const, label: "Top Pages", count: data.pages?.length || 0 },
              {
                id: "striking" as const,
                label: "Striking Distance (Pos 8–20)",
                count: data.strikingDistance?.length || 0,
              },
              {
                id: "snapshots" as const,
                label: "Verified Ledger",
                count: savedGscSnapshots.length,
              },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  subTab === t.id
                    ? "bg-white text-slate-900 shadow-xs dark:bg-white/10 dark:text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <span>{t.label}</span>
                <span className="tabular-nums text-[11px] opacity-65">{t.count}</span>
              </button>
            ))}
          </div>

          {subTab !== "snapshots" && fullUnlocked && (
            <button
              type="button"
              onClick={handleExportCsv}
              className={STUDIO_TOKENS.secondaryBtn}
            >
              <Download size={12} />
              <span>Export CSV</span>
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          {subTab === "snapshots" ? (
            savedGscSnapshots.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                No archived GSC snapshots yet. Click <strong>Archive Verified Snapshot</strong> above to lock your Day-0 Google Search Console baseline into the SHA-256 ledger.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] uppercase tracking-wider text-slate-500 dark:border-white/[0.08] dark:bg-white/[0.02] dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5">Date</th>
                    <th className="px-4 py-2.5">Window</th>
                    <th className="px-4 py-2.5 text-right">Clicks</th>
                    <th className="px-4 py-2.5 text-right">Impressions</th>
                    <th className="px-4 py-2.5 text-right">CTR</th>
                    <th className="px-4 py-2.5 text-right">Avg Pos</th>
                    <th className="px-4 py-2.5">SHA-256 Proof</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                  {savedGscSnapshots.map((snap) => (
                    <tr key={snap.id} className="hover:bg-slate-50/60 dark:hover:bg-white/[0.02]">
                      <td className="px-4 py-2.5 font-medium tabular-nums text-slate-900 dark:text-white">
                        {snap.snapshot_date}{" "}
                        {snap.is_baseline && (
                          <span className="ml-1 rounded bg-[#3B5BDB]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#3B5BDB] dark:text-[#7E96FF]">
                            Day-0
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 tabular-nums text-slate-600 dark:text-slate-300">
                        {snap.window_days}d
                      </td>
                      <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                        {snap.clicks.toLocaleString("en-US")}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300">
                        {snap.impressions.toLocaleString("en-US")}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300">
                        {(Number(snap.ctr) * 100).toFixed(2)}%
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300">
                        {Number(snap.avg_position).toFixed(1)}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {snap.row_sha256.slice(0, 14)}…
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          ) : subTab === "pages" ? (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] uppercase tracking-wider text-slate-500 dark:border-white/[0.08] dark:bg-white/[0.02] dark:text-slate-400">
                <tr>
                  <th className="px-4 py-2.5">Page URL</th>
                  <th className="px-4 py-2.5 text-right">Clicks</th>
                  <th className="px-4 py-2.5 text-right">Impressions</th>
                  <th className="px-4 py-2.5 text-right">CTR</th>
                  <th className="px-4 py-2.5 text-right">Pos</th>
                  <th className="px-4 py-2.5 text-right">Studio Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                {(data.pages || []).map((row) => (
                  <tr key={row.page} className="hover:bg-slate-50/60 dark:hover:bg-white/[0.02]">
                    <td className="max-w-[340px] truncate px-4 py-2.5 font-medium text-slate-900 dark:text-white">
                      <a
                        href={row.page}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-[#3B5BDB] dark:hover:text-[#7E96FF]"
                      >
                        <span className="truncate">{row.page.replace(/^https?:\/\//, "")}</span>
                        <ExternalLink size={11} className="shrink-0 opacity-60" />
                      </a>
                    </td>
                    <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                      {row.clicks.toLocaleString("en-US")}
                    </td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300">
                      {row.impressions.toLocaleString("en-US")}
                    </td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300">
                      {(row.ctr * 100).toFixed(1)}%
                    </td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300">
                      {row.position.toFixed(1)}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <Link
                        href={`/studio/on-page?url=${encodeURIComponent(row.page)}`}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/[0.06]"
                      >
                        <FileSearch size={11} />
                        <span>Audit</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] uppercase tracking-wider text-slate-500 dark:border-white/[0.08] dark:bg-white/[0.02] dark:text-slate-400">
                <tr>
                  <th className="px-4 py-2.5">Search Query</th>
                  <th className="px-4 py-2.5 text-right">Clicks</th>
                  <th className="px-4 py-2.5 text-right">Impressions</th>
                  <th className="px-4 py-2.5 text-right">CTR</th>
                  <th className="px-4 py-2.5 text-right">Avg Pos</th>
                  <th className="px-4 py-2.5 text-right">Studio Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                {(subTab === "striking" ? data.strikingDistance || [] : data.queries || []).map(
                  (row) => (
                    <tr
                      key={row.query}
                      className="hover:bg-slate-50/60 dark:hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">
                        <div className="flex items-center gap-1.5">
                          {subTab === "striking" && (
                            <TrendingUp size={12} className="shrink-0 text-amber-500" />
                          )}
                          <span>{row.query}</span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                        {row.clicks.toLocaleString("en-US")}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300">
                        {row.impressions.toLocaleString("en-US")}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300">
                        {(row.ctr * 100).toFixed(1)}%
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300">
                        {row.position.toFixed(1)}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <Link
                          href={`/studio/writer?keyword=${encodeURIComponent(row.query)}`}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/[0.06]"
                        >
                          <PenTool size={11} />
                          <span>Write</span>
                        </Link>
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
