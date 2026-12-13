import {
  formatCompactTime,
  localDateKeyFromIso,
} from "@/lib/studio/local-datetime";
import type { StudioArticleEntry } from "@/lib/studio/article-library";
import type {
  EditorialPlannerItem,
  EditorialTaskStatus,
  PlannerClusterRole,
  PlannerScheduleMode,
} from "@/lib/studio/types";
import type { WriterJobSummary } from "@/features/writer-workspace/background-writer";

export function calendarDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}-${String(date.getDate()).padStart(2, "0")}`;
}

export function plannerMonthDays(month: Date) {
  const year = month.getFullYear();
  const index = month.getMonth();
  const first = new Date(year, index, 1);
  const offset = (first.getDay() + 6) % 7;
  const length = Math.ceil((offset + new Date(year, index + 1, 0).getDate()) / 7) * 7;
  return Array.from({ length }, (_, day) => new Date(year, index, day + 1 - offset));
}

export const calendarStatuses = {
  idea: { label: "Planned", dot: "bg-slate-400" },
  outlined: { label: "Outlined", dot: "bg-slate-400" },
  drafting: { label: "In progress", dot: "bg-[#4F6BFF]" },
  review: { label: "Written", dot: "bg-amber-500" },
  scheduled: { label: "Scheduled", dot: "bg-violet-500" },
  published: { label: "Published", dot: "bg-emerald-500" },
} satisfies Record<EditorialTaskStatus, { label: string; dot: string }>;

export interface UnifiedCalendarEntry {
  id: string;
  source: "planner" | "writer" | "both";
  plannerItem?: EditorialPlannerItem;
  article?: StudioArticleEntry;
  articleProjectId?: string;
  title: string;
  targetKeyword: string;
  dateKey: string; // YYYY-MM-DD in user's local timezone
  timestampIso: string; // Honest primary timestamp for calendar placement & sorting
  dateLabel: string; // e.g. "Written", "Published", "Scheduled for", "Last edited", "Target date"
  createdAtIso?: string;
  updatedAtIso?: string;
  timeLabel: string; // e.g., "8:12 PM"
  status: EditorialTaskStatus;
  isCompletedArticle: boolean; // True when article is already written or published
  canReschedule: boolean; // False for already-written or published articles
  scheduleMode?: PlannerScheduleMode;
  clusterRole?: PlannerClusterRole;
  wordCount?: number;
  urlSlug?: string;
}

export function normalizeEditorialKey(keyword?: string, title?: string): string {
  return (keyword || title || "").trim().toLowerCase().replace(/\s+/g, " ");
}

function mapArticleToCalendarStatus(
  article: StudioArticleEntry,
): EditorialTaskStatus {
  if (article.status === "published") return "published";
  if (article.status === "written") return "review";
  if (article.job?.status === "scheduled") return "scheduled";
  if (
    article.status === "in-progress" ||
    (article.job && ["queued", "running", "paused"].includes(article.job.status))
  ) {
    return "drafting";
  }
  return "idea";
}

export function resolvePlannerItemStatus(
  item: EditorialPlannerItem,
  linkedArticle?: StudioArticleEntry,
  linkedJob?: WriterJobSummary,
): EditorialTaskStatus {
  if (linkedArticle?.status === "published") return "published";
  if (linkedArticle?.status === "written") return "review";
  if (linkedJob?.status === "scheduled") return "scheduled";
  if (
    linkedArticle?.status === "in-progress" ||
    (linkedJob && ["queued", "running", "paused", "planning", "drafting"].includes(linkedJob.status))
  ) {
    return "drafting";
  }
  return item.status;
}

export function buildUnifiedCalendarEntries({
  plannerItems,
  articles,
  jobs = [],
  timeZone,
}: {
  plannerItems: EditorialPlannerItem[];
  articles: StudioArticleEntry[];
  jobs?: WriterJobSummary[];
  timeZone: string;
}): UnifiedCalendarEntry[] {
  const entries: UnifiedCalendarEntry[] = [];
  const articleById = new Map<string, StudioArticleEntry>();
  const articleBySemanticKey = new Map<string, StudioArticleEntry>();

  const articleRank = (a: StudioArticleEntry) =>
    a.status === "published" ? 4 : a.status === "written" ? 3 : a.status === "in-progress" ? 2 : 1;

  for (const article of articles) {
    articleById.set(article.projectId, article);
    const keys = [
      normalizeEditorialKey(article.primaryKeyword),
      normalizeEditorialKey(article.title),
    ].filter(Boolean);
    for (const key of keys) {
      const existing = articleBySemanticKey.get(key);
      if (
        !existing ||
        articleRank(article) > articleRank(existing) ||
        (articleRank(article) === articleRank(existing) &&
          (article.updatedAtIso || "") > (existing.updatedAtIso || ""))
      ) {
        articleBySemanticKey.set(key, article);
      }
    }
  }

  const jobById = new Map<string, WriterJobSummary>();
  for (const job of jobs) {
    jobById.set(job.projectId, job);
  }

  const seenProjectIds = new Set<string>();
  const seenSemanticKeys = new Set<string>();

  for (const item of plannerItems) {
    const linkedArticle =
      (item.articleProjectId ? articleById.get(item.articleProjectId) : undefined) ||
      articleBySemanticKey.get(normalizeEditorialKey(item.targetKeyword)) ||
      articleBySemanticKey.get(normalizeEditorialKey(item.title));

    const resolvedProjectId = linkedArticle?.projectId || item.articleProjectId;
    const linkedJob =
      linkedArticle?.job || (resolvedProjectId ? jobById.get(resolvedProjectId) : undefined);

    const resolvedKeyword = linkedArticle?.primaryKeyword || item.targetKeyword;
    const resolvedTitle = linkedArticle?.title || item.title;
    const semanticKey = normalizeEditorialKey(resolvedKeyword, resolvedTitle);

    if (resolvedProjectId && seenProjectIds.has(resolvedProjectId)) continue;
    if (semanticKey && seenSemanticKeys.has(semanticKey)) continue;

    if (resolvedProjectId) seenProjectIds.add(resolvedProjectId);
    if (semanticKey) seenSemanticKeys.add(semanticKey);

    const status = resolvePlannerItemStatus(item, linkedArticle, linkedJob);
    const isCompletedArticle =
      status === "published" ||
      status === "review" ||
      linkedArticle?.status === "written" ||
      linkedArticle?.status === "published";

    const canReschedule = !isCompletedArticle;

    // Pick the honest date & label for this item's actual lifecycle state:
    // Completed (written/published) articles MUST appear on the date they were
    // actually written/published, never on a stale future scheduled slot.
    let bestIso = item.updatedAtIso;
    let dateKey = item.dueDate || localDateKeyFromIso(item.updatedAtIso, timeZone);
    let dateLabel = "Target date";
    let showTime = false;

    if (status === "published") {
      bestIso = item.publishedAtIso || linkedArticle?.updatedAtIso || item.updatedAtIso;
      dateKey = localDateKeyFromIso(bestIso, timeZone) || item.dueDate || calendarDateKey(new Date());
      dateLabel = "Published";
      showTime = Boolean(bestIso);
    } else if (isCompletedArticle) {
      bestIso = linkedArticle?.updatedAtIso || linkedArticle?.createdAtIso || item.updatedAtIso;
      dateKey = localDateKeyFromIso(bestIso, timeZone) || item.dueDate || calendarDateKey(new Date());
      dateLabel = "Written";
      showTime = Boolean(bestIso);
    } else if (status === "scheduled") {
      bestIso = linkedJob?.scheduledFor || item.scheduledRunAtIso || item.updatedAtIso;
      dateKey =
        (linkedJob?.scheduledFor && localDateKeyFromIso(linkedJob.scheduledFor, timeZone)) ||
        (item.scheduledRunAtIso && localDateKeyFromIso(item.scheduledRunAtIso, timeZone)) ||
        item.dueDate ||
        localDateKeyFromIso(bestIso, timeZone);
      dateLabel = "Scheduled for";
      showTime = Boolean(linkedJob?.scheduledFor || item.scheduledRunAtIso);
    } else if (status === "drafting") {
      const liveDraftIso =
        linkedJob?.updatedAt && (!linkedArticle?.updatedAtIso || linkedJob.updatedAt > linkedArticle.updatedAtIso)
          ? linkedJob.updatedAt
          : linkedArticle?.updatedAtIso || item.updatedAtIso;
      bestIso = liveDraftIso;
      dateKey =
        (liveDraftIso && localDateKeyFromIso(liveDraftIso, timeZone)) ||
        item.dueDate ||
        localDateKeyFromIso(bestIso, timeZone);
      dateLabel = linkedJob && ["queued", "running"].includes(linkedJob.status) ? "Writing now" : "Last edited";
      showTime = Boolean(liveDraftIso);
    } else {
      bestIso = item.scheduledRunAtIso || item.updatedAtIso;
      dateKey =
        item.dueDate ||
        (item.scheduledRunAtIso && localDateKeyFromIso(item.scheduledRunAtIso, timeZone)) ||
        localDateKeyFromIso(bestIso, timeZone);
      dateLabel = "Target date";
      showTime = Boolean(item.scheduledRunAtIso);
    }

    entries.push({
      id: item.id,
      source: linkedArticle ? "both" : "planner",
      plannerItem: item,
      article: linkedArticle,
      articleProjectId: resolvedProjectId,
      title: resolvedTitle,
      targetKeyword: resolvedKeyword,
      dateKey,
      timestampIso: bestIso,
      dateLabel,
      createdAtIso: linkedArticle?.createdAtIso,
      updatedAtIso: linkedArticle?.updatedAtIso || item.updatedAtIso,
      timeLabel: showTime && bestIso ? formatCompactTime(bestIso, timeZone) : "",
      status,
      isCompletedArticle,
      canReschedule,
      scheduleMode: item.scheduleMode,
      clusterRole: item.clusterRole,
      wordCount: linkedArticle?.wordCount,
      urlSlug: linkedArticle?.urlSlug,
    });
  }

  for (const article of articles) {
    const articleSemanticKey = normalizeEditorialKey(article.primaryKeyword, article.title);
    if (seenProjectIds.has(article.projectId)) continue;
    if (articleSemanticKey && seenSemanticKeys.has(articleSemanticKey)) continue;
    seenProjectIds.add(article.projectId);
    if (articleSemanticKey) seenSemanticKeys.add(articleSemanticKey);

    const status = mapArticleToCalendarStatus(article);
    const isCompletedArticle =
      status === "published" ||
      status === "review" ||
      article.status === "written" ||
      article.status === "published";
    const canReschedule = !isCompletedArticle;

    const bestIso =
      status === "scheduled" && article.job?.scheduledFor
        ? article.job.scheduledFor
        : status === "drafting" &&
            article.job?.updatedAt &&
            (!article.updatedAtIso || article.job.updatedAt > article.updatedAtIso)
          ? article.job.updatedAt
          : article.updatedAtIso;
    const dateKey = localDateKeyFromIso(bestIso, timeZone) || calendarDateKey(new Date());
    const dateLabel =
      status === "published"
        ? "Published"
        : isCompletedArticle
          ? "Written"
          : status === "scheduled"
            ? "Scheduled for"
            : status === "drafting" && article.job && ["queued", "running"].includes(article.job.status)
              ? "Writing now"
              : "Last edited";

    entries.push({
      id: `writer-${article.projectId}`,
      source: "writer",
      article,
      articleProjectId: article.projectId,
      title: article.title,
      targetKeyword: article.primaryKeyword,
      dateKey,
      timestampIso: bestIso,
      dateLabel,
      createdAtIso: article.createdAtIso,
      updatedAtIso: article.updatedAtIso,
      timeLabel: formatCompactTime(bestIso, timeZone),
      status,
      isCompletedArticle,
      canReschedule,
      wordCount: article.wordCount,
      urlSlug: article.urlSlug,
    });
  }

  return entries.sort((a, b) =>
    (b.timestampIso || "").localeCompare(a.timestampIso || ""),
  );
}
