import assert from "node:assert/strict";
import test from "node:test";
import { resolveArticleOpen } from "../../features/writer-workspace/article-open";
import {
  resolveWriterJobsBinding,
  summarizeWriterJob,
  type WriterJobView,
} from "../../features/writer-workspace/background-writer";
import { WriterJobApiError } from "../../features/writer-workspace/background-writer-client";
import { blankProject, patchWorkspace, workspace } from "../../features/writer-workspace/model";
import type { Project } from "../../features/writer-workspace/types";
import { WriterAuthClientError, writerAuthorizedFetch } from "../../features/writer-workspace/writer-auth-client";

function makeArticle(id: string, title = "Sample SEO Article"): Project {
  const project = blankProject();
  project.projectId = id;
  project.projectTitle = title;
  project.metaPack.h1Title = title;
  project.keywordCluster.primaryKeyword = "ai seo writer";
  return project;
}

function makeJobView(project: Project, status: WriterJobView["status"], updatedAt: string): WriterJobView {
  const step = status === "done" ? "review" : "draft";
  return {
    ...summarizeWriterJob(project, status, step, updatedAt, false),
    project,
  };
}

test("local article opens cleanly when readWriterJob fails with 503 writer_jobs_unavailable", async () => {
  const local = makeArticle("proj-offline-503", "Offline Fallback Title");
  const result = await resolveArticleOpen({
    articleId: local.projectId,
    loadLocal: async () => local,
    readJob: async () => {
      throw new WriterJobApiError("Background writing is temporarily unavailable.", 503, "writer_jobs_unavailable");
    },
  });
  assert.equal(result.ok, true);
  if (!result.ok) assert.fail("Expected ok: true");
  assert.equal(result.cloudStatus, "local-fallback-offline");
  assert.equal(result.project.projectId, local.projectId);
  assert.equal(result.project.projectTitle, "Offline Fallback Title");
  assert.equal(result.job, null);
  assert.ok(result.notice && result.notice.toLowerCase().includes("local copy"));
});

test("local article opens cleanly when readWriterJob fails with 401 writer_session_expired", async () => {
  const local = makeArticle("proj-auth-401", "Expired Auth Title");
  const result = await resolveArticleOpen({
    articleId: local.projectId,
    loadLocal: async () => local,
    readJob: async () => {
      throw new WriterJobApiError("Your writing session expired.", 401, "writer_session_expired");
    },
  });
  assert.equal(result.ok, true);
  if (!result.ok) assert.fail("Expected ok: true");
  assert.equal(result.cloudStatus, "local-fallback-auth");
  assert.equal(result.project.projectId, local.projectId);
  assert.ok(result.notice && result.notice.includes("Sign in"));
});

test("local article opens fast and aborts stalled cloud check when readWriterJob hangs", async () => {
  const local = makeArticle("proj-hang-timeout", "Fast Local Open");
  let cloudAborted = false;
  const started = Date.now();
  const result = await resolveArticleOpen({
    articleId: local.projectId,
    localCloudWaitMs: 35,
    loadLocal: async () => local,
    readJob: async (_id, signal) =>
      new Promise<WriterJobView | null>((_resolve, reject) => {
        signal?.addEventListener("abort", () => {
          cloudAborted = true;
          reject(new DOMException("Aborted", "AbortError"));
        });
      }),
  });
  const elapsed = Date.now() - started;
  assert.equal(result.ok, true);
  if (!result.ok) assert.fail("Expected ok: true");
  assert.equal(result.cloudStatus, "local-fallback-timeout");
  assert.equal(result.project.projectId, local.projectId);
  assert.equal(cloudAborted, true);
  assert.ok(elapsed < 500, `Expected fast fallback (<500ms), took ${elapsed}ms`);
});

test("completed cloud checkpoint wins over stale local copy and flags persistence", async () => {
  const id = "proj-checkpoint-merge";
  const local = makeArticle(id, "Draft Brief Title");
  const cloudProject = makeArticle(id, "Completed Cloud Article");
  const job = makeJobView(cloudProject, "done", "2026-12-01T18:00:00.000Z");

  const result = await resolveArticleOpen({
    articleId: id,
    loadLocal: async () => local,
    readJob: async () => job,
  });
  assert.equal(result.ok, true);
  if (!result.ok) assert.fail("Expected ok: true");
  assert.equal(result.cloudStatus, "synced");
  assert.equal(result.shouldPersistCloudCheckpoint, true);
  assert.equal(result.project.projectTitle, "Completed Cloud Article");
  assert.equal(workspace(result.project).backgroundCheckpoint, "2026-12-01T18:00:00.000Z");
  assert.equal(result.job?.status, "done");
});

test("cloud-only article (missing locally) opens cleanly and flags local persistence", async () => {
  const id = "proj-cloud-only";
  const cloudProject = patchWorkspace(makeArticle(id, "Synced Across Devices"), {});
  const job = makeJobView(cloudProject, "done", "2026-12-01T19:00:00.000Z");

  const result = await resolveArticleOpen({
    articleId: id,
    loadLocal: async () => null,
    readJob: async () => job,
  });
  assert.equal(result.ok, true);
  if (!result.ok) assert.fail("Expected ok: true");
  assert.equal(result.cloudStatus, "synced");
  assert.equal(result.shouldPersistCloudCheckpoint, true);
  assert.equal(result.project.projectId, id);
  assert.equal(workspace(result.project).backgroundCheckpoint, "2026-12-01T19:00:00.000Z");
});

test("missing article in both local storage and cloud classifies as not_found", async () => {
  const result = await resolveArticleOpen({
    articleId: "proj-missing-everywhere",
    loadLocal: async () => null,
    readJob: async () => null,
  });
  assert.equal(result.ok, false);
  if (result.ok) assert.fail("Expected ok: false");
  assert.equal(result.kind, "not_found");
});

test("cloud-only article when signed out classifies as auth error", async () => {
  const result = await resolveArticleOpen({
    articleId: "proj-cloud-signed-out",
    loadLocal: async () => null,
    readJob: async () => {
      throw new WriterJobApiError("Sign in with Google to continue writing.", 401, "writer_session_missing");
    },
  });
  assert.equal(result.ok, false);
  if (result.ok) assert.fail("Expected ok: false");
  assert.equal(result.kind, "auth");
});

test("cloud-only article when service offline classifies as service_unavailable", async () => {
  const result = await resolveArticleOpen({
    articleId: "proj-cloud-503",
    loadLocal: async () => null,
    readJob: async () => {
      throw new WriterJobApiError("Service unavailable", 503, "writer_jobs_unavailable");
    },
  });
  assert.equal(result.ok, false);
  if (result.ok) assert.fail("Expected ok: false");
  assert.equal(result.kind, "service_unavailable");
});

test("resolveWriterJobsBinding supports both getByName and idFromName+get fallback", () => {
  const stub = { tag: "do-stub" };
  assert.equal(
    resolveWriterJobsBinding(
      { WRITER_JOBS: { getByName: (owner: string) => ({ ...stub, owner }) } },
      "user-1",
    )?.owner,
    "user-1",
  );

  let resolvedId: unknown;
  const viaId = resolveWriterJobsBinding<{ id: unknown }>(
    {
      WRITER_JOBS: {
        idFromName: (name: string) => ({ durableIdFor: name }),
        get: (id: unknown) => {
          resolvedId = id;
          return { id };
        },
      },
    },
    "user-2",
  );
  assert.deepEqual(resolvedId, { durableIdFor: "user-2" });
  assert.deepEqual(viaId?.id, { durableIdFor: "user-2" });

  assert.equal(resolveWriterJobsBinding(undefined, "user-3"), undefined);
  assert.equal(resolveWriterJobsBinding({}, "user-3"), undefined);
});

test("burst concurrency: 50 mixed 503/timeout/200 article opens resolve 100% locally", async () => {
  const tasks = Array.from({ length: 50 }, (_, index) => {
    const id = `proj-burst-${index}`;
    const local = makeArticle(id, `Burst Article ${index}`);
    return resolveArticleOpen({
      articleId: id,
      localCloudWaitMs: 25,
      loadLocal: async () => local,
      readJob: async (_id, signal) => {
        if (index % 3 === 0) {
          throw new WriterJobApiError("Offline", 503, "writer_jobs_unavailable");
        }
        if (index % 3 === 1) {
          return new Promise<WriterJobView | null>((_resolve, reject) => {
            signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
          });
        }
        return makeJobView(local, "queued", "2026-12-01T20:00:00.000Z");
      },
    });
  });

  const results = await Promise.all(tasks);
  assert.equal(results.length, 50);
  assert.ok(results.every((r) => r.ok === true));
});

test("writerAuthorizedFetch aborts stalled network fetch with writer_timeout", async (t) => {
  const client = {
    auth: {
      getSession: async () => ({
        data: { session: { access_token: "token-1", user: { id: "u-1" } } },
        error: null,
      }),
      refreshSession: async () => ({ data: { session: null }, error: null }),
    },
  } as unknown as import("@supabase/supabase-js").SupabaseClient;

  t.mock.method(globalThis, "fetch", async (_url: string, init?: RequestInit) => {
    return new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener("abort", () => {
        reject(init.signal?.reason ?? new DOMException("Timeout", "TimeoutError"));
      });
    });
  });

  await assert.rejects(
    () =>
      writerAuthorizedFetch(
        "/api/writer-workspace/jobs",
        {},
        async () => client,
        { timeoutMs: 30 },
      ),
    (err: unknown) =>
      err instanceof WriterAuthClientError && err.code === "writer_timeout",
  );
});
