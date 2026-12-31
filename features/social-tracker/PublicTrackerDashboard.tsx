"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  Loader2,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
} from "lucide-react";
import { SocialBrandIcon } from "@/features/studio/SocialBrandIcon";
import {
  DailyBreakdownTable,
  DailyComboGrowthChart,
  DateRangePills,
  DeltaPill,
  RankTierBadge,
  TrustTierBadge,
  UnifiedGrowthChart,
  formatCompactNumber,
} from "@/features/studio/growth/GrowthCharts";
import { PLATFORM_RUBRIC_MAP } from "@/lib/social-tracker/platforms";
import {
  buildPlatformDailyRows,
  classifyAuthorityRank,
  filterSeriesByRange,
} from "@/lib/social-tracker/scoring";
import type {
  GrowthTimeRange,
  PublicTrackerProfilePayload,
  SocialPlatformId,
} from "@/lib/social-tracker/types";

interface VerifyResponse {
  ok: boolean;
  cached?: boolean;
  checkedAt?: string;
  liveMetrics?: Record<string, number> | null;
  detail?: string;
  error?: string;
}

export function PublicTrackerDashboard({
  data,
  embedded = false,
}: {
  data: PublicTrackerProfilePayload;
  embedded?: boolean;
}) {
  const [timeRange, setTimeRange] = useState<GrowthTimeRange>("30d");
  const [scaleMode, setScaleMode] = useState<"absolute" | "delta">("absolute");
  const [chartMetric, setChartMetric] = useState<"audience" | "scores">("audience");
  const [selectedPlatform, setSelectedPlatform] = useState<SocialPlatformId | "all">("all");
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [verifyResults, setVerifyResults] = useState<Record<string, VerifyResponse>>({});
  const [proofLightbox, setProofLightbox] = useState<string | null>(null);

  const selectedAccount = useMemo(
    () =>
      selectedPlatform === "all"
        ? null
        : data.accounts.find((a) => a.platformId === selectedPlatform) ?? null,
    [data.accounts, selectedPlatform],
  );

  const rangedSeries = useMemo(
    () => filterSeriesByRange(data.series, timeRange),
    [data.series, timeRange],
  );

  const rangedCombinedDaily = useMemo(
    () =>
      rangedSeries.map((pt) => ({
        date: pt.date,
        total: pt.socialAudience,
        dailyDelta: pt.dailyDelta,
        cumulativeDelta: pt.socialAudienceDelta,
        authorityScore: pt.socialAuthority,
        momentumScore: pt.socialMomentum,
        gscClicks: pt.gscClicks,
      })),
    [rangedSeries],
  );

  const selectedPlatformPoints = useMemo(() => {
    if (!selectedAccount) return [];
    const spec = PLATFORM_RUBRIC_MAP[selectedAccount.platformId];
    const baseVal = Number(selectedAccount.baselineMetrics[spec.primaryMetricKey] ?? 0);
    const daily = buildPlatformDailyRows({
      platformId: selectedAccount.platformId,
      baselinePrimary: baseVal,
      snapshots: data.snapshots.filter((s) => s.accountId === selectedAccount.id),
    });
    return filterSeriesByRange(daily, timeRange).map((r) => ({
      date: r.date,
      total: r.primary,
      dailyDelta: r.dailyDelta,
      cumulativeDelta: r.cumulativeDelta,
      authorityScore: r.authorityScore,
      momentumScore: r.momentumScore,
      rowSha256: r.rowSha256,
    }));
  }, [data.snapshots, selectedAccount, timeRange]);

  const handleVerifyLive = async (platformId: SocialPlatformId) => {
    setVerifyingId(platformId);
    try {
      const res = await fetch(
        `/api/social-tracker/verify?handle=${encodeURIComponent(data.profile.handle)}&platform=${encodeURIComponent(platformId)}`,
      );
      const json = (await res.json().catch(() => ({ ok: false, error: "Verification failed." }))) as VerifyResponse;
      setVerifyResults((prev) => ({ ...prev, [platformId]: json }));
    } catch {
      setVerifyResults((prev) => ({
        ...prev,
        [platformId]: { ok: false, error: "Network error during live check." },
      }));
    } finally {
      setVerifyingId(null);
    }
  };

  const { profile, summary } = data;
  const latestGsc = data.gscSnapshots[0] ?? null;

  return (
    <div className="space-y-6">
      {/* Verification Trust Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24] sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                <ShieldCheck size={12} />
                <span>
                  {summary.ledgerIntegrityValid
                    ? "SHA-256 Hash-Chained Ledger Verified"
                    : "Ledger Check Warning"}
                </span>
              </span>
              <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                Season {profile.seasonYear} · {summary.verificationCoveragePct}% Verified Sources
              </span>
              <RankTierBadge rank={classifyAuthorityRank(summary.unifiedAuthorityScore)} />
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              {profile.displayName} — {profile.headline || "Live Verified Growth Tracker"}
            </h2>
            {profile.bio && (
              <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {profile.bio}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`/api/social-tracker/${profile.handle}/ledger.json`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
            >
              <Download size={12} />
              <span>Audit JSON</span>
            </a>
            <a
              href={`/api/social-tracker/${profile.handle}/ledger.csv`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
            >
              <Download size={12} />
              <span>Audit CSV</span>
            </a>
            {!embedded && (
              <Link
                href="/studio/growth"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#364FC7] dark:bg-[#4F6BFF]"
              >
                <Sparkles size={12} />
                <span>Track Your Growth Free</span>
              </Link>
            )}
          </div>
        </div>

        {/* 4-KPI Summary Strip */}
        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-white/[0.06] dark:bg-white/[0.02]">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Unified Authority Level
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
              {summary.unifiedAuthorityScore}
              <span className="text-xs font-normal text-slate-400"> / 100</span>
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Momentum {summary.unifiedMomentumScore}/100 (Fair FGI)
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-white/[0.06] dark:bg-white/[0.02]">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Combined Social Audience
            </p>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
                {formatCompactNumber(summary.totalAudience)}
              </span>
              <DeltaPill value={summary.totalAudienceDelta} />
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Across {summary.connectedPlatformsCount} public channel
              {summary.connectedPlatformsCount === 1 ? "" : "s"}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-white/[0.06] dark:bg-white/[0.02]">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {profile.showGscPublicly ? "Verified GSC Organic" : "Monthly Reach"}
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
              {profile.showGscPublicly && latestGsc
                ? `${latestGsc.clicks.toLocaleString("en-US")} clicks`
                : formatCompactNumber(summary.totalMonthlyReach)}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {profile.showGscPublicly && latestGsc
                ? `${formatCompactNumber(latestGsc.impressions)} imp (${latestGsc.windowDays}d)`
                : "Rolling 28/30-day impressions & reads"}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-white/[0.06] dark:bg-white/[0.02]">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Verification Coverage
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
              {summary.verificationCoveragePct}%
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {summary.verifiedPlatformsCount}/{summary.connectedPlatformsCount} API / Feed / Proof verified
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Unified / Individual Platform Chart Panel */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedPlatform("all")}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                selectedPlatform === "all"
                  ? "border-[#3B5BDB] bg-[#3B5BDB]/10 text-slate-900 dark:border-[#4F6BFF] dark:text-white"
                  : "border-slate-200 text-slate-600 hover:text-slate-900 dark:border-white/10 dark:text-slate-400"
              }`}
            >
              <TrendingUp size={13} />
              <span>All Channels Combined</span>
            </button>
            {data.accounts.map((acct) => {
              const spec = PLATFORM_RUBRIC_MAP[acct.platformId];
              return (
                <button
                  key={acct.id}
                  type="button"
                  onClick={() => setSelectedPlatform(acct.platformId)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                    selectedPlatform === acct.platformId
                      ? "border-[#3B5BDB] bg-[#3B5BDB]/10 text-slate-900 dark:border-[#4F6BFF] dark:text-white"
                      : "border-slate-200 text-slate-600 hover:text-slate-900 dark:border-white/10 dark:text-slate-400"
                  }`}
                >
                  <SocialBrandIcon channel={spec.brandIconKey} size={13} />
                  <span>{spec.shortName}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <DateRangePills value={timeRange} onChange={setTimeRange} compact />
            {selectedPlatform === "all" && (
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 text-[11px] font-medium dark:border-white/[0.08] dark:bg-[#14171D]">
                <button
                  type="button"
                  onClick={() => setChartMetric("audience")}
                  className={`rounded-md px-2 py-1 ${
                    chartMetric === "audience"
                      ? "bg-white text-slate-900 dark:bg-white/10 dark:text-white"
                      : "text-slate-500"
                  }`}
                >
                  Audience
                </button>
                <button
                  type="button"
                  onClick={() => setChartMetric("scores")}
                  className={`rounded-md px-2 py-1 ${
                    chartMetric === "scores"
                      ? "bg-white text-slate-900 dark:bg-white/10 dark:text-white"
                      : "text-slate-500"
                  }`}
                >
                  Scores
                </button>
              </div>
            )}
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 text-[11px] font-medium dark:border-white/[0.08] dark:bg-[#14171D]">
              <button
                type="button"
                onClick={() => setScaleMode("absolute")}
                className={`rounded-md px-2 py-1 ${
                  scaleMode === "absolute"
                    ? "bg-white text-slate-900 dark:bg-white/10 dark:text-white"
                    : "text-slate-500"
                }`}
              >
                Absolute
              </button>
              <button
                type="button"
                onClick={() => setScaleMode("delta")}
                className={`rounded-md px-2 py-1 ${
                  scaleMode === "delta"
                    ? "bg-white text-slate-900 dark:bg-white/10 dark:text-white"
                    : "text-slate-500"
                }`}
              >
                +Δ Since Day 0
              </button>
            </div>
          </div>
        </div>

        {selectedAccount ? (
          <DailyComboGrowthChart
            data={selectedPlatformPoints}
            mode={scaleMode}
            valueLabel={PLATFORM_RUBRIC_MAP[selectedAccount.platformId].primaryMetricLabel}
            accent={PLATFORM_RUBRIC_MAP[selectedAccount.platformId].color}
            height={250}
          />
        ) : chartMetric === "scores" ? (
          <UnifiedGrowthChart
            data={rangedSeries}
            mode={scaleMode}
            metric="scores"
            height={260}
          />
        ) : (
          <DailyComboGrowthChart
            data={rangedCombinedDaily}
            mode={scaleMode}
            valueLabel="Combined Audience"
            accent="#4F6BFF"
            height={260}
          />
        )}

        {(selectedAccount ? selectedPlatformPoints.length : rangedCombinedDaily.length) > 0 && (
          <div className="mt-5 overflow-hidden rounded-xl border border-slate-200/80 dark:border-white/[0.06]">
            <div className="border-b border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-900 dark:border-white/[0.08] dark:text-white">
              Day-by-Day Gain / Drop Ledger ({timeRange.toUpperCase()})
            </div>
            <DailyBreakdownTable
              rows={selectedAccount ? selectedPlatformPoints : rangedCombinedDaily}
              primaryLabel={
                selectedAccount
                  ? PLATFORM_RUBRIC_MAP[selectedAccount.platformId].primaryMetricLabel
                  : "Combined Audience"
              }
              maxRows={12}
            />
          </div>
        )}
      </div>

      {/* Per-Platform Verifiable Cards with Zero-Leak "Verify Live Now" */}
      {data.accounts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-white/15 dark:bg-[#181C24]">
          <BarChart3 size={24} className="mx-auto text-[#3B5BDB] dark:text-[#4F6BFF]" />
          <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
            Day-0 Launch Ready — {profile.seasonYear} Channels Connecting Soon
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-600 dark:text-slate-400">
            Zero fabricated placeholders are shown here. As soon as channels are synced inside Studio Growth Tracker, verified metrics, SHA-256 receipts, and live API checks appear automatically.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.accounts.map((acct) => {
            const spec = PLATFORM_RUBRIC_MAP[acct.platformId];
            const cur = Number(acct.currentMetrics[spec.primaryMetricKey] ?? 0);
            const base = Number(acct.baselineMetrics[spec.primaryMetricKey] ?? 0);
            const vRes = verifyResults[acct.platformId];
            return (
              <article
                key={acct.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#181C24]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <SocialBrandIcon channel={spec.brandIconKey} size={18} withBadge />
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                          {spec.name}
                        </h3>
                        <a
                          href={acct.profileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-[#3B5BDB] dark:text-slate-400 dark:hover:text-[#7E96FF]"
                        >
                          <span className="truncate">@{acct.accountHandle}</span>
                          <ExternalLink size={10} />
                        </a>
                      </div>
                    </div>
                    <TrustTierBadge tier={acct.verificationTier} compact />
                  </div>

                  <div className="mt-4 flex items-end justify-between border-y border-slate-100 py-3 dark:border-white/[0.06]">
                    <div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {spec.primaryMetricLabel}
                      </p>
                      <div className="mt-0.5 flex items-center gap-2">
                        <span className="text-xl font-semibold tabular-nums text-slate-900 dark:text-white">
                          {formatCompactNumber(cur)}
                        </span>
                        <DeltaPill value={cur - base} />
                      </div>
                    </div>
                    <div className="text-right text-[11px] tabular-nums">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">
                        Auth {Math.round(acct.authorityScore)}/100
                      </p>
                      <p className="text-emerald-600 dark:text-emerald-400">
                        Mom {Math.round(acct.momentumScore)}/100
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 space-y-1.5">
                    {acct.rubricBreakdown.slice(0, 3).map((kpi) => (
                      <div key={kpi.key} className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500 dark:text-slate-400">
                          {kpi.shortLabel} ({kpi.weight}%)
                        </span>
                        <span className="font-medium tabular-nums text-slate-800 dark:text-slate-200">
                          {kpi.unit === "percent"
                            ? `${kpi.current}%`
                            : formatCompactNumber(kpi.current)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {vRes && (
                    <div
                      className={`mt-3 rounded-lg border px-2.5 py-2 text-[11px] ${
                        vRes.ok
                          ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                          : "border-amber-500/25 bg-amber-500/10 text-amber-800 dark:text-amber-300"
                      }`}
                    >
                      <div className="flex items-start gap-1.5">
                        {vRes.ok ? (
                          <CheckCircle2 size={12} className="mt-0.5 shrink-0" />
                        ) : (
                          <AlertTriangle size={12} className="mt-0.5 shrink-0" />
                        )}
                        <span>{vRes.detail || vRes.error}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-2">
                  <button
                    type="button"
                    disabled={verifyingId === acct.platformId}
                    onClick={() => void handleVerifyLive(acct.platformId)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/[0.06]"
                  >
                    {verifyingId === acct.platformId ? (
                      <Loader2 size={11} className="animate-spin" />
                    ) : (
                      <ShieldCheck size={11} className="text-emerald-500" />
                    )}
                    <span>Verify Live Now</span>
                  </button>

                  {acct.latestProofUrl && (
                    <button
                      type="button"
                      onClick={() => setProofLightbox(acct.latestProofUrl)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#3B5BDB] hover:underline dark:text-[#7E96FF]"
                    >
                      <Eye size={11} />
                      <span>Proof Receipt</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Weekly Experiments & Public Living FAQs */}
      {(data.logs.length > 0 || data.faqs.length > 0) && (
        <div className="grid gap-6 lg:grid-cols-12">
          {data.logs.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24] lg:col-span-7">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Public Experiment & Algorithm Log
              </h3>
              <div className="mt-3 space-y-3">
                {data.logs.slice(0, 8).map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-xl border border-slate-200/80 p-3.5 dark:border-white/[0.06]"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-semibold uppercase text-slate-700 dark:bg-white/[0.06] dark:text-slate-300">
                        {entry.platformId}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {entry.publishedAt.slice(0, 10)}
                      </span>
                      {entry.metricImpact && (
                        <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 font-semibold text-emerald-700 dark:text-emerald-300">
                          {entry.metricImpact}
                        </span>
                      )}
                    </div>
                    <h4 className="mt-1 text-xs font-semibold text-slate-900 dark:text-white">
                      {entry.title}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {entry.keyTakeaway}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {data.faqs.length > 0 && (
            <section
              className={`rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24] ${
                data.logs.length > 0 ? "lg:col-span-5" : "lg:col-span-12"
              }`}
            >
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Living Field FAQs
              </h3>
              <div className="mt-3 space-y-3">
                {data.faqs.map((faq) => (
                  <details
                    key={faq.id}
                    className="rounded-xl border border-slate-200/80 p-3 dark:border-white/[0.06]"
                  >
                    <summary className="cursor-pointer text-xs font-semibold text-slate-900 dark:text-white">
                      {faq.question}
                    </summary>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Proof Receipt Lightbox */}
      {proofLightbox && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setProofLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-3xl overflow-auto rounded-2xl border border-white/15 bg-[#181C24] p-4"
          >
            <div className="mb-3 flex items-center justify-between text-xs text-white">
              <span className="font-semibold">Verified Proof Receipt</span>
              <button type="button" onClick={() => setProofLightbox(null)}>
                <X size={15} />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={proofLightbox}
              alt="Verified proof screenshot"
              className="max-h-[75vh] w-auto rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
