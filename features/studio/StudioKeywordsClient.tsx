"use client";

import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { tryAcquireStudioActionLock } from "@/lib/studio/action-lock";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CalendarPlus,
  Check,
  CheckCircle2,
  ExternalLink,
  FileSearch,
  FileSpreadsheet,
  FileText,
  Loader2,
  Lock,
  MoreHorizontal,
  Plus,
  Search,
  Share2,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  DEFAULT_STUDIO_PAGE_SIZE,
  STUDIO_TOKENS,
  StudioErrorAlert,
  StudioFilterBar,
  StudioPageCanvas,
  StudioPageHeader,
  StudioPaginationBar,
  StudioPipelineProgressCard,
  StudioStatusBadge,
  StudioTableShell,
  paginateItems,
} from "./ui";
import {
  studioApiPost,
  type StudioApiClientError,
} from "@/lib/studio/studio-api-client";
import {
  syncKeywordsToCloud,
  syncSiteToCloud,
} from "@/lib/studio/cloud-sync-client";
import {
  addPlannerItemOptimistic,
  loadStudioState,
  saveStudioStateOptimistic,
  subscribeStudioState,
} from "@/lib/studio/store";
import {
  classifyManualKeyword,
  createSeededWriterProject,
  seedKeywordIntoWriterStudio,
} from "@/lib/studio/writer-bridge";
import {
  listWriterJobs,
  scheduleWriterJob,
} from "@/features/writer-workspace/background-writer-client";
import {
  countArticlesByKeyword,
  loadStudioArticleLibrary,
  reconcileKeywordStatuses,
  STUDIO_ARTICLES_CHANGED_EVENT,
  toggleArticlePublished,
  type StudioArticleEntry,
} from "@/lib/studio/article-library";
import QuotaUpgradeModal from "./QuotaUpgradeModal";
import {
  StudioCsvImportModal,
  type AnalyzedKeywordIdeaClient,
} from "./ui/StudioCsvImportModal";
import { StudioGscPageGapsPanel } from "./ui/StudioGscPageGapsPanel";
import ToolUrlInput from "@/features/tool-ui/ToolUrlInput";
import type {
  EditorialPlannerItem,
  KeywordDiscoveryMode,
  KeywordSourceSignal,
  PlannerClusterRole,
  SavedKeywordItem,
  StudioWorkspaceState,
} from "@/lib/studio/types";
import {
  getEarliestValidSlot,
  getNextRecommendedSlot,
  getTimeZoneDisplayLabel,
  getValidQuarterHourOptionsForDate,
  useAuthoritativeClock,
  zonedLocalDateTimeToUtcIso,
} from "@/lib/studio/local-datetime";

type BulkScheduleCadence =
  | "every_2_days"
  | "daily"
  | "hourly"
  | "every_3_days"
  | "every_4_days"
  | "weekly";

interface BulkScheduleRow {
  keywordId: string;
  keyword: string;
  title: string;
  role: PlannerClusterRole;
  dateKey: string;
  timeStr: string;
  autoShifted: boolean;
}

const BULK_CADENCE_OPTIONS: Array<{
  value: BulkScheduleCadence;
  label: string;
  hint: string;
}> = [
  {
    value: "every_2_days",
    label: "Every 2 Days (Smart Authority)",
    hint: "Schedules Pillar topics first and spaces Spokes every 2 days to protect E-E-A-T cadence.",
  },
  {
    value: "daily",
    label: "Daily (1 Day Apart)",
    hint: "Schedules one article per day at your preferred time, skipping any already-booked slots.",
  },
  {
    value: "hourly",
    label: "Same Day (Hourly)",
    hint: "Spaces articles 1 hour apart on the start date (rolls to the next day after 11:00 PM).",
  },
  {
    value: "every_3_days",
    label: "Every 3 Days",
    hint: "Balanced mid-week editorial cadence spaced 3 days apart.",
  },
  {
    value: "every_4_days",
    label: "Every 4 Days",
    hint: "Steady authority cadence spaced 4 days apart.",
  },
  {
    value: "weekly",
    label: "Weekly (7 Days Apart)",
    hint: "Publishes one flagship article each week on the same weekday.",
  },
];

function addCalendarDaysToKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y || 2026, (m || 1) - 1, (d || 1) + deltaDays);
  return calendarDateKey(dt);
}

function computeCollisionFreeBulkSlots(params: {
  keywords: SavedKeywordItem[];
  startDate: string;
  startTimeStr: string;
  cadence: BulkScheduleCadence;
  existingBookedIsos: string[];
  nowMs: number;
  timeZone: string;
}): BulkScheduleRow[] {
  const { keywords, startDate, startTimeStr, cadence, existingBookedIsos, nowMs, timeZone } =
    params;
  const sorted = [...keywords].sort((a, b) => {
    const aBroad = a.funnelStage === "tofu" || (a.kdEstimate ?? 50) >= 40 ? 0 : 1;
    const bBroad = b.funnelStage === "tofu" || (b.kdEstimate ?? 50) >= 40 ? 0 : 1;
    return aBroad - bBroad;
  });

  const occupiedIsos = [...existingBookedIsos];
  const dayStep =
    cadence === "daily"
      ? 1
      : cadence === "every_2_days"
        ? 2
        : cadence === "every_3_days"
          ? 3
          : cadence === "every_4_days"
            ? 4
            : cadence === "weekly"
              ? 7
              : 0;

  const [startH = 9, startM = 0] = startTimeStr.split(":").map(Number);
  const startTotalMinutes = startH * 60 + startM;

  return sorted.map((kw, idx) => {
    const role: PlannerClusterRole =
      idx === 0 || kw.funnelStage === "tofu" ? "pillar" : "spoke";

    let targetDateKey: string;
    let targetTimeStr: string;

    if (cadence === "hourly") {
      const totalMinutes = startTotalMinutes + idx * 60;
      const extraDays = Math.floor(totalMinutes / (24 * 60));
      const modMinutes = totalMinutes % (24 * 60);
      const hh = Math.floor(modMinutes / 60);
      const mm = Math.floor((modMinutes % 60) / 15) * 15;
      targetDateKey = addCalendarDaysToKey(startDate, extraDays);
      targetTimeStr = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
    } else {
      targetDateKey = addCalendarDaysToKey(startDate, idx * dayStep);
      targetTimeStr = startTimeStr;
    }

    let chosenDateKey = targetDateKey;
    let chosenTimeStr = targetTimeStr;
    let autoShifted = false;

    for (let dayOffset = 0; dayOffset < 60; dayOffset++) {
      const probeDate = addCalendarDaysToKey(targetDateKey, dayOffset);
      const validOpts = getValidQuarterHourOptionsForDate(
        probeDate,
        nowMs,
        timeZone,
        5,
        occupiedIsos,
      );
      const freeOpts = validOpts.filter((opt) => !opt.booked);
      if (freeOpts.length === 0) continue;

      if (dayOffset === 0) {
        const exact = freeOpts.find((opt) => opt.value === targetTimeStr);
        if (exact) {
          chosenDateKey = probeDate;
          chosenTimeStr = exact.value;
          break;
        }
        const laterSameDay = freeOpts.find((opt) => opt.value > targetTimeStr);
        if (laterSameDay) {
          chosenDateKey = probeDate;
          chosenTimeStr = laterSameDay.value;
          autoShifted = true;
          break;
        }
      } else {
        const preferred =
          freeOpts.find((opt) => opt.value === startTimeStr) ||
          freeOpts.find((opt) => opt.value >= "09:00") ||
          freeOpts[0];
        if (preferred) {
          chosenDateKey = probeDate;
          chosenTimeStr = preferred.value;
          autoShifted = true;
          break;
        }
      }
    }

    occupiedIsos.push(zonedLocalDateTimeToUtcIso(chosenDateKey, chosenTimeStr, timeZone));

    return {
      keywordId: kw.id,
      keyword: kw.keyword,
      title: kw.suggestedTitle || kw.keyword,
      role,
      dateKey: chosenDateKey,
      timeStr: chosenTimeStr,
      autoShifted,
    };
  });
}
import { calendarDateKey } from "./planner-calendar";
import { isBrandProfileSite } from "@/lib/studio/site-scope";
import {
  getLockedSocialPlatformsForKeyword,
  loadStandaloneCampaigns,
  saveStandaloneCampaign,
  STUDIO_CAMPAIGNS_CHANGED_EVENT,
  STUDIO_SOCIAL_CHANNELS,
  type StudioSocialChannelId,
} from "@/lib/studio/social-infographic-bridge";
import { saveStructuredSocialRecord } from "@/lib/studio/structured-social-store";
import type { StructuredSocialPayload } from "@/lib/studio/social-prompts";
import { SocialBrandIcon } from "./SocialBrandIcon";
import {
  invalidateStudioQuotaCache,
  useStudioQuota,
} from "@/lib/billing/use-studio-quota";

const DISCOVERY_MODE_OPTIONS: Array<{
  value: KeywordDiscoveryMode;
  label: string;
  hint: string;
}> = [
  { value: "smart-mix", label: "Smart Mix", hint: "Balanced questions, comparisons & guides" },
  { value: "questions-paa", label: "Questions & PAA", hint: "AnswerThePublic & People Also Ask queries" },
  { value: "comparisons-commercial", label: "Comparisons & Buyer", hint: "vs, best, pricing & alternatives" },
  { value: "quick-wins", label: "Quick Wins", hint: "Long-tail checklists, mistakes & weak SERPs" },
  { value: "gsc-opportunities", label: "GSC Opportunities", hint: "Expand real Search Console demand" },
];

const MARKET_COUNTRY_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "us", label: "US" },
  { value: "gb", label: "UK" },
  { value: "ca", label: "CA" },
  { value: "au", label: "AU" },
  { value: "in", label: "IN" },
  { value: "pk", label: "PK" },
  { value: "de", label: "DE" },
  { value: "global", label: "Global" },
];

function getSourceSignalMeta(signal?: KeywordSourceSignal): {
  label: string;
  className: string;
} | null {
  if (!signal) return null;
  switch (signal) {
    case "people-also-ask":
      return {
        label: "PAA",
        className:
          "border-violet-300/60 bg-violet-50 text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-300",
      };
    case "google-suggest":
      return {
        label: "Google Suggest",
        className:
          "border-sky-300/60 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300",
      };
    case "youtube-suggest":
      return {
        label: "YouTube",
        className:
          "border-rose-300/60 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300",
      };
    case "related-search":
      return {
        label: "Related",
        className:
          "border-indigo-300/60 bg-indigo-50 text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300",
      };
    case "gsc-live":
      return {
        label: "GSC Live",
        className:
          "border-emerald-300/60 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300",
      };
    case "dataforseo":
      return {
        label: "DataForSEO",
        className:
          "border-indigo-300/60 bg-indigo-50 text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300",
      };
    case "ai-strategy":
      return {
        label: "AI Angle",
        className:
          "border-slate-200 bg-slate-100/80 text-slate-600 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-400",
      };
    default:
      return null;
  }
}

export default function StudioKeywordsClient() {
  const router = useRouter();
  const [studio, setStudio] = useState<StudioWorkspaceState>(loadStudioState);
  const [activeTab, setActiveTab] = useState<"new-ideas" | "existing-gaps">(
    "new-ideas",
  );
  const [focusTopic, setFocusTopic] = useState("");
  const [discoveryMode, setDiscoveryMode] =
    useState<KeywordDiscoveryMode>("smart-mix");
  const [countryCode, setCountryCode] = useState<string>("us");
  const [discoveringAi, setDiscoveringAi] = useState(false);
  const [discoveryNote, setDiscoveryNote] = useState("");
  const [discoveryError, setDiscoveryError] =
    useState<StudioApiClientError | null>(null);
  const [newlyAddedIds, setNewlyAddedIds] = useState<Set<string>>(() => new Set());
  const [keywordPage, setKeywordPage] = useState(1);
  const [bulkInput, setBulkInput] = useState("");
  const [showAiDiscovery, setShowAiDiscovery] = useState(false);
  const [showManualAdd, setShowManualAdd] = useState(false);
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [keywordSearch, setKeywordSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "to-write" | "in-progress" | "completed" | "all"
  >("to-write");
  const [activeCluster, setActiveCluster] = useState("all");
  const [articles, setArticles] = useState<StudioArticleEntry[]>([]);
  const [launchingId, setLaunchingId] = useState<string | null>(null);
  const [upgradeReason, setUpgradeReason] = useState("");
  const [unlimitedTesting, setUnlimitedTesting] = useState(false);

  // Tab 2: Existing Page Gap selector
  const [selectedExistingUrl, setSelectedExistingUrl] = useState("");

  // 3-dot row action menu & Social-Only post generator modal state
  const [openActionMenu, setOpenActionMenu] = useState<{
    item: SavedKeywordItem;
    top: number;
    left: number;
    openUp: boolean;
  } | null>(null);
  const [campaignsVersion, setCampaignsVersion] = useState(0);
  const [socialModalKeyword, setSocialModalKeyword] =
    useState<SavedKeywordItem | null>(null);
  const [selectedSocialPlatforms, setSelectedSocialPlatforms] = useState<
    Set<StudioSocialChannelId>
  >(() => new Set());
  const [socialGenBusy, setSocialGenBusy] = useState(false);
  const [socialGenProgress, setSocialGenProgress] = useState<{
    current: number;
    total: number;
    currentLabel: string;
  } | null>(null);
  const [socialGenResult, setSocialGenResult] = useState<{
    generated: StudioSocialChannelId[];
    failed: StudioSocialChannelId[];
    campaignId: string;
  } | null>(null);
  const [socialGenError, setSocialGenError] = useState("");
  const liveQuota = useStudioQuota();
  const plannerLocked = liveQuota.isModuleLocked("editorial_planner");

  useEffect(() => {
    const bump = () => setCampaignsVersion((v) => v + 1);
    window.addEventListener(STUDIO_CAMPAIGNS_CHANGED_EVENT, bump);
    return () =>
      window.removeEventListener(STUDIO_CAMPAIGNS_CHANGED_EVENT, bump);
  }, []);

  useEffect(() => {
    if (!openActionMenu) return;
    const close = () => setOpenActionMenu(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("click", close);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("click", close);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [openActionMenu]);

  useEffect(() => {
    const initial = loadStudioState();
    setStudio(initial);
    const firstSite =
      initial.sites.find((s) => s.id === initial.activeSiteId) ||
      initial.sites[0];
    if (firstSite?.sitemapUrls?.[0]?.url) {
      setSelectedExistingUrl(firstSite.sitemapUrls[0].url);
    }

    fetch("/api/studio/runtime")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.unlimitedTesting === "boolean") {
          setUnlimitedTesting(Boolean(data.unlimitedTesting));
        }
      })
      .catch(() => {});

    return subscribeStudioState(() => setStudio(loadStudioState()));
  }, []);

  const activeSite =
    studio.sites.find((s) => s.id === studio.activeSiteId) ||
    studio.sites[0] ||
    null;
  const isCustomWorkspace = activeSite ? isBrandProfileSite(activeSite) : false;
  const autoDiscoverTriggeredRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const syncArticles = () => {
      const { sites } = loadStudioState();
      void loadStudioArticleLibrary(activeSite, sites)
        .then((all) => {
          if (cancelled) return;
          setArticles(all);
          saveStudioStateOptimistic((prev) => {
            const scoped = prev.keywords.filter((k) => (k.siteId || "general") === (activeSite?.id || "general"));
            const reconciled = reconcileKeywordStatuses(scoped, all, prev.sites);
            if (!reconciled) return prev;
            const updated = new Map(reconciled.map((k) => [k.id, k]));
            return { ...prev, keywords: prev.keywords.map((k) => updated.get(k.id) || k) };
          });
        })
        .catch(() => {});
    };

    syncArticles();
    window.addEventListener(STUDIO_ARTICLES_CHANGED_EVENT, syncArticles);
    return () => {
      cancelled = true;
      window.removeEventListener(STUDIO_ARTICLES_CHANGED_EVENT, syncArticles);
    };
  }, [activeSite?.id]);

  const siteKeywords = useMemo(() => {
    const scoped = activeSite
      ? studio.keywords.filter((k) => k.siteId === activeSite.id)
      : studio.keywords.filter((k) => k.siteId === "general");
    // Exclude legacy sitemap-fallback rows ("Published topics" / existing-page placeholders) from New Ideas
    return scoped.filter(
      (k) =>
        !(
          k.articleAngle === "Review the existing page for this search topic." &&
          k.cannibalizationStatus === "optimize-existing"
        ),
    );
  }, [studio.keywords, activeSite]);

  const sitePagePlans = useMemo(
    () =>
      activeSite
        ? studio.pageOptimizations.filter((p) => p.siteId === activeSite.id)
        : studio.pageOptimizations.filter((p) => p.siteId === "general"),
    [studio.pageOptimizations, activeSite],
  );

  const clock = useAuthoritativeClock();
  const clientTimeZone = clock.timeZone;
  const earliestSlot = useMemo(
    () => getEarliestValidSlot(clock.nowMs, clientTimeZone, 5),
    [clock.nowMs, clientTimeZone],
  );
  const [selectedKeywordIds, setSelectedKeywordIds] = useState<Set<string>>(() => new Set());
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [bulkStartDate, setBulkStartDate] = useState(() => earliestSlot.dateKey);
  const [bulkTimeStr, setBulkTimeStr] = useState(() => earliestSlot.timeStr);
  const [bulkCadence, setBulkCadence] = useState<BulkScheduleCadence>("every_2_days");
  const [bulkMode, setBulkMode] = useState<"plan_only" | "auto_generate">("plan_only");
  const [bulkSaving, setBulkSaving] = useState(false);
  const [bulkError, setBulkError] = useState("");
  const [bulkCloudBookedIsos, setBulkCloudBookedIsos] = useState<string[]>([]);
  const [bulkItemSlots, setBulkItemSlots] = useState<BulkScheduleRow[]>([]);

  const selectedSchedulableKeywords = useMemo(
    () =>
      siteKeywords.filter(
        (k) =>
          selectedKeywordIds.has(k.id) &&
          k.status !== "written" &&
          k.status !== "published",
      ),
    [siteKeywords, selectedKeywordIds],
  );

  const existingCalendarBookedIsos = useMemo(() => {
    const nowRef = clock.nowMs || Date.now();
    const isos: string[] = [...bulkCloudBookedIsos];
    for (const item of studio.plannerItems) {
      if (item.status === "published") continue;
      if (item.scheduledRunAtIso) {
        const ms = Date.parse(item.scheduledRunAtIso);
        if (Number.isFinite(ms) && ms > nowRef) {
          isos.push(item.scheduledRunAtIso);
        }
      }
    }
    return isos;
  }, [bulkCloudBookedIsos, studio.plannerItems, clock.nowMs]);

  const validBulkTimeOptions = useMemo(
    () =>
      getValidQuarterHourOptionsForDate(
        bulkStartDate,
        clock.nowMs,
        clientTimeZone,
        5,
        existingCalendarBookedIsos,
      ),
    [bulkStartDate, clock.nowMs, clientTimeZone, existingCalendarBookedIsos],
  );

  useEffect(() => {
    if (!bulkStartDate || bulkStartDate < earliestSlot.dateKey) {
      setBulkStartDate(earliestSlot.dateKey);
      setBulkTimeStr(earliestSlot.timeStr);
      return;
    }
    const freeOpts = validBulkTimeOptions.filter((opt) => !opt.booked);
    if (
      freeOpts.length > 0 &&
      !freeOpts.some((opt) => opt.value === bulkTimeStr)
    ) {
      setBulkTimeStr(freeOpts[0].value);
    }
  }, [earliestSlot.dateKey, earliestSlot.timeStr, bulkStartDate, bulkTimeStr, validBulkTimeOptions]);

  const rebuildBulkItemSlots = (
    startDate: string,
    startTime: string,
    cadence: BulkScheduleCadence,
    bookedIsos: string[],
  ) => {
    setBulkItemSlots(
      computeCollisionFreeBulkSlots({
        keywords: selectedSchedulableKeywords,
        startDate,
        startTimeStr: startTime,
        cadence,
        existingBookedIsos: bookedIsos,
        nowMs: clock.nowMs,
        timeZone: clientTimeZone,
      }),
    );
  };

  const statusCounts = useMemo(() => {
    let toWrite = 0;
    let inProgress = 0;
    let completed = 0;
    for (const k of siteKeywords) {
      if (k.status === "drafting") inProgress++;
      else if (k.status === "written" || k.status === "published") completed++;
      else toWrite++;
    }
    return { toWrite, inProgress, completed, all: siteKeywords.length };
  }, [siteKeywords]);

  const articleCountsByKeyword = useMemo(
    () => countArticlesByKeyword(articles),
    [articles],
  );

  const statusFilteredKeywords = useMemo(() => {
    if (statusFilter === "to-write") {
      return siteKeywords.filter(
        (k) => k.status === "backlog" || k.status === "planned",
      );
    }
    if (statusFilter === "in-progress") {
      return siteKeywords.filter((k) => k.status === "drafting");
    }
    if (statusFilter === "completed") {
      return siteKeywords.filter(
        (k) => k.status === "written" || k.status === "published",
      );
    }
    return siteKeywords;
  }, [siteKeywords, statusFilter]);

  const clusters = useMemo(() => {
    const names = new Set(statusFilteredKeywords.map((k) => k.clusterName));
    return ["all", ...Array.from(names)];
  }, [statusFilteredKeywords]);

  useEffect(() => {
    if (activeCluster !== "all" && !clusters.includes(activeCluster)) {
      setActiveCluster("all");
    }
  }, [activeCluster, clusters]);

  const filteredKeywords = useMemo(() => {
    const q = keywordSearch.trim().toLowerCase();
    return statusFilteredKeywords.filter((k) => {
      if (activeCluster !== "all" && k.clusterName !== activeCluster) {
        return false;
      }
      if (!q) return true;
      return (
        k.keyword.toLowerCase().includes(q) ||
        k.suggestedTitle.toLowerCase().includes(q) ||
        k.clusterName.toLowerCase().includes(q) ||
        (k.articleAngle || "").toLowerCase().includes(q)
      );
    });
  }, [statusFilteredKeywords, activeCluster, keywordSearch]);

  useEffect(() => {
    setKeywordPage(1);
  }, [activeCluster, activeTab, statusFilter, keywordSearch, activeSite?.id]);

  useEffect(() => {
    if (isCustomWorkspace && activeTab === "existing-gaps") {
      setActiveTab("new-ideas");
    }
  }, [isCustomWorkspace, activeTab]);

  useEffect(() => {
    if (activeTab !== "new-ideas") {
      setNewlyAddedIds((prev) => (prev.size > 0 ? new Set() : prev));
    }
  }, [activeTab]);

  useEffect(() => {
    setNewlyAddedIds((prev) => (prev.size > 0 ? new Set() : prev));
  }, [activeSite?.id]);

  const paginatedKeywords = useMemo(
    () => paginateItems(filteredKeywords, keywordPage, DEFAULT_STUDIO_PAGE_SIZE),
    [filteredKeywords, keywordPage],
  );

  const openSocialModalForKeyword = (item: SavedKeywordItem) => {
    setOpenActionMenu(null);
    setSocialModalKeyword(item);
    setSelectedSocialPlatforms(new Set());
    setSocialGenResult(null);
    setSocialGenError("");
    setSocialGenProgress(null);
  };

  const socialModalLockedMap = useMemo(() => {
    if (!socialModalKeyword) return {} as Record<string, string>;
    void campaignsVersion;
    return getLockedSocialPlatformsForKeyword(
      socialModalKeyword.keyword,
      activeSite?.id,
    );
  }, [socialModalKeyword, activeSite?.id, campaignsVersion]);

  const handleGenerateKeywordSocialPosts = async () => {
    if (!socialModalKeyword || socialGenBusy) return;
    const targets = Array.from(selectedSocialPlatforms).filter(
      (ch) => !socialModalLockedMap[ch.toLowerCase()],
    );
    if (targets.length === 0) return;

    setSocialGenBusy(true);
    setSocialGenError("");
    setSocialGenResult(null);

    const kw = socialModalKeyword.keyword.trim();
    const titleCased = kw.replace(/\b\w/g, (c) => c.toUpperCase());
    const headline =
      socialModalKeyword.suggestedTitle?.trim() ||
      `${titleCased}: Practical Breakdown`;
    const angle =
      socialModalKeyword.articleAngle?.trim() ||
      `Actionable ${kw} insights and structured takeaways.`;
    const points = [
      {
        title: `Core ${titleCased} Foundation`,
        detail: `Clarify goals and audience intent before publishing on ${kw}.`,
        metricValue: "1",
      },
      {
        title: "High-Signal Structure",
        detail: "Lead with concrete answers, proof points, and clean visuals.",
        metricValue: "2",
      },
      {
        title: "Avoid Common Pitfalls",
        detail: `Eliminate generic fluff and focus on real ${kw} examples.`,
        metricValue: "3",
      },
      {
        title: "Measure & Repurpose",
        detail: "Turn top performers into carousels, threads, and short-form scripts.",
        metricValue: "4",
      },
    ];

    const siteKey = activeSite?.id || "general";
    const existingCampaign = loadStandaloneCampaigns(activeSite?.id).find(
      (c) => (c.keyword || "").trim().toLowerCase() === kw.toLowerCase(),
    );
    const campaignId = existingCampaign?.id || `standalone-${Date.now()}`;
    const nowIso = new Date().toISOString();

    const generated: StudioSocialChannelId[] = [];
    const failed: StudioSocialChannelId[] = [];
    let quotaStopError = "";

    try {
      for (let i = 0; i < targets.length; i += 1) {
        const platform = targets[i]!;
        const meta = STUDIO_SOCIAL_CHANNELS.find((c) => c.id === platform);
        setSocialGenProgress({
          current: i + 1,
          total: targets.length,
          currentLabel: meta?.label || platform,
        });

        try {
          const res = await authorizedWebsiteFetch(
            "/api/studio/social-generate",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                platform,
                title: headline,
                primaryKeyword: kw,
                summary: angle,
                keyTakeaways: points.map((pt) => `${pt.title}: ${pt.detail}`),
                sectionHeadings: points.map((pt) => pt.title),
                canonicalUrl: activeSite?.url || undefined,
                brandName: activeSite?.name || undefined,
                angleNote: socialModalKeyword.articleAngle || undefined,
              }),
            },
          );
          const json = (await res.json().catch(() => ({}))) as {
            ok?: boolean;
            error?: string;
            code?: string;
            quotaExceeded?: boolean;
            source?: "ai" | "deterministic-fallback";
            payload?: StructuredSocialPayload;
          };
          if (!res.ok) {
            failed.push(platform);
            if (
              res.status === 402 ||
              res.status === 403 ||
              res.status === 429 ||
              json.quotaExceeded ||
              json.code === "SOCIAL_CHANNEL_LOCKED" ||
              json.code === "PLAN_UPGRADE_REQUIRED"
            ) {
              quotaStopError =
                json.error ||
                "Your current plan limit or channel lock prevented generating this post. Upgrade in Usage & Billing.";
              break;
            }
            continue;
          }
          if (!json.payload) {
            failed.push(platform);
            continue;
          }
          saveStructuredSocialRecord(
            campaignId,
            platform,
            json.payload,
            json.source || "ai",
            activeSite?.id,
          );
          generated.push(platform);
        } catch {
          failed.push(platform);
        }
      }

      if (generated.length > 0) {
        const mergedPlatforms = Array.from(
          new Set<StudioSocialChannelId>([
            ...(existingCampaign?.targetPlatforms || []),
            ...generated,
          ]),
        );
        saveStandaloneCampaign({
          id: campaignId,
          siteId: siteKey,
          keyword: kw,
          title: existingCampaign?.title || headline,
          angle: existingCampaign?.angle || angle,
          points:
            existingCampaign?.points && existingCampaign.points.length > 0
              ? existingCampaign.points
              : points,
          targetPlatforms: mergedPlatforms,
          createdAtIso: existingCampaign?.createdAtIso || nowIso,
          updatedAtIso: nowIso,
        });
        setCampaignsVersion((v) => v + 1);
      }

      if (generated.length > 0 || quotaStopError) {
        invalidateStudioQuotaCache();
      }

      setSelectedSocialPlatforms(new Set());
      setSocialGenResult({ generated, failed, campaignId });
      if (quotaStopError) {
        setSocialGenError(quotaStopError);
      } else if (generated.length === 0 && failed.length > 0) {
        setSocialGenError(
          `Could not generate posts for ${failed.join(", ")}. Please try again.`,
        );
      }
    } finally {
      setSocialGenBusy(false);
      setSocialGenProgress(null);
    }
  };

  const handleRunAiDiscovery = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!activeSite || discoveringAi) return;
    if (liveQuota.isExhausted("keyword_run")) {
      const used = liveQuota.usedFor("keyword_run");
      const limit = liveQuota.limitFor("keyword_run");
      setUpgradeReason(
        `You have used ${used}/${limit} monthly keyword discovery run(s) on your ${liveQuota.policy.label} plan. Upgrade to unlock more discovery runs.`,
      );
      return;
    }
    setDiscoveringAi(true);
    setDiscoveryNote("");
    setDiscoveryError(null);
    try {
      const res = await studioApiPost<{
        error?: string;
        message?: string;
        emptyReason?: string;
        keywords?: Array<SavedKeywordItem & { locked?: boolean }>;
        usedAi?: boolean;
        contentPillars?: string[];
        harvestMeta?: {
          sourcesUsed?: string[];
          totalHarvested?: number;
          dataForSeoActive?: boolean;
        };
        visibilityGate?: { visibleCount: number; lockedCount: number; totalCount: number; requiredTier: string | null };
      }>("/api/studio/discover-keywords", {
        siteId: activeSite.id,
        workspaceType: activeSite.sourceType === "brand-profile" || !activeSite.url?.trim() ? "brand_profile" : "website",
        siteUrl: activeSite.url || "",
        siteName: activeSite.name,
        niche: activeSite.niche,
        businessModel: activeSite.businessModel ?? activeSite.auditSnapshot?.businessModel,
        coreOfferSummary: activeSite.coreOfferSummary,
        coreTopics: activeSite.detectedContentPillars,
        audience: activeSite.audience,
        primaryGoal: activeSite.primaryGoal,
        focusTopic: focusTopic.trim(),
        discoveryMode,
        countryCode,
        sitemapUrls: activeSite.sitemapUrls.slice(0, 400),
        existingKeywords: siteKeywords.slice(0, 300).map((k) => k.keyword),
      }, { timeoutMs: 48_000 });

      if ("error" in res) {
        setDiscoveryError(res.error);
        return;
      }

      const payload = res.data;
      if (!payload.keywords) {
        setDiscoveryError({
          code: "INVALID_RESPONSE",
          message: payload.error || "Could not discover fresh keywords.",
          status: res.status,
          retryable: true,
        });
        return;
      }

      let freshKeywords: SavedKeywordItem[] = [];
      saveStudioStateOptimistic((prev) => {
        const existingLower = new Set(
          prev.keywords
            .filter((k) => k.siteId === activeSite.id)
            .map((k) => k.keyword.toLowerCase()),
        );
        const fresh = payload.keywords!.filter(
          (k) => !k.locked && Boolean(k.keyword?.trim()) && !existingLower.has(k.keyword.toLowerCase()),
        );
        freshKeywords = fresh;
        return {
          ...prev,
          keywords: [...fresh, ...prev.keywords],
          sites: prev.sites.map((s) =>
            s.id === activeSite.id && payload.contentPillars?.length
              ? { ...s, detectedContentPillars: payload.contentPillars }
              : s,
          ),
          usage: {
            ...prev.usage,
            keywordBatchesRun: prev.usage.keywordBatchesRun + 1,
          },
        };
      });
      if (freshKeywords.length > 0) {
        setNewlyAddedIds(new Set(freshKeywords.map((k) => k.id)));
        setKeywordPage(1);
        if (activeCluster !== "all") setActiveCluster("all");
        if (statusFilter === "in-progress" || statusFilter === "completed") {
          setStatusFilter("to-write");
        }
        void syncSiteToCloud(activeSite)
          .then(({ cloudSiteId }) =>
            cloudSiteId
              ? syncKeywordsToCloud(cloudSiteId, freshKeywords)
              : undefined,
          )
          .catch(() => {});
      }
      invalidateStudioQuotaCache();
      const lockedCt = payload.visibilityGate?.lockedCount ?? 0;
      const srcSummary =
        payload.harvestMeta?.sourcesUsed && payload.harvestMeta.sourcesUsed.length > 0
          ? ` (grounded in ${payload.harvestMeta.totalHarvested || 0} real queries from ${payload.harvestMeta.sourcesUsed.join(", ")})`
          : "";
      setDiscoveryNote(
        freshKeywords.length
          ? lockedCt > 0
            ? `Added ${freshKeywords.length} visible data-backed keyword ideas${srcSummary} (${lockedCt} more locked on Free — upgrade to Starter or Pro to unlock all rows).`
            : `Added ${freshKeywords.length} net-new keyword ideas for ${activeSite.name}${srcSummary}.`
          : payload.message ||
            "No brand-new ideas were found for this angle because all generated topics already overlap your synced pages or saved keywords. Try entering a specific Seed Angle to explore a fresh sub-topic.",
      );
      if (freshKeywords.length === 0) {
        setShowAiDiscovery(true);
      }
      setFocusTopic("");
    } finally {
      setDiscoveringAi(false);
    }
  };

  const handleAddManualKeywords = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = bulkInput
      .split(/[\n,;]+/)
      .map((s) => s.replace(/\s+/g, " ").trim())
      .filter((s) => s.length >= 3)
      .slice(0, 50);
    if (lines.length === 0) return;

    const siteId = activeSite?.id || "general";
    const nowIso = new Date().toISOString();

    let addedKeywords: SavedKeywordItem[] = [];
    saveStudioStateOptimistic((prev) => {
      const existing = new Set(
        prev.keywords
          .filter((k) => k.siteId === siteId)
          .map((k) => k.keyword.toLowerCase()),
      );
      const additions: SavedKeywordItem[] = [];
      lines.forEach((kw, idx) => {
        if (existing.has(kw.toLowerCase())) return;
        existing.add(kw.toLowerCase());
        const meta = classifyManualKeyword(kw);
        additions.push({
          id: `kw-${Date.now()}-${idx}`,
          siteId,
          keyword: kw.toLowerCase(),
          ...meta,
          status: "backlog",
          createdAtIso: nowIso,
        });
      });
      addedKeywords = additions;
      return {
        ...prev,
        keywords: [...additions, ...prev.keywords],
      };
    });

    if (activeSite && addedKeywords.length > 0) {
      void syncSiteToCloud(activeSite)
        .then(({ cloudSiteId }) =>
          cloudSiteId
            ? syncKeywordsToCloud(cloudSiteId, addedKeywords)
            : undefined,
        )
        .catch(() => {});
    }

    setBulkInput("");
    setShowManualAdd(false);
  };

  const handleSaveCsvIdeas = async (ideas: AnalyzedKeywordIdeaClient[]) => {
    if (ideas.length === 0) return;
    const siteId = activeSite?.id || "general";
    const nowIso = new Date().toISOString();
    let addedKeywords: SavedKeywordItem[] = [];

    saveStudioStateOptimistic((prev) => {
      const existing = new Set(
        prev.keywords
          .filter((k) => k.siteId === siteId)
          .map((k) => k.keyword.toLowerCase()),
      );
      const additions: SavedKeywordItem[] = [];
      ideas.forEach((idea, idx) => {
        const cleanKw = idea.keyword.trim().toLowerCase();
        if (!cleanKw || existing.has(cleanKw)) return;
        existing.add(cleanKw);
        const mappedIntent: SavedKeywordItem["intent"] =
          idea.intent === "commercial" ||
          idea.intent === "transactional" ||
          idea.intent === "informational"
            ? idea.intent
            : "informational";
        const mappedFunnel: SavedKeywordItem["funnelStage"] =
          idea.funnelStage === "BOFU"
            ? "bofu"
            : idea.funnelStage === "MOFU"
              ? "mofu"
              : "tofu";
        additions.push({
          id: `kw-csv-${Date.now()}-${idx}`,
          siteId,
          keyword: cleanKw,
          clusterName: idea.clusterName || "CSV Import",
          intent: mappedIntent,
          kdEstimate: idea.kdEstimate ?? undefined,
          suggestedTitle: idea.suggestedTitle,
          suggestedSlug: idea.suggestedSlug,
          funnelStage: mappedFunnel,
          secondaryKeywords: idea.secondaryKeywords,
          brandFitScore: idea.brandFitScore,
          searchVolume: idea.searchVolume,
          status: "backlog",
          createdAtIso: nowIso,
        });
      });
      addedKeywords = additions;
      return {
        ...prev,
        keywords: [...additions, ...prev.keywords],
      };
    });

    if (activeSite && addedKeywords.length > 0) {
      await syncSiteToCloud(activeSite)
        .then(({ cloudSiteId }) =>
          cloudSiteId ? syncKeywordsToCloud(cloudSiteId, addedKeywords) : undefined,
        )
        .catch(() => {});
    }
    setDiscoveryNote(
      `Saved ${addedKeywords.length} clustered keyword idea${addedKeywords.length === 1 ? "" : "s"} from CSV to New Ideas.`,
    );
  };

  const handleAddSingleKeywordIdea = (rawKw: string) => {
    const cleanKw = rawKw.replace(/\s+/g, " ").trim().toLowerCase();
    if (cleanKw.length < 2) return;
    const siteId = activeSite?.id || "general";
    const nowIso = new Date().toISOString();
    let created: SavedKeywordItem | null = null;
    saveStudioStateOptimistic((prev) => {
      const exists = prev.keywords.some(
        (k) => k.siteId === siteId && k.keyword.toLowerCase() === cleanKw,
      );
      if (exists) return prev;
      const meta = classifyManualKeyword(cleanKw);
      created = {
        id: `kw-gsc-${Date.now()}`,
        siteId,
        keyword: cleanKw,
        ...meta,
        status: "backlog",
        createdAtIso: nowIso,
      };
      return { ...prev, keywords: [created, ...prev.keywords] };
    });
    if (activeSite && created) {
      const itemToSync = created;
      void syncSiteToCloud(activeSite)
        .then(({ cloudSiteId }) =>
          cloudSiteId ? syncKeywordsToCloud(cloudSiteId, [itemToSync]) : undefined,
        )
        .catch(() => {});
    }
  };

  const handleSendToWriter = async (item: SavedKeywordItem) => {
    if (liveQuota.isExhausted("article")) {
      const used = liveQuota.usedFor("article");
      const limit = liveQuota.limitFor("article");
      setUpgradeReason(
        `You have used ${used}/${limit} monthly articles on your ${liveQuota.policy.label} plan. Upgrade to write more articles.`,
      );
      return;
    }

    setLaunchingId(item.id);
    try {
      const projectId = await seedKeywordIntoWriterStudio({
        keyword: item.keyword,
        secondaryKeywords: item.secondaryKeywords,
        suggestedTitle: item.suggestedTitle,
        suggestedSlug: item.suggestedSlug,
        articleAngle: item.articleAngle,
        internalLinkTargets: item.internalLinkTargets,
        site: activeSite,
      });
      saveStudioStateOptimistic((prev) => ({
        ...prev,
        usage: {
          ...prev.usage,
          articlesGenerated: prev.usage.articlesGenerated + 1,
        },
        keywords: prev.keywords.map((k) =>
          k.id === item.id
            ? { ...k, status: "drafting", articleProjectId: projectId }
            : k,
        ),
      }));
      void updateSavedKeyword(item, "drafting");
      const latest = loadStudioState();
      const currentSiteId = latest.sites.find((site) => site.id === latest.activeSiteId)?.id || latest.sites[0]?.id;
      if (currentSiteId === activeSite?.id && window.location.pathname === "/studio/keywords") {
        router.push(`/studio/writer?mode=editor&articleId=${encodeURIComponent(projectId)}&from=keywords`);
      }
    } finally {
      setLaunchingId(null);
    }
  };

  const updateSavedKeyword = async (item: SavedKeywordItem, status?: SavedKeywordItem["status"]) => {
    const resource = { siteId: item.siteId, keyword: item.keyword };
    const path = "/api/studio/cloud/keywords";
    const response = await authorizedWebsiteFetch(status ? path : `${path}?${new URLSearchParams(resource)}`, status
      ? { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...resource, status }) }
      : { method: "DELETE" }).catch(() => null);
    if (!response?.ok) {
      setDiscoveryError({ code: "SAVE_FAILED", message: "Could not update this keyword in your account. Please try again.", status: response?.status ?? 0, retryable: true });
      return false;
    }
    return true;
  };

  const handleOpenLinkedArticle = (item: SavedKeywordItem) => {
    const linkedId =
      articles.find((a) => a.projectId === item.articleProjectId)?.projectId ||
      articles.find(
        (a) =>
          a.primaryKeyword.trim().toLowerCase() ===
          item.keyword.trim().toLowerCase(),
      )?.projectId;
    if (linkedId) {
      router.push(`/studio/writer?mode=editor&articleId=${encodeURIComponent(linkedId)}&from=keywords`);
      return;
    }
    void handleSendToWriter(item);
  };

  const handleToggleKeywordPublished = async (item: SavedKeywordItem) => {
    const nextPublished = item.status !== "published";
    if (!await updateSavedKeyword(item, nextPublished ? "published" : "written")) return;
    const linkedId =
      articles.find((a) => a.projectId === item.articleProjectId)?.projectId ||
      articles.find(
        (a) =>
          a.primaryKeyword.trim().toLowerCase() ===
          item.keyword.trim().toLowerCase(),
      )?.projectId;
    if (linkedId) {
      toggleArticlePublished(linkedId, nextPublished, activeSite?.id);
    }
    saveStudioStateOptimistic((prev) => ({
      ...prev,
      keywords: prev.keywords.map((k) =>
        k.id === item.id
          ? { ...k, status: nextPublished ? "published" : "written" }
          : k,
      ),
    }));
  };

  const bulkScheduleLockRef = useRef(false);

  const handleScheduleInPlanner = async (item: SavedKeywordItem) => {
    if (plannerLocked) {
      setUpgradeReason(
        "Editorial Planner Calendar is unlocked on Pro ($19/mo) and Agency ($49/mo). Upgrade to schedule articles onto your content calendar.",
      );
      return;
    }
    if (item.status === "written" || item.status === "published") return;
    const release = tryAcquireStudioActionLock(`kw-plan:${item.siteId}:${item.id}`, 10_000);
    if (!release) return;
    try {
      const normalizedKw = item.keyword.trim().toLowerCase();
      const existing = studio.plannerItems.find(
        (p) =>
          p.siteId === item.siteId &&
          (p.sourceKeywordId === item.id ||
            p.targetKeyword.trim().toLowerCase() === normalizedKw),
      );
      if (!existing) {
        if (!await updateSavedKeyword(item, "planned")) return;
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 3);
        const due = calendarDateKey(dueDate);
        addPlannerItemOptimistic({
          id: `plan-${Date.now()}`,
          siteId: item.siteId,
          title: item.suggestedTitle,
          targetKeyword: item.keyword,
          dueDate: due,
          status: "idea",
          checklist: {
            keywordLocked: true,
            outlineReviewed: false,
            eeatAdded: false,
            infographicReady: false,
            internalLinksChecked: false,
            publishedManually: false,
          },
          notes: `Cluster: ${item.clusterName} · Intent: ${item.intent}`,
          sourceKeywordId: item.id,
          updatedAtIso: new Date().toISOString(),
        });
        saveStudioStateOptimistic((prev) => ({
          ...prev,
          keywords: prev.keywords.map((k) =>
            k.id === item.id ? { ...k, status: "planned" } : k,
          ),
        }));
      }
      router.push("/studio/planner");
    } finally {
      release();
    }
  };

  const handleDeleteKeyword = async (item: SavedKeywordItem) => {
    if (!await updateSavedKeyword(item)) return;
    saveStudioStateOptimistic((prev) => ({
      ...prev,
      keywords: prev.keywords.filter((k) => k.id !== item.id),
    }));
  };

  useEffect(() => {
    if (typeof window === "undefined" || !activeSite || discoveringAi) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("autoDiscover") !== "1") return;
    if (autoDiscoverTriggeredRef.current === activeSite.id) return;
    autoDiscoverTriggeredRef.current = activeSite.id;
    params.delete("autoDiscover");
    const nextSearch = params.toString();
    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}`,
    );
    void handleRunAiDiscovery();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSite?.id]);

  return (
    <StudioPageCanvas>
      <StudioPageHeader
        title="Keyword Research & Topic Clusters"
        subtitle={
          activeSite
            ? isCustomWorkspace
              ? `Search-intent keywords, niche topic clusters, and 1-click Content Writer handoff for ${activeSite.name}.`
              : `Search-intent keywords, cannibalization checks against ${activeSite.sitemapUrls.length} sitemap URLs, and 1-click Content Writer handoff for ${activeSite.name}.`
            : "Discover search-intent keywords and send any topic straight into the Content Writer."
        }
        actions={
          <>
            <button
              type="button"
              onClick={() => {
                setActiveTab("new-ideas");
                setShowManualAdd((prev) => !prev);
              }}
              className={STUDIO_TOKENS.secondaryBtn}
            >
              <Plus size={13} />
              <span>Manual Paste</span>
            </button>
            <button
              type="button"
              disabled={!activeSite}
              onClick={() => {
                setActiveTab("new-ideas");
                setCsvModalOpen(true);
              }}
              className={STUDIO_TOKENS.secondaryBtn}
            >
              <FileSpreadsheet size={13} />
              <span>Import CSV</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("new-ideas");
                setShowAiDiscovery((prev) => !prev);
              }}
              className={STUDIO_TOKENS.ghostBtn}
            >
              <span>{showAiDiscovery ? "Hide Seed Angle" : "Seed Angle"}</span>
            </button>
            <button
              type="button"
              disabled={discoveringAi || !activeSite}
              onClick={() => {
                setActiveTab("new-ideas");
                void handleRunAiDiscovery();
              }}
              className={STUDIO_TOKENS.primaryBtn}
            >
              {discoveringAi ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  <span>Discovering...</span>
                </>
              ) : (
                <>
                  <Sparkles size={13} />
                  <span>Generate AI Ideas</span>
                </>
              )}
            </button>
          </>
        }
      />

      {activeSite && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-500/20 bg-indigo-500/[0.05] px-3.5 py-2 text-xs text-slate-700 dark:border-indigo-400/20 dark:bg-indigo-500/[0.08] dark:text-slate-200">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              <Sparkles size={11} />
              Site Brain Active
            </span>
            <span className="truncate font-medium">
              Grounded in <strong>{activeSite.niche || activeSite.name}</strong>
              {(() => {
                const count =
                  activeSite.brandProfileV2?.topicPillars?.length ||
                  activeSite.detectedContentPillars?.length ||
                  0;
                return count > 0 ? ` · ${count} Verified Pillars` : "";
              })()}
            </span>
            <span className="hidden text-[11px] text-slate-500 dark:text-slate-400 sm:inline">
              · Structural slugs &amp; off-topic autocomplete drift blocked automatically
            </span>
          </div>
          <Link
            href="/studio/overview"
            className="shrink-0 text-[11px] font-semibold text-[#3B5BDB] hover:underline dark:text-[#9CB0FF]"
          >
            Edit Brand DNA →
          </Link>
        </div>
      )}

      {showAiDiscovery && (
        <div className={`${STUDIO_TOKENS.card} space-y-3 p-4`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {DISCOVERY_MODE_OPTIONS.map((opt) => {
                const active = discoveryMode === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    title={opt.hint}
                    onClick={() => setDiscoveryMode(opt.value)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                      active
                        ? "border-[#4F6BFF] bg-[#4F6BFF]/12 text-[#3B5BDB] dark:border-[#6C83FF] dark:bg-[#4F6BFF]/20 dark:text-[#A5B8FF]"
                        : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:border-white/20"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Market:
              </span>
              <select
                aria-label="Target search market country"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="h-7 rounded-md border border-slate-200 bg-white px-2 text-[11px] font-semibold text-slate-700 outline-none focus:border-[#4F6BFF] dark:border-white/15 dark:bg-[#0D1017] dark:text-slate-200"
              >
                {MARKET_COUNTRY_OPTIONS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <form
            onSubmit={handleRunAiDiscovery}
            className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
          >
            <input
              type="text"
              value={focusTopic}
              onChange={(e) => setFocusTopic(e.target.value)}
              placeholder={
                isCustomWorkspace
                  ? "Optional seed topic (e.g. cold email, pilates, immigration) — leave blank to expand your niche..."
                  : "Optional seed topic or product angle — leave blank to harvest real queries for your site..."
              }
              className={`${STUDIO_TOKENS.input} flex-1`}
            />
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="submit"
                disabled={discoveringAi || !activeSite}
                className={STUDIO_TOKENS.primaryBtn}
              >
                {discoveringAi ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    <span>Discovering...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={13} />
                    <span>Run Discovery</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowAiDiscovery(false)}
                className={STUDIO_TOKENS.ghostBtn}
              >
                Close
              </button>
            </div>
          </form>
          {discoveryNote && (
            <p className="text-xs font-medium text-[#3B5BDB] dark:text-[#8DA2FF]">
              {discoveryNote}
            </p>
          )}
        </div>
      )}

      {discoveryError && (
        <StudioErrorAlert
          title="Keyword discovery failed"
          message={discoveryError.message}
          code={discoveryError.code}
          retryable={discoveryError.retryable}
          retryAfterSec={discoveryError.retryAfterSec}
          onRetry={() => void handleRunAiDiscovery()}
          onDismiss={() => setDiscoveryError(null)}
        />
      )}

      {!showAiDiscovery && discoveryNote && (
        <div className="rounded-xl border border-[#3B5BDB]/20 bg-[#3B5BDB]/5 px-3.5 py-2 text-xs font-medium text-[#3B5BDB] dark:border-[#4F6BFF]/25 dark:bg-[#4F6BFF]/10 dark:text-[#8DA2FF]">
          {discoveryNote}
        </div>
      )}

      {showManualAdd && (
        <form
          onSubmit={handleAddManualKeywords}
          className={`${STUDIO_TOKENS.card} p-4`}
        >
          <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Paste custom keywords (one per line or comma-separated)
          </label>
          <textarea
            rows={3}
            value={bulkInput}
            onChange={(e) => setBulkInput(e.target.value)}
            placeholder="technical seo audit checklist, programmatic seo examples, internal linking best practices..."
            className="w-full rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#3B5BDB] focus:outline-none dark:border-white/[0.1] dark:bg-[#0D1017] dark:text-white dark:focus:border-[#4F6BFF]"
          />
          <div className="mt-2.5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowManualAdd(false)}
              className={STUDIO_TOKENS.ghostBtn}
            >
              Cancel
            </button>
            <button type="submit" className={STUDIO_TOKENS.primaryBtn}>
              Classify &amp; Save Keywords
            </button>
          </div>
        </form>
      )}

      <StudioFilterBar
        tabs={
          isCustomWorkspace
            ? [{ id: "new-ideas", label: "New Ideas", count: statusCounts.toWrite }]
            : [
                { id: "new-ideas", label: "New Ideas", count: statusCounts.toWrite },
                { id: "existing-gaps", label: "Page Gaps", count: sitePagePlans.length },
              ]
        }
        activeTabId={activeTab}
        onTabChange={(id) => setActiveTab(id as "new-ideas" | "existing-gaps")}
        rightControls={
          activeTab === "new-ideas" ? (
            <>
              <div className="relative flex-1 sm:w-56 sm:flex-initial">
                <Search
                  size={13}
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={keywordSearch}
                  onChange={(e) => setKeywordSearch(e.target.value)}
                  placeholder="Search keywords..."
                  className={`${STUDIO_TOKENS.input} w-full pl-8`}
                />
              </div>
              <select
                aria-label="Filter by cluster"
                value={activeCluster}
                onChange={(e) => setActiveCluster(e.target.value)}
                className={STUDIO_TOKENS.select}
              >
                <option value="all">
                  Cluster: All ({statusFilteredKeywords.length})
                </option>
                {clusters
                  .filter((c) => c !== "all")
                  .map((cluster) => (
                    <option key={cluster} value={cluster}>
                      {cluster}
                    </option>
                  ))}
              </select>
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as
                      | "to-write"
                      | "in-progress"
                      | "completed"
                      | "all",
                  )
                }
                className={STUDIO_TOKENS.select}
              >
                <option value="to-write">
                  Status: To Write ({statusCounts.toWrite})
                </option>
                <option value="in-progress">
                  Status: In Progress ({statusCounts.inProgress})
                </option>
                <option value="completed">
                  Status: Published ({statusCounts.completed})
                </option>
                <option value="all">Status: All ({statusCounts.all})</option>
              </select>
            </>
          ) : undefined
        }
      />

      {discoveringAi && (
        <StudioPipelineProgressCard
          title={
            isCustomWorkspace
              ? "Discovering niche keyword & topic ideas"
              : "Discovering non-cannibalizing keyword ideas"
          }
          subtitle={
            isCustomWorkspace
              ? `Analyzing ${activeSite?.name || "your workspace"} niche against ${siteKeywords.length} saved topics`
              : `Analyzing ${activeSite?.name || "connected site"} against ${siteKeywords.length} saved topics`
          }
          steps={
            isCustomWorkspace
              ? [
                  {
                    id: "niche",
                    label: "Analyzing workspace niche & Brand DNA",
                    detail: "Mapping your audience, offer, and core content pillars",
                  },
                  {
                    id: "dedup",
                    label: "Filtering existing keywords & covered topics",
                    detail: `Excluding ${siteKeywords.length} existing keywords from candidate pool`,
                  },
                  {
                    id: "research",
                    label: "Researching fresh commercial & informational gaps",
                    detail: "Synthesizing high-opportunity keyword clusters and article titles",
                  },
                ]
              : [
                  {
                    id: "sitemap",
                    label: "Reviewing synced sitemap URLs",
                    detail: "Scanning existing pages to prevent keyword cannibalization",
                  },
                  {
                    id: "dedup",
                    label: "Filtering existing keywords & covered topics",
                    detail: `Excluding ${siteKeywords.length} existing keywords from candidate pool`,
                  },
                  {
                    id: "research",
                    label: "Researching fresh commercial & informational gaps",
                    detail: "Synthesizing high-opportunity keyword clusters and article titles",
                  },
                ]
          }
          skeletonRows={4}
          testId="keywords-discovery-progress-card"
        />
      )}

      {activeTab === "new-ideas" ? (
        filteredKeywords.length === 0 ? (
          <div className={`${STUDIO_TOKENS.card} p-8 text-center`}>
            {siteKeywords.length > 0 && statusFilter === "to-write" ? (
              <>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  All saved keywords already have articles in progress or
                  written.
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Switch status above to resume or review them, or generate
                  fresh ideas.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {statusCounts.inProgress > 0 && (
                    <button
                      type="button"
                      onClick={() => setStatusFilter("in-progress")}
                      className={STUDIO_TOKENS.secondaryBtn}
                    >
                      View In Progress ({statusCounts.inProgress})
                    </button>
                  )}
                  {statusCounts.completed > 0 && (
                    <button
                      type="button"
                      onClick={() => setStatusFilter("completed")}
                      className={STUDIO_TOKENS.secondaryBtn}
                    >
                      View Published &amp; Written ({statusCounts.completed})
                    </button>
                  )}
                </div>
              </>
            ) : (
              <>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {keywordSearch.trim()
                    ? `No keywords matching "${keywordSearch.trim()}".`
                    : statusFilter === "all"
                      ? "No saved keywords yet for this workspace."
                      : `No keywords in "${statusFilter.replace("-", " ")}" yet.`}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {isCustomWorkspace
                    ? 'Click "Generate AI Ideas" above to synthesize high-intent keywords and article titles for your niche.'
                    : 'Click "Generate AI Ideas" above to synthesize non-cannibalizing keywords and blog titles for your site.'}
                </p>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <StudioTableShell>
              <table className="w-full min-w-[760px] lg:min-w-0 divide-y divide-slate-200/80 text-left text-xs dark:divide-white/[0.06]">
                <thead className="bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:bg-white/[0.02] dark:text-slate-400">
                  <tr>
                    <th className="w-10 px-3 py-2.5">
                      <input
                        type="checkbox"
                        aria-label="Select all keywords on this page"
                        disabled={paginatedKeywords.items.every(
                          (k) => k.status === "written" || k.status === "published",
                        )}
                        checked={
                          paginatedKeywords.items.some(
                            (k) => k.status !== "written" && k.status !== "published",
                          ) &&
                          paginatedKeywords.items
                            .filter((k) => k.status !== "written" && k.status !== "published")
                            .every((k) => selectedKeywordIds.has(k.id))
                        }
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setSelectedKeywordIds((prev) => {
                            const next = new Set(prev);
                            for (const k of paginatedKeywords.items) {
                              if (k.status === "written" || k.status === "published") continue;
                              if (checked) next.add(k.id);
                              else next.delete(k.id);
                            }
                            return next;
                          });
                        }}
                        className="size-3.5 rounded border-slate-300 text-[#4F6BFF] focus:ring-[#4F6BFF]"
                      />
                    </th>
                    <th className="px-4 py-2.5">Keyword &amp; Suggested Article</th>
                    <th className="px-3 py-2.5">Cluster</th>
                    <th className="px-3 py-2.5">Intent</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-4 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                  {paginatedKeywords.items.map((item) => {
                  const overlap = item.cannibalizationStatus || "clear";
                  const articleCount =
                    articleCountsByKeyword[item.keyword.trim().toLowerCase()] ||
                    0;
                  const statusBadge =
                    item.status === "published"
                      ? { tone: "success" as const, label: "Published" }
                      : item.status === "written"
                        ? { tone: "info" as const, label: "Written" }
                        : item.status === "drafting"
                          ? { tone: "warning" as const, label: "In Progress" }
                          : item.status === "planned"
                            ? { tone: "info" as const, label: "Planned" }
                            : { tone: "neutral" as const, label: "New Idea" };

                  const isNewlyAdded = newlyAddedIds.has(item.id);

                  return (
                    <tr
                      key={item.id}
                      className={
                        isNewlyAdded
                          ? "bg-[#4F6BFF]/[0.05] transition hover:bg-[#4F6BFF]/[0.09] dark:bg-[#4F6BFF]/[0.09] dark:hover:bg-[#4F6BFF]/[0.13]"
                          : "transition hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                      }
                    >
                      <td className="px-3 py-3">
                        <input
                          type="checkbox"
                          aria-label={`Select ${item.keyword}`}
                          disabled={item.status === "written" || item.status === "published"}
                          title={
                            item.status === "written" || item.status === "published"
                              ? "Already written — cannot be scheduled"
                              : "Select to schedule"
                          }
                          checked={
                            item.status !== "written" &&
                            item.status !== "published" &&
                            selectedKeywordIds.has(item.id)
                          }
                          onChange={(e) => {
                            if (item.status === "written" || item.status === "published") return;
                            const checked = e.target.checked;
                            setSelectedKeywordIds((prev) => {
                              const next = new Set(prev);
                              if (checked) next.add(item.id);
                              else next.delete(item.id);
                              return next;
                            });
                          }}
                          className="size-3.5 rounded border-slate-300 text-[#4F6BFF] focus:ring-[#4F6BFF] disabled:cursor-not-allowed disabled:opacity-40"
                        />
                      </td>
                      <td className="max-w-md px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {item.keyword}
                          </p>
                          {(() => {
                            const srcMeta = getSourceSignalMeta(item.sourceSignal);
                            if (!srcMeta) return null;
                            return (
                              <span
                                className={`inline-flex shrink-0 items-center rounded-full border px-1.5 py-0.5 text-[9.5px] font-semibold ${srcMeta.className}`}
                              >
                                {srcMeta.label}
                              </span>
                            );
                          })()}
                          {item.weakSerpCount && item.weakSerpCount >= 1 ? (
                            <span
                              title={
                                item.weakSerpDomains?.length
                                  ? `Weak SERP domains in Top 10: ${item.weakSerpDomains.join(", ")}`
                                  : "User-generated forums detected in Top 10"
                              }
                              className="inline-flex shrink-0 items-center rounded-full border border-emerald-400/40 bg-emerald-500/10 px-1.5 py-0.5 text-[9.5px] font-semibold text-emerald-700 dark:text-emerald-300"
                            >
                              Weak SERP ({item.weakSerpCount})
                            </span>
                          ) : null}
                          {isNewlyAdded && (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#4F6BFF]/30 bg-[#4F6BFF]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#3B5BDB] dark:border-[#6C83FF]/40 dark:bg-[#4F6BFF]/20 dark:text-[#A5B8FF]">
                              <span className="size-1.5 rounded-full bg-[#4F6BFF] dark:bg-[#8DA2FF]" />
                              New
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                          {item.suggestedTitle}
                        </p>
                        {item.articleAngle && (
                          <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500 dark:text-slate-400">
                            {item.articleAngle}
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <span className="inline-block rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300">
                          {item.clusterName}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3">
                        <span className="capitalize font-medium text-slate-700 dark:text-slate-300">
                          {item.intent}
                        </span>
                        <span className="block text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                          {[
                            typeof item.searchVolume === "number"
                              ? `${item.searchVolume.toLocaleString()}/mo${
                                  item.trendDirection === "rising"
                                    ? " ↗"
                                    : item.trendDirection === "declining"
                                      ? " ↘"
                                      : ""
                                }`
                              : typeof item.gscImpressions === "number"
                                ? `${item.gscImpressions.toLocaleString()} imp`
                                : item.demandTier
                                  ? `${item.demandTier === "high" ? "High" : item.demandTier === "medium" ? "Med" : "Niche"} demand`
                                  : null,
                            item.kdEstimate !== undefined
                              ? item.metricsVerified
                                ? `KD ${item.kdEstimate}`
                                : `KD ~${item.kdEstimate}`
                              : null,
                            typeof item.cpc === "number" && item.cpc > 0
                              ? `$${item.cpc.toFixed(2)}`
                              : item.funnelStage?.toUpperCase(),
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 align-middle">
                        <div className="flex flex-col items-start gap-1.5">
                          <StudioStatusBadge
                            tone={statusBadge.tone}
                            label={statusBadge.label}
                          />
                          {!isCustomWorkspace && overlap !== "clear" && (
                            <Link
                              href={`/studio/on-page?url=${encodeURIComponent(
                                item.existingOverlapUrl || activeSite?.url || "",
                              )}&keyword=${encodeURIComponent(item.keyword)}`}
                              title="Potential sitemap overlap detected — review existing URL"
                              className="inline-flex items-center gap-1 rounded-md border border-amber-200/80 bg-amber-50/80 px-1.5 py-0.5 text-[10.5px] font-medium text-amber-700 hover:underline dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300"
                            >
                              <AlertCircle size={10.5} /> Review URL
                            </Link>
                          )}
                          {articleCount > 1 && (
                            <Link
                              href="/studio/writer"
                              className="text-[11px] font-medium text-[#3B5BDB] hover:underline dark:text-[#8DA2FF]"
                            >
                              {articleCount} articles
                            </Link>
                          )}
                          {(() => {
                            void campaignsVersion;
                            const socialLocked = Object.keys(
                              getLockedSocialPlatformsForKeyword(
                                item.keyword,
                                activeSite?.id,
                              ),
                            ).length;
                            if (socialLocked === 0) return null;
                            return (
                              <button
                                type="button"
                                onClick={() => openSocialModalForKeyword(item)}
                                title={`${socialLocked} of ${STUDIO_SOCIAL_CHANNELS.length} social platforms generated`}
                                className="inline-flex items-center gap-1 rounded-md border border-amber-200/70 bg-amber-50/60 px-1.5 py-0.5 text-[10.5px] font-medium text-amber-700 transition hover:bg-amber-100/70 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300/95 dark:hover:bg-amber-500/20"
                              >
                                <Lock size={9.5} />
                                <span>{socialLocked}/{STUDIO_SOCIAL_CHANNELS.length} social</span>
                              </button>
                            );
                          })()}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        {(() => {
                          const isMenuOpen = openActionMenu?.item.id === item.id;
                          return (
                            <div className="inline-flex items-center justify-end">
                              <button
                                type="button"
                                aria-label={`Actions for ${item.keyword}`}
                                aria-haspopup="menu"
                                aria-expanded={isMenuOpen}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (isMenuOpen) {
                                    setOpenActionMenu(null);
                                    return;
                                  }
                                  const rect =
                                    e.currentTarget.getBoundingClientRect();
                                  const menuWidth = 236;
                                  const spaceBelow =
                                    window.innerHeight - rect.bottom;
                                  const openUp = spaceBelow < 250;
                                  setOpenActionMenu({
                                    item,
                                    top: openUp
                                      ? rect.top - 6
                                      : rect.bottom + 6,
                                    left: Math.max(
                                      12,
                                      Math.min(
                                        rect.right - menuWidth,
                                        window.innerWidth - menuWidth - 12,
                                      ),
                                    ),
                                    openUp,
                                  });
                                }}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:border-white/[0.10] dark:bg-[#1B1F27] dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                              >
                                <MoreHorizontal size={15} />
                              </button>
                            </div>
                          );
                        })()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </StudioTableShell>
          <StudioPaginationBar
            page={paginatedKeywords.page}
            totalItems={paginatedKeywords.totalItems}
            pageSize={DEFAULT_STUDIO_PAGE_SIZE}
            itemLabel="keywords"
            onPageChange={setKeywordPage}
          />

          {selectedKeywordIds.size > 0 && (
            <div className="sticky bottom-4 z-30 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#4F6BFF]/35 bg-white/95 px-4 py-3 shadow-xl backdrop-blur-md dark:border-[#4F6BFF]/40 dark:bg-[#141926]/95">
              <div className="flex items-center gap-2.5 text-xs">
                <span className="inline-flex size-6 items-center justify-center rounded-full bg-[#4F6BFF] text-[11px] font-bold text-white">
                  {selectedKeywordIds.size}
                </span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {selectedKeywordIds.size} {selectedKeywordIds.size === 1 ? "keyword" : "keywords"} selected
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedKeywordIds(new Set())}
                  className={STUDIO_TOKENS.secondaryBtn}
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (plannerLocked) {
                      setUpgradeReason(
                        "Editorial Planner Calendar is unlocked on Pro ($19/mo) and Agency ($49/mo). Upgrade to bulk-schedule articles onto your content calendar.",
                      );
                      return;
                    }
                    setBulkError("");
                    const localBooked = studio.plannerItems
                      .filter((item) => item.status !== "published" && Boolean(item.scheduledRunAtIso))
                      .map((item) => item.scheduledRunAtIso!)
                      .filter((iso) => Date.parse(iso) > (clock.nowMs || Date.now()));
                    const nextSlot = getNextRecommendedSlot(
                      localBooked,
                      24,
                      clock.nowMs,
                      clientTimeZone,
                    );
                    setBulkStartDate(nextSlot.dateKey);
                    setBulkTimeStr(nextSlot.timeStr);
                    setBulkItemSlots(
                      computeCollisionFreeBulkSlots({
                        keywords: selectedSchedulableKeywords,
                        startDate: nextSlot.dateKey,
                        startTimeStr: nextSlot.timeStr,
                        cadence: bulkCadence,
                        existingBookedIsos: localBooked,
                        nowMs: clock.nowMs,
                        timeZone: clientTimeZone,
                      }),
                    );
                    setBulkModalOpen(true);

                    // Sync live cloud-scheduled jobs so cross-batch slots never collide
                    void listWriterJobs()
                      .then((jobs) => {
                        const cloudIsos = jobs
                          .filter(
                            (j) =>
                              j.status === "scheduled" &&
                              j.scheduledFor &&
                              Date.parse(j.scheduledFor) > (clock.nowMs || Date.now()),
                          )
                          .map((j) => j.scheduledFor!);
                        setBulkCloudBookedIsos(cloudIsos);
                        if (cloudIsos.length > 0) {
                          const mergedBooked = [...localBooked, ...cloudIsos];
                          const recomputedNext = getNextRecommendedSlot(
                            mergedBooked,
                            24,
                            clock.nowMs,
                            clientTimeZone,
                          );
                          setBulkStartDate(recomputedNext.dateKey);
                          setBulkTimeStr(recomputedNext.timeStr);
                          setBulkItemSlots(
                            computeCollisionFreeBulkSlots({
                              keywords: selectedSchedulableKeywords,
                              startDate: recomputedNext.dateKey,
                              startTimeStr: recomputedNext.timeStr,
                              cadence: bulkCadence,
                              existingBookedIsos: mergedBooked,
                              nowMs: clock.nowMs,
                              timeZone: clientTimeZone,
                            }),
                          );
                        }
                      })
                      .catch(() => {});
                  }}
                  className={STUDIO_TOKENS.primaryBtn}
                >
                  <CalendarPlus size={14} />
                  <span>Add to Calendar ({selectedKeywordIds.size})</span>
                  {plannerLocked && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                      <Lock size={9} />
                      Pro+
                    </span>
                  )}
                </button>
              </div>
            </div>
          )}

          {bulkModalOpen && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[1px]"
              onClick={() => !bulkSaving && setBulkModalOpen(false)}
              role="dialog"
              aria-modal="true"
              aria-label="Bulk schedule keywords"
            >
              <div
                className={`${STUDIO_TOKENS.card} flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden p-5 shadow-2xl`}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Schedule {bulkItemSlots.length} {bulkItemSlots.length === 1 ? "Article" : "Articles"} to Calendar
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Local clock: {getTimeZoneDisplayLabel(clientTimeZone)} · Auto-avoids existing booked slots
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => !bulkSaving && setBulkModalOpen(false)}
                    aria-label="Close bulk schedule modal"
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                  >
                    <X size={15} />
                  </button>
                </div>

                <div className="mt-4 space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setBulkMode("plan_only")}
                      className={`rounded-xl border p-2.5 text-left transition ${
                        bulkMode === "plan_only"
                          ? "border-[#4F6BFF] bg-[#4F6BFF]/10 text-slate-900 dark:text-white"
                          : "border-slate-200 text-slate-600 dark:border-white/[0.08] dark:text-slate-300"
                      }`}
                    >
                      <p className="font-semibold">Plan Only</p>
                      <p className="mt-0.5 text-[11px] opacity-80">Reserve calendar slot · Draft later</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setBulkMode("auto_generate")}
                      className={`rounded-xl border p-2.5 text-left transition ${
                        bulkMode === "auto_generate"
                          ? "border-[#4F6BFF] bg-[#4F6BFF]/10 text-slate-900 dark:text-white"
                          : "border-slate-200 text-slate-600 dark:border-white/[0.08] dark:text-slate-300"
                      }`}
                    >
                      <p className="font-semibold">Schedule Drafts</p>
                      <p className="mt-0.5 text-[11px] opacity-80">Auto-drafts at scheduled time</p>
                    </button>
                  </div>

                  {clock.clockDriftDetected && (
                    <p className="text-[11px] text-amber-700 dark:text-amber-300">
                      Your device clock differs from network time — dates and times are anchored to your live location clock.
                    </p>
                  )}

                  <div className="grid gap-2.5 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                        Start Date
                      </label>
                      <input
                        type="date"
                        min={earliestSlot.dateKey}
                        value={bulkStartDate}
                        onChange={(e) => {
                          const next = e.target.value;
                          const safeDate = !next || next < earliestSlot.dateKey ? earliestSlot.dateKey : next;
                          setBulkStartDate(safeDate);
                          rebuildBulkItemSlots(safeDate, bulkTimeStr, bulkCadence, existingCalendarBookedIsos);
                        }}
                        className={STUDIO_TOKENS.input}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                        Preferred Start Time
                      </label>
                      <select
                        value={bulkTimeStr}
                        onChange={(e) => {
                          const nextTime = e.target.value;
                          setBulkTimeStr(nextTime);
                          rebuildBulkItemSlots(bulkStartDate, nextTime, bulkCadence, existingCalendarBookedIsos);
                        }}
                        className={STUDIO_TOKENS.select}
                      >
                        {validBulkTimeOptions.map((opt) => (
                          <option key={opt.value} value={opt.value} disabled={Boolean(opt.booked)}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                        Auto-Fill Cadence
                      </label>
                      <select
                        value={bulkCadence}
                        onChange={(e) => {
                          const nextCadence = e.target.value as BulkScheduleCadence;
                          setBulkCadence(nextCadence);
                          rebuildBulkItemSlots(bulkStartDate, bulkTimeStr, nextCadence, existingCalendarBookedIsos);
                        }}
                        className={STUDIO_TOKENS.select}
                      >
                        {BULK_CADENCE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {BULK_CADENCE_OPTIONS.find((o) => o.value === bulkCadence)?.hint} You can also customize any individual article&apos;s date or time below.
                  </p>
                </div>

                {/* Editable per-article schedule list */}
                <div className="mt-3 min-h-0 flex-1 overflow-y-auto rounded-xl border border-slate-200/80 dark:border-white/[0.08]">
                  <div className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                    {bulkItemSlots.map((row, idx) => {
                      const siblingBookedIsos = bulkItemSlots
                        .filter((_, j) => j !== idx)
                        .map((other) =>
                          zonedLocalDateTimeToUtcIso(other.dateKey, other.timeStr, clientTimeZone),
                        );
                      const rowBookedIsos = [...existingCalendarBookedIsos, ...siblingBookedIsos];
                      const rowTimeOptions = getValidQuarterHourOptionsForDate(
                        row.dateKey,
                        clock.nowMs,
                        clientTimeZone,
                        5,
                        rowBookedIsos,
                      );

                      return (
                        <div
                          key={row.keywordId}
                          className="flex flex-col gap-2 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[10px] font-semibold text-slate-600 dark:bg-white/[0.08] dark:text-slate-300">
                                {idx + 1}
                              </span>
                              <span
                                className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                                  row.role === "pillar"
                                    ? "bg-[#4F6BFF]/12 text-[#3B5BDB] dark:bg-[#4F6BFF]/20 dark:text-[#9AABFF]"
                                    : "bg-slate-100 text-slate-600 dark:bg-white/[0.08] dark:text-slate-300"
                                }`}
                              >
                                {row.role}
                              </span>
                              <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                                {row.title}
                              </p>
                            </div>
                            <p className="mt-0.5 truncate pl-6 text-[11px] text-slate-500 dark:text-slate-400">
                              {row.keyword}
                              {row.autoShifted ? " · Auto-shifted to next open slot" : ""}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5 pl-6 sm:pl-0">
                            <input
                              type="date"
                              min={earliestSlot.dateKey}
                              value={row.dateKey}
                              disabled={bulkSaving}
                              onChange={(e) => {
                                const nextDate =
                                  !e.target.value || e.target.value < earliestSlot.dateKey
                                    ? earliestSlot.dateKey
                                    : e.target.value;
                                const nextOpts = getValidQuarterHourOptionsForDate(
                                  nextDate,
                                  clock.nowMs,
                                  clientTimeZone,
                                  5,
                                  rowBookedIsos,
                                ).filter((o) => !o.booked);
                                const nextTime = nextOpts.some((o) => o.value === row.timeStr)
                                  ? row.timeStr
                                  : nextOpts[0]?.value || row.timeStr;
                                setBulkItemSlots((prev) =>
                                  prev.map((item, i) =>
                                    i === idx
                                      ? { ...item, dateKey: nextDate, timeStr: nextTime, autoShifted: false }
                                      : item,
                                  ),
                                );
                              }}
                              className={`${STUDIO_TOKENS.input} h-8 w-[132px] px-2 text-[11px]`}
                            />
                            <select
                              value={row.timeStr}
                              disabled={bulkSaving}
                              onChange={(e) => {
                                const nextTime = e.target.value;
                                setBulkItemSlots((prev) =>
                                  prev.map((item, i) =>
                                    i === idx
                                      ? { ...item, timeStr: nextTime, autoShifted: false }
                                      : item,
                                  ),
                                );
                              }}
                              className={`${STUDIO_TOKENS.select} h-8 w-[112px] px-2 text-[11px]`}
                            >
                              {rowTimeOptions.map((opt) => (
                                <option key={opt.value} value={opt.value} disabled={Boolean(opt.booked)}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {bulkError && (
                  <p className="mt-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-700 dark:text-rose-300">
                    {bulkError}
                  </p>
                )}

                <div className="mt-4 flex items-center justify-between gap-2">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {bulkMode === "auto_generate"
                      ? "Each scheduled draft will automatically start at its exact date & time."
                      : "All slots will appear immediately on your Editorial Calendar."}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={bulkSaving}
                      onClick={() => setBulkModalOpen(false)}
                      className={STUDIO_TOKENS.secondaryBtn}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={bulkSaving || bulkItemSlots.length === 0}
                      onClick={async () => {
                        if (plannerLocked) {
                          setBulkModalOpen(false);
                          setUpgradeReason(
                            "Editorial Planner Calendar is unlocked on Pro ($19/mo) and Agency ($49/mo). Upgrade to schedule articles onto your content calendar.",
                          );
                          return;
                        }
                        if (bulkScheduleLockRef.current || bulkSaving) return;
                        const release = tryAcquireStudioActionLock(
                          `kw-bulk-schedule:${activeSite?.id || "general"}`,
                          25_000,
                        );
                        if (!release) return;
                        bulkScheduleLockRef.current = true;
                        setBulkSaving(true);
                        setBulkError("");
                        try {
                          const kwById = new Map(siteKeywords.map((k) => [k.id, k]));
                          const created: EditorialPlannerItem[] = [];
                          const scheduledKeywordIds = new Set<string>();
                          const errors: string[] = [];

                          for (let idx = 0; idx < bulkItemSlots.length; idx++) {
                            const row = bulkItemSlots[idx]!;
                            const kw = kwById.get(row.keywordId);
                            if (!kw) continue;

                            const scheduledIso = zonedLocalDateTimeToUtcIso(
                              row.dateKey,
                              row.timeStr,
                              clientTimeZone,
                            );

                            let linkedProjectId: string | undefined;
                            let resolvedStatus: EditorialPlannerItem["status"] = "idea";

                            if (bulkMode === "auto_generate") {
                              try {
                                const seededProject = await createSeededWriterProject({
                                  keyword: kw.keyword,
                                  secondaryKeywords: kw.secondaryKeywords,
                                  suggestedTitle: kw.suggestedTitle,
                                  suggestedSlug: kw.suggestedSlug,
                                  articleAngle: kw.articleAngle,
                                  site: activeSite,
                                });
                                await scheduleWriterJob(seededProject, scheduledIso, true);
                                linkedProjectId = seededProject.projectId;
                                resolvedStatus = "scheduled";
                              } catch (err) {
                                errors.push(
                                  `"${kw.keyword}": ${err instanceof Error ? err.message : "Could not schedule background draft."}`,
                                );
                                continue;
                              }
                            }

                            scheduledKeywordIds.add(kw.id);
                            created.push({
                              id: `plan-${Date.now()}-${idx}-${kw.id.slice(0, 6)}`,
                              siteId: kw.siteId,
                              title: kw.suggestedTitle || kw.keyword,
                              targetKeyword: kw.keyword,
                              dueDate: row.dateKey,
                              scheduleMode: bulkMode,
                              scheduledRunAtIso: scheduledIso,
                              ianaTimeZone: clientTimeZone,
                              clusterRole: row.role,
                              status: resolvedStatus,
                              ...(linkedProjectId ? { articleProjectId: linkedProjectId } : {}),
                              checklist: {
                                keywordLocked: true,
                                outlineReviewed: false,
                                eeatAdded: false,
                                infographicReady: false,
                                internalLinksChecked: false,
                                publishedManually: false,
                              },
                              notes: `Cluster: ${kw.clusterName} · Intent: ${kw.intent} (${row.role})`,
                              sourceKeywordId: kw.id,
                              updatedAtIso: new Date().toISOString(),
                            });
                          }

                          if (created.length > 0) {
                            saveStudioStateOptimistic((prev) => ({
                              ...prev,
                              plannerItems: [...created, ...prev.plannerItems],
                              keywords: prev.keywords.map((k) =>
                                scheduledKeywordIds.has(k.id) &&
                                k.status !== "written" &&
                                k.status !== "published"
                                  ? { ...k, status: "planned" }
                                  : k,
                              ),
                            }));
                          }

                          if (errors.length > 0 && created.length === 0) {
                            setBulkError(errors[0] || "Could not schedule articles.");
                            return;
                          }

                          const earliestScheduledDate =
                            created
                              .map((c) => c.dueDate)
                              .sort((a, b) => a.localeCompare(b))[0] || bulkStartDate;

                          setSelectedKeywordIds(new Set());
                          setBulkModalOpen(false);
                          router.push(`/studio/planner?date=${encodeURIComponent(earliestScheduledDate)}`);
                        } finally {
                          bulkScheduleLockRef.current = false;
                          setBulkSaving(false);
                          release();
                        }
                      }}
                      className={STUDIO_TOKENS.primaryBtn}
                    >
                      <CalendarPlus size={14} />
                      <span>{bulkSaving ? "Scheduling..." : "Confirm Schedule"}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
          </div>
        )
      ) : (
        <div className="space-y-4">
          <StudioGscPageGapsPanel
            siteId={activeSite?.id}
            siteArticles={articles}
            onAddNewIdea={handleAddSingleKeywordIdea}
            onOpenInWriterWithSubtopics={(articleProjectId, missingQueries) => {
              const qp = new URLSearchParams({ articleId: articleProjectId });
              if (missingQueries.length > 0) {
                qp.set("subtopics", missingQueries.slice(0, 6).join(" | "));
              }
              router.push(`/studio/writer?${qp.toString()}`);
            }}
          />

          <div className={`${STUDIO_TOKENS.card} p-5`}>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Existing Page Keyword Gap &amp; Optimization Plans
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Select any live URL from your connected sitemap to uncover missing
              long-tail subtopics, PAA questions, and 100-point On-Page SEO
              fixes.
            </p>

            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
              {activeSite && activeSite.sitemapUrls.length > 0 ? (
                <select
                  value={selectedExistingUrl}
                  onChange={(e) => setSelectedExistingUrl(e.target.value)}
                  className={`${STUDIO_TOKENS.select} flex-1`}
                >
                  {activeSite.sitemapUrls.map((u) => (
                    <option key={u.url} value={u.url}>
                      {u.url}
                    </option>
                  ))}
                </select>
              ) : (
                <ToolUrlInput
                  value={selectedExistingUrl}
                  onChange={(e) => setSelectedExistingUrl(e.target.value)}
                  placeholder="https://yourdomain.com/page-to-optimize"
                  className={`${STUDIO_TOKENS.input} flex-1`}
                />
              )}
              <button
                type="button"
                onClick={() =>
                  router.push(
                    `/studio/on-page?url=${encodeURIComponent(selectedExistingUrl)}`,
                  )
                }
                className={STUDIO_TOKENS.primaryBtn}
              >
                <FileSearch size={13} />
                <span>Run Page Gap Audit</span>
                <ArrowRight size={13} />
              </button>
            </div>
          </div>

          {sitePagePlans.length > 0 && (
            <StudioTableShell>
              <table className="w-full min-w-[680px] lg:min-w-0 divide-y divide-slate-200/80 text-left text-xs dark:divide-white/[0.06]">
                <thead className="bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:bg-white/[0.02] dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5">Existing URL &amp; Keyword</th>
                    <th className="px-3 py-2.5">Coverage</th>
                    <th className="px-3 py-2.5">Missing Subtopics</th>
                    <th className="px-3 py-2.5">Score</th>
                    <th className="px-4 py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                  {sitePagePlans.map((plan) => (
                    <tr
                      key={plan.id}
                      className="transition hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                    >
                      <td className="max-w-xs px-4 py-3">
                        <p className="truncate font-semibold text-slate-900 dark:text-white">
                          {plan.currentKeyword || plan.currentTitle}
                        </p>
                        <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {plan.pageUrl}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 capitalize font-medium text-slate-700 dark:text-slate-300">
                        {plan.coverageStatus.replace("-", " ")}
                      </td>
                      <td className="max-w-xs px-3 py-3 text-[11px] text-slate-600 dark:text-slate-400">
                        {plan.missingSubtopics.slice(0, 3).join(" · ")}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-semibold tabular-nums text-slate-900 dark:text-white">
                        {plan.overallScore}/100
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <Link
                          href={`/studio/on-page?url=${encodeURIComponent(plan.pageUrl)}`}
                          className={STUDIO_TOKENS.secondaryBtn}
                        >
                          Open Plan →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </StudioTableShell>
          )}
        </div>
      )}

      {/* Floating 3-dot Keyword Row Action Menu */}
      {openActionMenu && (() => {
        const menuItem = openActionMenu.item;
        const menuOverlap = menuItem.cannibalizationStatus || "clear";
        void campaignsVersion;
        const lockedCount = Object.keys(
          getLockedSocialPlatformsForKeyword(menuItem.keyword, activeSite?.id),
        ).length;
        return (
          <div
            role="menu"
            onClick={(e) => e.stopPropagation()}
            style={{
              top: openActionMenu.top,
              left: openActionMenu.left,
              transform: openActionMenu.openUp
                ? "translateY(-100%)"
                : undefined,
            }}
            className="fixed z-50 w-[236px] rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-white/10 dark:bg-[#1B1F27]"
          >
            {menuItem.status === "backlog" &&
            menuOverlap === "optimize-existing" ? (
              <Link
                role="menuitem"
                href={`/studio/on-page?url=${encodeURIComponent(
                  menuItem.existingOverlapUrl || "",
                )}&keyword=${encodeURIComponent(menuItem.keyword)}`}
                onClick={() => setOpenActionMenu(null)}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.06]"
              >
                <FileSearch size={13} className="text-amber-500" />
                <span>Review Existing Page</span>
              </Link>
            ) : menuItem.status === "backlog" ||
              menuItem.status === "planned" ? (
              <button
                type="button"
                role="menuitem"
                disabled={launchingId === menuItem.id}
                onClick={() => {
                  setOpenActionMenu(null);
                  void handleSendToWriter(menuItem);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:text-slate-200 dark:hover:bg-white/[0.06]"
              >
                <FileText size={13} className="text-[#4F6BFF]" />
                <span>
                  {launchingId === menuItem.id
                    ? "Opening Writer..."
                    : "Write Full Article"}
                </span>
              </button>
            ) : menuItem.status === "drafting" ? (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpenActionMenu(null);
                  handleOpenLinkedArticle(menuItem);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.06]"
              >
                <FileText size={13} className="text-[#4F6BFF]" />
                <span>Resume Article Draft</span>
              </button>
            ) : (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpenActionMenu(null);
                  handleOpenLinkedArticle(menuItem);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.06]"
              >
                <FileText size={13} className="text-[#4F6BFF]" />
                <span>Open Article</span>
              </button>
            )}

            <button
              type="button"
              role="menuitem"
              onClick={() => openSocialModalForKeyword(menuItem)}
              className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.06]"
            >
              <span className="inline-flex items-center gap-2">
                <Share2 size={13} className="text-[#4F6BFF]" />
                <span>Generate Social Post(s)</span>
              </span>
              {lockedCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:border-amber-400/25 dark:text-amber-300">
                  <Lock size={9} />
                  {lockedCount}/{STUDIO_SOCIAL_CHANNELS.length}
                </span>
              )}
            </button>

            {(menuItem.status === "backlog" ||
              menuItem.status === "planned" ||
              menuItem.status === "drafting") && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpenActionMenu(null);
                  handleScheduleInPlanner(menuItem);
                }}
                className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.06]"
              >
                <span className="inline-flex items-center gap-2">
                  <CalendarPlus size={13} className="text-slate-400" />
                  <span>Add to Editorial Planner</span>
                </span>
                {plannerLocked && (
                  <span className="inline-flex items-center gap-0.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:border-amber-400/25 dark:text-amber-300">
                    <Lock size={9} />
                    Pro+
                  </span>
                )}
              </button>
            )}

            {(menuItem.status === "written" ||
              menuItem.status === "published") && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpenActionMenu(null);
                  handleToggleKeywordPublished(menuItem);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.06]"
              >
                <CheckCircle2
                  size={13}
                  className={
                    menuItem.status === "published"
                      ? "text-emerald-500"
                      : "text-slate-400"
                  }
                />
                <span>
                  {menuItem.status === "published"
                    ? "Unmark as Published"
                    : "Mark as Published"}
                </span>
              </button>
            )}

            <div className="my-1 border-t border-slate-100 dark:border-white/[0.08]" />

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpenActionMenu(null);
                void handleDeleteKeyword(menuItem);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
            >
              <Trash2 size={13} />
              <span>Remove Keyword</span>
            </button>
          </div>
        );
      })()}

      {/* Generate Social Post(s) Only Modal (1 / Multi / All Platforms with Per-Platform Lock) */}
      {socialModalKeyword && (() => {
        const quotaEnforced =
          !liveQuota.loading && liveQuota.enforcementEnabled && !liveQuota.isUnlimited;
        const maxSocialChannels = liveQuota.policy.limits.socialChannelsMax;
        const pickedChannels = (liveQuota.snapshot?.selectedSocialChannels ?? []).map((c) =>
          c.toLowerCase(),
        );
        const socialPostsLimit = liveQuota.policy.limits.socialPosts;
        const socialPostsUsed = liveQuota.snapshot?.usage.social_posts ?? 0;
        const socialPostsRemaining =
          quotaEnforced && socialPostsLimit >= 0
            ? Math.max(0, socialPostsLimit - socialPostsUsed)
            : Number.POSITIVE_INFINITY;
        const isPlanLockedChannel = (chId: string) =>
          quotaEnforced &&
          ((maxSocialChannels >= 0 &&
            maxSocialChannels < 10 &&
            pickedChannels.length >= maxSocialChannels &&
            !pickedChannels.includes(chId.toLowerCase())) ||
            socialPostsRemaining === 0);
        const unlockedChannels = STUDIO_SOCIAL_CHANNELS.filter(
          (ch) => !socialModalLockedMap[ch.id.toLowerCase()] && !isPlanLockedChannel(ch.id),
        );
        const selectableCap = Math.min(
          unlockedChannels.length,
          socialPostsRemaining,
          quotaEnforced && maxSocialChannels >= 0 && maxSocialChannels < 10
            ? Math.max(0, maxSocialChannels)
            : unlockedChannels.length,
        );
        const lockedCount =
          STUDIO_SOCIAL_CHANNELS.length - unlockedChannels.length;
        const allUnlockedSelected =
          selectableCap > 0 &&
          unlockedChannels
            .slice(0, selectableCap)
            .every((ch) => selectedSocialPlatforms.has(ch.id));

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]"
            onClick={() => !socialGenBusy && setSocialModalKeyword(null)}
            role="dialog"
            aria-modal="true"
            aria-label="Generate social posts for keyword"
          >
            <div
              className={`${STUDIO_TOKENS.card} flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden shadow-2xl`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-white/[0.08]">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#4F6BFF]/10 text-[#4F6BFF]">
                      <Share2 size={13} />
                    </span>
                    <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      Generate Social Post(s) Only
                    </h3>
                  </div>
                  <p className="mt-1 truncate text-xs font-medium text-slate-700 dark:text-slate-200">
                    {socialModalKeyword.keyword}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {socialModalKeyword.suggestedTitle}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={socialGenBusy}
                  onClick={() => setSocialModalKeyword(null)}
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40 dark:hover:bg-white/[0.06] dark:hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
                {quotaEnforced && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-800 dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-200">
                    <span>
                      Plan allowance: <strong>{pickedChannels.length}/{maxSocialChannels >= 0 ? maxSocialChannels : "∞"}</strong> active channels ·{" "}
                      <strong>{socialPostsUsed}/{socialPostsLimit >= 0 ? socialPostsLimit : "∞"}</strong> monthly social posts used
                    </span>
                    <Link
                      href="/studio/usage"
                      className="font-semibold underline underline-offset-2 hover:opacity-80"
                    >
                      Upgrade Plan
                    </Link>
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <p className="text-slate-600 dark:text-slate-300">
                    Choose 1 platform, multiple platforms, or all unlocked platforms. Generated posts are scoped strictly to the selected channels.
                  </p>
                  <div className="flex items-center gap-2">
                    {selectableCap > 0 && (
                      <button
                        type="button"
                        disabled={socialGenBusy}
                        onClick={() => {
                          if (allUnlockedSelected) {
                            setSelectedSocialPlatforms(new Set());
                          } else {
                            setSelectedSocialPlatforms(
                              new Set(
                                unlockedChannels.slice(0, selectableCap).map((c) => c.id),
                              ),
                            );
                          }
                        }}
                        className={STUDIO_TOKENS.secondaryBtn}
                      >
                        {allUnlockedSelected
                          ? "Clear Selection"
                          : `Select All Unlocked (${selectableCap})`}
                      </button>
                    )}
                    {lockedCount > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-700 dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-300">
                        <Lock size={11} />
                        {lockedCount} Locked
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  {STUDIO_SOCIAL_CHANNELS.map((ch) => {
                    const lockedCampaignId =
                      socialModalLockedMap[ch.id.toLowerCase()];
                    const planLocked = isPlanLockedChannel(ch.id);
                    const isLocked = Boolean(lockedCampaignId) || planLocked;
                    const isSelected = selectedSocialPlatforms.has(ch.id);

                    return (
                      <div
                        key={ch.id}
                        role={isLocked ? undefined : "button"}
                        tabIndex={isLocked || socialGenBusy ? -1 : 0}
                        onClick={() => {
                          if (isLocked || socialGenBusy) return;
                          setSelectedSocialPlatforms((prev) => {
                            const next = new Set(prev);
                            if (next.has(ch.id)) {
                              next.delete(ch.id);
                            } else if (next.size < selectableCap) {
                              next.add(ch.id);
                            }
                            return next;
                          });
                        }}
                        onKeyDown={(e) => {
                          if (isLocked || socialGenBusy) return;
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelectedSocialPlatforms((prev) => {
                              const next = new Set(prev);
                              if (next.has(ch.id)) {
                                next.delete(ch.id);
                              } else if (next.size < selectableCap) {
                                next.add(ch.id);
                              }
                              return next;
                            });
                          }
                        }}
                        className={`flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 transition ${
                          isLocked
                            ? "border-slate-200/90 bg-slate-100/75 dark:border-white/[0.08] dark:bg-white/[0.03]"
                            : isSelected
                              ? "cursor-pointer border-[#4F6BFF] bg-[#4F6BFF]/[0.08] ring-1 ring-[#4F6BFF]/30 dark:border-[#6C83FF] dark:bg-[#4F6BFF]/[0.14]"
                              : "cursor-pointer border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70 dark:border-white/[0.08] dark:bg-[#161A23] dark:hover:border-white/[0.18]"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200/80 bg-slate-50 dark:border-white/[0.08] dark:bg-white/[0.04]">
                            <SocialBrandIcon channel={ch.id} size={15} />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                              {ch.label}
                            </p>
                            <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                              {ch.aspectLabel}
                            </p>
                          </div>
                        </div>

                        {isLocked ? (
                          <div className="flex shrink-0 items-center gap-1.5">
                            {lockedCampaignId ? (
                              <>
                                <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-300">
                                  <Lock size={10} />
                                  Locked
                                </span>
                                <Link
                                  href={`/studio/social?channel=${encodeURIComponent(
                                    ch.id,
                                  )}&articleId=${encodeURIComponent(
                                    lockedCampaignId,
                                  )}&mode=workbench`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-700 transition hover:border-[#4F6BFF]/40 hover:text-[#4F6BFF] dark:border-white/10 dark:bg-[#1B1F27] dark:text-slate-200 dark:hover:border-[#6C83FF]/50 dark:hover:text-[#8DA2FF]"
                                >
                                  <span>Open</span>
                                  <ExternalLink size={9} />
                                </Link>
                              </>
                            ) : (
                              <Link
                                href="/studio/usage"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-700 transition hover:bg-amber-500/20 dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-300"
                              >
                                <Lock size={10} />
                                {socialPostsRemaining === 0
                                  ? `Limit ${socialPostsUsed}/${socialPostsLimit}`
                                  : "Upgrade"}
                              </Link>
                            )}
                          </div>
                        ) : (
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                              isSelected
                                ? "border-[#4F6BFF] bg-[#4F6BFF] text-white"
                                : "border-slate-300 bg-white dark:border-white/20 dark:bg-transparent"
                            }`}
                          >
                            {isSelected && <Check size={12} />}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {socialGenBusy && socialGenProgress && (
                  <div className="rounded-xl border border-[#4F6BFF]/30 bg-[#4F6BFF]/[0.06] px-4 py-3 dark:border-[#4F6BFF]/35 dark:bg-[#4F6BFF]/[0.12]">
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#3B5BDB] dark:text-[#A5B8FF]">
                      <span className="inline-flex items-center gap-2">
                        <Loader2 size={14} className="animate-spin" />
                        <span>
                          Generating {socialGenProgress.currentLabel} post...
                        </span>
                      </span>
                      <span className="tabular-nums">
                        {socialGenProgress.current} / {socialGenProgress.total}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#4F6BFF] via-[#6C83FF] to-emerald-400 transition-all duration-300"
                        style={{
                          width: `${Math.max(
                            12,
                            Math.round(
                              (socialGenProgress.current /
                                socialGenProgress.total) *
                                100,
                            ),
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                {socialGenResult && socialGenResult.generated.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.07] px-4 py-3 text-xs text-emerald-800 dark:border-emerald-400/30 dark:text-emerald-200">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={15} className="shrink-0 text-emerald-500" />
                      <span>
                        Generated &amp; locked{" "}
                        <strong>
                          {socialGenResult.generated.join(", ")}
                        </strong>{" "}
                        {socialGenResult.generated.length === 1 ? "post" : "posts"}.
                      </span>
                    </div>
                    <Link
                      href={`/studio/social?channel=${encodeURIComponent(
                        socialGenResult.generated[0]!,
                      )}&articleId=${encodeURIComponent(
                        socialGenResult.campaignId,
                      )}&mode=workbench`}
                      className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline dark:text-emerald-300"
                    >
                      <span>Open in {socialGenResult.generated[0]} Studio</span>
                      <ArrowRight size={12} />
                    </Link>
                  </div>
                )}

                {socialGenError && (
                  <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                    {socialGenError}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {unlockedChannels.length === 0
                    ? "All 10 social platforms are generated for this keyword."
                    : `${selectedSocialPlatforms.size} of ${unlockedChannels.length} unlocked platform${unlockedChannels.length === 1 ? "" : "s"} selected`}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={socialGenBusy}
                    onClick={() => setSocialModalKeyword(null)}
                    className={STUDIO_TOKENS.secondaryBtn}
                  >
                    {socialGenResult ? "Done" : "Cancel"}
                  </button>
                  <button
                    type="button"
                    disabled={
                      socialGenBusy || selectedSocialPlatforms.size === 0
                    }
                    onClick={() => void handleGenerateKeywordSocialPosts()}
                    className={`${STUDIO_TOKENS.primaryBtn} disabled:opacity-50`}
                  >
                    {socialGenBusy ? (
                      <>
                        <Loader2 size={13} className="animate-spin" />
                        <span>Generating…</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={13} />
                        <span>
                          Generate {selectedSocialPlatforms.size || ""}{" "}
                          {selectedSocialPlatforms.size === 1
                            ? "Social Post"
                            : "Social Posts"}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      <StudioCsvImportModal
        open={csvModalOpen}
        onClose={() => setCsvModalOpen(false)}
        siteId={activeSite?.id}
        siteName={activeSite?.name}
        onSaveIdeas={handleSaveCsvIdeas}
      />

      {upgradeReason && (
        <QuotaUpgradeModal
          open={Boolean(upgradeReason)}
          reason={upgradeReason}
          onClose={() => setUpgradeReason("")}
        />
      )}
    </StudioPageCanvas>
  );
}
