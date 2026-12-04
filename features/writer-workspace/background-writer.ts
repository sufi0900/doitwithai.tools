import { bodyOf, workspace, wordCount } from "./model";
import { pendingSections } from "./jobs";
import type { Project } from "./types";

export type WriterStep = "research" | "outline" | "draft" | "review";
export type WriterJobStatus = "queued" | "running" | "paused" | "failed" | "done";

export type WriterJobSummary = {
  projectId: string;
  status: WriterJobStatus;
  progress: number;
  step: WriterStep;
  title: string;
  keyword: string;
  metaTitle: string;
  slug: string;
  siteUrl: string;
  siteId?: string;
  wordCount: number;
  sectionCount: number;
  updatedAt: string;
  retrying: boolean;
  error?: string;
};

export type WriterJobView = WriterJobSummary & { project: Project };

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
  const ns = env?.WRITER_JOBS as WriterJobsNamespace<TService> | undefined;
  if (!ns) return undefined;
  if (typeof ns.getByName === "function") return ns.getByName(owner);
  if (typeof ns.idFromName === "function" && typeof ns.get === "function") {
    return ns.get(ns.idFromName(owner));
  }
  return undefined;
}

export const isWriterJobActive = (status?: WriterJobStatus) => status === "queued" || status === "running";

export const writerStepLabels: Record<WriterStep, string> = {
  research: "Research",
  outline: "Outline",
  draft: "Draft & visuals",
  review: "Final review",
};

export function writerProgress(project: Project, step: WriterStep, done = false) {
  if (done) return 100;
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

export function summarizeWriterJob(project: Project, status: WriterJobStatus, step: WriterStep, updatedAt: string, retrying = false): WriterJobSummary {
  return {
    projectId: project.projectId,
    status, step, updatedAt, retrying,
    progress: writerProgress(project, step, status === "done"),
    title: writerProjectTitle(project),
    keyword: project.keywordCluster.primaryKeyword,
    metaTitle: project.metaPack.metaTitle || "",
    slug: project.metaPack.urlSlug || "",
    siteUrl: project.brandSiteUrl,
    siteId: workspace(project).studioWebsite?.id,
    wordCount: wordCount(project.sections.map(bodyOf).join(" ")),
    sectionCount: project.sections.length,
    error: workspace(project).run.error,
  };
}
