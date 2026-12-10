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
  idea: { label: "Draft", dot: "bg-slate-400" },
  outlined: { label: "Draft", dot: "bg-slate-400" },
  drafting: { label: "In progress", dot: "bg-[#4F6BFF]" },
  review: { label: "In review", dot: "bg-amber-500" },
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
  timestampIso: string; // Best timestamp for display & sorting
  timeLabel: string; // e.g., "8:12 PM"
  status: EditorialTaskStatus;
  scheduleMode?: PlannerScheduleMode;
  clusterRole?: PlannerClusterRole;
  wordCount?: number;
  urlSlug?: string;
}

function mapArticleToCalendarStatus(
  article: StudioArticleEntry,
): EditorialTaskStatus {
  if (article.job?.status === "scheduled") return "scheduled";
  if (article.status === "published") return "published";
  if (article.status === "written") return "review";
  if (article.status === "in-progress") return "drafting";
  return "idea";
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
  for (const article of articles) {
    articleById.set(article.projectId, article);
  }
  const jobById = new Map<string, WriterJobSummary>();
  for (const job of jobs) {
    jobById.set(job.projectId, job);
  }

  const normalizeEntryKey = (keyword?: string, title?: string) =>
    (keyword || title || "").trim().toLowerCase().replace(/\s+/g, " ");

  const seenProjectIds = new Set<string>();
  const seenSemanticKeys = new Set<string>();

  for (const item of plannerItems) {
    const linkedArticle = item.articleProjectId
      ? articleById.get(item.articleProjectId)
      : undefined;
    const linkedJob = item.articleProjectId
      ? jobById.get(item.articleProjectId)
      : undefined;

    const resolvedKeyword = linkedArticle?.primaryKeyword || item.targetKeyword;
    const resolvedTitle = linkedArticle?.title || item.title;
    const semanticKey = normalizeEntryKey(resolvedKeyword, resolvedTitle);

    if (item.articleProjectId && seenProjectIds.has(item.articleProjectId)) continue;
    if (semanticKey && seenSemanticKeys.has(semanticKey)) continue;

    if (item.articleProjectId) {
      seenProjectIds.add(item.articleProjectId);
    }
    if (semanticKey) {
      seenSemanticKeys.add(semanticKey);
    }

    const bestIso =
      linkedJob?.scheduledFor ||
      item.scheduledRunAtIso ||
      item.publishedAtIso ||
      linkedArticle?.updatedAtIso ||
      item.updatedAtIso;

    const dateKey =
      (linkedJob?.scheduledFor && localDateKeyFromIso(linkedJob.scheduledFor, timeZone)) ||
      (item.scheduledRunAtIso && localDateKeyFromIso(item.scheduledRunAtIso, timeZone)) ||
      item.dueDate ||
      localDateKeyFromIso(bestIso, timeZone);

    const status: EditorialTaskStatus =
      linkedArticle?.status === "published"
        ? "published"
        : linkedJob?.status === "scheduled"
          ? "scheduled"
          : item.status;

    entries.push({
      id: item.id,
      source: linkedArticle ? "both" : "planner",
      plannerItem: item,
      article: linkedArticle,
      articleProjectId: item.articleProjectId,
      title: linkedArticle?.title || item.title,
      targetKeyword: linkedArticle?.primaryKeyword || item.targetKeyword,
      dateKey,
      timestampIso: bestIso,
      timeLabel:
        item.scheduledRunAtIso || linkedJob?.scheduledFor || linkedArticle?.updatedAtIso
          ? formatCompactTime(bestIso, timeZone)
          : "",
      status,
      scheduleMode: item.scheduleMode,
      clusterRole: item.clusterRole,
      wordCount: linkedArticle?.wordCount,
      urlSlug: linkedArticle?.urlSlug,
    });
  }

  for (const article of articles) {
    const articleSemanticKey = normalizeEntryKey(article.primaryKeyword, article.title);
    if (seenProjectIds.has(article.projectId)) continue;
    if (articleSemanticKey && seenSemanticKeys.has(articleSemanticKey)) continue;
    seenProjectIds.add(article.projectId);
    if (articleSemanticKey) seenSemanticKeys.add(articleSemanticKey);
    const bestIso = article.job?.scheduledFor || article.updatedAtIso;
    const dateKey = localDateKeyFromIso(bestIso, timeZone) || calendarDateKey(new Date());
    entries.push({
      id: `writer-${article.projectId}`,
      source: "writer",
      article,
      articleProjectId: article.projectId,
      title: article.title,
      targetKeyword: article.primaryKeyword,
      dateKey,
      timestampIso: bestIso,
      timeLabel: formatCompactTime(bestIso, timeZone),
      status: mapArticleToCalendarStatus(article),
      wordCount: article.wordCount,
      urlSlug: article.urlSlug,
    });
  }

  return entries.sort((a, b) =>
    (b.timestampIso || "").localeCompare(a.timestampIso || ""),
  );
}
