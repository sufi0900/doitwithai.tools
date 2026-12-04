import type { WriterJobView } from "./background-writer";
import { WriterJobApiError } from "./background-writer-client";
import { patchWorkspace, workspace } from "./model";
import type { Project } from "./types";

export type ArticleOpenCloudStatus =
  | "synced"
  | "local-fallback-offline"
  | "local-fallback-auth"
  | "local-fallback-timeout";

export type ArticleOpenErrorKind = "not_found" | "auth" | "service_unavailable";

export type ArticleOpenResult =
  | {
      ok: true;
      id: string;
      project: Project;
      job: WriterJobView | null;
      cloudStatus: ArticleOpenCloudStatus;
      notice?: string;
      shouldPersistCloudCheckpoint?: boolean;
    }
  | {
      ok: false;
      id: string;
      kind: ArticleOpenErrorKind;
      error: string;
    };

type SettledJob =
  | { kind: "job"; job: WriterJobView | null }
  | { kind: "error"; error: unknown };

function isAuthError(error: unknown): boolean {
  if (error instanceof WriterJobApiError) return error.isAuthError;
  if (!error || typeof error !== "object") return false;
  const candidate = error as { status?: unknown; code?: unknown; isAuthError?: unknown };
  if (candidate.isAuthError === true) return true;
  if (candidate.status === 401) return true;
  return (
    candidate.code === "writer_session_missing" ||
    candidate.code === "writer_session_expired"
  );
}

function waitForTimeout(ms: number): {
  promise: Promise<{ kind: "timeout" }>;
  cancel: () => void;
} {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const promise = new Promise<{ kind: "timeout" }>((resolve) => {
    timer = setTimeout(() => resolve({ kind: "timeout" }), Math.max(0, ms));
  });
  return {
    promise,
    cancel: () => {
      if (timer !== undefined) clearTimeout(timer);
    },
  };
}

/**
 * Resolves an article for editor opening with local-first resilience.
 *
 * If a valid copy exists in browser IndexedDB/memory storage, a slow,
 * unauthenticated, or unavailable cloud job service must never prevent or
 * noticeably delay opening the article.
 */
export async function resolveArticleOpen({
  articleId,
  signal,
  loadLocal,
  readJob,
  localCloudWaitMs = 2_000,
}: {
  articleId: string;
  signal?: AbortSignal;
  loadLocal: (id: string) => Promise<Project | null>;
  readJob: (id: string, signal?: AbortSignal) => Promise<WriterJobView | null>;
  localCloudWaitMs?: number;
}): Promise<ArticleOpenResult> {
  const jobController = new AbortController();
  const onExternalAbort = () => {
    jobController.abort(
      signal?.reason ?? new DOMException("Aborted", "AbortError"),
    );
  };
  if (signal) {
    if (signal.aborted) onExternalAbort();
    else signal.addEventListener("abort", onExternalAbort, { once: true });
  }

  try {
    const localPromise = loadLocal(articleId).catch(() => null);
    const settledJobPromise: Promise<SettledJob> = readJob(
      articleId,
      jobController.signal,
    ).then(
      (job) => ({ kind: "job", job }),
      (error) => ({ kind: "error", error }),
    );

    const localCandidate = await localPromise;
    const local =
      localCandidate && localCandidate.projectId === articleId
        ? localCandidate
        : null;

    if (signal?.aborted) {
      return {
        ok: false,
        id: articleId,
        kind: "service_unavailable",
        error: "Article opening was cancelled.",
      };
    }

    if (local) {
      const timeout = waitForTimeout(localCloudWaitMs);
      const outcome = await Promise.race([
        settledJobPromise,
        timeout.promise,
      ]).finally(() => {
        timeout.cancel();
      });

      if (outcome.kind === "timeout") {
        jobController.abort(
          new DOMException("Cloud check deferred to background sync", "TimeoutError"),
        );
        return {
          ok: true,
          id: articleId,
          project: local,
          job: null,
          cloudStatus: "local-fallback-timeout",
          notice:
            "Opened your saved local copy while cloud sync reconnects in the background.",
        };
      }

      if (outcome.kind === "error") {
        if (isAuthError(outcome.error)) {
          return {
            ok: true,
            id: articleId,
            project: local,
            job: null,
            cloudStatus: "local-fallback-auth",
            notice:
              "Opened your saved local copy. Sign in again if you want to resume cloud background writing.",
          };
        }
        return {
          ok: true,
          id: articleId,
          project: local,
          job: null,
          cloudStatus: "local-fallback-offline",
          notice:
            "Opened your saved local copy. Cloud background sync is temporarily offline — your edits remain safely saved on this device.",
        };
      }

      const job = outcome.job;
      if (
        job?.status === "done" &&
        job.project?.projectId === articleId &&
        workspace(local).backgroundCheckpoint !== job.updatedAt
      ) {
        return {
          ok: true,
          id: articleId,
          project: patchWorkspace(job.project, {
            backgroundCheckpoint: job.updatedAt,
          }),
          job,
          cloudStatus: "synced",
          shouldPersistCloudCheckpoint: true,
        };
      }

      return {
        ok: true,
        id: articleId,
        project: local,
        job: job ?? null,
        cloudStatus: "synced",
      };
    }

    const cloudOutcome = await settledJobPromise;
    if (cloudOutcome.kind === "job") {
      const job = cloudOutcome.job;
      if (job?.project && job.project.projectId === articleId) {
        const project =
          job.status === "done"
            ? patchWorkspace(job.project, {
                backgroundCheckpoint: job.updatedAt,
              })
            : job.project;
        return {
          ok: true,
          id: articleId,
          project,
          job,
          cloudStatus: "synced",
          shouldPersistCloudCheckpoint: true,
        };
      }
      return {
        ok: false,
        id: articleId,
        kind: "not_found",
        error:
          "This article wasn’t found in this browser or your cloud workspace. It may have been deleted or saved on another device.",
      };
    }

    if (isAuthError(cloudOutcome.error)) {
      return {
        ok: false,
        id: articleId,
        kind: "auth",
        error:
          "Sign in with Google to open cloud-synced articles that aren’t saved on this device.",
      };
    }

    return {
      ok: false,
      id: articleId,
      kind: "service_unavailable",
      error:
        "This article isn’t saved locally on this device yet, and the cloud writing service is temporarily unreachable. Please try again in a moment.",
    };
  } finally {
    signal?.removeEventListener("abort", onExternalAbort);
  }
}
