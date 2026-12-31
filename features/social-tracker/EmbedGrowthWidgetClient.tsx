"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ExternalLink,
  Loader2,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { SocialBrandIcon } from "@/features/studio/SocialBrandIcon";
import {
  DailyBreakdownTable,
  DailyComboGrowthChart,
  DateRangePills,
  DeltaPill,
  RankTierBadge,
  TrustTierBadge,
  formatCompactNumber,
} from "@/features/studio/growth/GrowthCharts";
import { PLATFORM_RUBRIC_MAP } from "@/lib/social-tracker/platforms";
import { filterSeriesByRange } from "@/lib/social-tracker/scoring";
import type {
  GrowthTimeRange,
  SignedEmbedPayload,
  SocialPlatformId,
} from "@/lib/social-tracker/types";

interface VerifyRes {
  ok: boolean;
  detail?: string;
  error?: string;
}

export function EmbedGrowthWidgetClient({
  initialPayload,
  forcedTheme,
}: {
  initialPayload: SignedEmbedPayload;
  forcedTheme?: "light" | "dark" | null;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { widget, profile, summary, rankTier, accounts, verification } = initialPayload;

  const [range, setRange] = useState<GrowthTimeRange>(widget.defaultRange || "30d");
  const [scale, setScale] = useState<"absolute" | "delta">(widget.defaultScale || "absolute");
  const [activeChannel, setActiveChannel] = useState<"all" | "gsc" | SocialPlatformId>(
    widget.includeCombined ? "all" : accounts[0]?.platformId ?? "all",
  );
  const [verifying, setVerifying] = useState<string | null>(null);
  const [verifyFeedback, setVerifyFeedback] = useState<Record<string, VerifyRes>>({});

  // Auto-broadcast widget height to host page (zero scrollbar clipping!)
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof window === "undefined") return;
    const sendHeight = () => {
      const h = Math.ceil(el.getBoundingClientRect().height) + 16;
      window.parent?.postMessage(
        { type: "diwai-growth-height", widgetId: widget.id, height: h },
        "*",
      );
    };
    sendHeight();
    const ro = new ResizeObserver(() => sendHeight());
    ro.observe(el);
    return () => ro.disconnect();
  }, [widget.id, activeChannel, range, scale]);

  const resolvedDark =
    forcedTheme === "dark"
      ? true
      : forcedTheme === "light"
        ? false
        : widget.theme === "dark";
  const themeClass =
    forcedTheme === "dark" || widget.theme === "dark"
      ? "dark"
      : forcedTheme === "light" || widget.theme === "light"
        ? ""
        : "";

  const rangedCombined = useMemo(
    () =>
      filterSeriesByRange(initialPayload.series, range).map((pt) => ({
        date: pt.date,
        total: pt.socialAudience,
        cumulativeDelta: pt.socialAudienceDelta,
        dailyDelta: pt.dailyDelta,
        authorityScore: pt.socialAuthority,
        momentumScore: pt.socialMomentum,
        gscClicks: pt.gscClicks,
      })),
    [initialPayload.series, range],
  );

  const selectedAccount =
    activeChannel !== "all" && activeChannel !== "gsc"
      ? accounts.find((a) => a.platformId === activeChannel) ?? null
      : null;

  const selectedPlatformDaily = useMemo(() => {
    if (!selectedAccount) return [];
    const raw = initialPayload.perPlatformDaily[selectedAccount.platformId] || [];
    return filterSeriesByRange(raw, range).map((r) => ({
      date: r.date,
      total: r.primary,
      dailyDelta: r.dailyDelta,
      cumulativeDelta: r.cumulativeDelta,
      authorityScore: r.authorityScore,
      momentumScore: r.momentumScore,
      rowSha256: r.rowSha256,
    }));
  }, [initialPayload.perPlatformDaily, selectedAccount, range]);

  const gscDaily = useMemo(() => {
    const ordered = [...initialPayload.gscSnapshots].sort((a, b) =>
      a.snapshotDate.localeCompare(b.snapshotDate),
    );
    const baseClicks = ordered[0]?.clicks ?? 0;
    const mapped = ordered.map((g, idx) => {
      const prev = idx > 0 ? ordered[idx - 1]!.clicks : baseClicks;
      return {
        date: g.snapshotDate,
        total: g.clicks,
        dailyDelta: g.clicks - prev,
        cumulativeDelta: g.clicks - baseClicks,
        authorityScore: summary.gscOrganicScore ?? 0,
        momentumScore: summary.gscOrganicScore ?? 0,
        rowSha256: g.rowSha256,
      };
    });
    return filterSeriesByRange(mapped, range);
  }, [initialPayload.gscSnapshots, range, summary.gscOrganicScore]);

  const handleVerifyLive = async (platformId: SocialPlatformId) => {
    setVerifying(platformId);
    try {
      const res = await fetch(
        `/api/social-tracker/verify?handle=${encodeURIComponent(profile.handle)}&platform=${encodeURIComponent(platformId)}`,
      );
      const json = (await res.json().catch(() => ({ ok: false, error: "Check failed." }))) as VerifyRes;
      setVerifyFeedback((prev) => ({ ...prev, [platformId]: json }));
    } catch {
      setVerifyFeedback((prev) => ({
        ...prev,
        [platformId]: { ok: false, error: "Network error." },
      }));
    } finally {
      setVerifying(null);
    }
  };

  return (
    <div className={themeClass}>
      <div
        ref={containerRef}
        className={`w-full rounded-2xl border p-4 sm:p-5 ${
          resolvedDark
            ? "border-white/[0.1] bg-[#14171D] text-slate-100"
            : "border-slate-200 bg-white text-slate-900 dark:border-white/[0.1] dark:bg-[#14171D] dark:text-slate-100"
        }`}
      >
        {/* Top Tamper-Evident Verification Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-white/[0.08]">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                <ShieldCheck size={11} />
                <span>
                  {verification.ledgerIntegrityValid
                    ? "Live Verified Ledger"
                    : "Audit Warning"}
                </span>
              </span>
              <RankTierBadge rank={rankTier} />
              {initialPayload.contentAuthority &&
                initialPayload.contentAuthority.verifiedWorksCount > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-[#5271FF]/35 bg-[#5271FF]/10 px-2 py-0.5 text-[11px] font-bold text-[#5271FF] dark:text-[#9aabff]">
                    <span>
                      PCA {initialPayload.contentAuthority.pcaScore}/100 ·{" "}
                      {initialPayload.contentAuthority.verifiedWorksCount} Verified Works
                    </span>
                  </span>
                )}
            </div>
            <h1 className="text-base font-semibold tracking-tight sm:text-lg">
              {profile.displayName} — {profile.seasonYear} Growth &amp; Authority
            </h1>
          </div>

          <a
            href={profile.canonicalProofUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-[#3B5BDB] transition hover:border-[#3B5BDB] dark:border-white/10 dark:bg-white/[0.04] dark:text-[#7E96FF]"
          >
            <ShieldCheck size={12} className="text-emerald-500" />
            <span>Verified by DoItWithAI.tools</span>
            <ExternalLink size={10} />
          </a>
        </div>

        {/* 4-KPI Summary Strip */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/[0.07] dark:bg-[#181C24]">
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Authority Points
            </p>
            <p className="mt-1 text-xl font-semibold tabular-nums">
              {Math.round(summary.unifiedAuthorityScore)}
              <span className="text-xs font-normal text-slate-400">/100</span>
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/[0.07] dark:bg-[#181C24]">
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Growth Momentum
            </p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
              {Math.round(summary.unifiedMomentumScore)}
              <span className="text-xs font-normal text-slate-400">/100</span>
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/[0.07] dark:bg-[#181C24]">
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Audience
            </p>
            <div className="mt-1 flex items-center gap-1.5">
              <span className="text-xl font-semibold tabular-nums">
                {formatCompactNumber(summary.totalAudience)}
              </span>
              <DeltaPill value={summary.totalAudienceDelta} />
            </div>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/[0.07] dark:bg-[#181C24]">
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Verified Sources
            </p>
            <p className="mt-1 text-xl font-semibold tabular-nums">
              {summary.verificationCoveragePct}%
              <span className="ml-1 text-[11px] font-normal text-slate-400">
                ({summary.connectedPlatformsCount}ch)
              </span>
            </p>
          </div>
        </div>

        {/* Full & Compact Interactive Graph + Channel Switcher */}
        {widget.layout !== "card" && (
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {/* Channel Switcher Tabs */}
              <div className="flex flex-wrap items-center gap-1.5">
                {widget.includeCombined && (
                  <button
                    type="button"
                    onClick={() => setActiveChannel("all")}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                      activeChannel === "all"
                        ? "border-[#3B5BDB] bg-[#3B5BDB]/10 text-slate-900 dark:border-[#4F6BFF] dark:text-white"
                        : "border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-400"
                    }`}
                  >
                    <TrendingUp size={12} />
                    <span>All Combined</span>
                  </button>
                )}
                {widget.includeGsc && (
                  <button
                    type="button"
                    onClick={() => setActiveChannel("gsc")}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                      activeChannel === "gsc"
                        ? "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        : "border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-400"
                    }`}
                  >
                    <BarChart3 size={12} />
                    <span>Search Console</span>
                  </button>
                )}
                {accounts.map((acct) => {
                  const spec = PLATFORM_RUBRIC_MAP[acct.platformId];
                  return (
                    <button
                      key={acct.id}
                      type="button"
                      onClick={() => setActiveChannel(acct.platformId)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                        activeChannel === acct.platformId
                          ? "border-[#3B5BDB] bg-[#3B5BDB]/10 text-slate-900 dark:border-[#4F6BFF] dark:text-white"
                          : "border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-400"
                      }`}
                    >
                      <SocialBrandIcon channel={spec.brandIconKey} size={12} />
                      <span>{spec.shortName}</span>
                    </button>
                  );
                })}
              </div>

              {/* Range + Absolute/Delta Controls */}
              <div className="flex flex-wrap items-center gap-1.5">
                <DateRangePills value={range} onChange={setRange} compact />
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 text-[11px] font-medium dark:border-white/[0.08] dark:bg-[#181C24]">
                  <button
                    type="button"
                    onClick={() => setScale("absolute")}
                    className={`rounded-md px-2 py-1 ${
                      scale === "absolute"
                        ? "bg-white text-slate-900 dark:bg-white/10 dark:text-white"
                        : "text-slate-500"
                    }`}
                  >
                    Abs
                  </button>
                  <button
                    type="button"
                    onClick={() => setScale("delta")}
                    className={`rounded-md px-2 py-1 ${
                      scale === "delta"
                        ? "bg-white text-slate-900 dark:bg-white/10 dark:text-white"
                        : "text-slate-500"
                    }`}
                  >
                    +Δ
                  </button>
                </div>
              </div>
            </div>

            {/* GSC-Style Daily +Gain / -Drop Combo Chart */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-3.5 dark:border-white/[0.07] dark:bg-[#181C24]">
              {activeChannel === "gsc" ? (
                <DailyComboGrowthChart
                  data={gscDaily}
                  mode={scale}
                  valueLabel="Verified GSC Clicks"
                  accent="#10B981"
                  height={widget.layout === "compact" ? 190 : 235}
                />
              ) : selectedAccount ? (
                <DailyComboGrowthChart
                  data={selectedPlatformDaily}
                  mode={scale}
                  valueLabel={PLATFORM_RUBRIC_MAP[selectedAccount.platformId].primaryMetricLabel}
                  accent={PLATFORM_RUBRIC_MAP[selectedAccount.platformId].color}
                  height={widget.layout === "compact" ? 190 : 235}
                />
              ) : (
                <DailyComboGrowthChart
                  data={rangedCombined}
                  mode={scale}
                  valueLabel="Combined Audience"
                  accent="#4F6BFF"
                  height={widget.layout === "compact" ? 190 : 235}
                />
              )}
            </div>

            {/* Per-Platform Rubric Points & Live Verify Action */}
            {selectedAccount && widget.includeRubric && (
              <div className="rounded-xl border border-slate-200/80 p-3.5 dark:border-white/[0.07] dark:bg-[#181C24]">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold">
                      {PLATFORM_RUBRIC_MAP[selectedAccount.platformId].name} Point Rubric
                    </span>
                    <TrustTierBadge tier={selectedAccount.verificationTier} compact />
                  </div>
                  {widget.showVerifyButton && (
                    <button
                      type="button"
                      disabled={verifying === selectedAccount.platformId}
                      onClick={() => void handleVerifyLive(selectedAccount.platformId)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-medium hover:border-[#3B5BDB] dark:border-white/10"
                    >
                      {verifying === selectedAccount.platformId ? (
                        <Loader2 size={11} className="animate-spin" />
                      ) : (
                        <ShieldCheck size={11} className="text-emerald-500" />
                      )}
                      <span>Verify Live Now</span>
                    </button>
                  )}
                </div>

                {verifyFeedback[selectedAccount.platformId] && (
                  <div className="mb-2.5 flex items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] text-emerald-700 dark:text-emerald-300">
                    {verifyFeedback[selectedAccount.platformId]!.ok ? (
                      <CheckCircle2 size={12} />
                    ) : (
                      <AlertTriangle size={12} />
                    )}
                    <span>
                      {verifyFeedback[selectedAccount.platformId]!.detail ||
                        verifyFeedback[selectedAccount.platformId]!.error}
                    </span>
                  </div>
                )}

                <div className="grid gap-2 sm:grid-cols-2">
                  {selectedAccount.rubricBreakdown.map((kpi) => (
                    <div
                      key={kpi.key}
                      className="flex items-center justify-between rounded-lg border border-slate-200/70 px-2.5 py-1.5 text-[11px] dark:border-white/[0.06]"
                    >
                      <span className="text-slate-600 dark:text-slate-300">
                        {kpi.shortLabel}
                      </span>
                      <span className="font-semibold tabular-nums">
                        {kpi.weightedContribution.toFixed(1)}/{kpi.weight} pts
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* GSC-Style Day-by-Day Gain/Drop Table */}
            {widget.layout === "full" && widget.includeDailyTable && (
              <div className="overflow-hidden rounded-xl border border-slate-200/80 dark:border-white/[0.07] dark:bg-[#181C24]">
                <div className="border-b border-slate-200 px-4 py-2.5 text-xs font-semibold dark:border-white/[0.08]">
                  Day-by-Day Gain / Drop Ledger ({range.toUpperCase()})
                </div>
                <DailyBreakdownTable
                  rows={
                    activeChannel === "gsc"
                      ? gscDaily
                      : selectedAccount
                        ? selectedPlatformDaily
                        : rangedCombined
                  }
                  primaryLabel={
                    activeChannel === "gsc"
                      ? "GSC Clicks"
                      : selectedAccount
                        ? PLATFORM_RUBRIC_MAP[selectedAccount.platformId].primaryMetricLabel
                        : "Total Audience"
                  }
                  maxRows={10}
                />
              </div>
            )}
          </div>
        )}

        {/* Permanent Cryptographic Proof Footer */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-[11px] text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
          <span className="font-mono">
            SHA-256 Head: {verification.ledgerHeadSha256.slice(0, 14)}… · Sig:{" "}
            {verification.signatureHmacSha256.slice(0, 10)}…
          </span>
          <div className="flex items-center gap-3">
            <a
              href={profile.ledgerJsonUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#3B5BDB] hover:underline dark:hover:text-[#7E96FF]"
            >
              Audit JSON
            </a>
            <a
              href={profile.canonicalProofUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#3B5BDB] hover:underline dark:text-[#7E96FF]"
            >
              Inspect Full Proof ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
