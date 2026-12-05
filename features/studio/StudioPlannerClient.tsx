"use client";

import { accountSessionStorage } from "@/lib/auth/session-isolation";
import { studioSiteKey } from "@/lib/studio/site-scope";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  CalendarCheck2,
  CheckSquare,
  FilePenLine,
  Plus,
  Square,
  Trash2,
} from "lucide-react";
import {
  STUDIO_TOKENS,
  StudioFilterBar,
  StudioPageCanvas,
  StudioPageHeader,
} from "./ui";
import {
  addPlannerItemOptimistic,
  createDefaultStudioState,
  loadStudioState,
  saveStudioStateOptimistic,
  subscribeStudioState,
} from "@/lib/studio/store";
import { StudioPlannerCalendar } from "./StudioPlannerCalendar";
import { calendarDateKey } from "./planner-calendar";
import { seedKeywordIntoWriterStudio } from "@/lib/studio/writer-bridge";
import {
  BatchTopicQueuePanel,
  type BatchTopicQueueItem,
} from "@/features/writer-workspace/competitor-tools/BatchTopicQueuePanel";
import type {
  EditorialPlannerItem,
  EditorialTaskStatus,
  StudioWorkspaceState,
} from "@/lib/studio/types";

const STATUS_COLUMNS: Array<{ id: EditorialTaskStatus; label: string }> = [
  { id: "idea", label: "Idea" },
  { id: "outlined", label: "Outlined" },
  { id: "drafting", label: "Drafting" },
  { id: "review", label: "Pre-Publish QA" },
  { id: "scheduled", label: "Scheduled" },
  { id: "published", label: "Published" },
];

const CHECKLIST_LABELS: Array<{
  key: keyof EditorialPlannerItem["checklist"];
  label: string;
}> = [
  { key: "keywordLocked", label: "Keyword & search intent verified" },
  { key: "outlineReviewed", label: "H1–H3 structure & 50w answer reviewed" },
  { key: "eeatAdded", label: "First-hand E-E-A-T proof & sources added" },
  { key: "infographicReady", label: "Infographic V5 visual attached" },
  { key: "internalLinksChecked", label: "Sitemap internal links woven" },
  { key: "publishedManually", label: "Published to live CMS" },
];

export default function StudioPlannerClient() {
  const router = useRouter();
  const [studio, setStudio] = useState<StudioWorkspaceState>(
    createDefaultStudioState,
  );

  const [titleInput, setTitleInput] = useState("");
  const [keywordInput, setKeywordInput] = useState("");
  const [dueDateInput, setDueDateInput] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() + 3);
    return calendarDateKey(date);
  });
  const [view, setView] = useState<"list" | "calendar">("list");
  const [activeItem, setActiveItem] = useState<string | null>(null);
  const [openingItem, setOpeningItem] = useState<string | null>(null);
  const [openError, setOpenError] = useState("");

  const activeSite =
    studio.sites.find((s) => s.id === studio.activeSiteId) ||
    studio.sites[0] ||
    null;
  const plannerViewKey = studioSiteKey(activeSite?.id, "planner:view");

  useEffect(() => {
    setStudio(loadStudioState());
    try { if (accountSessionStorage.getItem(plannerViewKey) === "calendar") setView("calendar"); } catch {}
    return subscribeStudioState(() => setStudio(loadStudioState()));
  }, [plannerViewKey]);



  const siteItems = activeSite
    ? studio.plannerItems.filter(
        (i) => i.siteId === activeSite.id,
      )
    : studio.plannerItems.filter((i) => i.siteId === "general");

  const handleAddPlannerCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleInput.trim()) return;
    addPlannerItemOptimistic({
      id: `plan-${Date.now()}`,
      siteId: activeSite?.id || "general",
      title: titleInput.trim(),
      targetKeyword: keywordInput.trim() || titleInput.trim().toLowerCase(),
      dueDate: dueDateInput,
      status: "idea",
      checklist: {
        keywordLocked: Boolean(keywordInput.trim()),
        outlineReviewed: false,
        eeatAdded: false,
        infographicReady: false,
        internalLinksChecked: false,
        publishedManually: false,
      },
      notes: "",
      updatedAtIso: new Date().toISOString(),
    });
    setTitleInput("");
    setKeywordInput("");
  };

  const handleQueueBatchTopic = async (item: BatchTopicQueueItem) => {
    const cleanTitle = item.keyword.trim();
    if (!cleanTitle) return;
    addPlannerItemOptimistic({
      id: `plan-${Date.now()}-${item.id}`,
      siteId: activeSite?.id || "general",
      title: cleanTitle,
      targetKeyword: cleanTitle.toLowerCase(),
      dueDate: dueDateInput,
      status: "idea",
      checklist: {
        keywordLocked: true,
        outlineReviewed: false,
        eeatAdded: false,
        infographicReady: false,
        internalLinksChecked: false,
        publishedManually: false,
      },
      notes: `Queued via Batch Topic Queue (${item.language} · ${item.intent})`,
      updatedAtIso: new Date().toISOString(),
    });
  };

  const handleUpdateStatus = (id: string, status: EditorialTaskStatus) => {
    saveStudioStateOptimistic((prev) => ({
      ...prev,
      plannerItems: prev.plannerItems.map((item) =>
        item.id === id
          ? { ...item, status, updatedAtIso: new Date().toISOString() }
          : item,
      ),
    }));
  };

  const handleToggleChecklist = (
    id: string,
    key: keyof EditorialPlannerItem["checklist"],
  ) => {
    saveStudioStateOptimistic((prev) => ({
      ...prev,
      plannerItems: prev.plannerItems.map((item) =>
        item.id === id
          ? {
              ...item,
              checklist: {
                ...item.checklist,
                [key]: !item.checklist[key],
              },
              updatedAtIso: new Date().toISOString(),
            }
          : item,
      ),
    }));
  };

  const handleDeleteCard = (id: string) => {
    saveStudioStateOptimistic((prev) => ({
      ...prev,
      plannerItems: prev.plannerItems.filter((i) => i.id !== id),
    }));
  };

  const handleOpenCardInWriter = async (item: EditorialPlannerItem) => {
    if (openingItem) return;
    setOpeningItem(item.id);
    setOpenError("");
    try {
      const articleId = item.articleProjectId || await seedKeywordIntoWriterStudio({
        keyword: item.targetKeyword,
        suggestedTitle: item.title,
        customBrief: item.notes,
        site: activeSite,
      });
      if (!item.articleProjectId) {
        saveStudioStateOptimistic((previous) => ({
          ...previous,
          plannerItems: previous.plannerItems.map((entry) => entry.id !== item.id ? entry : {
            ...entry,
            articleProjectId: articleId,
            status: entry.status === "idea" || entry.status === "outlined" ? "drafting" : entry.status,
            updatedAtIso: new Date().toISOString(),
          }),
        }));
      }
      router.push(`/studio/writer?mode=editor&articleId=${encodeURIComponent(articleId)}&from=planner`);
    } catch {
      setOpenError("Couldn’t open the article in Writer. Try again.");
    } finally {
      setOpeningItem(null);
    }
  };

  const visibleItems = view === "calendar" ? siteItems.filter((item) => item.id === activeItem) : siteItems;

  return (
    <StudioPageCanvas>
      <StudioPageHeader
        title="Editorial Planner & Pre-Publish QA"
        subtitle="Schedule articles, verify E-E-A-T and internal linking checklists, and launch any planned piece directly in the Content Writer."
        actions={
          <Link href="/studio/vault" className={STUDIO_TOKENS.secondaryBtn}>
            <BookOpen size={13} />
            <span>Prompts &amp; Playbooks Vault</span>
          </Link>
        }
      />

      <div className={`${STUDIO_TOKENS.card} p-4`}>
        <form
          onSubmit={handleAddPlannerCard}
          className="grid gap-2.5 sm:grid-cols-12"
        >
          <input
            type="text"
            value={titleInput}
            onChange={(e) => setTitleInput(e.target.value)}
            placeholder="Working article title..."
            className={`${STUDIO_TOKENS.input} sm:col-span-5`}
          />
          <input
            type="text"
            value={keywordInput}
            onChange={(e) => setKeywordInput(e.target.value)}
            placeholder="Target focus keyword..."
            className={`${STUDIO_TOKENS.input} sm:col-span-4`}
          />
          <input
            type="date"
            aria-label="Due date"
            value={dueDateInput}
            onChange={(e) => setDueDateInput(e.target.value)}
            className={`${STUDIO_TOKENS.input} sm:col-span-2`}
          />
          <button
            type="submit"
            className={`${STUDIO_TOKENS.primaryBtn} sm:col-span-1`}
          >
            <Plus size={14} />
            <span>Add</span>
          </button>
        </form>
      </div>

      <BatchTopicQueuePanel
        defaultLanguage="English"
        onQueueTopic={handleQueueBatchTopic}
      />

      <StudioFilterBar
        tabs={[{ id: "list", label: "List" }, { id: "calendar", label: "Calendar" }]}
        activeTabId={view}
        onTabChange={(id) => {
          const selected = id === "calendar" ? "calendar" : "list";
          setView(selected);
          setActiveItem(null);
          try { accountSessionStorage.setItem(plannerViewKey, selected); } catch {}
        }}
      />
      {openError && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{openError}</p>}
      {view === "calendar" && <StudioPlannerCalendar siteId={activeSite?.id} items={siteItems} activeItem={activeItem} onSelect={setActiveItem} />}
      {view === "list" && siteItems.length === 0 ? (
        <div className={`${STUDIO_TOKENS.card} p-10 text-center`}>
          <CalendarCheck2
            size={24}
            className="mx-auto text-[#3B5BDB] dark:text-[#4F6BFF]"
          />
          <p className="mt-2.5 text-sm font-semibold text-slate-900 dark:text-white">
            Your Editorial Calendar is Ready
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Add an article above or schedule topics directly from Keyword
            Research.
          </p>
        </div>
      ) : visibleItems.length > 0 && (
        <div className={`grid gap-4 ${view === "list" ? "md:grid-cols-2" : ""}`}>
          {visibleItems.map((item) => (
            <div
              key={item.id}
              className={`${STUDIO_TOKENS.card} flex flex-col justify-between p-5`}
            >
              <div>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="break-words text-sm font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Keyword:{" "}
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {item.targetKeyword}
                      </span>{" "}
                      · Target:{" "}
                      <span className="tabular-nums">{item.dueDate}</span>
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <select
                      aria-label="Editorial status"
                      value={item.status}
                      onChange={(e) =>
                        handleUpdateStatus(
                          item.id,
                          e.target.value as EditorialTaskStatus,
                        )
                      }
                      className={STUDIO_TOKENS.select}
                    >
                      {STATUS_COLUMNS.map((col) => (
                        <option key={col.id} value={col.id}>
                          {col.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleDeleteCard(item.id)}
                      title="Delete planner item"
                      className="inline-flex items-center justify-center rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid gap-1.5 sm:grid-cols-2">
                  {CHECKLIST_LABELS.map((c) => {
                    const checked = item.checklist[c.key];
                    return (
                      <button
                        key={c.key}
                        type="button"
                        onClick={() => handleToggleChecklist(item.id, c.key)}
                        className="flex items-center gap-2 rounded-lg px-2 py-1 text-left text-xs text-slate-700 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/[0.04]"
                      >
                        {checked ? (
                          <CheckSquare
                            size={14}
                            className="shrink-0 text-emerald-500"
                          />
                        ) : (
                          <Square
                            size={14}
                            className="shrink-0 text-slate-400"
                          />
                        )}
                        <span className={checked ? "line-through opacity-65" : ""}>
                          {c.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 border-t border-slate-200/80 pt-3 dark:border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => void handleOpenCardInWriter(item)}
                  disabled={Boolean(openingItem)}
                  className={STUDIO_TOKENS.secondaryBtn}
                >
                  <FilePenLine size={13} />
                  <span>Open in Writer →</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </StudioPageCanvas>
  );
}
