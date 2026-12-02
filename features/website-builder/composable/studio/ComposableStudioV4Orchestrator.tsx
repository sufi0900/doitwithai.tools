"use client";

import React, { useState, useEffect, useMemo, useCallback, Suspense, lazy } from "react";
import {
  LayoutGrid,
  Palette,
  Globe,
  ShieldCheck,
  Code2,
  Wand2,
  Undo2,
  Redo2,
  Command,
  Search
} from "lucide-react";
import { ComposableSiteThemeScope } from "../theme/ComposableSiteThemeScope";
import type {
  SurfaceVariantV4,
  ThemeModeV4
} from "../theme/theme-surface-contrast-v4";
import {
  PRO_INDUSTRY_BLUEPRINTS_V4,
  type MultiPageIndustryBlueprint,
  type BlueprintPageSpec
} from "../blueprints/pro-industry-blueprints-v4";
import { SectionQuickActionsToolbar } from "./SectionQuickActionsToolbar";
import { CURATED_FONT_PAIRINGS_V4 } from "./GlobalThemeFontSwitcherDrawer";
import type { PageSeoMetadataV4 } from "./PageSeoOpenGraphDrawer";
import {
  ViewportBreakpointBar,
  STUDIO_VIEWPORT_SPECS_V4,
  type StudioViewportBreakpoint
} from "./ViewportBreakpointBar";
import { MultiPageRouteManagerBar } from "./MultiPageRouteManagerBar";
import { runPrePublishSiteAuditV4 } from "./PrePublishSiteAuditorDrawer";
import {
  V4_UNIFIED_BLOCK_REGISTRY,
  renderV4BlockSafe
} from "../v4-unified-extension";

// Code-split heavy Studio drawers & modals on demand to prevent client bundle bloat & initial lag
const ComposableBlueprintPickerModal = lazy(() =>
  import("../blueprints/ComposableBlueprintPickerModal").then((m) => ({
    default: m.ComposableBlueprintPickerModal
  }))
);
const GlobalThemeFontSwitcherDrawer = lazy(() =>
  import("./GlobalThemeFontSwitcherDrawer").then((m) => ({
    default: m.GlobalThemeFontSwitcherDrawer
  }))
);
const PageSeoOpenGraphDrawer = lazy(() =>
  import("./PageSeoOpenGraphDrawer").then((m) => ({
    default: m.PageSeoOpenGraphDrawer
  }))
);
const PrePublishSiteAuditorDrawer = lazy(() =>
  import("./PrePublishSiteAuditorDrawer").then((m) => ({
    default: m.PrePublishSiteAuditorDrawer
  }))
);
const PortableSiteExporterModal = lazy(() =>
  import("./PortableSiteExporterModal").then((m) => ({
    default: m.PortableSiteExporterModal
  }))
);
const AiSectionRefinerDrawer = lazy(() =>
  import("./AiSectionRefinerDrawer").then((m) => ({
    default: m.AiSectionRefinerDrawer
  }))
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
  onDocumentChange?: (state: StudioV4DocumentState) => void;
  renderExistingBlockFallback?: (
    blockType: string,
    props: Record<string, unknown>
  ) => React.ReactNode;
}

export function ComposableStudioV4Orchestrator({
  initialBlueprintId = "b2b-saas-enterprise-v4",
  onDocumentChange,
  renderExistingBlockFallback
}: ComposableStudioV4OrchestratorProps) {
  const initialBp =
    PRO_INDUSTRY_BLUEPRINTS_V4.find((b) => b.id === initialBlueprintId) ||
    PRO_INDUSTRY_BLUEPRINTS_V4[0];

  const [doc, setDoc] = useState<StudioV4DocumentState>({
    blueprintId: initialBp.id,
    siteName: initialBp.name,
    presetId: initialBp.recommendedPresetId,
    mode: initialBp.defaultMode,
    fontPairingId: CURATED_FONT_PAIRINGS_V4[0].id,
    pages: initialBp.pages,
    activePageId: initialBp.pages[0].id
  });

  // 30-step immutable Undo / Redo history stack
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
    [onDocumentChange]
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

  // Viewport & zoom state
  const [viewport, setViewport] = useState<StudioViewportBreakpoint>("desktop");
  const [canvasZoom, setCanvasZoom] = useState<100 | 85 | 75>(100);
  const [selectedBlockIndex, setSelectedBlockIndex] = useState<number>(0);

  // Drawers & Modals state
  const [isBlueprintModalOpen, setBlueprintModalOpen] = useState(false);
  const [isThemeDrawerOpen, setThemeDrawerOpen] = useState(false);
  const [isSeoDrawerOpen, setSeoDrawerOpen] = useState(false);
  const [isAuditorDrawerOpen, setAuditorDrawerOpen] = useState(false);
  const [isExporterModalOpen, setExporterModalOpen] = useState(false);
  const [isAiRefinerOpen, setAiRefinerOpen] = useState(false);
  const [isCommandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");

  // Keyboard shortcuts: Cmd/Ctrl+K (Command Bar), Cmd/Ctrl+Z (Undo), Cmd/Ctrl+Shift+Z (Redo)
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
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo, handleRedo]);

  const activePage = useMemo(
    () => doc.pages.find((p) => p.id === doc.activePageId) || doc.pages[0],
    [doc.pages, doc.activePageId]
  );

  const selectedBlock =
    activePage?.blocks[selectedBlockIndex] || activePage?.blocks[0];

  const liveAuditReport = useMemo(
    () => runPrePublishSiteAuditV4(doc.pages, doc.presetId, doc.mode),
    [doc.pages, doc.presetId, doc.mode]
  );

  // Section manipulation handlers
  const updateActivePageBlocks = (
    blockUpdater: (
      blocks: BlueprintPageSpec["blocks"]
    ) => BlueprintPageSpec["blocks"]
  ) => {
    commitDocUpdate((prev) => ({
      ...prev,
      pages: prev.pages.map((p) =>
        p.id === activePage.id ? { ...p, blocks: blockUpdater(p.blocks) } : p
      )
    }));
  };

  const handleMoveUp = (idx: number) => {
    if (idx <= 0) return;
    updateActivePageBlocks((blocks) => {
      const copy = [...blocks];
      const temp = copy[idx - 1];
      copy[idx - 1] = copy[idx];
      copy[idx] = temp;
      return copy;
    });
    setSelectedBlockIndex(idx - 1);
  };

  const handleMoveDown = (idx: number) => {
    if (!activePage || idx >= activePage.blocks.length - 1) return;
    updateActivePageBlocks((blocks) => {
      const copy = [...blocks];
      const temp = copy[idx + 1];
      copy[idx + 1] = copy[idx];
      copy[idx] = temp;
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
        props: { ...source.props }
      };
      const copy = [...blocks];
      copy.splice(idx + 1, 0, cloned);
      return copy;
    });
  };

  const handleChangeSectionSurface = (
    idx: number,
    nextSurface: SurfaceVariantV4
  ) => {
    updateActivePageBlocks((blocks) =>
      blocks.map((b, i) =>
        i === idx ? { ...b, props: { ...b.props, surface: nextSurface } } : b
      )
    );
  };

  const handleDeleteSection = (idx: number) => {
    updateActivePageBlocks((blocks) => blocks.filter((_, i) => i !== idx));
    setSelectedBlockIndex(0);
  };

  const commandActions = [
    {
      id: "cmd-blueprints",
      label: "Switch Multi-Page Industry Blueprint (5 Blueprints)",
      run: () => setBlueprintModalOpen(true)
    },
    {
      id: "cmd-theme",
      label: "Open Global Theme, Light/Dark Mode & Typography Drawer",
      run: () => setThemeDrawerOpen(true)
    },
    {
      id: "cmd-seo",
      label: "Inspect Page SEO, SERP Width & 1200×630 OpenGraph Card",
      run: () => setSeoDrawerOpen(true)
    },
    {
      id: "cmd-ai-refiner",
      label: "Open Section Brand-Voice Copy & Surface Refiner",
      run: () => setAiRefinerOpen(true)
    },
    {
      id: "cmd-audit",
      label: `Run Pre-Publish Site Audit (Current Score: ${liveAuditReport.score}/100)`,
      run: () => setAuditorDrawerOpen(true)
    },
    {
      id: "cmd-export",
      label: "Export Portable Next.js TSX, Semantic HTML5, or JSON AST",
      run: () => setExporterModalOpen(true)
    },
    {
      id: "cmd-toggle-mode",
      label: `Toggle Site Canvas Mode (Currently ${doc.mode.toUpperCase()})`,
      run: () =>
        commitDocUpdate((prev) => ({
          ...prev,
          mode: prev.mode === "dark" ? "light" : "dark"
        }))
    }
  ];

  const filteredCommands = commandActions.filter((c) =>
    c.label.toLowerCase().includes(commandQuery.trim().toLowerCase())
  );

  const activeFont =
    CURATED_FONT_PAIRINGS_V4.find((f) => f.id === doc.fontPairingId) ||
    CURATED_FONT_PAIRINGS_V4[0];

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      {/* Row 1: Unified Studio V4 Top Action & Command Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-2.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setBlueprintModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Blueprints</span>
          </button>

          <div>
            <div className="text-xs font-bold text-white">{doc.siteName}</div>
            <div className="text-[10px] text-slate-400">
              Preset: {doc.presetId} · {doc.pages.length} Pages
            </div>
          </div>

          {/* Undo / Redo Buttons */}
          <div className="ml-2 flex items-center gap-1 border-l border-slate-800 pl-3">
            <button
              type="button"
              disabled={pastStack.length === 0}
              onClick={handleUndo}
              className="rounded-lg border border-slate-800 bg-slate-950 p-1.5 text-slate-300 hover:text-white disabled:opacity-35"
              title="Undo (Ctrl+Z / Cmd+Z)"
              aria-label="Undo"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={futureStack.length === 0}
              onClick={handleRedo}
              className="rounded-lg border border-slate-800 bg-slate-950 p-1.5 text-slate-300 hover:text-white disabled:opacity-35"
              title="Redo (Ctrl+Shift+Z / Cmd+Shift+Z)"
              aria-label="Redo"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Center: Cmd+K Quick Command Trigger */}
        <button
          type="button"
          onClick={() => setCommandPaletteOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-1.5 text-xs text-slate-400 transition hover:border-slate-700 hover:text-white"
        >
          <Command className="h-3.5 w-3.5 text-emerald-400" />
          <span>Quick Command Palette...</span>
          <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
            ⌘K
          </kbd>
        </button>

        {/* Right: Studio V4 Inspectors & Export */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setThemeDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-700"
          >
            <Palette className="h-3.5 w-3.5 text-emerald-400" />
            <span>Theme & Fonts</span>
          </button>

          <button
            type="button"
            onClick={() => setSeoDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-700"
          >
            <Globe className="h-3.5 w-3.5 text-emerald-400" />
            <span>Page SEO & OG</span>
          </button>

          <button
            type="button"
            onClick={() => setAiRefinerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-700"
          >
            <Wand2 className="h-3.5 w-3.5 text-emerald-400" />
            <span>Refine Section</span>
          </button>

          <button
            type="button"
            onClick={() => setAuditorDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Audit ({liveAuditReport.score}/100)</span>
          </button>

          <button
            type="button"
            onClick={() => setExporterModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 shadow-sm hover:bg-emerald-400"
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>Export Code</span>
          </button>
        </div>
      </header>

      {/* Row 2: Multi-Page Route Manager + Responsive Viewport Switcher */}
      <div className="space-y-2 border-b border-slate-800/80 bg-slate-950 px-4 py-2.5">
        <MultiPageRouteManagerBar
          pages={doc.pages}
          activePageId={doc.activePageId}
          onSelectPage={(pageId) => {
            commitDocUpdate((prev) => ({ ...prev, activePageId: pageId }));
            setSelectedBlockIndex(0);
          }}
          onCreatePage={(newPage) =>
            commitDocUpdate((prev) => ({
              ...prev,
              pages: [...prev.pages, newPage],
              activePageId: newPage.id
            }))
          }
          onDuplicatePage={(sourceId) => {
            const src = doc.pages.find((p) => p.id === sourceId);
            if (!src) return;
            const clonedSlug = `${src.slug === "/" ? "/home" : src.slug}-copy`;
            const clonedPage: BlueprintPageSpec = {
              ...src,
              id: `${src.id}-copy-${Date.now().toString(36)}`,
              slug: clonedSlug,
              title: `${src.title} (Copy)`,
              navLabel: `${src.navLabel} Copy`,
              blocks: src.blocks.map((b) => ({
                ...b,
                id: `${b.id}-copy-${Date.now().toString(36)}`,
                props: { ...b.props }
              }))
            };
            commitDocUpdate((prev) => ({
              ...prev,
              pages: [...prev.pages, clonedPage],
              activePageId: clonedPage.id
            }));
          }}
          onDeletePage={(pageId) => {
            commitDocUpdate((prev) => {
              const remaining = prev.pages.filter((p) => p.id !== pageId);
              return {
                ...prev,
                pages: remaining,
                activePageId: remaining[0]?.id || prev.activePageId
              };
            });
          }}
        />

        <ViewportBreakpointBar
          activeViewport={viewport}
          canvasZoom={canvasZoom}
          siteThemeMode={doc.mode}
          onSelectViewport={setViewport}
          onSelectZoom={setCanvasZoom}
          onToggleSiteThemeMode={(nextMode) =>
            commitDocUpdate((prev) => ({ ...prev, mode: nextMode }))
          }
        />
      </div>

      {/* Main Responsive Scoped Website Canvas */}
      <main className="flex flex-1 justify-center overflow-y-auto bg-slate-950/90 p-4 md:p-8">
        <div
          className="transition-all duration-200"
          style={{
            width: STUDIO_VIEWPORT_SPECS_V4[viewport].cssWidth,
            maxWidth: "100%",
            transform: canvasZoom !== 100 ? `scale(${canvasZoom / 100})` : undefined,
            transformOrigin: "top center",
            fontFamily: activeFont.bodyFont
          }}
        >
          <ComposableSiteThemeScope presetId={doc.presetId} mode={doc.mode}>
            {activePage?.blocks.map((block, idx) => {
              const hasV4Block = block.type in V4_UNIFIED_BLOCK_REGISTRY;
              const isSelected = idx === selectedBlockIndex;
              const currentSurf = (block.props?.surface as SurfaceVariantV4) || "crisp-light";

              return (
                <div
                  key={block.id}
                  onClick={() => setSelectedBlockIndex(idx)}
                  className={`group relative transition ${
                    isSelected ? "ring-2 ring-emerald-500/80 ring-inset" : ""
                  }`}
                >
                  {/* Floating On-Canvas Section Quick-Actions Toolbar */}
                  <div
                    className={`sticky top-3 z-30 flex justify-end px-4 pt-2 transition-opacity ${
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

                  {/* Render V4 Block safely (handles both Puck { render } descriptors and React.FC) */}
                  {hasV4Block ? (
                    renderV4BlockSafe(block.type, {
                      ...block.props,
                      themePresetId: doc.presetId,
                      themeMode: doc.mode
                    })
                  ) : renderExistingBlockFallback ? (
                    renderExistingBlockFallback(block.type, {
                      ...block.props,
                      themePresetId: doc.presetId,
                      themeMode: doc.mode
                    })
                  ) : (
                    <section className="mx-auto max-w-5xl px-6 py-14">
                      <div className="rounded-2xl border border-slate-500/20 p-6">
                        <span className="font-mono text-xs text-emerald-500">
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

      {/* Cmd+K Quick Command Palette Modal */}
      {isCommandPaletteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/75 pt-24 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Quick command palette"
        >
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
            <div className="flex items-center gap-2 border-b border-slate-800 px-4 py-3">
              <Search className="h-4 w-4 text-emerald-400" />
              <input
                type="search"
                autoFocus
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
                placeholder="Type a Studio action (e.g. blueprint, audit, export, dark mode)..."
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
                  className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs text-slate-200 transition hover:bg-emerald-500/15 hover:text-emerald-300"
                >
                  <span>{cmd.label}</span>
                  <span className="font-mono text-[10px] text-slate-500">Run</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Lazy-Loaded Studio V4 Modals & Drawers (mounted on demand for zero initial lag) */}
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
                activePageId: bp.pages[0].id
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
            onSelectMode={(mode) => commitDocUpdate((prev) => ({ ...prev, mode }))}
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
              ogImageUrl: "/og/default-1200x630.png"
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
                        slug: meta.slug
                      }
                    : p
                )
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
                  b.id === targetBlockId ? { ...b, props: nextProps } : b
                )
              )
            }
          />
        )}
      </Suspense>
    </div>
  );
}
