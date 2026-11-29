"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  listSavedBlogProjects,
  loadBlogProjectById,
  saveBlogProject,
  importBlogProjectJsonFile,
  serializeBlogProjectToJson,
  getBlogStorageBackend,
} from "@/lib/blog-writer/project-storage-db";
import type { BlogProjectMetaSummary } from "@/lib/blog-writer/project-storage-db";
import type { Project } from "./types";
import { blankProject, workspace } from "./model";
import { notifyStudioArticlesChanged } from "@/lib/studio/article-library";
const ACTIVE = "prism-writer-active-v1";
export function useWorkspace(initialProjectId?: string, newArticleTopic?: string, initialProject?: Project) {
  const [project, setState] = useState<Project>(blankProject),
    [projects, setProjects] = useState<BlogProjectMetaSummary[]>([]),
    [ready, setReady] = useState(false),
    [saving, setSaving] = useState(false),
    [saveError, setSaveError] = useState(""),
    [saved, setSaved] = useState(false),
    [persistent, setPersistent] = useState(true);
  const current = useRef(project),
    mounted = useRef(true),
    request = useRef(0),
    persisted = useRef<Project | null>(null),
    lastQueued = useRef<Project | null>(null),
    queue = useRef(Promise.resolve());
  const refresh = useCallback(async () => {
    const list = await listSavedBlogProjects();
    if (mounted.current) setProjects(list);
  }, []);
  const save = useCallback(
    (p: Project = current.current) => {
      lastQueued.current = p;
      const task = async () => {
        if (mounted.current) setSaving(true);
        try {
          await saveBlogProject(p);
          const durable = (await getBlogStorageBackend()) === "indexeddb";
          if (mounted.current) {
            setPersistent(durable);
            if (current.current === p) {
              persisted.current = p;
              setSaved(durable);
              setSaveError(
                durable
                  ? ""
                  : "Browser storage is unavailable. This session is temporary; download a project backup.",
              );
            }
          }
          await refresh();
          notifyStudioArticlesChanged();
        } catch {
          if (mounted.current) {
            setSaved(false);
            setSaveError(
              "Browser storage could not save this project. Download a project backup before leaving.",
            );
          }
        } finally {
          if (lastQueued.current === p) lastQueued.current = null;
          if (mounted.current) setSaving(false);
        }
      };
      queue.current = queue.current.catch(() => {}).then(task);
      return queue.current;
    },
    [refresh],
  );
  useEffect(() => {
    mounted.current = true;
    const ticket = ++request.current;
    (async () => {
      try {
        const launchUrl = new URL(window.location.href);
        const initialKeyword = launchUrl.searchParams.get("mode") === "new" ? newArticleTopic : undefined;
        const list = await listSavedBlogProjects();
        let pendingNew = false;
        try {
          pendingNew =
            typeof window !== "undefined" &&
            window.sessionStorage.getItem("prism-writer-pending-new") === "1";
        } catch {}
        let active = "";
        try {
          active = localStorage.getItem(ACTIVE) || "";
        } catch {}
        const selected = initialProjectId
          ? list.find((p) => p.projectId === initialProjectId)
          : pendingNew || initialKeyword ? undefined : list.find((p) => p.projectId === active) || list[0];
        const p = initialProject ? { ...initialProject } : selected
          ? await loadBlogProjectById(selected.projectId)
          : blankProject();
        if (ticket !== request.current || !mounted.current) return;
        if ((pendingNew || initialKeyword) && !initialProjectId) {
          try {
            window.sessionStorage.removeItem("prism-writer-pending-new");
            localStorage.setItem(ACTIVE, p.projectId);
          } catch {}
        }
        if (initialKeyword) p.keywordCluster.primaryKeyword = initialKeyword;
        const w = workspace(p);
        if (["planning", "drafting"].includes(w.run.status))
          p.writerWorkspace = {
            ...w,
            run: {
              ...w.run,
              status: "paused",
              error:
                "Generation paused when this tab was closed. Resume when ready.",
            },
          };
        current.current = p;
        setState(p);
        setProjects(list);
        notifyStudioArticlesChanged();
        const durable = (await getBlogStorageBackend()) === "indexeddb";
        if (ticket !== request.current || !mounted.current) return;
        setPersistent(durable);
        setSaved(Boolean(selected) && durable);
        if (initialKeyword && durable) {
          try {
            await saveBlogProject(p);
            if (ticket !== request.current || !mounted.current) return;
            persisted.current = p;
            setSaved(true);
            if (window.location.href === launchUrl.href) {
              launchUrl.searchParams.set("mode", "editor");
              launchUrl.searchParams.delete("topic");
              launchUrl.searchParams.set("articleId", p.projectId);
              window.history.replaceState(window.history.state, "", launchUrl);
            }
            notifyStudioArticlesChanged();
          } catch {
            // The regular autosave can retry; the launch URL still carries the keyword.
          }
        }
        if (!durable)
          setSaveError(
            "Browser storage is unavailable. This session is temporary; download a project backup.",
          );
      } catch {
        setSaveError(
          "Storage is unavailable. Keep a downloaded backup of your work.",
        );
      } finally {
        if (ticket === request.current && mounted.current) setReady(true);
      }
    })();
    return () => {
      mounted.current = false;
      request.current++;
    };
  }, [initialProjectId, newArticleTopic, initialProject]);
  useEffect(() => {
    if (!ready) return;
    return () => {
      if (persisted.current !== current.current && lastQueued.current !== current.current) void save();
    };
  }, [ready, save]);
  useEffect(() => {
    if (!ready || persisted.current === project) return;
    setSaved(false);
    const timer = setTimeout(() => void save(project), 1000);
    return () => clearTimeout(timer);
  }, [project, ready, save]);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (!saved && ready) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [saved, ready]);
  // Update synchronously so asynchronous jobs read the exact checkpoint just committed.
  const update = useCallback((patch: Project | ((p: Project) => Project)) => {
    const next = typeof patch === "function" ? patch(current.current) : patch;
    const result = { ...next, updatedAtIso: new Date().toISOString() };
    current.current = result;
    setState(result);
    return result;
  }, []);
  const activate = (p: Project) => {
    try {
      localStorage.setItem(ACTIVE, p.projectId);
    } catch {}
    current.current = p;
    setState(p);
    persisted.current = null;
    notifyStudioArticlesChanged();
  };
  const switchProject = async (pid: string) => {
    await save();
    const ticket = ++request.current;
    const p = await loadBlogProjectById(pid);
    if (ticket !== request.current) return;
    activate(p);
  };
  const create = async () => {
    await save();
    const p = blankProject();
    activate(p);
    await save(p);
  };
  const importProject = async (text: string) => {
    const p = importBlogProjectJsonFile(text);
    p.writerWorkspace = workspace(p);
    await save();
    activate(p);
    await save(p);
  };
  return {
    project,
    current,
    update,
    projects,
    ready,
    saving,
    saved,
    persistent,
    saveError,
    save,
    switchProject,
    create,
    importProject,
    backup: () => serializeBlogProjectToJson(current.current),
  };
}
