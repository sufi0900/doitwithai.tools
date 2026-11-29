"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarPlus,
  Crown,
  FileText,
  Globe,
  Link2,
  Mail,
  Plus,
  Search,
  Share2,
  Trash2,
} from "lucide-react";
import {
  STUDIO_TOKENS,
  StudioFilterBar,
  StudioPageCanvas,
  StudioPageHeader,
  StudioStatusBadge,
  StudioTableShell,
} from "./ui";
import writerStyles from "@/features/writer-workspace/workspace.module.css";
import WriterWorkspace from "@/features/writer-workspace/WriterWorkspace";
import RecentUrlsProvider from "@/features/tool-ui/recent-urls/RecentUrlsProvider";
import { deleteBlogProject } from "@/lib/blog-writer/project-storage-db";
import { WRITER_ACTIVE_PROJECT_STORAGE_KEY } from "@/lib/shared/writer-batch-manifest";
import {
  ARTICLE_STATUS_LABELS,
  filterArticlesForSite,
  loadStudioArticleLibrary,
  notifyStudioArticlesChanged,
  reconcileKeywordStatuses,
  requestWriterNewArticle,
  requestWriterOpenProject,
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

const PLAN_LIMITS = {
  free: 1,
  pro_creator: 20,
  pro_plus: 50,
} as const;

function readActiveProjectIdFromStorage(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(WRITER_ACTIVE_PROJECT_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

export default function StudioWriterClient({ newArticleTopic }: { newArticleTopic?: string } = {}) {
  const router = useRouter();
  const [studio, setStudio] = useState<StudioWorkspaceState>(
    createDefaultStudioState,
  );
  const [unlimitedTesting, setUnlimitedTesting] = useState(true);
  const [articles, setArticles] = useState<StudioArticleEntry[]>([]);
  const [libraryReady, setLibraryReady] = useState(false);
  const [viewMode, setViewMode] = useState<"table" | "editor">(newArticleTopic ? "editor" : "table");
  const [activeProjectId, setActiveProjectId] = useState<string>("");
  const [tableSearch, setTableSearch] = useState("");
  const [tableStatusFilter, setTableStatusFilter] = useState<
    "all" | "in-progress" | "written" | "published"
  >("all");
  const hasInitializedViewRef = useRef(Boolean(newArticleTopic));

  useEffect(() => {
    setStudio(loadStudioState());
    setActiveProjectId(readActiveProjectIdFromStorage());

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("mode") === "editor") {
        hasInitializedViewRef.current = true;
        setViewMode("editor");
      }
    }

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
      setActiveProjectId(readActiveProjectIdFromStorage());
      void loadStudioArticleLibrary()
        .then((all) => {
          if (cancelled) return;
          const scoped = filterArticlesForSite(all, activeSite);
          setArticles(scoped);
          setLibraryReady(true);

          if (!hasInitializedViewRef.current) {
            hasInitializedViewRef.current = true;
            setViewMode(scoped.length > 0 ? "table" : "editor");
          }

          const latest = loadStudioState();
          const reconciled = reconcileKeywordStatuses(latest.keywords, all);
          if (reconciled) {
            saveStudioStateOptimistic((prev) => ({
              ...prev,
              keywords: reconciled,
            }));
          }
        })
        .catch(() => {
          if (!cancelled) setLibraryReady(true);
        });
    };

    refreshLibrary();
    window.addEventListener(STUDIO_ARTICLES_CHANGED_EVENT, refreshLibrary);
    return () => {
      cancelled = true;
      window.removeEventListener(STUDIO_ARTICLES_CHANGED_EVENT, refreshLibrary);
    };
  }, [activeSite?.id, activeSite]);

  useEffect(() => {
    const onReset = (e: Event) => {
      if ((e as CustomEvent<string>).detail === "/studio/writer") {
        setViewMode((prev) => (articles.length > 0 ? "table" : prev));
          }
    };
    window.addEventListener("doitwithai:studio-distribution-reset", onReset);
    return () =>
      window.removeEventListener(
        "doitwithai:studio-distribution-reset",
        onReset,
      );
  }, [articles.length]);

  const activeArticle = useMemo(
    () => articles.find((a) => a.projectId === activeProjectId) || null,
    [articles, activeProjectId],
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

  const handleOpenArticle = (projectId: string) => {
    setActiveProjectId(projectId);
    requestWriterOpenProject(projectId);
    setViewMode("editor");
  };

  const handleStartNewArticle = () => {
    setActiveProjectId("");
    requestWriterNewArticle();
    setViewMode("editor");
  };

  const handleDeleteArticle = async (article: StudioArticleEntry) => {
    const remaining = articles.filter((a) => a.projectId !== article.projectId);
    if (article.projectId === activeProjectId) {
      if (remaining[0]) {
        setActiveProjectId(remaining[0].projectId);
        requestWriterOpenProject(remaining[0].projectId);
      } else {
        setActiveProjectId("");
        requestWriterNewArticle();
      }
    }
    await deleteBlogProject(article.projectId);
    notifyStudioArticlesChanged();
  };

  const handleLogToPlanner = () => {
    const due = new Date(Date.now() + 2 * 86_400_000)
      .toISOString()
      .slice(0, 10);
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
      dueDate: due,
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
      updatedAtIso: new Date().toISOString(),
    });
    router.push("/studio/planner");
  };

  if (!libraryReady && !hasInitializedViewRef.current) {
    return (
      <StudioPageCanvas>
        <div className={`h-20 animate-pulse ${STUDIO_TOKENS.card}`} />
        <div className={`h-72 animate-pulse ${STUDIO_TOKENS.card}`} />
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
              activeSite ? (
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
              )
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
                  onClick={handleStartNewArticle}
                  className={STUDIO_TOKENS.primaryBtn}
                >
                  <Plus size={14} />
                  <span>Write New Article</span>
                </button>
              </>
            }
          />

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
                onClick={handleStartNewArticle}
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
                    const canPublishToggle =
                      article.status === "written" ||
                      article.status === "published";
                    const formattedDate = article.updatedAtIso
                      ? new Date(article.updatedAtIso).toLocaleDateString(
                          undefined,
                          {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          },
                        )
                      : "—";

                    return (
                      <tr
                        key={article.projectId}
                        onClick={() => handleOpenArticle(article.projectId)}
                        className="group cursor-pointer transition hover:bg-slate-50/90 dark:hover:bg-white/[0.03]"
                      >
                        <td className="max-w-[260px] xl:max-w-[320px] px-4 py-3.5">
                          <div className="truncate font-semibold text-slate-900 transition group-hover:text-[#3B5BDB] dark:text-white dark:group-hover:text-[#4F6BFF]">
                            {article.title}
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                            <span className="font-medium">Meta:</span>{" "}
                            {article.metaTitle}
                            {article.urlSlug ? (
                              <span className="ml-2 text-slate-400">
                                · /blog/{article.urlSlug}
                              </span>
                            ) : null}
                          </p>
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
                          {canPublishToggle ? (
                            <select
                              aria-label={`Article status for ${article.title}`}
                              value={article.status}
                              onChange={(e) =>
                                toggleArticlePublished(
                                  article.projectId,
                                  e.target.value === "published",
                                )
                              }
                              className={`${STUDIO_TOKENS.select} h-7 cursor-pointer px-2 text-[11px]`}
                            >
                              <option value="written">Written</option>
                              <option value="published">Published</option>
                            </select>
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

                        <td className="whitespace-nowrap px-3 py-3.5 tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                          {formattedDate}
                        </td>

                        <td
                          className="whitespace-nowrap px-4 py-3.5 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                handleOpenArticle(article.projectId)
                              }
                              className={STUDIO_TOKENS.secondaryBtn}
                            >
                              <span>
                                {article.status === "in-progress" ||
                                article.status === "brief"
                                  ? "Resume"
                                  : "Open"}
                              </span>
                              <ArrowRight size={12} />
                            </button>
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
        </StudioPageCanvas>
      ) : (
        <div className="space-y-4">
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
          <RecentUrlsProvider>
            <WriterWorkspace
              newArticleTopic={newArticleTopic}
              documentNavigation={
                <button type="button" className={writerStyles.documentBack} onClick={() => setViewMode("table")} aria-label="Back to articles" title="Back to articles">
                  <ArrowLeft size={16} /> <span>Articles</span>
                </button>
              }
              articleSwitcher={
                <>
                  {articles.map((article) => (
                    <button type="button" key={article.projectId} aria-current={article.projectId === activeProjectId ? "true" : undefined}
                      onClick={() => handleOpenArticle(article.projectId)}>
                      <span className={writerStyles.menuTitle}>{article.title}</span>
                      <small>{ARTICLE_STATUS_LABELS[article.status]}</small>
                    </button>
                  ))}
                  <button type="button" onClick={handleStartNewArticle}><Plus size={14} /> New article</button>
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
          </RecentUrlsProvider>
        </div>
      )}
    </>
  );
}
