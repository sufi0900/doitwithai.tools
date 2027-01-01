"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileCheck2,
  Globe,
  ImagePlus,
  Layers,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { loadStudioState, subscribeStudioState } from "@/lib/studio/store";
import { isBrandProfileSite } from "@/lib/studio/site-scope";
import type { StudioWorkspaceState } from "@/lib/studio/types";
import {
  STUDIO_TOKENS,
  StudioFilterBar,
  StudioKpiStrip,
  StudioPageCanvas,
  StudioPageHeader,
} from "./ui/StudioPrimitives";
import { SocialBrandIcon } from "./SocialBrandIcon";
import {
  DailyBreakdownTable,
  DailyComboGrowthChart,
  DateRangePills,
  DeltaPill,
  PlatformTrendChart,
  RankTierBadge,
  TrustTierBadge,
  UnifiedGrowthChart,
  formatCompactNumber,
} from "./growth/GrowthCharts";
import { StudioGscTab } from "./growth/StudioGscTab";
import { StudioEmbedBuilderPanel } from "./growth/StudioEmbedBuilderPanel";
import { StudioContentAuthorityTab } from "./ui/StudioContentAuthorityTab";
import { GrowthWorkspaceShimmer } from "./ui/SocialStudioShimmers";
import {
  PLATFORM_RUBRICS,
  PLATFORM_RUBRIC_MAP,
  VERIFICATION_TIER_META,
} from "@/lib/social-tracker/platforms";
import {
  buildPlatformDailyRows,
  classifyAuthorityRank,
  computePlatformScores,
  filterSeriesByRange,
} from "@/lib/social-tracker/scoring";
import type {
  CombinedSeriesPoint,
  GrowthTimeRange,
  LogEntryType,
  SocialPlatformId,
  SocialTrackerAccountRow,
  SocialTrackerEmbedRow,
  SocialTrackerFaqRow,
  SocialTrackerGscSnapshotRow,
  SocialTrackerLogRow,
  SocialTrackerProfileRow,
  SocialTrackerSnapshotRow,
  UnifiedGrowthSummary,
} from "@/lib/social-tracker/types";

type GrowthTabId = "overview" | "gsc" | "social" | "platforms" | "authority" | "public";

interface GrowthWorkspacePayload {
  ok: boolean;
  profile: SocialTrackerProfileRow | null;
  accounts: SocialTrackerAccountRow[];
  snapshots: SocialTrackerSnapshotRow[];
  gscSnapshots: SocialTrackerGscSnapshotRow[];
  logs: SocialTrackerLogRow[];
  faqs: SocialTrackerFaqRow[];
  embeds?: SocialTrackerEmbedRow[];
  studioIntegrations: Array<{
    id: string;
    provider: string;
    status: string;
    account_label: string | null;
    site_url: string | null;
    last_synced_at: string | null;
  }>;
  summary: UnifiedGrowthSummary;
  series: CombinedSeriesPoint[];
  entitlements: {
    planTier: string;
    planLabel: string;
    enforcementEnabled: boolean;
    maxPlatforms: number;
    dailySyncCap: number;
    syncCooldownSec: number;
    historyDays: number;
    proofUploadsPerMonth: number;
    publicProfilesMax: number;
    embedWidgetsMax?: number;
    gscFullInsightsUnlocked: boolean;
    publicGscOptInUnlocked: boolean;
    autoDailySyncUnlocked?: boolean;
    headlessApiUnlocked?: boolean;
  };
}

function slugifyHandle(raw: string): string {
  return (raw || "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 44);
}

export default function StudioGrowthClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = (searchParams.get("tab") || "overview").toLowerCase() as GrowthTabId;
  const channelParam = (searchParams.get("channel") || "").toLowerCase() as SocialPlatformId;

  const activeTab: GrowthTabId = [
    "overview",
    "gsc",
    "social",
    "platforms",
    "authority",
    "public",
  ].includes(tabParam)
    ? tabParam
    : "overview";

  const [studio, setStudio] = useState<StudioWorkspaceState>(loadStudioState);
  useEffect(() => subscribeStudioState(() => setStudio(loadStudioState())), []);

  const activeSite =
    studio.sites.find((s) => s.id === studio.activeSiteId) || studio.sites[0] || null;
  const isProfileSite = Boolean(activeSite && isBrandProfileSite(activeSite));
  const siteId = activeSite && !isProfileSite ? activeSite.id : null;

  const [loading, setLoading] = useState(true);
  const [workspace, setWorkspace] = useState<GrowthWorkspacePayload | null>(null);
  const [banner, setBanner] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [timeRange, setTimeRange] = useState<GrowthTimeRange>("30d");
  const [chartScale, setChartScale] = useState<"absolute" | "delta">("absolute");
  const [overviewMetric, setOverviewMetric] = useState<"audience" | "scores">("audience");
  const [selectedPlatform, setSelectedPlatform] = useState<SocialPlatformId>(
    PLATFORM_RUBRIC_MAP[channelParam] ? channelParam : "linkedin",
  );
  const [syncingIds, setSyncingIds] = useState<Record<string, boolean>>({});
  const [syncingAll, setSyncingAll] = useState(false);
  const [importingStudio, setImportingStudio] = useState(false);
  const [copiedToken, setCopiedToken] = useState(false);
  const [proofLightboxUrl, setProofLightboxUrl] = useState<string | null>(null);

  // Onboarding / Public Profile form state
  const [handleInput, setHandleInput] = useState("");
  const [displayNameInput, setDisplayNameInput] = useState("");
  const [headlineInput, setHeadlineInput] = useState("");
  const [bioInput, setBioInput] = useState("");
  const [founderStoryInput, setFounderStoryInput] = useState("");
  const [websiteUrlInput, setWebsiteUrlInput] = useState("");
  const [isPublicInput, setIsPublicInput] = useState(true);
  const [showGscPublicInput, setShowGscPublicInput] = useState(false);
  const [referralGoalInput, setReferralGoalInput] = useState("1000");
  const [currentReferralsInput, setCurrentReferralsInput] = useState("0");
  const [waybackBaseInput, setWaybackBaseInput] = useState("");
  const [waybackLatestInput, setWaybackLatestInput] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Add Platform form state
  const [addHandle, setAddHandle] = useState("");
  const [addProfileUrl, setAddProfileUrl] = useState("");
  const [addFeedUrl, setAddFeedUrl] = useState("");
  const [addBaselinePrimary, setAddBaselinePrimary] = useState("0");
  const [addingPlatform, setAddingPlatform] = useState(false);

  // Verified Check-In form state
  const [checkinOpen, setCheckinOpen] = useState(false);
  const [checkinMetrics, setCheckinMetrics] = useState<Record<string, string>>({});
  const [checkinNote, setCheckinNote] = useState("");
  const [checkinProofDataUrl, setCheckinProofDataUrl] = useState("");
  const [checkinProofName, setCheckinProofName] = useState("");
  const [savingCheckin, setSavingCheckin] = useState(false);

  // Experiment Log form state
  const [logTitle, setLogTitle] = useState("");
  const [logPlatform, setLogPlatform] = useState("all");
  const [logType, setLogType] = useState<LogEntryType>("experiment");
  const [logTested, setLogTested] = useState("");
  const [logTakeaway, setLogTakeaway] = useState("");
  const [logImpact, setLogImpact] = useState("");
  const [logBlogUrl, setLogBlogUrl] = useState("");
  const [savingLog, setSavingLog] = useState(false);

  // FAQ form state
  const [faqQuestion, setFaqQuestion] = useState("");
  const [faqAnswer, setFaqAnswer] = useState("");
  const [faqPlatform, setFaqPlatform] = useState("all");
  const [savingFaq, setSavingFaq] = useState(false);

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    try {
      const qs = siteId ? `?siteId=${encodeURIComponent(siteId)}` : "";
      const res = await authorizedWebsiteFetch(`/api/studio/growth/profile${qs}`, {
        credentials: "include",
        cache: "no-store",
      });
      const json = (await res.json().catch(() => null)) as GrowthWorkspacePayload | null;
      if (res.ok && json?.ok) {
        setWorkspace(json);
        if (json.profile) {
          setHandleInput(json.profile.handle);
          setDisplayNameInput(json.profile.display_name);
          setHeadlineInput(json.profile.headline);
          setBioInput(json.profile.bio);
          setFounderStoryInput(json.profile.founder_story);
          setWebsiteUrlInput(json.profile.website_url);
          setIsPublicInput(json.profile.is_public);
          setShowGscPublicInput(json.profile.show_gsc_publicly);
          setReferralGoalInput(String(json.profile.monthly_referral_goal));
          setCurrentReferralsInput(String(json.profile.current_monthly_referrals));
          setWaybackBaseInput(json.profile.wayback_baseline_url);
          setWaybackLatestInput(json.profile.wayback_latest_url);
        } else {
          setHandleInput(slugifyHandle(activeSite?.name || "my-growth-2027"));
          setDisplayNameInput(activeSite?.name || "");
          setWebsiteUrlInput(activeSite?.url || "");
        }
        if (
          json.accounts.length > 0 &&
          !channelParam &&
          !json.accounts.some((a) => a.platform_id === selectedPlatform)
        ) {
          setSelectedPlatform(json.accounts[0]!.platform_id);
        }
      }
    } catch {
      setBanner({ tone: "err", text: "Could not load your Growth Tracker workspace." });
    } finally {
      setLoading(false);
    }
  }, [siteId, activeSite?.name, activeSite?.url, channelParam, selectedPlatform]);

  useEffect(() => {
    // STRICT MULTI-SITE ISOLATION: Immediately wipe previous website's tracker state on site switch!
    setWorkspace(null);
    setBanner(null);
    void loadWorkspace();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siteId]);

  useEffect(() => {
    if (channelParam && PLATFORM_RUBRIC_MAP[channelParam]) {
      setSelectedPlatform(channelParam);
    }
  }, [channelParam]);

  const switchTab = (nextTab: GrowthTabId, nextChannel?: SocialPlatformId) => {
    const params = new URLSearchParams();
    params.set("tab", nextTab);
    if (nextTab === "platforms") {
      params.set("channel", nextChannel || selectedPlatform);
    }
    router.replace(`/studio/growth?${params.toString()}`, { scroll: false });
  };

  const accounts = workspace?.accounts ?? [];
  const snapshots = workspace?.snapshots ?? [];
  const gscSnapshots = workspace?.gscSnapshots ?? [];
  const logs = workspace?.logs ?? [];
  const faqs = workspace?.faqs ?? [];
  const embeds = workspace?.embeds ?? [];
  const profile = workspace?.profile ?? null;
  const ent = workspace?.entitlements;

  const rangedSeries = useMemo(
    () => filterSeriesByRange(workspace?.series || [], timeRange),
    [workspace?.series, timeRange],
  );

  const rangedDailyRows = useMemo(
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

  const accountByPlatform = useMemo(() => {
    const map = new Map<SocialPlatformId, SocialTrackerAccountRow>();
    for (const a of accounts) map.set(a.platform_id, a);
    return map;
  }, [accounts]);

  const selectedAccount = accountByPlatform.get(selectedPlatform) ?? null;
  const selectedSpec = PLATFORM_RUBRIC_MAP[selectedPlatform];

  const selectedScoreDetail = useMemo(() => {
    if (!selectedAccount) return null;
    return computePlatformScores({
      platformId: selectedAccount.platform_id,
      currentMetrics: selectedAccount.current_metrics_json || {},
      baselineMetrics: selectedAccount.baseline_metrics_json || {},
      targets: selectedAccount.targets_json || {},
    });
  }, [selectedAccount]);

  const selectedPlatformSnapshots = useMemo(() => {
    if (!selectedAccount) return [];
    return snapshots
      .filter((s) => s.account_id === selectedAccount.id)
      .sort((a, b) => b.snapshot_date.localeCompare(a.snapshot_date));
  }, [snapshots, selectedAccount]);

  const selectedPlatformChartPoints = useMemo(() => {
    if (!selectedAccount) return [];
    const baseVal = Number(
      selectedAccount.baseline_metrics_json?.[selectedSpec.primaryMetricKey] ?? 0,
    );
    const fullRows = buildPlatformDailyRows({
      platformId: selectedAccount.platform_id,
      baselinePrimary: baseVal,
      snapshots: selectedPlatformSnapshots.map((s) => ({
        snapshotDate: s.snapshot_date,
        metrics: s.metrics_json || {},
        authorityScore: Number(s.authority_score ?? 0),
        momentumScore: Number(s.momentum_score ?? 0),
        verificationTier: s.verification_tier,
        anomalyFlag: Boolean(s.anomaly_flag),
        rowSha256: s.row_sha256,
        proofUrl: s.proof_url || "",
      })),
    });
    return filterSeriesByRange(fullRows, timeRange).map((r) => ({
      date: r.date,
      primary: r.primary,
      primaryDelta: r.cumulativeDelta,
      dailyDelta: r.dailyDelta,
      authority: r.authorityScore,
      momentum: r.momentumScore,
      rowSha256: r.rowSha256,
    }));
  }, [selectedAccount, selectedPlatformSnapshots, selectedSpec.primaryMetricKey, timeRange]);

  const importableStudioIntegrations = useMemo(() => {
    const validIds = new Set(PLATFORM_RUBRICS.map((p) => p.id as string));
    return (workspace?.studioIntegrations || []).filter(
      (i) =>
        validIds.has(i.provider.toLowerCase()) &&
        !accountByPlatform.has(i.provider.toLowerCase() as SocialPlatformId),
    );
  }, [workspace?.studioIntegrations, accountByPlatform]);

  // Pre-fill check-in fields when opening check-in drawer
  const openCheckinModal = (acct: SocialTrackerAccountRow) => {
    const spec = PLATFORM_RUBRIC_MAP[acct.platform_id];
    const initial: Record<string, string> = {};
    for (const kpi of spec.kpis) {
      const val = acct.current_metrics_json?.[kpi.key];
      initial[kpi.key] = val !== undefined ? String(val) : "";
    }
    setCheckinMetrics(initial);
    setCheckinNote("");
    setCheckinProofDataUrl("");
    setCheckinProofName("");
    setCheckinOpen(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setBanner(null);
    try {
      const res = await authorizedWebsiteFetch("/api/studio/growth/profile", {
        method: profile ? "PATCH" : "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteId,
          handle: handleInput,
          displayName: displayNameInput || activeSite?.name || "Creator",
          headline: headlineInput,
          bio: bioInput,
          founderStory: founderStoryInput,
          websiteUrl: websiteUrlInput,
          isPublic: isPublicInput,
          showGscPublicly: showGscPublicInput,
          seasonYear: 2027,
          monthlyReferralGoal: Math.max(0, Number(referralGoalInput) || 1000),
          currentMonthlyReferrals: Math.max(0, Number(currentReferralsInput) || 0),
          waybackBaselineUrl: waybackBaseInput,
          waybackLatestUrl: waybackLatestInput,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setBanner({ tone: "err", text: json.error || "Could not save Growth profile." });
      } else {
        setBanner({ tone: "ok", text: "Growth & Authority profile saved cleanly." });
        await loadWorkspace();
      }
    } catch {
      setBanner({ tone: "err", text: "Network error while saving profile." });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleImportConnectedStudio = async () => {
    if (!profile || !siteId) return;
    setImportingStudio(true);
    setBanner(null);
    try {
      const res = await authorizedWebsiteFetch("/api/studio/growth/accounts", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "import_connected_studio",
          profileId: profile.id,
          siteId,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        importedCount?: number;
        skippedByPlanLimit?: string[];
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setBanner({ tone: "err", text: json.error || "Could not import Studio channels." });
      } else {
        const extra =
          json.skippedByPlanLimit && json.skippedByPlanLimit.length > 0
            ? ` (${json.skippedByPlanLimit.length} skipped by current plan slot cap.)`
            : "";
        setBanner({
          tone: "ok",
          text: `Imported ${json.importedCount ?? 0} connected Studio channels${extra} Click "Sync Connected" to pull Day-0 baselines.`,
        });
        await loadWorkspace();
      }
    } catch {
      setBanner({ tone: "err", text: "Network error while importing Studio channels." });
    } finally {
      setImportingStudio(false);
    }
  };

  const handleSyncSingle = async (accountId: string, silent = false) => {
    setSyncingIds((prev) => ({ ...prev, [accountId]: true }));
    if (!silent) setBanner(null);
    try {
      const res = await authorizedWebsiteFetch("/api/studio/growth/sync", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountId }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        detail?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        if (!silent) {
          setBanner({ tone: "err", text: json.error || "Channel sync did not complete." });
        }
        return false;
      }
      if (!silent) {
        setBanner({ tone: "ok", text: json.detail || "Channel synced and hashed to ledger." });
        await loadWorkspace();
      }
      return true;
    } catch {
      if (!silent) setBanner({ tone: "err", text: "Network error during channel sync." });
      return false;
    } finally {
      setSyncingIds((prev) => ({ ...prev, [accountId]: false }));
    }
  };

  /**
   * Cloudflare Worker-friendly sequential concurrency-2 queue:
   * Never fans out 14 upstream API calls in 1 Worker invocation.
   */
  const handleSyncAllConnected = async () => {
    if (accounts.length === 0 || syncingAll) return;
    setSyncingAll(true);
    setBanner(null);
    let succeeded = 0;
    let skipped = 0;
    const queue = [...accounts];
    for (let i = 0; i < queue.length; i += 2) {
      const batch = queue.slice(i, i + 2);
      const results = await Promise.all(
        batch.map((acct) => handleSyncSingle(acct.id, true)),
      );
      for (const ok of results) {
        if (ok) succeeded += 1;
        else skipped += 1;
      }
    }
    await loadWorkspace();
    setBanner({
      tone: succeeded > 0 ? "ok" : "err",
      text: `Batch sync finished: ${succeeded} channel${succeeded === 1 ? "" : "s"} updated${
        skipped > 0 ? `, ${skipped} skipped (cooldown or manual-proof platform)` : ""
      }.`,
    });
    setSyncingAll(false);
  };

  const handleAddPlatform = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setAddingPlatform(true);
    setBanner(null);
    try {
      const primaryVal = Math.max(0, Number(addBaselinePrimary) || 0);
      const res = await authorizedWebsiteFetch("/api/studio/growth/accounts", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId: profile.id,
          platformId: selectedPlatform,
          accountHandle: addHandle,
          profileUrl: addProfileUrl,
          feedUrl: addFeedUrl,
          baselineMetrics: { [selectedSpec.primaryMetricKey]: primaryVal },
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setBanner({ tone: "err", text: json.error || "Could not add platform." });
      } else {
        setAddHandle("");
        setAddProfileUrl("");
        setAddFeedUrl("");
        setAddBaselinePrimary("0");
        setBanner({
          tone: "ok",
          text: `${selectedSpec.name} added to your Growth Tracker. Run Sync Live or Log Verified Check-In next.`,
        });
        await loadWorkspace();
      }
    } catch {
      setBanner({ tone: "err", text: "Network error while adding platform." });
    } finally {
      setAddingPlatform(false);
    }
  };

  const handleVerifyOwnership = async (accountId: string) => {
    setBanner(null);
    const res = await authorizedWebsiteFetch("/api/studio/growth/accounts", {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accountId, action: "verify_ownership" }),
    });
    const json = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      verified?: boolean;
      detail?: string;
      error?: string;
    };
    if (!res.ok || !json.ok) {
      setBanner({ tone: "err", text: json.error || "Ownership check failed." });
    } else {
      setBanner({
        tone: json.verified ? "ok" : "err",
        text: json.detail || (json.verified ? "Ownership verified!" : "Token not detected yet."),
      });
      if (json.verified) await loadWorkspace();
    }
  };

  const handleRemovePlatform = async (accountId: string, name: string) => {
    const res = await authorizedWebsiteFetch(
      `/api/studio/growth/accounts?accountId=${encodeURIComponent(accountId)}`,
      { method: "DELETE", credentials: "include" },
    );
    if (res.ok) {
      setBanner({ tone: "ok", text: `Removed ${name} from active tracking.` });
      await loadWorkspace();
    }
  };

  const handleProofFileChange = (file: File | null) => {
    if (!file) {
      setCheckinProofDataUrl("");
      setCheckinProofName("");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setBanner({ tone: "err", text: "Proof screenshot must be 3 MB or smaller (PNG/JPG/WebP)." });
      return;
    }
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setBanner({ tone: "err", text: "Upload a PNG, JPEG, or WebP screenshot." });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCheckinProofDataUrl(reader.result);
        setCheckinProofName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitCheckin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAccount) return;
    setSavingCheckin(true);
    setBanner(null);
    try {
      const numericMetrics: Record<string, number> = {};
      for (const [k, v] of Object.entries(checkinMetrics)) {
        if (v.trim() === "") continue;
        const parsed = Number(v);
        if (Number.isFinite(parsed) && parsed >= 0) numericMetrics[k] = parsed;
      }

      const res = await authorizedWebsiteFetch("/api/studio/growth/snapshots", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountId: selectedAccount.id,
          metrics: numericMetrics,
          note: checkinNote,
          ...(checkinProofDataUrl ? { proofImageDataUrl: checkinProofDataUrl } : {}),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setBanner({ tone: "err", text: json.error || "Could not save check-in." });
      } else {
        setCheckinOpen(false);
        setBanner({
          tone: "ok",
          text: "Check-in saved and SHA-256 hash-chained to your public ledger.",
        });
        await loadWorkspace();
      }
    } catch {
      setBanner({ tone: "err", text: "Network error while saving check-in." });
    } finally {
      setSavingCheckin(false);
    }
  };

  const handleCreateLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSavingLog(true);
    setBanner(null);
    try {
      const res = await authorizedWebsiteFetch("/api/studio/growth/logs", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId: profile.id,
          platformId: logPlatform,
          entryType: logType,
          title: logTitle,
          whatITested: logTested,
          keyTakeaway: logTakeaway,
          metricImpact: logImpact,
          linkedBlogUrl: logBlogUrl,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setBanner({ tone: "err", text: json.error || "Could not save experiment log." });
      } else {
        setLogTitle("");
        setLogTested("");
        setLogTakeaway("");
        setLogImpact("");
        setLogBlogUrl("");
        setBanner({ tone: "ok", text: "Weekly experiment logged." });
        await loadWorkspace();
      }
    } finally {
      setSavingLog(false);
    }
  };

  const handleDeleteLog = async (id: string) => {
    const res = await authorizedWebsiteFetch(
      `/api/studio/growth/logs?id=${encodeURIComponent(id)}`,
      { method: "DELETE", credentials: "include" },
    );
    if (res.ok) await loadWorkspace();
  };

  const handleCreateFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSavingFaq(true);
    try {
      const res = await authorizedWebsiteFetch("/api/studio/growth/faqs", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId: profile.id,
          platformId: faqPlatform,
          question: faqQuestion,
          answer: faqAnswer,
        }),
      });
      if (res.ok) {
        setFaqQuestion("");
        setFaqAnswer("");
        setBanner({ tone: "ok", text: "Living FAQ published." });
        await loadWorkspace();
      }
    } finally {
      setSavingFaq(false);
    }
  };

  const handleDeleteFaq = async (id: string) => {
    const res = await authorizedWebsiteFetch(
      `/api/studio/growth/faqs?id=${encodeURIComponent(id)}`,
      { method: "DELETE", credentials: "include" },
    );
    if (res.ok) await loadWorkspace();
  };

  const summary = workspace?.summary;
  const latestGsc = gscSnapshots[0] ?? null;

  return (
    <StudioPageCanvas>
      <StudioPageHeader
        title="Growth & Authority Tracker"
        subtitle="Track verified Google Search Console organic growth alongside multi-platform social authority in one unified Studio command center."
        icon={<TrendingUp size={16} className="text-[#3B5BDB] dark:text-[#4F6BFF]" />}
        meta={
          ent ? (
            <>
              <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                {ent.planLabel} ·{" "}
                {ent.maxPlatforms < 0
                  ? `${accounts.length} Platforms`
                  : `${accounts.length}/${ent.maxPlatforms} Platforms`}
              </span>
              {profile?.is_public && (
                <Link
                  href={`/social-tracker/${profile.handle}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 hover:bg-emerald-500/15 dark:text-emerald-300"
                >
                  <ShieldCheck size={11} />
                  <span>/social-tracker/{profile.handle}</span>
                  <ExternalLink size={10} />
                </Link>
              )}
            </>
          ) : undefined
        }
        actions={
          profile ? (
            <>
              {importableStudioIntegrations.length > 0 && (
                <button
                  type="button"
                  disabled={importingStudio}
                  onClick={() => void handleImportConnectedStudio()}
                  className={STUDIO_TOKENS.secondaryBtn}
                >
                  {importingStudio ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <Sparkles size={13} className="text-[#3B5BDB] dark:text-[#7E96FF]" />
                  )}
                  <span>
                    Import {importableStudioIntegrations.length} Studio Channel
                    {importableStudioIntegrations.length === 1 ? "" : "s"}
                  </span>
                </button>
              )}
              {accounts.length > 0 && (
                <button
                  type="button"
                  disabled={syncingAll}
                  onClick={() => void handleSyncAllConnected()}
                  className={STUDIO_TOKENS.primaryBtn}
                >
                  <RefreshCw size={13} className={syncingAll ? "animate-spin" : ""} />
                  <span>{syncingAll ? "Syncing..." : "Sync Connected"}</span>
                </button>
              )}
            </>
          ) : undefined
        }
      />

      {/* Primary 6-Tab Bar */}
      <StudioFilterBar
        tabs={[
          { id: "overview", label: "Overview" },
          { id: "gsc", label: "Search Console", count: gscSnapshots.length || undefined },
          { id: "social", label: "All Social", count: accounts.length },
          { id: "platforms", label: "Platforms", count: PLATFORM_RUBRICS.length },
          { id: "authority", label: "Content Authority (CA)" },
          { id: "public", label: "Public Proof" },
        ]}
        activeTabId={activeTab}
        onTabChange={(id) => switchTab(id as GrowthTabId)}
        rightControls={
          activeTab === "overview" || activeTab === "social" || activeTab === "platforms" ? (
            <div className="flex flex-wrap items-center gap-2">
              <DateRangePills value={timeRange} onChange={setTimeRange} />
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 text-[11px] font-medium dark:border-white/[0.08] dark:bg-[#181C24]">
                <button
                  type="button"
                  onClick={() => setChartScale("absolute")}
                  className={`rounded-md px-2.5 py-1 transition ${
                    chartScale === "absolute"
                      ? "bg-white text-slate-900 shadow-xs dark:bg-white/10 dark:text-white"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  Absolute
                </button>
                <button
                  type="button"
                  onClick={() => setChartScale("delta")}
                  className={`rounded-md px-2.5 py-1 transition ${
                    chartScale === "delta"
                      ? "bg-white text-slate-900 shadow-xs dark:bg-white/10 dark:text-white"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  +Δ Day 0
                </button>
              </div>
            </div>
          ) : undefined
        }
      />

      {banner && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs ${
            banner.tone === "err"
              ? "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          }`}
        >
          <div className="flex items-center gap-2">
            {banner.tone === "err" ? <AlertTriangle size={14} /> : <CheckCircle2 size={14} />}
            <span>{banner.text}</span>
          </div>
          <button type="button" onClick={() => setBanner(null)} className="opacity-70 hover:opacity-100">
            <X size={13} />
          </button>
        </div>
      )}

      {loading ? (
        <GrowthWorkspaceShimmer siteName={activeSite?.name} />
      ) : activeTab === "authority" ? (
        /* ======================== TAB 5: CONTENT AUTHORITY (CA / PCA & 2027-2028 EFFORT LEDGER) ======================== */
        <StudioContentAuthorityTab
          siteId={siteId || undefined}
          siteName={activeSite?.name}
        />
      ) : activeTab === "gsc" ? (
        /* ======================== TAB 2: GOOGLE SEARCH CONSOLE ======================== */
        <StudioGscTab
          siteId={siteId}
          siteName={activeSite?.name}
          isBrandProfile={isProfileSite}
          profileId={profile?.id ?? null}
          savedGscSnapshots={gscSnapshots}
          onSnapshotSaved={() => void loadWorkspace()}
        />
      ) : !profile ? (
        /* ======================== FIRST-TIME SETUP CARD (ISOLATED PER WEBSITE!) ======================== */
        <div className={`mx-auto max-w-2xl p-6 sm:p-8 ${STUDIO_TOKENS.card}`}>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#3B5BDB]/25 bg-[#3B5BDB]/10 text-[#3B5BDB] dark:text-[#7E96FF]">
              <ShieldCheck size={18} />
            </span>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Start Growth Tracking for {activeSite?.name || "This Website"}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Each website in your Studio has its own isolated Growth Tracker. Claim a handle for{" "}
                <strong>{activeSite?.name || "this brand"}</strong> to track channels with OAuth or publicly without connecting any social logins.
              </p>
            </div>
          </div>

          <form onSubmit={(e) => void handleSaveProfile(e)} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Public Handle (URL Slug)
                </label>
                <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 dark:border-white/10 dark:bg-[#14171D]">
                  <span className="text-[11px] text-slate-400">/social-tracker/</span>
                  <input
                    required
                    value={handleInput}
                    onChange={(e) => setHandleInput(slugifyHandle(e.target.value))}
                    placeholder="your-name"
                    className="h-9 w-full bg-transparent pl-1 text-xs text-slate-900 focus:outline-none dark:text-white"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Display Name
                </label>
                <input
                  required
                  value={displayNameInput}
                  onChange={(e) => setDisplayNameInput(e.target.value)}
                  placeholder="Sufian Mustafa"
                  className={STUDIO_TOKENS.input}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Headline
              </label>
              <input
                value={headlineInput}
                onChange={(e) => setHeadlineInput(e.target.value)}
                placeholder="Building Multi-Platform Organic Authority in Public — 2027"
                className={STUDIO_TOKENS.input}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Website URL (for rel=&quot;me&quot; verification)
                </label>
                <input
                  value={websiteUrlInput}
                  onChange={(e) => setWebsiteUrlInput(e.target.value)}
                  placeholder="https://doitwithai.tools"
                  className={STUDIO_TOKENS.input}
                />
              </div>
              <div className="flex items-end pb-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={isPublicInput}
                    onChange={(e) => setIsPublicInput(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 accent-[#3B5BDB]"
                  />
                  <span>Publish verifiable public page (/social-tracker/...)</span>
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button type="submit" disabled={savingProfile} className={STUDIO_TOKENS.primaryBtn}>
                {savingProfile && <Loader2 size={13} className="animate-spin" />}
                <span>Create Growth Profile</span>
              </button>
            </div>
          </form>
        </div>
      ) : activeTab === "overview" ? (
        /* ======================== TAB 1: UNIFIED OVERVIEW ======================== */
        <div className="space-y-6">
          <StudioKpiStrip
            items={[
              {
                label: "Unified Growth Index",
                value: `${summary?.unifiedAuthorityScore ?? 0}/100`,
                detail: `Momentum ${summary?.unifiedMomentumScore ?? 0}/100`,
                tone: (summary?.unifiedAuthorityScore ?? 0) >= 40 ? "success" : "neutral",
              },
              {
                label: "Google Search Console",
                value: latestGsc ? `${latestGsc.clicks.toLocaleString("en-US")} clicks` : "Open Tab →",
                detail: latestGsc
                  ? `${formatCompactNumber(latestGsc.impressions)} imp · Pos ${Number(latestGsc.avg_position).toFixed(1)}`
                  : "Connect or archive GSC snapshot",
                tone: latestGsc ? "success" : "neutral",
              },
              {
                label: "Combined Social Audience",
                value: formatCompactNumber(summary?.totalAudience ?? 0),
                detail: `${(summary?.totalAudienceDelta ?? 0) >= 0 ? "+" : ""}${formatCompactNumber(summary?.totalAudienceDelta ?? 0)} since Day 0`,
                tone: (summary?.totalAudienceDelta ?? 0) > 0 ? "success" : "neutral",
              },
              {
                label: "Verification Coverage",
                value: `${summary?.verificationCoveragePct ?? 0}%`,
                detail: `${summary?.verifiedPlatformsCount ?? 0}/${summary?.connectedPlatformsCount ?? 0} verified · SHA-256 ✓`,
                tone: (summary?.verificationCoveragePct ?? 0) >= 70 ? "success" : "warning",
              },
            ]}
          />

          {/* Main Dual-Axis Unified Chart */}
          <section className={`p-5 ${STUDIO_TOKENS.card}`}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Unified Organic Search + Daily +Gain/-Drop Trajectory
                  </h2>
                  <RankTierBadge
                    rank={classifyAuthorityRank(summary?.unifiedAuthorityScore ?? 0)}
                  />
                </div>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {chartScale === "delta"
                    ? "Normalized to +0 on your Day-0 baseline date with green (+Gain) and red (-Drop) daily delta bars."
                    : "Cumulative audience totals paired with daily +Gain/-Drop bars and archived Google Search Console clicks."}
                </p>
              </div>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 text-[11px] font-medium dark:border-white/[0.08] dark:bg-[#14171D]">
                <button
                  type="button"
                  onClick={() => setOverviewMetric("audience")}
                  className={`rounded-md px-2.5 py-1 transition ${
                    overviewMetric === "audience"
                      ? "bg-white text-slate-900 shadow-xs dark:bg-white/10 dark:text-white"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  Daily +Gain/-Drop
                </button>
                <button
                  type="button"
                  onClick={() => setOverviewMetric("scores")}
                  className={`rounded-md px-2.5 py-1 transition ${
                    overviewMetric === "scores"
                      ? "bg-white text-slate-900 shadow-xs dark:bg-white/10 dark:text-white"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  Authority vs. Momentum
                </button>
              </div>
            </div>
            {overviewMetric === "scores" ? (
              <UnifiedGrowthChart
                data={rangedSeries}
                mode={chartScale}
                metric="scores"
              />
            ) : (
              <DailyComboGrowthChart
                data={rangedDailyRows}
                mode={chartScale}
                valueLabel="Combined Audience"
              />
            )}
          </section>

          {/* GSC-Style Day-by-Day Gain/Drop Table */}
          {rangedDailyRows.length > 0 && (
            <section className={`overflow-hidden ${STUDIO_TOKENS.card}`}>
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-white/[0.08]">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Day-by-Day Gain / Drop Ledger ({timeRange.toUpperCase()})
                </h3>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Automated daily sync runs at 00:30 UTC for API-verified channels
                </span>
              </div>
              <DailyBreakdownTable rows={rangedDailyRows} maxRows={14} />
            </section>
          )}

          {/* Connected Channels Quick Grid (GSC + Every Connected Social Platform) */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Active Channels ({accounts.length + 1})
              </h2>
              <button
                type="button"
                onClick={() => switchTab("platforms")}
                className={STUDIO_TOKENS.secondaryBtn}
              >
                <Plus size={12} />
                <span>Add / Manage Platforms</span>
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {/* GSC Overview Card */}
              <button
                type="button"
                onClick={() => switchTab("gsc")}
                className={`flex flex-col justify-between p-4 text-left transition hover:border-[#3B5BDB]/50 dark:hover:border-[#4F6BFF]/50 ${STUDIO_TOKENS.card}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                      <BarChart3 size={15} />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-slate-900 dark:text-white">
                        Google Search Console
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {latestGsc ? latestGsc.property_url : "Organic Search Tab"}
                      </p>
                    </div>
                  </div>
                  <TrustTierBadge tier="api_verified" compact />
                </div>
                <div className="mt-4 flex items-end justify-between">
                  <div>
                    <p className="text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                      {latestGsc ? latestGsc.clicks.toLocaleString("en-US") : "View Live"}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {latestGsc
                        ? `${formatCompactNumber(latestGsc.impressions)} impressions (${latestGsc.window_days}d)`
                        : "Clicks, Queries & Striking Distance"}
                    </p>
                  </div>
                  <ArrowUpRight size={15} className="text-slate-400" />
                </div>
              </button>

              {accounts.map((acct) => {
                const spec = PLATFORM_RUBRIC_MAP[acct.platform_id];
                const curPrimary = Number(
                  acct.current_metrics_json?.[spec.primaryMetricKey] ?? 0,
                );
                const basePrimary = Number(
                  acct.baseline_metrics_json?.[spec.primaryMetricKey] ?? 0,
                );
                const delta = curPrimary - basePrimary;
                return (
                  <button
                    key={acct.id}
                    type="button"
                    onClick={() => switchTab("platforms", acct.platform_id)}
                    className={`flex flex-col justify-between p-4 text-left transition hover:border-[#3B5BDB]/50 dark:hover:border-[#4F6BFF]/50 ${STUDIO_TOKENS.card}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <SocialBrandIcon channel={spec.brandIconKey} size={18} withBadge />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                            {spec.name}
                          </p>
                          <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                            @{acct.account_handle}
                          </p>
                        </div>
                      </div>
                      <TrustTierBadge tier={acct.verification_tier} compact />
                    </div>

                    <div className="mt-4 flex items-end justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                            {formatCompactNumber(curPrimary)}
                          </span>
                          <DeltaPill value={delta} />
                        </div>
                        <p className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                          {spec.primaryMetricLabel} · Auth {Math.round(acct.authority_score)} · Mom{" "}
                          {Math.round(acct.momentum_score)}
                        </p>
                      </div>
                      <ArrowUpRight size={15} className="text-slate-400" />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      ) : activeTab === "social" ? (
        /* ======================== TAB 3: ALL SOCIAL (COMBINED) ======================== */
        <div className="space-y-6">
          {/* Fair Dual-Axis Score Cards */}
          <div className="grid gap-4 md:grid-cols-3">
            <div className={`p-5 ${STUDIO_TOKENS.card}`}>
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Combined Authority Level
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-semibold tabular-nums text-slate-900 dark:text-white">
                  {summary?.socialAuthorityScore ?? 0}
                </span>
                <span className="text-xs text-slate-400">/ 100 (log₁₀ scale)</span>
              </div>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Trust-weighted scale & channel health across all {accounts.length} tracked platforms.
              </p>
            </div>

            <div className={`p-5 ${STUDIO_TOKENS.card}`}>
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Combined Growth Momentum
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                  {summary?.socialMomentumScore ?? 0}
                </span>
                <span className="text-xs text-slate-400">/ 100 (Fair FGI)</span>
              </div>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Log-damped velocity + engagement depth + shipping cadence. Fair for 0-follower & 100K accounts alike.
              </p>
            </div>

            <div className={`p-5 ${STUDIO_TOKENS.card}`}>
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Trust Tier Distribution
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                {(
                  [
                    "api_verified",
                    "ownership_feed_verified",
                    "identity_proof_audited",
                    "self_reported",
                  ] as const
                ).map((tier) => (
                  <div
                    key={tier}
                    className="flex items-center justify-between rounded-lg border border-slate-200/80 px-2.5 py-1.5 dark:border-white/[0.06]"
                  >
                    <span className="text-[11px] text-slate-600 dark:text-slate-400">
                      {VERIFICATION_TIER_META[tier].shortLabel}
                    </span>
                    <strong className="tabular-nums text-slate-900 dark:text-white">
                      {summary?.tierCounts[tier] ?? 0}
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Combined Chart */}
          <div className={`p-5 ${STUDIO_TOKENS.card}`}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                All Social Channels Combined Trajectory
              </h3>
              <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
                Total Monthly Reach: {formatCompactNumber(summary?.totalMonthlyReach ?? 0)}
              </span>
            </div>
            <UnifiedGrowthChart
              data={workspace?.series || []}
              mode={chartScale}
              metric="audience"
              height={250}
            />
          </div>

          {/* Cross-Platform Comparison Matrix */}
          <div className={`overflow-hidden ${STUDIO_TOKENS.card}`}>
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-white/[0.08]">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Cross-Platform Performance Matrix
              </h3>
              <button
                type="button"
                onClick={() => switchTab("platforms")}
                className={STUDIO_TOKENS.secondaryBtn}
              >
                <Plus size={12} />
                <span>Add Platform</span>
              </button>
            </div>
            <div className="overflow-x-auto">
              {accounts.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  No social platforms added yet. Switch to the <strong>Platforms</strong> tab or click <strong>Import Studio Channels</strong> above.
                </div>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] uppercase tracking-wider text-slate-500 dark:border-white/[0.08] dark:bg-white/[0.02] dark:text-slate-400">
                    <tr>
                      <th className="px-4 py-2.5">Platform</th>
                      <th className="px-4 py-2.5">Trust Tier</th>
                      <th className="px-4 py-2.5 text-right">Day-0</th>
                      <th className="px-4 py-2.5 text-right">Current</th>
                      <th className="px-4 py-2.5 text-right">Net +Δ</th>
                      <th className="px-4 py-2.5 text-right">Authority</th>
                      <th className="px-4 py-2.5 text-right">Momentum</th>
                      <th className="px-4 py-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                    {accounts.map((acct) => {
                      const spec = PLATFORM_RUBRIC_MAP[acct.platform_id];
                      const cur = Number(acct.current_metrics_json?.[spec.primaryMetricKey] ?? 0);
                      const base = Number(acct.baseline_metrics_json?.[spec.primaryMetricKey] ?? 0);
                      return (
                        <tr key={acct.id} className="hover:bg-slate-50/60 dark:hover:bg-white/[0.02]">
                          <td className="px-4 py-2.5">
                            <div className="flex items-center gap-2.5">
                              <SocialBrandIcon channel={spec.brandIconKey} size={16} withBadge />
                              <div>
                                <p className="font-semibold text-slate-900 dark:text-white">
                                  {spec.name}
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                  @{acct.account_handle}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-2.5">
                            <TrustTierBadge tier={acct.verification_tier} />
                          </td>
                          <td className="px-4 py-2.5 text-right tabular-nums text-slate-500 dark:text-slate-400">
                            {formatCompactNumber(base)}
                          </td>
                          <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                            {formatCompactNumber(cur)}
                          </td>
                          <td className="px-4 py-2.5 text-right">
                            <DeltaPill value={cur - base} />
                          </td>
                          <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                            {Math.round(acct.authority_score)}/100
                          </td>
                          <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                            {Math.round(acct.momentum_score)}/100
                          </td>
                          <td className="px-4 py-2.5 text-right">
                            <button
                              type="button"
                              onClick={() => switchTab("platforms", acct.platform_id)}
                              className={STUDIO_TOKENS.secondaryBtn}
                            >
                              <span>Deep Dive</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Weekly Experiment & Algorithm Learning Log */}
          <div className="grid gap-5 lg:grid-cols-12">
            <form
              onSubmit={(e) => void handleCreateLog(e)}
              className={`space-y-3 p-5 lg:col-span-5 ${STUDIO_TOKENS.card}`}
            >
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Log Weekly Experiment / Algorithm Lesson
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={logPlatform}
                  onChange={(e) => setLogPlatform(e.target.value)}
                  className={STUDIO_TOKENS.select}
                >
                  <option value="all">All Platforms</option>
                  <option value="gsc">Google Search Console</option>
                  {PLATFORM_RUBRICS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <select
                  value={logType}
                  onChange={(e) => setLogType(e.target.value as LogEntryType)}
                  className={STUDIO_TOKENS.select}
                >
                  <option value="experiment">Experiment</option>
                  <option value="algorithm_shift">Algorithm Shift</option>
                  <option value="skill_learned">Skill Learned</option>
                  <option value="milestone">Milestone</option>
                  <option value="gsc_win">GSC Win</option>
                </select>
              </div>
              <input
                required
                value={logTitle}
                onChange={(e) => setLogTitle(e.target.value)}
                placeholder="e.g. Switched LinkedIn links to native PDF carousel + first comment"
                className={STUDIO_TOKENS.input}
              />
              <textarea
                rows={2}
                value={logTested}
                onChange={(e) => setLogTested(e.target.value)}
                placeholder="What did you test?"
                className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-900 focus:border-[#3B5BDB] focus:outline-none dark:border-white/10 dark:bg-[#14171D] dark:text-white"
              />
              <textarea
                required
                rows={2}
                value={logTakeaway}
                onChange={(e) => setLogTakeaway(e.target.value)}
                placeholder="Key takeaway & next repeatable playbook rule..."
                className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-900 focus:border-[#3B5BDB] focus:outline-none dark:border-white/10 dark:bg-[#14171D] dark:text-white"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  value={logImpact}
                  onChange={(e) => setLogImpact(e.target.value)}
                  placeholder="Impact (e.g. +3.2x saves)"
                  className={STUDIO_TOKENS.input}
                />
                <input
                  value={logBlogUrl}
                  onChange={(e) => setLogBlogUrl(e.target.value)}
                  placeholder="Linked playbook URL (optional)"
                  className={STUDIO_TOKENS.input}
                />
              </div>
              <button type="submit" disabled={savingLog} className={STUDIO_TOKENS.primaryBtn}>
                {savingLog && <Loader2 size={12} className="animate-spin" />}
                <span>Publish Experiment Entry</span>
              </button>
            </form>

            <div className={`space-y-3 p-5 lg:col-span-7 ${STUDIO_TOKENS.card}`}>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Recorded Experiments & Lessons ({logs.length})
              </h3>
              {logs.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No experiments logged yet. Documenting real wins & failures boosts your Consistency Score and powers your public authority feed.
                </p>
              ) : (
                <div className="space-y-3">
                  {logs.map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded-xl border border-slate-200/80 p-3.5 dark:border-white/[0.06]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-semibold uppercase text-slate-700 dark:bg-white/[0.06] dark:text-slate-300">
                              {entry.platform_id}
                            </span>
                            <span className="text-slate-500 dark:text-slate-400">
                              {entry.published_at.slice(0, 10)}
                            </span>
                            {entry.metric_impact && (
                              <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 font-semibold text-emerald-700 dark:text-emerald-300">
                                {entry.metric_impact}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs font-semibold text-slate-900 dark:text-white">
                            {entry.title}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleDeleteLog(entry.id)}
                          className="text-slate-400 hover:text-rose-500"
                          title="Delete entry"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {entry.key_takeaway}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : activeTab === "platforms" ? (
        /* ======================== TAB 4: INDIVIDUAL PER-PLATFORM DEEP DIVE ======================== */
        <div className="space-y-5">
          {/* 14-Platform Selector Rail */}
          <div className={`p-3 ${STUDIO_TOKENS.card}`}>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {PLATFORM_RUBRICS.map((spec) => {
                const connected = accountByPlatform.has(spec.id);
                const active = selectedPlatform === spec.id;
                return (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() => {
                      setSelectedPlatform(spec.id);
                      setCheckinOpen(false);
                      switchTab("platforms", spec.id);
                    }}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                      active
                        ? "border-[#3B5BDB] bg-[#3B5BDB]/10 text-slate-900 dark:border-[#4F6BFF] dark:bg-[#4F6BFF]/15 dark:text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-400 dark:hover:text-white"
                    }`}
                  >
                    <SocialBrandIcon channel={spec.brandIconKey} size={14} />
                    <span>{spec.shortName}</span>
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        connected ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-600"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {!selectedAccount ? (
            /* Add This Specific Platform Card */
            <div className={`p-6 ${STUDIO_TOKENS.card}`}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <SocialBrandIcon channel={selectedSpec.brandIconKey} size={22} withBadge />
                  <div>
                    <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                      Connect {selectedSpec.name} to Your Growth Tracker
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {selectedSpec.verificationHint}
                    </p>
                  </div>
                </div>
                <TrustTierBadge tier={selectedSpec.defaultTier} />
              </div>

              <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 text-xs text-slate-600 dark:border-white/[0.06] dark:bg-white/[0.02] dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">2027 Algorithm Focus:</strong>{" "}
                {selectedSpec.algorithmFocus2027}
              </div>

              <form onSubmit={(e) => void handleAddPlatform(e)} className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {selectedSpec.name} Handle / Username *
                  </label>
                  <input
                    required
                    value={addHandle}
                    onChange={(e) => setAddHandle(e.target.value)}
                    placeholder={selectedSpec.handlePlaceholder}
                    className={STUDIO_TOKENS.input}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Day-0 Starting {selectedSpec.primaryMetricLabel}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={addBaselinePrimary}
                    onChange={(e) => setAddBaselinePrimary(e.target.value)}
                    className={STUDIO_TOKENS.input}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Public Profile URL (optional — auto-filled if blank)
                  </label>
                  <input
                    value={addProfileUrl}
                    onChange={(e) => setAddProfileUrl(e.target.value)}
                    placeholder={selectedSpec.profileUrlTemplate.replace("{handle}", selectedSpec.handlePlaceholder)}
                    className={STUDIO_TOKENS.input}
                  />
                </div>
                {selectedSpec.supportsRssFeed && (
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Official RSS Feed URL (optional for custom domains)
                    </label>
                    <input
                      value={addFeedUrl}
                      onChange={(e) => setAddFeedUrl(e.target.value)}
                      placeholder="https://yourpub.substack.com/feed"
                      className={STUDIO_TOKENS.input}
                    />
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
                  <button type="submit" disabled={addingPlatform} className={STUDIO_TOKENS.primaryBtn}>
                    {addingPlatform ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />}
                    <span>Start Tracking {selectedSpec.name}</span>
                  </button>
                  {selectedSpec.studioOAuthProvider && (
                    <Link href="/studio/integrations" className={STUDIO_TOKENS.secondaryBtn}>
                      <span>Connect Official OAuth in Integrations</span>
                    </Link>
                  )}
                </div>
              </form>
            </div>
          ) : (
            /* Single-Platform Dedicated Cockpit */
            <div className="space-y-5">
              {/* Platform Cockpit Header */}
              <div className={`flex flex-wrap items-center justify-between gap-4 p-5 ${STUDIO_TOKENS.card}`}>
                <div className="flex items-center gap-3">
                  <SocialBrandIcon channel={selectedSpec.brandIconKey} size={22} withBadge />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                        {selectedSpec.name}
                      </h2>
                      <TrustTierBadge tier={selectedAccount.verification_tier} />
                      {selectedAccount.ownership_verified && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                          <Check size={11} />
                          <span>Owner Verified</span>
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <a
                        href={selectedAccount.profile_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-[#3B5BDB] dark:hover:text-[#7E96FF]"
                      >
                        <span>@{selectedAccount.account_handle}</span>
                        <ExternalLink size={11} />
                      </a>
                      <span>· Day-0: {selectedAccount.baseline_date}</span>
                      {selectedAccount.last_synced_at && (
                        <span>· Updated {selectedAccount.last_synced_at.slice(0, 10)}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={Boolean(syncingIds[selectedAccount.id])}
                    onClick={() => void handleSyncSingle(selectedAccount.id)}
                    className={STUDIO_TOKENS.secondaryBtn}
                  >
                    <RefreshCw
                      size={12}
                      className={syncingIds[selectedAccount.id] ? "animate-spin" : ""}
                    />
                    <span>Sync Live API / Feed</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openCheckinModal(selectedAccount)}
                    className={STUDIO_TOKENS.primaryBtn}
                  >
                    <FileCheck2 size={12} />
                    <span>Log Verified Check-In</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleRemovePlatform(selectedAccount.id, selectedSpec.name)}
                    className={STUDIO_TOKENS.ghostBtn}
                    title={`Stop tracking ${selectedSpec.name}`}
                  >
                    <Trash2 size={13} className="text-slate-400 hover:text-rose-500" />
                  </button>
                </div>
              </div>

              {/* Verified Check-In Panel */}
              {checkinOpen && (
                <form
                  onSubmit={(e) => void handleSubmitCheckin(e)}
                  className={`space-y-4 border-[#3B5BDB]/40 p-5 dark:border-[#4F6BFF]/40 ${STUDIO_TOKENS.card}`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                        Log Verified Check-In for {selectedSpec.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Attach an analytics screenshot (max 3 MB, SHA-256 hashed on R2) to earn <strong>Proof Audited</strong> status. Unbacked entries remain Self-Reported.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCheckinOpen(false)}
                      className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
                    >
                      <X size={15} />
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {selectedSpec.kpis.map((kpi) => (
                      <div key={kpi.key}>
                        <label className="mb-1 block text-[11px] font-medium text-slate-700 dark:text-slate-300">
                          {kpi.label} ({kpi.weight}%)
                        </label>
                        <input
                          type="number"
                          step="any"
                          min={0}
                          max={kpi.unit === "percent" ? 100 : undefined}
                          value={checkinMetrics[kpi.key] ?? ""}
                          onChange={(e) =>
                            setCheckinMetrics((prev) => ({
                              ...prev,
                              [kpi.key]: e.target.value,
                            }))
                          }
                          placeholder={String(kpi.defaultTarget)}
                          className={STUDIO_TOKENS.input}
                        />
                      </div>
                    ))}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-slate-700 dark:text-slate-300">
                        Analytics Proof Screenshot (PNG/JPG/WebP, ≤ 3 MB)
                      </label>
                      <label className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 text-xs text-slate-600 hover:border-[#3B5BDB] dark:border-white/15 dark:text-slate-300">
                        <ImagePlus size={14} />
                        <span className="truncate">
                          {checkinProofName || "Attach Analytics Proof Image (Optional)"}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={(e) =>
                            handleProofFileChange(e.target.files?.[0] ?? null)
                          }
                        />
                      </label>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-slate-700 dark:text-slate-300">
                        Check-In Note (optional)
                      </label>
                      <input
                        value={checkinNote}
                        onChange={(e) => setCheckinNote(e.target.value)}
                        placeholder="e.g. Week 2 check-in after shipping 3 carousels"
                        className={STUDIO_TOKENS.input}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setCheckinOpen(false)}
                      className={STUDIO_TOKENS.secondaryBtn}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingCheckin}
                      className={STUDIO_TOKENS.primaryBtn}
                    >
                      {savingCheckin && <Loader2 size={12} className="animate-spin" />}
                      <span>Save & Hash to Ledger</span>
                    </button>
                  </div>
                </form>
              )}

              {/* Dual-Axis KPI Strip for This Platform */}
              <StudioKpiStrip
                items={[
                  {
                    label: selectedSpec.primaryMetricLabel,
                    value: formatCompactNumber(selectedScoreDetail?.primaryCurrent ?? 0),
                    detail: `Day-0: ${formatCompactNumber(selectedScoreDetail?.primaryBaseline ?? 0)} (${
                      (selectedScoreDetail?.primaryDelta ?? 0) >= 0 ? "+" : ""
                    }${formatCompactNumber(selectedScoreDetail?.primaryDelta ?? 0)})`,
                    tone: (selectedScoreDetail?.primaryDelta ?? 0) > 0 ? "success" : "neutral",
                  },
                  {
                    label: "Platform Authority Level",
                    value: `${Math.round(selectedAccount.authority_score)}/100`,
                    detail: "Logarithmic scale & KPI health",
                  },
                  {
                    label: "Platform Growth Momentum",
                    value: `${Math.round(selectedAccount.momentum_score)}/100`,
                    detail: `FGI ${selectedScoreDetail?.fgiRaw ?? 0}`,
                    tone: selectedAccount.momentum_score >= 50 ? "success" : "neutral",
                  },
                  {
                    label: selectedSpec.reachMetricLabel,
                    value: formatCompactNumber(selectedScoreDetail?.reachCurrent ?? 0),
                    detail: `${selectedPlatformSnapshots.length} logged snapshots`,
                  },
                ]}
              />

              {/* Platform Chart + Custom 5-KPI Rubric Breakdown */}
              <div className="grid gap-5 lg:grid-cols-12">
                <div className={`p-5 lg:col-span-7 ${STUDIO_TOKENS.card}`}>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {selectedSpec.name} Progress ({chartScale === "delta" ? "+Δ Since Day 0" : "Absolute"})
                  </h3>
                  <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
                    {selectedSpec.algorithmFocus2027}
                  </p>
                  <DailyComboGrowthChart
                    data={selectedPlatformChartPoints.map((p) => ({
                      date: p.date,
                      total: p.primary,
                      cumulativeDelta: p.primaryDelta,
                      dailyDelta: p.dailyDelta,
                    }))}
                    mode={chartScale}
                    valueLabel={selectedSpec.primaryMetricLabel}
                    accent={selectedSpec.color}
                    height={235}
                  />

                  {/* Ownership Verification Bar */}
                  {!selectedAccount.ownership_verified && (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-white/[0.02]">
                      <div className="text-xs">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          Lock Account Ownership
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Paste token{" "}
                          <code className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-[11px] text-slate-900 dark:bg-white/10 dark:text-white">
                            {selectedAccount.challenge_token}
                          </code>{" "}
                          into your profile bio or website.
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            void navigator.clipboard.writeText(selectedAccount.challenge_token);
                            setCopiedToken(true);
                            setTimeout(() => setCopiedToken(false), 1800);
                          }}
                          className={STUDIO_TOKENS.secondaryBtn}
                        >
                          {copiedToken ? <Check size={12} /> : <Copy size={12} />}
                          <span>{copiedToken ? "Copied" : "Copy Token"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleVerifyOwnership(selectedAccount.id)}
                          className={STUDIO_TOKENS.primaryBtn}
                        >
                          <span>Verify Ownership</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Custom Weighted 5-KPI Rubric Breakdown */}
                <div className={`space-y-3 p-5 lg:col-span-5 ${STUDIO_TOKENS.card}`}>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Custom {selectedSpec.name} 2027 Rubric (100%)
                  </h3>
                  <div className="space-y-3">
                    {(selectedScoreDetail?.rubricBreakdown || []).map((item) => (
                      <div key={item.key} className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-medium text-slate-700 dark:text-slate-200">
                            {item.shortLabel}{" "}
                            <span className="text-[11px] text-slate-400">({item.weight}%)</span>
                          </span>
                          <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                            {item.unit === "percent"
                              ? `${item.current}%`
                              : formatCompactNumber(item.current)}{" "}
                            <span className="font-normal text-slate-400">
                              ({item.weightedContribution.toFixed(1)}/{item.weight} pts)
                            </span>
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.06]">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${Math.min(100, Math.max(3, Math.round(item.score)))}%`,
                              backgroundColor: selectedSpec.color,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Platform Snapshot Audit Timeline */}
              <div className={`overflow-hidden ${STUDIO_TOKENS.card}`}>
                <div className="border-b border-slate-200 px-4 py-3 dark:border-white/[0.08]">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    SHA-256 Hash-Chained Snapshot History ({selectedPlatformSnapshots.length})
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  {selectedPlatformSnapshots.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                      No snapshots recorded for {selectedSpec.name} yet. Click <strong>Sync Live API / Feed</strong> or <strong>Log Verified Check-In</strong> above.
                    </div>
                  ) : (
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] uppercase tracking-wider text-slate-500 dark:border-white/[0.08] dark:bg-white/[0.02] dark:text-slate-400">
                        <tr>
                          <th className="px-4 py-2.5">Date</th>
                          <th className="px-4 py-2.5 text-right">{selectedSpec.primaryMetricLabel}</th>
                          <th className="px-4 py-2.5">Tier</th>
                          <th className="px-4 py-2.5 text-right">Auth / Mom</th>
                          <th className="px-4 py-2.5">Proof</th>
                          <th className="px-4 py-2.5">SHA-256</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                        {selectedPlatformSnapshots.map((snap) => (
                          <tr key={snap.id} className="hover:bg-slate-50/60 dark:hover:bg-white/[0.02]">
                            <td className="px-4 py-2.5 font-medium tabular-nums text-slate-900 dark:text-white">
                              {snap.snapshot_date}
                              {snap.anomaly_flag && (
                                <span
                                  title={snap.anomaly_reason}
                                  className="ml-1.5 inline-flex items-center gap-0.5 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300"
                                >
                                  <AlertTriangle size={10} />
                                  Anomaly
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                              {formatCompactNumber(
                                Number(snap.metrics_json?.[selectedSpec.primaryMetricKey] ?? 0),
                              )}
                            </td>
                            <td className="px-4 py-2.5">
                              <TrustTierBadge tier={snap.verification_tier} compact />
                            </td>
                            <td className="px-4 py-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300">
                              {Math.round(snap.authority_score)} / {Math.round(snap.momentum_score)}
                            </td>
                            <td className="px-4 py-2.5">
                              {snap.proof_url ? (
                                <button
                                  type="button"
                                  onClick={() => setProofLightboxUrl(snap.proof_url)}
                                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#3B5BDB] hover:underline dark:text-[#7E96FF]"
                                >
                                  <Eye size={11} />
                                  <span>Receipt</span>
                                </button>
                              ) : (
                                <span className="text-[11px] text-slate-400">—</span>
                              )}
                            </td>
                            <td className="px-4 py-2.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                              {snap.row_sha256.slice(0, 14)}…
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ======================== TAB 5: PUBLIC PROOF, EMBED PIPELINE & LIVING FAQS ======================== */
        <div className="space-y-6">
        <StudioEmbedBuilderPanel
          profile={profile}
          accounts={accounts}
          embeds={embeds}
          embedWidgetsMax={ent?.embedWidgetsMax ?? 1}
          publicGscOptInUnlocked={Boolean(ent?.publicGscOptInUnlocked)}
          headlessApiUnlocked={Boolean(ent?.headlessApiUnlocked)}
          onChanged={() => void loadWorkspace()}
        />

        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) => void handleSaveProfile(e)}
            className={`space-y-4 p-5 lg:col-span-7 ${STUDIO_TOKENS.card}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Public Verifiable Authority Profile Settings
              </h2>
              {profile.is_public && (
                <Link
                  href={`/social-tracker/${profile.handle}`}
                  target="_blank"
                  className={STUDIO_TOKENS.secondaryBtn}
                >
                  <ExternalLink size={12} />
                  <span>Open Live Public Page</span>
                </Link>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Public Handle
                </label>
                <input
                  required
                  value={handleInput}
                  onChange={(e) => setHandleInput(slugifyHandle(e.target.value))}
                  className={STUDIO_TOKENS.input}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Display Name
                </label>
                <input
                  required
                  value={displayNameInput}
                  onChange={(e) => setDisplayNameInput(e.target.value)}
                  className={STUDIO_TOKENS.input}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Headline
              </label>
              <input
                value={headlineInput}
                onChange={(e) => setHeadlineInput(e.target.value)}
                className={STUDIO_TOKENS.input}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Short Bio
              </label>
              <textarea
                rows={2}
                value={bioInput}
                onChange={(e) => setBioInput(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-900 focus:border-[#3B5BDB] focus:outline-none dark:border-white/10 dark:bg-[#14171D] dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Origin / 2027 Journey Story
              </label>
              <textarea
                rows={3}
                value={founderStoryInput}
                onChange={(e) => setFounderStoryInput(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-900 focus:border-[#3B5BDB] focus:outline-none dark:border-white/10 dark:bg-[#14171D] dark:text-white"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Website URL
                </label>
                <input
                  value={websiteUrlInput}
                  onChange={(e) => setWebsiteUrlInput(e.target.value)}
                  className={STUDIO_TOKENS.input}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Monthly Referral Goal
                </label>
                <input
                  type="number"
                  min={0}
                  value={referralGoalInput}
                  onChange={(e) => setReferralGoalInput(e.target.value)}
                  className={STUDIO_TOKENS.input}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Current Monthly Referrals
                </label>
                <input
                  type="number"
                  min={0}
                  value={currentReferralsInput}
                  onChange={(e) => setCurrentReferralsInput(e.target.value)}
                  className={STUDIO_TOKENS.input}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Wayback Machine Day-0 Snapshot URL (optional)
                </label>
                <input
                  value={waybackBaseInput}
                  onChange={(e) => setWaybackBaseInput(e.target.value)}
                  placeholder="https://web.archive.org/web/..."
                  className={STUDIO_TOKENS.input}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Wayback Machine Latest Archive URL (optional)
                </label>
                <input
                  value={waybackLatestInput}
                  onChange={(e) => setWaybackLatestInput(e.target.value)}
                  placeholder="https://web.archive.org/web/..."
                  className={STUDIO_TOKENS.input}
                />
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 dark:border-white/[0.06] dark:bg-white/[0.02]">
              <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-slate-800 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={isPublicInput}
                  onChange={(e) => setIsPublicInput(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#3B5BDB]"
                />
                <span>Make /social-tracker/{handleInput || "..."} publicly verifiable</span>
              </label>

              <label
                className={`flex items-center gap-2.5 text-xs font-medium ${
                  ent?.publicGscOptInUnlocked
                    ? "cursor-pointer text-slate-800 dark:text-slate-200"
                    : "cursor-not-allowed text-slate-400"
                }`}
              >
                <input
                  type="checkbox"
                  disabled={!ent?.publicGscOptInUnlocked}
                  checked={showGscPublicInput}
                  onChange={(e) => setShowGscPublicInput(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#3B5BDB]"
                />
                <span className="inline-flex items-center gap-1.5">
                  {!ent?.publicGscOptInUnlocked && <Lock size={11} />}
                  <span>
                    Display verified Google Search Console clicks/impressions publicly (Pro+ — keeps individual keywords private!)
                  </span>
                </span>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-2">
                {profile.is_public && (
                  <>
                    <a
                      href={`/api/social-tracker/${profile.handle}/ledger.json`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={STUDIO_TOKENS.secondaryBtn}
                    >
                      <Download size={12} />
                      <span>Ledger JSON</span>
                    </a>
                    <a
                      href={`/api/social-tracker/${profile.handle}/ledger.csv`}
                      className={STUDIO_TOKENS.secondaryBtn}
                    >
                      <Download size={12} />
                      <span>Ledger CSV</span>
                    </a>
                  </>
                )}
              </div>
              <button type="submit" disabled={savingProfile} className={STUDIO_TOKENS.primaryBtn}>
                {savingProfile && <Loader2 size={13} className="animate-spin" />}
                <span>Save Public Proof Settings</span>
              </button>
            </div>
          </form>

          {/* Living FAQs Manager */}
          <div className={`space-y-4 p-5 lg:col-span-5 ${STUDIO_TOKENS.card}`}>
            <div>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <BookOpen size={14} className="text-[#3B5BDB] dark:text-[#4F6BFF]" />
                <span>Living FAQs ({faqs.length})</span>
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Questions & answers learned during your real growth journey — emitted with FAQPage JSON-LD on your public profile.
              </p>
            </div>

            <form onSubmit={(e) => void handleCreateFaq(e)} className="space-y-2.5">
              <select
                value={faqPlatform}
                onChange={(e) => setFaqPlatform(e.target.value)}
                className={`w-full ${STUDIO_TOKENS.select}`}
              >
                <option value="all">General / Multi-Platform</option>
                <option value="gsc">Google Search Console</option>
                {PLATFORM_RUBRICS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <input
                required
                value={faqQuestion}
                onChange={(e) => setFaqQuestion(e.target.value)}
                placeholder="Question (e.g. Does posting links in LinkedIn comments still help in 2027?)"
                className={STUDIO_TOKENS.input}
              />
              <textarea
                required
                rows={3}
                value={faqAnswer}
                onChange={(e) => setFaqAnswer(e.target.value)}
                placeholder="Evidence-backed answer from your real experiment..."
                className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-900 focus:border-[#3B5BDB] focus:outline-none dark:border-white/10 dark:bg-[#14171D] dark:text-white"
              />
              <button type="submit" disabled={savingFaq} className={STUDIO_TOKENS.primaryBtn}>
                {savingFaq && <Loader2 size={12} className="animate-spin" />}
                <span>Add Living FAQ</span>
              </button>
            </form>

            <div className="space-y-2.5 pt-2">
              {faqs.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200/80 p-3 dark:border-white/[0.06]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                      {item.question}
                    </p>
                    <button
                      type="button"
                      onClick={() => void handleDeleteFaq(item.id)}
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{item.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        </div>
      )}

      {/* Proof Receipt Lightbox Modal */}
      {proofLightboxUrl && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setProofLightboxUrl(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-3xl overflow-auto rounded-2xl border border-white/15 bg-[#181C24] p-4"
          >
            <div className="mb-3 flex items-center justify-between text-xs text-white">
              <span className="font-semibold">SHA-256 Verified Analytics Proof Receipt</span>
              <button
                type="button"
                onClick={() => setProofLightboxUrl(null)}
                className="rounded-lg p-1 hover:bg-white/10"
              >
                <X size={15} />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={proofLightboxUrl}
              alt="Analytics proof receipt"
              className="max-h-[75vh] w-auto rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </StudioPageCanvas>
  );
}
