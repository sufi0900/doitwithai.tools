"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Flame,
  Loader2,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import {
  downscaleImageFileForVision,
  type ExtractedVisualFrame,
} from "@/lib/studio/video-keyframe-extractor";
import type {
  CaMediaProvenanceKind,
  DailyEffortBucket,
  PlatformPcaSummary,
} from "@/lib/content-authority/ca-engine";
import { STUDIO_TOKENS } from "./StudioPrimitives";
import { CaVerifyShimmer } from "./SocialStudioShimmers";

interface PcaProfileRow {
  pca_score: number;
  is_provisional: boolean;
  verified_works_count: number;
  verified_hours_total: number;
  verified_human_words_total: number;
  effort_streak_days: number;
  platform_breakdown: Record<string, PlatformPcaSummary>;
  daily_effort_json: Record<string, DailyEffortBucket>;
}

interface CaReceiptRow {
  id: string;
  receipt_code: string;
  platform: string;
  content_format: string;
  title: string;
  source_url: string | null;
  verification_mode: string;
  verification_tier: string;
  ca_score: number;
  tamper_status: string;
  is_public: boolean;
  created_at: string;
  effort_summary?: {
    humanWords?: number;
    substantiveTurns?: number;
    editDeltaPct?: number;
    activeResearchMins?: number;
    activeWritingMins?: number;
  };
}

const VERIFY_PLATFORMS = [
  { id: "blog", label: "Website Blog / Article" },
  { id: "linkedin_personal", label: "LinkedIn Personal Profile" },
  { id: "linkedin_company", label: "LinkedIn Company Page" },
  { id: "pinterest", label: "Pinterest Pin" },
  { id: "substack", label: "Substack Note / Issue" },
  { id: "medium", label: "Medium Essay" },
  { id: "youtube", label: "YouTube / Shorts" },
  { id: "tiktok", label: "TikTok" },
  { id: "instagram", label: "Instagram Post / Reel" },
  { id: "x", label: "X (Twitter)" },
  { id: "threads", label: "Threads" },
  { id: "facebook", label: "Facebook Page" },
  { id: "reddit", label: "Reddit" },
  { id: "quora", label: "Quora" },
  { id: "bluesky", label: "Bluesky" },
];

function buildLast126DaysHeatmap(
  dailyMap: Record<string, DailyEffortBucket>,
): Array<{ date: string; bucket: DailyEffortBucket | null }> {
  const days: Array<{ date: string; bucket: DailyEffortBucket | null }> = [];
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  for (let i = 125; i >= 0; i -= 1) {
    const d = new Date(today.getTime() - i * 86_400_000);
    const key = d.toISOString().slice(0, 10);
    days.push({ date: key, bucket: dailyMap[key] || null });
  }
  return days;
}

export function StudioContentAuthorityTab({
  siteId,
  siteName,
}: {
  siteId?: string;
  siteName?: string;
}) {
  const [loading, setLoading] = useState(true);
  const [pca, setPca] = useState<PcaProfileRow | null>(null);
  const [receipts, setReceipts] = useState<CaReceiptRow[]>([]);
  const [filterPlatform, setFilterPlatform] = useState("all");
  const [ledgerScope, setLedgerScope] = useState<"site" | "all">("site");

  // External Grit Miner / Post Verifier Form
  const [platform, setPlatform] = useState("linkedin_personal");
  const [title, setTitle] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [publishedText, setPublishedText] = useState("");
  const [externalTranscript, setExternalTranscript] = useState("");
  const [mediaProvenance, setMediaProvenance] =
    useState<CaMediaProvenanceKind>("none");
  const [chatFrames, setChatFrames] = useState<ExtractedVisualFrame[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successReceipt, setSuccessReceipt] = useState<{
    receiptCode: string;
    caScore: number;
    tier: string;
    snippet: string;
  } | null>(null);
  const [copiedCode, setCopiedCode] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        platform: filterPlatform,
        scope: siteId ? ledgerScope : "all",
      });
      if (siteId) qs.set("siteId", siteId);
      const res = await authorizedWebsiteFetch(
        `/api/studio/content-authority/receipts?${qs.toString()}`,
      );
      if (res.ok) {
        const d = (await res.json()) as {
          pcaProfile?: PcaProfileRow;
          receipts?: CaReceiptRow[];
        };
        setPca(d.pcaProfile || null);
        setReceipts(d.receipts || []);
      }
    } finally {
      setLoading(false);
    }
  }, [filterPlatform, siteId, ledgerScope]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const heatmapDays = useMemo(
    () => buildLast126DaysHeatmap(pca?.daily_effort_json || {}),
    [pca?.daily_effort_json],
  );

  const platformSummaries = useMemo(
    () =>
      Object.values(pca?.platform_breakdown || {}).sort(
        (a, b) => b.worksCount - a.worksCount,
      ),
    [pca?.platform_breakdown],
  );

  const handleScreenshots = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 3);
    if (files.length === 0) return;
    try {
      const frames: ExtractedVisualFrame[] = [];
      for (const f of files) {
        frames.push(await downscaleImageFileForVision(f));
      }
      setChatFrames(frames);
    } catch {
      setError("Could not process uploaded chat screenshots.");
    } finally {
      e.target.value = "";
    }
  };

  const handleVerifyExternal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || publishedText.trim().length < 30) {
      setError("Enter a title and at least 30 characters of your finished post or article.");
      return;
    }
    setSubmitting(true);
    setError("");
    setSuccessReceipt(null);
    try {
      const res = await authorizedWebsiteFetch("/api/studio/content-authority/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform,
          contentFormat: platform === "blog" ? "article" : "post",
          title: title.trim(),
          publishedText: publishedText.trim(),
          sourceUrl: sourceUrl.trim() || undefined,
          siteId: siteId || null,
          sourceOrigin: externalTranscript.trim()
            ? "external_grit_miner"
            : "external_paste",
          externalTranscript: externalTranscript.trim() || undefined,
          chatScreenshots:
            chatFrames.length > 0
              ? chatFrames.map((f) => ({ mimeType: f.mimeType, base64: f.base64 }))
              : undefined,
          mediaProvenance,
          issueReceipt: true,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        receipt?: { receiptCode: string; receiptUrl: string };
        evaluation?: {
          caScore: number;
          verificationTier: string;
          proofSnippet: string;
        };
      };
      if (!res.ok || !data.ok || !data.receipt || !data.evaluation) {
        setError(
          data.error ||
            (res.status === 503 || res.status === 504
              ? "Server timed out while verifying. Please retry in a moment."
              : `Verification failed (HTTP ${res.status}).`),
        );
        return;
      }
      setSuccessReceipt({
        receiptCode: data.receipt.receiptCode,
        caScore: data.evaluation.caScore,
        tier: data.evaluation.verificationTier,
        snippet: data.evaluation.proofSnippet.replace(
          "https://doitwithai.tools/ca/r/[receipt]",
          data.receipt.receiptUrl,
        ),
      });
      setTitle("");
      setSourceUrl("");
      setPublishedText("");
      setExternalTranscript("");
      setChatFrames([]);
      void loadData();
    } catch {
      setError("Network error during Content Authority verification.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {siteId && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 dark:border-white/[0.08] dark:bg-[#0D1526]">
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Showing verified Content Authority ledger for{" "}
            <strong className="text-slate-900 dark:text-white">
              {ledgerScope === "site" ? siteName || "Active Website" : "All Workspaces"}
            </strong>
            .
          </p>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 text-[11px] font-semibold dark:border-white/[0.08] dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setLedgerScope("site")}
              className={`rounded-md px-2.5 py-1 transition ${
                ledgerScope === "site"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-[#16213B] dark:text-white"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
              }`}
            >
              This Website
            </button>
            <button
              type="button"
              onClick={() => setLedgerScope("all")}
              className={`rounded-md px-2.5 py-1 transition ${
                ledgerScope === "all"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-[#16213B] dark:text-white"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
              }`}
            >
              All Workspaces
            </button>
          </div>
        </div>
      )}

      {submitting && <CaVerifyShimmer />}

      {/* 1. CREATOR BAYESIAN PCA KPI STRIP */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className={`p-5 ${STUDIO_TOKENS.card}`}>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Personal Content Authority (PCA)
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">
              {Math.round(Number(pca?.pca_score ?? 62))}/100
            </span>
            {pca?.is_provisional !== false && (
              <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                Provisional ({pca?.verified_works_count ?? 0}/5)
              </span>
            )}
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            Bayesian shrinkage (C₀=62, m=5) · Zero Self-Dealing
          </p>
        </div>

        <div className={`p-5 ${STUDIO_TOKENS.card}`}>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Verified Works (2027–2028)
          </p>
          <p className="mt-2 text-3xl font-black text-slate-900 dark:text-white">
            {pca?.verified_works_count ?? 0}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Across {platformSummaries.length} active platform{platformSummaries.length === 1 ? "" : "s"}
          </p>
        </div>

        <div className={`p-5 ${STUDIO_TOKENS.card}`}>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Verified Human Effort
          </p>
          <p className="mt-2 text-3xl font-black text-slate-900 dark:text-white">
            {Number(pca?.verified_hours_total ?? 0).toFixed(1)} hrs
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {(pca?.verified_human_words_total ?? 0).toLocaleString()} verified human words
          </p>
        </div>

        <div className={`p-5 ${STUDIO_TOKENS.card}`}>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Active Effort Streak
          </p>
          <div className="mt-2 flex items-center gap-2">
            <Flame size={22} className="text-amber-500" />
            <span className="text-3xl font-black text-slate-900 dark:text-white">
              {pca?.effort_streak_days ?? 0}d
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            Consecutive days with verified CA receipts
          </p>
        </div>
      </div>

      {/* 2. GITHUB-STYLE 2027-2028 DAILY CREATIVE EFFORT HEATMAP */}
      <div className={`p-5 ${STUDIO_TOKENS.card}`}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              2027–2028 Daily Creative Effort Heatmap (Last 18 Weeks)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Every verified blog, social post, or external Grit Miner piece lights up your permanent public proof record.
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
            <span>Less</span>
            <span className="h-3 w-3 rounded-[3px] bg-slate-200 dark:bg-slate-800" />
            <span className="h-3 w-3 rounded-[3px] bg-emerald-300 dark:bg-emerald-900" />
            <span className="h-3 w-3 rounded-[3px] bg-emerald-500" />
            <span className="h-3 w-3 rounded-[3px] bg-[#5271FF]" />
            <span>More</span>
          </div>
        </div>

        <div className="grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1 overflow-x-auto pb-1 sm:grid-cols-[repeat(21,minmax(0,1fr))]">
          {heatmapDays.map(({ date, bucket }) => {
            const count = bucket?.works || 0;
            const colorClass =
              count === 0
                ? "bg-slate-100 dark:bg-slate-800/80"
                : count === 1
                  ? "bg-emerald-400/70 dark:bg-emerald-700"
                  : count === 2
                    ? "bg-emerald-500"
                    : "bg-[#5271FF]";
            return (
              <div
                key={date}
                title={
                  bucket
                    ? `${date}: ${bucket.works} verified work(s) · Avg CA ${bucket.avgCa}/100 · ${bucket.effortMins}m (${bucket.platforms.join(", ")})`
                    : `${date}: 0 verified works`
                }
                className={`h-4 w-full min-w-[12px] rounded-[4px] transition ${colorClass}`}
              />
            );
          })}
        </div>

        {/* Per-Platform PCA Rollup Cards */}
        {platformSummaries.length > 0 && (
          <div className="mt-4 grid gap-2.5 border-t border-slate-200/70 pt-4 sm:grid-cols-2 lg:grid-cols-4 dark:border-white/[0.06]">
            {platformSummaries.map((ps) => (
              <div
                key={ps.platform}
                className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-slate-900/50"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold capitalize text-slate-800 dark:text-slate-100">
                    {ps.platform.replace(/_/g, " ")}
                  </span>
                  <span className="rounded-full bg-[#5271FF]/15 px-2 py-0.5 text-[11px] font-extrabold text-[#5271FF] dark:text-[#9aabff]">
                    PCA {ps.pcaScore}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  {ps.worksCount} works · Avg CA {ps.avgCa} · {ps.hoursTotal}h
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. UNIVERSAL EXTERNAL WORK VERIFIER (GRIT MINER / MODE A / MODE B1 / VISION SCREENSHOTS) */}
      <form
        onSubmit={handleVerifyExternal}
        className={`space-y-4 p-5 ${STUDIO_TOKENS.card}`}
      >
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Verify External Post or Blog (Grit Miner &amp; Neutral CA Receipt)
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Wrote a post directly in ChatGPT, Claude, Gemini, LinkedIn, Medium, or Substack? Verify it under the exact same unbiased V8.6 rubric and add it to your 2027–2028 PCA Ledger.
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              Platform
            </label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-white/[0.1] dark:bg-slate-900 dark:text-white"
            >
              {VERIFY_PLATFORMS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              Post / Article Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Why 98.1% of Audited Domains Failed AI Citation Checks"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-white/[0.1] dark:bg-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              Canonical Published URL (optional reference only)
            </label>
            <input
              type="url"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-white/[0.1] dark:bg-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              Final Published Post / Article Text *
            </label>
            <textarea
              rows={6}
              required
              value={publishedText}
              onChange={(e) => setPublishedText(e.target.value)}
              placeholder="Paste the finished text you published (or are about to publish)..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-white/[0.1] dark:bg-slate-900 dark:text-white"
            />
          </div>
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Optional Mode B1 Proof: External AI Research Transcript (ChatGPT / Claude / Gemini)
              </label>
              <textarea
                rows={3}
                value={externalTranscript}
                onChange={(e) => setExternalTranscript(e.target.value)}
                placeholder="User: ... Assistant: ... User: ... (Never exposed publicly — only hashed effort counts persist!)"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-[11px] text-slate-900 dark:border-white/[0.1] dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  Visual / Media Proof Included
                </label>
                <select
                  value={mediaProvenance}
                  onChange={(e) =>
                    setMediaProvenance(e.target.value as CaMediaProvenanceKind)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-white/[0.1] dark:bg-slate-900 dark:text-white"
                >
                  <option value="none">No visual attached</option>
                  <option value="original_screenshot_or_chart">
                    Original Screenshot / Data Chart
                  </option>
                  <option value="brand_vector_carousel">Brand Vector Carousel</option>
                  <option value="original_video_walkthrough">
                    Original Video Walkthrough
                  </option>
                  <option value="c2pa_hardware_verified">C2PA Hardware Photo</option>
                  <option value="c2pa_ai_disclosed">
                    AI-Assisted Visual/Video (Disclosed)
                  </option>
                </select>
              </div>
              <div className="flex flex-col justify-end">
                <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-[#5271FF] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                  <Upload size={13} />
                  <span>
                    {chatFrames.length > 0
                      ? `${chatFrames.length} Chat Screenshot(s) Attached`
                      : "Attach 1–3 AI Chat Screenshots"}
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    multiple
                    onChange={handleScreenshots}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
            <AlertCircle size={14} />
            <span>{error}</span>
          </div>
        )}

        {successReceipt && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-800 dark:text-emerald-200">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={15} />
              <strong>
                Issued CA {successReceipt.caScore}/100 ({successReceipt.tier})
              </strong>
              <Link
                href={`/ca/r/${successReceipt.receiptCode}`}
                target="_blank"
                className="underline"
              >
                Open /ca/r/{successReceipt.receiptCode}
              </Link>
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(successReceipt.snippet).catch(() => {});
                setCopiedCode(successReceipt.receiptCode);
                window.setTimeout(() => setCopiedCode(""), 1800);
              }}
              className="rounded-lg border border-emerald-500/35 px-2.5 py-1 text-[11px] font-semibold"
            >
              {copiedCode === successReceipt.receiptCode ? "Copied!" : "Copy Proof Snippet"}
            </button>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#415ce0] disabled:opacity-60"
          >
            {submitting ? <Loader2 size={14} className="animate-spin" /> : <ShieldCheck size={14} />}
            <span>Verify &amp; Issue Tamper-Evident CA Receipt</span>
          </button>
        </div>
      </form>

      {/* 4. ISSUED RECEIPTS LEDGER */}
      <div className={`p-5 ${STUDIO_TOKENS.card}`}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Verified Content Authority Receipts ({receipts.length})
          </h3>
          <select
            value={filterPlatform}
            onChange={(e) => setFilterPlatform(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 dark:border-white/[0.1] dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="all">All Platforms</option>
            {VERIFY_PLATFORMS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="flex h-24 items-center justify-center text-xs text-slate-500">
            <Loader2 size={14} className="mr-2 animate-spin" />
            Loading verified receipts...
          </div>
        ) : receipts.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500">
            No CA receipts issued yet. Verify a Writer article, Social Studio post, or external post above!
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200/80 text-[11px] uppercase tracking-wider text-slate-500 dark:border-white/[0.08]">
                  <th className="py-2 pr-3">Work &amp; Platform</th>
                  <th className="py-2 pr-3">CA Score</th>
                  <th className="py-2 pr-3">Verification Tier</th>
                  <th className="py-2 pr-3">Human Effort</th>
                  <th className="py-2 text-right">Public Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.06]">
                {receipts.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 pr-3">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {r.title}
                      </p>
                      <p className="text-[11px] capitalize text-slate-500">
                        {r.platform.replace(/_/g, " ")} ·{" "}
                        {new Date(r.created_at).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="py-2.5 pr-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                          r.ca_score >= 80
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : r.ca_score >= 60
                              ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                              : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                      >
                        {r.ca_score}/100
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-300">
                      {r.verification_tier}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-500">
                      {r.effort_summary?.humanWords ?? 0}w ·{" "}
                      {r.effort_summary?.substantiveTurns ?? 0} turns ·{" "}
                      {r.effort_summary?.editDeltaPct ?? 0}% edit
                    </td>
                    <td className="py-2.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard
                              ?.writeText(`https://doitwithai.tools/ca/r/${r.receipt_code}`)
                              .catch(() => {});
                            setCopiedCode(r.receipt_code);
                            window.setTimeout(() => setCopiedCode(""), 1500);
                          }}
                          className="text-slate-400 hover:text-[#5271FF]"
                          title="Copy receipt link"
                        >
                          {copiedCode === r.receipt_code ? (
                            <Check size={13} className="text-emerald-500" />
                          ) : (
                            <Copy size={13} />
                          )}
                        </button>
                        <Link
                          href={`/ca/r/${r.receipt_code}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 font-semibold text-[#5271FF] hover:underline"
                        >
                          <span>{r.receipt_code}</span>
                          <ExternalLink size={11} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
