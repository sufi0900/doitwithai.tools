"use client";

import { useState, useEffect } from "react";
import { writerAuthorizedFetch } from "./writer-auth-client";
import { notifyStudioArticlesChanged } from "@/lib/studio/article-library";
import { isWriterJobActive, type WriterJobSummary, type WriterJobView } from "./background-writer";
import { patchWorkspace, workspace } from "./model";
import type { useWorkspace } from "./useWorkspace";

const endpoint = "/api/writer-workspace/jobs";

async function writerRequest(path: string, init?: RequestInit) {
  const response = await writerAuthorizedFetch(endpoint + path, { cache: "no-store", ...init });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || "Could not reach the writing service.");
  return body;
}

export async function listWriterJobs(signal?: AbortSignal): Promise<WriterJobSummary[]> {
  const data = await writerRequest("", { signal });
  return data.jobs;
}

export async function readWriterJob(id: string, signal?: AbortSignal): Promise<WriterJobView | null> {
  const data = await writerRequest(`?id=${encodeURIComponent(id)}`, { signal });
  return data.job;
}

export async function changeWriterJob(id: string, action: "pause" | "resume" | "delete"): Promise<WriterJobView | null> {
  const data = await writerRequest("", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, action }),
  });
  notifyStudioArticlesChanged();
  return data.job;
}

export function useBackgroundWriter(store: ReturnType<typeof useWorkspace>, enabled: boolean, initialJob?: WriterJobView | null) {
  const id = store.project.projectId;
  const [job, setJob] = useState<WriterJobView | null>(initialJob ?? null);
  const [pendingId, setPendingId] = useState("");
  const [error, setError] = useState<{ id: string; message: string } | null>(null);
  const selected = job?.projectId === id ? job : null;
  const running = isWriterJobActive(selected?.status);
  const { ready, current, update, save } = store;
  const pending = pendingId === id;

  useEffect(() => {
    if (!enabled || !ready) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const poll = async () => {
      const next = await readWriterJob(id, controller.signal).catch(() => undefined);
      if (controller.signal.aborted) return;
      if (next !== undefined) {
        setJob((previous) => previous?.projectId === id && next && previous.updatedAt > next.updatedAt ? previous : next);
      }
      if (next === undefined || isWriterJobActive(next?.status)) {
        timer = setTimeout(poll, next === undefined ? 6_000 : 2_500);
      }
    };
    void poll();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [enabled, id, ready, pending]);

  useEffect(() => {
    if (!enabled || !ready || selected?.status !== "done") return;
    if (current.current.projectId !== id || workspace(current.current).backgroundCheckpoint === selected.updatedAt) return;
    const completed = patchWorkspace(selected.project, { backgroundCheckpoint: selected.updatedAt });
    void save(update(completed));
  }, [enabled, ready, selected, id, current, update, save]);

  async function start(prepareOutline = true) {
    if (pending || running) return;
    const project = current.current;
    setError(null);
    setPendingId(project.projectId);
    void save(project);
    try {
      const body = JSON.stringify({ action: "start", project, prepareOutline });
      const result = await writerRequest("", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: new Blob([body]).size < 60_000,
      });
      setJob(result.job);
      notifyStudioArticlesChanged();
    } catch (e) {
      setError({ id: project.projectId, message: e instanceof Error ? e.message : "The article could not be queued." });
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

  const applyingCompleted = selected?.status === "done" &&
    workspace(store.project).backgroundCheckpoint !== selected.updatedAt;
  return { job: selected, running, pending, applyingCompleted, error: error?.id === id ? error.message : "", dismissError: () => setError(null), start, change };
}
