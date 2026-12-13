"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, Link2, Loader2, PenTool, Sparkles } from "lucide-react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { STUDIO_TOKENS } from "./StudioPrimitives";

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

interface GscDataPayload {
  ok?: boolean;
  connected?: boolean;
  propertyUrl?: string;
  totals?: {
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  };
  queries?: GscQueryRow[];
  pages?: GscPageRow[];
  error?: string;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function StudioGscPerformanceCard({ siteId }: { siteId?: string }) {
  const validUuid = Boolean(siteId && UUID_RE.test(siteId));
  const [loading, setLoading] = useState(validUuid);
  const [data, setData] = useState<GscDataPayload | null>(null);
  const [tab, setTab] = useState<"queries" | "pages">("queries");
  const [connecting, setConnecting] = useState(false);
  const [connectError, setConnectError] = useState("");

  useEffect(() => {
    if (!validUuid || !siteId) {
      setLoading(false);
      setData(null);
      return;
    }
    let active = true;
    setLoading(true);
    authorizedWebsiteFetch(
      `/api/studio/integrations/gsc/data?siteId=${encodeURIComponent(siteId)}&days=28`,
      { credentials: "include", cache: "no-store" },
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((json: GscDataPayload | null) => {
        if (!active) return;
        setData(json);
      })
      .catch(() => {
        if (active) setData(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [siteId, validUuid]);

  if (!validUuid || !siteId) return null;

  const handleConnectGsc = async () => {
    setConnecting(true);
    setConnectError("");
    try {
      const res = await authorizedWebsiteFetch(
        "/api/studio/integrations/gsc/connect",
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ siteId, returnTo: "/studio/on-page" }),
        },
      );
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        authUrl?: string;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.authUrl) {
        setConnectError(
          json.error || "Could not start Google Search Console connection.",
        );
        return;
      }
      window.location.href = json.authUrl;
    } catch {
      setConnectError("Network error while connecting Google Search Console.");
    } finally {
      setConnecting(false);
    }
  };

  if (loading) {
    return (
      <div className={`mb-5 h-20 animate-pulse p-4 ${STUDIO_TOKENS.card}`} />
    );
  }

  if (!data?.connected) {
    return (
      <section
        aria-label="Connect Google Search Console"
        className={`mb-5 flex flex-wrap items-center justify-between gap-3 p-4 ${STUDIO_TOKENS.card}`}
      >
        <div className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
          <BarChart3 size={15} className="shrink-0 text-emerald-500" />
          <span>
            Connect Google Search Console to view live 28-day clicks, impressions, CTR, and striking-distance queries right above your On-Page analyzer.
          </span>
        </div>
        <div className="flex items-center gap-2">
          {connectError && (
            <span className="text-[11px] text-rose-600 dark:text-rose-400">
              {connectError}
            </span>
          )}
          <button
            type="button"
            disabled={connecting}
            onClick={() => void handleConnectGsc()}
            className={STUDIO_TOKENS.secondaryBtn}
          >
            {connecting ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <Link2 size={13} />
            )}
            <span>
              {connecting ? "Connecting..." : "Connect Google Search Console"}
            </span>
          </button>
        </div>
      </section>
    );
  }

  const totals = data.totals ?? { clicks: 0, impressions: 0, ctr: 0, position: 0 };
  const queries = (data.queries ?? []).slice(0, 10);
  const pages = (data.pages ?? []).slice(0, 10);

  return (
    <section
      aria-label="Live Google Search Console performance"
      className={`mb-5 space-y-4 p-4 sm:p-5 ${STUDIO_TOKENS.card}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
            <BarChart3 size={14} className="text-emerald-500" />
            <span>Google Search Console (Last 28 Days)</span>
          </span>
          {data.propertyUrl && (
            <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300">
              {data.propertyUrl}
            </span>
          )}
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-semibold dark:border-white/[0.08] dark:bg-[#131720]">
          <button
            type="button"
            onClick={() => setTab("queries")}
            className={`rounded-md px-2.5 py-1 transition ${
              tab === "queries"
                ? "bg-white text-slate-900 shadow-xs dark:bg-[#222836] dark:text-white"
                : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            Top Queries ({queries.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("pages")}
            className={`rounded-md px-2.5 py-1 transition ${
              tab === "pages"
                ? "bg-white text-slate-900 shadow-xs dark:bg-[#222836] dark:text-white"
                : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            Top Pages ({pages.length})
          </button>
        </div>
      </div>

      {/* 4-KPI Strip */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { label: "Total Clicks", value: totals.clicks.toLocaleString("en-US") },
          { label: "Impressions", value: totals.impressions.toLocaleString("en-US") },
          { label: "Avg CTR", value: `${(totals.ctr * 100).toFixed(1)}%` },
          { label: "Avg Position", value: totals.position > 0 ? totals.position.toFixed(1) : "—" },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2.5 dark:border-white/[0.06] dark:bg-white/[0.02]"
          >
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {kpi.label}
            </p>
            <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-white">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Mini Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-white/[0.08]">
        <table className="w-full min-w-[600px] text-left text-xs">
          <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:bg-white/[0.03] dark:text-slate-400">
            <tr>
              <th className="px-3 py-2">{tab === "queries" ? "Query" : "Page"}</th>
              <th className="px-3 py-2 text-right">Clicks</th>
              <th className="px-3 py-2 text-right">Impr.</th>
              <th className="px-3 py-2 text-right">CTR</th>
              <th className="px-3 py-2 text-right">Pos.</th>
              <th className="px-3 py-2 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
            {tab === "queries" ? (
              queries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-4 text-center text-slate-500 dark:text-slate-400">
                    No query metrics returned for this property in the last 28 days.
                  </td>
                </tr>
              ) : (
                queries.map((row) => (
                  <tr key={row.query} className="hover:bg-slate-50/60 dark:hover:bg-white/[0.02]">
                    <td className="max-w-[260px] truncate px-3 py-2 font-medium text-slate-900 dark:text-white">
                      {row.query}
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-700 dark:text-slate-200">
                      {row.clicks.toLocaleString("en-US")}
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {row.impressions.toLocaleString("en-US")}
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {(row.ctr * 100).toFixed(1)}%
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {row.position.toFixed(1)}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Link
                          href={`/studio/on-page?keyword=${encodeURIComponent(row.query)}`}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#4F6BFF] hover:text-[#3B5BDB] dark:border-white/10 dark:bg-[#181C24] dark:text-slate-200"
                        >
                          <Sparkles size={11} />
                          <span>Optimize in On-Page</span>
                        </Link>
                        <Link
                          href={`/studio/writer?mode=new&topic=${encodeURIComponent(row.query)}`}
                          className="inline-flex items-center gap-1 rounded-md border border-[#4F6BFF]/30 bg-[#4F6BFF]/10 px-2 py-1 text-[11px] font-semibold text-[#3B5BDB] hover:bg-[#4F6BFF]/20 dark:text-[#9CB0FF]"
                        >
                          <PenTool size={11} />
                          <span>Write in Studio</span>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )
            ) : pages.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-4 text-center text-slate-500 dark:text-slate-400">
                  No page metrics returned for this property in the last 28 days.
                </td>
              </tr>
            ) : (
              pages.map((row) => (
                <tr key={row.page} className="hover:bg-slate-50/60 dark:hover:bg-white/[0.02]">
                  <td className="max-w-[280px] truncate px-3 py-2 font-medium text-slate-900 dark:text-white">
                    {row.page}
                  </td>
                  <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-700 dark:text-slate-200">
                    {row.clicks.toLocaleString("en-US")}
                  </td>
                  <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    {row.impressions.toLocaleString("en-US")}
                  </td>
                  <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    {(row.ctr * 100).toFixed(1)}%
                  </td>
                  <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    {row.position.toFixed(1)}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <Link
                      href={`/studio/on-page?url=${encodeURIComponent(row.page)}`}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#4F6BFF] hover:text-[#3B5BDB] dark:border-white/10 dark:bg-[#181C24] dark:text-slate-200"
                    >
                      <Sparkles size={11} />
                      <span>Optimize in On-Page</span>
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
