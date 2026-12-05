"use client";

import { authorizedWebsiteFetch } from "@/features/website-builder/lib/supabase/browser";
import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Puck, type Data } from "@puckeditor/core";
import "@puckeditor/core/dist/index.css";
import {
  ArrowLeft,
  Code2,
  ExternalLink,
  Globe,
  Layers,
  Moon,
  Palette,
  Plus,
  ShieldCheck,
  Sparkles,
  Sun,
  Wand2,
} from "lucide-react";
import { ComposableSiteThemeScope } from "./v4-unified-extension";
import {
  normalizeComposablePlanTier,
  type ComposablePlanTier,
} from "./ai/credit-policy";
import { ComposableAiAgentPanel } from "./ComposableAiAgentPanel";
import {
  ComposableConfirmDebitModal,
  ComposableCreditMeterBar,
} from "./ComposableCreditMeterBar";
import { ComposablePromptModal } from "./ComposablePromptModal";
import { composableEditorConfig } from "./editor-config";
import {
  addComposablePage,
  ensureComposableSite,
  loadComposableUsageState,
  recordComposableUsageDelta,
  saveComposableSite,
} from "./local-composable-store";
import {
  sanitizePuckData,
  type ComposableSiteDocument,
} from "./schema";
import type { BlueprintPageSpec } from "./blueprints/pro-industry-blueprints-v4";
import type { PageSeoMetadataV4 } from "./studio/PageSeoOpenGraphDrawer";

// Lazy-loaded V4 power-tool drawers wired directly onto the live Puck document
const GlobalThemeFontSwitcherDrawer = dynamic(
  () =>
    import("./studio/GlobalThemeFontSwitcherDrawer").then(
      (m) => m.GlobalThemeFontSwitcherDrawer,
    ),
  { ssr: false },
);
const PageSeoOpenGraphDrawer = dynamic(
  () =>
    import("./studio/PageSeoOpenGraphDrawer").then(
      (m) => m.PageSeoOpenGraphDrawer,
    ),
  { ssr: false },
);
const PrePublishSiteAuditorDrawer = dynamic(
  () =>
    import("./studio/PrePublishSiteAuditorDrawer").then(
      (m) => m.PrePublishSiteAuditorDrawer,
    ),
  { ssr: false },
);
const PortableSiteExporterModal = dynamic(
  () =>
    import("./studio/PortableSiteExporterModal").then(
      (m) => m.PortableSiteExporterModal,
    ),
  { ssr: false },
);

function stripTransientRootProps(data: Data): Data {
  const rootProps =
    data.root && typeof data.root === "object" && "props" in data.root
      ? { ...(data.root.props as Record<string, unknown>) }
      : {};
  delete rootProps.themeMode;
  return {
    ...data,
    root: { props: rootProps },
  };
}

function resolveInitialPresetId(theme: ComposableSiteDocument["theme"]): string {
  if (theme.accent === "emerald") return "emerald-fintech";
  if (theme.accent === "indigo") return "indigo-studio";
  if (theme.surface === "warm-paper") return "editorial-paper";
  if (theme.mode === "dark" && theme.surface === "matte-dark") return "obsidian-noir";
  return "cobalt-slate";
}

function mapPresetToThemeTokens(
  presetId: string,
  current: ComposableSiteDocument["theme"],
): ComposableSiteDocument["theme"] {
  if (presetId.includes("emerald")) {
    return { ...current, accent: "emerald" };
  }
  if (presetId.includes("indigo") || presetId.includes("violet")) {
    return { ...current, accent: "indigo" };
  }
  if (presetId.includes("amber")) {
    return { ...current, accent: "amber" };
  }
  if (presetId.includes("paper") || presetId.includes("terracotta")) {
    return { ...current, surface: "warm-paper" };
  }
  if (presetId.includes("obsidian")) {
    return { ...current, surface: "matte-dark" };
  }
  return { ...current, accent: "cobalt", surface: "crisp-light" };
}

interface PendingConfirmationState {
  title: string;
  message: string;
  creditsRequired: number;
  onConfirm: () => void;
}

type UtilityDrawerId = "theme" | "seo" | "audit" | "export" | null;

export function ComposableStudioClient({
  projectId,
}: {
  projectId: string;
}) {
  const [site, setSite] = useState<ComposableSiteDocument | null>(null);
  const [addingPage, setAddingPage] = useState(false);
  const [newPageTitle, setNewPageTitle] = useState("");
  const [statusLabel, setStatusLabel] = useState("Saved");

  const [agentOpen, setAgentOpen] = useState(false);
  const [promptModalOpen, setPromptModalOpen] = useState(false);
  const [activeUtilityDrawer, setActiveUtilityDrawer] =
    useState<UtilityDrawerId>(null);
  const [themePresetId, setThemePresetId] = useState<string>("cobalt-slate");
  const [fontPairingId, setFontPairingId] = useState<string>("modern-geometric");
  const [editorVersion, setEditorVersion] = useState(0);
  const [undoStack, setUndoStack] = useState<ComposableSiteDocument[]>([]);
  const [planTier, setPlanTier] = useState<ComposablePlanTier>("free");
  const [creditsUsed, setCreditsUsed] = useState(0);
  const [freeDraftsUsed, setFreeDraftsUsed] = useState(0);
  const [pendingConfirm, setPendingConfirm] =
    useState<PendingConfirmationState | null>(null);

  useEffect(() => {
    const loaded = ensureComposableSite(projectId);
    setSite(loaded);
    setThemePresetId(resolveInitialPresetId(loaded.theme));
    setStatusLabel(`Saved · Rev ${loaded.revision}`);

    const usage = loadComposableUsageState();
    setCreditsUsed(usage.creditsUsed);
    setFreeDraftsUsed(usage.freeDraftsUsed);

    const controller = new AbortController();
    authorizedWebsiteFetch("/api/billing/quota", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            tier?: string;
            unlimitedTesting?: boolean;
            composableCredits?: { planTier?: string };
          } | null,
        ) => {
          if (!data || controller.signal.aborted) return;
          const resolvedTier =
            data.composableCredits?.planTier ||
            (data.unlimitedTesting ? "pro_plus" : data.tier);
          setPlanTier(normalizeComposablePlanTier(resolvedTier));
        },
      )
      .catch(() => {
        // Fallback smoothly to Free policy on transient network/offline errors.
      });

    return () => controller.abort();
  }, [projectId]);

  const blueprintPages = useMemo<BlueprintPageSpec[]>(() => {
    if (!site) return [];
    return site.pages.map((page) => ({
      id: page.slug,
      slug: page.slug === "home" ? "/" : `/${page.slug}`,
      title: page.title,
      navLabel: page.title,
      seoTitle:
        typeof page.data.root?.props?.title === "string" &&
        page.data.root.props.title.trim()
          ? page.data.root.props.title.trim()
          : `${page.title} — ${site.name}`,
      seoDescription: page.seoDescription || "",
      surfaceCadenceSummary: "Composable Puck AST",
      blocks: (page.data.content || []).map((node, idx) => ({
        id:
          typeof node.props?.id === "string" && node.props.id
            ? node.props.id
            : `${page.slug}-block-${idx + 1}`,
        type: node.type,
        surface: (
          node.props?.surface === "alt" || node.props?.surface === "accent"
            ? node.props.surface
            : "base"
        ) as "base" | "alt" | "accent",
        props: (node.props || {}) as Record<string, unknown>,
      })),
    }));
  }, [site]);

  if (!site) {
    return (
      <div className="flex h-dvh items-center justify-center bg-slate-50 text-sm text-slate-600 dark:bg-[#0F1116] dark:text-slate-300">
        Loading Composable Studio…
      </div>
    );
  }

  const activePage =
    site.pages.find((page) => page.slug === site.activePageSlug) ??
    site.pages[0];

  const liveHref =
    activePage.slug === "home"
      ? `/c/${site.slug}`
      : `/c/${site.slug}/${activePage.slug}`;

  const isDarkTheme = site.theme.mode === "dark";

  const editorData = {
    content: activePage.data.content,
    zones: activePage.data.zones,
    root: {
      props: {
        ...(activePage.data.root?.props ?? {}),
        themeMode: isDarkTheme ? "dark" : "light",
      },
    },
  } as Data;

  const activeSeoMetadata: PageSeoMetadataV4 = {
    title:
      typeof activePage.data.root?.props?.title === "string" &&
      activePage.data.root.props.title.trim()
        ? activePage.data.root.props.title.trim()
        : `${activePage.title} — ${site.name}`,
    description: activePage.seoDescription || "",
    slug: activePage.slug === "home" ? "/" : `/${activePage.slug}`,
  };

  const applyExternalSiteUpdate = (
    nextSite: ComposableSiteDocument,
    summary: string,
    recordUndo = true,
  ) => {
    if (recordUndo) {
      setUndoStack((prev) => [site, ...prev].slice(0, 15));
    }
    const saved = saveComposableSite({
      ...nextSite,
      projectId: site.projectId,
    });
    setSite(saved);
    setEditorVersion((v) => v + 1);
    setStatusLabel(`${summary} · Rev ${saved.revision}`);
  };

  const handleStudioUndo = () => {
    const [previous, ...rest] = undoStack;
    if (!previous) return;
    setUndoStack(rest);
    const restored = saveComposableSite(previous);
    setSite(restored);
    setEditorVersion((v) => v + 1);
    setStatusLabel(`Reverted edit · Rev ${restored.revision}`);
  };

  const handlePuckChange = (nextData: Data) => {
    const sanitized = sanitizePuckData(stripTransientRootProps(nextData));
    const currentSerialized = JSON.stringify(activePage.data);
    const nextSerialized = JSON.stringify(sanitized);
    if (currentSerialized === nextSerialized) return;

    const updatedPages = site.pages.map((page) =>
      page.slug === activePage.slug ? { ...page, data: sanitized } : page,
    );
    const saved = saveComposableSite({
      ...site,
      revision: site.revision + 1,
      pages: updatedPages,
    });
    setSite(saved);
    setStatusLabel(`Saved · Rev ${saved.revision}`);
  };

  const handlePuckPublish = (nextData: Data) => {
    const sanitized = sanitizePuckData(stripTransientRootProps(nextData));
    const updatedPages = site.pages.map((page) =>
      page.slug === activePage.slug ? { ...page, data: sanitized } : page,
    );
    const saved = saveComposableSite({
      ...site,
      revision: site.revision + 1,
      pages: updatedPages,
    });
    setSite(saved);
    setStatusLabel(`Published · Rev ${saved.revision}`);
  };

  const handleSelectPage = (slug: string) => {
    if (slug === site.activePageSlug) return;
    const saved = saveComposableSite({
      ...site,
      activePageSlug: slug,
    });
    setSite(saved);
  };

  const handleSetThemeMode = (nextMode: "light" | "dark") => {
    if (site.theme.mode === nextMode) return;
    const saved = saveComposableSite({
      ...site,
      theme: {
        ...site.theme,
        mode: nextMode,
      },
    });
    setSite(saved);
    setEditorVersion((v) => v + 1);
    setStatusLabel(
      `Theme: ${nextMode === "dark" ? "Dark" : "Light"} · Rev ${saved.revision}`,
    );
  };

  const handleToggleThemeMode = () => {
    handleSetThemeMode(isDarkTheme ? "light" : "dark");
  };

  const handleSelectPreset = (nextPresetId: string) => {
    setThemePresetId(nextPresetId);
    const saved = saveComposableSite({
      ...site,
      theme: mapPresetToThemeTokens(nextPresetId, site.theme),
    });
    setSite(saved);
    setStatusLabel(`Preset updated · Rev ${saved.revision}`);
  };

  const handleChangeSeoMetadata = (updated: PageSeoMetadataV4) => {
    const updatedPages = site.pages.map((page) =>
      page.slug === activePage.slug
        ? {
            ...page,
            seoDescription: updated.description.slice(0, 320),
            data: {
              ...page.data,
              root: {
                props: {
                  ...(page.data.root?.props ?? {}),
                  title: updated.title,
                },
              },
            },
          }
        : page,
    );
    const saved = saveComposableSite({
      ...site,
      revision: site.revision + 1,
      pages: updatedPages,
    });
    setSite(saved);
    setStatusLabel(`SEO updated · Rev ${saved.revision}`);
  };

  const handleCreatePage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPageTitle.trim()) return;
    const updated = addComposablePage(site, { title: newPageTitle });
    setSite(updated);
    setNewPageTitle("");
    setAddingPage(false);
    setStatusLabel(`Added page · Rev ${updated.revision}`);
  };

  const handleCreditsConsumed = (credits: number, isDraft = false) => {
    const next = recordComposableUsageDelta({ credits, isDraft });
    setCreditsUsed(next.creditsUsed);
    setFreeDraftsUsed(next.freeDraftsUsed);
  };

  const toggleDrawer = (id: Exclude<UtilityDrawerId, null>) => {
    setActiveUtilityDrawer((prev) => (prev === id ? null : id));
  };

  return (
    <div
      className={`flex h-dvh flex-col overflow-x-hidden overflow-y-hidden ${
        isDarkTheme
          ? "dark bg-[#0F1116] text-slate-100"
          : "bg-white text-slate-900 dark:bg-[#0F1116] dark:text-slate-100"
      }`}
    >
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2 dark:border-white/[0.08] dark:bg-[#14171D]">
        <div className="flex min-w-0 items-center gap-2">
          <Link
            href="/studio/website-builder"
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>My Websites</span>
          </Link>

          <span className="h-4 w-px bg-slate-200 dark:bg-white/10" aria-hidden />

          <div className="flex min-w-0 items-center gap-2">
            <strong className="max-w-[140px] truncate text-sm font-semibold sm:max-w-[200px]">
              {site.name}
            </strong>
            <span className="hidden items-center gap-1 rounded-md border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:text-blue-300 2xl:inline-flex">
              <Layers className="h-3 w-3" />
              Visual Studio
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setPromptModalOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#3B5BDB]/10 px-2.5 text-xs font-semibold text-[#3B5BDB] transition hover:bg-[#3B5BDB]/20 dark:bg-[#7892FF]/15 dark:text-[#93A8FF] dark:hover:bg-[#7892FF]/25"
          >
            <Wand2 className="h-3.5 w-3.5" aria-hidden />
            <span>Generate with AI</span>
          </button>

          <button
            type="button"
            onClick={() => setAgentOpen((prev) => !prev)}
            aria-pressed={agentOpen}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition ${
              agentOpen
                ? "border-[#3B5BDB] bg-[#3B5BDB] text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-[#1A1E27] dark:text-slate-200 dark:hover:bg-white/[0.08]"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            <span>AI Agent</span>
          </button>

          {/* Integrated V4 Power-Tool Drawers (Theme, SEO, Audit, Export) */}
          <button
            type="button"
            data-testid="puck-drawer-theme-btn"
            onClick={() => toggleDrawer("theme")}
            aria-pressed={activeUtilityDrawer === "theme"}
            title="Theme & Font Pairings"
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition ${
              activeUtilityDrawer === "theme"
                ? "border-[#3B5BDB] bg-[#3B5BDB] text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-[#1A1E27] dark:text-slate-200 dark:hover:bg-white/[0.08]"
            }`}
          >
            <Palette className="h-3.5 w-3.5" aria-hidden />
            <span className="hidden lg:inline">Theme</span>
          </button>

          <button
            type="button"
            data-testid="puck-drawer-seo-btn"
            onClick={() => toggleDrawer("seo")}
            aria-pressed={activeUtilityDrawer === "seo"}
            title="Page SEO & OpenGraph"
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition ${
              activeUtilityDrawer === "seo"
                ? "border-[#3B5BDB] bg-[#3B5BDB] text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-[#1A1E27] dark:text-slate-200 dark:hover:bg-white/[0.08]"
            }`}
          >
            <Globe className="h-3.5 w-3.5" aria-hidden />
            <span className="hidden lg:inline">SEO</span>
          </button>

          <button
            type="button"
            data-testid="puck-drawer-audit-btn"
            onClick={() => toggleDrawer("audit")}
            aria-pressed={activeUtilityDrawer === "audit"}
            title="Pre-Publish Site Auditor"
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition ${
              activeUtilityDrawer === "audit"
                ? "border-[#3B5BDB] bg-[#3B5BDB] text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-[#1A1E27] dark:text-slate-200 dark:hover:bg-white/[0.08]"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
            <span className="hidden lg:inline">Audit</span>
          </button>

          <button
            type="button"
            data-testid="puck-drawer-export-btn"
            onClick={() => toggleDrawer("export")}
            aria-pressed={activeUtilityDrawer === "export"}
            title="Export Next.js / HTML"
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition ${
              activeUtilityDrawer === "export"
                ? "border-[#3B5BDB] bg-[#3B5BDB] text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-[#1A1E27] dark:text-slate-200 dark:hover:bg-white/[0.08]"
            }`}
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden />
            <span className="hidden lg:inline">Export</span>
          </button>

          <label htmlFor="composable-page-select" className="sr-only">
            Active page
          </label>
          <select
            id="composable-page-select"
            aria-label="Active page"
            value={activePage.slug}
            onChange={(e) => handleSelectPage(e.target.value)}
            className="h-8 max-w-[140px] rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-medium text-slate-800 outline-none focus:border-[#3B5BDB] dark:border-white/10 dark:bg-[#1A1E27] dark:text-slate-100 sm:max-w-[180px]"
          >
            {site.pages.map((page) => (
              <option key={page.slug} value={page.slug}>
                {page.title} (/{page.slug === "home" ? "" : page.slug})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setAddingPage((prev) => !prev)}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-[#1A1E27] dark:text-slate-200 dark:hover:bg-white/[0.08]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Add Page</span>
          </button>

          <button
            type="button"
            onClick={handleToggleThemeMode}
            aria-label={
              isDarkTheme ? "Switch canvas to Light mode" : "Switch canvas to Dark mode"
            }
            title={
              isDarkTheme
                ? "Canvas: Dark Mode (Click for Light)"
                : "Canvas: Light Mode (Click for Dark)"
            }
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-[#1A1E27] dark:text-slate-200 dark:hover:bg-white/[0.08]"
          >
            {isDarkTheme ? (
              <Sun className="h-3.5 w-3.5 text-amber-400" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-slate-600" />
            )}
          </button>

          <span className="hidden text-xs font-medium text-slate-500 dark:text-slate-400 2xl:inline">
            {statusLabel}
          </span>

          <Link
            href={liveHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3 text-xs font-semibold text-white transition hover:bg-[#324EC2]"
          >
            <span>View Public Site</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      <div className="shrink-0 border-b border-slate-200 bg-white px-3 py-1.5 dark:border-white/[0.08] dark:bg-[#14171D]">
        <ComposableCreditMeterBar
          planTier={planTier}
          creditsUsedThisMonth={creditsUsed}
          freeInitialDraftsUsed={freeDraftsUsed}
        />
      </div>

      {addingPage ? (
        <form
          onSubmit={handleCreatePage}
          className="flex shrink-0 flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2 dark:border-white/[0.08] dark:bg-[#181C24]"
        >
          <label htmlFor="new-composable-page-title" className="text-xs font-semibold">
            New page title:
          </label>
          <input
            id="new-composable-page-title"
            type="text"
            value={newPageTitle}
            onChange={(e) => setNewPageTitle(e.target.value)}
            placeholder="e.g. Pricing or Services"
            className="h-8 w-56 rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 outline-none focus:border-[#3B5BDB] dark:border-white/15 dark:bg-[#0F1116] dark:text-white"
            autoFocus
          />
          <button
            type="submit"
            className="h-8 rounded-lg bg-[#3B5BDB] px-3 text-xs font-semibold text-white hover:bg-[#324EC2]"
          >
            Create Page
          </button>
          <button
            type="button"
            onClick={() => {
              setAddingPage(false);
              setNewPageTitle("");
            }}
            className="h-8 rounded-lg px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-white/10"
          >
            Cancel
          </button>
        </form>
      ) : null}

      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        <ComposableSiteThemeScope
          presetId={themePresetId}
          mode={isDarkTheme ? "dark" : "light"}
          className="min-h-0 min-w-0 flex-1 overflow-hidden"
        >
          <Puck
            key={`${activePage.slug}-${isDarkTheme ? "dark" : "light"}-${themePresetId}-v${editorVersion}`}
            config={composableEditorConfig}
            data={editorData}
            headerTitle={site.name}
            headerPath={`/${activePage.slug === "home" ? "" : activePage.slug}`}
            height="100%"
            iframe={{
              enabled: true,
              syncHostStyles: true,
              waitForStyles: true,
            }}
            onChange={handlePuckChange}
            onPublish={handlePuckPublish}
          />
        </ComposableSiteThemeScope>

        {agentOpen ? (
          <>
            <div className="hidden h-full w-80 shrink-0 lg:block xl:w-[340px]">
              <ComposableAiAgentPanel
                site={site}
                activePageSlug={activePage.slug}
                onApplySite={(nextSite, summary) =>
                  applyExternalSiteUpdate(nextSite, summary, true)
                }
                onPuckUndo={handleStudioUndo}
                canPuckUndo={undoStack.length > 0}
                planTier={planTier}
                creditsUsedThisMonth={creditsUsed}
                onCreditsConsumed={(credits) => handleCreditsConsumed(credits, false)}
                onRequestConfirmation={(req) => setPendingConfirm(req)}
                onClose={() => setAgentOpen(false)}
              />
            </div>

            <div className="fixed inset-y-0 right-0 z-[100] flex w-full max-w-xs shadow-2xl lg:hidden">
              <ComposableAiAgentPanel
                site={site}
                activePageSlug={activePage.slug}
                onApplySite={(nextSite, summary) =>
                  applyExternalSiteUpdate(nextSite, summary, true)
                }
                onPuckUndo={handleStudioUndo}
                canPuckUndo={undoStack.length > 0}
                planTier={planTier}
                creditsUsedThisMonth={creditsUsed}
                onCreditsConsumed={(credits) => handleCreditsConsumed(credits, false)}
                onRequestConfirmation={(req) => setPendingConfirm(req)}
                onClose={() => setAgentOpen(false)}
                className="w-full"
              />
            </div>
          </>
        ) : null}
      </div>

      {/* Integrated V4 Power-Tool Drawers operating directly on the live Puck site */}
      {activeUtilityDrawer === "theme" ? (
        <GlobalThemeFontSwitcherDrawer
          isOpen
          activePresetId={themePresetId}
          activeMode={isDarkTheme ? "dark" : "light"}
          activeFontPairingId={fontPairingId}
          onClose={() => setActiveUtilityDrawer(null)}
          onSelectPreset={handleSelectPreset}
          onSelectMode={handleSetThemeMode}
          onSelectFontPairing={setFontPairingId}
        />
      ) : null}

      {activeUtilityDrawer === "seo" ? (
        <PageSeoOpenGraphDrawer
          isOpen
          siteDomain={`${site.slug}.doitwithai.tools`}
          brandName={site.name}
          pageTitle={activePage.title}
          metadata={activeSeoMetadata}
          pageBlocks={activePage.data.content}
          onClose={() => setActiveUtilityDrawer(null)}
          onChangeMetadata={handleChangeSeoMetadata}
        />
      ) : null}

      {activeUtilityDrawer === "audit" ? (
        <PrePublishSiteAuditorDrawer
          isOpen
          pages={blueprintPages}
          presetId={themePresetId}
          mode={isDarkTheme ? "dark" : "light"}
          onClose={() => setActiveUtilityDrawer(null)}
          onJumpToPage={(pageId) => {
            handleSelectPage(pageId);
            setActiveUtilityDrawer(null);
          }}
        />
      ) : null}

      {activeUtilityDrawer === "export" ? (
        <PortableSiteExporterModal
          isOpen
          pages={blueprintPages}
          activePageId={activePage.slug}
          presetId={themePresetId}
          mode={isDarkTheme ? "dark" : "light"}
          onClose={() => setActiveUtilityDrawer(null)}
        />
      ) : null}

      <ComposablePromptModal
        open={promptModalOpen}
        currentSite={site}
        planTier={planTier}
        creditsUsedThisMonth={creditsUsed}
        freeInitialDraftsUsed={freeDraftsUsed}
        onClose={() => setPromptModalOpen(false)}
        onSiteGenerated={(nextSite, meta) => {
          handleCreditsConsumed(meta.creditsCost, true);
          applyExternalSiteUpdate(nextSite, meta.summary, true);
        }}
        onRequestConfirmation={(req) => setPendingConfirm(req)}
      />

      <ComposableConfirmDebitModal
        open={Boolean(pendingConfirm)}
        title={pendingConfirm?.title}
        message={pendingConfirm?.message || ""}
        creditsRequired={pendingConfirm?.creditsRequired ?? 1}
        onCancel={() => setPendingConfirm(null)}
        onConfirm={() => {
          const run = pendingConfirm?.onConfirm;
          setPendingConfirm(null);
          run?.();
        }}
      />
    </div>
  );
}
