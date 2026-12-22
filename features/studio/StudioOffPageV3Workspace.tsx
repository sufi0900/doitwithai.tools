"use client";

import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { invalidateStudioQuotaCache } from "@/lib/billing/use-studio-quota";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  Copy,
  Download,
  ExternalLink,
  FilePenLine,
  FileWarning,
  Globe,
  History,
  Link2,
  Loader2,
  Lock,
  Mail,
  Megaphone,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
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
  deleteLocalAuditSnapshot,
  formatRelativeAuditTime,
  formatShortUrlPath,
  normalizeHistoryUrl,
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
import type {
  EgoBaitCitationTarget,
  OffPagePrOutreachPack,
  PageBacklinkOpportunity,
  PageLinkabilityAudit,
} from "@/app/api/studio/off-page-v2/route";
import type {
  BrandEntityFootprintReport,
  LiveRoundupAndCommunityReport,
  UnlinkedMentionsReport,
  WikidataEntityResult,
} from "@/lib/studio/off-page-intelligence.server";
import {
  StudioErrorAlert,
  StudioPipelineProgressCard,
  StudioUpgradeBlurOverlay,
  type StudioPipelineStep,
} from "./ui";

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
  auditedPlanTier?: string;
  authorityRows: DomainAuthorityBenchmarkRow[];
  linkability?: PageLinkabilityAudit | null;
  opportunities?: PageBacklinkOpportunity[];
  egoBaitTargets?: EgoBaitCitationTarget[];
  prospectingQueries: ProspectingOperatorItem[];
  verifiedBacklinks: VerifiedBacklinkV2[];
  anchorSummary: AnchorDiversitySummary | null;
  prPack: OffPagePrOutreachPack | null;
  competitors?: string[];
  wikidataEntity?: WikidataEntityResult | null;
  unlinkedMentions?: UnlinkedMentionsReport | null;
  entityFootprint?: BrandEntityFootprintReport | null;
  liveRoundupAndCommunity?: LiveRoundupAndCommunityReport | null;
}

export interface StudioOffPageV3WorkspaceProps {
  connectedSiteUrl: string;
  siteId?: string;
  siteName?: string;
  niche?: string;
  sitemapUrls: OffPageSitemapOption[];
  userTier?: StudioTierKey;
  billingEnforced?: boolean;
  currentPlanTier?: string;
  proOffPageLocked?: boolean;
  onDraftAssetInWriter?: (title: string, angle: string) => void;
}

type OffPageSubView =
  | "opportunities"
  | "authority-gap"
  | "backlinks-disavow"
  | "mentions-broken"
  | "guest-post-quality"
  | "pr-haro-outreach"
  | "outreach-crm";

const FREE_CRM_VISIBLE_ROWS = 5;

const OFFPAGE_PIPELINE_STEPS: StudioPipelineStep[] = [
  {
    id: "crawl",
    label: "Reading target page content & cited external sources",
    detail: "Computing Page Linkability Score and extracting warm ego-bait outreach targets",
  },
  {
    id: "opportunities",
    label: "Building page-specific backlink & outreach opportunities",
    detail: "Generating tailored publisher targets, Google discovery operators & personalized emails",
  },
  {
    id: "authority",
    label: "Benchmarking domain authority & prospecting queries",
    detail: "Checking Open PageRank baseline and competitor comparison",
  },
];

type SemanticTone = "good" | "warn" | "poor" | "neutral";

function semanticStyles(tone: SemanticTone) {
  if (tone === "good") {
    return {
      card: "border-emerald-500/30 bg-emerald-500/[0.06] dark:border-emerald-400/25 dark:bg-emerald-500/[0.07]",
      badge: "border border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
      text: "text-emerald-600 dark:text-emerald-400",
    };
  }
  if (tone === "warn") {
    return {
      card: "border-amber-500/35 bg-amber-500/[0.06] dark:border-amber-400/25 dark:bg-amber-500/[0.08]",
      badge: "border border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300",
      text: "text-amber-600 dark:text-amber-400",
    };
  }
  if (tone === "poor") {
    return {
      card: "border-rose-500/35 bg-rose-500/[0.06] dark:border-rose-400/25 dark:bg-rose-500/[0.08]",
      badge: "border border-rose-500/30 bg-rose-500/15 text-rose-700 dark:text-rose-300",
      text: "text-rose-600 dark:text-rose-400",
    };
  }
  return {
    card: "border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]",
    badge: "border border-slate-200 bg-slate-100 text-slate-600 dark:border-white/10 dark:bg-white/10 dark:text-slate-300",
    text: "text-slate-700 dark:text-slate-200",
  };
}

/**
 * Pillar #3 — Off-Page SEO & Digital PR V3.5 (Page-Specific Backlink Opportunity Engine + Shimmer Pipeline).
 *
 * Every single click of `Run Off-Page Audit` now delivers immediate, page-tailored value:
 *  1. Page Linkability Score (0-100) computed from the live page (depth, data, tables, freshness)
 *  2. 6+ Page-Specific Backlink & Outreach Opportunities (Publisher Archetype, Exact Google Discovery
 *     Query, Why They Will Link to THIS Page, Recommended Anchor, Ready-to-Send Personalized Email,
 *     and 1-click Save to Outreach CRM)
 *  3. Real Ego-Bait Cited Source Outreach extracted directly from outbound links on the page
 *  4. Full 10-tool Off-Page Command Center + Rich `StudioPipelineProgressCard` shimmer loading states!
 */
export function StudioOffPageV3Workspace({
  connectedSiteUrl,
  siteId,
  siteName = "",
  niche = "Digital Business",
  sitemapUrls,
  userTier = "free",
  billingEnforced = false,
  currentPlanTier = "free",
  proOffPageLocked = false,
  onDraftAssetInWriter,
}: StudioOffPageV3WorkspaceProps) {
  const apexHost = useMemo(
    () => normalizeApexHost(connectedSiteUrl),
    [connectedSiteUrl],
  );
  const brandLabel = siteName.trim() || apexHost || "Your Brand";

  const selectableUrls = useMemo<OffPageSitemapOption[]>(() => {
    if (sitemapUrls.length > 0) return sitemapUrls;
    if (connectedSiteUrl) return [{ url: connectedSiteUrl, title: brandLabel }];
    return [];
  }, [sitemapUrls, connectedSiteUrl, brandLabel]);

  const [viewMode, setViewMode] = useState<"list" | "detail">("list");
  const [activeView, setActiveView] = useState<OffPageSubView>("opportunities");
  const [targetPageUrl, setTargetPageUrl] = useState<string>(connectedSiteUrl);
  const [pickerOpen, setPickerOpen] = useState<boolean>(false);
  const [pickerSearch, setPickerSearch] = useState<string>("");
  const pickerRef = useRef<HTMLDivElement | null>(null);

  const [competitorInput, setCompetitorInput] = useState<string>("");
  const [referringUrlsInput, setReferringUrlsInput] = useState<string>("");
  const [loadingMode, setLoadingMode] = useState<string>("");
  const [apiError, setApiError] = useState<string>("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Core Off-Page State
  const [authorityRows, setAuthorityRows] = useState<DomainAuthorityBenchmarkRow[]>([]);
  const [linkability, setLinkability] = useState<PageLinkabilityAudit | null>(null);
  const [opportunities, setOpportunities] = useState<PageBacklinkOpportunity[]>([]);
  const [egoBaitTargets, setEgoBaitTargets] = useState<EgoBaitCitationTarget[]>([]);
  const [prospectingQueries, setProspectingQueries] = useState<ProspectingOperatorItem[]>([]);
  const [verifiedBacklinks, setVerifiedBacklinks] = useState<VerifiedBacklinkV2[]>([]);
  const [anchorSummary, setAnchorSummary] = useState<AnchorDiversitySummary | null>(null);
  const [prPack, setPrPack] = useState<OffPagePrOutreachPack | null>(null);
  const [auditedPlanTier, setAuditedPlanTier] = useState<string>("");
  const [wikidataEntity, setWikidataEntity] = useState<WikidataEntityResult | null>(null);
  const [unlinkedMentions, setUnlinkedMentions] = useState<UnlinkedMentionsReport | null>(null);
  const [entityFootprint, setEntityFootprint] = useState<BrandEntityFootprintReport | null>(null);
  const [liveRoundupAndCommunity, setLiveRoundupAndCommunity] =
    useState<LiveRoundupAndCommunityReport | null>(null);
  const [history, setHistory] = useState<
    StudioAuditHistoryEntry<StudioOffPageSnapshotPayload>[]
  >(() => readLocalAuditHistory("off-page", connectedSiteUrl, siteId));

  // Tool states
  const [disavowDomainsInput, setDisavowDomainsInput] = useState<string>("");
  const [guestDomain, setGuestDomain] = useState<string>("");
  const [guestNicheMatch, setGuestNicheMatch] = useState<"exact" | "adjacent" | "unrelated">("exact");
  const [guestEditorialReview, setGuestEditorialReview] = useState<boolean>(true);
  const [guestSponsoredTag, setGuestSponsoredTag] = useState<boolean>(false);
  const [guestWriteForUsBanner, setGuestWriteForUsBanner] = useState<boolean>(false);
  const [guestOutboundRatio, setGuestOutboundRatio] = useState<"low" | "moderate" | "high">("low");
  const [guestChecksUsed, setGuestChecksUsed] = useState<number>(0);

  // HARO Responder
  const [haroJournalistName, setHaroJournalistName] = useState<string>("");
  const [haroPublication, setHaroPublication] = useState<string>("");
  const [haroQueryText, setHaroQueryText] = useState<string>("");
  const [haroCredential, setHaroCredential] = useState<string>(`Founder at ${brandLabel}`);
  const [freePrPacksUsed, setFreePrPacksUsed] = useState<number>(0);

  // Outreach CRM
  const [crmRows, setCrmRows] = useState<OffPageCrmRow[]>([]);
  const [newProspectDomain, setNewProspectDomain] = useState<string>("");
  const [newProspectUrl, setNewProspectUrl] = useState<string>("");
  const [newPitchType, setNewPitchType] = useState<string>("guest-post");

  const isFreeGated = billingEnforced && userTier === "free";

  useEffect(() => {
    if (!pickerOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [pickerOpen]);

  useEffect(() => {
    if (!connectedSiteUrl) return;
    const saved = readLocalAuditHistory<StudioOffPageSnapshotPayload>(
      "off-page",
      connectedSiteUrl,
      siteId,
    );
    if (saved.length > 0) {
      setHistory(saved);
      setTargetPageUrl(saved[0]!.pageUrl || connectedSiteUrl);
    } else if (selectableUrls.length > 0) {
      setTargetPageUrl(selectableUrls[0]!.url);
    } else {
      setTargetPageUrl(connectedSiteUrl);
    }
  }, [connectedSiteUrl, siteId, selectableUrls]);

  useEffect(() => {
    let cancelled = false;
    async function loadCrm() {
      if (!siteId) return;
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

  const filteredSitemapOptions = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    if (!q) return selectableUrls.slice(0, 120);
    return selectableUrls
      .filter(
        (u) =>
          u.url.toLowerCase().includes(q) || u.title.toLowerCase().includes(q),
      )
      .slice(0, 120);
  }, [selectableUrls, pickerSearch]);

  const persistSnapshot = useCallback(
    (next: Partial<StudioOffPageSnapshotPayload>, label: string) => {
      const mergedPayload: StudioOffPageSnapshotPayload = {
        auditedPlanTier: next.auditedPlanTier ?? (auditedPlanTier || currentPlanTier),
        authorityRows: next.authorityRows ?? authorityRows,
        linkability: next.linkability !== undefined ? next.linkability : linkability,
        opportunities: next.opportunities ?? opportunities,
        egoBaitTargets: next.egoBaitTargets ?? egoBaitTargets,
        prospectingQueries: next.prospectingQueries ?? prospectingQueries,
        verifiedBacklinks: next.verifiedBacklinks ?? verifiedBacklinks,
        anchorSummary:
          next.anchorSummary !== undefined ? next.anchorSummary : anchorSummary,
        prPack: next.prPack !== undefined ? next.prPack : prPack,
        competitors: next.competitors,
        wikidataEntity:
          next.wikidataEntity !== undefined ? next.wikidataEntity : wikidataEntity,
        unlinkedMentions:
          next.unlinkedMentions !== undefined ? next.unlinkedMentions : unlinkedMentions,
        entityFootprint:
          next.entityFootprint !== undefined ? next.entityFootprint : entityFootprint,
        liveRoundupAndCommunity:
          next.liveRoundupAndCommunity !== undefined
            ? next.liveRoundupAndCommunity
            : liveRoundupAndCommunity,
      };
      const computedScore =
        mergedPayload.linkability?.linkabilityScore ??
        Math.round(
          (mergedPayload.authorityRows.find((r) => r.isOwnSite)?.pageRankDecimal ?? 7) * 10,
        );

      const selectedTitle =
        mergedPayload.linkability?.pageTitle ||
        selectableUrls.find(
          (u) => normalizeHistoryUrl(u.url) === normalizeHistoryUrl(targetPageUrl),
        )?.title ||
        formatShortUrlPath(targetPageUrl || connectedSiteUrl);

      const saved = saveLocalAuditSnapshot<StudioOffPageSnapshotPayload>({
        pillar: "off-page",
        connectedSiteUrl,
        siteId,
        pageUrl: targetPageUrl || connectedSiteUrl,
        pageTitle: selectedTitle,
        overallScore: computedScore,
        pageType: label,
        auditedPlanTier: mergedPayload.auditedPlanTier,
        payload: mergedPayload,
      });
      setHistory(saved.history);
    },
    [
      auditedPlanTier,
      currentPlanTier,
      authorityRows,
      linkability,
      opportunities,
      egoBaitTargets,
      prospectingQueries,
      verifiedBacklinks,
      anchorSummary,
      prPack,
      wikidataEntity,
      unlinkedMentions,
      entityFootprint,
      liveRoundupAndCommunity,
      connectedSiteUrl,
      siteId,
      targetPageUrl,
      selectableUrls,
    ],
  );

  const runOffPageCampaign = async (forceRefresh = false) => {
    setApiError("");
    setViewMode("detail");
    setActiveView("opportunities");
    setLoadingMode("authority-baseline");
    try {
      const competitors = isFreeGated
        ? []
        : competitorInput
            .split(/[\n,]+/)
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 3);
      const res = await authorizedWebsiteFetch("/api/studio/off-page-v2", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "authority-baseline",
          connectedSiteUrl,
          targetPageUrl: targetPageUrl || connectedSiteUrl,
          siteName: brandLabel,
          niche,
          competitorDomains: competitors,
          forceRefresh,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        auditedPlanTier?: string;
        authority?: { rows?: DomainAuthorityBenchmarkRow[] };
        linkability?: PageLinkabilityAudit;
        opportunities?: PageBacklinkOpportunity[];
        egoBaitTargets?: EgoBaitCitationTarget[];
        prospectingQueries?: ProspectingOperatorItem[];
        wikidataEntity?: WikidataEntityResult | null;
        unlinkedMentions?: UnlinkedMentionsReport | null;
        entityFootprint?: BrandEntityFootprintReport | null;
        liveRoundupAndCommunity?: LiveRoundupAndCommunityReport | null;
        error?: string | { message?: string };
      };
      if (!res.ok || !json.ok) {
        invalidateStudioQuotaCache();
        const errText =
          typeof json?.error === "string" ? json.error : json?.error?.message;
        setApiError(errText || "Could not run Off-Page campaign.");
        return;
      }
      invalidateStudioQuotaCache();
      const rows = json.authority?.rows ?? [];
      const opps = json.opportunities ?? [];
      const ego = json.egoBaitTargets ?? [];
      const queries = json.prospectingQueries ?? [];
      const nextTier = json.auditedPlanTier || currentPlanTier;
      setAuditedPlanTier(nextTier);
      setAuthorityRows(rows);
      setLinkability(json.linkability ?? null);
      setOpportunities(opps);
      setEgoBaitTargets(ego);
      setProspectingQueries(queries);
      setWikidataEntity(json.wikidataEntity ?? null);
      setUnlinkedMentions(json.unlinkedMentions ?? null);
      setEntityFootprint(json.entityFootprint ?? null);
      setLiveRoundupAndCommunity(json.liveRoundupAndCommunity ?? null);
      persistSnapshot(
        {
          auditedPlanTier: nextTier,
          authorityRows: rows,
          linkability: json.linkability ?? null,
          opportunities: opps,
          egoBaitTargets: ego,
          prospectingQueries: queries,
          competitors,
          wikidataEntity: json.wikidataEntity ?? null,
          unlinkedMentions: json.unlinkedMentions ?? null,
          entityFootprint: json.entityFootprint ?? null,
          liveRoundupAndCommunity: json.liveRoundupAndCommunity ?? null,
        },
        `${opps.length} Backlink Plays`,
      );
    } catch {
      setApiError("Network error while analyzing page backlink opportunities.");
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
      const res = await authorizedWebsiteFetch("/api/studio/off-page-v2", {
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
        error?: string | { message?: string };
      };
      if (!res.ok || !json.ok || !json.verified) {
        invalidateStudioQuotaCache();
        const errText =
          typeof json?.error === "string" ? json.error : json?.error?.message;
        setApiError(errText || "Backlink verification failed.");
        return;
      }
      invalidateStudioQuotaCache();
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
      const res = await authorizedWebsiteFetch("/api/studio/off-page-v2", {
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
        error?: string | { message?: string };
      };
      if (!res.ok || !json.ok || !json.pack) {
        invalidateStudioQuotaCache();
        const errText =
          typeof json?.error === "string" ? json.error : json?.error?.message;
        setApiError(errText || "Could not generate PR & Outreach pack.");
        return;
      }
      invalidateStudioQuotaCache();
      setPrPack(json.pack);
      if (isFreeGated) setFreePrPacksUsed((n) => n + 1);
      persistSnapshot({ prPack: json.pack }, "PR & Outreach");
    } catch {
      setApiError("Network error while generating Digital PR & Outreach pack.");
    } finally {
      setLoadingMode("");
    }
  };

  const handleAddCrmRow = async (overrides?: {
    domain?: string;
    url?: string;
    pitchType?: string;
  }) => {
    const cleanDomain =
      normalizeApexHost(overrides?.domain ?? newProspectDomain) ||
      (overrides?.domain ?? newProspectDomain).trim();
    if (!cleanDomain) return;
    const optimistic: OffPageCrmRow = {
      id: `local-${Date.now()}`,
      prospect_domain: cleanDomain,
      prospect_url: (overrides?.url ?? newProspectUrl).trim(),
      target_page_url: targetPageUrl,
      pitch_type: overrides?.pitchType ?? newPitchType,
      status: "prospect",
      notes: "",
      updated_at: new Date().toISOString(),
    };
    setCrmRows((prev) => [optimistic, ...prev]);
    if (!overrides) {
      setNewProspectDomain("");
      setNewProspectUrl("");
    }

    try {
      const { browserAccounts } = await import("@/features/tools-workspace/supabase");
      const supabase = await browserAccounts();
      const { data } = (await supabase?.auth.getSession()) ?? {};
      const token = data?.session?.access_token;
      if (!token) return;
      const res = await fetch("/api/studio/cloud/outreach", {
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
      if (res.ok) {
        const json = (await res.json()) as { campaign?: { id?: string } };
        if (json.campaign?.id) {
          setCrmRows((prev) =>
            prev.map((r) => (r.id === optimistic.id ? { ...r, id: json.campaign!.id! } : r)),
          );
        }
      }
    } catch {
      // keep optimistic row
    }
  };

  const handleUpdateCrmStatus = async (
    id: string,
    status: OffPageCrmRow["status"],
  ) => {
    setCrmRows((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    if (id.startsWith("local-")) return;
    try {
      const { browserAccounts } = await import("@/features/tools-workspace/supabase");
      const supabase = await browserAccounts();
      const { data } = (await supabase?.auth.getSession()) ?? {};
      const token = data?.session?.access_token;
      if (!token) return;
      await fetch("/api/studio/cloud/outreach", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id, status }),
      });
    } catch {
      // ignore network error
    }
  };

  const handleOpenHistoryCard = (
    entry: StudioAuditHistoryEntry<StudioOffPageSnapshotPayload>,
  ) => {
    setApiError("");
    setTargetPageUrl(entry.pageUrl || connectedSiteUrl);
    setAuditedPlanTier(entry.auditedPlanTier || entry.payload.auditedPlanTier || "free");
    setAuthorityRows(entry.payload.authorityRows || []);
    setLinkability(entry.payload.linkability ?? null);
    setOpportunities(entry.payload.opportunities || []);
    setEgoBaitTargets(entry.payload.egoBaitTargets || []);
    setProspectingQueries(entry.payload.prospectingQueries || []);
    setVerifiedBacklinks(entry.payload.verifiedBacklinks || []);
    setAnchorSummary(entry.payload.anchorSummary || null);
    setPrPack(entry.payload.prPack || null);
    setWikidataEntity(entry.payload.wikidataEntity ?? null);
    setUnlinkedMentions(entry.payload.unlinkedMentions ?? null);
    setEntityFootprint(entry.payload.entityFootprint ?? null);
    setLiveRoundupAndCommunity(entry.payload.liveRoundupAndCommunity ?? null);
    if (entry.payload.competitors?.length) {
      setCompetitorInput(entry.payload.competitors.join(", "));
    }
    setActiveView("opportunities");
    setViewMode("detail");
  };

  const handleRemoveHistoryCard = (e: React.MouseEvent, pageUrl: string) => {
    e.stopPropagation();
    const remaining = deleteLocalAuditSnapshot<StudioOffPageSnapshotPayload>(
      "off-page",
      connectedSiteUrl,
      pageUrl,
      siteId,
    );
    setHistory(remaining);
  };

  const handleCopy = (key: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    }
  };

  const handleDownloadText = (filename: string, content: string, mime = "text/plain") => {
    if (typeof window === "undefined") return;
    const blob = new Blob([content], { type: `${mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 800);
  };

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

  const haroWordCount = useMemo(
    () => generatedHaroPitch.trim().split(/\s+/).filter(Boolean).length,
    [generatedHaroPitch],
  );

  const { visible: visibleHistory, lockedCount: lockedHistoryCount } = useMemo(
    () => partitionVisibleHistory(history, userTier, billingEnforced),
    [history, userTier, billingEnforced],
  );

  const crmPartition = useMemo(() => {
    if (!isFreeGated) return { visible: crmRows, lockedCount: 0 };
    return partitionVisibleAndLocked(crmRows, FREE_CRM_VISIBLE_ROWS);
  }, [crmRows, isFreeGated]);

  const defaultOperators = useMemo<ProspectingOperatorItem[]>(
    () => [
      {
        id: "unlinked-mentions",
        label: "Unlinked Brand Mentions",
        category: "mentions",
        query: `"${brandLabel}" -site:${apexHost || "yourdomain.com"}`,
        searchUrl: `https://www.google.com/search?q=${encodeURIComponent(`"${brandLabel}" -site:${apexHost || "yourdomain.com"}`)}`,
      },
      {
        id: "broken-resources",
        label: "Broken Resource Page Opportunities",
        category: "roundups",
        query: `"${niche}" (intitle:"resources" OR intitle:"best tools") -site:${apexHost || "yourdomain.com"}`,
        searchUrl: `https://www.google.com/search?q=${encodeURIComponent(`"${niche}" (intitle:"resources" OR intitle:"best tools") -site:${apexHost || "yourdomain.com"}`)}`,
      },
      {
        id: "guest-posts",
        label: "Niche Guest Post Targets",
        category: "guest-post",
        query: `"${niche}" ("write for us" OR "contribute" OR "guest author") -site:${apexHost || "yourdomain.com"}`,
        searchUrl: `https://www.google.com/search?q=${encodeURIComponent(`"${niche}" ("write for us" OR "contribute" OR "guest author") -site:${apexHost || "yourdomain.com"}`)}`,
      },
      {
        id: "ai-cited-comparisons",
        label: "AI-Cited Comparison Listicles",
        category: "comparisons",
        query: `"${niche}" ("vs" OR "alternatives" OR "top") 2026 -site:${apexHost || "yourdomain.com"}`,
        searchUrl: `https://www.google.com/search?q=${encodeURIComponent(`"${niche}" ("vs" OR "alternatives" OR "top") 2026 -site:${apexHost || "yourdomain.com"}`)}`,
      },
    ],
    [brandLabel, apexHost, niche],
  );

  const activeOperators =
    prospectingQueries.length > 0 ? prospectingQueries : defaultOperators;

  const navItems: Array<{
    id: OffPageSubView;
    label: string;
    icon: React.ComponentType<{ size?: string | number; className?: string }>;
    badge?: string;
  }> = [
    {
      id: "opportunities",
      label: "Backlink Opportunities",
      icon: Compass,
      badge: opportunities.length ? `${opportunities.length}` : undefined,
    },
    {
      id: "authority-gap",
      label: "Authority & Linkability",
      icon: Award,
      badge: linkability ? `${linkability.linkabilityScore}` : undefined,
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

  const guestVerdict: SemanticTone =
    guestQualityScore >= 75 ? "good" : guestQualityScore >= 50 ? "warn" : "poor";
  const guestStyles = semanticStyles(guestVerdict);

  return (
    <div
      data-testid="studio-offpage-v3-workspace"
      className="space-y-5 text-slate-900 dark:text-slate-100"
    >
      {/* =====================================================================
          VIEW 1: OFF-PAGE CAMPAIGNS LIST (UNIQUE OFF-PAGE AHREFS CARDS)
          ===================================================================== */}
      {viewMode === "list" ? (
        <>
          <section aria-label="Off-Page campaign selector">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void runOffPageCampaign(false);
              }}
              className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm dark:border-white/[0.1] dark:bg-[#181C24] lg:flex-row lg:items-stretch lg:divide-x lg:divide-slate-200 dark:lg:divide-white/[0.08]"
            >
              <div className="flex items-center gap-2 border-b border-slate-200 px-3.5 py-2.5 text-xs dark:border-white/[0.08] lg:border-b-0">
                <ShieldCheck size={14} className="shrink-0 text-emerald-500" />
                <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {apexHost || "Not connected"}
                </span>
              </div>

              <div
                ref={pickerRef}
                className="relative min-w-0 flex-1 border-b border-slate-200 dark:border-white/[0.08] lg:border-b-0"
              >
                <button
                  type="button"
                  aria-expanded={pickerOpen}
                  aria-haspopup="listbox"
                  onClick={() => setPickerOpen((open) => !open)}
                  className="flex h-11 w-full items-center justify-between gap-2 px-3.5 text-left text-xs font-medium text-slate-900 transition hover:bg-slate-50/70 focus:outline-none dark:text-white dark:hover:bg-white/[0.03]"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <Globe size={13} className="shrink-0 text-slate-400" />
                    <span className="truncate font-mono">
                      {targetPageUrl
                        ? formatShortUrlPath(targetPageUrl)
                        : "Select a page to find backlink opportunities…"}
                    </span>
                  </span>
                  <ChevronDown
                    size={14}
                    className={`shrink-0 text-slate-400 transition ${pickerOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {pickerOpen ? (
                  <div className="absolute left-0 right-0 z-40 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-white/15 dark:bg-[#181C24]">
                    <div className="relative border-b border-slate-200 p-2 dark:border-white/[0.08]">
                      <Search
                        size={13}
                        className="pointer-events-none absolute left-4 top-4 text-slate-400"
                      />
                      <input
                        type="text"
                        autoFocus
                        value={pickerSearch}
                        onChange={(e) => setPickerSearch(e.target.value)}
                        placeholder={`Filter ${selectableUrls.length} pages on ${apexHost}…`}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 focus:border-[#3B5BDB] focus:outline-none dark:border-white/10 dark:bg-[#14171D] dark:text-white"
                      />
                    </div>
                    <ul
                      role="listbox"
                      className="max-h-72 divide-y divide-slate-100 overflow-y-auto dark:divide-white/[0.05]"
                    >
                      {filteredSitemapOptions.map((opt) => (
                        <li key={opt.url}>
                          <button
                            type="button"
                            onClick={() => {
                              setTargetPageUrl(opt.url);
                              setPickerOpen(false);
                              setPickerSearch("");
                            }}
                            className="flex w-full flex-col px-3.5 py-2 text-left transition hover:bg-slate-50 dark:hover:bg-white/[0.04]"
                          >
                            <span className="truncate font-mono text-xs font-semibold">
                              {formatShortUrlPath(opt.url)}
                            </span>
                            {opt.title ? (
                              <span className="truncate text-[11px] text-slate-500">
                                {opt.title}
                              </span>
                            ) : null}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>

              <div className="border-b border-slate-200 dark:border-white/[0.08] lg:w-64 lg:border-b-0">
                <input
                  type="text"
                  value={competitorInput}
                  onChange={(e) => setCompetitorInput(e.target.value)}
                  placeholder="Competitors (optional)"
                  aria-label="Competitor domains"
                  className="h-11 w-full bg-transparent px-3.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
                />
              </div>

              <div className="p-1.5">
                <button
                  type="submit"
                  disabled={Boolean(loadingMode)}
                  className="inline-flex h-8 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#3B5BDB] px-5 text-xs font-semibold text-white transition hover:bg-[#364FC7] disabled:opacity-50 dark:bg-[#4F6BFF] dark:hover:bg-[#3B5BDB] lg:h-full"
                >
                  {loadingMode === "authority-baseline" ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Researching…</span>
                    </>
                  ) : (
                    <>
                      <Compass size={14} />
                      <span>Find Backlink Plays</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {apiError ? (
              <div className="mt-3">
                <StudioErrorAlert
                  code="UPSTREAM_UNAVAILABLE"
                  message={apiError}
                  retryable
                  onRetry={() => void runOffPageCampaign(true)}
                />
              </div>
            ) : null}
          </section>

          <section
            data-testid="offpage-history-list"
            aria-label="Off-Page Campaigns History"
            className="space-y-3"
          >
            <div className="flex items-center justify-between px-0.5">
              <div className="flex items-center gap-2">
                <History size={15} className="text-[#3B5BDB] dark:text-[#4F6BFF]" />
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Off-Page Backlink Campaigns ({history.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setViewMode("detail")}
                className="text-xs font-semibold text-[#3B5BDB] hover:underline dark:text-[#8BA3FF]"
              >
                Open 10-Tool Workbench →
              </button>
            </div>

            {visibleHistory.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-white/15 dark:bg-[#181C24]">
                <Compass size={24} className="mx-auto text-[#3B5BDB] dark:text-[#4F6BFF]" />
                <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                  Find Tailored Backlink &amp; Outreach Opportunities for Any Page
                </h3>
                <p className="mx-auto mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                  Pick any blog post, service page, or homepage above and click{" "}
                  <strong>Find Backlink Plays</strong>. We analyze the page, score its
                  linkability, extract warm cited-source outreach leads, and generate
                  ready-to-send outreach emails.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {visibleHistory.map((item) => {
                  const p = item.payload;
                  const linkScore = p.linkability?.linkabilityScore ?? null;
                  const oppCount = p.opportunities?.length ?? 0;
                  const egoCount = p.egoBaitTargets?.length ?? 0;
                  const liveLinks = p.verifiedBacklinks?.filter((b) => b.isLive).length ?? 0;
                  const totalLinks = p.verifiedBacklinks?.length ?? 0;
                  const ownRow = p.authorityRows?.find((r) => r.isOwnSite);

                  return (
                    <article
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleOpenHistoryCard(item)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleOpenHistoryCard(item);
                        }
                      }}
                      className="group cursor-pointer rounded-xl border border-slate-200 bg-white shadow-sm transition hover:border-[#3B5BDB]/60 dark:border-white/[0.1] dark:bg-[#181C24] dark:hover:border-[#4F6BFF]/60"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="truncate text-sm font-semibold tracking-tight text-slate-900 group-hover:text-[#3B5BDB] dark:text-white dark:group-hover:text-[#8BA3FF]">
                              {item.pageTitle || formatShortUrlPath(item.pageUrl)}
                            </h3>
                            <span className="rounded-md border border-[#3B5BDB]/25 bg-[#3B5BDB]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#3B5BDB] dark:border-[#4F6BFF]/35 dark:bg-[#4F6BFF]/15 dark:text-[#8BA3FF]">
                              {oppCount > 0 ? `${oppCount} Backlink Plays` : item.pageType || "Off-Page"}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate font-mono text-[11px] text-slate-500">
                            {item.pageUrl}
                          </p>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                            <Clock size={11} />
                            {formatRelativeAuditTime(item.auditedAtIso)}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition group-hover:border-[#3B5BDB] group-hover:text-[#3B5BDB] dark:border-white/10 dark:bg-[#14171D] dark:text-slate-200">
                            <span>Open Campaign</span>
                            <ArrowRight size={12} />
                          </span>
                          <button
                            type="button"
                            aria-label={`Remove ${formatShortUrlPath(item.pageUrl)}`}
                            onClick={(e) => handleRemoveHistoryCard(e, item.pageUrl)}
                            className="rounded-md p-1.5 text-slate-400 opacity-0 transition hover:bg-rose-500/10 hover:text-rose-500 group-hover:opacity-100"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 divide-y divide-slate-200 sm:grid-cols-3 lg:grid-cols-6 lg:divide-x lg:divide-y-0 dark:divide-white/[0.08]">
                        <div className="px-4 py-3.5">
                          <p className="text-[11px] font-medium text-slate-500">
                            Page Linkability
                          </p>
                          <p className="mt-1.5 text-xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                            {linkScore !== null ? linkScore : "—"}
                            <span className="text-xs font-normal text-slate-400">/100</span>
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {p.linkability ? `${p.linkability.wordCount.toLocaleString()} words` : "Click Refresh"}
                          </p>
                        </div>

                        <div className="px-4 py-3.5">
                          <p className="text-[11px] font-medium text-slate-500">
                            Backlink Plays
                          </p>
                          <p className="mt-1.5 text-lg font-bold tabular-nums text-[#3B5BDB] dark:text-[#8BA3FF]">
                            {oppCount}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            page-specific pitches
                          </p>
                        </div>

                        <div className="px-4 py-3.5">
                          <p className="text-[11px] font-medium text-slate-500">
                            Warm Cited Leads
                          </p>
                          <p className="mt-1.5 text-lg font-bold tabular-nums">
                            {egoCount}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            external sites linked
                          </p>
                        </div>

                        <div className="px-4 py-3.5">
                          <p className="text-[11px] font-medium text-slate-500">
                            Verified Backlinks
                          </p>
                          <p className="mt-1.5 text-lg font-bold tabular-nums">
                            {liveLinks}
                            <span className="text-xs font-normal text-slate-400">/{totalLinks}</span>
                          </p>
                          <p className="text-[11px] text-slate-500">
                            GSC / manual check
                          </p>
                        </div>

                        <div className="px-4 py-3.5">
                          <p className="text-[11px] font-medium text-slate-500">
                            Open PageRank
                          </p>
                          <p className="mt-1.5 text-lg font-bold tabular-nums">
                            {ownRow?.pageRankDecimal !== null &&
                            ownRow?.pageRankDecimal !== undefined
                              ? `${ownRow.pageRankDecimal}/10`
                              : "Optional"}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {ownRow?.globalRank ? `Rank #${ownRow.globalRank}` : "API key optional"}
                          </p>
                        </div>

                        <div className="px-4 py-3.5">
                          <p className="text-[11px] font-medium text-slate-500">
                            Outreach CRM
                          </p>
                          <p className="mt-1.5 text-lg font-bold tabular-nums">
                            {crmRows.length}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            active prospects
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {lockedHistoryCount > 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Lock size={13} />+{lockedHistoryCount} older Off-Page snapshots
                  locked on Free plan
                </span>
                <a
                  href="/pricing"
                  className="rounded-md bg-amber-500 px-3 py-1 text-[11px] font-semibold text-slate-950"
                >
                  Upgrade to Pro
                </a>
              </div>
            ) : null}
          </section>
        </>
      ) : (
        /* =====================================================================
           VIEW 2: FULL OFF-PAGE COMMAND CENTER + SHIMMER PIPELINE LOADING
           ===================================================================== */
        <div data-testid="offpage-detail-view" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-white/[0.08] dark:bg-[#181C24]">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/10 dark:bg-[#14171D] dark:text-slate-200"
              >
                <ArrowLeft size={13} />
                <span>All Campaigns ({history.length})</span>
              </button>

              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                  {linkability?.pageTitle || `${brandLabel} · Off-Page Campaign`}
                </p>
                <a
                  href={targetPageUrl || connectedSiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex max-w-full items-center gap-1 truncate font-mono text-[11px] text-slate-500 hover:text-[#3B5BDB]"
                >
                  <span className="truncate">{targetPageUrl || connectedSiteUrl}</span>
                  <ArrowUpRight size={10} className="shrink-0" />
                </a>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  handleDownloadText(
                    `offpage-campaign-${apexHost || "site"}.json`,
                    JSON.stringify(
                      {
                        targetPageUrl,
                        linkability,
                        opportunities,
                        egoBaitTargets,
                        authorityRows,
                        verifiedBacklinks,
                        prPack,
                        crmRows,
                      },
                      null,
                      2,
                    ),
                    "application/json",
                  )
                }
                className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#3B5BDB] dark:border-white/10 dark:bg-[#14171D] dark:text-slate-200 sm:inline-flex"
              >
                <Download size={12} />
                <span>Export JSON</span>
              </button>
              <button
                type="button"
                disabled={Boolean(loadingMode)}
                onClick={() => void runOffPageCampaign(true)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#3B5BDB] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#364FC7] disabled:opacity-50 dark:bg-[#4F6BFF]"
              >
                <RefreshCw
                  size={12}
                  className={loadingMode === "authority-baseline" ? "animate-spin" : ""}
                />
                <span>Re-Audit Live</span>
              </button>
            </div>
          </div>

          {apiError ? (
            <StudioErrorAlert
              code="UPSTREAM_UNAVAILABLE"
              message={apiError}
              retryable
              onRetry={() => void runOffPageCampaign(true)}
            />
          ) : null}

          {!proOffPageLocked &&
          !loadingMode &&
          auditedPlanTier &&
          (auditedPlanTier === "free" || auditedPlanTier === "starter") ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-500/30 bg-indigo-500/[0.08] px-4 py-3 text-xs">
              <div className="flex items-center gap-2.5 text-indigo-900 dark:text-indigo-200">
                <Sparkles size={15} className="shrink-0 text-indigo-500" />
                <span>
                  This snapshot was audited on your previous{" "}
                  <strong className="uppercase">{auditedPlanTier}</strong> plan. Re-run live to unlock{" "}
                  <strong>Unlinked Brand Mentions</strong>,{" "}
                  <strong>AI Entity Trust Score</strong>, and{" "}
                  <strong>Live Roundup &amp; Reddit Prospects</strong>.
                </span>
              </div>
              <button
                type="button"
                onClick={() => void runOffPageCampaign(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
              >
                <RefreshCw size={12} />
                <span>Re-Analyze with Pro</span>
              </button>
            </div>
          ) : null}

          {/* RICH SHIMMER & STEP-BY-STEP PIPELINE LOADING STATE */}
          {loadingMode ? (
            <StudioPipelineProgressCard
              title={
                loadingMode === "verify-backlinks"
                  ? "Verifying Live Backlinks & Anchor Diversity"
                  : loadingMode === "pr-outreach"
                    ? "Generating Digital PR Assets & Personalized Outreach Pack"
                    : "Researching Page-Specific Backlink & Outreach Opportunities"
              }
              subtitle={`Target: ${formatShortUrlPath(targetPageUrl || connectedSiteUrl)}`}
              steps={OFFPAGE_PIPELINE_STEPS}
              skeletonRows={5}
            />
          ) : (
            <div className="grid gap-5 lg:grid-cols-12">
              <aside aria-label="Off-Page SEO sections" className="lg:col-span-3">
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
                            ? "bg-[#3B5BDB] text-white shadow-sm dark:bg-[#4F6BFF]"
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
                {/* =============================================================
                    VIEW 1 (DEFAULT): PAGE-SPECIFIC BACKLINK & OUTREACH PLAYS!
                    ============================================================= */}
                {activeView === "opportunities" ? (
                  <div className="space-y-5">
                    {/* Page Linkability Summary Banner */}
                    {linkability ? (
                      <section
                        className={`rounded-xl border p-5 ${
                          semanticStyles(
                            linkability.linkabilityScore >= 75
                              ? "good"
                              : linkability.linkabilityScore >= 55
                                ? "warn"
                                : "poor",
                          ).card
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                              Page Linkability Readiness ({linkability.pageType})
                            </p>
                            <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                              {linkability.pageTitle}
                            </h3>
                            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                              {linkability.strengths.slice(0, 3).join(" · ")}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-extrabold tabular-nums">
                              {linkability.linkabilityScore}
                              <span className="text-xs font-normal text-slate-400">/100</span>
                            </p>
                            <span className="text-[11px] font-semibold text-slate-500">
                              Link-Worthy Score
                            </span>
                          </div>
                        </div>
                        {linkability.missingLinkHooks.length > 0 ? (
                          <p className="mt-3 rounded-lg border border-amber-500/25 bg-white/70 px-3 py-2 text-xs text-slate-700 dark:bg-[#14171D]/70 dark:text-slate-300">
                            <strong>Before pitching:</strong> {linkability.missingLinkHooks[0]}
                          </p>
                        ) : null}
                      </section>
                    ) : null}

                    {/* Page-Specific Backlink Opportunities */}
                    <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                            Tailored Backlink &amp; Outreach Plays ({opportunities.length})
                          </h3>
                          <p className="text-xs text-slate-500">
                            Specific publisher archetypes, live Google discovery queries, and ready-to-send emails built for this exact URL.
                          </p>
                        </div>
                      </div>

                      {opportunities.length === 0 ? (
                        <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-white/15">
                          <p className="text-xs text-slate-500">
                            Click <strong>Re-Audit Live</strong> above to analyze this page and generate tailored backlink &amp; outreach plays.
                          </p>
                        </div>
                      ) : (
                        <div className="mt-4 space-y-4">
                          {opportunities.map((opp, idx) => (
                            <div
                              key={`${opp.strategy}-${idx}`}
                              className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-white/[0.08] dark:bg-[#14171D]/80"
                            >
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="rounded bg-[#3B5BDB]/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#3B5BDB] dark:text-[#8BA3FF]">
                                      {opp.strategy}
                                    </span>
                                    <span
                                      className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                                        opp.difficulty === "Easy"
                                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                          : opp.difficulty === "Medium"
                                            ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                            : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                                      }`}
                                    >
                                      {opp.difficulty} Win
                                    </span>
                                  </div>
                                  <h4 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                                    {opp.targetSiteType}
                                  </h4>
                                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                                    {opp.whyTheyWillLink}
                                  </p>
                                  <p className="mt-1.5 text-[11px] text-slate-500">
                                    Recommended Anchor:{" "}
                                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                                      &ldquo;{opp.recommendedAnchor}&rdquo;
                                    </span>
                                  </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                  <a
                                    href={opp.searchUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 rounded-lg bg-[#3B5BDB] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#364FC7] dark:bg-[#4F6BFF]"
                                  >
                                    <span>Find Live Sites</span>
                                    <ExternalLink size={11} />
                                  </a>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      void handleAddCrmRow({
                                        domain: opp.targetSiteType.slice(0, 60),
                                        url: opp.searchUrl,
                                        pitchType: opp.strategy.toLowerCase(),
                                      });
                                      setActiveView("outreach-crm");
                                    }}
                                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300"
                                  >
                                    <Plus size={11} />
                                    Save to CRM
                                  </button>
                                </div>
                              </div>

                              {/* Ready-to-Send Personalized Email Box */}
                              <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3.5 text-xs dark:border-white/[0.08] dark:bg-[#181C24]">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-semibold text-[#3B5BDB] dark:text-[#8BA3FF]">
                                    Subject: {opp.outreachSubject}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopy(
                                        `opp-email-${idx}`,
                                        `Subject: ${opp.outreachSubject}\n\n${opp.outreachEmail}`,
                                      )
                                    }
                                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-semibold hover:border-[#3B5BDB] dark:border-white/10"
                                  >
                                    {copiedKey === `opp-email-${idx}` ? (
                                      <Check size={11} className="text-emerald-500" />
                                    ) : (
                                      <Copy size={11} />
                                    )}
                                    {copiedKey === `opp-email-${idx}` ? "Copied" : "Copy Email"}
                                  </button>
                                </div>
                                <pre className="mt-2 whitespace-pre-wrap font-sans text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                                  {opp.outreachEmail}
                                </pre>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>

                    {/* Warm Ego-Bait Cited Source Outreach */}
                    {egoBaitTargets.length > 0 ? (
                      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                        <div className="border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                            Warm Outreach: External Sites You Already Cited ({egoBaitTargets.length})
                          </h3>
                          <p className="text-xs text-slate-500">
                            Easiest white-hat relationship starter—notify sites you already linked to on this page.
                          </p>
                        </div>
                        <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                          {egoBaitTargets.map((target, idx) => (
                            <div
                              key={target.domain}
                              className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-xs"
                            >
                              <div className="min-w-0 flex-1">
                                <p className="font-semibold text-slate-900 dark:text-white">
                                  {target.domain}
                                </p>
                                <p className="truncate font-mono text-[11px] text-slate-500">
                                  Cited: {target.citedUrl}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopy(
                                      `ego-${idx}`,
                                      `Subject: ${target.outreachSubject}\n\n${target.outreachEmail}`,
                                    )
                                  }
                                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold hover:border-[#3B5BDB] dark:border-white/10"
                                >
                                  {copiedKey === `ego-${idx}` ? (
                                    <Check size={11} className="text-emerald-500" />
                                  ) : (
                                    <Copy size={11} />
                                  )}
                                  Copy Warm Email
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    void handleAddCrmRow({
                                      domain: target.domain,
                                      url: target.citedUrl,
                                      pitchType: "ego-bait-citation",
                                    });
                                    setActiveView("outreach-crm");
                                  }}
                                  className="rounded-md bg-[#3B5BDB]/10 px-2.5 py-1 text-[11px] font-semibold text-[#3B5BDB] dark:text-[#8BA3FF]"
                                >
                                  + CRM
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    ) : null}

                    {/* V4 CARD 1: 2026 AI BRAND ENTITY & CITATION FOOTPRINT + SAMEAS JSON-LD */}
                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                              2026 AI Brand Entity &amp; Citation Footprint
                            </h3>
                            {entityFootprint ? (
                              <span
                                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                  semanticStyles(
                                    entityFootprint.entityTrustScore >= 70
                                      ? "good"
                                      : entityFootprint.entityTrustScore >= 40
                                        ? "warn"
                                        : "poor",
                                  ).badge
                                }`}
                              >
                                Entity Trust: {entityFootprint.entityTrustScore}/100 ({entityFootprint.foundCount}/{entityFootprint.totalSurfaces})
                              </span>
                            ) : null}
                          </div>
                          <p className="text-xs text-slate-500">
                            Corroborated third-party profiles that Google Knowledge Graph, ChatGPT &amp; Perplexity use to verify brand authority.
                          </p>
                        </div>
                        {entityFootprint?.sameAsJsonLd ? (
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy("entity-sameas-jsonld", entityFootprint.sameAsJsonLd)
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-500/15 dark:text-indigo-300"
                          >
                            {copiedKey === "entity-sameas-jsonld" ? (
                              <Check size={12} className="text-emerald-500" />
                            ) : (
                              <Copy size={12} />
                            )}
                            <span>
                              {copiedKey === "entity-sameas-jsonld"
                                ? "Copied sameAs JSON-LD"
                                : "Copy Organization sameAs JSON-LD"}
                            </span>
                          </button>
                        ) : null}
                      </div>

                      <div className="p-5 space-y-3">
                        {/* Always-visible $0 Wikidata Knowledge Graph row (All Plans) */}
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs dark:border-white/[0.08] dark:bg-[#14171D]">
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 dark:text-white">
                              Wikidata Knowledge Graph (Free Live Check)
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {wikidataEntity?.found
                                ? `Verified Entity ${wikidataEntity.qid}${wikidataEntity.description ? ` — ${wikidataEntity.description}` : ""}`
                                : "No canonical Wikidata Q-ID detected yet for this brand name."}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                wikidataEntity?.found
                                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                  : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                              }`}
                            >
                              {wikidataEntity?.found ? `Found (${wikidataEntity.qid})` : "Not Found"}
                            </span>
                            {wikidataEntity?.url ? (
                              <a
                                href={wikidataEntity.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3B5BDB] hover:underline dark:text-[#8BA3FF]"
                              >
                                View <ExternalLink size={11} />
                              </a>
                            ) : null}
                          </div>
                        </div>

                        {proOffPageLocked ? (
                          <StudioUpgradeBlurOverlay
                            title="Unlock Full 6-Surface AI Entity Audit & sameAs Schema"
                            description="Pro plans scan LinkedIn, YouTube, Trustpilot/G2, GitHub/Crunchbase, and Reddit live to score your AI Entity Trust (0-100) and auto-generate copy-paste Organization sameAs JSON-LD."
                            ctaLabel="Upgrade to Pro"
                          >
                            <div className="grid gap-2.5 sm:grid-cols-2">
                              {[
                                "LinkedIn Company Profile",
                                "YouTube Brand Channel",
                                "Trustpilot / G2 Reviews",
                                "GitHub / Crunchbase Entity",
                              ].map((label) => (
                                <div
                                  key={label}
                                  className="rounded-lg border border-slate-200 p-3 text-xs dark:border-white/10"
                                >
                                  <p className="font-semibold">{label}</p>
                                  <p className="mt-1 text-[11px] text-slate-500">
                                    Live profile verification &amp; AI citation signal
                                  </p>
                                </div>
                              ))}
                            </div>
                          </StudioUpgradeBlurOverlay>
                        ) : entityFootprint ? (
                          <div className="grid gap-2.5 sm:grid-cols-2">
                            {entityFootprint.surfaces
                              .filter((s) => s.id !== "wikidata")
                              .map((surface) => (
                                <div
                                  key={surface.id}
                                  className={`rounded-lg border p-3 text-xs ${
                                    surface.found
                                      ? "border-emerald-500/25 bg-emerald-500/[0.04]"
                                      : "border-slate-200 bg-slate-50/50 dark:border-white/[0.08] dark:bg-[#14171D]"
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-slate-900 dark:text-white">
                                      {surface.label}
                                    </span>
                                    <span
                                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                        surface.found
                                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                          : "bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300"
                                      }`}
                                    >
                                      {surface.found ? "Verified" : "Missing"}
                                    </span>
                                  </div>
                                  <p className="mt-1 text-[11px] text-slate-500">
                                    {surface.found
                                      ? surface.snippet || surface.category
                                      : surface.actionTip}
                                  </p>
                                  {surface.profileUrl ? (
                                    <a
                                      href={surface.profileUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="mt-1.5 inline-flex items-center gap-1 truncate font-mono text-[10px] text-[#3B5BDB] hover:underline dark:text-[#8BA3FF]"
                                    >
                                      <span className="truncate max-w-[240px]">
                                        {surface.profileUrl}
                                      </span>
                                      <ExternalLink size={10} />
                                    </a>
                                  ) : null}
                                </div>
                              ))}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-500">
                            Click <strong>Re-Audit Live</strong> above to scan corroborated entity profiles across LinkedIn, YouTube, Trustpilot/G2, GitHub/Crunchbase, and Reddit.
                          </p>
                        )}
                      </div>
                    </section>

                    {/* V4 CARD 2: LIVE UNLINKED BRAND MENTIONS SCANNER */}
                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                              Live Unlinked Brand Mentions
                            </h3>
                            {unlinkedMentions ? (
                              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                                {unlinkedMentions.unlinkedCount} Confirmed Unlinked
                              </span>
                            ) : null}
                          </div>
                          <p className="text-xs text-slate-500">
                            Highest-ROI white-hat backlinks: live third-party pages mentioning your brand without linking back yet.
                          </p>
                        </div>
                      </div>

                      <div className="p-5">
                        {proOffPageLocked ? (
                          <StudioUpgradeBlurOverlay
                            title="Unlock Live Unlinked Brand Mention Reclamation"
                            description="Pro plans scan Google for external pages mentioning your brand, verify live HTML to confirm missing links, and write 1-click reclamation emails."
                            ctaLabel="Upgrade to Pro"
                          >
                            <div className="space-y-2.5">
                              {[1, 2].map((n) => (
                                <div
                                  key={n}
                                  className="rounded-lg border border-slate-200 p-3 text-xs dark:border-white/10"
                                >
                                  <p className="font-semibold">
                                    External Publisher Mention #{n} — No backlink detected
                                  </p>
                                  <p className="mt-1 text-[11px] text-slate-500">
                                    1-click personalized link reclamation email &amp; CRM handoff
                                  </p>
                                </div>
                              ))}
                            </div>
                          </StudioUpgradeBlurOverlay>
                        ) : unlinkedMentions && unlinkedMentions.items.length > 0 ? (
                          <div className="space-y-3">
                            {unlinkedMentions.items.map((item, idx) => (
                              <div
                                key={item.url}
                                className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5 text-xs dark:border-white/[0.08] dark:bg-[#14171D]"
                              >
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                  <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <a
                                        href={item.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="font-semibold text-slate-900 hover:text-[#3B5BDB] dark:text-white dark:hover:text-[#8BA3FF]"
                                      >
                                        {item.title}
                                      </a>
                                      <span
                                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                          item.verificationStatus === "unlinked-confirmed"
                                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                            : item.verificationStatus === "already-linked"
                                              ? "bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300"
                                              : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                        }`}
                                      >
                                        {item.verificationStatus === "unlinked-confirmed"
                                          ? "No Link Detected"
                                          : item.verificationStatus === "already-linked"
                                            ? `Already Linked (${item.existingRelType || "live"})`
                                            : "Verify Manually"}
                                      </span>
                                    </div>
                                    <p className="mt-1 truncate font-mono text-[10px] text-slate-500">
                                      {item.url}
                                    </p>
                                    {item.snippet ? (
                                      <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                                        {item.snippet}
                                      </p>
                                    ) : null}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleCopy(
                                          `mention-email-${idx}`,
                                          `Subject: ${item.outreachSubject}\n\n${item.outreachEmail}`,
                                        )
                                      }
                                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold hover:border-[#3B5BDB] dark:border-white/10 dark:bg-[#181C24]"
                                    >
                                      {copiedKey === `mention-email-${idx}` ? (
                                        <Check size={11} className="text-emerald-500" />
                                      ) : (
                                        <Copy size={11} />
                                      )}
                                      <span>
                                        {copiedKey === `mention-email-${idx}`
                                          ? "Copied"
                                          : "Copy Reclamation Email"}
                                      </span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        void handleAddCrmRow({
                                          domain: item.domain,
                                          url: item.url,
                                          pitchType: "unlinked-mention",
                                        });
                                        setActiveView("outreach-crm");
                                      }}
                                      className="rounded-md bg-[#3B5BDB]/10 px-2.5 py-1 text-[11px] font-semibold text-[#3B5BDB] dark:text-[#8BA3FF]"
                                    >
                                      + CRM
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-500">
                            No external brand mentions found yet for <strong>{brandLabel}</strong>, or click <strong>Re-Audit Live</strong> to run a fresh scan.
                          </p>
                        )}
                      </div>
                    </section>

                    {/* V4 CARD 3: LIVE COMPETITOR ROUNDUP & REDDIT OPPORTUNITIES */}
                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                      <div className="border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          Live Competitor Roundups &amp; Reddit Opportunities
                        </h3>
                        <p className="text-xs text-slate-500">
                          Real live &quot;Best Of&quot; listicles to pitch and active Reddit threads where authentic participation builds AI search citations.
                        </p>
                      </div>

                      <div className="p-5">
                        {proOffPageLocked ? (
                          <StudioUpgradeBlurOverlay
                            title="Unlock Live Roundup & Reddit Discovery"
                            description="Pro plans surface real live competitor roundups and active Reddit threads in your niche with ready-to-copy pitch and contribution templates."
                            ctaLabel="Upgrade to Pro"
                          >
                            <div className="grid gap-3 md:grid-cols-2">
                              <div className="rounded-lg border border-slate-200 p-3 text-xs dark:border-white/10">
                                <p className="font-semibold">Live &quot;Best Of&quot; Listicles (5)</p>
                                <p className="mt-1 text-[11px] text-slate-500">
                                  Direct editorial URLs + tailored inclusion pitch
                                </p>
                              </div>
                              <div className="rounded-lg border border-slate-200 p-3 text-xs dark:border-white/10">
                                <p className="font-semibold">Active Reddit Discussions (5)</p>
                                <p className="mt-1 text-[11px] text-slate-500">
                                  High-intent threads + non-spammy value-first reply
                                </p>
                              </div>
                            </div>
                          </StudioUpgradeBlurOverlay>
                        ) : liveRoundupAndCommunity &&
                          (liveRoundupAndCommunity.roundups.length > 0 ||
                            liveRoundupAndCommunity.communityThreads.length > 0) ? (
                          <div className="grid gap-4 lg:grid-cols-2">
                            {/* Roundups column */}
                            <div className="space-y-2.5">
                              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Live Roundup &amp; Listicle Targets ({liveRoundupAndCommunity.roundups.length})
                              </p>
                              {liveRoundupAndCommunity.roundups.length === 0 ? (
                                <p className="text-xs text-slate-500">No live roundups found for this query.</p>
                              ) : (
                                liveRoundupAndCommunity.roundups.map((r, idx) => (
                                  <div
                                    key={r.url}
                                    className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 text-xs dark:border-white/[0.08] dark:bg-[#14171D]"
                                  >
                                    <a
                                      href={r.url}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="font-semibold text-slate-900 hover:text-[#3B5BDB] dark:text-white dark:hover:text-[#8BA3FF]"
                                    >
                                      {r.title}
                                    </a>
                                    <p className="mt-0.5 truncate font-mono text-[10px] text-slate-500">
                                      {r.domain}
                                    </p>
                                    <div className="mt-2 flex items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleCopy(
                                            `roundup-pitch-${idx}`,
                                            `Subject: ${r.pitchSubject}\n\n${r.pitchEmail}`,
                                          )
                                        }
                                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold hover:border-[#3B5BDB] dark:border-white/10 dark:bg-[#181C24]"
                                      >
                                        {copiedKey === `roundup-pitch-${idx}` ? (
                                          <Check size={11} className="text-emerald-500" />
                                        ) : (
                                          <Copy size={11} />
                                        )}
                                        <span>
                                          {copiedKey === `roundup-pitch-${idx}`
                                            ? "Copied"
                                            : "Copy Pitch"}
                                        </span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          void handleAddCrmRow({
                                            domain: r.domain,
                                            url: r.url,
                                            pitchType: "roundup-listicle",
                                          });
                                          setActiveView("outreach-crm");
                                        }}
                                        className="rounded-md bg-[#3B5BDB]/10 px-2 py-1 text-[11px] font-semibold text-[#3B5BDB] dark:text-[#8BA3FF]"
                                      >
                                        + CRM
                                      </button>
                                    </div>
                                  </div>
                                ))
                              )}
                            </div>

                            {/* Reddit column */}
                            <div className="space-y-2.5">
                              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Active Reddit &amp; Community Threads ({liveRoundupAndCommunity.communityThreads.length})
                              </p>
                              {liveRoundupAndCommunity.communityThreads.length === 0 ? (
                                <p className="text-xs text-slate-500">No active Reddit threads found for this niche.</p>
                              ) : (
                                liveRoundupAndCommunity.communityThreads.map((t, idx) => (
                                  <div
                                    key={t.url}
                                    className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 text-xs dark:border-white/[0.08] dark:bg-[#14171D]"
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="rounded bg-orange-500/15 px-1.5 py-0.5 text-[10px] font-bold text-orange-700 dark:text-orange-300">
                                        {t.community}
                                      </span>
                                      <a
                                        href={t.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#3B5BDB] hover:underline dark:text-[#8BA3FF]"
                                      >
                                        Open Thread <ExternalLink size={10} />
                                      </a>
                                    </div>
                                    <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                                      {t.title}
                                    </p>
                                    <button
                                      type="button"
                                      onClick={() => handleCopy(`reddit-reply-${idx}`, t.replyTemplate)}
                                      className="mt-2 inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold hover:border-[#3B5BDB] dark:border-white/10 dark:bg-[#181C24]"
                                    >
                                      {copiedKey === `reddit-reply-${idx}` ? (
                                        <Check size={11} className="text-emerald-500" />
                                      ) : (
                                        <Copy size={11} />
                                      )}
                                      <span>
                                        {copiedKey === `reddit-reply-${idx}`
                                          ? "Copied"
                                          : "Copy Value-First Reply"}
                                      </span>
                                    </button>
                                  </div>
                                ))
                              )}
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs text-slate-500">
                            Click <strong>Re-Audit Live</strong> above to discover live competitor roundups and active Reddit threads for your niche.
                          </p>
                        )}
                      </div>
                    </section>
                  </div>
                ) : null}

                {/* VIEW 2: AUTHORITY & COMPETITOR GAP */}
                {activeView === "authority-gap" ? (
                  <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                    <div className="border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                      <h3 className="text-sm font-bold">
                        Open PageRank Authority Benchmark &amp; Competitor Gap
                      </h3>
                      <p className="text-xs text-slate-500">
                        Verified 0–10 Open PageRank domain comparison (configure OPEN_PAGERANK_API_KEY in Cloudflare Workers for live 0–10 domain scores).
                      </p>
                    </div>
                    {authorityRows.length === 0 ? (
                      <div className="p-8 text-center text-xs text-slate-500">
                        Click Re-Audit Live above to benchmark {apexHost}.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[540px] divide-y divide-slate-200 text-left text-xs dark:divide-white/[0.06]">
                          <thead className="bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:bg-[#14171D]">
                            <tr>
                              <th className="px-5 py-2.5">Domain</th>
                              <th className="px-4 py-2.5">Open PageRank</th>
                              <th className="px-4 py-2.5">Strength Scale</th>
                              <th className="px-5 py-2.5 text-right">Global Rank</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-white/[0.05]">
                            {authorityRows.map((row) => (
                              <tr key={row.domain}>
                                <td className="px-5 py-3.5 font-semibold">
                                  {row.domain}
                                  {row.isOwnSite ? (
                                    <span className="ml-2 rounded bg-[#3B5BDB]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#3B5BDB] dark:text-[#8BA3FF]">
                                      Your Site
                                    </span>
                                  ) : null}
                                </td>
                                <td className="px-4 py-3.5 font-mono font-bold">
                                  {row.pageRankDecimal !== null
                                    ? `${row.pageRankDecimal} / 10`
                                    : "N/A"}
                                </td>
                                <td className="w-48 px-4 py-3.5">
                                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                                    <div
                                      className="h-full rounded-full bg-[#3B5BDB] dark:bg-[#4F6BFF]"
                                      style={{
                                        width: `${row.pageRankDecimal !== null ? Math.min(100, row.pageRankDecimal * 10) : 0}%`,
                                      }}
                                    />
                                  </div>
                                </td>
                                <td className="px-5 py-3.5 text-right font-mono text-[11px] text-slate-500">
                                  {row.globalRank ? `#${row.globalRank}` : "—"}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                    {isFreeGated ? (
                      <div className="border-t border-slate-200 p-5 dark:border-white/[0.08]">
                        <StudioUpgradeBlurOverlay
                          title="Unlock 3-Competitor Backlink Gap Benchmarking"
                          description="Compare your domain authority and overlapping link opportunities side-by-side against up to 3 competitors."
                          badgeText="Pro"
                        />
                      </div>
                    ) : null}
                  </section>
                ) : null}

                {/* VIEW 3: BACKLINKS, ANCHORS & DISAVOW */}
                {activeView === "backlinks-disavow" ? (
                  <div className="space-y-5">
                    {anchorSummary ? (
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {[
                          {
                            label: "Live Backlinks",
                            val: String(anchorSummary.totalLive),
                            sub: `${verifiedBacklinks.length} checked`,
                            tone: (anchorSummary.totalLive > 0 ? "good" : "warn") as SemanticTone,
                          },
                          {
                            label: "Dofollow Links",
                            val: String(anchorSummary.dofollowCount),
                            sub: `${anchorSummary.nofollowCount} nofollow/other`,
                            tone: (anchorSummary.dofollowCount > 0 ? "good" : "neutral") as SemanticTone,
                          },
                          {
                            label: "Branded & Descriptive",
                            val: String(anchorSummary.brandedCount + anchorSummary.descriptiveCount),
                            sub: `${anchorSummary.brandedCount}B · ${anchorSummary.descriptiveCount}D`,
                            tone: "good" as SemanticTone,
                          },
                          {
                            label: "Generic Anchors",
                            val: String(anchorSummary.genericCount),
                            sub: anchorSummary.genericCount > 3 ? "Diversify anchors" : "Healthy ratio",
                            tone: (anchorSummary.genericCount > 3 ? "warn" : "good") as SemanticTone,
                          },
                        ].map((card) => {
                          const st = semanticStyles(card.tone);
                          return (
                            <div key={card.label} className={`rounded-xl border p-4 ${st.card}`}>
                              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                {card.label}
                              </p>
                              <p className={`mt-1.5 text-2xl font-bold tabular-nums ${st.text}`}>
                                {card.val}
                              </p>
                              <p className="mt-0.5 text-[11px] text-slate-500">{card.sub}</p>
                            </div>
                          );
                        })}
                      </div>
                    ) : null}

                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                      <div className="border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                        <h3 className="text-sm font-bold">
                          Backlink Verification Tool &amp; Anchor Text Ratio Calculator
                        </h3>
                        <p className="text-xs text-slate-500">
                          Verify live HTTP status, rel attributes, and anchor categories from referring URLs or a Google Search Console Links CSV.
                        </p>
                      </div>
                      <div className="space-y-3 p-5">
                        <textarea
                          rows={4}
                          value={referringUrlsInput}
                          onChange={(e) => setReferringUrlsInput(e.target.value)}
                          placeholder="Paste referring URLs (one per line)…"
                          className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-white/10 dark:bg-[#14171D]"
                        />
                        <div className="flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => void runBacklinkVerification()}
                            className="rounded-lg bg-[#3B5BDB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#364FC7] dark:bg-[#4F6BFF]"
                          >
                            Verify Backlinks Live
                          </button>
                          {!isFreeGated ? (
                            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-[#3B5BDB] dark:border-white/10 dark:bg-[#14171D] dark:text-slate-200">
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
                          <StudioUpgradeBlurOverlay
                            title="Unlock Bulk GSC CSV Import (25 URLs/Batch)"
                            description="Upload your Google Search Console External Links CSV to verify live backlinks and anchor ratios in bulk."
                            badgeText="Pro"
                          />
                        ) : null}
                      </div>

                      {verifiedBacklinks.length > 0 ? (
                        <div className="overflow-x-auto border-t border-slate-200 dark:border-white/[0.08]">
                          <table className="w-full min-w-[640px] divide-y divide-slate-200 text-left text-xs dark:divide-white/[0.06]">
                            <thead className="bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:bg-[#14171D]">
                              <tr>
                                <th className="px-5 py-2.5">Referring URL</th>
                                <th className="px-4 py-2.5">Status</th>
                                <th className="px-4 py-2.5">Rel</th>
                                <th className="px-5 py-2.5">Anchor Text</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                              {verifiedBacklinks.map((row) => (
                                <tr key={row.referringUrl}>
                                  <td className="max-w-xs truncate px-5 py-3 font-mono text-[11px]">
                                    {row.referringUrl}
                                  </td>
                                  <td className="px-4 py-3">
                                    {row.isLive ? (
                                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                                        <CheckCircle2 size={13} /> Live ({row.httpStatus})
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 font-semibold text-rose-500">
                                        <XCircle size={13} /> Missing ({row.httpStatus || "Err"})
                                      </span>
                                    )}
                                  </td>
                                  <td className="px-4 py-3">
                                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase dark:bg-white/10">
                                      {row.relType}
                                    </span>
                                  </td>
                                  <td className="px-5 py-3 text-slate-700 dark:text-slate-300">
                                    {row.anchorText || "—"}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : null}
                    </section>

                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 px-5 py-3 dark:border-white/[0.08] dark:bg-[#14171D]">
                        <div className="flex items-center gap-2">
                          <FileWarning size={14} className="text-amber-500" />
                          <span className="text-xs font-bold">
                            Google Disavow File Generator &amp; Validator
                          </span>
                        </div>
                        {!isFreeGated ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleCopy("disavow", generatedDisavowText)}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold hover:border-[#3B5BDB] dark:border-white/10 dark:bg-[#181C24]"
                            >
                              {copiedKey === "disavow" ? <Check size={11} className="text-emerald-500" /> : <Copy size={11} />}
                              {copiedKey === "disavow" ? "Copied" : "Copy"}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleDownloadText(
                                  `disavow-${apexHost || "site"}.txt`,
                                  generatedDisavowText,
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold hover:border-[#3B5BDB] dark:border-white/10 dark:bg-[#181C24]"
                            >
                              <Download size={11} />
                              disavow.txt
                            </button>
                          </div>
                        ) : null}
                      </div>
                      <div className="p-5">
                        {isFreeGated ? (
                          <StudioUpgradeBlurOverlay
                            title="Unlock Google Disavow File Generator & Validator"
                            description="Format and validate domain-level disavow files cleanly for Google Search Console."
                            badgeText="Pro"
                          />
                        ) : (
                          <div className="space-y-3">
                            <textarea
                              rows={3}
                              value={disavowDomainsInput}
                              onChange={(e) => setDisavowDomainsInput(e.target.value)}
                              placeholder="Paste spam domains or URLs (one per line)…"
                              className="w-full rounded-lg border border-slate-200 bg-white p-2.5 font-mono text-xs dark:border-white/10 dark:bg-[#14171D]"
                            />
                            <pre className="overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3.5 font-mono text-[11px] leading-relaxed dark:border-white/[0.06] dark:bg-[#14171D]">
                              {generatedDisavowText}
                            </pre>
                          </div>
                        )}
                      </div>
                    </section>
                  </div>
                ) : null}

                {/* VIEW 4: MENTIONS & BROKEN LINKS */}
                {activeView === "mentions-broken" ? (
                  <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                    <div className="border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                      <h3 className="text-sm font-bold">
                        Unlinked Brand Mention Checker &amp; Broken Link Opportunity Finder
                      </h3>
                      <p className="text-xs text-slate-500">
                        Calibrated Google prospecting operators tailored to {brandLabel} ({apexHost}) and {niche}.
                      </p>
                    </div>
                    <div className="divide-y divide-slate-200 dark:divide-white/[0.08]">
                      {activeOperators.map((op) => (
                        <div
                          key={op.id}
                          className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-slate-900 dark:text-white">
                              {op.label}
                            </p>
                            <p className="mt-1 truncate font-mono text-[11px] text-slate-500">
                              {op.query}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleCopy(`op-${op.id}`, op.query)}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold hover:border-[#3B5BDB] dark:border-white/10"
                            >
                              {copiedKey === `op-${op.id}` ? <Check size={11} className="text-emerald-500" /> : <Copy size={11} />}
                              Copy Query
                            </button>
                            <a
                              href={op.searchUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-md bg-[#3B5BDB] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#364FC7] dark:bg-[#4F6BFF]"
                            >
                              <span>Open in Google</span>
                              <ExternalLink size={11} />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                ) : null}

                {/* VIEW 5: GUEST POST QUALITY */}
                {activeView === "guest-post-quality" ? (
                  <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                    <div className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${guestStyles.card}`}>
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">
                          Guest Post &amp; Link Placement Quality Verdict
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Screen target publishers for editorial trust vs. link-farm risk before pitching.
                        </p>
                      </div>
                      <div className="text-right">
                        <p className={`text-2xl font-extrabold tabular-nums ${guestStyles.text}`}>
                          {guestQualityScore}
                          <span className="text-xs font-normal text-slate-400">/100</span>
                        </p>
                        <span className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase ${guestStyles.badge}`}>
                          {guestQualityScore >= 75
                            ? "Safe to Pitch"
                            : guestQualityScore >= 50
                              ? "Proceed with Caution"
                              : "Skip — Link Farm Risk"}
                        </span>
                      </div>
                    </div>

                    {isFreeGated && guestChecksUsed >= 2 ? (
                      <StudioUpgradeBlurOverlay
                        title="Unlock Unlimited Guest Post Quality Checks"
                        description="Screen unlimited publisher prospects for link-farm signals and editorial authority."
                        badgeText="Pro"
                      />
                    ) : (
                      <div className="grid gap-3.5 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Publisher Domain
                          </label>
                          <input
                            type="text"
                            value={guestDomain}
                            onChange={(e) => setGuestDomain(e.target.value)}
                            placeholder="publisher-site.com"
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-[#14171D]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Topical Relevance
                          </label>
                          <select
                            value={guestNicheMatch}
                            onChange={(e) =>
                              setGuestNicheMatch(
                                e.target.value as "exact" | "adjacent" | "unrelated",
                              )
                            }
                            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/10 dark:bg-[#14171D]"
                          >
                            <option value="exact">Exact Niche Relevance (+25)</option>
                            <option value="adjacent">Adjacent Niche (+10)</option>
                            <option value="unrelated">Unrelated General Blog (-25)</option>
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Outbound Link Ratio
                          </label>
                          <select
                            value={guestOutboundRatio}
                            onChange={(e) =>
                              setGuestOutboundRatio(
                                e.target.value as "low" | "moderate" | "high",
                              )
                            }
                            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/10 dark:bg-[#14171D]"
                          >
                            <option value="low">Low Outbound Links (Editorial)</option>
                            <option value="moderate">Moderate Outbound Links</option>
                            <option value="high">High Outbound Links (Spam Signal)</option>
                          </select>
                        </div>
                        <div className="flex flex-wrap items-end gap-2">
                          {[
                            {
                              label: "Editorial Review",
                              active: guestEditorialReview,
                              toggle: () => setGuestEditorialReview((v) => !v),
                            },
                            {
                              label: "Paid Guest Post Page",
                              active: guestWriteForUsBanner,
                              toggle: () => setGuestWriteForUsBanner((v) => !v),
                            },
                            {
                              label: "Sponsored Tag",
                              active: guestSponsoredTag,
                              toggle: () => setGuestSponsoredTag((v) => !v),
                            },
                          ].map((chip) => (
                            <button
                              key={chip.label}
                              type="button"
                              onClick={chip.toggle}
                              className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                                chip.active
                                  ? "border-[#3B5BDB] bg-[#3B5BDB]/10 text-[#3B5BDB] dark:border-[#4F6BFF] dark:text-[#8BA3FF]"
                                  : "border-slate-200 text-slate-500 dark:border-white/10"
                              }`}
                            >
                              {chip.label}
                            </button>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 pt-2 sm:col-span-2">
                          <button
                            type="button"
                            onClick={() => setGuestChecksUsed((n) => n + 1)}
                            className="rounded-lg bg-[#3B5BDB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#364FC7] dark:bg-[#4F6BFF]"
                          >
                            Log Placement Score
                          </button>
                          {guestDomain.trim() ? (
                            <button
                              type="button"
                              onClick={() => {
                                void handleAddCrmRow({
                                  domain: guestDomain,
                                  pitchType: "guest-post",
                                });
                                setActiveView("outreach-crm");
                              }}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
                            >
                              <Plus size={13} />
                              Save to Outreach CRM
                            </button>
                          ) : null}
                        </div>
                      </div>
                    )}
                  </section>
                ) : null}

                {/* VIEW 6: PR, HARO & OUTREACH */}
                {activeView === "pr-haro-outreach" ? (
                  <div className="space-y-5">
                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 px-5 py-3 dark:border-white/[0.08] dark:bg-[#14171D]">
                        <div className="flex items-center gap-2">
                          <Mail size={14} className="text-[#3B5BDB] dark:text-[#4F6BFF]" />
                          <span className="text-xs font-bold">
                            HARO &amp; Journalist Pitch Response Builder
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-emerald-700 dark:text-emerald-300">
                            {haroWordCount} words
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy("haro", generatedHaroPitch)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold hover:border-[#3B5BDB] dark:border-white/10 dark:bg-[#181C24]"
                          >
                            {copiedKey === "haro" ? <Check size={11} className="text-emerald-500" /> : <Copy size={11} />}
                            {copiedKey === "haro" ? "Copied" : "Copy Pitch"}
                          </button>
                        </div>
                      </div>
                      <div className="space-y-3 p-5">
                        <div className="grid gap-2.5 sm:grid-cols-3">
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
                            placeholder="Publication (e.g. Forbes)"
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
                          placeholder="Paste the journalist's HARO / Connectively / Qwoted prompt…"
                          className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs dark:border-white/10 dark:bg-[#14171D]"
                        />
                        <pre className="whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-4 font-sans text-xs leading-relaxed dark:border-white/[0.06] dark:bg-[#14171D]">
                          {generatedHaroPitch}
                        </pre>
                      </div>
                    </section>

                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                        <div>
                          <h3 className="text-sm font-bold">
                            Digital PR Linkable Asset Planner &amp; Outreach Email Builder
                          </h3>
                          <p className="text-xs text-slate-500">
                            White-hat linkable asset concepts, guest post angles, and personalized outreach scripts.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void runPrOutreachPack()}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#364FC7] dark:bg-[#4F6BFF]"
                        >
                          <Sparkles size={13} />
                          <span>Generate AI PR &amp; Outreach Pack</span>
                        </button>
                      </div>

                      <div className="p-5">
                        {isFreeGated && freePrPacksUsed >= 1 ? (
                          <StudioUpgradeBlurOverlay
                            title="Unlock Unlimited AI Digital PR & Outreach Packs"
                            description="Generate tailored linkable assets, guest post pitches, and human outreach email sequences for every page."
                            badgeText="Pro"
                          />
                        ) : !prPack ? (
                          <p className="py-4 text-center text-xs text-slate-500">
                            Click <strong>Generate AI PR &amp; Outreach Pack</strong> above to build tailored linkable assets and outreach templates.
                          </p>
                        ) : (
                          <div className="space-y-6">
                            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-white/[0.08]">
                              <div className="border-b border-slate-200 bg-slate-50/70 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-white/[0.08] dark:bg-[#14171D]">
                                Recommended Linkable Assets
                              </div>
                              <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                                {prPack.linkableAssets.map((asset, idx) => (
                                  <div key={idx} className="flex flex-wrap items-start justify-between gap-3 p-4 text-xs">
                                    <div className="min-w-0 flex-1">
                                      <span className="rounded bg-[#3B5BDB]/10 px-2 py-0.5 text-[10px] font-bold uppercase text-[#3B5BDB] dark:text-[#8BA3FF]">
                                        {asset.assetFormat}
                                      </span>
                                      <p className="mt-1.5 font-bold text-slate-900 dark:text-white">
                                        {asset.title}
                                      </p>
                                      <p className="mt-0.5 text-slate-500">
                                        {asset.whyPublishersLink}
                                      </p>
                                    </div>
                                    {onDraftAssetInWriter ? (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onDraftAssetInWriter(
                                            asset.title,
                                            asset.whyPublishersLink,
                                          )
                                        }
                                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#3B5BDB]/30 bg-[#3B5BDB]/10 px-3 py-1.5 text-[11px] font-semibold text-[#3B5BDB] hover:bg-[#3B5BDB]/15 dark:text-[#8BA3FF]"
                                      >
                                        <FilePenLine size={12} />
                                        Draft in Writer
                                      </button>
                                    ) : null}
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-white/[0.08]">
                              <div className="border-b border-slate-200 bg-slate-50/70 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-white/[0.08] dark:bg-[#14171D]">
                                Personalized Outreach Email Templates
                              </div>
                              <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                                {prPack.outreachTemplates.map((tpl, idx) => (
                                  <div key={idx} className="p-4 text-xs">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="font-bold text-slate-900 dark:text-white">
                                        {tpl.scenario}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleCopy(
                                            `tpl-${idx}`,
                                            `Subject: ${tpl.subjectLine}\n\n${tpl.bodyTemplate}`,
                                          )
                                        }
                                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold hover:border-[#3B5BDB] dark:border-white/10"
                                      >
                                        {copiedKey === `tpl-${idx}` ? <Check size={11} className="text-emerald-500" /> : <Copy size={11} />}
                                        Copy Email
                                      </button>
                                    </div>
                                    <p className="mt-1.5 font-semibold text-[#3B5BDB] dark:text-[#8BA3FF]">
                                      Subject: {tpl.subjectLine}
                                    </p>
                                    <pre className="mt-2 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 font-sans leading-relaxed text-slate-700 dark:bg-[#14171D] dark:text-slate-300">
                                      {tpl.bodyTemplate}
                                    </pre>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </section>
                  </div>
                ) : null}

                {/* VIEW 7: OUTREACH CRM */}
                {activeView === "outreach-crm" ? (
                  <div className="space-y-5">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {[
                        {
                          label: "Prospects",
                          count: crmRows.filter((r) => r.status === "prospect").length,
                          tone: "neutral" as SemanticTone,
                        },
                        {
                          label: "Pitched / Follow-Up",
                          count: crmRows.filter(
                            (r) => r.status === "pitched" || r.status === "follow-up",
                          ).length,
                          tone: "warn" as SemanticTone,
                        },
                        {
                          label: "Won Placements",
                          count: crmRows.filter((r) => r.status === "won").length,
                          tone: "good" as SemanticTone,
                        },
                        {
                          label: "Verified Live",
                          count: crmRows.filter((r) => r.status === "verified").length,
                          tone: "good" as SemanticTone,
                        },
                      ].map((s) => {
                        const st = semanticStyles(s.tone);
                        return (
                          <div key={s.label} className={`rounded-xl border p-4 ${st.card}`}>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                              {s.label}
                            </p>
                            <p className={`mt-1 text-2xl font-bold tabular-nums ${st.text}`}>
                              {s.count}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                      <div className="border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                        <h3 className="text-sm font-bold">
                          Outreach &amp; Guest Post CRM ({crmRows.length} total)
                        </h3>
                      </div>

                      <div className="grid gap-2.5 border-b border-slate-200 p-4 sm:grid-cols-4 dark:border-white/[0.08]">
                        <input
                          type="text"
                          value={newProspectDomain}
                          onChange={(e) => setNewProspectDomain(e.target.value)}
                          placeholder="publisher-blog.com"
                          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-[#14171D]"
                        />
                        <input
                          type="text"
                          value={newProspectUrl}
                          onChange={(e) => setNewProspectUrl(e.target.value)}
                          placeholder="https://publisher-blog.com/write-for-us"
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

                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[600px] divide-y divide-slate-200 text-left text-xs dark:divide-white/[0.06]">
                          <thead className="bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:bg-[#14171D]">
                            <tr>
                              <th className="px-5 py-2.5">Publisher</th>
                              <th className="px-4 py-2.5">Pitch Type</th>
                              <th className="px-5 py-2.5 text-right">Stage</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                            {crmPartition.visible.length === 0 ? (
                              <tr>
                                <td colSpan={3} className="px-5 py-6 text-center text-slate-500">
                                  No outreach prospects tracked yet. Save any Backlink Play or add a publisher domain above.
                                </td>
                              </tr>
                            ) : (
                              crmPartition.visible.map((row) => (
                                <tr key={row.id}>
                                  <td className="px-5 py-3">
                                    <p className="font-semibold text-slate-900 dark:text-white">
                                      {row.prospect_domain}
                                    </p>
                                    <p className="truncate font-mono text-[11px] text-slate-500">
                                      {row.prospect_url || "No URL"}
                                    </p>
                                  </td>
                                  <td className="px-4 py-3 capitalize text-slate-600 dark:text-slate-300">
                                    {row.pitch_type.replace(/-/g, " ")}
                                  </td>
                                  <td className="px-5 py-3 text-right">
                                    <select
                                      value={row.status}
                                      onChange={(e) =>
                                        void handleUpdateCrmStatus(
                                          row.id,
                                          e.target.value as OffPageCrmRow["status"],
                                        )
                                      }
                                      className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold capitalize dark:border-white/10 dark:bg-[#14171D]"
                                    >
                                      <option value="prospect">Prospect</option>
                                      <option value="pitched">Pitched</option>
                                      <option value="follow-up">Follow-Up</option>
                                      <option value="won">Won</option>
                                      <option value="verified">Verified Live</option>
                                      <option value="declined">Declined</option>
                                    </select>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>

                      {crmPartition.lockedCount > 0 ? (
                        <div className="border-t border-slate-200 p-5 dark:border-white/[0.08]">
                          <StudioUpgradeBlurOverlay
                            title="Unlock Full Outreach CRM (Up to 500–10,000 Prospects)"
                            description="Track unlimited guest post pitches, HARO placements, and follow-up statuses across your connected sites."
                            badgeText="Pro"
                            lockedCount={crmPartition.lockedCount}
                          />
                        </div>
                      ) : null}
                    </section>
                  </div>
                ) : null}
              </main>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
