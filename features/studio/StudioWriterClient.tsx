"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { tryAcquireStudioActionLock } from "@/lib/studio/action-lock";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarClock,
  CalendarPlus,
  Crown,
  FileText,
  Globe,
  Link2,
  Loader2,
  Mail,
  Plus,
  Search,
  Share2,
  Trash2,
  X,
} from "lucide-react";
import {
  STUDIO_TOKENS,
  StudioFilterBar,
  StudioPageCanvas,
  StudioPageHeader,
  StudioStatusBadge,
  StudioTableShell,
} from "./ui";
import { getStudioAccessToken } from "@/lib/studio/cloud-sync-client";
import { studioApiPost } from "@/lib/studio/studio-api-client";
import { buildUnifiedCalendarEntries, calendarDateKey, calendarStatuses } from "./planner-calendar";
import { StudioMiniCalendarPopover } from "./StudioMiniCalendarPopover";
import {
  formatCompactDate,
  formatCompactTime,
  formatFullLocalDateTime,
  getEarliestValidSlot,
  getNextRecommendedSlot,
  getTimeZoneDisplayLabel,
  getValidQuarterHourOptionsForDate,
  useAuthoritativeClock,
  zonedLocalDateTimeToUtcIso,
} from "@/lib/studio/local-datetime";
import { useWorkspace as useAccount } from "@/features/tools-workspace/WorkspaceProvider";
import writerStyles from "@/features/writer-workspace/workspace.module.css";
import WriterWorkspace from "@/features/writer-workspace/WriterWorkspace";
import { studioArticleMatchesSite, studioArticleOwner } from "@/lib/studio/site-scope";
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
import { isWriterJobActive, writerStepLabels, type WriterJobSummary, type WriterJobView } from "@/features/writer-workspace/background-writer";
import { blankProject, workspace } from "@/features/writer-workspace/model";
import { standaloneTopic } from "@/features/writer-workspace/standalone";
import type { Project } from "@/features/writer-workspace/types";
import progressStyles from "@/features/writer-workspace/writing-progress.module.css";
import { deleteBlogProject, loadBlogProjectById, saveBlogProject } from "@/lib/blog-writer/project-storage-db";
import {
  ARTICLE_STATUS_LABELS,
  filterArticlesForSite,
  getPublishedArticleIds,
  loadStudioArticleLibrary,
  notifyStudioArticlesChanged,
  readActiveWriterProject,
  reconcileKeywordStatuses,
  setActiveWriterProject,
  STUDIO_ARTICLES_CHANGED_EVENT,
  toggleArticlePublished,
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
import { bindStudioWriterWebsite } from "@/features/writer-workspace/studio-website";

const PLAN_LIMITS = {
  free: 1,
  pro_creator: 20,
  pro_plus: 50,
} as const;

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
  const params = useSearchParams();
  const account = useAccount();
  const switchWebsite = useStudioSiteNavigation();
  const mode = params.get("mode");
  const articleId = params.get("articleId") || null;
  const from = params.get("from");
  const source = from === "keywords" || from === "planner" ? from : undefined;
  const backTarget = source ? studioOrigins[source] : { href: articleListUrl, label: "Articles" };
  const newArticleTopic = mode === "new" ? standaloneTopic(params.get("topic") || undefined) : "";
  const viewMode = articleId || mode === "new" ? "editor" : "table";
  const [studio, setStudio] = useState<StudioWorkspaceState>(
    createDefaultStudioState,
  );
  const [unlimitedTesting, setUnlimitedTesting] = useState(true);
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
    "all" | "in-progress" | "written" | "published"
  >("all");
  const clock = useAuthoritativeClock();
  const clientTimeZone = clock.timeZone;
  const earliestSlot = useMemo(
    () => getEarliestValidSlot(clock.nowMs, clientTimeZone, 5),
    [clock.nowMs, clientTimeZone],
  );
  const [miniCalendarTarget, setMiniCalendarTarget] = useState<{
    projectId: string;
    dateIso: string;
  } | null>(null);
  const [publishScheduleTarget, setPublishScheduleTarget] = useState<StudioArticleEntry | null>(null);
  const [publishScheduleDate, setPublishScheduleDate] = useState(() => earliestSlot.dateKey);
  const [publishScheduleTime, setPublishScheduleTime] = useState(() => earliestSlot.timeStr);

  const validPublishTimeOptions = useMemo(
    () => getValidQuarterHourOptionsForDate(publishScheduleDate, clock.nowMs, clientTimeZone, 5),
    [publishScheduleDate, clock.nowMs, clientTimeZone],
  );

  useEffect(() => {
    if (!publishScheduleDate || publishScheduleDate < earliestSlot.dateKey) {
      setPublishScheduleDate(earliestSlot.dateKey);
      setPublishScheduleTime(earliestSlot.timeStr);
      return;
    }
    if (
      validPublishTimeOptions.length > 0 &&
      !validPublishTimeOptions.some((opt) => opt.value === publishScheduleTime)
    ) {
      setPublishScheduleTime(validPublishTimeOptions[0].value);
    }
  }, [
    earliestSlot.dateKey,
    earliestSlot.timeStr,
    publishScheduleDate,
    publishScheduleTime,
    validPublishTimeOptions,
  ]);

  useEffect(() => {
    setStudio(loadStudioState());
    setStudioReady(true);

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

  useEffect(() => {
    let cancelled = false;

    const refreshLibrary = () => {
      const latest = loadStudioState();
      setActiveProjectId(readActiveWriterProject(activeSite?.id));
      void loadStudioArticleLibrary(activeSite, latest.sites)
        .then((all) => {
          if (cancelled) return;
          setLocalArticles(all);
          setLocalReady(true);

          saveStudioStateOptimistic((prev) => {
            const scoped = prev.keywords.filter((k) => (k.siteId || "general") === (activeSite?.id || "general"));
            const reconciled = reconcileKeywordStatuses(scoped, all, prev.sites);
            if (!reconciled) return prev;
            const updated = new Map(reconciled.map((k) => [k.id, k]));
            return { ...prev, keywords: prev.keywords.map((k) => updated.get(k.id) || k) };
          });
        })
        .catch(() => {
          if (!cancelled) { setLocalArticles([]); setLocalReady(true); }
        });
    };

    if (!studioReady) return;
    refreshLibrary();
    window.addEventListener(STUDIO_ARTICLES_CHANGED_EVENT, refreshLibrary);
    return () => {
      cancelled = true;
      window.removeEventListener(STUDIO_ARTICLES_CHANGED_EVENT, refreshLibrary);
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
    return filterArticlesForSite([...merged.values()], activeSite, studio.sites).sort((a, b) =>
      Number(isWriterJobActive(b.job?.status)) - Number(isWriterJobActive(a.job?.status)) ||
      b.updatedAtIso.localeCompare(a.updatedAtIso)
    );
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
            nextDelayMs = jobs.some((j) => isWriterJobActive(j.status))
              ? 3_000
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
    window.addEventListener(STUDIO_ARTICLES_CHANGED_EVENT, refreshJobs);
    return () => {
      controller.abort();
      clearTimeout(timer);
      window.removeEventListener(STUDIO_ARTICLES_CHANGED_EVENT, refreshJobs);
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
    let inProgress = 0;
    let written = 0;
    let published = 0;
    for (const a of articles) {
      if (a.status === "published") published++;
      else if (a.status === "written") written++;
      else inProgress++;
    }
    return { inProgress, written, published, all: articles.length };
  }, [articles]);

  const filteredTableArticles = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    return articles.filter((a) => {
      if (
        tableStatusFilter === "in-progress" &&
        a.status !== "in-progress" &&
        a.status !== "brief"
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
  }, [articles, tableSearch, tableStatusFilter]);

  const limit = PLAN_LIMITS[studio.planTier];
  const overFreePreview =
    !unlimitedTesting &&
    studio.planTier === "free" &&
    studio.usage.articlesGenerated >= limit;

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

  const handleStartNewArticle = async () => {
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

  const handleDeleteArticle = async (article: StudioArticleEntry) => {
    setLibraryError("");
    if (article.job) {
      try {
        await changeWriterJob(article.projectId, "delete");
        setWritingJobs((previous) => previous.filter((job) => job.projectId !== article.projectId));
      } catch (error) {
        if (error instanceof WriterJobApiError && error.isAuthError) {
          setLibraryError("Sign in to delete the cloud-synced copy of this article.");
          return;
        }
        setLibraryError("Could not delete the server copy. Try again.");
        return;
      }
    }
    const remaining = articles.filter((a) => a.projectId !== article.projectId);
    if (article.projectId === activeProjectId) {
      const nextId = remaining[0]?.projectId || "";
      setActiveWriterProject(nextId, activeSite?.id);
      setActiveProjectId(nextId);
    }
    try {
      await deleteBlogProject(article.projectId, article.siteId);
    } catch {
      setLibraryError("Could not remove this article from browser storage. Try again.");
      return;
    }
    notifyStudioArticlesChanged();
  };

  const handleLogToPlanner = () => {
    const due = new Date();
    due.setDate(due.getDate() + 2);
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
      status: "drafting",
      checklist: {
        keywordLocked: true,
        outlineReviewed: true,
        eeatAdded: false,
        infographicReady: false,
        internalLinksChecked: false,
        publishedManually: false,
      },
      notes: "Created from /studio/writer drafting session.",
      writerUrl: "/studio/writer",
      articleProjectId: articleId || activeArticle?.projectId || undefined,
      updatedAtIso: new Date().toISOString(),
    });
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
                      <Globe size={12} />
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {activeSite.name}
                      </span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Link2 size={12} className="text-emerald-500" />
                      {activeSite.sitemapUrls.length} internal links
                    </span>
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
                id: "in-progress",
                label: "In Progress",
                count: statusCounts.inProgress,
              },
              { id: "written", label: "Written", count: statusCounts.written },
              {
                id: "published",
                label: "Published",
                count: statusCounts.published,
              },
            ]}
            activeTabId={tableStatusFilter}
            onTabChange={(id) =>
              setTableStatusFilter(id as typeof tableStatusFilter)
            }
            rightControls={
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
            }
          />

          {filteredTableArticles.length === 0 ? (
            <div className={`p-10 text-center ${STUDIO_TOKENS.card}`}>
              <FileText size={26} className="mx-auto text-slate-400" />
              <p className="mt-2.5 text-sm font-semibold text-slate-900 dark:text-white">
                {articles.length === 0
                  ? "No articles written yet"
                  : "No matching articles found"}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {articles.length === 0
                  ? "Start writing a new article or choose a keyword idea to generate your first SEO draft."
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
            </div>
          ) : (
            <StudioTableShell>
              <table className="w-full min-w-[760px] lg:min-w-0 divide-y divide-slate-200 text-left text-xs dark:divide-white/[0.08]">
                <thead className="bg-slate-50/80 text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:bg-white/[0.02] dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Article &amp; Meta Title</th>
                    <th className="px-2.5 py-3">Target Keyword</th>
                    <th className="px-2.5 py-3">Length</th>
                    <th className="px-2.5 py-3">Status</th>
                    <th className="px-2.5 py-3">Repurpose</th>
                    <th className="px-2.5 py-3">Updated</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                  {filteredTableArticles.map((article) => {
                    const running = isWriterJobActive(article.job?.status);
                    const canPublishToggle = !running && (
                      article.status === "written" || article.status === "published"
                    );
                    const bestDateIso = article.job?.scheduledFor || article.updatedAtIso;
                    const compactDate = formatCompactDate(bestDateIso, clientTimeZone);
                    const compactTime = formatCompactTime(bestDateIso, clientTimeZone);
                    const fullLocalTitle = formatFullLocalDateTime(bestDateIso, clientTimeZone);
                    const pillDot =
                      article.job?.status === "scheduled"
                        ? calendarStatuses.scheduled.dot
                        : article.status === "published"
                          ? calendarStatuses.published.dot
                          : running
                            ? calendarStatuses.drafting.dot
                            : calendarStatuses.review.dot;

                    return (
                      <tr
                        key={article.projectId}
                        onClick={() => openArticle(article.projectId)}
                        className="group cursor-pointer transition hover:bg-slate-50/90 dark:hover:bg-white/[0.03]"
                      >
                        <td className="max-w-[260px] xl:max-w-[320px] px-4 py-3.5">
                          <a
                            href={articleUrl(article.projectId)}
                            className="block truncate font-semibold text-slate-900 transition group-hover:text-[#3B5BDB] focus-visible:underline dark:text-white dark:group-hover:text-[#4F6BFF]"
                            onClick={(event) => {
                              event.stopPropagation();
                              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                              event.preventDefault();
                              openArticle(article.projectId);
                            }}
                          >
                            {article.title}
                          </a>
                          {running && article.job && <div className="mt-1.5 md:hidden"><JobProgress job={article.job} /></div>}
                          {!running && article.job && article.job.status !== "done" && (
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 md:hidden">
                              {article.job.status === "paused" ? "Paused" : "Needs attention"} · {article.job.progress}%
                            </p>
                          )}
                          {(article.metaTitle || article.urlSlug) && (
                            <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                              {article.metaTitle && <><span className="font-medium">Meta:</span>{" "}{article.metaTitle}</>}
                              {article.urlSlug && <span className={article.metaTitle ? "ml-2" : undefined}>/blog/{article.urlSlug}</span>}
                            </p>
                          )}
                        </td>

                        <td className="px-2.5 py-3.5">
                          {article.primaryKeyword ? (
                            <span className="inline-block max-w-[150px] truncate rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-300">
                              {article.primaryKeyword}
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-2.5 py-3.5 tabular-nums text-slate-700 dark:text-slate-300">
                          <span className="font-medium">
                            {article.wordCount.toLocaleString()} words
                          </span>
                          <span className="block text-[11px] text-slate-400">
                            {article.sectionCount} sections
                          </span>
                        </td>

                        <td
                          className="whitespace-nowrap px-2.5 py-3.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {running && article.job ? (
                            <JobProgress job={article.job} />
                          ) : article.job?.status === "scheduled" ? (
                            <StudioStatusBadge label="Scheduled" tone="accent" />
                          ) : article.job?.status === "paused" || article.job?.status === "failed" || article.checkpointStatus ? (
                            <StudioStatusBadge
                              label={`${(article.job?.status || article.checkpointStatus) === "paused" ? "Paused" : "Needs attention"}${article.job ? ` · ${article.job.progress}%` : ""}`}
                              tone="warning"
                            />
                          ) : canPublishToggle ? (
                            <div className="flex items-center gap-1.5">
                            <select
                              aria-label={`Article status for ${article.title}`}
                              value={article.status}
                              onChange={(e) =>
                                toggleArticlePublished(
                                  article.projectId,
                                  e.target.value === "published",
                                  activeSite?.id,
                                )
                              }
                              className={`${STUDIO_TOKENS.select} h-7 cursor-pointer px-2 text-[11px]`}
                            >
                              <option value="written">Written</option>
                              <option value="published">Published</option>
                            </select>
                            {article.job?.status === "done" && <small className="tabular-nums text-slate-500 dark:text-slate-400">100%</small>}
                            </div>
                          ) : (
                            <StudioStatusBadge
                              label={ARTICLE_STATUS_LABELS[article.status]}
                              tone={
                                article.status === "brief"
                                  ? "neutral"
                                  : "warning"
                              }
                            />
                          )}
                        </td>

                        <td
                          className="whitespace-nowrap px-2.5 py-3.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center gap-1">
                            <Link
                              href={`/studio/social?articleId=${encodeURIComponent(article.projectId)}&mode=workbench`}
                              title="Repurpose to Social & Video"
                              aria-label={`Repurpose ${article.title} to Social`}
                              className={STUDIO_TOKENS.ghostBtn}
                            >
                              <Share2 size={14} />
                            </Link>
                            <Link
                              href={`/studio/email?articleId=${encodeURIComponent(article.projectId)}&mode=workbench`}
                              title="Repurpose to Email Newsletter"
                              aria-label={`Repurpose ${article.title} to Email`}
                              className={STUDIO_TOKENS.ghostBtn}
                            >
                              <Mail size={14} />
                            </Link>
                          </div>
                        </td>

                        <td
                          className="whitespace-nowrap px-2.5 py-3.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {bestDateIso ? (
                            <button
                              type="button"
                              onClick={() =>
                                setMiniCalendarTarget({
                                  projectId: article.projectId,
                                  dateIso: bestDateIso,
                                })
                              }
                              title={`View on calendar (${fullLocalTitle})`}
                              className="group/cal inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50/80 px-2 py-1 text-left transition hover:border-[#4F6BFF]/45 hover:bg-[#4F6BFF]/10 dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:border-[#4F6BFF]/45 dark:hover:bg-[#4F6BFF]/15"
                            >
                              <Calendar
                                size={12}
                                className="shrink-0 text-slate-400 transition group-hover/cal:text-[#4F6BFF]"
                              />
                              <span className="leading-tight">
                                <span className="flex items-center gap-1 text-[11px] font-medium text-slate-700 dark:text-slate-200">
                                  <span className={`size-1.5 rounded-full ${pillDot}`} />
                                  {compactDate}
                                </span>
                                {compactTime && (
                                  <span className="block text-[10px] tabular-nums text-slate-400 dark:text-slate-400">
                                    {compactTime}
                                  </span>
                                )}
                              </span>
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-400">—</span>
                          )}
                        </td>

                        <td
                          className="whitespace-nowrap px-4 py-3.5 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                openArticle(article.projectId)
                              }
                              className={STUDIO_TOKENS.secondaryBtn}
                            >
                              <span>
                                {running ? "View progress" :
                                  article.job?.status === "failed" ? "View checkpoint" :
                                  article.status === "in-progress" || article.status === "brief" ? "Resume" : "Open"}
                              </span>
                              <ArrowRight size={12} />
                            </button>
                            {article.status === "written" && !running && (
                              <button
                                type="button"
                                onClick={() => {
                                  const nextSlot = getNextRecommendedSlot(
                                    studio.plannerItems
                                      .map((p) => p.scheduledRunAtIso)
                                      .filter((v): v is string => Boolean(v)),
                                    24,
                                    clock.nowMs,
                                    clientTimeZone,
                                  );
                                  setPublishScheduleDate(nextSlot.dateKey);
                                  setPublishScheduleTime(nextSlot.timeStr);
                                  setPublishScheduleTarget(article);
                                }}
                                title="Schedule Publish Date on Calendar"
                                aria-label={`Schedule publish date for ${article.title}`}
                                className={STUDIO_TOKENS.ghostBtn}
                              >
                                <CalendarClock size={14} />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => void handleDeleteArticle(article)}
                              title="Delete article"
                              aria-label={`Delete ${article.title}`}
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </StudioTableShell>
          )}

          {miniCalendarTarget && (
            <StudioMiniCalendarPopover
              anchorDateIso={miniCalendarTarget.dateIso}
              targetProjectId={miniCalendarTarget.projectId}
              entries={buildUnifiedCalendarEntries({
                plannerItems: studio.plannerItems.filter((item) =>
                  activeSite ? item.siteId === activeSite.id : item.siteId === "general",
                ),
                articles,
                jobs: writingJobs,
                timeZone: clientTimeZone,
              })}
              timeZone={clientTimeZone}
              onOpenArticle={(projectId) => openArticle(projectId)}
              onClose={() => setMiniCalendarTarget(null)}
            />
          )}

          {publishScheduleTarget && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[1px]"
              onClick={() => setPublishScheduleTarget(null)}
              role="dialog"
              aria-modal="true"
              aria-label="Schedule publish date"
            >
              <div
                className={`${STUDIO_TOKENS.card} w-full max-w-md p-5 shadow-2xl`}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Schedule Publish Target
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Place this completed article on your Content Calendar ({getTimeZoneDisplayLabel(clientTimeZone)}).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPublishScheduleTarget(null)}
                    aria-label="Close publish schedule modal"
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                  >
                    <X size={15} />
                  </button>
                </div>

                <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs dark:border-white/[0.08] dark:bg-white/[0.03]">
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {publishScheduleTarget.title}
                  </p>
                  <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                    {publishScheduleTarget.wordCount.toLocaleString()} words · Keyword:{" "}
                    {publishScheduleTarget.primaryKeyword || "—"}
                  </p>
                </div>

                {clock.clockDriftDetected && (
                  <p className="mt-3 text-[11px] text-amber-700 dark:text-amber-300">
                    Your device clock differs from network time — target slots are anchored to your live location clock.
                  </p>
                )}
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Target Date
                    </label>
                    <input
                      type="date"
                      min={earliestSlot.dateKey}
                      value={publishScheduleDate}
                      onChange={(e) => {
                        const next = e.target.value;
                        setPublishScheduleDate(!next || next < earliestSlot.dateKey ? earliestSlot.dateKey : next);
                      }}
                      className={STUDIO_TOKENS.input}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Target Time
                    </label>
                    <select
                      value={publishScheduleTime}
                      onChange={(e) => setPublishScheduleTime(e.target.value)}
                      className={STUDIO_TOKENS.select}
                    >
                      {validPublishTimeOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setPublishScheduleTarget(null)}
                    className={STUDIO_TOKENS.secondaryBtn}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={validPublishTimeOptions.length === 0}
                    onClick={() => {
                      const release = tryAcquireStudioActionLock(
                        `writer-publish-schedule:${publishScheduleTarget.projectId}`,
                        8_000,
                      );
                      if (!release) return;
                      try {
                      const effectiveDate =
                        publishScheduleDate < earliestSlot.dateKey
                          ? earliestSlot.dateKey
                          : publishScheduleDate;
                      const effectiveTime = validPublishTimeOptions.some(
                        (opt) => opt.value === publishScheduleTime,
                      )
                        ? publishScheduleTime
                        : validPublishTimeOptions[0]?.value || earliestSlot.timeStr;
                      const iso = zonedLocalDateTimeToUtcIso(
                        effectiveDate,
                        effectiveTime,
                        clientTimeZone,
                      );
                      const existing = studio.plannerItems.find(
                        (item) => item.articleProjectId === publishScheduleTarget.projectId,
                      );
                      if (existing) {
                        saveStudioStateOptimistic((prev) => ({
                          ...prev,
                          plannerItems: prev.plannerItems.map((item) =>
                            item.id === existing.id
                              ? {
                                  ...item,
                                  dueDate: effectiveDate,
                                  scheduledRunAtIso: iso,
                                  ianaTimeZone: clientTimeZone,
                                  scheduleMode: "publish_target",
                                  status: "scheduled",
                                  updatedAtIso: new Date().toISOString(),
                                }
                              : item,
                          ),
                        }));
                      } else {
                        addPlannerItemOptimistic({
                          id: `plan-${Date.now()}`,
                          siteId: activeSite?.id || "general",
                          title: publishScheduleTarget.title,
                          targetKeyword:
                            publishScheduleTarget.primaryKeyword ||
                            publishScheduleTarget.title.toLowerCase(),
                          dueDate: effectiveDate,
                          scheduledRunAtIso: iso,
                          ianaTimeZone: clientTimeZone,
                          scheduleMode: "publish_target",
                          status: "scheduled",
                          checklist: {
                            keywordLocked: true,
                            outlineReviewed: true,
                            eeatAdded: false,
                            infographicReady: false,
                            internalLinksChecked: false,
                            publishedManually: false,
                          },
                          notes: "Scheduled from completed Content Writer article.",
                          writerUrl: `/studio/writer?mode=editor&articleId=${encodeURIComponent(publishScheduleTarget.projectId)}`,
                          articleProjectId: publishScheduleTarget.projectId,
                          updatedAtIso: new Date().toISOString(),
                        });
                      }
                      setPublishScheduleTarget(null);
                      router.push(`/studio/planner?view=calendar&date=${encodeURIComponent(publishScheduleDate)}`);
                      } finally {
                        release();
                      }
                    }}
                    className={STUDIO_TOKENS.primaryBtn}
                  >
                    <CalendarClock size={14} />
                    <span>Add to Calendar</span>
                  </button>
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
          {/* Only render Free Upgrade Banner when NOT in Unlimited Testing Mode */}
          {overFreePreview && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-5 py-3.5 text-xs">
              <div>
                <p className="font-bold text-amber-800 dark:text-amber-200">
                  Free Plan Limit Reached ({studio.usage.articlesGenerated}/
                  {limit} monthly studio article)
                </p>
                <p className="mt-0.5 text-amber-700 dark:text-amber-100/80">
                  Upgrade to Pro Creator ($12/mo or $79/yr) to unlock 20 full
                  publish-ready articles/month and Infographic V5 exports.
                </p>
              </div>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 font-bold text-slate-950 transition hover:bg-amber-300"
              >
                <Crown size={14} />
                <span>Unlock Pro Creator</span>
              </Link>
            </div>
          )}

          {/* Full Flagship Writer + Web Research + Section Infographics + Export */}
            <WriterWorkspace
              key={articleId || newArticleTopic}
              studioWorkspaceSite={activeSite}
              studioWorkspaceSites={studio.sites}
              newArticleTopic={newArticleTopic || undefined}
              initialProject={selected?.project}
              initialJob={selected?.job}
              documentNavigation={documentNavigation}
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
                  <Link href={`/studio/social${activeProjectId ? `?articleId=${encodeURIComponent(activeProjectId)}&mode=workbench` : ""}`}><Share2 size={14} /> Social &amp; Video Studio</Link>
                  <Link href={`/studio/email${activeProjectId ? `?articleId=${encodeURIComponent(activeProjectId)}&mode=workbench` : ""}`}><Mail size={14} /> Email Newsletter</Link>
                  <button type="button" onClick={handleLogToPlanner}><CalendarPlus size={14} /> Save to Planner</button>
                </>
              }
            />
        </div>
      )}
    </>
  );
}
