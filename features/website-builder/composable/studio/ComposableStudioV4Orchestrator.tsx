"use client";

import React, {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  ChevronDown,
  Code2,
  Command,
  Globe,
  Layers,
  LayoutGrid,
  Monitor,
  Moon,
  MoreHorizontal,
  Palette,
  Plus,
  Redo2,
  Search,
  ShieldCheck,
  Smartphone,
  Sun,
  Tablet,
  Undo2,
  Wand2,
} from "lucide-react";
import { ComposableSiteThemeScope } from "../theme/ComposableSiteThemeScope";
import type {
  SurfaceVariantV4,
  ThemeModeV4,
} from "../theme/theme-surface-contrast-v4";
import {
  PRO_INDUSTRY_BLUEPRINTS_V4,
  type BlueprintPageSpec,
  type MultiPageIndustryBlueprint,
} from "../blueprints/pro-industry-blueprints-v4";
import { SectionQuickActionsToolbar } from "./SectionQuickActionsToolbar";
import { CURATED_FONT_PAIRINGS_V4 } from "./GlobalThemeFontSwitcherDrawer";
import type { PageSeoMetadataV4 } from "./PageSeoOpenGraphDrawer";
import {
  STUDIO_VIEWPORT_SPECS_V4,
  type StudioViewportBreakpoint,
} from "./ViewportBreakpointBar";
import { runPrePublishSiteAuditV4 } from "./PrePublishSiteAuditorDrawer";
import {
  V4_UNIFIED_BLOCK_REGISTRY,
  renderV4BlockSafe,
} from "../v4-unified-extension";
import { ECOMMERCE_MEDIA_BLOCKS_V5 } from "../blocks/ecommerce-media-blocks";

// Code-split heavy Studio drawers & modals on demand for fast initial load
const ComposableBlueprintPickerModal = lazy(() =>
  import("../blueprints/ComposableBlueprintPickerModal").then((m) => ({
    default: m.ComposableBlueprintPickerModal,
  })),
);
const GlobalThemeFontSwitcherDrawer = lazy(() =>
  import("./GlobalThemeFontSwitcherDrawer").then((m) => ({
    default: m.GlobalThemeFontSwitcherDrawer,
  })),
);
const PageSeoOpenGraphDrawer = lazy(() =>
  import("./PageSeoOpenGraphDrawer").then((m) => ({
    default: m.PageSeoOpenGraphDrawer,
  })),
);
const PrePublishSiteAuditorDrawer = lazy(() =>
  import("./PrePublishSiteAuditorDrawer").then((m) => ({
    default: m.PrePublishSiteAuditorDrawer,
  })),
);
const PortableSiteExporterModal = lazy(() =>
  import("./PortableSiteExporterModal").then((m) => ({
    default: m.PortableSiteExporterModal,
  })),
);
const AiSectionRefinerDrawer = lazy(() =>
  import("./AiSectionRefinerDrawer").then((m) => ({
    default: m.AiSectionRefinerDrawer,
  })),
);

export interface StudioV4DocumentState {
  blueprintId: string;
  siteName: string;
  presetId: string;
  mode: ThemeModeV4;
  fontPairingId: string;
  pages: BlueprintPageSpec[];
  activePageId: string;
}

export interface ComposableStudioV4OrchestratorProps {
  initialBlueprintId?: string;
  initialAssembledSite?: {
    siteName: string;
    presetId: string;
    mode: ThemeModeV4;
    pages: BlueprintPageSpec[];
  };
  onDocumentChange?: (state: StudioV4DocumentState) => void;
  renderExistingBlockFallback?: (
    blockType: string,
    props: Record<string, unknown>,
  ) => React.ReactNode;
}

/**
 * Calm Unified Studio Shell (V5 Phase 2–4):
 * Replaces the noisy 3-row toolbar clutter with a single 52px Linear/Framer-grade
 * top bar, an optional clean Section Layers rail, and lazy-loaded slide-over drawers.
 */
export function ComposableStudioV4Orchestrator({
  initialBlueprintId = "b2b-saas-enterprise-v4",
  initialAssembledSite,
  onDocumentChange,
  renderExistingBlockFallback,
}: ComposableStudioV4OrchestratorProps) {
  const initialBp =
    PRO_INDUSTRY_BLUEPRINTS_V4.find((b) => b.id === initialBlueprintId) ||
    PRO_INDUSTRY_BLUEPRINTS_V4[0];

  const [doc, setDoc] = useState<StudioV4DocumentState>(() => {
    if (initialAssembledSite && initialAssembledSite.pages.length > 0) {
      return {
        blueprintId: "custom-assembled-v5",
        siteName: initialAssembledSite.siteName,
        presetId: initialAssembledSite.presetId,
        mode: initialAssembledSite.mode,
        fontPairingId: CURATED_FONT_PAIRINGS_V4[0].id,
        pages: initialAssembledSite.pages,
        activePageId: initialAssembledSite.pages[0].id,
      };
    }
    return {
      blueprintId: initialBp.id,
      siteName: initialBp.name,
      presetId: initialBp.recommendedPresetId,
      mode: initialBp.defaultMode,
      fontPairingId: CURATED_FONT_PAIRINGS_V4[0].id,
      pages: initialBp.pages,
      activePageId: initialBp.pages[0].id,
    };
  });

  const [pastStack, setPastStack] = useState<StudioV4DocumentState[]>([]);
  const [futureStack, setFutureStack] = useState<StudioV4DocumentState[]>([]);

  const commitDocUpdate = useCallback(
    (updater: (prev: StudioV4DocumentState) => StudioV4DocumentState) => {
      setDoc((prev) => {
        const next = updater(prev);
        setPastStack((p) => [prev, ...p.slice(0, 29)]);
        setFutureStack([]);
        if (onDocumentChange) onDocumentChange(next);
        return next;
      });
    },
    [onDocumentChange],
  );

  const handleUndo = useCallback(() => {
    if (pastStack.length === 0) return;
    const previous = pastStack[0];
    setPastStack((p) => p.slice(1));
    setFutureStack((f) => [doc, ...f.slice(0, 29)]);
    setDoc(previous);
  }, [pastStack, doc]);

  const handleRedo = useCallback(() => {
    if (futureStack.length === 0) return;
    const nextState = futureStack[0];
    setFutureStack((f) => f.slice(1));
    setPastStack((p) => [doc, ...p.slice(0, 29)]);
    setDoc(nextState);
  }, [futureStack, doc]);

  const [viewport, setViewport] = useState<StudioViewportBreakpoint>("desktop");
  const [selectedBlockIndex, setSelectedBlockIndex] = useState<number>(0);
  const [showLayersRail, setShowLayersRail] = useState<boolean>(true);
  const [isPageMenuOpen, setPageMenuOpen] = useState(false);
  const [isMoreMenuOpen, setMoreMenuOpen] = useState(false);

  // Lazy-loaded drawers & modals
  const [isBlueprintModalOpen, setBlueprintModalOpen] = useState(false);
  const [isThemeDrawerOpen, setThemeDrawerOpen] = useState(false);
  const [isSeoDrawerOpen, setSeoDrawerOpen] = useState(false);
  const [isAuditorDrawerOpen, setAuditorDrawerOpen] = useState(false);
  const [isExporterModalOpen, setExporterModalOpen] = useState(false);
  const [isAiRefinerOpen, setAiRefinerOpen] = useState(false);
  const [isCommandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const isCmdOrCtrl = e.metaKey || e.ctrlKey;
      if (isCmdOrCtrl && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandPaletteOpen((open) => !open);
      } else if (isCmdOrCtrl && e.shiftKey && e.key.toLowerCase() === "z") {
        e.preventDefault();
        handleRedo();
      } else if (isCmdOrCtrl && !e.shiftKey && e.key.toLowerCase() === "z") {
        e.preventDefault();
        handleUndo();
      } else if (e.key === "Escape") {
        setPageMenuOpen(false);
        setMoreMenuOpen(false);
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo, handleRedo]);

  const activePage = useMemo(
    () => doc.pages.find((p) => p.id === doc.activePageId) || doc.pages[0],
    [doc.pages, doc.activePageId],
  );

  const selectedBlock =
    activePage?.blocks[selectedBlockIndex] || activePage?.blocks[0];

  const liveAuditReport = useMemo(
    () => runPrePublishSiteAuditV4(doc.pages, doc.presetId, doc.mode),
    [doc.pages, doc.presetId, doc.mode],
  );

  const activeFont = useMemo(
    () =>
      CURATED_FONT_PAIRINGS_V4.find((f) => f.id === doc.fontPairingId) ||
      CURATED_FONT_PAIRINGS_V4[0],
    [doc.fontPairingId],
  );

  const updateActivePageBlocks = (
    blockUpdater: (
      blocks: BlueprintPageSpec["blocks"],
    ) => BlueprintPageSpec["blocks"],
  ) => {
    commitDocUpdate((prev) => ({
      ...prev,
      pages: prev.pages.map((p) =>
        p.id === activePage.id ? { ...p, blocks: blockUpdater(p.blocks) } : p,
      ),
    }));
  };

  const handleMoveUp = (idx: number) => {
    if (idx <= 0) return;
    updateActivePageBlocks((blocks) => {
      const copy = [...blocks];
      [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
      return copy;
    });
    setSelectedBlockIndex(idx - 1);
  };

  const handleMoveDown = (idx: number) => {
    if (!activePage || idx >= activePage.blocks.length - 1) return;
    updateActivePageBlocks((blocks) => {
      const copy = [...blocks];
      [copy[idx + 1], copy[idx]] = [copy[idx], copy[idx + 1]];
      return copy;
    });
    setSelectedBlockIndex(idx + 1);
  };

  const handleDuplicateSection = (idx: number) => {
    updateActivePageBlocks((blocks) => {
      const source = blocks[idx];
      if (!source) return blocks;
      const cloned = {
        id: `${source.id}-clone-${Date.now().toString(36)}`,
        type: source.type,
        props: { ...source.props },
      };
      const copy = [...blocks];
      copy.splice(idx + 1, 0, cloned);
      return copy;
    });
  };

  const handleChangeSectionSurface = (
    idx: number,
    nextSurface: SurfaceVariantV4,
  ) => {
    updateActivePageBlocks((blocks) =>
      blocks.map((b, i) =>
        i === idx ? { ...b, props: { ...b.props, surface: nextSurface } } : b,
      ),
    );
  };

  const handleDeleteSection = (idx: number) => {
    updateActivePageBlocks((blocks) => blocks.filter((_, i) => i !== idx));
    setSelectedBlockIndex(Math.max(0, idx - 1));
  };

  const handleAddBlankPage = () => {
    const n = doc.pages.length + 1;
    const newPage: BlueprintPageSpec = {
      id: `page-${Date.now().toString(36)}`,
      slug: `/page-${n}`,
      title: `Page ${n}`,
      navLabel: `Page ${n}`,
      seoTitle: `${doc.siteName} — Page ${n}`,
      seoDescription: `Custom page ${n} for ${doc.siteName}.`,
      surfaceCadenceSummary: "Crisp light hero → structured content bands",
      blocks: [
        {
          id: `hero-${Date.now().toString(36)}`,
          type: "SplitHeroFeature",
          props: {
            eyebrow: "NEW PAGE",
            heading: `New Page ${n}`,
            subheading: "Click Refine with AI or add sections to build out this page.",
          },
        },
      ],
    };
    commitDocUpdate((prev) => ({
      ...prev,
      pages: [...prev.pages, newPage],
      activePageId: newPage.id,
    }));
    setSelectedBlockIndex(0);
    setPageMenuOpen(false);
  };

  const quickCommands = useMemo(
    () => [
      {
        id: "cmd-bp",
        label: "Switch Industry Blueprint",
        run: () => setBlueprintModalOpen(true),
      },
      {
        id: "cmd-theme",
        label: "Open Theme & Brand Palette",
        run: () => setThemeDrawerOpen(true),
      },
      {
        id: "cmd-mode",
        label: `Switch Canvas to ${doc.mode === "dark" ? "Light" : "Dark"} Mode`,
        run: () =>
          commitDocUpdate((prev) => ({
            ...prev,
            mode: prev.mode === "dark" ? "light" : "dark",
          })),
      },
      {
        id: "cmd-seo",
        label: "Edit Page SEO & OpenGraph",
        run: () => setSeoDrawerOpen(true),
      },
      {
        id: "cmd-audit",
        label: `View Site Audit (${liveAuditReport.score}/100)`,
        run: () => setAuditorDrawerOpen(true),
      },
      {
        id: "cmd-ai",
        label: "Refine Selected Section with AI",
        run: () => setAiRefinerOpen(true),
      },
      {
        id: "cmd-export",
        label: "Export Portable Site Code",
        run: () => setExporterModalOpen(true),
      },
    ],
    [doc.mode, liveAuditReport.score, commitDocUpdate],
  );

  const filteredCommands = useMemo(() => {
    const q = commandQuery.trim().toLowerCase();
    if (!q) return quickCommands;
    return quickCommands.filter((c) => c.label.toLowerCase().includes(q));
  }, [commandQuery, quickCommands]);

  return (
    <div
      data-testid="calm-unified-studio-shell"
      className="flex h-full min-h-[680px] flex-col bg-[#0B0E14] text-slate-100"
    >
      {/* Single Calm 52px Top Bar (replaces 3 stacked cluttered toolbars) */}
      <header className="relative z-40 flex h-[52px] shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] bg-[#10141D] px-3.5">
        {/* Left: Layers toggle + Page Switcher dropdown + Undo/Redo */}
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setShowLayersRail((v) => !v)}
            title="Toggle section outline"
            aria-pressed={showLayersRail}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border text-xs transition ${
              showLayersRail
                ? "border-sky-500/40 bg-sky-500/15 text-sky-300"
                : "border-white/10 text-slate-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setPageMenuOpen((v) => !v);
                setMoreMenuOpen(false);
              }}
              className="inline-flex h-8 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 text-xs font-semibold text-white transition hover:bg-white/[0.07]"
            >
              <span className="max-w-[140px] truncate">{doc.siteName}</span>
              <span className="text-slate-500">/</span>
              <span className="font-mono text-[11px] text-sky-300">
                {activePage?.navLabel || "Home"}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>

            {isPageMenuOpen ? (
              <div className="absolute left-0 top-10 z-50 w-60 rounded-xl border border-white/12 bg-[#141923] p-1.5 shadow-2xl">
                <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Pages ({doc.pages.length})
                </div>
                {doc.pages.map((p) => {
                  const active = p.id === doc.activePageId;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        commitDocUpdate((prev) => ({
                          ...prev,
                          activePageId: p.id,
                        }));
                        setSelectedBlockIndex(0);
                        setPageMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                        active
                          ? "bg-sky-500/15 font-semibold text-sky-200"
                          : "text-slate-300 hover:bg-white/5"
                      }`}
                    >
                      <span className="truncate">{p.navLabel}</span>
                      <span className="font-mono text-[10px] text-slate-500">
                        {p.slug}
                      </span>
                    </button>
                  );
                })}
                <div className="mt-1 border-t border-white/10 pt-1">
                  <button
                    type="button"
                    onClick={handleAddBlankPage}
                    className="flex w-full items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/10"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add New Page</span>
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          <div className="hidden items-center gap-0.5 border-l border-white/10 pl-2 sm:flex">
            <button
              type="button"
              onClick={handleUndo}
              disabled={pastStack.length === 0}
              title="Undo (Ctrl+Z)"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition hover:bg-white/5 hover:text-white disabled:opacity-30"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={futureStack.length === 0}
              title="Redo (Ctrl+Shift+Z)"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition hover:bg-white/5 hover:text-white disabled:opacity-30"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Center: Clean Viewport Switcher (Desktop / Tablet / Mobile) + Canvas Light/Dark */}
        <div className="flex items-center gap-1.5">
          <div
            role="group"
            aria-label="Viewport size"
            className="inline-flex items-center rounded-lg border border-white/10 bg-[#0B0E14] p-0.5"
          >
            {(
              [
                { id: "desktop", label: "Desktop", Icon: Monitor },
                { id: "tablet", label: "Tablet", Icon: Tablet },
                { id: "mobile", label: "Mobile", Icon: Smartphone },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = viewport === id;
              return (
                <button
                  key={id}
                  type="button"
                  title={`${label} (${STUDIO_VIEWPORT_SPECS_V4[id].cssWidth})`}
                  aria-pressed={active}
                  onClick={() => setViewport(id)}
                  className={`inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-semibold transition ${
                    active
                      ? "bg-[#3B5BDB] text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">{label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() =>
              commitDocUpdate((prev) => ({
                ...prev,
                mode: prev.mode === "dark" ? "light" : "dark",
              }))
            }
            title="Toggle Canvas Light / Dark Mode"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 text-[11px] font-semibold text-slate-200 transition hover:bg-white/[0.08]"
          >
            {doc.mode === "dark" ? (
              <Moon className="h-3.5 w-3.5 text-sky-400" />
            ) : (
              <Sun className="h-3.5 w-3.5 text-amber-400" />
            )}
            <span className="hidden sm:inline">
              {doc.mode === "dark" ? "Dark" : "Light"}
            </span>
          </button>
        </div>

        {/* Right: Calm 4-button action group (Theme, AI Refine, More menu, Export) */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setThemeDrawerOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/[0.08]"
          >
            <Palette className="h-3.5 w-3.5 text-sky-400" />
            <span className="hidden lg:inline">Theme</span>
          </button>

          <button
            type="button"
            onClick={() => setAiRefinerOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-sky-500/30 bg-sky-500/12 px-2.5 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/20"
          >
            <Wand2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">AI Refine</span>
          </button>

          <div className="relative">
            <button
              type="button"
              aria-label="More studio tools"
              onClick={() => {
                setMoreMenuOpen((v) => !v);
                setPageMenuOpen(false);
              }}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-300 transition hover:bg-white/[0.08] hover:text-white"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>

            {isMoreMenuOpen ? (
              <div className="absolute right-0 top-10 z-50 w-56 rounded-xl border border-white/12 bg-[#141923] p-1.5 shadow-2xl">
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    setBlueprintModalOpen(true);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-slate-200 hover:bg-white/5"
                >
                  <LayoutGrid className="h-3.5 w-3.5 text-sky-400" />
                  <span>Switch Blueprint</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    setSeoDrawerOpen(true);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-slate-200 hover:bg-white/5"
                >
                  <Globe className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Page SEO &amp; OpenGraph</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    setAuditorDrawerOpen(true);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs text-slate-200 hover:bg-white/5"
                >
                  <span className="inline-flex items-center gap-2">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Site Audit</span>
                  </span>
                  <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                    {liveAuditReport.score}/100
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    setCommandPaletteOpen(true);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs text-slate-200 hover:bg-white/5"
                >
                  <span className="inline-flex items-center gap-2">
                    <Command className="h-3.5 w-3.5 text-slate-400" />
                    <span>Command Palette</span>
                  </span>
                  <span className="font-mono text-[10px] text-slate-500">⌘K</span>
                </button>
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => setExporterModalOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3 text-xs font-bold text-white transition hover:bg-[#324EC2]"
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>Export</span>
          </button>
        </div>
      </header>

      {/* Main Workspace: Optional Clean Section Rail + Centered Live Responsive Canvas */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {showLayersRail ? (
          <aside className="hidden w-56 shrink-0 flex-col border-r border-white/[0.07] bg-[#0F131C] p-3 lg:flex">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Sections ({activePage?.blocks.length || 0})
              </span>
              <button
                type="button"
                onClick={() => setBlueprintModalOpen(true)}
                className="text-[10px] font-semibold text-sky-400 hover:underline"
              >
                Blueprints
              </button>
            </div>
            <div className="flex-1 space-y-1 overflow-y-auto pr-1">
              {activePage?.blocks.map((block, idx) => {
                const active = idx === selectedBlockIndex;
                return (
                  <button
                    key={block.id}
                    type="button"
                    onClick={() => setSelectedBlockIndex(idx)}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition ${
                      active
                        ? "bg-[#3B5BDB]/20 font-semibold text-white ring-1 ring-[#3B5BDB]/50"
                        : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                    }`}
                  >
                    <span className="truncate">{block.type}</span>
                    <span className="font-mono text-[10px] opacity-60">
                      0{idx + 1}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>
        ) : null}

        <main className="flex flex-1 justify-center overflow-y-auto bg-[#080B10] p-4 md:p-6">
          <div
            className="h-fit overflow-hidden rounded-xl border border-white/10 shadow-2xl transition-all duration-200"
            style={{
              width: STUDIO_VIEWPORT_SPECS_V4[viewport].cssWidth,
              maxWidth: "100%",
              fontFamily: activeFont.bodyFont,
            }}
          >
            <ComposableSiteThemeScope presetId={doc.presetId} mode={doc.mode}>
              {activePage?.blocks.map((block, idx) => {
                const hasV4Block = block.type in V4_UNIFIED_BLOCK_REGISTRY;
                const V5EcomComponent = (
                  ECOMMERCE_MEDIA_BLOCKS_V5 as Record<
                    string,
                    React.ComponentType<Record<string, unknown>> | undefined
                  >
                )[block.type];
                const isSelected = idx === selectedBlockIndex;
                const currentSurf =
                  (block.props?.surface as SurfaceVariantV4) || "crisp-light";

                return (
                  <div
                    key={block.id}
                    onClick={() => setSelectedBlockIndex(idx)}
                    className={`group relative transition ${
                      isSelected ? "ring-2 ring-sky-500/70 ring-inset" : ""
                    }`}
                  >
                    <div
                      className={`sticky top-2 z-30 flex justify-end px-3 pt-1.5 transition-opacity ${
                        isSelected
                          ? "opacity-100"
                          : "pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100"
                      }`}
                    >
                      <SectionQuickActionsToolbar
                        blockId={block.id}
                        blockType={block.type}
                        index={idx}
                        totalBlocks={activePage.blocks.length}
                        currentSurface={currentSurf}
                        onMoveUp={handleMoveUp}
                        onMoveDown={handleMoveDown}
                        onDuplicate={handleDuplicateSection}
                        onChangeSurface={handleChangeSectionSurface}
                        onDelete={handleDeleteSection}
                      />
                    </div>

                    {V5EcomComponent ? (
                      <V5EcomComponent
                        {...block.props}
                        themePresetId={doc.presetId}
                        themeMode={doc.mode}
                      />
                    ) : hasV4Block ? (
                      renderV4BlockSafe(block.type, {
                        ...block.props,
                        themePresetId: doc.presetId,
                        themeMode: doc.mode,
                      })
                    ) : renderExistingBlockFallback ? (
                      renderExistingBlockFallback(block.type, {
                        ...block.props,
                        themePresetId: doc.presetId,
                        themeMode: doc.mode,
                      })
                    ) : (
                      <section className="mx-auto max-w-5xl px-6 py-14">
                        <div className="rounded-2xl border border-slate-500/20 p-6">
                          <span className="font-mono text-xs text-sky-400">
                            {block.type}
                          </span>
                          <h3 className="mt-1 text-xl font-bold">
                            {String(block.props?.heading || block.type)}
                          </h3>
                          {typeof block.props?.subheading === "string" && (
                            <p className="mt-2 text-sm opacity-80">
                              {block.props.subheading}
                            </p>
                          )}
                        </div>
                      </section>
                    )}
                  </div>
                );
              })}
            </ComposableSiteThemeScope>
          </div>
        </main>
      </div>

      {/* Cmd+K Quick Command Palette */}
      {isCommandPaletteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/75 p-4 pt-24 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Quick command palette"
        >
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
            <div className="flex items-center gap-2 border-b border-slate-800 px-4 py-3">
              <Search className="h-4 w-4 text-sky-400" />
              <input
                type="search"
                autoFocus
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
                placeholder="Type an action (theme, blueprint, SEO, audit, export)..."
                className="w-full bg-transparent text-xs text-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCommandPaletteOpen(false)}
                className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300"
              >
                ESC
              </button>
            </div>
            <div className="max-h-72 divide-y divide-slate-800/60 overflow-y-auto p-2">
              {filteredCommands.map((cmd) => (
                <button
                  key={cmd.id}
                  type="button"
                  onClick={() => {
                    setCommandPaletteOpen(false);
                    setCommandQuery("");
                    cmd.run();
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs text-slate-200 transition hover:bg-sky-500/15 hover:text-sky-200"
                >
                  <span>{cmd.label}</span>
                  <span className="font-mono text-[10px] text-slate-500">
                    Run
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Lazy-Loaded Studio Slide-Over Drawers & Modals */}
      <Suspense fallback={null}>
        {isBlueprintModalOpen && (
          <ComposableBlueprintPickerModal
            isOpen={isBlueprintModalOpen}
            activeBlueprintId={doc.blueprintId}
            onClose={() => setBlueprintModalOpen(false)}
            onSelectBlueprint={(bp: MultiPageIndustryBlueprint) =>
              commitDocUpdate((prev) => ({
                ...prev,
                blueprintId: bp.id,
                siteName: bp.name,
                presetId: bp.recommendedPresetId,
                mode: bp.defaultMode,
                pages: bp.pages,
                activePageId: bp.pages[0].id,
              }))
            }
          />
        )}

        {isThemeDrawerOpen && (
          <GlobalThemeFontSwitcherDrawer
            isOpen={isThemeDrawerOpen}
            activePresetId={doc.presetId}
            activeMode={doc.mode}
            activeFontPairingId={doc.fontPairingId}
            onClose={() => setThemeDrawerOpen(false)}
            onSelectPreset={(presetId) =>
              commitDocUpdate((prev) => ({ ...prev, presetId }))
            }
            onSelectMode={(mode) =>
              commitDocUpdate((prev) => ({ ...prev, mode }))
            }
            onSelectFontPairing={(fontPairingId) =>
              commitDocUpdate((prev) => ({ ...prev, fontPairingId }))
            }
          />
        )}

        {isSeoDrawerOpen && activePage && (
          <PageSeoOpenGraphDrawer
            isOpen={isSeoDrawerOpen}
            brandName={doc.siteName}
            pageTitle={activePage.title}
            metadata={{
              title: activePage.seoTitle,
              description: activePage.seoDescription,
              slug: activePage.slug,
              ogImageUrl: "/og/default-1200x630.png",
            }}
            pageBlocks={activePage.blocks}
            onClose={() => setSeoDrawerOpen(false)}
            onChangeMetadata={(meta: PageSeoMetadataV4) =>
              commitDocUpdate((prev) => ({
                ...prev,
                pages: prev.pages.map((p) =>
                  p.id === activePage.id
                    ? {
                        ...p,
                        seoTitle: meta.title,
                        seoDescription: meta.description,
                        slug: meta.slug,
                      }
                    : p,
                ),
              }))
            }
          />
        )}

        {isAuditorDrawerOpen && (
          <PrePublishSiteAuditorDrawer
            isOpen={isAuditorDrawerOpen}
            pages={doc.pages}
            presetId={doc.presetId}
            mode={doc.mode}
            onClose={() => setAuditorDrawerOpen(false)}
            onJumpToPage={(pageId) =>
              commitDocUpdate((prev) => ({ ...prev, activePageId: pageId }))
            }
          />
        )}

        {isExporterModalOpen && (
          <PortableSiteExporterModal
            isOpen={isExporterModalOpen}
            pages={doc.pages}
            activePageId={doc.activePageId}
            presetId={doc.presetId}
            mode={doc.mode}
            onClose={() => setExporterModalOpen(false)}
          />
        )}

        {isAiRefinerOpen && selectedBlock && (
          <AiSectionRefinerDrawer
            isOpen={isAiRefinerOpen}
            blockId={selectedBlock.id}
            blockType={selectedBlock.type}
            currentProps={selectedBlock.props}
            onClose={() => setAiRefinerOpen(false)}
            onApplyProps={(targetBlockId, nextProps) =>
              updateActivePageBlocks((blocks) =>
                blocks.map((b) =>
                  b.id === targetBlockId ? { ...b, props: nextProps } : b,
                ),
              )
            }
          />
        )}
      </Suspense>
    </div>
  );
}
