"use client";

import { useState, useEffect, useMemo } from "react";
import { WriterAuthClientError, writerAuthorizedFetch } from "./writer-auth-client";
import { notifyStudioArticlesChanged } from "@/lib/studio/article-library";
import { invalidateStudioQuotaCache } from "@/lib/billing/use-studio-quota";
import {
  isWriterJobActive,
  summarizeWriterJob,
  type WriterJobStatus,
  type WriterJobSummary,
  type WriterJobView,
  type WriterStep,
} from "./background-writer";
import { patchWorkspace, workspace } from "./model";
import type { Project } from "./types";
import type { useWorkspace } from "./useWorkspace";

const endpoint = "/api/writer-workspace/jobs";

/**
 * In-memory cache of the latest known job summary per `projectId` from `listWriterJobs`,
 * `readWriterJob`, and `changeWriterJob`. Prevents the "New article" onboarding gate from
 * flashing for 5-7 seconds when opening an already-started or completed article from the list.
 */
const recentJobSummaries = new Map<string, WriterJobSummary>();
const quotaNotifiedProjectIds = new Set<string>();

function rememberSummary(summary: WriterJobSummary | null | undefined) {
  if (!summary?.projectId) return;
  const prev = recentJobSummaries.get(summary.projectId);
  recentJobSummaries.set(summary.projectId, summary);
  if (
    summary.quotaCharged &&
    !prev?.quotaCharged &&
    !quotaNotifiedProjectIds.has(summary.projectId)
  ) {
    quotaNotifiedProjectIds.add(summary.projectId);
    invalidateStudioQuotaCache();
  }
  if (recentJobSummaries.size > 200) {
    const oldest = recentJobSummaries.keys().next().value;
    if (oldest !== undefined) recentJobSummaries.delete(oldest);
  }
}

function buildOptimisticJobView(project: Project): WriterJobView | null {
  const cached = recentJobSummaries.get(project.projectId);
  if (cached) {
    return { ...cached, project };
  }
  const w = workspace(project);
  const runStatus = w.run.status;
  const hasPassedOnboarding =
    runStatus === "planning" ||
    runStatus === "drafting" ||
    runStatus === "paused" ||
    runStatus === "failed" ||
    runStatus === "done" ||
    Boolean(w.backgroundCheckpoint) ||
    Boolean(w.research) ||
    project.sections.length > 0;

  if (!hasPassedOnboarding) return null;

  const status: WriterJobStatus =
    runStatus === "done"
      ? "done"
      : runStatus === "paused"
        ? "paused"
        : runStatus === "failed"
          ? "failed"
          : "running";

  const step: WriterStep =
    w.run.stage === "sections" || project.sections.some((s) => s.bodyMarkdown.trim())
      ? "draft"
      : w.run.stage === "outline" || w.run.stage === "serp_meta" || w.run.stage === "featured_image"
        ? "outline"
        : w.run.stage === "readability_eeat" || w.run.stage === "social_video"
          ? "review"
          : "research";

  return {
    ...summarizeWriterJob(
      project,
      status,
      step,
      w.backgroundCheckpoint || new Date(0).toISOString(),
    ),
    project,
  };
}

export class WriterJobApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly retryable: boolean;

  constructor(
    message: string,
    status: number,
    code: string,
    retryable = status === 0 || status >= 500 || status === 429,
  ) {
    super(message);
    this.name = "WriterJobApiError";
    this.status = status;
    this.code = code;
    this.retryable = retryable;
  }

  get isAuthError(): boolean {
    return (
      this.status === 401 ||
      this.code === "writer_session_missing" ||
      this.code === "writer_session_expired"
    );
  }

  get isUnavailable(): boolean {
    return (
      this.status === 503 ||
      this.status === 502 ||
      this.status === 504 ||
      this.status === 429 ||
      this.status === 0 ||
      this.code === "writer_jobs_unavailable" ||
      this.code === "writer_auth_unavailable" ||
      this.code === "writer_timeout"
    );
  }
}

async function writerRequest(path: string, init?: RequestInit, timeoutMs?: number) {
  const isPost = (init?.method || "GET").toUpperCase() === "POST";
  const effectiveTimeoutMs = timeoutMs ?? (isPost ? 25_000 : 12_000);
  const maxAttempts = isPost ? 2 : 1;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    let response: Response;
    try {
      response = await writerAuthorizedFetch(
        endpoint + path,
        { cache: "no-store", ...init },
        undefined,
        { timeoutMs: effectiveTimeoutMs },
      );
    } catch (error) {
      if (init?.signal?.aborted) throw error;
      const retryableErr =
        error instanceof WriterAuthClientError
          ? error.retryable && (error.status === 0 || error.status >= 502)
          : true;
      if (attempt + 1 < maxAttempts && retryableErr) {
        await new Promise((r) => setTimeout(r, 900));
        continue;
      }
      if (error instanceof WriterAuthClientError) {
        throw new WriterJobApiError(error.message, error.status, error.code, error.retryable);
      }
      throw new WriterJobApiError(
        "The background writing service timed out or could not be reached.",
        0,
        "writer_timeout",
        true,
      );
    }
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      const transientStatus = response.status === 502 || response.status === 503 || response.status === 504;
      if (attempt + 1 < maxAttempts && transientStatus) {
        await new Promise((r) => setTimeout(r, 900));
        continue;
      }
      const code =
        typeof body.code === "string" && body.code
          ? body.code
          : `http_${response.status}`;
      const message =
        typeof body.error === "string" && body.error
          ? body.error
          : "Could not reach the writing service.";
      throw new WriterJobApiError(message, response.status, code);
    }
    return body;
  }
  throw new WriterJobApiError(
    "The background writing service timed out or could not be reached.",
    0,
    "writer_timeout",
    true,
  );
}

export async function listWriterJobs(
  signal?: AbortSignal,
  timeoutMs = 8_000,
): Promise<WriterJobSummary[]> {
  const data = await writerRequest("", { signal }, timeoutMs);
  const jobs = Array.isArray(data.jobs) ? (data.jobs as WriterJobSummary[]) : [];
  for (const item of jobs) rememberSummary(item);
  return jobs;
}

export async function readWriterJob(
  id: string,
  signal?: AbortSignal,
  timeoutMs = 8_000,
): Promise<WriterJobView | null> {
  const data = await writerRequest(`?id=${encodeURIComponent(id)}`, { signal }, timeoutMs);
  if (data.job) rememberSummary(data.job as WriterJobSummary);
  return data.job;
}

export async function changeWriterJob(
  id: string,
  action: "pause" | "resume" | "delete" | "reschedule",
  scheduledFor?: string,
): Promise<WriterJobView | null> {
  const data = await writerRequest("", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, action, ...(scheduledFor ? { scheduledFor } : {}) }),
  });
  if (action === "delete") recentJobSummaries.delete(id);
  else if (data.job) rememberSummary(data.job as WriterJobSummary);
  notifyStudioArticlesChanged();
  return data.job;
}

export async function scheduleWriterJob(
  project: Project,
  scheduledFor: string,
  prepareOutline = true,
): Promise<WriterJobView | null> {
  const data = await writerRequest("", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "start",
      project,
      prepareOutline,
      scheduledFor,
    }),
  });
  if (data.job) rememberSummary(data.job as WriterJobSummary);
  notifyStudioArticlesChanged();
  return (data.job as WriterJobView | undefined) ?? null;
}

export function useBackgroundWriter(store: ReturnType<typeof useWorkspace>, enabled: boolean, initialJob?: WriterJobView | null) {
  const id = store.project.projectId;
  const [job, setJob] = useState<WriterJobView | null>(initialJob ?? null);
  const [pendingId, setPendingId] = useState("");
  const [schedulingId, setSchedulingId] = useState("");
  const [error, setError] = useState<{ id: string; message: string } | null>(null);

  const liveSelected = job?.projectId === id ? job : null;
  const optimisticSelected = useMemo(
    () => (liveSelected ? null : buildOptimisticJobView(store.project)),
    [liveSelected, store.project],
  );
  const selected = liveSelected ?? optimisticSelected;
  const running = isWriterJobActive(selected?.status);
  const { ready, current, update, save } = store;
  const pending = pendingId === id;
  const scheduling = schedulingId === id;

  useEffect(() => {
    if (!enabled || !ready) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let failures = 0;
    const poll = async () => {
      let next: WriterJobView | null | undefined;
      try {
        next = await readWriterJob(id, controller.signal);
        failures = 0;
      } catch (err) {
        if (controller.signal.aborted) return;
        if (err instanceof WriterJobApiError && err.isAuthError) {
          return;
        }
        failures++;
      }
      if (controller.signal.aborted) return;
      if (next !== undefined) {
        setJob((previous) => previous?.projectId === id && next && previous.updatedAt > next.updatedAt ? previous : next);
      }
      if (next === undefined) {
        const delayMs = Math.min(60_000, 5_000 * 2 ** Math.min(failures - 1, 4));
        timer = setTimeout(poll, delayMs);
      } else if (isWriterJobActive(next?.status)) {
        timer = setTimeout(poll, 2_500);
      }
    };
    void poll();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [enabled, id, ready, pending]);

  // Only apply completed cloud payload when `liveSelected` (not optimistic cache) has arrived
  useEffect(() => {
    if (!enabled || !ready || liveSelected?.status !== "done") return;
    if (current.current.projectId !== id || workspace(current.current).backgroundCheckpoint === liveSelected.updatedAt) return;
    const completed = patchWorkspace(liveSelected.project, { backgroundCheckpoint: liveSelected.updatedAt });
    void save(update(completed));
  }, [enabled, ready, liveSelected, id, current, update, save]);

  async function start(
    prepareOutline = true,
    scheduledFor?: string,
  ): Promise<{ ok: boolean; job?: WriterJobView | null; error?: string; isAuthError?: boolean }> {
    if (pending || scheduling || running) return { ok: false };
    const project = current.current;
    setError(null);
    const isScheduling = Boolean(scheduledFor);
    if (isScheduling) setSchedulingId(project.projectId);
    else setPendingId(project.projectId);
    void save(project);
    try {
      const body = JSON.stringify({
        action: "start",
        project,
        prepareOutline,
        ...(scheduledFor ? { scheduledFor } : {}),
      });
      const result = await writerRequest("", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: new Blob([body]).size < 60_000,
      });
      if (result.job) rememberSummary(result.job as WriterJobSummary);
      setJob(result.job);
      notifyStudioArticlesChanged();
      return { ok: true, job: result.job ?? null };
    } catch (e) {
      const msg = e instanceof Error ? e.message : "The article could not be queued.";
      const isAuthError = e instanceof WriterJobApiError && e.isAuthError;
      setError({ id: project.projectId, message: msg });
      return { ok: false, error: msg, isAuthError };
    } finally {
      if (isScheduling) setSchedulingId("");
      else setPendingId("");
    }
  }

  async function retryEnrichment(): Promise<{
    ok: boolean;
    job?: WriterJobView | null;
    error?: string;
    isAuthError?: boolean;
  }> {
    if (pending || scheduling || running) return { ok: false };
    const project = current.current;
    setError(null);
    setPendingId(project.projectId);
    void save(project);
    try {
      const body = JSON.stringify({
        action: "retry_enrichment",
        project,
      });
      const result = await writerRequest("", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });
      if (result.job) rememberSummary(result.job as WriterJobSummary);
      setJob(result.job);
      notifyStudioArticlesChanged();
      return { ok: true, job: result.job ?? null };
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Could not retry enrichment.";
      const isAuthError = e instanceof WriterJobApiError && e.isAuthError;
      setError({ id: project.projectId, message: msg });
      return { ok: false, error: msg, isAuthError };
    } finally {
      setPendingId("");
    }
  }

  async function change(action: "pause" | "resume") {
    setPendingId(id);
    setError(null);
    try {
      const result = await changeWriterJob(id, action);
      setJob(result);
    } catch (e) {
      setError({ id, message: e instanceof Error ? e.message : "The writing status could not be updated." });
    } finally {
      setPendingId("");
    }
  }

  const applyingCompleted = liveSelected?.status === "done" &&
    workspace(store.project).backgroundCheckpoint !== liveSelected.updatedAt;
  return {
    job: selected,
    running,
    scheduled: selected?.status === "scheduled",
    scheduling,
    pending,
    applyingCompleted,
    error: error?.id === id ? error.message : "",
    dismissError: () => setError(null),
    start,
    retryEnrichment,
    schedule: (scheduledForIso: string, prepareOutline = true) => start(prepareOutline, scheduledForIso),
    change,
  };
}
