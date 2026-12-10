"use client";

import { accountSessionStorage } from "@/lib/auth/session-isolation";
import { studioSiteKey } from "@/lib/studio/site-scope";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { tryAcquireStudioActionLock } from "@/lib/studio/action-lock";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  BookOpen,
  CalendarCheck2,
  CalendarClock,
  CheckSquare,
  FilePenLine,
  Lock,
  Plus,
  Sparkles,
  Square,
  Trash2,
  X,
} from "lucide-react";
import {
  STUDIO_TOKENS,
  StudioFilterBar,
  StudioPageCanvas,
  StudioPageHeader,
  StudioStatusBadge,
} from "./ui";
import {
  addPlannerItemOptimistic,
  createDefaultStudioState,
  loadStudioState,
  saveStudioStateOptimistic,
  subscribeStudioState,
} from "@/lib/studio/store";
import {
  filterArticlesForSite,
  loadStudioArticleLibrary,
  subscribeStudioArticlesChanged,
  toggleArticlePublished,
  type StudioArticleEntry,
} from "@/lib/studio/article-library";
import {
  changeWriterJob,
  listWriterJobs,
} from "@/features/writer-workspace/background-writer-client";
import type { WriterJobSummary } from "@/features/writer-workspace/background-writer";
import {
  formatFullLocalDateTime,
  getEarliestValidSlot,
  getTimeZoneDisplayLabel,
  getValidQuarterHourOptionsForDate,
  isScheduledRunLocked,
  useAuthoritativeClock,
  zonedLocalDateTimeToUtcIso,
} from "@/lib/studio/local-datetime";
import { StudioPlannerCalendar } from "./StudioPlannerCalendar";
import {
  buildUnifiedCalendarEntries,
  calendarDateKey,
  calendarStatuses,
  normalizeEditorialKey,
  resolvePlannerItemStatus,
  type UnifiedCalendarEntry,
} from "./planner-calendar";
import { seedKeywordIntoWriterStudio } from "@/lib/studio/writer-bridge";
import {
  BatchTopicQueuePanel,
  type BatchTopicQueueItem,
} from "@/features/writer-workspace/competitor-tools/BatchTopicQueuePanel";
import type {
  EditorialPlannerItem,
  EditorialTaskStatus,
  StudioWorkspaceState,
} from "@/lib/studio/types";

const STATUS_COLUMNS: Array<{ id: EditorialTaskStatus; label: string }> = [
  { id: "idea", label: "Planned" },
  { id: "outlined", label: "Outlined" },
  { id: "drafting", label: "In Progress" },
  { id: "review", label: "Written" },
  { id: "scheduled", label: "Scheduled" },
  { id: "published", label: "Published" },
];

const COMPLETED_STATUS_COLUMNS: Array<{ id: EditorialTaskStatus; label: string }> = [
  { id: "review", label: "Written" },
  { id: "published", label: "Published" },
];

const CHECKLIST_LABELS: Array<{
  key: keyof EditorialPlannerItem["checklist"];
  label: string;
}> = [
  { key: "keywordLocked", label: "Keyword & search intent verified" },
  { key: "outlineReviewed", label: "H1–H3 structure & 50w answer reviewed" },
  { key: "eeatAdded", label: "First-hand E-E-A-T proof & sources added" },
  { key: "infographicReady", label: "Infographic V5 visual attached" },
  { key: "internalLinksChecked", label: "Sitemap internal links woven" },
  { key: "publishedManually", label: "Published to live CMS" },
];

export default function StudioPlannerClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const clock = useAuthoritativeClock();
  const clientTimeZone = clock.timeZone;
  const earliestSlot = useMemo(
    () => getEarliestValidSlot(clock.nowMs, clientTimeZone, 5),
    [clock.nowMs, clientTimeZone],
  );

  const [studio, setStudio] = useState<StudioWorkspaceState>(
    createDefaultStudioState,
  );
  const [localArticles, setLocalArticles] = useState<StudioArticleEntry[]>([]);
  const [cloudJobs, setCloudJobs] = useState<WriterJobSummary[]>([]);

  const [titleInput, setTitleInput] = useState("");
  const [keywordInput, setKeywordInput] = useState("");
  const [dueDateInput, setDueDateInput] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() + 3);
    return calendarDateKey(date);
  });

  const urlView = searchParams.get("view");
  const urlDate = searchParams.get("date");
  const [view, setView] = useState<"list" | "calendar">(() =>
    urlView === "calendar" ? "calendar" : "list",
  );
  const [selectedDateKey, setSelectedDateKey] = useState<string>(() =>
    urlDate && /^\d{4}-\d{2}-\d{2}$/.test(urlDate)
      ? urlDate
      : calendarDateKey(new Date()),
  );
  const [activeEntryId, setActiveEntryId] = useState<string | null>(null);
  const [openingItem, setOpeningItem] = useState<string | null>(null);
  const [openError, setOpenError] = useState("");
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("09:00");
  const [rescheduleBusy, setRescheduleBusy] = useState(false);
  const [rescheduleError, setRescheduleError] = useState("");



  const activeSite =
    studio.sites.find((s) => s.id === studio.activeSiteId) ||
    studio.sites[0] ||
    null;
  const plannerViewKey = studioSiteKey(activeSite?.id, "planner:view");

  useEffect(() => {
    setStudio(loadStudioState());
    if (urlView === "calendar") {
      setView("calendar");
    } else {
      try {
        if (accountSessionStorage.getItem(plannerViewKey) === "calendar") {
          setView("calendar");
        }
      } catch {}
    }
    if (urlDate && /^\d{4}-\d{2}-\d{2}$/.test(urlDate)) {
      setSelectedDateKey(urlDate);
    }
    return subscribeStudioState(() => setStudio(loadStudioState()));
  }, [plannerViewKey, urlView, urlDate]);

  useEffect(() => {
    let active = true;
    let lastJobsFetchMs = 0;
    let jobsInFlight = false;
    let jobsTimer: ReturnType<typeof setTimeout> | undefined;

    const loadLocalOnly = async () => {
      try {
        const latest = loadStudioState();
        const articles = await loadStudioArticleLibrary(activeSite ?? null, latest.sites);
        if (!active) return;
        setStudio(latest);
        setLocalArticles(articles);
      } catch {}
    };

    const refreshJobs = async (force = false) => {
      if (!active || jobsInFlight) return;
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      const now = Date.now();
      if (!force && now - lastJobsFetchMs < 15_000) return;
      jobsInFlight = true;
      lastJobsFetchMs = now;
      try {
        const jobs = await listWriterJobs().catch(() => null);
        if (!active) return;
        if (jobs) {
          setCloudJobs(jobs);
          const hasActiveOrImminent = jobs.some(
            (j) =>
              j.status === "queued" ||
              j.status === "running" ||
              (j.status === "scheduled" &&
                j.scheduledFor &&
                Date.parse(j.scheduledFor) - Date.now() <= 3 * 60_000),
          );
          clearTimeout(jobsTimer);
          jobsTimer = setTimeout(() => void refreshJobs(true), hasActiveOrImminent ? 10_000 : 30_000);
        }
      } finally {
        jobsInFlight = false;
      }
    };

    void loadLocalOnly();
    void refreshJobs(true);

    // Zero-server-load local refresh every 6s while tab is visible (IndexedDB + localStorage only).
    const localPoll = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadLocalOnly();
      }
    }, 6_000);

    const unsubscribeArticles = subscribeStudioArticlesChanged(() => {
      void loadLocalOnly();
      void refreshJobs(false);
    });

    const onFocusOrVisible = () => {
      if (document.visibilityState === "visible") {
        void loadLocalOnly();
        void refreshJobs(false);
      }
    };
    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);

    return () => {
      active = false;
      clearTimeout(jobsTimer);
      window.clearInterval(localPoll);
      unsubscribeArticles();
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
    };
  }, [activeSite?.id]);

  const siteItems = useMemo(
    () =>
      activeSite
        ? studio.plannerItems.filter((i) => i.siteId === activeSite.id)
        : studio.plannerItems.filter((i) => i.siteId === "general"),
    [studio.plannerItems, activeSite],
  );

  const siteArticles = useMemo(() => {
    const filtered = filterArticlesForSite(localArticles, activeSite, studio.sites);
    const byId = new Map<string, StudioArticleEntry>();
    for (const a of filtered) byId.set(a.projectId, a);
    for (const job of cloudJobs) {
      if (byId.has(job.projectId)) {
        const existing = byId.get(job.projectId)!;
        const jobDone = job.status === "done";
        const jobInFlight =
          job.status === "queued" || job.status === "running" || job.status === "paused";
        const upgradedStatus =
          existing.status === "published"
            ? "published"
            : jobDone || existing.status === "written"
              ? "written"
              : jobInFlight
                ? "in-progress"
                : existing.status;
        byId.set(job.projectId, {
          ...existing,
          status: upgradedStatus,
          wordCount: Math.max(existing.wordCount, job.wordCount || 0),
          sectionCount: Math.max(existing.sectionCount, job.sectionCount || 0),
          updatedAtIso:
            (jobDone || jobInFlight) && job.updatedAt && job.updatedAt > existing.updatedAtIso
              ? job.updatedAt
              : existing.updatedAtIso,
          job,
        });
      } else if (
        !activeSite ||
        job.siteId === activeSite.id ||
        (Boolean(activeSite.url) && Boolean(job.siteUrl) && job.siteUrl === activeSite.url)
      ) {
        byId.set(job.projectId, {
          projectId: job.projectId,
          title: job.title,
          metaTitle: job.metaTitle,
          urlSlug: job.slug,
          primaryKeyword: job.keyword,
          siteUrl: job.siteUrl,
          siteId: job.siteId,
          updatedAtIso: job.updatedAt,
          wordCount: job.wordCount,
          sectionCount: job.sectionCount,
          overallScore: 0,
          status: job.status === "done" ? "written" : "in-progress",
          job,
        });
      }
    }
    return [...byId.values()];
  }, [localArticles, cloudJobs, activeSite, studio.sites]);

  const unifiedEntries = useMemo(
    () =>
      buildUnifiedCalendarEntries({
        plannerItems: siteItems,
        articles: siteArticles,
        jobs: cloudJobs,
        timeZone: clientTimeZone,
      }),
    [siteItems, siteArticles, cloudJobs, clientTimeZone],
  );

  const articleLookup = useMemo(() => {
    const byId = new Map<string, StudioArticleEntry>();
    const byKey = new Map<string, StudioArticleEntry>();
    const rank = (a: StudioArticleEntry) =>
      a.status === "published" ? 4 : a.status === "written" ? 3 : a.status === "in-progress" ? 2 : 1;
    for (const a of siteArticles) {
      byId.set(a.projectId, a);
      for (const k of [normalizeEditorialKey(a.primaryKeyword), normalizeEditorialKey(a.title)]) {
        if (!k) continue;
        const prev = byKey.get(k);
        if (!prev || rank(a) > rank(prev) || (rank(a) === rank(prev) && (a.updatedAtIso || "") > (prev.updatedAtIso || ""))) {
          byKey.set(k, a);
        }
      }
    }
    return { byId, byKey };
  }, [siteArticles]);

  const linkedArticleForPlannerItem = (item: EditorialPlannerItem): StudioArticleEntry | undefined =>
    (item.articleProjectId ? articleLookup.byId.get(item.articleProjectId) : undefined) ||
    articleLookup.byKey.get(normalizeEditorialKey(item.targetKeyword)) ||
    articleLookup.byKey.get(normalizeEditorialKey(item.title));

  const activeEntry = useMemo(
    () => unifiedEntries.find((e) => e.id === activeEntryId) || null,
    [unifiedEntries, activeEntryId],
  );

  const rescheduleBookedIsos = useMemo(() => {
    const excludeProjectId = activeEntry?.articleProjectId;
    const excludePlannerId = activeEntry?.plannerItem?.id;
    const nowRef = clock.nowMs || Date.now();
    const nonScheduledJobIds = new Set(
      cloudJobs.filter((j) => j.status !== "scheduled").map((j) => j.projectId),
    );
    const isos: string[] = [];
    for (const job of cloudJobs) {
      if (
        job.status === "scheduled" &&
        job.scheduledFor &&
        job.projectId !== excludeProjectId &&
        Date.parse(job.scheduledFor) > nowRef
      ) {
        isos.push(job.scheduledFor);
      }
    }
    for (const item of studio.plannerItems) {
      if (
        item.status === "scheduled" &&
        item.scheduledRunAtIso &&
        item.id !== excludePlannerId &&
        (!excludeProjectId || item.articleProjectId !== excludeProjectId) &&
        !(item.articleProjectId && nonScheduledJobIds.has(item.articleProjectId)) &&
        Date.parse(item.scheduledRunAtIso) > nowRef
      ) {
        isos.push(item.scheduledRunAtIso);
      }
    }
    return isos;
  }, [cloudJobs, studio.plannerItems, activeEntry?.articleProjectId, activeEntry?.plannerItem?.id, clock.nowMs]);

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
  const isActiveEntryLocked =
    activeEntry?.article?.job?.status === "scheduled" &&
    isScheduledRunLocked(activeEntry.article.job.scheduledFor, clock.nowMs);

  useEffect(() => {
    if (!activeEntry) return;
    setRescheduleError("");
    const candidateDate =
      activeEntry.dateKey && activeEntry.dateKey >= earliestSlot.dateKey
        ? activeEntry.dateKey
        : earliestSlot.dateKey;
    setRescheduleDate(candidateDate);
    const validOpts = getValidQuarterHourOptionsForDate(
      candidateDate,
      clock.nowMs,
      clientTimeZone,
      5,
      rescheduleBookedIsos,
    ).filter((opt) => !opt.booked);
    setRescheduleTime(
      validOpts.some((opt) => opt.value === "09:00")
        ? "09:00"
        : validOpts[0]?.value || earliestSlot.timeStr,
    );
  }, [activeEntry, earliestSlot.dateKey, earliestSlot.timeStr, clock.nowMs, clientTimeZone, rescheduleBookedIsos]);

  useEffect(() => {
    if (!rescheduleDate) return;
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
    earliestSlot.dateKey,
    earliestSlot.timeStr,
    rescheduleDate,
    rescheduleTime,
    availableRescheduleOptions,
  ]);

  const overloadedDates = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of unifiedEntries) {
      if (entry.status === "published") continue;
      counts.set(entry.dateKey, (counts.get(entry.dateKey) || 0) + 1);
    }
    return [...counts.entries()].filter(([, count]) => count > 3);
  }, [unifiedEntries]);

  const plannerActionLockRef = useRef(false);

  const handleAutoSpaceOverload = () => {
    if (overloadedDates.length === 0) return;
    const release = tryAcquireStudioActionLock(`planner-autospace:${activeSite?.id || "general"}`, 5_000);
    if (!release) return;
    try {
    const overloadedSet = new Set(overloadedDates.map(([dateKey]) => dateKey));
    const base = new Date();
    base.setDate(base.getDate() + 1);
    let offsetDays = 0;

    saveStudioStateOptimistic((prev) => ({
      ...prev,
      plannerItems: prev.plannerItems.map((item) => {
        if (
          item.status === "published" ||
          !overloadedSet.has(item.dueDate) ||
          (activeSite ? item.siteId !== activeSite.id : item.siteId !== "general")
        ) {
          return item;
        }
        const slot = new Date(base);
        slot.setDate(base.getDate() + offsetDays);
        offsetDays += 2;
        const nextDateKey = calendarDateKey(slot);
        return {
          ...item,
          dueDate: nextDateKey,
          scheduledRunAtIso: item.scheduledRunAtIso
            ? zonedLocalDateTimeToUtcIso(nextDateKey, "09:00", clientTimeZone)
            : undefined,
          updatedAtIso: new Date().toISOString(),
        };
      }),
    }));
    } finally {
      release();
    }
  };

  const handleAddPlannerCard = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = titleInput.trim();
    if (!cleanTitle) return;
    const cleanKeyword = keywordInput.trim() || cleanTitle.toLowerCase();
    const release = tryAcquireStudioActionLock(
      `planner-add:${activeSite?.id || "general"}:${cleanKeyword.toLowerCase()}`,
      4_000,
    );
    if (!release) return;
    try {
    addPlannerItemOptimistic({
      id: `plan-${Date.now()}`,
      siteId: activeSite?.id || "general",
      title: titleInput.trim(),
      targetKeyword: keywordInput.trim() || titleInput.trim().toLowerCase(),
      dueDate: dueDateInput,
      scheduleMode: "plan_only",
      ianaTimeZone: clientTimeZone,
      status: "idea",
      checklist: {
        keywordLocked: Boolean(keywordInput.trim()),
        outlineReviewed: false,
        eeatAdded: false,
        infographicReady: false,
        internalLinksChecked: false,
        publishedManually: false,
      },
      notes: "",
      updatedAtIso: new Date().toISOString(),
    });
    setTitleInput("");
    setKeywordInput("");
    } finally {
      release();
    }
  };

  const handleQueueBatchTopic = async (item: BatchTopicQueueItem) => {
    const cleanTitle = item.keyword.trim();
    if (!cleanTitle) return;
    const release = tryAcquireStudioActionLock(
      `planner-batch:${activeSite?.id || "general"}:${cleanTitle.toLowerCase()}`,
      4_000,
    );
    if (!release) return;
    try {
    addPlannerItemOptimistic({
      id: `plan-${Date.now()}-${item.id}`,
      siteId: activeSite?.id || "general",
      title: cleanTitle,
      targetKeyword: cleanTitle.toLowerCase(),
      dueDate: dueDateInput,
      scheduleMode: "plan_only",
      ianaTimeZone: clientTimeZone,
      status: "idea",
      checklist: {
        keywordLocked: true,
        outlineReviewed: false,
        eeatAdded: false,
        infographicReady: false,
        internalLinksChecked: false,
        publishedManually: false,
      },
      notes: `Queued via Batch Topic Queue (${item.language} · ${item.intent})`,
      updatedAtIso: new Date().toISOString(),
    });
    } finally {
      release();
    }
  };

  const handleUpdateStatus = (
    id: string,
    status: EditorialTaskStatus,
    linkedArticle?: StudioArticleEntry,
  ) => {
    const isCompleted =
      linkedArticle?.status === "written" || linkedArticle?.status === "published";
    const nextStatus: EditorialTaskStatus =
      isCompleted && status !== "published" ? "review" : status;
    if (linkedArticle && isCompleted) {
      toggleArticlePublished(
        linkedArticle.projectId,
        nextStatus === "published",
        activeSite?.id,
      );
    }
    const nowIso = new Date().toISOString();
    saveStudioStateOptimistic((prev) => ({
      ...prev,
      plannerItems: prev.plannerItems.map((item) =>
        item.id === id
          ? {
              ...item,
              status: nextStatus,
              publishedAtIso:
                nextStatus === "published" ? item.publishedAtIso || nowIso : undefined,
              updatedAtIso: nowIso,
            }
          : item,
      ),
    }));
  };

  const handleToggleChecklist = (
    id: string,
    key: keyof EditorialPlannerItem["checklist"],
  ) => {
    saveStudioStateOptimistic((prev) => ({
      ...prev,
      plannerItems: prev.plannerItems.map((item) =>
        item.id === id
          ? {
              ...item,
              checklist: {
                ...item.checklist,
                [key]: !item.checklist[key],
              },
              updatedAtIso: new Date().toISOString(),
            }
          : item,
      ),
    }));
  };

  const handleDeleteCard = (id: string) => {
    const target = studio.plannerItems.find((i) => i.id === id);
    if (target?.articleProjectId) {
      const scheduledJob = cloudJobs.find(
        (j) => j.projectId === target.articleProjectId && j.status === "scheduled",
      );
      if (scheduledJob) {
        void changeWriterJob(target.articleProjectId, "delete").catch(() => undefined);
        setCloudJobs((prev) => prev.filter((j) => j.projectId !== target.articleProjectId));
      }
    }
    saveStudioStateOptimistic((prev) => ({
      ...prev,
      plannerItems: prev.plannerItems.filter((i) => i.id !== id),
    }));
    if (activeEntryId === id) setActiveEntryId(null);
  };

  const handleOpenCardInWriter = async (item: EditorialPlannerItem) => {
    if (plannerActionLockRef.current || openingItem) return;
    const release = tryAcquireStudioActionLock(`planner-open:${item.id}`, 12_000);
    if (!release) return;
    plannerActionLockRef.current = true;
    setOpeningItem(item.id);
    setOpenError("");
    try {
      const articleId =
        item.articleProjectId ||
        (await seedKeywordIntoWriterStudio({
          keyword: item.targetKeyword,
          suggestedTitle: item.title,
          customBrief: item.notes,
          site: activeSite,
        }));
      if (!item.articleProjectId) {
        saveStudioStateOptimistic((previous) => ({
          ...previous,
          plannerItems: previous.plannerItems.map((entry) =>
            entry.id !== item.id
              ? entry
              : {
                  ...entry,
                  articleProjectId: articleId,
                  status:
                    entry.status === "idea" || entry.status === "outlined"
                      ? "drafting"
                      : entry.status,
                  updatedAtIso: new Date().toISOString(),
                },
          ),
        }));
      }
      router.push(
        `/studio/writer?mode=editor&articleId=${encodeURIComponent(articleId)}&from=planner`,
      );
    } catch {
      setOpenError("Couldn’t open the article in Writer. Try again.");
    } finally {
      plannerActionLockRef.current = false;
      setOpeningItem(null);
      release();
    }
  };

  const handleOpenUnifiedEntry = (entry: UnifiedCalendarEntry) => {
    if (entry.articleProjectId) {
      router.push(
        `/studio/writer?mode=editor&articleId=${encodeURIComponent(entry.articleProjectId)}&from=planner`,
      );
      return;
    }
    if (entry.plannerItem) {
      void handleOpenCardInWriter(entry.plannerItem);
    }
  };

  const handleRescheduleEntry = async () => {
    if (
      !activeEntry ||
      !activeEntry.canReschedule ||
      !rescheduleDate ||
      rescheduleBusy ||
      plannerActionLockRef.current ||
      isActiveEntryLocked ||
      availableRescheduleOptions.length === 0
    ) {
      return;
    }
    const release = tryAcquireStudioActionLock(`planner-reschedule:${activeEntry.id}`, 15_000);
    if (!release) return;
    plannerActionLockRef.current = true;
    setRescheduleBusy(true);
    setRescheduleError("");
    try {
      const effectiveDate =
        rescheduleDate < earliestSlot.dateKey ? earliestSlot.dateKey : rescheduleDate;
      const effectiveTime = availableRescheduleOptions.some((o) => o.value === rescheduleTime)
        ? rescheduleTime
        : availableRescheduleOptions[0]?.value || earliestSlot.timeStr;
      const nextIso = zonedLocalDateTimeToUtcIso(effectiveDate, effectiveTime, clientTimeZone);
      if (
        activeEntry.articleProjectId &&
        activeEntry.article?.job?.status === "scheduled"
      ) {
        try {
          await changeWriterJob(
            activeEntry.articleProjectId,
            "reschedule",
            nextIso,
          );
        } catch (err) {
          setRescheduleError(
            err instanceof Error ? err.message : "Could not reschedule this job. Please pick a future time.",
          );
          return;
        }
      }

      if (activeEntry.plannerItem) {
        saveStudioStateOptimistic((prev) => ({
          ...prev,
          plannerItems: prev.plannerItems.map((item) =>
            item.id === activeEntry.plannerItem!.id
              ? {
                  ...item,
                  dueDate: effectiveDate,
                  scheduledRunAtIso: nextIso,
                  ianaTimeZone: clientTimeZone,
                  updatedAtIso: new Date().toISOString(),
                }
              : item,
          ),
        }));
      } else if (activeEntry.articleProjectId) {
        addPlannerItemOptimistic({
          id: `plan-${Date.now()}`,
          siteId: activeSite?.id || "general",
          title: activeEntry.title,
          targetKeyword: activeEntry.targetKeyword || activeEntry.title.toLowerCase(),
          dueDate: effectiveDate,
          scheduledRunAtIso: nextIso,
          ianaTimeZone: clientTimeZone,
          scheduleMode: "publish_target",
          status:
            activeEntry.status === "published" ? "published" : "scheduled",
          checklist: {
            keywordLocked: true,
            outlineReviewed: true,
            eeatAdded: false,
            infographicReady: false,
            internalLinksChecked: false,
            publishedManually: activeEntry.status === "published",
          },
          notes: "Scheduled from Content Calendar.",
          articleProjectId: activeEntry.articleProjectId,
          updatedAtIso: new Date().toISOString(),
        });
      }
      setSelectedDateKey(effectiveDate);
    } finally {
      plannerActionLockRef.current = false;
      setRescheduleBusy(false);
      release();
    }
  };

  return (
    <StudioPageCanvas>
      <StudioPageHeader
        title="Editorial Planner & Content Calendar"
        subtitle="Plan Authority topic clusters, track every Content Writer draft and scheduled article on your local clock, and verify E-E-A-T checklists before publishing."
        actions={
          <Link href="/studio/vault" className={STUDIO_TOKENS.secondaryBtn}>
            <BookOpen size={13} />
            <span>Prompts &amp; Playbooks Vault</span>
          </Link>
        }
      />

      <div className={`${STUDIO_TOKENS.card} p-4`}>
        <form
          onSubmit={handleAddPlannerCard}
          className="grid gap-2.5 sm:grid-cols-12"
        >
          <input
            type="text"
            value={titleInput}
            onChange={(e) => setTitleInput(e.target.value)}
            placeholder="Working article title..."
            className={`${STUDIO_TOKENS.input} sm:col-span-5`}
          />
          <input
            type="text"
            value={keywordInput}
            onChange={(e) => setKeywordInput(e.target.value)}
            placeholder="Target focus keyword..."
            className={`${STUDIO_TOKENS.input} sm:col-span-4`}
          />
          <input
            type="date"
            aria-label="Due date"
            min={earliestSlot.dateKey}
            value={dueDateInput}
            onChange={(e) => {
              const next = e.target.value;
              setDueDateInput(!next || next < earliestSlot.dateKey ? earliestSlot.dateKey : next);
            }}
            className={`${STUDIO_TOKENS.input} sm:col-span-2`}
          />
          <button
            type="submit"
            className={`${STUDIO_TOKENS.primaryBtn} sm:col-span-1`}
          >
            <Plus size={14} />
            <span>Add</span>
          </button>
        </form>
      </div>

      <BatchTopicQueuePanel
        defaultLanguage="English"
        onQueueTopic={handleQueueBatchTopic}
      />

      {overloadedDates.length > 0 && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-950 dark:border-amber-400/30 dark:bg-amber-950/30 dark:text-amber-100"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-500" />
            <div>
              <p className="font-semibold">
                Authority Pacing Advisory: {overloadedDates[0][1]} articles queued for {overloadedDates[0][0]}
              </p>
              <p className="mt-0.5 text-[11px] opacity-85">
                Publishing steady waves with human E-E-A-T review protects domain trust and avoids scaled-content spikes.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleAutoSpaceOverload}
            className={STUDIO_TOKENS.secondaryBtn}
          >
            <Sparkles size={13} />
            <span>Auto-Space Across 2 Weeks</span>
          </button>
        </div>
      )}

      <StudioFilterBar
        tabs={[
          { id: "list", label: "List", count: siteItems.length },
          { id: "calendar", label: "Calendar", count: unifiedEntries.length },
        ]}
        activeTabId={view}
        onTabChange={(id) => {
          const selected = id === "calendar" ? "calendar" : "list";
          setView(selected);
          setActiveEntryId(null);
          try {
            accountSessionStorage.setItem(plannerViewKey, selected);
          } catch {}
        }}
      />

      {openError && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-300">
          {openError}
        </p>
      )}

      {view === "calendar" && (
        <StudioPlannerCalendar
          entries={unifiedEntries}
          timeZone={clientTimeZone}
          selectedDateKey={selectedDateKey}
          onSelectDate={setSelectedDateKey}
          activeEntryId={activeEntryId}
          onSelectEntry={(entry) => setActiveEntryId(entry?.id || null)}
          onQuickOpenEntry={handleOpenUnifiedEntry}
        />
      )}

      {view === "list" && siteItems.length === 0 ? (
        <div className={`${STUDIO_TOKENS.card} p-10 text-center`}>
          <CalendarCheck2
            size={24}
            className="mx-auto text-[#3B5BDB] dark:text-[#4F6BFF]"
          />
          <p className="mt-2.5 text-sm font-semibold text-slate-900 dark:text-white">
            Your Editorial Calendar is Ready
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Add an article above, switch to the Calendar tab to view your Content Writer timeline, or schedule topics directly from Keyword Research.
          </p>
        </div>
      ) : (
        view === "list" && (
          <div className="grid gap-4 md:grid-cols-2">
            {siteItems.map((item) => {
              const linkedArticle = linkedArticleForPlannerItem(item);
              const effectiveStatus = resolvePlannerItemStatus(item, linkedArticle, linkedArticle?.job);
              const isCompleted =
                effectiveStatus === "published" ||
                effectiveStatus === "review" ||
                linkedArticle?.status === "written" ||
                linkedArticle?.status === "published";
              const statusOptions = isCompleted ? COMPLETED_STATUS_COLUMNS : STATUS_COLUMNS;
              const dateMetaLabel =
                effectiveStatus === "published"
                  ? "Published"
                  : isCompleted
                    ? "Written"
                    : effectiveStatus === "scheduled"
                      ? "Scheduled"
                      : "Target";
              const dateMetaValue =
                isCompleted && linkedArticle?.updatedAtIso
                  ? formatFullLocalDateTime(
                      (effectiveStatus === "published" && item.publishedAtIso) || linkedArticle.updatedAtIso,
                      clientTimeZone,
                    )
                  : item.dueDate;

              return (
              <div
                key={item.id}
                className={`${STUDIO_TOKENS.card} flex flex-col justify-between p-5`}
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h2 className="break-words text-sm font-semibold text-slate-900 dark:text-white">
                          {linkedArticle?.title || item.title}
                        </h2>
                        {item.clusterRole && (
                          <StudioStatusBadge
                            label={item.clusterRole}
                            tone={item.clusterRole === "pillar" ? "accent" : "neutral"}
                          />
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Keyword:{" "}
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {linkedArticle?.primaryKeyword || item.targetKeyword}
                        </span>{" "}
                        · {dateMetaLabel}:{" "}
                        <span className="tabular-nums">{dateMetaValue}</span>
                        {linkedArticle && linkedArticle.wordCount > 0 && (
                          <>
                            {" "}·{" "}
                            <span className="tabular-nums font-medium text-slate-700 dark:text-slate-300">
                              {linkedArticle.wordCount.toLocaleString()} words
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <select
                        aria-label="Editorial status"
                        value={effectiveStatus}
                        onChange={(e) =>
                          handleUpdateStatus(
                            item.id,
                            e.target.value as EditorialTaskStatus,
                            linkedArticle,
                          )
                        }
                        className={STUDIO_TOKENS.select}
                      >
                        {statusOptions.map((col) => (
                          <option key={col.id} value={col.id}>
                            {col.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleDeleteCard(item.id)}
                        title="Delete planner item"
                        className="inline-flex items-center justify-center rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-1.5 sm:grid-cols-2">
                    {CHECKLIST_LABELS.map((c) => {
                      const checked = item.checklist[c.key];
                      return (
                        <button
                          key={c.key}
                          type="button"
                          onClick={() => handleToggleChecklist(item.id, c.key)}
                          className="flex items-center gap-2 rounded-lg px-2 py-1 text-left text-xs text-slate-700 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/[0.04]"
                        >
                          {checked ? (
                            <CheckSquare
                              size={14}
                              className="shrink-0 text-emerald-500"
                            />
                          ) : (
                            <Square
                              size={14}
                              className="shrink-0 text-slate-400"
                            />
                          )}
                          <span className={checked ? "line-through opacity-65" : ""}>
                            {c.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 border-t border-slate-200/80 pt-3 dark:border-white/[0.06]">
                  <button
                    type="button"
                    onClick={() => void handleOpenCardInWriter(item)}
                    disabled={Boolean(openingItem)}
                    className={STUDIO_TOKENS.secondaryBtn}
                  >
                    <FilePenLine size={13} />
                    <span>Open in Writer →</span>
                  </button>
                </div>
              </div>
              );
            })}
          </div>
        )
      )}

      {view === "calendar" && activeEntry && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[1px]"
          onClick={() => setActiveEntryId(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Calendar article details"
        >
          <aside
            className="flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-slate-200 bg-white p-5 shadow-2xl dark:border-white/[0.1] dark:bg-[#111520]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-white/[0.1] dark:text-slate-200`}
                    >
                      <span
                        className={`size-1.5 rounded-full ${(calendarStatuses[activeEntry.status] || calendarStatuses.idea).dot}`}
                      />
                      {(calendarStatuses[activeEntry.status] || calendarStatuses.idea).label}
                    </span>
                    {activeEntry.clusterRole && (
                      <StudioStatusBadge
                        label={activeEntry.clusterRole}
                        tone={activeEntry.clusterRole === "pillar" ? "accent" : "neutral"}
                      />
                    )}
                  </div>
                  <h2 className="mt-2 break-words text-base font-semibold text-slate-900 dark:text-white">
                    {activeEntry.title}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-slate-600 dark:text-slate-300">{activeEntry.dateLabel}:</span>{" "}
                    {formatFullLocalDateTime(activeEntry.timestampIso, clientTimeZone)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveEntryId(null)}
                  aria-label="Close drawer"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs dark:border-white/[0.08] dark:bg-white/[0.03]">
                <p>
                  <span className="text-slate-500 dark:text-slate-400">Target Keyword:</span>{" "}
                  <span className="font-medium text-slate-900 dark:text-white">
                    {activeEntry.targetKeyword || "—"}
                  </span>
                </p>
                {activeEntry.wordCount !== undefined && activeEntry.wordCount > 0 && (
                  <p className="mt-1">
                    <span className="text-slate-500 dark:text-slate-400">Length:</span>{" "}
                    <span className="font-medium tabular-nums text-slate-900 dark:text-white">
                      {activeEntry.wordCount.toLocaleString()} words
                    </span>
                  </p>
                )}
                {activeEntry.urlSlug && (
                  <p className="mt-1 truncate">
                    <span className="text-slate-500 dark:text-slate-400">Slug:</span>{" "}
                    <span className="font-mono text-[11px] text-slate-700 dark:text-slate-300">
                      /blog/{activeEntry.urlSlug}
                    </span>
                  </p>
                )}
              </div>

              {activeEntry.canReschedule ? (
                <div className="rounded-xl border border-slate-200/80 p-3.5 dark:border-white/[0.08]">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                    <CalendarClock size={14} className="text-[#4F6BFF]" />
                    Reschedule Date &amp; Time ({getTimeZoneDisplayLabel(clientTimeZone)})
                  </p>
                  {clock.clockDriftDetected && (
                    <p className="mt-1.5 text-[11px] text-amber-700 dark:text-amber-300">
                      Your device clock differs from network time — slots use your live location clock.
                    </p>
                  )}
                  {isActiveEntryLocked ? (
                    <p className="mt-2.5 flex items-start gap-1.5 rounded-lg border border-amber-500/35 bg-amber-500/10 p-2.5 text-[11px] text-amber-800 dark:border-amber-400/30 dark:text-amber-200">
                      <Lock size={13} className="mt-0.5 shrink-0" />
                      <span>
                        This scheduled article starts in under 2 minutes — rescheduling is locked so writing starts reliably.
                      </span>
                    </p>
                  ) : (
                    <>
                      <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                        <input
                          type="date"
                          min={earliestSlot.dateKey}
                          value={rescheduleDate}
                          onChange={(e) => {
                            const next = e.target.value;
                            setRescheduleDate(!next || next < earliestSlot.dateKey ? earliestSlot.dateKey : next);
                          }}
                          className={STUDIO_TOKENS.input}
                        />
                        <select
                          value={rescheduleTime}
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
                      {availableRescheduleOptions.length === 0 && (
                        <p className="mt-2 text-[11px] text-amber-700 dark:text-amber-300">
                          All remaining 15-minute slots on this date are booked. Choose another date.
                        </p>
                      )}
                      {rescheduleError && (
                        <p role="alert" className="mt-2 text-[11px] text-rose-600 dark:text-rose-400">
                          {rescheduleError}
                        </p>
                      )}
                      <button
                        type="button"
                        disabled={rescheduleBusy || availableRescheduleOptions.length === 0}
                        onClick={() => void handleRescheduleEntry()}
                        className={`mt-2.5 w-full justify-center ${STUDIO_TOKENS.secondaryBtn}`}
                      >
                        {rescheduleBusy ? "Saving..." : "Update Schedule"}
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-xs dark:border-white/[0.08] dark:bg-white/[0.03]">
                  <p className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                    <CalendarCheck2 size={14} className="text-emerald-500" />
                    Article Timeline ({getTimeZoneDisplayLabel(clientTimeZone)})
                  </p>
                  <div className="mt-2 space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                    {activeEntry.createdAtIso && (
                      <p>
                        <span className="text-slate-500 dark:text-slate-400">Started:</span>{" "}
                        {formatFullLocalDateTime(activeEntry.createdAtIso, clientTimeZone)}
                      </p>
                    )}
                    {activeEntry.updatedAtIso && (
                      <p>
                        <span className="text-slate-500 dark:text-slate-400">Last Updated:</span>{" "}
                        {formatFullLocalDateTime(activeEntry.updatedAtIso, clientTimeZone)}
                      </p>
                    )}
                  </div>
                  <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                    {activeEntry.status === "published"
                      ? "This article is already published and cannot be rescheduled."
                      : "This article is already written — scheduling only applies to unwritten planned or queued articles."}
                  </p>
                </div>
              )}

              {activeEntry.plannerItem && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                      Pre-Publish E-E-A-T Checklist
                    </p>
                    <select
                      aria-label="Editorial status"
                      value={activeEntry.status}
                      onChange={(e) =>
                        handleUpdateStatus(
                          activeEntry.plannerItem!.id,
                          e.target.value as EditorialTaskStatus,
                          activeEntry.article,
                        )
                      }
                      className={`${STUDIO_TOKENS.select} h-7 px-2 text-[11px]`}
                    >
                      {(activeEntry.isCompletedArticle ? COMPLETED_STATUS_COLUMNS : STATUS_COLUMNS).map((col) => (
                        <option key={col.id} value={col.id}>
                          {col.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  {CHECKLIST_LABELS.map((c) => {
                    const checked = activeEntry.plannerItem!.checklist[c.key];
                    return (
                      <button
                        key={c.key}
                        type="button"
                        onClick={() =>
                          handleToggleChecklist(activeEntry.plannerItem!.id, c.key)
                        }
                        className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs text-slate-700 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/[0.04]"
                      >
                        {checked ? (
                          <CheckSquare size={14} className="shrink-0 text-emerald-500" />
                        ) : (
                          <Square size={14} className="shrink-0 text-slate-400" />
                        )}
                        <span className={checked ? "line-through opacity-65" : ""}>
                          {c.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mt-6 flex items-center justify-between gap-2 border-t border-slate-200/80 pt-4 dark:border-white/[0.08]">
              {activeEntry.plannerItem ? (
                <button
                  type="button"
                  onClick={() => handleDeleteCard(activeEntry.plannerItem!.id)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30"
                >
                  <Trash2 size={13} />
                  <span>Remove</span>
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                disabled={Boolean(openingItem)}
                onClick={() => handleOpenUnifiedEntry(activeEntry)}
                className={STUDIO_TOKENS.primaryBtn}
              >
                <FilePenLine size={14} />
                <span>Open in Writer →</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </StudioPageCanvas>
  );
}
