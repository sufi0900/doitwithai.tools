"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { tryAcquireStudioActionLock } from "@/lib/studio/action-lock";
import Link from "next/link";
import { useStudioQuota } from "@/lib/billing/use-studio-quota";
import QuotaUpgradeModal from "./QuotaUpgradeModal";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  ExternalLink,
  FileText,
  Globe,
  Link2,
  Loader2,
  Lock,
  Mail,
  MoreHorizontal,
  AlertTriangle,
  Play,
  Plus,
  RotateCcw,
  Search,
  Share2,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  STUDIO_TOKENS,
  StudioFilterBar,
  StudioPageCanvas,
  StudioPageHeader,
  StudioTableShell,
} from "./ui";
import { getStudioAccessToken } from "@/lib/studio/cloud-sync-client";
import { studioApiPost } from "@/lib/studio/studio-api-client";
import { calendarDateKey } from "./planner-calendar";
import {
  formatCompactDate,
  formatCompactTime,
  formatFullLocalDateTime,
  formatScheduleCountdown,
  getEarliestValidSlot,
  getTimeZoneDisplayLabel,
  getValidQuarterHourOptionsForDate,
  getZonedDateTimeParts,
  localDateKeyFromIso,
  isScheduledRunLocked,
  useAuthoritativeClock,
  zonedLocalDateTimeToUtcIso,
} from "@/lib/studio/local-datetime";
import { useWorkspace as useAccount } from "@/features/tools-workspace/WorkspaceProvider";
import writerStyles from "@/features/writer-workspace/workspace.module.css";
import WriterWorkspace from "@/features/writer-workspace/WriterWorkspace";
import { WriterCaVerificationPanel } from "./ui/WriterCaVerificationPanel";
import { isBrandProfileSite, studioArticleMatchesSite, studioArticleOwner } from "@/lib/studio/site-scope";
import { useStudioSiteNavigation } from "./site-navigation";
import {
  resolveArticleOpen,
  type ArticleOpenErrorKind,
} from "@/features/writer-workspace/article-open";
import {
  changeWriterJob,
  listWriterJobs,
  readWriterJob,
  WriterJobApiError,
} from "@/features/writer-workspace/background-writer-client";
import { onNetworkRestored } from "@/lib/studio/network-resilience";
import { isWriterJobActive, writerStepLabels, type WriterJobSummary, type WriterJobView } from "@/features/writer-workspace/background-writer";
import { blankProject, workspace } from "@/features/writer-workspace/model";
import { standaloneTopic } from "@/features/writer-workspace/standalone";
import type { Project } from "@/features/writer-workspace/types";
import progressStyles from "@/features/writer-workspace/writing-progress.module.css";
import {
  loadBlogProjectById,
  permanentlyDeleteBlogProject,
  restoreBlogProject,
  saveBlogProject,
  trashBlogProject,
} from "@/lib/blog-writer/project-storage-db";
import {
  ARTICLE_STATUS_LABELS,
  filterArticlesForSite,
  getPublishedArticleIds,
  loadStudioArticleLibrary,
  notifyStudioArticlesChanged,
  readActiveWriterProject,
  reconcileKeywordStatuses,
  setActiveWriterProject,
  subscribeStudioArticlesChanged,
  type StudioArticleEntry,
} from "@/lib/studio/article-library";
import {
  addPlannerItemOptimistic,
  createDefaultStudioState,
  loadStudioState,
  saveStudioStateOptimistic,
  subscribeStudioState,
} from "@/lib/studio/store";
import type { StudioWorkspaceState } from "@/lib/studio/types";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { publishProjectToWordPressGutenberg, type WordPressPublishV2Result } from "./wordpress-publish-client";
import {
  WordPressQuickConnectForm,
  type StudioSiteIntegration,
} from "./ui/StudioSiteIntegrationsPanel";
import { bindStudioWriterWebsite } from "@/features/writer-workspace/studio-website";

type ResizableWriterCol = "title" | "keyword" | "length" | "status" | "updated";

const WRITER_COL_LIMITS: Record<ResizableWriterCol, { default: number; min: number; max: number }> = {
  title: { default: 420, min: 240, max: 760 },
  keyword: { default: 210, min: 140, max: 360 },
  length: { default: 110, min: 94, max: 170 },
  status: { default: 138, min: 118, max: 200 },
  updated: { default: 124, min: 110, max: 210 },
};

const DEFAULT_WRITER_COLS: Record<ResizableWriterCol, number> = {
  title: WRITER_COL_LIMITS.title.default,
  keyword: WRITER_COL_LIMITS.keyword.default,
  length: WRITER_COL_LIMITS.length.default,
  status: WRITER_COL_LIMITS.status.default,
  updated: WRITER_COL_LIMITS.updated.default,
};

const WRITER_COLS_STORAGE_KEY = "doitwithai_studio_writer_cols_v2";

type StatusPillTone = "published" | "written" | "scheduled" | "locked" | "in-progress" | "brief" | "paused" | "failed";

const STATUS_PILL_STYLES: Record<StatusPillTone, { pill: string; dot: string }> = {
  published: {
    pill: "border-emerald-500/35 bg-emerald-500/12 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300",
    dot: "bg-emerald-500",
  },
  written: {
    pill: "border-[#4F6BFF]/35 bg-[#4F6BFF]/12 text-[#3B5BDB] dark:border-[#4F6BFF]/35 dark:bg-[#4F6BFF]/15 dark:text-[#9AABFF]",
    dot: "bg-[#4F6BFF]",
  },
  scheduled: {
    pill: "border-violet-500/35 bg-violet-500/12 text-violet-700 dark:border-violet-400/30 dark:bg-violet-500/15 dark:text-violet-300",
    dot: "bg-violet-500",
  },
  locked: {
    pill: "border-amber-500/35 bg-amber-500/12 text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-200",
    dot: "bg-amber-500",
  },
  "in-progress": {
    pill: "border-sky-500/35 bg-sky-500/12 text-sky-700 dark:border-sky-400/30 dark:bg-sky-500/15 dark:text-sky-300",
    dot: "bg-sky-500",
  },
  brief: {
    pill: "border-slate-300/80 bg-slate-100/90 text-slate-600 dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-slate-300",
    dot: "bg-slate-400",
  },
  paused: {
    pill: "border-amber-500/35 bg-amber-500/12 text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300",
    dot: "bg-amber-500",
  },
  failed: {
    pill: "border-rose-500/35 bg-rose-500/12 text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-300",
    dot: "bg-rose-500",
  },
};

function ArticleStatusPill({
  label,
  tone,
  sublabel,
  title,
}: {
  label: string;
  tone: StatusPillTone;
  sublabel?: string;
  title?: string;
}) {
  const style = STATUS_PILL_STYLES[tone];
  return (
    <div className="inline-flex flex-col items-start gap-0.5" title={title}>
      <span
        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-none ${style.pill}`}
      >
        <span className={`size-1.5 shrink-0 rounded-full ${style.dot}`} aria-hidden="true" />
        <span>{label}</span>
      </span>
      {sublabel && (
        <span className="pl-1 text-[10px] font-medium tabular-nums text-slate-500 dark:text-slate-400">
          {sublabel}
        </span>
      )}
    </div>
  );
}

function JobProgress({ job }: { job: WriterJobSummary }) {
  return (
    <div className="w-28 text-xs tabular-nums" aria-label={`Writing ${job.title}`}>
      <span className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100">
        <Loader2 size={13} className={progressStyles.spinner} aria-hidden="true" />
        {job.progress}%
      </span>
      <progress aria-label="Writing progress" className="block h-1.5 w-full accent-[#4F6BFF]" value={job.progress} max={100} />
      <span className="text-slate-500 dark:text-slate-400">{job.retrying ? "Retrying step" : writerStepLabels[job.step]}</span>
    </div>
  );
}

const articleListUrl = "/studio/writer";
const studioOrigins = {
  keywords: { href: "/studio/keywords", label: "Keywords" },
  planner: { href: "/studio/planner", label: "Planner" },
} as const;

function articleUrl(projectId: string, source?: keyof typeof studioOrigins) {
  const query = new URLSearchParams({ mode: "editor", articleId: projectId });
  if (source) query.set("from", source);
  return `/studio/writer?${query}`;
}

type ArticleOpening =
  | { id: string; project: Project; job: WriterJobView | null; notice?: string }
  | { id: string; kind: ArticleOpenErrorKind; error: string }
  | { id: string; kind: "wrong_site"; ownerId?: string };

export default function StudioWriterClient() {
  const router = useRouter();
  const liveQuota = useStudioQuota();
  const params = useSearchParams();
  const account = useAccount();
  const switchWebsite = useStudioSiteNavigation();
  const mode = params.get("mode");
  const articleId = params.get("articleId") || null;
  const from = params.get("from");
  const subtopicsParam = params.get("subtopics") || "";
  const source = from === "keywords" || from === "planner" ? from : undefined;
  const backTarget = source ? studioOrigins[source] : { href: articleListUrl, label: "Articles" };
  const newArticleTopic = mode === "new" ? standaloneTopic(params.get("topic") || undefined) : "";
  const viewMode = articleId || mode === "new" ? "editor" : "table";
  const [studio, setStudio] = useState<StudioWorkspaceState>(
    createDefaultStudioState,
  );
  const [localReady, setLocalReady] = useState(false);
  const [studioReady, setStudioReady] = useState(false);
  const [jobsSyncState, setJobsSyncState] = useState<"syncing" | "ok" | "offline" | "auth">("syncing");
  const libraryReady = localReady;
  const [libraryError, setLibraryError] = useState("");
  const [writingJobs, setWritingJobs] = useState<WriterJobSummary[]>([]);
  const [creating, setCreating] = useState(false);
  const [opening, setOpening] = useState<ArticleOpening | null>(null);
  const [openingAttempt, setOpeningAttempt] = useState(0);
  const [dismissedNoticeId, setDismissedNoticeId] = useState("");
  const currentOpening = opening?.id === articleId ? opening : null;
  const selected = currentOpening && "project" in currentOpening ? currentOpening : null;
  const openingFailure = currentOpening && "error" in currentOpening ? currentOpening : null;
  const listScroll = useRef(0);
  const [localArticles, setLocalArticles] = useState<StudioArticleEntry[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string>("");
  const [tableSearch, setTableSearch] = useState("");
  const [tableStatusFilter, setTableStatusFilter] = useState<
    "all" | "brief" | "in-progress" | "scheduled" | "written" | "published" | "trash"
  >("all");
  const [trashedArticles, setTrashedArticles] = useState<StudioArticleEntry[]>([]);
  const [trashConfirmTarget, setTrashConfirmTarget] = useState<StudioArticleEntry | null>(null);
  const [permanentDeleteTarget, setPermanentDeleteTarget] = useState<StudioArticleEntry | null>(null);
  const [trashActionBusy, setTrashActionBusy] = useState(false);
  const [colWidths, setColWidths] = useState<Record<ResizableWriterCol, number>>(DEFAULT_WRITER_COLS);
  const [openActionMenu, setOpenActionMenu] = useState<{
    article: StudioArticleEntry;
    top: number;
    left: number;
    openUp: boolean;
  } | null>(null);

  useEffect(() => {
    if (!openActionMenu) return;
    const close = () => setOpenActionMenu(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("click", close);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      window.removeEventListener("click", close);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [openActionMenu]);

  const totalTableWidth =
    colWidths.title +
    colWidths.keyword +
    colWidths.length +
    colWidths.status +
    colWidths.updated +
    56;

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(WRITER_COLS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<Record<ResizableWriterCol, number>>;
      setColWidths((prev) => {
        const next = { ...prev };
        (Object.keys(WRITER_COL_LIMITS) as ResizableWriterCol[]).forEach((key) => {
          const val = Number(parsed[key]);
          if (Number.isFinite(val)) {
            next[key] = Math.min(WRITER_COL_LIMITS[key].max, Math.max(WRITER_COL_LIMITS[key].min, val));
          }
        });
        return next;
      });
    } catch {
      /* ignore */
    }
  }, []);

  const isCustomColWidths = useMemo(
    () =>
      (Object.keys(WRITER_COL_LIMITS) as ResizableWriterCol[]).some(
        (key) => Math.abs(colWidths[key] - DEFAULT_WRITER_COLS[key]) > 2,
      ),
    [colWidths],
  );

  const resetColWidths = () => {
    setColWidths(DEFAULT_WRITER_COLS);
    try {
      window.sessionStorage.removeItem(WRITER_COLS_STORAGE_KEY);
    } catch {
      /* ignore */
    }
  };

  const startWriterColResize = (col: ResizableWriterCol, event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    const startX = event.clientX;
    const startW = colWidths[col];
    const { min, max } = WRITER_COL_LIMITS[col];

    const onMove = (moveEvent: MouseEvent) => {
      const nextW = Math.round(Math.min(max, Math.max(min, startW + (moveEvent.clientX - startX))));
      setColWidths((prev) => {
        const updated = { ...prev, [col]: nextW };
        try {
          window.sessionStorage.setItem(WRITER_COLS_STORAGE_KEY, JSON.stringify(updated));
        } catch {
          /* ignore */
        }
        return updated;
      });
    };

    const onUp = () => {
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };

    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };
  const clock = useAuthoritativeClock();
  const clientTimeZone = clock.timeZone;
  const [liveNowMs, setLiveNowMs] = useState<number>(() => clock.nowMs || Date.now());
  useEffect(() => {
    if (clock.nowMs > 0) setLiveNowMs(clock.nowMs);
  }, [clock.nowMs]);

  const hasScheduledJobs = useMemo(
    () => writingJobs.some((j) => j.status === "scheduled"),
    [writingJobs],
  );

  useEffect(() => {
    if (viewMode !== "table" || !hasScheduledJobs) return;
    setLiveNowMs(Date.now() + clock.clockOffsetMs);
    const interval = window.setInterval(() => {
      setLiveNowMs(Date.now() + clock.clockOffsetMs);
    }, 10_000);
    return () => window.clearInterval(interval);
  }, [viewMode, hasScheduledJobs, clock.clockOffsetMs]);

  const earliestSlot = useMemo(
    () => getEarliestValidSlot(clock.nowMs, clientTimeZone, 5),
    [clock.nowMs, clientTimeZone],
  );
  const [rescheduleTarget, setRescheduleTarget] = useState<StudioArticleEntry | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("09:00");
  const [rescheduleBusy, setRescheduleBusy] = useState(false);
  const [rescheduleError, setRescheduleError] = useState("");

  const rescheduleBookedIsos = useMemo(() => {
    const excludeId = rescheduleTarget?.projectId;
    const nowRef = clock.nowMs || Date.now();
    const nonScheduledJobIds = new Set(
      writingJobs.filter((j) => j.status !== "scheduled").map((j) => j.projectId),
    );
    const trashedIds = new Set(trashedArticles.map((a) => a.projectId));
    const isos: string[] = [];
    for (const job of writingJobs) {
      if (
        job.status === "scheduled" &&
        job.scheduledFor &&
        job.projectId !== excludeId &&
        !trashedIds.has(job.projectId) &&
        Date.parse(job.scheduledFor) > nowRef
      ) {
        isos.push(job.scheduledFor);
      }
    }
    for (const item of studio.plannerItems) {
      if (
        item.status === "scheduled" &&
        item.scheduledRunAtIso &&
        item.articleProjectId !== excludeId &&
        !(item.articleProjectId && (nonScheduledJobIds.has(item.articleProjectId) || trashedIds.has(item.articleProjectId))) &&
        Date.parse(item.scheduledRunAtIso) > nowRef
      ) {
        isos.push(item.scheduledRunAtIso);
      }
    }
    return isos;
  }, [writingJobs, studio.plannerItems, trashedArticles, rescheduleTarget?.projectId, clock.nowMs]);

  const validRescheduleTimeOptions = useMemo(
    () =>
      getValidQuarterHourOptionsForDate(
        rescheduleDate,
        clock.nowMs,
        clientTimeZone,
        5,
        rescheduleBookedIsos,
      ),
    [rescheduleDate, clock.nowMs, clientTimeZone, rescheduleBookedIsos],
  );
  const availableRescheduleOptions = useMemo(
    () => validRescheduleTimeOptions.filter((opt) => !opt.booked),
    [validRescheduleTimeOptions],
  );

  useEffect(() => {
    if (!rescheduleTarget || !rescheduleDate) return;
    if (rescheduleDate < earliestSlot.dateKey) {
      setRescheduleDate(earliestSlot.dateKey);
      setRescheduleTime(earliestSlot.timeStr);
      return;
    }
    if (
      availableRescheduleOptions.length > 0 &&
      !availableRescheduleOptions.some((opt) => opt.value === rescheduleTime)
    ) {
      setRescheduleTime(availableRescheduleOptions[0].value);
    }
  }, [
    rescheduleTarget,
    earliestSlot.dateKey,
    earliestSlot.timeStr,
    rescheduleDate,
    rescheduleTime,
    availableRescheduleOptions,
  ]);

  const openRescheduleModal = (article: StudioArticleEntry) => {
    if (article.job?.status !== "scheduled") return;
    if (isScheduledRunLocked(article.job.scheduledFor, liveNowMs)) return;
    setRescheduleError("");
    const currentMs = article.job.scheduledFor ? Date.parse(article.job.scheduledFor) : Number.NaN;
    let initialDate = earliestSlot.dateKey;
    let initialTime = earliestSlot.timeStr;
    if (Number.isFinite(currentMs)) {
      const parts = getZonedDateTimeParts(currentMs, clientTimeZone);
      const snappedMin = Math.floor(parts.minute / 15) * 15;
      const snappedTime = `${String(parts.hour).padStart(2, "0")}:${String(snappedMin).padStart(2, "0")}`;
      if (parts.dateKey >= earliestSlot.dateKey) {
        initialDate = parts.dateKey;
        initialTime = snappedTime;
      }
    }
    setRescheduleDate(initialDate);
    setRescheduleTime(initialTime);
    setRescheduleTarget(article);
  };

  const handleSaveReschedule = async () => {
    if (!rescheduleTarget || rescheduleBusy || availableRescheduleOptions.length === 0) return;
    if (isScheduledRunLocked(rescheduleTarget.job?.scheduledFor, liveNowMs)) {
      setRescheduleError("This scheduled run starts in under 2 minutes and is now locked.");
      return;
    }
    const release = tryAcquireStudioActionLock(`writer-reschedule:${rescheduleTarget.projectId}`, 15_000);
    if (!release) return;
    setRescheduleBusy(true);
    setRescheduleError("");
    try {
      const effectiveDate =
        rescheduleDate < earliestSlot.dateKey ? earliestSlot.dateKey : rescheduleDate;
      const effectiveTime = availableRescheduleOptions.some((o) => o.value === rescheduleTime)
        ? rescheduleTime
        : availableRescheduleOptions[0]?.value || earliestSlot.timeStr;
      const nextIso = zonedLocalDateTimeToUtcIso(effectiveDate, effectiveTime, clientTimeZone);
      await changeWriterJob(rescheduleTarget.projectId, "reschedule", nextIso);
      setWritingJobs((prev) =>
        prev.map((j) =>
          j.projectId === rescheduleTarget.projectId
            ? { ...j, scheduledFor: nextIso, status: "scheduled" }
            : j,
        ),
      );
      saveStudioStateOptimistic((prev) => ({
        ...prev,
        plannerItems: prev.plannerItems.map((item) =>
          item.articleProjectId === rescheduleTarget.projectId
            ? {
                ...item,
                dueDate: effectiveDate,
                scheduledRunAtIso: nextIso,
                ianaTimeZone: clientTimeZone,
                status: "scheduled",
                updatedAtIso: new Date().toISOString(),
              }
            : item,
        ),
      }));
      notifyStudioArticlesChanged();
      setRescheduleTarget(null);
    } catch (err) {
      setRescheduleError(
        err instanceof Error
          ? err.message
          : "Could not reschedule this article. Please choose another available slot.",
      );
    } finally {
      setRescheduleBusy(false);
      release();
    }
  };

  const handleStartScheduledNow = async () => {
    if (!rescheduleTarget || rescheduleBusy) return;
    const release = tryAcquireStudioActionLock(`writer-start-now:${rescheduleTarget.projectId}`, 15_000);
    if (!release) return;
    setRescheduleBusy(true);
    setRescheduleError("");
    try {
      await changeWriterJob(rescheduleTarget.projectId, "resume");
      setWritingJobs((prev) =>
        prev.map((j) =>
          j.projectId === rescheduleTarget.projectId
            ? { ...j, status: "queued", scheduledFor: undefined }
            : j,
        ),
      );
      const nowIso = new Date().toISOString();
      const todayKey = localDateKeyFromIso(nowIso, clientTimeZone) || nowIso.slice(0, 10);
      saveStudioStateOptimistic((prev) => ({
        ...prev,
        plannerItems: prev.plannerItems.map((item) =>
          item.articleProjectId === rescheduleTarget.projectId
            ? {
                ...item,
                status: "drafting",
                scheduledRunAtIso: undefined,
                scheduleMode: "plan_only",
                dueDate: todayKey,
                updatedAtIso: nowIso,
              }
            : item,
        ),
      }));
      notifyStudioArticlesChanged();
      setRescheduleTarget(null);
    } catch (err) {
      setRescheduleError(
        err instanceof Error ? err.message : "Could not start writing right now. Try again.",
      );
    } finally {
      setRescheduleBusy(false);
      release();
    }
  };

  useEffect(() => {
    setStudio(loadStudioState());
    setStudioReady(true);

    return subscribeStudioState(() => setStudio(loadStudioState()));
  }, []);

  const activeSite =
    studio.sites.find((s) => s.id === studio.activeSiteId) ||
    studio.sites[0] ||
    null;

  useEffect(() => {
    let cancelled = false;

    const refreshLibrary = () => {
      const latest = loadStudioState();
      setActiveProjectId(readActiveWriterProject(activeSite?.id));
      void loadStudioArticleLibrary(activeSite, latest.sites, { includeTrashed: true })
        .then((all) => {
          if (cancelled) return;
          const activeList = all.filter((a) => !a.deletedAtIso);
          const trashedList = all
            .filter((a) => Boolean(a.deletedAtIso))
            .sort((a, b) => (b.deletedAtIso || "").localeCompare(a.deletedAtIso || ""));
          setLocalArticles(activeList);
          setTrashedArticles(trashedList);
          setLocalReady(true);

          saveStudioStateOptimistic((prev) => {
            const scoped = prev.keywords.filter((k) => (k.siteId || "general") === (activeSite?.id || "general"));
            const reconciled = reconcileKeywordStatuses(scoped, activeList, prev.sites);
            if (!reconciled) return prev;
            const updated = new Map(reconciled.map((k) => [k.id, k]));
            return { ...prev, keywords: prev.keywords.map((k) => updated.get(k.id) || k) };
          });
        })
        .catch(() => {
          if (!cancelled) { setLocalArticles([]); setTrashedArticles([]); setLocalReady(true); }
        });
    };

    if (!studioReady) return;
    refreshLibrary();
    const unsubscribe = subscribeStudioArticlesChanged(refreshLibrary);
    const localPoll = window.setInterval(() => {
      if (document.visibilityState === "visible") refreshLibrary();
    }, 6_000);
    const onVisible = () => {
      if (document.visibilityState === "visible") refreshLibrary();
    };
    window.addEventListener("focus", onVisible);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      unsubscribe();
      window.clearInterval(localPoll);
      window.removeEventListener("focus", onVisible);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [activeSite?.id, studioReady]);

  const articles = useMemo(() => {
    const merged = new Map(localArticles.map((article) => [article.projectId, article]));
    const published = getPublishedArticleIds(activeSite?.id);
    for (const job of writingJobs) {
      const local = merged.get(job.projectId);
      const siteId = job.siteId || local?.siteId;
      if (!studioArticleMatchesSite({ siteId, siteUrl: job.siteUrl || local?.siteUrl }, activeSite, studio.sites)) continue;
      const useLocal = job.status === "done" && local?.backgroundCheckpoint === job.updatedAt;
      merged.set(job.projectId, useLocal ? { ...local, job, status: (published.has(job.projectId) || local?.status === "published") ? "published" : "written" } : {
        projectId: job.projectId,
        title: job.title,
        metaTitle: job.metaTitle,
        urlSlug: job.slug,
        primaryKeyword: job.keyword,
        siteUrl: job.siteUrl || local?.siteUrl || "",
        siteId,
        updatedAtIso: job.updatedAt,
        wordCount: job.wordCount,
        sectionCount: job.sectionCount,
        overallScore: job.status === "done" ? local?.overallScore ?? 0 : 0,
        status: (published.has(job.projectId) || local?.status === "published") ? "published" : job.status === "done" ? "written" : "in-progress",
        job,
      });
    }
    return filterArticlesForSite([...merged.values()], activeSite, studio.sites).sort((a, b) => {
      const aActive = Number(isWriterJobActive(a.job?.status));
      const bActive = Number(isWriterJobActive(b.job?.status));
      if (aActive !== bActive) return bActive - aActive;
      const aSched = Number(a.job?.status === "scheduled");
      const bSched = Number(b.job?.status === "scheduled");
      if (aSched !== bSched) return bSched - aSched;
      if (aSched && bSched) {
        const aMs = a.job?.scheduledFor ? Date.parse(a.job.scheduledFor) : Number.POSITIVE_INFINITY;
        const bMs = b.job?.scheduledFor ? Date.parse(b.job.scheduledFor) : Number.POSITIVE_INFINITY;
        if (aMs !== bMs) return aMs - bMs;
      }
      return b.updatedAtIso.localeCompare(a.updatedAtIso);
    });
  }, [localArticles, writingJobs, activeSite, studio.sites]);

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let reading = false;
    let consecutiveFailures = 0;
    const refreshJobs = async () => {
      if (reading) return;
      reading = true;
      clearTimeout(timer);
      let nextDelayMs: number | null = null;
      try {
        const jobs = await listWriterJobs(controller.signal);
        if (!controller.signal.aborted) {
          consecutiveFailures = 0;
          setWritingJobs(jobs);
          setJobsSyncState("ok");
          if (viewMode === "table") {
            const hasActive = jobs.some((j) => isWriterJobActive(j.status));
            const nowRef = Date.now();
            const hasImminentScheduled = jobs.some(
              (j) =>
                j.status === "scheduled" &&
                j.scheduledFor &&
                Date.parse(j.scheduledFor) - nowRef <= 3 * 60_000,
            );
            const hasAnyScheduled = jobs.some((j) => j.status === "scheduled");
            nextDelayMs =
              hasActive || hasImminentScheduled
                ? 3_000
                : hasAnyScheduled
                  ? 15_000
                  : 20_000;
          }
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          if (error instanceof WriterJobApiError && error.isAuthError) {
            setJobsSyncState("auth");
          } else {
            consecutiveFailures++;
            setJobsSyncState("offline");
            if (viewMode === "table") {
              nextDelayMs = Math.min(
                60_000,
                10_000 * 2 ** Math.min(consecutiveFailures - 1, 3),
              );
            }
          }
        }
      } finally {
        reading = false;
        if (!controller.signal.aborted && nextDelayMs !== null) {
          timer = setTimeout(refreshJobs, nextDelayMs);
        }
      }
    };
    void refreshJobs();
    const unsubscribeJobs = subscribeStudioArticlesChanged(refreshJobs);
    const unsubscribeNetwork = onNetworkRestored(() => {
      consecutiveFailures = 0;
      void refreshJobs();
    });
    return () => {
      controller.abort();
      clearTimeout(timer);
      unsubscribeJobs();
      unsubscribeNetwork();
    };
  }, [viewMode]);

  useEffect(() => {
    if (viewMode !== "table" || !libraryReady) return;
    const scroll = document.querySelector("[data-studio-scroll]");
    if (scroll) scroll.scrollTop = listScroll.current;
  }, [libraryReady, viewMode]);

  useEffect(() => {
    if (!studioReady || !articleId) {
      setOpening(null);
      return;
    }
    const controller = new AbortController();
    setOpening(null);
    setDismissedNoticeId("");
    void resolveArticleOpen({
      articleId,
      signal: controller.signal,
      loadLocal: (id) => loadBlogProjectById(id).catch(() => null),
      readJob: readWriterJob,
      localCloudWaitMs: 2_000,
    }).then((result) => {
      if (controller.signal.aborted) return;
      if ("project" in result) {
        const { sites } = loadStudioState();
        const identity = { siteId: workspace(result.project).studioWebsite?.id, siteUrl: result.project.brandSiteUrl };
        if (!studioArticleMatchesSite(identity, activeSite, sites)) {
          setOpening({ id: articleId, kind: "wrong_site", ownerId: studioArticleOwner(identity, sites) });
          return;
        }
        if (result.shouldPersistCloudCheckpoint) {
          void saveBlogProject(result.project, { activate: false })
            .then(() => {
              if (!controller.signal.aborted) notifyStudioArticlesChanged();
            })
            .catch(() => {});
        }
        setActiveWriterProject(articleId, activeSite?.id);
        setActiveProjectId(articleId);
        setOpening({
          id: articleId,
          project: result.project,
          job: result.job,
          notice: result.notice,
        });
      } else {
        setOpening({
          id: articleId,
          kind: result.kind,
          error: result.error,
        });
      }
    }).catch(() => {
      if (!controller.signal.aborted) {
        setOpening({
          id: articleId,
          kind: "service_unavailable",
          error: "Couldn’t open this article right now. Please try again in a moment.",
        });
      }
    });
    return () => controller.abort();
  }, [articleId, openingAttempt, activeSite?.id, studioReady]);

  const activeArticle = useMemo(
    () => articles.find((a) => a.projectId === (articleId || activeProjectId)) || null,
    [articles, articleId, activeProjectId],
  );

  const statusCounts = useMemo(() => {
    let brief = 0;
    let scheduled = 0;
    let inProgress = 0;
    let written = 0;
    let published = 0;
    for (const a of articles) {
      if (a.job?.status === "scheduled") scheduled++;
      else if (a.status === "published") published++;
      else if (a.status === "written") written++;
      else if (a.status === "brief" && !isWriterJobActive(a.job?.status)) brief++;
      else inProgress++;
    }
    return { brief, scheduled, inProgress, written, published, all: articles.length, trash: trashedArticles.length };
  }, [articles, trashedArticles.length]);

  const filteredTableArticles = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    if (tableStatusFilter === "trash") {
      return trashedArticles.filter((a) => {
        if (!q) return true;
        return (
          a.title.toLowerCase().includes(q) ||
          a.metaTitle.toLowerCase().includes(q) ||
          a.primaryKeyword.toLowerCase().includes(q)
        );
      });
    }
    return articles.filter((a) => {
      if (
        tableStatusFilter === "brief" &&
        (a.job?.status === "scheduled" ||
          isWriterJobActive(a.job?.status) ||
          a.status !== "brief")
      ) {
        return false;
      }
      if (tableStatusFilter === "scheduled" && a.job?.status !== "scheduled") {
        return false;
      }
      if (
        tableStatusFilter === "in-progress" &&
        (a.job?.status === "scheduled" ||
          (a.status !== "in-progress" && !isWriterJobActive(a.job?.status)))
      ) {
        return false;
      }
      if (tableStatusFilter === "written" && a.status !== "written") {
        return false;
      }
      if (tableStatusFilter === "published" && a.status !== "published") {
        return false;
      }
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.metaTitle.toLowerCase().includes(q) ||
        a.primaryKeyword.toLowerCase().includes(q)
      );
    });
  }, [articles, trashedArticles, tableSearch, tableStatusFilter]);

  const articleUsed = liveQuota.usedFor("article");
  const articleLimit = liveQuota.limitFor("article");
  const overArticleLimit =
    !liveQuota.loading && liveQuota.isExhausted("article");

  const openArticle = (projectId: string) => {
    if (projectId === articleId) return;
    const url = articleUrl(projectId, source);
    if (window.location.pathname + window.location.search === url) return;
    const scroll = document.querySelector("[data-studio-scroll]");
    if (viewMode === "table") {
      listScroll.current = scroll?.scrollTop ?? 0;
      window.history.pushState({ writerFromArticles: true }, "", url);
    } else {
      window.history.replaceState({ writerFromArticles: Boolean(window.history.state?.writerFromArticles) }, "", url);
    }
    if (scroll) scroll.scrollTop = 0;
  };

  const backFromArticle = () => {
    if (window.history.state?.writerFromArticles) {
      router.back();
    } else if (source) {
      router.replace(backTarget.href);
    } else {
      window.history.replaceState(null, "", articleListUrl);
      const scroll = document.querySelector("[data-studio-scroll]");
      if (scroll) scroll.scrollTop = 0;
    }
  };

  const creatingRef = useRef(false);
  const [quotaUpgradeReason, setQuotaUpgradeReason] = useState<string | null>(null);
  const [wpModalOpen, setWpModalOpen] = useState(false);
  const [wpLoading, setWpLoading] = useState(false);
  const [wpIntegration, setWpIntegration] = useState<StudioSiteIntegration | null>(null);
  const [wpPublishStatus, setWpPublishStatus] = useState<"draft" | "publish">("draft");
  const [wpTitleSource, setWpTitleSource] = useState<"h1" | "meta">("h1");
  const [wpSelectedCategories, setWpSelectedCategories] = useState<number[]>([]);
  const [wpPublishing, setWpPublishing] = useState(false);
  const [wpProgress, setWpProgress] = useState("");
  const [wpProgressPercent, setWpProgressPercent] = useState(0);
  const [wpExistingPostId, setWpExistingPostId] = useState<number | null>(null);
  const [wpPublishMode, setWpPublishMode] = useState<"new" | "update">("new");
  const [wpError, setWpError] = useState("");
  const [wpCopiedField, setWpCopiedField] = useState<string | null>(null);
  const [wpResult, setWpResult] = useState<WordPressPublishV2Result | null>(null);

  const wpPostStorageKey = (siteId: string, projectId: string) =>
    `diwa_wp_last_post:${siteId}:${projectId}`;

  const handleCopyWpField = (field: string, value: string) => {
    if (!value) return;
    void navigator.clipboard?.writeText(value);
    setWpCopiedField(field);
    setTimeout(() => {
      setWpCopiedField((prev) => (prev === field ? null : prev));
    }, 1800);
  };

  const handleOpenWpModal = async () => {
    setWpModalOpen(true);
    setWpError("");
    setWpResult(null);
    setWpProgress("");
    setWpProgressPercent(0);
    setWpPublishMode("new");
    if (activeSite?.id && selected?.id && typeof window !== "undefined") {
      try {
        const storedId = window.localStorage.getItem(
          wpPostStorageKey(activeSite.id, selected.id),
        );
        const parsedId = storedId ? Number.parseInt(storedId, 10) : NaN;
        setWpExistingPostId(Number.isInteger(parsedId) && parsedId > 0 ? parsedId : null);
      } catch {
        setWpExistingPostId(null);
      }
    } else {
      setWpExistingPostId(null);
    }
    if (!activeSite?.id || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(activeSite.id)) {
      setWpIntegration(null);
      return;
    }
    setWpLoading(true);
    try {
      const res = await authorizedWebsiteFetch(
        `/api/studio/integrations?siteId=${encodeURIComponent(activeSite.id)}`,
        { credentials: "include", cache: "no-store" },
      );
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        integrations?: StudioSiteIntegration[];
      };
      if (res.ok && data.ok && Array.isArray(data.integrations)) {
        const wp = data.integrations.find((item) => item.provider === "wordpress") || null;
        setWpIntegration(wp);
      }
    } catch {
      // Keep modal open
    } finally {
      setWpLoading(false);
    }
  };

  const handlePublishToWordPress = async () => {
    if (!activeSite?.id || !selected?.project || wpPublishing) return;
    setWpPublishing(true);
    setWpProgress("Preparing Gutenberg blocks & visuals...");
    setWpProgressPercent(6);
    setWpError("");
    setWpResult(null);
    try {
      const latestProject =
        (await loadBlogProjectById(selected.id).catch(() => null)) ??
        selected.project;
      const result = await publishProjectToWordPressGutenberg({
        siteId: activeSite.id,
        project: latestProject,
        status: wpPublishStatus,
        titleSource: wpTitleSource,
        categories:
          wpSelectedCategories.length > 0 ? wpSelectedCategories : undefined,
        existingPostId:
          wpPublishMode === "update" && wpExistingPostId
            ? wpExistingPostId
            : undefined,
        onProgress: (label, percent) => {
          setWpProgress(label);
          if (typeof percent === "number") setWpProgressPercent(percent);
        },
      });
      if (!result.ok) {
        setWpError(
          result.error ||
            "Could not publish article to WordPress. Please try again.",
        );
        return;
      }
      if (typeof result.postId === "number" && result.postId > 0) {
        try {
          window.localStorage.setItem(
            wpPostStorageKey(activeSite.id, selected.id),
            String(result.postId),
          );
        } catch {
          // Non-blocking storage fallback
        }
        setWpExistingPostId(result.postId);
      }
      setWpProgressPercent(100);
      setWpResult(result);
    } catch {
      setWpError("Network error while publishing to WordPress.");
    } finally {
      setWpPublishing(false);
      setWpProgress("");
    }
  };

  const handleStartNewArticle = async () => {
    if (liveQuota.isExhausted("article")) {
      const used = liveQuota.usedFor("article");
      const limit = liveQuota.limitFor("article");
      setQuotaUpgradeReason(
        `You have used ${used}/${limit} monthly articles on your ${liveQuota.policy.label} plan. Upgrade to write more articles.`,
      );
      return;
    }
    if (creatingRef.current || creating) return;
    const release = tryAcquireStudioActionLock(`writer-new-article:${activeSite?.id || "general"}`, 10_000);
    if (!release) return;
    creatingRef.current = true;
    setCreating(true);
    setLibraryError("");
    const launchUrl = window.location.href;
    try {
      const draft = blankProject();
      const project = await saveBlogProject(activeSite ? bindStudioWriterWebsite(draft, activeSite) : draft, { activate: false });
      const latest = loadStudioState();
      const currentSiteId = latest.sites.find((site) => site.id === latest.activeSiteId)?.id || latest.sites[0]?.id;
      if (window.location.href === launchUrl && currentSiteId === activeSite?.id) openArticle(project.projectId);
    } catch {
      setLibraryError("Couldn’t create an article in browser storage. Try again.");
    } finally {
      creatingRef.current = false;
      setCreating(false);
      release();
    }
  };

  const handleMoveToTrash = async (article: StudioArticleEntry) => {
    if (trashActionBusy) return;
    setTrashActionBusy(true);
    setLibraryError("");
    try {
      if (article.job) {
        try {
          await changeWriterJob(article.projectId, "delete");
          setWritingJobs((previous) => previous.filter((job) => job.projectId !== article.projectId));
        } catch (error) {
          if (error instanceof WriterJobApiError && error.isAuthError) {
            setLibraryError("Sign in to remove the cloud-synced copy of this article.");
            return;
          }
          setLibraryError("Could not cancel the scheduled/background job for this article. Try again.");
          return;
        }
      }
      const remaining = articles.filter((a) => a.projectId !== article.projectId);
      if (article.projectId === activeProjectId) {
        const nextId = remaining[0]?.projectId || "";
        setActiveWriterProject(nextId, activeSite?.id);
        setActiveProjectId(nextId);
      }
      const trashed = await trashBlogProject(article.projectId, article.siteId || activeSite?.id);
      const deletedAtIso = trashed?.trashMeta?.deletedAtIso || new Date().toISOString();
      const trashExpiresAtIso =
        trashed?.trashMeta?.trashExpiresAtIso ||
        new Date(Date.now() + 7 * 86_400_000).toISOString();
      // Free any scheduled slot in Planner immediately so the Calendar & slot pickers reflect the deletion.
      saveStudioStateOptimistic((prev) => {
        let changed = false;
        const nextItems = prev.plannerItems
          .filter((item) => {
            if (
              item.articleProjectId === article.projectId &&
              item.status === "scheduled" &&
              item.scheduleMode === "auto_generate"
            ) {
              changed = true;
              return false;
            }
            return true;
          })
          .map((item) => {
            if (
              item.articleProjectId === article.projectId &&
              (item.status === "scheduled" || Boolean(item.scheduledRunAtIso))
            ) {
              changed = true;
              return {
                ...item,
                status: "idea" as const,
                scheduledRunAtIso: undefined,
                scheduleMode: "plan_only" as const,
                updatedAtIso: deletedAtIso,
              };
            }
            return item;
          });
        return changed ? { ...prev, plannerItems: nextItems } : prev;
      });
      setLocalArticles((previous) => previous.filter((a) => a.projectId !== article.projectId));
      setTrashedArticles((previous) => [
        { ...article, job: undefined, deletedAtIso, trashExpiresAtIso },
        ...previous.filter((a) => a.projectId !== article.projectId),
      ]);
      setTrashConfirmTarget(null);
      notifyStudioArticlesChanged();
    } catch {
      setLibraryError("Could not move this article to Trash. Try again.");
    } finally {
      setTrashActionBusy(false);
    }
  };

  const handleRestoreFromTrash = async (article: StudioArticleEntry) => {
    if (trashActionBusy) return;
    setTrashActionBusy(true);
    setLibraryError("");
    try {
      await restoreBlogProject(article.projectId);
      setTrashedArticles((previous) => previous.filter((a) => a.projectId !== article.projectId));
      const restoredEntry: StudioArticleEntry = {
        ...article,
        deletedAtIso: undefined,
        trashExpiresAtIso: undefined,
      };
      setLocalArticles((previous) =>
        [restoredEntry, ...previous.filter((a) => a.projectId !== article.projectId)].sort((a, b) =>
          (b.updatedAtIso || "").localeCompare(a.updatedAtIso || ""),
        ),
      );
      notifyStudioArticlesChanged();
    } catch {
      setLibraryError("Could not restore this article from Trash. Try again.");
    } finally {
      setTrashActionBusy(false);
    }
  };

  const handlePermanentDelete = async (article: StudioArticleEntry) => {
    if (trashActionBusy) return;
    setTrashActionBusy(true);
    setLibraryError("");
    try {
      await permanentlyDeleteBlogProject(article.projectId, article.siteId || activeSite?.id);
      setTrashedArticles((previous) => previous.filter((a) => a.projectId !== article.projectId));
      saveStudioStateOptimistic((prev) => ({
        ...prev,
        plannerItems: prev.plannerItems.map((item) =>
          item.articleProjectId === article.projectId
            ? { ...item, articleProjectId: undefined }
            : item,
        ),
      }));
      setPermanentDeleteTarget(null);
      notifyStudioArticlesChanged();
    } catch {
      setLibraryError("Could not permanently delete this article. Try again.");
    } finally {
      setTrashActionBusy(false);
    }
  };

  const handleLogToPlanner = () => {
    if (liveQuota.isModuleLocked("editorial_planner")) {
      setQuotaUpgradeReason(
        "Editorial Planner Calendar is unlocked on Pro ($19/mo) and Agency ($49/mo). Upgrade to schedule articles onto your content calendar.",
      );
      return;
    }
    const resolvedProjectId = articleId || activeArticle?.projectId || undefined;
    const isCompleted =
      activeArticle?.status === "written" || activeArticle?.status === "published";
    const resolvedStatus =
      activeArticle?.status === "published"
        ? "published"
        : activeArticle?.status === "written"
          ? "review"
          : "drafting";
    const existing = resolvedProjectId
      ? studio.plannerItems.find((item) => item.articleProjectId === resolvedProjectId)
      : undefined;
    if (!existing) {
      const due = new Date();
      if (!isCompleted) due.setDate(due.getDate() + 2);
      addPlannerItemOptimistic({
        id: `plan-${Date.now()}`,
        siteId: activeSite?.id || "general",
        title:
          activeArticle?.title ||
          `Studio Draft — ${activeSite?.name || "Article Project"}`,
        targetKeyword:
          activeArticle?.primaryKeyword ||
          activeSite?.niche ||
          "seo content strategy",
        dueDate: calendarDateKey(due),
        status: resolvedStatus,
        publishedAtIso:
          resolvedStatus === "published" ? new Date().toISOString() : undefined,
        checklist: {
          keywordLocked: true,
          outlineReviewed: true,
          eeatAdded: false,
          infographicReady: false,
          internalLinksChecked: false,
          publishedManually: resolvedStatus === "published",
        },
        notes: "Created from /studio/writer session.",
        writerUrl: "/studio/writer",
        articleProjectId: resolvedProjectId,
        updatedAtIso: new Date().toISOString(),
      });
    }
    router.push("/studio/planner");
  };

  if (!studioReady || (viewMode === "table" && (!libraryReady || jobsSyncState === "syncing"))) {
    return (
      <StudioPageCanvas>
        <div className={`h-20 animate-pulse ${STUDIO_TOKENS.card}`} />
        <div className={`h-72 animate-pulse ${STUDIO_TOKENS.card}`} />
      </StudioPageCanvas>
    );
  }

  const documentNavigation = (
    <button type="button" className={writerStyles.documentBack} onClick={backFromArticle} aria-label={`Back to ${backTarget.label.toLowerCase()}`}>
      <ArrowLeft size={16} /> <span>{backTarget.label}</span>
    </button>
  );

  if (articleId && currentOpening && "kind" in currentOpening && currentOpening.kind === "wrong_site") {
    const owner = studio.sites.find((s) => s.id === currentOpening.ownerId);
    return (
      <StudioPageCanvas>
        <div className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#191d25]">
          <Globe size={20} className="mb-3 text-[#4f6bff] dark:text-[#9aabff]" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">This article belongs to another Studio website</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {owner ? `This article is saved under ${owner.name}.` : "The article’s website is unavailable in your connected websites."}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {owner && <button type="button" className={STUDIO_TOKENS.primaryBtn}
              onClick={() => switchWebsite(owner.id, articleListUrl, articleId)}>
              Switch to {owner.name} &amp; Open Article
            </button>}
            <button type="button" className={STUDIO_TOKENS.secondaryBtn}
              onClick={() => window.history.replaceState(null, "", articleListUrl)}>
              {activeSite ? `Open ${activeSite.name} Articles` : "Open Articles"}
            </button>
          </div>
        </div>
      </StudioPageCanvas>
    );
  }

  if (articleId && !selected) {
    return (
      <StudioPageCanvas>
        {documentNavigation}
        {openingFailure ? (
          <div className="mt-5 max-w-xl space-y-3 rounded-2xl border border-slate-200 bg-white/80 p-5 text-sm shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
            <p role="alert" className="font-medium text-slate-800 dark:text-slate-100">{openingFailure.error}</p>
            <div className="flex flex-wrap items-center gap-2">
              {openingFailure.kind === "auth" && account && (
                <button
                  type="button"
                  className={STUDIO_TOKENS.primaryBtn}
                  onClick={() => account.signIn(window.location.pathname + window.location.search)}
                >
                  Sign in with Google
                </button>
              )}
              {openingFailure.kind !== "not_found" && (
                <button
                  type="button"
                  className={STUDIO_TOKENS.secondaryBtn}
                  onClick={() => {
                    setOpening(null);
                    setOpeningAttempt((count) => count + 1);
                  }}
                >
                  Try again
                </button>
              )}
              <button type="button" className={STUDIO_TOKENS.secondaryBtn} onClick={backFromArticle}>
                Back to {backTarget.label}
              </button>
              {openingFailure.kind === "not_found" && (
                <button
                  type="button"
                  className={STUDIO_TOKENS.primaryBtn}
                  onClick={handleStartNewArticle}
                  disabled={creating}
                >
                  <Plus size={14} />
                  <span>Write New Article</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <p role="status" className="mt-5 flex items-center gap-2 text-sm">
            <Loader2 size={16} className={progressStyles.spinner} aria-hidden="true" /> Opening article…
          </p>
        )}
      </StudioPageCanvas>
    );
  }

  return (
    <>
      {viewMode === "table" ? (
        /* MODE 1: FRAMELESS ARTICLES LISTING ON STUDIO PRIMITIVES */
        <StudioPageCanvas>
          <StudioPageHeader
            title="Content Writer & Articles"
            subtitle="Manage drafted, completed, and published SEO articles, track metadata, or repurpose into social and newsletter editions."
            meta={
              <>
                {activeSite ? (
                  <>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: activeSite.brandColorHex }}
                      />
                      {isBrandProfileSite(activeSite) ? (
                        <Sparkles size={12} className="text-amber-500" />
                      ) : (
                        <Globe size={12} />
                      )}
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {activeSite.name}
                      </span>
                    </span>
                    <span aria-hidden="true">·</span>
                    {isBrandProfileSite(activeSite) ? (
                      <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                        Custom Workspace
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Link2 size={12} className="text-emerald-500" />
                        {activeSite.sitemapUrls.length} internal links
                      </span>
                    )}
                  </>
                ) : (
                  <Link
                    href="/studio"
                    className="inline-flex items-center gap-1 font-medium text-[#3B5BDB] hover:underline dark:text-[#4F6BFF]"
                  >
                    <Plus size={12} /> Connect Website
                  </Link>
                )}
                {jobsSyncState === "offline" && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-700 dark:text-amber-300" title="Showing local saved articles while cloud background sync reconnects">
                      Local articles loaded · Cloud sync reconnecting
                    </span>
                  </>
                )}
              </>
            }
            actions={
              <>
                <Link
                  href="/studio/keywords"
                  className={STUDIO_TOKENS.secondaryBtn}
                >
                  <span>Find Keywords</span>
                  <ArrowRight size={13} />
                </Link>
                <button
                  type="button"
                  onClick={handleStartNewArticle} disabled={creating}
                  className={STUDIO_TOKENS.primaryBtn}
                >
                  <Plus size={14} />
                  <span>Write New Article</span>
                </button>
              </>
            }
          />

          {libraryError && <p role="alert" className="mb-3 text-sm text-rose-700 dark:text-rose-300">{libraryError}</p>}
          <StudioFilterBar
            tabs={[
              { id: "all", label: "All", count: statusCounts.all },
              {
                id: "brief",
                label: "Briefs",
                count: statusCounts.brief,
              },
              {
                id: "in-progress",
                label: "In Progress",
                count: statusCounts.inProgress,
              },
              {
                id: "scheduled",
                label: "Scheduled",
                count: statusCounts.scheduled,
              },
              { id: "written", label: "Written", count: statusCounts.written },
              {
                id: "published",
                label: "Published",
                count: statusCounts.published,
              },
              {
                id: "trash",
                label: "Trash",
                count: statusCounts.trash,
              },
            ]}
            activeTabId={tableStatusFilter}
            onTabChange={(id) =>
              setTableStatusFilter(id as typeof tableStatusFilter)
            }
            rightControls={
              <div className="flex w-full items-center gap-2 sm:w-auto">
                {isCustomColWidths && (
                  <button
                    type="button"
                    onClick={resetColWidths}
                    title="Reset table column widths"
                    className={`${STUDIO_TOKENS.ghostBtn} shrink-0 text-[11px]`}
                  >
                    <RotateCcw size={12} />
                    <span>Reset columns</span>
                  </button>
                )}
                <div className="relative w-full sm:w-72">
                  <Search
                    size={14}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="search"
                    value={tableSearch}
                    onChange={(e) => setTableSearch(e.target.value)}
                    placeholder="Search title, meta, or keyword..."
                    className={`${STUDIO_TOKENS.input} pl-8`}
                  />
                </div>
              </div>
            }
          />

          {tableStatusFilter === "trash" && (
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-400/25 dark:bg-amber-950/30 dark:text-amber-200">
              <span className="flex items-center gap-2">
                <Trash2 size={14} className="shrink-0 text-amber-600 dark:text-amber-400" />
                <span>
                  Deleted articles stay in Trash for <strong>7 days</strong>. Restoring an article returns it to its exact original date, status, and position in Writer, Planner, and Calendar.
                </span>
              </span>
            </div>
          )}

          {filteredTableArticles.length === 0 ? (
            <div className={`p-10 text-center ${STUDIO_TOKENS.card}`}>
              {tableStatusFilter === "trash" ? (
                <>
                  <Trash2 size={26} className="mx-auto text-slate-400" />
                  <p className="mt-2.5 text-sm font-semibold text-slate-900 dark:text-white">
                    Trash is empty
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Articles you delete will appear here for 7 days so you can restore them anytime.
                  </p>
                </>
              ) : (
                <>
                  <FileText size={26} className="mx-auto text-slate-400" />
                  <p className="mt-2.5 text-sm font-semibold text-slate-900 dark:text-white">
                    {articles.length === 0
                      ? "No articles written yet"
                      : tableStatusFilter === "brief"
                        ? "No unstarted briefs in queue"
                        : tableStatusFilter === "in-progress"
                          ? "No articles actively in progress"
                          : "No matching articles found"}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {articles.length === 0
                      ? "Start writing a new article or choose a keyword idea to generate your first SEO draft."
                      : tableStatusFilter === "brief"
                        ? "Keywords sent to Writer appear here until you launch drafting, then move automatically to In Progress."
                        : tableStatusFilter === "in-progress"
                          ? "Only actively generating, paused, or partially drafted articles appear here. Unstarted briefs live in the Briefs tab."
                          : "Try clearing your search query or switching status filter tabs above."}
                  </p>
                  <button
                    type="button"
                    onClick={handleStartNewArticle} disabled={creating}
                    className={`mt-4 ${STUDIO_TOKENS.primaryBtn}`}
                  >
                    <Plus size={13} />
                    <span>Write New Article</span>
                  </button>
                </>
              )}
            </div>
          ) : (
            <StudioTableShell>
              <table
                style={{ width: `${totalTableWidth}px` }}
                className="min-w-full table-fixed divide-y divide-slate-200/80 text-left text-xs dark:divide-white/[0.08]"
              >
                <colgroup>
                  <col style={{ width: `${colWidths.title}px` }} />
                  <col style={{ width: `${colWidths.keyword}px` }} />
                  <col style={{ width: `${colWidths.length}px` }} />
                  <col style={{ width: `${colWidths.status}px` }} />
                  <col style={{ width: `${colWidths.updated}px` }} />
                  <col style={{ width: "56px" }} />
                </colgroup>
                <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:bg-white/[0.025] dark:text-slate-400">
                  <tr>
                    {(
                      [
                        { key: "title", label: "Article & Meta", pad: "px-4" },
                        { key: "keyword", label: "Target Keyword", pad: "px-3.5" },
                        { key: "length", label: "Length", pad: "px-3.5" },
                        { key: "status", label: "Status", pad: "px-3.5" },
                        {
                          key: "updated",
                          label: tableStatusFilter === "trash" ? "Deleted / Expires" : "Last Updated",
                          pad: "px-3.5",
                        },
                      ] as const
                    ).map((col) => (
                      <th
                        key={col.key}
                        className={`relative select-none border-r border-slate-200/60 ${col.pad} py-3 text-left dark:border-white/[0.05]`}
                      >
                        <span className="block truncate">{col.label}</span>
                        <div
                          role="separator"
                          aria-orientation="vertical"
                          aria-label={`Resize ${col.label} column`}
                          title="Drag to resize column (double-click to reset)"
                          onMouseDown={(e) => startWriterColResize(col.key, e)}
                          onDoubleClick={resetColWidths}
                          className="group/handle absolute -right-1 top-0 z-10 flex h-full w-2.5 cursor-col-resize items-center justify-center"
                        >
                          <span className="h-4 w-0.5 rounded-full bg-transparent transition group-hover/handle:bg-[#4F6BFF]" />
                        </div>
                      </th>
                    ))}
                    <th className="px-3 py-3 text-right">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                  {filteredTableArticles.map((article) => {
                    const running = isWriterJobActive(article.job?.status);
                    const isScheduled = article.job?.status === "scheduled";
                    const scheduleCountdown = isScheduled
                      ? formatScheduleCountdown(article.job?.scheduledFor, liveNowMs)
                      : null;
                    const isTrashView = tableStatusFilter === "trash";
                    const isMenuOpen = openActionMenu?.article.projectId === article.projectId;
                    const scheduleFullTitle = article.job?.scheduledFor
                      ? formatFullLocalDateTime(article.job.scheduledFor, clientTimeZone)
                      : "";
                    const lastUpdatedIso = article.updatedAtIso;
                    const compactDate = formatCompactDate(lastUpdatedIso, clientTimeZone);
                    const compactTime = formatCompactTime(lastUpdatedIso, clientTimeZone);
                    const fullLocalTitle = lastUpdatedIso
                      ? [
                          article.createdAtIso && article.createdAtIso !== lastUpdatedIso
                            ? `Started: ${formatFullLocalDateTime(article.createdAtIso, clientTimeZone)}`
                            : null,
                          `Last updated: ${formatFullLocalDateTime(lastUpdatedIso, clientTimeZone)}`,
                        ]
                          .filter(Boolean)
                          .join(" · ")
                      : "";

                    return (
                      <tr
                        key={article.projectId}
                        onClick={() => {
                          if (!isTrashView) openArticle(article.projectId);
                        }}
                        className={`group transition hover:bg-slate-50/80 dark:hover:bg-white/[0.03] ${isTrashView ? "" : "cursor-pointer"}`}
                      >
                        <td className="px-4 py-3.5 align-middle">
                          {isTrashView ? (
                            <span className="block truncate text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                              {article.title}
                            </span>
                          ) : (
                            <a
                              href={articleUrl(article.projectId)}
                              className="block truncate text-[13px] font-semibold text-slate-900 transition group-hover:text-[#3B5BDB] focus-visible:underline dark:text-white dark:group-hover:text-[#8DA2FF]"
                              onClick={(event) => {
                                event.stopPropagation();
                                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                                event.preventDefault();
                                openArticle(article.projectId);
                              }}
                            >
                              {article.title}
                            </a>
                          )}
                          {running && article.job && <div className="mt-1.5 md:hidden"><JobProgress job={article.job} /></div>}
                          {!running && article.job && article.job.status !== "done" && (
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 md:hidden">
                              {article.job.status === "paused" ? "Paused" : "Needs attention"} · {article.job.progress}%
                            </p>
                          )}
                          {(article.metaTitle || article.urlSlug) && (
                            <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                              {article.metaTitle && <><span className="font-medium text-slate-600 dark:text-slate-300">Meta:</span>{" "}{article.metaTitle}</>}
                              {article.urlSlug && <span className={article.metaTitle ? "ml-2 text-slate-400 dark:text-slate-500" : "text-slate-400 dark:text-slate-500"}>/blog/{article.urlSlug}</span>}
                            </p>
                          )}
                        </td>

                        <td className="px-3.5 py-3.5 align-middle">
                          {article.primaryKeyword ? (
                            <span
                              title={article.primaryKeyword}
                              className="block w-full truncate rounded-md bg-slate-100/85 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:bg-white/[0.06] dark:text-slate-300"
                            >
                              {article.primaryKeyword}
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-3.5 py-3.5 align-middle tabular-nums text-slate-700 dark:text-slate-300">
                          <span className="font-medium">
                            {article.wordCount.toLocaleString()} words
                          </span>
                          <span className="block text-[11px] text-slate-400">
                            {article.sectionCount} sections
                          </span>
                        </td>

                        <td
                          className="whitespace-nowrap px-3.5 py-3.5 align-middle"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {running && article.job ? (
                            <JobProgress job={article.job} />
                          ) : isScheduled && scheduleCountdown ? (
                            scheduleCountdown.locked ? (
                              <ArticleStatusPill
                                label="Locked"
                                tone="locked"
                                sublabel={scheduleCountdown.label}
                                title={`Locked within 2 minutes of launch (${scheduleFullTitle || fullLocalTitle})`}
                              />
                            ) : (
                              <button
                                type="button"
                                onClick={() => openRescheduleModal(article)}
                                title={`Scheduled for ${scheduleFullTitle || fullLocalTitle} — click to reschedule or start now`}
                                className="group/sched inline-flex flex-col items-start gap-0.5 text-left transition hover:opacity-90"
                              >
                                <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-none ${STATUS_PILL_STYLES.scheduled.pill}`}>
                                  <Clock size={11} className="shrink-0" aria-hidden="true" />
                                  <span>Scheduled</span>
                                </span>
                                <span className="pl-1 text-[10px] font-medium tabular-nums text-slate-500 group-hover/sched:text-violet-600 dark:text-slate-400 dark:group-hover/sched:text-violet-300">
                                  {scheduleCountdown.label}
                                </span>
                              </button>
                            )
                          ) : article.job?.status === "paused" || article.checkpointStatus === "paused" ? (
                            <ArticleStatusPill
                              label="Paused"
                              tone="paused"
                              sublabel={article.job ? `${article.job.progress}% saved` : undefined}
                            />
                          ) : article.job?.status === "failed" || article.checkpointStatus === "failed" ? (
                            <ArticleStatusPill
                              label="Needs attention"
                              tone="failed"
                              sublabel={article.job ? `${article.job.progress}% saved` : undefined}
                            />
                          ) : article.status === "published" ? (
                            <ArticleStatusPill label="Published" tone="published" />
                          ) : article.status === "written" ? (
                            <ArticleStatusPill label="Written" tone="written" />
                          ) : article.status === "in-progress" ? (
                            <ArticleStatusPill label="In progress" tone="in-progress" />
                          ) : (
                            <ArticleStatusPill label={ARTICLE_STATUS_LABELS[article.status]} tone="brief" />
                          )}
                        </td>

                        <td
                          className="whitespace-nowrap px-3.5 py-3.5 align-middle"
                          title={fullLocalTitle || undefined}
                        >
                          {isTrashView && article.deletedAtIso ? (
                            (() => {
                              const expiresMs = Date.parse(article.trashExpiresAtIso || "");
                              const daysLeft = Number.isFinite(expiresMs)
                                ? Math.max(1, Math.ceil((expiresMs - liveNowMs) / 86_400_000))
                                : 7;
                              return (
                                <div className="leading-tight">
                                  <span className="block text-[11px] font-medium text-slate-700 dark:text-slate-200">
                                    {formatCompactDate(article.deletedAtIso, clientTimeZone)}
                                  </span>
                                  <span className="block text-[10px] font-medium tabular-nums text-amber-600 dark:text-amber-400">
                                    {daysLeft} {daysLeft === 1 ? "day" : "days"} left
                                  </span>
                                </div>
                              );
                            })()
                          ) : lastUpdatedIso ? (
                            <div className="leading-tight">
                              <span className="block text-[11px] font-medium text-slate-700 dark:text-slate-200">
                                {compactDate}
                              </span>
                              {compactTime && (
                                <span className="block text-[10px] tabular-nums text-slate-400">
                                  {compactTime}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-[11px] text-slate-400">—</span>
                          )}
                        </td>

                        <td
                          className="whitespace-nowrap px-3 py-3.5 text-right align-middle"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            aria-haspopup="menu"
                            aria-expanded={isMenuOpen}
                            aria-label={`More actions for ${article.title}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (isMenuOpen) {
                                setOpenActionMenu(null);
                                return;
                              }
                              const rect = e.currentTarget.getBoundingClientRect();
                              const menuWidth = 224;
                              const estimatedHeight = isTrashView ? 104 : 264;
                              const openUp =
                                window.innerHeight - rect.bottom < estimatedHeight &&
                                rect.top > estimatedHeight;
                              const left = Math.max(
                                12,
                                Math.min(window.innerWidth - menuWidth - 12, rect.right - menuWidth),
                              );
                              const top = openUp ? rect.top - 6 : rect.bottom + 6;
                              setOpenActionMenu({ article, top, left, openUp });
                            }}
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition ${
                              isMenuOpen
                                ? "bg-slate-200/80 text-slate-900 dark:bg-white/[0.12] dark:text-white"
                                : "text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-white"
                            }`}
                          >
                            <MoreHorizontal size={16} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </StudioTableShell>

          )}

          {openActionMenu && (
            <div
              role="menu"
              aria-label={`Actions for ${openActionMenu.article.title}`}
              onClick={(e) => e.stopPropagation()}
              style={{
                position: "fixed",
                top: `${openActionMenu.top}px`,
                left: `${openActionMenu.left}px`,
                transform: openActionMenu.openUp ? "translateY(-100%)" : undefined,
              }}
              className="z-50 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-950/10 dark:border-white/[0.1] dark:bg-[#131926] dark:shadow-black/50"
            >
              {tableStatusFilter === "trash" ? (
                <>
                  <button
                    type="button"
                    role="menuitem"
                    disabled={trashActionBusy}
                    onClick={() => {
                      const target = openActionMenu.article;
                      setOpenActionMenu(null);
                      void handleRestoreFromTrash(target);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-emerald-700 transition hover:bg-emerald-500/10 disabled:opacity-50 dark:text-emerald-300"
                  >
                    <RotateCcw size={14} className="shrink-0" />
                    <span>Restore Article</span>
                  </button>
                  <div className="my-1 h-px bg-slate-100 dark:bg-white/[0.07]" />
                  <button
                    type="button"
                    role="menuitem"
                    disabled={trashActionBusy}
                    onClick={() => {
                      const target = openActionMenu.article;
                      setOpenActionMenu(null);
                      setPermanentDeleteTarget(target);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:opacity-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                  >
                    <Trash2 size={14} className="shrink-0" />
                    <span>Delete Permanently</span>
                  </button>
                </>
              ) : (
                (() => {
                  const target = openActionMenu.article;
                  const targetRunning = isWriterJobActive(target.job?.status);
                  const targetScheduled = target.job?.status === "scheduled";
                  const targetLocked = isScheduledRunLocked(target.job?.scheduledFor, liveNowMs);
                  const primaryLabel = targetRunning
                    ? "View Progress"
                    : target.job?.status === "failed"
                      ? "Review Article"
                      : target.status === "brief"
                        ? "Open Brief & Write"
                        : target.status === "in-progress"
                          ? "Resume Draft"
                          : "Open in Editor";

                  return (
                    <>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setOpenActionMenu(null);
                          openArticle(target.projectId);
                        }}
                        className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-slate-800 transition hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-white/[0.07]"
                      >
                        <span className="flex items-center gap-2.5">
                          <ArrowUpRight size={14} className="shrink-0 text-[#4F6BFF]" />
                          <span>{primaryLabel}</span>
                        </span>
                      </button>

                      {targetScheduled && !targetLocked && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setOpenActionMenu(null);
                            openRescheduleModal(target);
                          }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.07]"
                        >
                          <CalendarClock size={14} className="shrink-0 text-violet-500" />
                          <span>Reschedule / Start Now</span>
                        </button>
                      )}

                      <div className="my-1 h-px bg-slate-100 dark:bg-white/[0.07]" />

                      <Link
                        role="menuitem"
                        href={`/studio/social?articleId=${encodeURIComponent(target.projectId)}&mode=workbench`}
                        onClick={() => setOpenActionMenu(null)}
                        className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.07]"
                      >
                        <Share2 size={14} className="shrink-0 text-slate-400" />
                        <span>Repurpose to Social &amp; Video</span>
                      </Link>

                      <Link
                        role="menuitem"
                        href={`/studio/email?articleId=${encodeURIComponent(target.projectId)}&mode=workbench`}
                        onClick={() => setOpenActionMenu(null)}
                        className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.07]"
                      >
                        <Mail size={14} className="shrink-0 text-slate-400" />
                        <span>Repurpose to Email Newsletter</span>
                      </Link>

                      {target.primaryKeyword && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            if (typeof navigator !== "undefined" && navigator.clipboard) {
                              void navigator.clipboard.writeText(target.primaryKeyword);
                            }
                            setOpenActionMenu(null);
                          }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.07]"
                        >
                          <Copy size={14} className="shrink-0 text-slate-400" />
                          <span>Copy Target Keyword</span>
                        </button>
                      )}

                      <div className="my-1 h-px bg-slate-100 dark:bg-white/[0.07]" />

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setOpenActionMenu(null);
                          setTrashConfirmTarget(target);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                      >
                        <Trash2 size={14} className="shrink-0" />
                        <span>Move to Trash</span>
                      </button>
                    </>
                  );
                })()
              )}
            </div>
          )}

          {trashConfirmTarget && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[1px]"
              onClick={() => !trashActionBusy && setTrashConfirmTarget(null)}
              role="dialog"
              aria-modal="true"
              aria-label="Confirm move to Trash"
            >
              <div
                className={`${STUDIO_TOKENS.card} w-full max-w-md p-5 shadow-2xl`}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                    <Trash2 size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Move article to Trash?
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      This article will stay in your <strong>Trash</strong> tab for <strong>7 days</strong>. You can restore it anytime with its exact original date, status, and position.
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs dark:border-white/[0.08] dark:bg-white/[0.03]">
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {trashConfirmTarget.title}
                  </p>
                  <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                    {trashConfirmTarget.wordCount.toLocaleString()} words · Status: {ARTICLE_STATUS_LABELS[trashConfirmTarget.status]}
                  </p>
                </div>

                {trashConfirmTarget.job && (
                  <p className="mt-3 flex items-start gap-2 rounded-lg border border-amber-500/35 bg-amber-500/10 p-2.5 text-[11px] text-amber-800 dark:border-amber-400/30 dark:text-amber-200">
                    <AlertTriangle size={13} className="mt-0.5 shrink-0" />
                    <span>
                      Moving this article to Trash will cancel its active or scheduled background writing job.
                    </span>
                  </p>
                )}

                <div className="mt-5 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={trashActionBusy}
                    onClick={() => setTrashConfirmTarget(null)}
                    className={STUDIO_TOKENS.secondaryBtn}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={trashActionBusy}
                    onClick={() => void handleMoveToTrash(trashConfirmTarget)}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3.5 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-50"
                  >
                    <Trash2 size={13} />
                    <span>{trashActionBusy ? "Moving..." : "Move to Trash"}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {permanentDeleteTarget && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]"
              onClick={() => !trashActionBusy && setPermanentDeleteTarget(null)}
              role="dialog"
              aria-modal="true"
              aria-label="Confirm permanent deletion"
            >
              <div
                className={`${STUDIO_TOKENS.card} w-full max-w-md p-5 shadow-2xl`}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
                    <AlertTriangle size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Delete article permanently?
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      This will immediately remove the article from Trash. You will no longer be able to restore it from your workspace.
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-rose-500/25 bg-rose-500/5 p-3 text-xs dark:border-rose-400/20">
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {permanentDeleteTarget.title}
                  </p>
                  <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                    {permanentDeleteTarget.wordCount.toLocaleString()} words · Keyword: {permanentDeleteTarget.primaryKeyword || "—"}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={trashActionBusy}
                    onClick={() => setPermanentDeleteTarget(null)}
                    className={STUDIO_TOKENS.secondaryBtn}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={trashActionBusy}
                    onClick={() => void handlePermanentDelete(permanentDeleteTarget)}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3.5 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-50"
                  >
                    <Trash2 size={13} />
                    <span>{trashActionBusy ? "Deleting..." : "Delete Permanently"}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {rescheduleTarget && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[1px]"
              onClick={() => {
                if (!rescheduleBusy) setRescheduleTarget(null);
              }}
              role="dialog"
              aria-modal="true"
              aria-label="Reschedule article generation"
            >
              <div
                className={`${STUDIO_TOKENS.card} w-full max-w-md p-5 shadow-2xl`}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Reschedule Scheduled Article
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Choose a new open 15-minute slot ({getTimeZoneDisplayLabel(clientTimeZone)}) or start writing right now.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={rescheduleBusy}
                    onClick={() => setRescheduleTarget(null)}
                    aria-label="Close reschedule modal"
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                  >
                    <X size={15} />
                  </button>
                </div>

                <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs dark:border-white/[0.08] dark:bg-white/[0.03]">
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {rescheduleTarget.title}
                  </p>
                  {rescheduleTarget.job?.scheduledFor && (
                    <p className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                      <Clock size={12} className="shrink-0 text-[#4F6BFF]" />
                      <span>
                        Currently scheduled:{" "}
                        <strong className="font-medium text-slate-700 dark:text-slate-200">
                          {formatFullLocalDateTime(rescheduleTarget.job.scheduledFor, clientTimeZone)}
                        </strong>
                      </span>
                    </p>
                  )}
                </div>

                {isScheduledRunLocked(rescheduleTarget.job?.scheduledFor, liveNowMs) ? (
                  <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-800 dark:border-amber-400/30 dark:text-amber-200">
                    <Lock size={14} className="mt-0.5 shrink-0" />
                    <span>
                      This article starts in under 2 minutes — rescheduling is now locked so the background writer launches reliably.
                    </span>
                  </div>
                ) : (
                  <>
                    {clock.clockDriftDetected && (
                      <p className="mt-3 text-[11px] text-amber-700 dark:text-amber-300">
                        Your device clock differs from network time — slots are anchored to your live location clock.
                      </p>
                    )}
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                          New Date
                        </label>
                        <input
                          type="date"
                          min={earliestSlot.dateKey}
                          value={rescheduleDate}
                          disabled={rescheduleBusy}
                          onChange={(e) => {
                            const next = e.target.value;
                            setRescheduleDate(
                              !next || next < earliestSlot.dateKey ? earliestSlot.dateKey : next,
                            );
                          }}
                          className={STUDIO_TOKENS.input}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                          New Time
                        </label>
                        <select
                          value={rescheduleTime}
                          disabled={rescheduleBusy}
                          onChange={(e) => setRescheduleTime(e.target.value)}
                          className={STUDIO_TOKENS.select}
                        >
                          {validRescheduleTimeOptions.map((opt) => (
                            <option key={opt.value} value={opt.value} disabled={Boolean(opt.booked)}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </>
                )}

                {availableRescheduleOptions.length === 0 &&
                  !isScheduledRunLocked(rescheduleTarget.job?.scheduledFor, liveNowMs) && (
                    <p className="mt-3 text-xs text-amber-700 dark:text-amber-300">
                      All remaining 15-minute slots on this date are booked. Choose another date.
                    </p>
                  )}

                {rescheduleError && (
                  <p role="alert" className="mt-3 text-xs text-rose-600 dark:text-rose-400">
                    {rescheduleError}
                  </p>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={rescheduleBusy}
                    onClick={() => void handleStartScheduledNow()}
                    className={STUDIO_TOKENS.secondaryBtn}
                  >
                    <Play size={13} />
                    <span>Start Now</span>
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={rescheduleBusy}
                      onClick={() => setRescheduleTarget(null)}
                      className={STUDIO_TOKENS.secondaryBtn}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={
                        rescheduleBusy ||
                        availableRescheduleOptions.length === 0 ||
                        isScheduledRunLocked(rescheduleTarget.job?.scheduledFor, liveNowMs)
                      }
                      onClick={() => void handleSaveReschedule()}
                      className={STUDIO_TOKENS.primaryBtn}
                    >
                      <CalendarClock size={14} />
                      <span>{rescheduleBusy ? "Saving..." : "Save New Time"}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </StudioPageCanvas>
      ) : (
        <div className="space-y-4">
          {libraryError && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{libraryError}</p>}
          {selected?.notice && dismissedNoticeId !== selected.id && (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-400/30 dark:bg-amber-950/35 dark:text-amber-100"
            >
              <span>{selected.notice}</span>
              <button
                type="button"
                aria-label="Dismiss sync notice"
                onClick={() => setDismissedNoticeId(selected.id)}
                className="rounded-md p-1 text-amber-700 transition hover:bg-amber-500/20 dark:text-amber-200"
              >
                <X size={14} />
              </button>
            </div>
          )}
          {overArticleLimit && (() => {
            const nextTierLabel =
              liveQuota.planTier === "free"
                ? "Starter ($9/mo)"
                : liveQuota.planTier === "starter"
                  ? "Pro ($19/mo)"
                  : "Agency ($49/mo)";
            return (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-5 py-3.5 text-xs">
                <div>
                  <p className="font-bold text-amber-800 dark:text-amber-200">
                    {liveQuota.policy.label} Plan Limit Reached ({articleUsed}/
                    {articleLimit < 0 ? "∞" : articleLimit} monthly articles)
                  </p>
                  <p className="mt-0.5 text-amber-700 dark:text-amber-100/80">
                    Your existing drafts remain viewable, editable, and exportable. Upgrade to{" "}
                    {nextTierLabel} to generate more full SEO articles this month.
                  </p>
                </div>
                <Link
                  href="/pricing"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 font-bold text-slate-950 transition hover:bg-amber-300"
                >
                  <Crown size={14} />
                  <span>Upgrade to {nextTierLabel}</span>
                </Link>
              </div>
            );
          })()}

          {/* Target Secondary Queries Checklist (from CSV Clustering / GSC Page Gaps) */}
          {selected?.project && (() => {
            const urlSubtopics = subtopicsParam
              .split("|")
              .map((s) => s.trim())
              .filter(Boolean);
            const secondaryList = Array.from(
              new Set([
                ...(selected.project.keywordCluster.secondaryKeywords || []),
                ...urlSubtopics,
              ]),
            ).filter(Boolean);
            if (secondaryList.length === 0) return null;
            const draftHaystack = [
              selected.project.metaPack.h1Title,
              ...selected.project.sections.flatMap((sec) => [sec.h2Text, sec.bodyMarkdown]),
              ...selected.project.faqs.flatMap((f) => [f.question, f.answer]),
            ]
              .join(" ")
              .toLowerCase();
            return (
              <details
                open
                className="rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-3 text-xs shadow-xs dark:border-white/[0.08] dark:bg-[#131720]"
              >
                <summary className="cursor-pointer select-none font-semibold text-slate-800 dark:text-slate-100">
                  Target Secondary Queries ({secondaryList.length}) — weave naturally into H2s &amp; FAQs
                </summary>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {secondaryList.map((query) => {
                    const covered = draftHaystack.includes(query.toLowerCase());
                    return (
                      <button
                        key={query}
                        type="button"
                        title="Click to copy secondary query"
                        onClick={() => void navigator.clipboard?.writeText(query)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                          covered
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                            : "border-slate-200 bg-slate-50 text-slate-700 hover:border-[#4F6BFF] dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                        }`}
                      >
                        <CheckCircle2
                          size={11}
                          className={covered ? "text-emerald-500" : "text-slate-400"}
                        />
                        <span>{query}</span>
                        <Copy size={10} className="opacity-60" />
                      </button>
                    );
                  })}
                </div>
              </details>
            );
          })()}

          {/* Full Flagship Writer + Web Research + Section Infographics + Export */}
            <WriterWorkspace
              key={articleId || newArticleTopic}
              studioWorkspaceSite={activeSite}
              studioWorkspaceSites={studio.sites}
              newArticleTopic={newArticleTopic || undefined}
              initialProject={selected?.project}
              initialJob={selected?.job}
              documentNavigation={documentNavigation}
              primaryPublishAction={
                selected?.project && activeSite ? (
                  <button
                    type="button"
                    className={writerStyles.publishingAction}
                    onClick={() => void handleOpenWpModal()}
                    title="Publish to WordPress"
                    aria-label="Publish to WordPress"
                  >
                    <Globe size={15} />
                    <span>Publish to WordPress</span>
                  </button>
                ) : undefined
              }
              articleSwitcher={
                <>
                  {articles.map((article) => (
                    <button type="button" key={article.projectId} aria-current={article.projectId === activeProjectId ? "true" : undefined}
                      onClick={() => openArticle(article.projectId)}>
                      <span className={writerStyles.menuTitle}>{article.title}</span>
                      <small>{ARTICLE_STATUS_LABELS[article.status]}</small>
                    </button>
                  ))}
                  <button type="button" onClick={handleStartNewArticle} disabled={creating}><Plus size={14} /> New article</button>
                </>
              }
              repurposeActions={
                <>
                  {selected?.project && activeSite && (
                    <button type="button" onClick={() => void handleOpenWpModal()}><Globe size={14} /> Publish to WordPress</button>
                  )}
                  <Link href={`/studio/social${activeProjectId ? `?articleId=${encodeURIComponent(activeProjectId)}&mode=workbench` : ""}`}><Share2 size={14} /> Social &amp; Video Studio</Link>
                  {liveQuota.isModuleLocked("email_newsletter") ? (
                    <button
                      type="button"
                      onClick={() =>
                        setQuotaUpgradeReason(
                          "Email Newsletter Studio is unlocked on Pro ($19/mo) and Agency ($49/mo). Upgrade to turn articles into ready-to-send newsletter editions.",
                        )
                      }
                    >
                      <Mail size={14} /> Email Newsletter
                      <span className="ml-1 inline-flex items-center gap-0.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:border-amber-400/25 dark:text-amber-300">
                        <Lock size={9} />
                        Pro+
                      </span>
                    </button>
                  ) : (
                    <Link href={`/studio/email${activeProjectId ? `?articleId=${encodeURIComponent(activeProjectId)}&mode=workbench` : ""}`}><Mail size={14} /> Email Newsletter</Link>
                  )}
                  <button type="button" onClick={handleLogToPlanner}>
                    <CalendarPlus size={14} /> Save to Planner
                    {liveQuota.isModuleLocked("editorial_planner") && (
                      <span className="ml-1 inline-flex items-center gap-0.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:border-amber-400/25 dark:text-amber-300">
                        <Lock size={9} />
                        Pro+
                      </span>
                    )}
                  </button>
                </>
              }
            />

            {selected?.project && (() => {
              const p = selected.project;
              const pAny = p as unknown as Record<string, unknown>;
              const fullBody = [
                p.metaPack.h1Title,
                ...p.sections.flatMap((sec) => [sec.h2Text, sec.bodyMarkdown]),
                ...p.faqs.flatMap((f) => [f.question, f.answer]),
              ]
                .filter(Boolean)
                .join("\n\n");
              const briefAny = ((pAny.brief || {}) as Record<string, unknown>);
              const interviewBits: string[] = [];
              if (typeof briefAny.customDirectives === "string") interviewBits.push(briefAny.customDirectives);
              if (typeof briefAny.authorityPoints === "string") interviewBits.push(briefAny.authorityPoints);
              if (Array.isArray(briefAny.expertInterviewAnswers)) {
                for (const ans of briefAny.expertInterviewAnswers) {
                  if (typeof ans === "string") interviewBits.push(ans);
                  else if (ans && typeof ans === "object" && "answer" in ans) {
                    interviewBits.push(String((ans as { answer?: unknown }).answer || ""));
                  }
                }
              }
              const proofCount =
                (Array.isArray(pAny.visuals) ? pAny.visuals.length : 0) +
                (Array.isArray(briefAny.contextAttachments)
                  ? briefAny.contextAttachments.length
                  : 0);
              return (
                <WriterCaVerificationPanel
                  siteId={activeSite?.id}
                  articleTitle={p.metaPack.h1Title || p.keywordCluster.primaryKeyword || "Studio Article"}
                  articleText={fullBody}
                  sourceUrl={activeSite?.url}
                  interviewText={interviewBits.join(" ")}
                  proofAttachmentsCount={proofCount}
                />
              );
            })()}
        </div>
      )}
      {wpModalOpen && activeSite && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]"
          onClick={() => !wpPublishing && setWpModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Publish to WordPress"
        >
          <div
            className={`${STUDIO_TOKENS.card} w-full max-w-lg space-y-4 p-5 shadow-2xl`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3 dark:border-white/[0.08]">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <Globe size={15} className="text-[#4F6BFF]" />
                  <span>Publish to WordPress</span>
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {activeSite.name}
                </p>
              </div>
              <button
                type="button"
                disabled={wpPublishing}
                onClick={() => setWpModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/[0.06] dark:hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            {wpLoading ? (
              <div className="flex items-center gap-2 py-6 text-xs text-slate-500">
                <Loader2 size={14} className="animate-spin" />
                <span>Checking WordPress connection...</span>
              </div>
            ) : !wpIntegration ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Connect WordPress for <strong>{activeSite.name}</strong> once to push articles directly as drafts or live posts.
                </p>
                <WordPressQuickConnectForm
                  siteId={activeSite.id}
                  defaultSiteUrl={activeSite.url}
                  onConnected={(saved) => setWpIntegration(saved)}
                />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2.5 text-xs dark:border-white/[0.08] dark:bg-white/[0.03]">
                  <span className="text-slate-500 dark:text-slate-400">Connected site: </span>
                  <strong className="text-slate-900 dark:text-white">
                    {wpIntegration.account_label || wpIntegration.site_url}
                  </strong>
                </div>

                {wpExistingPostId && !wpResult && (
                  <div>
                    <p className="mb-1.5 text-xs font-medium text-slate-700 dark:text-slate-200">
                      Publish Destination
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={wpPublishing}
                        onClick={() => setWpPublishMode("update")}
                        className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                          wpPublishMode === "update"
                            ? "border-[#4F6BFF] bg-[#4F6BFF]/10 text-[#3B5BDB] dark:text-[#9CB0FF]"
                            : "border-slate-200 bg-white text-slate-700 dark:border-white/[0.08] dark:bg-[#131720] dark:text-slate-300"
                        }`}
                      >
                        Update Post #{wpExistingPostId}
                      </button>
                      <button
                        type="button"
                        disabled={wpPublishing}
                        onClick={() => setWpPublishMode("new")}
                        className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                          wpPublishMode === "new"
                            ? "border-[#4F6BFF] bg-[#4F6BFF]/10 text-[#3B5BDB] dark:text-[#9CB0FF]"
                            : "border-slate-200 bg-white text-slate-700 dark:border-white/[0.08] dark:bg-[#131720] dark:text-slate-300"
                        }`}
                      >
                        Create New Post
                      </button>
                    </div>
                  </div>
                )}

                <div>
                  <p className="mb-1.5 text-xs font-medium text-slate-700 dark:text-slate-200">
                    WordPress Post Title
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={wpPublishing}
                      onClick={() => setWpTitleSource("h1")}
                      className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                        wpTitleSource === "h1"
                          ? "border-[#4F6BFF] bg-[#4F6BFF]/10 text-[#3B5BDB] dark:text-[#9CB0FF]"
                          : "border-slate-200 bg-white text-slate-700 dark:border-white/[0.08] dark:bg-[#131720] dark:text-slate-300"
                      }`}
                    >
                      Use H1 Title
                    </button>
                    <button
                      type="button"
                      disabled={wpPublishing}
                      onClick={() => setWpTitleSource("meta")}
                      className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                        wpTitleSource === "meta"
                          ? "border-[#4F6BFF] bg-[#4F6BFF]/10 text-[#3B5BDB] dark:text-[#9CB0FF]"
                          : "border-slate-200 bg-white text-slate-700 dark:border-white/[0.08] dark:bg-[#131720] dark:text-slate-300"
                      }`}
                    >
                      Use SEO Meta Title
                    </button>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    WordPress uses Post Title for the browser &lt;title&gt; unless Yoast, Rank Math, or AIOSEO REST meta is enabled.
                  </p>
                </div>

                <div>
                  <p className="mb-1.5 text-xs font-medium text-slate-700 dark:text-slate-200">
                    Post Status
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={wpPublishing}
                      onClick={() => setWpPublishStatus("draft")}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                        wpPublishStatus === "draft"
                          ? "border-[#4F6BFF] bg-[#4F6BFF]/10 text-[#3B5BDB] dark:text-[#9CB0FF]"
                          : "border-slate-200 bg-white text-slate-700 dark:border-white/[0.08] dark:bg-[#131720] dark:text-slate-300"
                      }`}
                    >
                      Save as Draft
                    </button>
                    <button
                      type="button"
                      disabled={wpPublishing}
                      onClick={() => setWpPublishStatus("publish")}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                        wpPublishStatus === "publish"
                          ? "border-[#4F6BFF] bg-[#4F6BFF]/10 text-[#3B5BDB] dark:text-[#9CB0FF]"
                          : "border-slate-200 bg-white text-slate-700 dark:border-white/[0.08] dark:bg-[#131720] dark:text-slate-300"
                      }`}
                    >
                      Publish Live
                    </button>
                  </div>
                </div>

                {Array.isArray(wpIntegration.metadata?.categories) &&
                  wpIntegration.metadata.categories.length > 0 && (
                    <div>
                      <p className="mb-1.5 text-xs font-medium text-slate-700 dark:text-slate-200">
                        WordPress Categories (optional)
                      </p>
                      <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto">
                        {wpIntegration.metadata.categories.map((cat) => {
                          const checked = wpSelectedCategories.includes(cat.id);
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              disabled={wpPublishing}
                              onClick={() =>
                                setWpSelectedCategories((prev) =>
                                  checked
                                    ? prev.filter((id) => id !== cat.id)
                                    : [...prev, cat.id],
                                )
                              }
                              className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${
                                checked
                                  ? "border-[#4F6BFF] bg-[#4F6BFF] text-white"
                                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-white/10 dark:bg-[#131720] dark:text-slate-300"
                              }`}
                            >
                              {cat.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                {wpError && (
                  <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
                    {wpError}
                  </p>
                )}

                {wpPublishing && (() => {
                  const pct = Math.max(5, Math.min(99, wpProgressPercent));
                  return (
                    <div
                      role="status"
                      aria-live="polite"
                      className="space-y-2 rounded-xl border border-[#4F6BFF]/25 bg-[#4F6BFF]/8 px-3.5 py-2.5 text-xs text-[#3B5BDB] dark:text-[#9CB0FF]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex min-w-0 items-center gap-2 font-medium">
                          <Loader2 size={14} className="shrink-0 animate-spin" />
                          <span className="truncate">
                            {wpProgress || "Publishing to WordPress..."}
                          </span>
                        </span>
                        <span className="shrink-0 tabular-nums font-semibold">
                          {pct}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#4F6BFF]/20">
                        <div
                          className="h-full rounded-full bg-[#4F6BFF] transition-all duration-300 ease-out"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })()}

                {wpResult && (
                  <div className="space-y-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-800 dark:text-emerald-200">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="flex items-center gap-1.5 font-semibold">
                        <CheckCircle2 size={14} />
                        <span>
                          Sent to WordPress ({wpResult.status || wpPublishStatus})
                        </span>
                      </p>
                      <span className="rounded-full bg-emerald-600/15 px-2 py-0.5 text-[11px] font-medium">
                        {wpResult.featuredUploaded ? "Featured Banner + " : ""}
                        {wpResult.visualsUploaded} visual{wpResult.visualsUploaded === 1 ? "" : "s"} uploaded
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {wpResult.editUrl && (
                        <a
                          href={wpResult.editUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-600/30 bg-white px-2.5 py-1 font-semibold text-emerald-700 hover:bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-200"
                        >
                          <span>Open in WP Editor</span>
                          <ExternalLink size={11} />
                        </a>
                      )}
                      {wpResult.postUrl && (
                        <a
                          href={wpResult.postUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-600/30 bg-white px-2.5 py-1 font-semibold text-emerald-700 hover:bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-200"
                        >
                          <span>View Post</span>
                          <ExternalLink size={11} />
                        </a>
                      )}
                    </div>
                    <div className="space-y-1.5 border-t border-emerald-600/20 pt-2">
                      <p className="text-[11px] font-medium opacity-85">
                        SEO Meta &amp; Schema (1-click copy for Yoast / RankMath if needed)
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleCopyWpField("metaTitle", wpResult.metaTitle)}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-600/25 bg-white/80 px-2 py-1 text-[11px] font-medium text-emerald-800 hover:bg-white dark:bg-emerald-950/50 dark:text-emerald-100"
                        >
                          <Copy size={11} />
                          <span>{wpCopiedField === "metaTitle" ? "Copied Title" : "Copy Meta Title"}</span>
                        </button>
                        {wpResult.metaDescription && (
                          <button
                            type="button"
                            onClick={() => handleCopyWpField("metaDesc", wpResult.metaDescription)}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-600/25 bg-white/80 px-2 py-1 text-[11px] font-medium text-emerald-800 hover:bg-white dark:bg-emerald-950/50 dark:text-emerald-100"
                          >
                            <Copy size={11} />
                            <span>{wpCopiedField === "metaDesc" ? "Copied Description" : "Copy Meta Description"}</span>
                          </button>
                        )}
                        {wpResult.faqSchemaJsonLd && (
                          <button
                            type="button"
                            onClick={() => handleCopyWpField("schema", wpResult.faqSchemaJsonLd)}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-600/25 bg-white/80 px-2 py-1 text-[11px] font-medium text-emerald-800 hover:bg-white dark:bg-emerald-950/50 dark:text-emerald-100"
                          >
                            <Copy size={11} />
                            <span>{wpCopiedField === "schema" ? "Copied JSON-LD" : "Copy FAQ JSON-LD"}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-1">
                  {wpResult?.ok ? (
                    <button
                      type="button"
                      onClick={() => setWpModalOpen(false)}
                      className={STUDIO_TOKENS.primaryBtn}
                    >
                      <CheckCircle2 size={14} />
                      <span>Done</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={wpPublishing}
                        onClick={() => setWpModalOpen(false)}
                        className={STUDIO_TOKENS.secondaryBtn}
                      >
                        Close
                      </button>
                      <button
                        type="button"
                        disabled={wpPublishing}
                        onClick={() => void handlePublishToWordPress()}
                        className={STUDIO_TOKENS.primaryBtn}
                      >
                        {wpPublishing && <Loader2 size={13} className="animate-spin" />}
                        <span>
                          {wpPublishing
                            ? "Publishing..."
                            : wpPublishMode === "update" && wpExistingPostId
                              ? `Update Post #${wpExistingPostId}`
                              : "Send to WordPress"}
                        </span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <QuotaUpgradeModal
        open={Boolean(quotaUpgradeReason)}
        reason={quotaUpgradeReason || ""}
        onClose={() => setQuotaUpgradeReason(null)}
      />
    </>
  );
}
