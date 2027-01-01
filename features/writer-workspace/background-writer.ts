import { bodyOf, workspace, wordCount } from "./model";
import { pendingSections } from "./jobs";
import type { Project } from "./types";

export type WriterStep = "research" | "outline" | "draft" | "review";
export type WriterSubStep =
  | "brief_policy"
  | "internal_links"
  | "web_research"
  | "keyword_intent"
  | "serp_outline"
  | "featured_image"
  | "draft_section"
  | "editorial_review";
export type WriterJobStatus = "scheduled" | "queued" | "running" | "paused" | "failed" | "done";

export type WriterJobLogEntry = {
  ts: string;
  step: WriterSubStep;
  level: "info" | "warn" | "error";
  event: string;
  provider?: string;
  latencyMs?: number;
  errorCode?: string;
  detail?: string;
};

export type WriterStepTelemetry = {
  subStep?: WriterSubStep;
  latencyMs?: number;
  provider?: string;
  cacheHit?: boolean;
  errorCode?: string;
};

export type WriterJobSummary = {
  projectId: string;
  status: WriterJobStatus;
  progress: number;
  step: WriterStep;
  subStep?: WriterSubStep;
  stepMeta?: WriterStepTelemetry;
  title: string;
  keyword: string;
  metaTitle: string;
  slug: string;
  siteUrl: string;
  siteId?: string;
  wordCount: number;
  sectionCount: number;
  updatedAt: string;
  scheduledFor?: string;
  retrying: boolean;
  error?: string;
  quotaCharged?: boolean;
  quotaChargedAt?: string;
};

export type WriterJobView = WriterJobSummary & {
  project: Project;
  logs?: WriterJobLogEntry[];
};

export function appendWriterJobLog(
  existing: WriterJobLogEntry[] | undefined,
  entry: WriterJobLogEntry,
  maxEntries = 40,
): WriterJobLogEntry[] {
  const list = Array.isArray(existing) ? existing : [];
  const next = [...list, entry];
  return next.length > maxEntries ? next.slice(next.length - maxEntries) : next;
}

export type WriterJobsNamespace<TService> = {
  getByName?: (name: string) => TService;
  idFromName?: (name: string) => unknown;
  get?: (id: unknown) => TService;
};

/**
 * Resolves a Durable Object stub using either `getByName` (Workers RPC sugar)
 * or standard `idFromName` + `get` fallback for full compatibility across
 * local dev, preview deployments, and older Workers runtimes.
 */
export function resolveWriterJobsBinding<TService>(
  env: Record<string, unknown> | undefined,
  owner: string,
): TService | undefined {
  // Prefer the dedicated lightweight `doitwithai-writer-do` worker (`WRITER_JOBS_V2`)
  // so background jobs never share the 128 MB V8 isolate with Next.js OpenNext.
  const ns = (env?.WRITER_JOBS_V2 ?? env?.WRITER_JOBS) as
    | WriterJobsNamespace<TService>
    | undefined;
  if (!ns) return undefined;
  if (typeof ns.getByName === "function") return ns.getByName(owner);
  if (typeof ns.idFromName === "function" && typeof ns.get === "function") {
    return ns.get(ns.idFromName(owner));
  }
  return undefined;
}

export function resolveLegacyWriterJobsBinding<TService>(
  env: Record<string, unknown> | undefined,
  owner: string,
): TService | undefined {
  if (!env?.WRITER_JOBS_V2 || !env?.WRITER_JOBS) return undefined;
  const ns = env.WRITER_JOBS as WriterJobsNamespace<TService>;
  if (typeof ns.getByName === "function") return ns.getByName(owner);
  if (typeof ns.idFromName === "function" && typeof ns.get === "function") {
    return ns.get(ns.idFromName(owner));
  }
  return undefined;
}

export const isWriterJobActive = (status?: WriterJobStatus) => status === "queued" || status === "running";
export const isWriterJobPending = (status?: WriterJobStatus) => status === "scheduled" || status === "queued" || status === "running";

export const writerStepLabels: Record<WriterStep, string> = {
  research: "Research",
  outline: "Outline",
  draft: "Draft & visuals",
  review: "Final review",
};

const SUB_STEP_PROGRESS: Record<WriterSubStep, number> = {
  brief_policy: 4,
  internal_links: 10,
  web_research: 16,
  keyword_intent: 22,
  serp_outline: 26,
  featured_image: 29,
  draft_section: 30,
  editorial_review: 92,
};

export function writerProgress(
  project: Project,
  step: WriterStep,
  done = false,
  subStep?: WriterSubStep,
) {
  if (done) return 100;
  if (subStep && subStep !== "draft_section" && subStep !== "editorial_review") {
    return SUB_STEP_PROGRESS[subStep];
  }
  if (step === "research") return 1;
  if (step === "outline") return 15;
  if (step === "review") return 92;
  const total = project.sections.length;
  const written = total - pendingSections(project).length;
  return total ? 30 + Math.floor(60 * written / total) : 30;
}

export function writerProjectTitle(project: Project) {
  const title = project.metaPack.h1Title || project.projectTitle;
  return title && !/^untitled(?: article| blog project)?$/i.test(title.trim())
    ? title
    : project.keywordCluster.primaryKeyword || "Untitled article";
}

export function summarizeWriterJob(
  project: Project,
  status: WriterJobStatus,
  step: WriterStep,
  updatedAt: string,
  retrying = false,
  subStep?: WriterSubStep,
  stepMeta?: WriterStepTelemetry,
  scheduledFor?: string,
  quotaMeta?: { quotaCharged?: boolean; quotaChargedAt?: string },
): WriterJobSummary {
  return {
    projectId: project.projectId,
    status,
    step,
    ...(subStep ? { subStep } : {}),
    ...(stepMeta ? { stepMeta } : {}),
    updatedAt,
    ...(scheduledFor ? { scheduledFor } : {}),
    retrying,
    progress: writerProgress(project, step, status === "done", subStep),
    title: writerProjectTitle(project),
    keyword: project.keywordCluster.primaryKeyword,
    metaTitle: project.metaPack.metaTitle || "",
    slug: project.metaPack.urlSlug || "",
    siteUrl: project.brandSiteUrl,
    siteId: workspace(project).studioWebsite?.id,
    wordCount: wordCount(project.sections.map(bodyOf).join(" ")),
    sectionCount: project.sections.length,
    error: workspace(project).run.error,
    ...(quotaMeta?.quotaCharged ? { quotaCharged: true } : {}),
    ...(quotaMeta?.quotaChargedAt ? { quotaChargedAt: quotaMeta.quotaChargedAt } : {}),
  };
}

export const WRITER_RETRY_BACKOFF_MS = [4_000, 8_000, 16_000, 26_000] as const;

export function resolveStartStepForProject(
  project: Project,
  forceOutline: boolean,
): { step: WriterStep; subStep: WriterSubStep } {
  const step: WriterStep =
    forceOutline || !workspace(project).research
      ? "research"
      : project.sections.length
        ? pendingSections(project).length === 0
          ? "review"
          : "draft"
        : "outline";
  const subStep: WriterSubStep =
    step === "research"
      ? "brief_policy"
      : step === "outline"
        ? "serp_outline"
        : step === "draft"
          ? "draft_section"
          : "editorial_review";
  return { step, subStep };
}

export function computeWriterStepBackoffMs(
  attemptsMade: number,
  errorCode?: string,
  retryAfterSeconds?: number,
): number {
  const idx = Math.max(0, Math.min(attemptsMade - 1, WRITER_RETRY_BACKOFF_MS.length - 1));
  const defaultDelayMs = WRITER_RETRY_BACKOFF_MS[idx] ?? 16_000;
  if (errorCode === "RATE_LIMIT_429") {
    const rateSchedule = [14_000, 22_000, 32_000];
    const retryAfterMs =
      typeof retryAfterSeconds === "number" && retryAfterSeconds > 0
        ? Math.min(60_000, Math.round(retryAfterSeconds * 1000))
        : 0;
    const rateFloor = rateSchedule[Math.min(Math.max(0, attemptsMade - 1), 2)] ?? 32_000;
    return Math.max(defaultDelayMs, rateFloor, retryAfterMs);
  }
  return defaultDelayMs;
}
