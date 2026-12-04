"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  FilePenLine,
  FileWarning,
  History,
  Link2,
  Lock,
  Mail,
  Megaphone,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Upload,
  Users,
  XCircle,
} from "lucide-react";
import {
  assertUrlMatchesConnectedSite,
  normalizeApexHost,
} from "@/lib/studio/domain-lock";
import {
  partitionVisibleAndLocked,
  type StudioTierKey,
} from "@/lib/studio/entitlements";
import {
  formatRelativeAuditTime,
  formatShortUrlPath,
  partitionVisibleHistory,
  readLocalAuditHistory,
  saveLocalAuditSnapshot,
  type StudioAuditHistoryEntry,
} from "@/lib/studio/seo-audit-history";
import type {
  AnchorDiversitySummary,
  DomainAuthorityBenchmarkRow,
  ProspectingOperatorItem,
  VerifiedBacklinkV2,
} from "@/lib/studio/off-page-audit.server";
import type { OffPagePrOutreachPack } from "@/app/api/studio/off-page-v2/route";
import { StudioErrorAlert, StudioUpgradeBlurOverlay } from "./ui";

export interface OffPageSitemapOption {
  url: string;
  title: string;
}

export interface OffPageCrmRow {
  id: string;
  prospect_domain: string;
  prospect_url: string;
  target_page_url: string;
  pitch_type: string;
  status: "prospect" | "pitched" | "follow-up" | "won" | "verified" | "declined";
  notes: string;
  updated_at: string;
}

export interface StudioOffPageSnapshotPayload {
  authorityRows: DomainAuthorityBenchmarkRow[];
  prospectingQueries: ProspectingOperatorItem[];
  verifiedBacklinks: VerifiedBacklinkV2[];
  anchorSummary: AnchorDiversitySummary | null;
  prPack: OffPagePrOutreachPack | null;
}

export interface StudioOffPageV3WorkspaceProps {
  connectedSiteUrl: string;
  siteId?: string;
  siteName?: string;
  niche?: string;
  sitemapUrls: OffPageSitemapOption[];
  userTier?: StudioTierKey;
  billingEnforced?: boolean;
  onDraftAssetInWriter?: (title: string, angle: string) => void;
}

type OffPageSubView =
  | "authority-gap"
  | "backlinks-disavow"
  | "mentions-broken"
  | "guest-post-quality"
  | "pr-haro-outreach"
  | "outreach-crm";

const FREE_CRM_VISIBLE_ROWS = 5;

/**
 * Pillar #3 — Off-Page SEO & Digital PR V3 Workspace (/studio/off-page).
 *
 * Unifies all 10 existing Off-Page SEO tools into a crisp 6-View Left Sub-Nav Command Center:
 *  1. Authority & Competitor Gap (Open PageRank + Competitor Backlink Gap Analyzer)
 *  2. Backlink, Anchor & Disavow Audit (Live Backlink Verifier + GSC CSV + Anchor Ratio Calculator + Google Disavow Generator)
 *  3. Mentions & Broken Links (Unlinked Brand Mention Checker + Broken Link Opportunity Finder)
 *  4. Guest Post & Placement Quality (Guest Post & Link Placement Quality Checker)
 *  5. Digital PR, HARO & Outreach (Digital PR Planner + HARO Journalist Pitch Builder + Outreach Email Builder)
 *  6. Outreach CRM & History (50/page Cloud CRM + Auto-Restore & Clickable History Cards)
 */
export function StudioOffPageV3Workspace({
  connectedSiteUrl,
  siteId,
  siteName = "",
  niche = "Digital Business",
  sitemapUrls,
  userTier = "free",
  billingEnforced = false,
  onDraftAssetInWriter,
}: StudioOffPageV3WorkspaceProps) {
  const apexHost = useMemo(
    () => normalizeApexHost(connectedSiteUrl),
    [connectedSiteUrl],
  );
  const brandLabel = siteName.trim() || apexHost || "Your Brand";

  const [activeView, setActiveView] = useState<OffPageSubView>("authority-gap");
  const [targetPageUrl, setTargetPageUrl] = useState<string>(connectedSiteUrl);
  const [competitorInput, setCompetitorInput] = useState<string>("");
  const [referringUrlsInput, setReferringUrlsInput] = useState<string>("");
  const [loadingMode, setLoadingMode] = useState<string>("");
  const [apiError, setApiError] = useState<string>("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Core Off-Page State (auto-restored from history on mount!)
  const [authorityRows, setAuthorityRows] = useState<DomainAuthorityBenchmarkRow[]>([]);
  const [prospectingQueries, setProspectingQueries] = useState<ProspectingOperatorItem[]>([]);
  const [verifiedBacklinks, setVerifiedBacklinks] = useState<VerifiedBacklinkV2[]>([]);
  const [anchorSummary, setAnchorSummary] = useState<AnchorDiversitySummary | null>(null);
  const [prPack, setPrPack] = useState<OffPagePrOutreachPack | null>(null);
  const [history, setHistory] = useState<
    StudioAuditHistoryEntry<StudioOffPageSnapshotPayload>[]
  >([]);

  // Tool-specific states for the 10 unified tools
  const [disavowDomainsInput, setDisavowDomainsInput] = useState<string>("");
  const [guestDomain, setGuestDomain] = useState<string>("");
  const [guestNicheMatch, setGuestNicheMatch] = useState<"exact" | "adjacent" | "unrelated">("exact");
  const [guestEditorialReview, setGuestEditorialReview] = useState<boolean>(true);
  const [guestSponsoredTag, setGuestSponsoredTag] = useState<boolean>(false);
  const [guestWriteForUsBanner, setGuestWriteForUsBanner] = useState<boolean>(false);
  const [guestOutboundRatio, setGuestOutboundRatio] = useState<"low" | "moderate" | "high">("low");
  const [guestChecksUsed, setGuestChecksUsed] = useState<number>(0);

  // HARO & Journalist Pitch Responder state
  const [haroJournalistName, setHaroJournalistName] = useState<string>("");
  const [haroPublication, setHaroPublication] = useState<string>("");
  const [haroQueryText, setHaroQueryText] = useState<string>("");
  const [haroCredential, setHaroCredential] = useState<string>(`Founder at ${brandLabel}`);
  const [freePrPacksUsed, setFreePrPacksUsed] = useState<number>(0);

  // Outreach CRM state
  const [crmRows, setCrmRows] = useState<OffPageCrmRow[]>([]);
  const [newProspectDomain, setNewProspectDomain] = useState<string>("");
  const [newProspectUrl, setNewProspectUrl] = useState<string>("");
  const [newPitchType, setNewPitchType] = useState<string>("guest-post");

  const isFreeGated = billingEnforced && userTier === "free";

  // 1. Auto-Restore last Off-Page snapshot + History Cards on mount (never blank!)
  useEffect(() => {
    if (!connectedSiteUrl) return;
    const saved = readLocalAuditHistory<StudioOffPageSnapshotPayload>(
      "off-page",
      connectedSiteUrl,
    );
    if (saved.length > 0) {
      setHistory(saved);
      const latest = saved[0]!;
      setTargetPageUrl(latest.pageUrl || connectedSiteUrl);
      setAuthorityRows(latest.payload.authorityRows || []);
      setProspectingQueries(latest.payload.prospectingQueries || []);
      setVerifiedBacklinks(latest.payload.verifiedBacklinks || []);
      setAnchorSummary(latest.payload.anchorSummary || null);
      setPrPack(latest.payload.prPack || null);
    } else if (sitemapUrls.length > 0) {
      setTargetPageUrl(sitemapUrls[0]!.url);
    } else {
      setTargetPageUrl(connectedSiteUrl);
    }
  }, [connectedSiteUrl, sitemapUrls]);

  // Load Outreach CRM from `/api/studio/cloud/outreach` when signed in
  useEffect(() => {
    let cancelled = false;
    async function loadCrm() {
      try {
        const { browserAccounts } = await import("@/features/tools-workspace/supabase");
        const supabase = await browserAccounts();
        const { data } = (await supabase?.auth.getSession()) ?? {};
        const token = data?.session?.access_token;
        if (!token) return;
        const qs = new URLSearchParams({ page: "1", pageSize: "50" });
        if (siteId) qs.set("siteId", siteId);
        const res = await fetch(`/api/studio/cloud/outreach?${qs.toString()}`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (!res.ok || cancelled) return;
        const json = (await res.json()) as { ok?: boolean; items?: OffPageCrmRow[] };
        if (json.ok && Array.isArray(json.items)) {
          setCrmRows(json.items);
        }
      } catch {
        // non-blocking
      }
    }
    void loadCrm();
    return () => {
      cancelled = true;
    };
  }, [siteId]);

  const persistSnapshot = useCallback(
    (next: Partial<StudioOffPageSnapshotPayload>, label: string) => {
      const mergedPayload: StudioOffPageSnapshotPayload = {
        authorityRows: next.authorityRows ?? authorityRows,
        prospectingQueries: next.prospectingQueries ?? prospectingQueries,
        verifiedBacklinks: next.verifiedBacklinks ?? verifiedBacklinks,
        anchorSummary:
          next.anchorSummary !== undefined ? next.anchorSummary : anchorSummary,
        prPack: next.prPack !== undefined ? next.prPack : prPack,
      };
      const ownScore =
        mergedPayload.authorityRows.find((r) => r.isOwnSite)?.pageRankDecimal ?? null;
      const computedScore =
        ownScore !== null
          ? Math.round(ownScore * 10)
          : mergedPayload.verifiedBacklinks.length > 0
            ? Math.round(
                (mergedPayload.verifiedBacklinks.filter((b) => b.isLive).length /
                  mergedPayload.verifiedBacklinks.length) *
                  100,
              )
            : 75;

      const saved = saveLocalAuditSnapshot<StudioOffPageSnapshotPayload>({
        pillar: "off-page",
        connectedSiteUrl,
        pageUrl: targetPageUrl || connectedSiteUrl,
        overallScore: computedScore,
        pageType: label,
        payload: mergedPayload,
      });
      setHistory(saved.history);
    },
    [
      authorityRows,
      prospectingQueries,
      verifiedBacklinks,
      anchorSummary,
      prPack,
      connectedSiteUrl,
      targetPageUrl,
    ],
  );

  const runAuthorityBaseline = async () => {
    setApiError("");
    setLoadingMode("authority-baseline");
    try {
      const competitors = isFreeGated
        ? []
        : competitorInput
            .split(/[\n,]+/)
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 3);
      const res = await fetch("/api/studio/off-page-v2", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "authority-baseline",
          connectedSiteUrl,
          siteName: brandLabel,
          niche,
          competitorDomains: competitors,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        authority?: { rows?: DomainAuthorityBenchmarkRow[] };
        prospectingQueries?: ProspectingOperatorItem[];
        error?: { message?: string };
      };
      if (!res.ok || !json.ok) {
        setApiError(json?.error?.message || "Could not run authority benchmark.");
        return;
      }
      const rows = json.authority?.rows ?? [];
      const queries = json.prospectingQueries ?? [];
      setAuthorityRows(rows);
      setProspectingQueries(queries);
      persistSnapshot(
        { authorityRows: rows, prospectingQueries: queries },
        "Authority",
      );
    } catch {
      setApiError("Network error while fetching Open PageRank authority baseline.");
    } finally {
      setLoadingMode("");
    }
  };

  const runBacklinkVerification = async (csvText?: string) => {
    setApiError("");
    const manualUrls = referringUrlsInput
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!csvText && manualUrls.length === 0) {
      setApiError("Paste at least one referring URL or upload a GSC Links CSV.");
      return;
    }
    setLoadingMode("verify-backlinks");
    try {
      const res = await fetch("/api/studio/off-page-v2", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "verify-backlinks",
          connectedSiteUrl,
          siteName: brandLabel,
          referringUrls: manualUrls.slice(0, isFreeGated ? 5 : 25),
          gscCsvText: csvText,
          maxUrls: isFreeGated ? 5 : 25,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        verified?: VerifiedBacklinkV2[];
        anchorSummary?: AnchorDiversitySummary;
        error?: { message?: string };
      };
      if (!res.ok || !json.ok || !json.verified) {
        setApiError(json?.error?.message || "Backlink verification failed.");
        return;
      }
      setVerifiedBacklinks(json.verified);
      setAnchorSummary(json.anchorSummary ?? null);
      persistSnapshot(
        { verifiedBacklinks: json.verified, anchorSummary: json.anchorSummary ?? null },
        "Backlinks",
      );
    } catch {
      setApiError("Network error while verifying live backlinks.");
    } finally {
      setLoadingMode("");
    }
  };

  const runPrOutreachPack = async () => {
    setApiError("");
    const check = assertUrlMatchesConnectedSite(targetPageUrl, connectedSiteUrl);
    if ("reason" in check) {
      setApiError(check.reason);
      return;
    }
    setLoadingMode("pr-outreach");
    try {
      const res = await fetch("/api/studio/off-page-v2", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "pr-outreach",
          connectedSiteUrl,
          siteName: brandLabel,
          niche,
          targetPageUrl: check.normalizedUrl,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        pack?: OffPagePrOutreachPack;
        error?: { message?: string };
      };
      if (!res.ok || !json.ok || !json.pack) {
        setApiError(json?.error?.message || "Could not generate PR & Outreach pack.");
        return;
      }
      setPrPack(json.pack);
      if (isFreeGated) setFreePrPacksUsed((n) => n + 1);
      persistSnapshot({ prPack: json.pack }, "PR Pack");
    } catch {
      setApiError("Network error while generating Digital PR & Outreach pack.");
    } finally {
      setLoadingMode("");
    }
  };

  const handleAddCrmRow = async () => {
    const cleanDomain = normalizeApexHost(newProspectDomain);
    if (!cleanDomain) return;
    const optimistic: OffPageCrmRow = {
      id: `local-${Date.now()}`,
      prospect_domain: cleanDomain,
      prospect_url: newProspectUrl.trim(),
      target_page_url: targetPageUrl,
      pitch_type: newPitchType,
      status: "prospect",
      notes: "",
      updated_at: new Date().toISOString(),
    };
    setCrmRows((prev) => [optimistic, ...prev]);
    setNewProspectDomain("");
    setNewProspectUrl("");

    try {
      const { browserAccounts } = await import("@/features/tools-workspace/supabase");
      const supabase = await browserAccounts();
      const { data } = (await supabase?.auth.getSession()) ?? {};
      const token = data?.session?.access_token;
      if (!token) return;
      await fetch("/api/studio/cloud/outreach", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          siteId: siteId || undefined,
          prospectDomain: cleanDomain,
          prospectUrl: optimistic.prospect_url,
          targetPageUrl: optimistic.target_page_url,
          pitchType: optimistic.pitch_type,
        }),
      });
    } catch {
      // keep local optimistic row
    }
  };

  const handleCopy = (key: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    }
  };

  // Tool: Google Disavow File Generator & Validator
  const generatedDisavowText = useMemo(() => {
    const rawLines = disavowDomainsInput
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const formatted = Array.from(
      new Set(
        rawLines.map((line) => {
          if (line.startsWith("#") || line.startsWith("domain:")) return line;
          const host = normalizeApexHost(line);
          return host ? `domain:${host}` : line;
        }),
      ),
    );
    return [
      `# Google Disavow File for ${apexHost || "yourdomain.com"}`,
      `# Generated by DoItWithAI Studio (${new Date().toISOString().slice(0, 10)})`,
      ...formatted,
    ].join("\n");
  }, [disavowDomainsInput, apexHost]);

  // Tool: Guest Post & Link Placement Quality Checker
  const guestQualityScore = useMemo(() => {
    let score = 50;
    if (guestNicheMatch === "exact") score += 25;
    else if (guestNicheMatch === "adjacent") score += 10;
    else score -= 25;
    if (guestEditorialReview) score += 15;
    else score -= 10;
    if (guestSponsoredTag) score -= 8;
    if (guestWriteForUsBanner) score -= 18;
    if (guestOutboundRatio === "low") score += 10;
    else if (guestOutboundRatio === "high") score -= 22;
    return Math.max(0, Math.min(100, score));
  }, [
    guestNicheMatch,
    guestEditorialReview,
    guestSponsoredTag,
    guestWriteForUsBanner,
    guestOutboundRatio,
  ]);

  // Tool: HARO & Journalist Pitch Response Builder
  const generatedHaroPitch = useMemo(() => {
    const greeting = haroJournalistName.trim()
      ? `Hi ${haroJournalistName.trim()},`
      : "Hi there,";
    const pubRef = haroPublication.trim()
      ? ` for your upcoming ${haroPublication.trim()} piece`
      : "";
    const quoteTopic = haroQueryText.trim()
      ? `Regarding "${haroQueryText.trim().slice(0, 140)}":\n\n`
      : "";
    return `${greeting}\n\nHere is a concise, ready-to-quote perspective${pubRef}:\n\n${quoteTopic}"In our hands-on work at ${brandLabel} (${niche}), the biggest lever is focusing on verifiable proof and clear structure rather than generic volume. Teams that document concrete before-and-after metrics earn both stronger editorial citations and sustained search visibility."\n\n— ${haroCredential}\nSite: ${targetPageUrl || connectedSiteUrl}\n\nHappy to share additional data points or a brief follow-up if helpful.`;
  }, [
    haroJournalistName,
    haroPublication,
    haroQueryText,
    haroCredential,
    brandLabel,
    niche,
    targetPageUrl,
    connectedSiteUrl,
  ]);

  const { visible: visibleHistory, lockedCount: lockedHistoryCount } = useMemo(
    () => partitionVisibleHistory(history, userTier, billingEnforced),
    [history, userTier, billingEnforced],
  );

  const crmPartition = useMemo(() => {
    if (!isFreeGated) return { visible: crmRows, lockedCount: 0 };
    return partitionVisibleAndLocked(crmRows, FREE_CRM_VISIBLE_ROWS);
  }, [crmRows, isFreeGated]);

  const navItems: Array<{
    id: OffPageSubView;
    label: string;
    icon: React.ComponentType<{ size?: string | number; className?: string }>;
    badge?: string;
  }> = [
    {
      id: "authority-gap",
      label: "Authority & Gap",
      icon: Award,
      badge: authorityRows.length ? `${authorityRows.length}` : undefined,
    },
    {
      id: "backlinks-disavow",
      label: "Backlinks & Disavow",
      icon: Link2,
      badge: verifiedBacklinks.length ? `${verifiedBacklinks.length}` : undefined,
    },
    {
      id: "mentions-broken",
      label: "Mentions & Broken",
      icon: ExternalLink,
    },
    {
      id: "guest-post-quality",
      label: "Guest Post Quality",
      icon: ShieldCheck,
      badge: `${guestQualityScore}`,
    },
    {
      id: "pr-haro-outreach",
      label: "PR, HARO & Outreach",
      icon: Megaphone,
    },
    {
      id: "outreach-crm",
      label: "Outreach CRM",
      icon: Users,
      badge: crmRows.length ? `${crmRows.length}` : undefined,
    },
  ];

  return (
    <div
      data-testid="studio-offpage-v3-workspace"
      className="space-y-5 text-slate-900 dark:text-slate-100"
    >
      {/* 1. Top Command Bar */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/[0.08] dark:bg-[#181C24] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3.5 dark:border-white/[0.08]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              <ShieldCheck size={13} />
              <span>Connected Site: {apexHost || "Not connected"}</span>
            </span>
            <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:border-white/10 dark:bg-[#14171D] dark:text-slate-300">
              10 Off-Page Tools Unified
            </span>
          </div>
          <button
            type="button"
            disabled={Boolean(loadingMode)}
            onClick={() => void runAuthorityBaseline()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#364FC7] disabled:opacity-50 dark:bg-[#4F6BFF]"
          >
            <RefreshCw
              size={13}
              className={loadingMode === "authority-baseline" ? "motion-safe:animate-spin" : ""}
            />
            <span>
              {loadingMode === "authority-baseline"
                ? "Refreshing…"
                : "Refresh Authority & Queries"}
            </span>
          </button>
        </div>

        <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Target Page on Your Connected Site
            </label>
            <select
              value={
                sitemapUrls.some((s) => s.url === targetPageUrl)
                  ? targetPageUrl
                  : connectedSiteUrl
              }
              onChange={(e) => setTargetPageUrl(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/10 dark:bg-[#14171D]"
            >
              <option value={connectedSiteUrl}>Homepage ({apexHost})</option>
              {sitemapUrls.slice(0, 120).map((u) => (
                <option key={u.url} value={u.url}>
                  {formatShortUrlPath(u.url)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Competitor Domains (Up to 3, comma-separated)
            </label>
            <input
              type="text"
              value={competitorInput}
              onChange={(e) => setCompetitorInput(e.target.value)}
              placeholder="competitor1.com, competitor2.com"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-[#14171D]"
            />
          </div>
        </div>

        {apiError ? (
          <div className="mt-3">
            <StudioErrorAlert
              code="UPSTREAM_UNAVAILABLE"
              message={apiError}
              retryable
              onRetry={() => void runAuthorityBaseline()}
            />
          </div>
        ) : null}
      </section>

      {/* 2. Auto-Restore + Clickable Off-Page History Strip */}
      <section
        aria-label="Recent Off-Page Audit History"
        className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#181C24]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <History size={15} className="text-[#3B5BDB] dark:text-[#4F6BFF]" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Off-Page Audit History &amp; Instant Restore
            </h2>
          </div>
          <span className="text-[11px] text-slate-500">
            Click any card to restore cached snapshots ($0 cost)
          </span>
        </div>

        {visibleHistory.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500">
            Run an Authority check, Backlink verification, or PR pack — saved
            snapshots auto-restore here on revisit.
          </p>
        ) : (
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {visibleHistory.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTargetPageUrl(item.pageUrl);
                  setAuthorityRows(item.payload.authorityRows || []);
                  setProspectingQueries(item.payload.prospectingQueries || []);
                  setVerifiedBacklinks(item.payload.verifiedBacklinks || []);
                  setAnchorSummary(item.payload.anchorSummary || null);
                  setPrPack(item.payload.prPack || null);
                }}
                className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-left transition hover:border-[#3B5BDB] dark:border-white/[0.08] dark:bg-[#14171D]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#3B5BDB] dark:text-[#4F6BFF]">
                    {item.pageType || "Snapshot"}
                  </span>
                  <span className="text-xs font-semibold tabular-nums">
                    {item.overallScore}/100
                  </span>
                </div>
                <p className="mt-1.5 truncate font-mono text-[11px]">
                  {formatShortUrlPath(item.pageUrl)}
                </p>
                <span className="mt-1 inline-flex items-center gap-1 text-[10px] text-slate-500">
                  <Clock size={10} />
                  {formatRelativeAuditTime(item.auditedAtIso)}
                </span>
              </button>
            ))}
          </div>
        )}

        {lockedHistoryCount > 0 ? (
          <div className="mt-3 flex items-center justify-between rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Lock size={13} />+{lockedHistoryCount} older Off-Page snapshots
              locked on Free plan
            </span>
            <a
              href="/pricing"
              className="rounded-md bg-amber-500 px-2.5 py-1 text-[11px] font-semibold text-slate-950"
            >
              Upgrade
            </a>
          </div>
        ) : null}
      </section>

      {/* 3. 6-View Left Sub-Nav Command Workspace */}
      <div className="grid gap-5 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav className="sticky top-4 space-y-1 rounded-xl border border-slate-200 bg-white p-2.5 dark:border-white/[0.08] dark:bg-[#181C24]">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition ${
                    active
                      ? "bg-[#3B5BDB] text-white dark:bg-[#4F6BFF]"
                      : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/[0.05]"
                  }`}
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <Icon size={14} className="shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge ? (
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] tabular-nums ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 space-y-5 lg:col-span-9">
          {/* VIEW 1: AUTHORITY OVERVIEW & COMPETITOR BACKLINK GAP */}
          {activeView === "authority-gap" && (
            <div className="space-y-5">
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                <h3 className="text-sm font-semibold">
                  Open PageRank Authority Benchmark &amp; Competitor Gap
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Real 0–10 domain authority comparison with zero fabricated DR numbers.
                </p>
                <div className="mt-3 space-y-2.5">
                  {authorityRows.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      Click Refresh Authority &amp; Queries above to benchmark{" "}
                      {apexHost}.
                    </p>
                  ) : (
                    authorityRows.map((row) => (
                      <div
                        key={row.domain}
                        className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 text-xs dark:border-white/[0.06] dark:bg-[#14171D]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold">
                            {row.domain}{" "}
                            {row.isOwnSite ? (
                              <span className="ml-1 rounded bg-[#3B5BDB]/10 px-1.5 py-0.5 text-[10px] text-[#3B5BDB] dark:text-[#4F6BFF]">
                                Your Site
                              </span>
                            ) : null}
                          </span>
                          <span className="font-mono font-semibold tabular-nums">
                            {row.pageRankDecimal !== null
                              ? `${row.pageRankDecimal} / 10`
                              : "N/A"}
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
                          <div
                            className="h-full rounded-full bg-[#3B5BDB] dark:bg-[#4F6BFF]"
                            style={{
                              width: `${row.pageRankDecimal !== null ? Math.min(100, row.pageRankDecimal * 10) : 0}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {isFreeGated ? (
                  <div className="mt-4">
                    <StudioUpgradeBlurOverlay
                      title="Unlock 3-Competitor Backlink Gap Benchmarking"
                      description="Compare your domain authority and overlapping link opportunities side-by-side against up to 3 competitors."
                      badgeText="Pro Creator"
                    />
                  </div>
                ) : null}
              </div>
            </div>
          )}

          {/* VIEW 2: BACKLINK VERIFIER, GSC CSV, ANCHOR RATIO & DISAVOW GENERATOR */}
          {activeView === "backlinks-disavow" && (
            <div className="space-y-5">
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                <h3 className="text-sm font-semibold">
                  Backlink Verification Tool &amp; Anchor Text Ratio Calculator
                </h3>
                <textarea
                  rows={4}
                  value={referringUrlsInput}
                  onChange={(e) => setReferringUrlsInput(e.target.value)}
                  placeholder="Paste referring URLs (one per line) to verify live HTTP status, dofollow/nofollow rel, and anchor text…"
                  className="mt-3 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-white/10 dark:bg-[#14171D]"
                />
                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={loadingMode === "verify-backlinks"}
                    onClick={() => void runBacklinkVerification()}
                    className="rounded-lg bg-[#3B5BDB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#364FC7] disabled:opacity-50 dark:bg-[#4F6BFF]"
                  >
                    {loadingMode === "verify-backlinks"
                      ? "Verifying Live Links…"
                      : "Verify Backlinks Live"}
                  </button>

                  {!isFreeGated ? (
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-[#3B5BDB] dark:border-white/10 dark:bg-[#14171D] dark:text-slate-200">
                      <Upload size={13} />
                      <span>Upload GSC Links CSV</span>
                      <input
                        type="file"
                        accept=".csv,.txt"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === "string") {
                              void runBacklinkVerification(reader.result);
                            }
                          };
                          reader.readAsText(f);
                        }}
                      />
                    </label>
                  ) : null}
                </div>

                {isFreeGated ? (
                  <div className="mt-4">
                    <StudioUpgradeBlurOverlay
                      title="Unlock Bulk GSC CSV Import (25 URLs/Batch)"
                      description="Upload your Google Search Console External Links CSV to verify live backlinks and anchor ratios in bulk."
                      badgeText="Pro Creator"
                    />
                  </div>
                ) : null}

                {anchorSummary ? (
                  <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {[
                      { label: "Dofollow", val: anchorSummary.dofollowCount },
                      { label: "Branded Anchor", val: anchorSummary.brandedCount },
                      { label: "Descriptive", val: anchorSummary.descriptiveCount },
                      { label: "Generic", val: anchorSummary.genericCount },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 text-center dark:border-white/[0.06] dark:bg-[#14171D]"
                      >
                        <p className="text-[11px] text-slate-500">{stat.label}</p>
                        <p className="mt-0.5 text-lg font-bold tabular-nums">
                          {stat.val}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : null}

                {verifiedBacklinks.length > 0 ? (
                  <div className="mt-4 max-h-64 divide-y divide-slate-100 overflow-y-auto dark:divide-white/[0.06]">
                    {verifiedBacklinks.map((row) => (
                      <div
                        key={row.referringUrl}
                        className="flex items-center justify-between gap-3 py-2 text-xs"
                      >
                        <span className="truncate font-mono text-[11px]">
                          {row.referringUrl}
                        </span>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase dark:bg-white/10">
                            {row.relType}
                          </span>
                          {row.isLive ? (
                            <CheckCircle2 size={14} className="text-emerald-500" />
                          ) : (
                            <XCircle size={14} className="text-rose-500" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>

              {/* Google Disavow File Generator & Validator */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FileWarning size={15} className="text-amber-500" />
                    <h3 className="text-sm font-semibold">
                      Google Disavow File Generator &amp; Validator
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy("disavow", generatedDisavowText)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-medium hover:border-[#3B5BDB] dark:border-white/10"
                  >
                    {copiedKey === "disavow" ? <Check size={11} /> : <Copy size={11} />}
                    {copiedKey === "disavow" ? "Copied" : "Copy .txt"}
                  </button>
                </div>
                {isFreeGated ? (
                  <div className="mt-3">
                    <StudioUpgradeBlurOverlay
                      title="Unlock Google Disavow File Generator & Validator"
                      description="Format and validate domain-level disavow files cleanly for Google Search Console."
                      badgeText="Pro Creator"
                    />
                  </div>
                ) : (
                  <>
                    <textarea
                      rows={3}
                      value={disavowDomainsInput}
                      onChange={(e) => setDisavowDomainsInput(e.target.value)}
                      placeholder="Paste toxic domains or URLs (one per line), e.g. spam-directory.example"
                      className="mt-3 w-full rounded-lg border border-slate-200 bg-white p-2.5 font-mono text-xs dark:border-white/10 dark:bg-[#14171D]"
                    />
                    <pre className="mt-2.5 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-white/[0.06] dark:bg-[#14171D]">
                      {generatedDisavowText}
                    </pre>
                  </>
                )}
              </div>
            </div>
          )}

          {/* VIEW 3: UNLINKED BRAND MENTIONS & BROKEN LINK FINDER */}
          {activeView === "mentions-broken" && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
              <h3 className="text-sm font-semibold">
                Unlinked Brand Mention Checker &amp; Broken Link Opportunity Finder
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                1-click search operators tailored to {brandLabel} ({apexHost}) and{" "}
                {niche}.
              </p>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {(prospectingQueries.length > 0
                  ? prospectingQueries
                  : [
                      {
                        id: "mentions",
                        label: "Unlinked Brand Mentions",
                        category: "mentions" as const,
                        query: `"${brandLabel}" -site:${apexHost}`,
                        searchUrl: `https://www.google.com/search?q=${encodeURIComponent(`"${brandLabel}" -site:${apexHost}`)}`,
                      },
                      {
                        id: "broken-resources",
                        label: "Broken Resource Page Opportunities",
                        category: "roundups" as const,
                        query: `"${niche}" (intitle:"resources" OR intitle:"links") -site:${apexHost}`,
                        searchUrl: `https://www.google.com/search?q=${encodeURIComponent(`"${niche}" (intitle:"resources" OR intitle:"links") -site:${apexHost}`)}`,
                      },
                    ]
                ).map((op) => (
                  <a
                    key={op.id}
                    href={op.searchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-xs font-semibold transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/[0.08] dark:bg-[#14171D]"
                  >
                    <span className="truncate">{op.label}</span>
                    <ExternalLink size={13} className="shrink-0 opacity-70" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* VIEW 4: GUEST POST & LINK PLACEMENT QUALITY CHECKER */}
          {activeView === "guest-post-quality" && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold">
                    Guest Post &amp; Link Placement Quality Checker
                  </h3>
                  <p className="text-xs text-slate-500">
                    Evaluate a target publisher before pitching or accepting a link
                    placement.
                  </p>
                </div>
                <span
                  className={`rounded-lg px-3 py-1 text-sm font-bold tabular-nums ${
                    guestQualityScore >= 75
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : guestQualityScore >= 50
                        ? "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                        : "bg-rose-500/10 text-rose-700 dark:text-rose-300"
                  }`}
                >
                  {guestQualityScore}/100 ·{" "}
                  {guestQualityScore >= 75
                    ? "Safe to Pitch"
                    : guestQualityScore >= 50
                      ? "Proceed with Caution"
                      : "Skip (Link Farm Risk)"}
                </span>
              </div>

              {isFreeGated && guestChecksUsed >= 2 ? (
                <div className="mt-4">
                  <StudioUpgradeBlurOverlay
                    title="Unlock Unlimited Guest Post Quality Checks"
                    description="Screen unlimited publisher prospects for link-farm signals and editorial authority."
                    badgeText="Pro Creator"
                  />
                </div>
              ) : (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={guestDomain}
                    onChange={(e) => setGuestDomain(e.target.value)}
                    placeholder="publisher-site.com"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-[#14171D]"
                  />
                  <select
                    value={guestNicheMatch}
                    onChange={(e) =>
                      setGuestNicheMatch(
                        e.target.value as "exact" | "adjacent" | "unrelated",
                      )
                    }
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/10 dark:bg-[#14171D]"
                  >
                    <option value="exact">Exact Niche Relevance (+25)</option>
                    <option value="adjacent">Adjacent Niche (+10)</option>
                    <option value="unrelated">Unrelated General Blog (-25)</option>
                  </select>
                  <select
                    value={guestOutboundRatio}
                    onChange={(e) =>
                      setGuestOutboundRatio(
                        e.target.value as "low" | "moderate" | "high",
                      )
                    }
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/10 dark:bg-[#14171D]"
                  >
                    <option value="low">Low Outbound Link Ratio (Editorial)</option>
                    <option value="moderate">Moderate Outbound Links</option>
                    <option value="high">High Outbound Links (Spam Signal)</option>
                  </select>
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <label className="inline-flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={guestEditorialReview}
                        onChange={(e) => setGuestEditorialReview(e.target.checked)}
                      />
                      Real Editorial Review
                    </label>
                    <label className="inline-flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={guestWriteForUsBanner}
                        onChange={(e) => setGuestWriteForUsBanner(e.target.checked)}
                      />
                      Public &ldquo;Paid Guest Post&rdquo; Page
                    </label>
                    <label className="inline-flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={guestSponsoredTag}
                        onChange={(e) => setGuestSponsoredTag(e.target.checked)}
                      />
                      Sponsored Tag
                    </label>
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="button"
                      onClick={() => setGuestChecksUsed((n) => n + 1)}
                      className="rounded-lg bg-[#3B5BDB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#364FC7] dark:bg-[#4F6BFF]"
                    >
                      Log Placement Evaluation
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW 5: DIGITAL PR, HARO JOURNALIST RESPONDER & OUTREACH BUILDER */}
          {activeView === "pr-haro-outreach" && (
            <div className="space-y-5">
              {/* HARO & Journalist Pitch Response Builder */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Mail size={15} className="text-[#3B5BDB] dark:text-[#4F6BFF]" />
                    <h3 className="text-sm font-semibold">
                      HARO &amp; Journalist Pitch Response Builder
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy("haro", generatedHaroPitch)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-medium hover:border-[#3B5BDB] dark:border-white/10"
                  >
                    {copiedKey === "haro" ? <Check size={11} /> : <Copy size={11} />}
                    {copiedKey === "haro" ? "Copied" : "Copy Pitch"}
                  </button>
                </div>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                  <input
                    type="text"
                    value={haroJournalistName}
                    onChange={(e) => setHaroJournalistName(e.target.value)}
                    placeholder="Journalist name"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-[#14171D]"
                  />
                  <input
                    type="text"
                    value={haroPublication}
                    onChange={(e) => setHaroPublication(e.target.value)}
                    placeholder="Publication (e.g. TechRadar)"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-[#14171D]"
                  />
                  <input
                    type="text"
                    value={haroCredential}
                    onChange={(e) => setHaroCredential(e.target.value)}
                    placeholder="Your bio / credential"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-[#14171D]"
                  />
                </div>
                <textarea
                  rows={2}
                  value={haroQueryText}
                  onChange={(e) => setHaroQueryText(e.target.value)}
                  placeholder="Paste the journalist's HARO / Connectively / Qwoted question…"
                  className="mt-2.5 w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs dark:border-white/10 dark:bg-[#14171D]"
                />
                <pre className="mt-2.5 whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-3 font-sans text-xs leading-relaxed dark:border-white/[0.06] dark:bg-[#14171D]">
                  {generatedHaroPitch}
                </pre>
              </div>

              {/* AI Digital PR & Personalized Outreach Email Builder */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold">
                    Digital PR Linkable Asset Planner &amp; Outreach Email Builder
                  </h3>
                  <button
                    type="button"
                    disabled={loadingMode === "pr-outreach"}
                    onClick={() => void runPrOutreachPack()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#364FC7] disabled:opacity-50 dark:bg-[#4F6BFF]"
                  >
                    <Sparkles size={13} />
                    <span>
                      {loadingMode === "pr-outreach"
                        ? "Generating Pack…"
                        : "Generate AI PR & Outreach Pack"}
                    </span>
                  </button>
                </div>

                {isFreeGated && freePrPacksUsed >= 1 ? (
                  <div className="mt-4">
                    <StudioUpgradeBlurOverlay
                      title="Unlock Unlimited AI Digital PR & Outreach Packs"
                      description="Generate tailored linkable assets, guest post pitches, and human outreach email sequences for every page."
                      badgeText="Pro Creator"
                    />
                  </div>
                ) : prPack ? (
                  <div className="mt-4 grid gap-4 lg:grid-cols-2">
                    <div className="space-y-2.5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Linkable Assets
                      </p>
                      {prPack.linkableAssets.map((asset, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 text-xs dark:border-white/[0.06] dark:bg-[#14171D]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded bg-[#3B5BDB]/10 px-2 py-0.5 text-[10px] font-semibold text-[#3B5BDB] dark:text-[#4F6BFF]">
                              {asset.assetFormat}
                            </span>
                            {onDraftAssetInWriter ? (
                              <button
                                type="button"
                                onClick={() =>
                                  onDraftAssetInWriter(
                                    asset.title,
                                    asset.whyPublishersLink,
                                  )
                                }
                                className="inline-flex items-center gap-1 font-semibold text-[#3B5BDB] hover:underline dark:text-[#4F6BFF]"
                              >
                                <FilePenLine size={11} />
                                Draft in Writer
                              </button>
                            ) : null}
                          </div>
                          <p className="mt-1.5 font-semibold">{asset.title}</p>
                          <p className="mt-1 text-slate-500">
                            {asset.whyPublishersLink}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2.5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Outreach Templates
                      </p>
                      {prPack.outreachTemplates.map((tpl, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 text-xs dark:border-white/[0.06] dark:bg-[#14171D]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold">{tpl.scenario}</span>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopy(
                                  `tpl-${idx}`,
                                  `Subject: ${tpl.subjectLine}\n\n${tpl.bodyTemplate}`,
                                )
                              }
                              className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-0.5 text-[11px] dark:border-white/10"
                            >
                              {copiedKey === `tpl-${idx}` ? (
                                <Check size={11} />
                              ) : (
                                <Copy size={11} />
                              )}
                              Copy
                            </button>
                          </div>
                          <p className="mt-1 font-medium text-[#3B5BDB] dark:text-[#4F6BFF]">
                            Subject: {tpl.subjectLine}
                          </p>
                          <pre className="mt-1 whitespace-pre-wrap font-sans text-slate-600 dark:text-slate-300">
                            {tpl.bodyTemplate}
                          </pre>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          )}

          {/* VIEW 6: OUTREACH CRM (50/PAGE) */}
          {activeView === "outreach-crm" && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
              <h3 className="text-sm font-semibold">
                Outreach &amp; Guest Post CRM ({crmRows.length} prospects)
              </h3>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-4">
                <input
                  type="text"
                  value={newProspectDomain}
                  onChange={(e) => setNewProspectDomain(e.target.value)}
                  placeholder="prospect-blog.com"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-[#14171D]"
                />
                <input
                  type="text"
                  value={newProspectUrl}
                  onChange={(e) => setNewProspectUrl(e.target.value)}
                  placeholder="https://prospect-blog.com/write-for-us"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-[#14171D]"
                />
                <select
                  value={newPitchType}
                  onChange={(e) => setNewPitchType(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/10 dark:bg-[#14171D]"
                >
                  <option value="guest-post">Guest Post</option>
                  <option value="unlinked-mention">Unlinked Mention</option>
                  <option value="broken-link">Broken Link</option>
                  <option value="haro-pr">HARO / Digital PR</option>
                </select>
                <button
                  type="button"
                  onClick={() => void handleAddCrmRow()}
                  className="rounded-lg bg-[#3B5BDB] px-3 py-2 text-xs font-semibold text-white hover:bg-[#364FC7] dark:bg-[#4F6BFF]"
                >
                  Add Prospect
                </button>
              </div>

              <div className="mt-4 divide-y divide-slate-100 dark:divide-white/[0.06]">
                {crmPartition.visible.length === 0 ? (
                  <p className="py-4 text-xs text-slate-500">
                    No outreach prospects tracked yet. Add a publisher domain above.
                  </p>
                ) : (
                  crmPartition.visible.map((row) => (
                    <div
                      key={row.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold">{row.prospect_domain}</p>
                        <p className="text-[11px] text-slate-500">
                          {row.pitch_type} · {row.prospect_url || "No URL"}
                        </p>
                      </div>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold capitalize dark:bg-white/10">
                        {row.status}
                      </span>
                    </div>
                  ))
                )}
              </div>

              {crmPartition.lockedCount > 0 ? (
                <div className="mt-4">
                  <StudioUpgradeBlurOverlay
                    title="Unlock Full Outreach CRM (Up to 500–10,000 Prospects)"
                    description="Track unlimited guest post pitches, HARO placements, and follow-up statuses across your connected sites."
                    badgeText="Pro Creator"
                    lockedCount={crmPartition.lockedCount}
                  />
                </div>
              ) : null}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
