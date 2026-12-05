"use client";

import { publishSavedWebsite } from "../lib/builder-publication-client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Copy,
  ExternalLink,
  Globe,
  GripVertical,
  Monitor,
  Moon,
  Plus,
  Smartphone,
  Sun,
  Tablet,
  Trash2,
  X,
} from "lucide-react";
import { ComposableSiteThemeScope } from "../composable/theme/ComposableSiteThemeScope";
import { MediaSlotField } from "../composable/media/MediaSlotField";
import {
  V4_UNIFIED_BLOCK_REGISTRY,
  renderV4BlockSafe,
} from "../composable/v4-unified-extension";
import { ECOMMERCE_MEDIA_BLOCKS_V5 } from "../composable/blocks/ecommerce-media-blocks";
import type { BlueprintPageSpec } from "../composable/blueprints/pro-industry-blueprints-v4";
import {
  getWebsiteProjectByIdV6,
  saveWebsiteProjectV6,
  slugifySiteTitleV6,
  type WebsiteProjectRecordV6,
} from "./website-projects-store-v6";

export interface VisualDragDropStudioV6Props {
  draftId: string;
}

interface DraggableBlockCatalogItem {
  type: string;
  label: string;
  category: "E-Commerce & Media" | "Structure & Nav" | "Conversion & Showcase";
  defaultProps: Record<string, unknown>;
}

const DRAGGABLE_BLOCK_LIBRARY: DraggableBlockCatalogItem[] = [
  {
    type: "HeroSplitMediaBlock",
    label: "Split Media Hero",
    category: "E-Commerce & Media",
    defaultProps: {
      eyebrow: "FEATURED",
      heading: "Build modern sections with drag and drop.",
      subheading: "Swap local images, adjust aspect ratios, and customize every word.",
      primaryCtaLabel: "Get Started",
      secondaryCtaLabel: "Learn More",
      aspectRatio: "4:3",
    },
  },
  {
    type: "EcommerceProductGridBlock",
    label: "E-Commerce Product Grid",
    category: "E-Commerce & Media",
    defaultProps: {
      eyebrow: "SHOP CATALOG",
      heading: "Featured Products",
      subheading: "Filter categories and preview the live slide-over cart drawer.",
    },
  },
  {
    type: "FeaturedProductSpotlightBlock",
    label: "Product Spotlight",
    category: "E-Commerce & Media",
    defaultProps: {
      eyebrow: "FLAGSHIP EDITION",
      productName: "Signature Series 01",
      price: "$289",
      ctaLabel: "Order Now",
    },
  },
  {
    type: "ImageBentoGalleryBlock",
    label: "Editorial Photo Bento",
    category: "E-Commerce & Media",
    defaultProps: {
      eyebrow: "GALLERY",
      heading: "Crafted details in every frame",
    },
  },
  {
    type: "MegaHeaderBlock",
    label: "Responsive Mega Header",
    category: "Structure & Nav",
    defaultProps: {
      brandName: "My Website",
      brandBadge: "LIVE",
      surface: "midnight-dark",
      stickyBlur: true,
      showThemeToggle: true,
      primaryCtaLabel: "Get Started",
    },
  },
  {
    type: "AnnouncementRibbonBlock",
    label: "Announcement Ribbon",
    category: "Structure & Nav",
    defaultProps: {
      badge: "NEW",
      message: "Free worldwide shipping on orders over $150.",
      ctaLabel: "Learn More",
      surface: "midnight-dark",
    },
  },
  {
    type: "RichMultiColumnFooterBlock",
    label: "Multi-Column Footer",
    category: "Structure & Nav",
    defaultProps: {
      brandName: "My Website",
      tagline: "Built with DoItWithAI Visual Website Builder.",
      surface: "midnight-dark",
    },
  },
  {
    type: "AsymmetricBentoShowcase",
    label: "Feature Bento Grid",
    category: "Conversion & Showcase",
    defaultProps: {
      eyebrow: "CAPABILITIES",
      heading: "Everything you need in one place",
      surface: "crisp-light",
    },
  },
  {
    type: "CategorizedComparisonMatrixBlock",
    label: "Comparison Matrix",
    category: "Conversion & Showcase",
    defaultProps: {
      eyebrow: "COMPARE",
      heading: "Side-by-side plan breakdown",
      surface: "warm-paper",
    },
  },
  {
    type: "InteractiveFaqCommandSearchBlock",
    label: "Searchable FAQ",
    category: "Conversion & Showcase",
    defaultProps: {
      eyebrow: "FAQ",
      heading: "Frequently asked questions",
      surface: "crisp-light",
    },
  },
];

const THEME_PALETTES = [
  { id: "cobalt-slate", label: "Cobalt Slate" },
  { id: "editorial-paper", label: "Editorial Paper" },
  { id: "emerald-fintech", label: "Emerald Fintech" },
  { id: "indigo-studio", label: "Indigo Studio" },
  { id: "obsidian-noir", label: "Obsidian Noir" },
] as const;

const VIEWPORT_WIDTHS = {
  desktop: "100%",
  tablet: "768px",
  mobile: "390px",
} as const;

interface VisualDocV6 {
  siteName: string;
  pages: BlueprintPageSpec[];
}

/**
 * Pathway 2 Visual Drag & Drop Studio (V6 Phase 5):
 * Lives inside /studio/website-builder/visual/[draftId].
 * - Left: Categorized draggable block library (drag-and-drop OR 1-click insert).
 * - Center: Live @container/site responsive canvas with drag-to-reorder + drop zones.
 * - Right: Focused property inspector + MediaSlotField image replacement.
 * - Single focused visual drag-and-drop workspace.
 */
export function VisualDragDropStudioV6({ draftId }: VisualDragDropStudioV6Props) {
  const [project, setProject] = useState<WebsiteProjectRecordV6 | null>(null);
  const [doc, setDoc] = useState<VisualDocV6 | null>(null);
  const [loaded, setLoaded] = useState(false);

  const [activePageId, setActivePageId] = useState<string>("home");
  const [selectedBlockIndex, setSelectedBlockIndex] = useState<number>(0);
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">(
    "desktop",
  );
  const [dragSource, setDragSource] = useState<
    | { kind: "library"; blockType: string }
    | { kind: "canvas"; fromIndex: number }
    | null
  >(null);
  const [isPublishOpen, setPublishOpen] = useState(false);
  const [publishSlugInput, setPublishSlugInput] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState("");
  const [savedNotice, setSavedNotice] = useState("Saved");

  useEffect(() => {
    const record = getWebsiteProjectByIdV6(draftId);
    if (record) {
      const raw = record.documentJson as Partial<VisualDocV6>;
      const pages: BlueprintPageSpec[] =
        raw && Array.isArray(raw.pages) && raw.pages.length > 0
          ? raw.pages
          : [
              {
                id: "home",
                slug: "/",
                title: `${record.title} — Home`,
                navLabel: "Home",
                seoTitle: record.title,
                seoDescription: record.title,
                surfaceCadenceSummary: "Custom Visual Layout",
                blocks: [],
              },
            ];
      setProject(record);
      setDoc({ siteName: raw?.siteName || record.title, pages });
      setActivePageId(pages[0].id);
      setPublishSlugInput(
        record.publicSlug || slugifySiteTitleV6(record.title),
      );
    }
    setLoaded(true);
  }, [draftId]);

  const persist = (nextProject: WebsiteProjectRecordV6, nextDoc: VisualDocV6) => {
    setSavedNotice("Saving...");
    const saved = saveWebsiteProjectV6({
      ...nextProject,
      title: nextDoc.siteName || nextProject.title,
      documentJson: nextDoc as unknown as Record<string, unknown>,
    });
    setProject(saved);
    setDoc(nextDoc);
    setSavedNotice("Saved");
  };

  if (!loaded) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#080B10] text-xs text-slate-400">
        Loading visual studio...
      </div>
    );
  }

  if (!project || !doc) {
    return (
      <div className="mx-auto max-w-lg px-6 py-20 text-center text-slate-200">
        <h1 className="text-lg font-bold text-white">Visual draft not found</h1>
        <Link
          href="/studio/website-builder"
          className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[#3B5BDB] px-4 py-2 text-xs font-bold text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to My Websites</span>
        </Link>
      </div>
    );
  }

  const activePage =
    doc.pages.find((p) => p.id === activePageId) || doc.pages[0];
  const selectedBlock = activePage?.blocks[selectedBlockIndex] || null;

  const updateActivePageBlocks = (
    updater: (blocks: BlueprintPageSpec["blocks"]) => BlueprintPageSpec["blocks"],
  ) => {
    const nextDoc: VisualDocV6 = {
      ...doc,
      pages: doc.pages.map((p) =>
        p.id === activePage.id ? { ...p, blocks: updater(p.blocks) } : p,
      ),
    };
    persist(project, nextDoc);
  };

  const insertBlockAt = (blockType: string, targetIndex?: number) => {
    const item = DRAGGABLE_BLOCK_LIBRARY.find((b) => b.type === blockType);
    if (!item) return;
    const newBlock = {
      id: `${blockType.toLowerCase()}-${Date.now().toString(36)}`,
      type: item.type,
      props: {
        ...item.defaultProps,
        ...(typeof item.defaultProps.brandName === "string"
          ? { brandName: doc.siteName }
          : {}),
      },
    };
    const idx =
      typeof targetIndex === "number" ? targetIndex : activePage.blocks.length;
    updateActivePageBlocks((blocks) => {
      const copy = [...blocks];
      copy.splice(idx, 0, newBlock);
      return copy;
    });
    setSelectedBlockIndex(idx);
  };

  const handleDropAt = (targetIndex: number) => {
    if (!dragSource) return;
    if (dragSource.kind === "library") {
      insertBlockAt(dragSource.blockType, targetIndex);
    } else if (dragSource.kind === "canvas") {
      const from = dragSource.fromIndex;
      if (from !== targetIndex) {
        updateActivePageBlocks((blocks) => {
          const copy = [...blocks];
          const [moved] = copy.splice(from, 1);
          const adjusted = from < targetIndex ? targetIndex - 1 : targetIndex;
          copy.splice(adjusted, 0, moved);
          return copy;
        });
      }
    }
    setDragSource(null);
  };

  const handleMoveBlock = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= activePage.blocks.length) return;
    updateActivePageBlocks((blocks) => {
      const copy = [...blocks];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
    setSelectedBlockIndex(target);
  };

  const handleDuplicateBlock = (idx: number) => {
    updateActivePageBlocks((blocks) => {
      const src = blocks[idx];
      if (!src) return blocks;
      const copy = [...blocks];
      copy.splice(idx + 1, 0, {
        id: `${src.id}-copy-${Date.now().toString(36)}`,
        type: src.type,
        props: { ...src.props },
      });
      return copy;
    });
    setSelectedBlockIndex(idx + 1);
  };

  const handleDeleteBlock = (idx: number) => {
    updateActivePageBlocks((blocks) => blocks.filter((_, i) => i !== idx));
    setSelectedBlockIndex(Math.max(0, idx - 1));
  };

  const handleUpdateSelectedProp = (key: string, value: unknown) => {
    if (!selectedBlock) return;
    updateActivePageBlocks((blocks) =>
      blocks.map((b, i) =>
        i === selectedBlockIndex
          ? { ...b, props: { ...b.props, [key]: value } }
          : b,
      ),
    );
  };

  const handleAddPage = () => {
    const n = doc.pages.length + 1;
    const newPage: BlueprintPageSpec = {
      id: `page-${Date.now().toString(36)}`,
      slug: `/page-${n}`,
      title: `${doc.siteName} — Page ${n}`,
      navLabel: `Page ${n}`,
      seoTitle: `${doc.siteName} — Page ${n}`,
      seoDescription: `Custom page ${n}`,
      surfaceCadenceSummary: "Visual Canvas",
      blocks: [
        {
          id: `hero-${Date.now().toString(36)}`,
          type: "HeroSplitMediaBlock",
          props: {
            eyebrow: `PAGE ${n}`,
            heading: `Page ${n}`,
            subheading: "Drag blocks from the left rail to build out this page.",
          },
        },
      ],
    };
    const nextDoc: VisualDocV6 = { ...doc, pages: [...doc.pages, newPage] };
    persist(project, nextDoc);
    setActivePageId(newPage.id);
    setSelectedBlockIndex(0);
  };

  const handlePublish = async (event: React.FormEvent) => {
    event.preventDefault();
    if (publishing) return;
    setPublishError("");
    setPublishing(true);
    try {
      const slug = slugifySiteTitleV6(publishSlugInput || project.title);
      const result = await publishSavedWebsite("builder_index", project, slug);
      const published = saveWebsiteProjectV6({
        ...getWebsiteProjectByIdV6(project.id) ?? project,
        publicSlug: result.slug,
        status: "published",
        publishedAt: result.published_at,
      });
      setProject(published);
      setPublishSlugInput(result.slug);
      setPublishOpen(false);
    } catch (error) {
      setPublishError(error instanceof Error ? error.message : "Could not publish this website.");
    } finally {
      setPublishing(false);
    }
  };

  const categories = [
    "E-Commerce & Media",
    "Structure & Nav",
    "Conversion & Showcase",
  ] as const;

  return (
    <div
      data-testid="v6-visual-drag-drop-studio"
      className="flex h-screen flex-col overflow-hidden bg-[#080B10] text-slate-100"
    >
      {/* Single Calm 52px Top Bar */}
      <header className="flex h-[52px] shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] bg-[#10141D] px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            href="/studio/website-builder"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">My Websites</span>
          </Link>
          <span className="text-slate-600">/</span>
          <input
            type="text"
            aria-label="Website title"
            value={doc.siteName}
            onChange={(e) => persist(project, { ...doc, siteName: e.target.value })}
            className="w-36 truncate rounded-md border border-transparent bg-transparent px-1.5 py-0.5 text-xs font-bold text-white hover:border-white/15 focus:border-sky-500 focus:bg-[#0B0E14] focus:outline-none sm:w-48"
          />

          <select
            aria-label="Active page"
            value={activePage?.id}
            onChange={(e) => {
              setActivePageId(e.target.value);
              setSelectedBlockIndex(0);
            }}
            className="h-7 rounded-lg border border-white/10 bg-[#0B0E14] px-2 font-mono text-[11px] text-sky-300 focus:outline-none"
          >
            {doc.pages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.navLabel} ({p.slug})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleAddPage}
            title="Add new page"
            className="inline-flex h-7 items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/10"
          >
            <Plus className="h-3 w-3" />
            <span className="hidden md:inline">Page</span>
          </button>

          <span className="hidden text-[11px] text-slate-500 xl:inline">
            {savedNotice}
          </span>
        </div>

        {/* Center Viewport + Theme Controls */}
        <div className="flex items-center gap-1.5">
          <div className="inline-flex items-center rounded-lg border border-white/10 bg-[#0B0E14] p-0.5">
            {(
              [
                { id: "desktop", label: "Desktop", Icon: Monitor },
                { id: "tablet", label: "Tablet", Icon: Tablet },
                { id: "mobile", label: "Mobile", Icon: Smartphone },
              ] as const
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setViewport(id)}
                title={label}
                className={`inline-flex h-7 items-center rounded-md px-2 text-[11px] font-semibold transition ${
                  viewport === id
                    ? "bg-[#3B5BDB] text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>

          <select
            aria-label="Theme palette"
            value={project.themePresetId}
            onChange={(e) =>
              persist({ ...project, themePresetId: e.target.value }, doc)
            }
            className="hidden h-8 rounded-lg border border-white/10 bg-[#0B0E14] px-2 text-[11px] font-semibold text-slate-200 focus:outline-none lg:block"
          >
            {THEME_PALETTES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() =>
              persist(
                {
                  ...project,
                  themeMode: project.themeMode === "dark" ? "light" : "dark",
                },
                doc,
              )
            }
            title="Toggle Light / Dark Mode"
            className="inline-flex h-8 items-center rounded-lg border border-white/10 bg-white/[0.03] px-2.5 text-slate-200 hover:bg-white/[0.08]"
          >
            {project.themeMode === "dark" ? (
              <Moon className="h-3.5 w-3.5 text-sky-400" />
            ) : (
              <Sun className="h-3.5 w-3.5 text-amber-400" />
            )}
          </button>
        </div>

        {/* Right Publish */}
        <div className="flex items-center gap-2">
          {project.status === "published" && project.publicSlug && (
            <Link
              href={`/sites/${project.publicSlug}`}
              target="_blank"
              className="hidden items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-300 md:inline-flex"
            >
              <span>/sites/{project.publicSlug}</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          )}
          <button
            type="button"
            data-testid="v6-visual-publish-btn"
            onClick={() => setPublishOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3.5 text-xs font-bold text-white hover:bg-[#324EC2]"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{project.status === "published" ? "Update Live" : "Publish"}</span>
          </button>
        </div>
      </header>

      {/* 3-Pane Drag & Drop Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left: Draggable Block Library */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-white/[0.08] bg-[#0F131C] p-3 md:flex">
          <div className="mb-2 px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Drag or Click to Add Blocks
          </div>
          <div className="flex-1 space-y-4 overflow-y-auto pr-1">
            {categories.map((cat) => (
              <div key={cat}>
                <div className="mb-1.5 px-1 text-[10px] font-bold uppercase tracking-wider text-sky-400">
                  {cat}
                </div>
                <div className="space-y-1.5">
                  {DRAGGABLE_BLOCK_LIBRARY.filter((b) => b.category === cat).map(
                    (item) => (
                      <div
                        key={item.type}
                        draggable
                        onDragStart={() =>
                          setDragSource({ kind: "library", blockType: item.type })
                        }
                        onDragEnd={() => setDragSource(null)}
                        onClick={() => insertBlockAt(item.type)}
                        className="flex cursor-grab items-center justify-between rounded-xl border border-white/10 bg-[#10141D] px-3 py-2 text-xs text-slate-200 transition hover:border-sky-500/50 hover:text-white active:cursor-grabbing"
                      >
                        <span className="flex items-center gap-2 truncate">
                          <GripVertical className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                          <span className="truncate font-medium">{item.label}</span>
                        </span>
                        <Plus className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                      </div>
                    ),
                  )}
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Center: Live Drop Canvas */}
        <main
          className="flex flex-1 justify-center overflow-y-auto bg-[#080B10] p-4 md:p-6"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (activePage.blocks.length === 0) handleDropAt(0);
          }}
        >
          <div
            className="h-fit overflow-hidden rounded-2xl border border-white/10 shadow-2xl transition-all duration-200"
            style={{ width: VIEWPORT_WIDTHS[viewport], maxWidth: "100%" }}
          >
            <ComposableSiteThemeScope
              presetId={project.themePresetId}
              mode={project.themeMode}
            >
              {activePage.blocks.length === 0 ? (
                <div className="px-8 py-24 text-center text-xs text-slate-400">
                  Drag any block from the left library (or click it) to start building this page.
                </div>
              ) : (
                activePage.blocks.map((block, idx) => {
                  const V5EcomComponent = (
                    ECOMMERCE_MEDIA_BLOCKS_V5 as Record<
                      string,
                      React.ComponentType<Record<string, unknown>> | undefined
                    >
                  )[block.type];
                  const hasV4Block = block.type in V4_UNIFIED_BLOCK_REGISTRY;
                  const isSelected = idx === selectedBlockIndex;

                  return (
                    <div
                      key={block.id}
                      draggable
                      onDragStart={() =>
                        setDragSource({ kind: "canvas", fromIndex: idx })
                      }
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleDropAt(idx);
                      }}
                      onClick={() => setSelectedBlockIndex(idx)}
                      className={`group relative transition ${
                        isSelected ? "ring-2 ring-sky-500 ring-inset" : ""
                      }`}
                    >
                      {/* Hover / Selected Floating Block Controls */}
                      <div
                        className={`absolute right-3 top-2 z-30 flex items-center gap-1 rounded-lg border border-white/15 bg-slate-950/90 px-2 py-1 text-[10px] text-slate-200 shadow-xl transition ${
                          isSelected
                            ? "opacity-100"
                            : "pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100"
                        }`}
                      >
                        <span className="mr-1 font-mono text-sky-300">
                          {block.type}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMoveBlock(idx, -1);
                          }}
                          disabled={idx === 0}
                          className="rounded p-1 hover:bg-white/10 disabled:opacity-30"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMoveBlock(idx, 1);
                          }}
                          disabled={idx === activePage.blocks.length - 1}
                          className="rounded p-1 hover:bg-white/10 disabled:opacity-30"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDuplicateBlock(idx);
                          }}
                          className="rounded p-1 hover:bg-white/10"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteBlock(idx);
                          }}
                          className="rounded p-1 text-rose-300 hover:bg-rose-500/20"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>

                      {V5EcomComponent ? (
                        <V5EcomComponent
                          {...block.props}
                          themePresetId={project.themePresetId}
                          themeMode={project.themeMode}
                        />
                      ) : hasV4Block ? (
                        renderV4BlockSafe(block.type, {
                          ...block.props,
                          themePresetId: project.themePresetId,
                          themeMode: project.themeMode,
                        })
                      ) : (
                        <section className="mx-auto max-w-5xl px-6 py-12">
                          <div className="rounded-xl border border-slate-500/25 p-5">
                            <div className="font-mono text-xs text-sky-400">
                              {block.type}
                            </div>
                            <h3 className="mt-1 text-lg font-bold">
                              {String(block.props?.heading || block.type)}
                            </h3>
                          </div>
                        </section>
                      )}
                    </div>
                  );
                })
              )}
            </ComposableSiteThemeScope>
          </div>
        </main>

        {/* Right: Focused Block Inspector */}
        <aside className="hidden w-72 shrink-0 flex-col border-l border-white/[0.08] bg-[#0F131C] p-4 xl:flex">
          <div className="border-b border-white/[0.08] pb-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Block Inspector
            </div>
            <div className="mt-1 truncate font-mono text-xs font-bold text-sky-300">
              {selectedBlock ? selectedBlock.type : "Select a block"}
            </div>
          </div>

          {selectedBlock ? (
            <div className="mt-4 flex-1 space-y-3 overflow-y-auto text-xs">
              {"imageUrl" in selectedBlock.props ||
              selectedBlock.type === "HeroSplitMediaBlock" ? (
                <div>
                  <label className="mb-1 block font-semibold text-slate-300">
                    Section Media
                  </label>
                  <MediaSlotField
                    src={
                      typeof selectedBlock.props.imageUrl === "string"
                        ? selectedBlock.props.imageUrl
                        : undefined
                    }
                    alt={String(selectedBlock.props.heading || selectedBlock.type)}
                    aspect="16:9"
                    onChangeImage={(url) =>
                      handleUpdateSelectedProp("imageUrl", url)
                    }
                  />
                </div>
              ) : null}

              {[
                { key: "eyebrow", label: "Eyebrow" },
                { key: "heading", label: "Heading" },
                { key: "subheading", label: "Subheading" },
                { key: "brandName", label: "Brand Name" },
                { key: "productName", label: "Product Name" },
                { key: "price", label: "Price" },
                { key: "primaryCtaLabel", label: "Primary Button" },
                { key: "ctaLabel", label: "CTA Label" },
              ]
                .filter((f) => typeof selectedBlock.props[f.key] === "string")
                .map((field) => (
                  <div key={field.key}>
                    <label className="font-semibold text-slate-300">
                      {field.label}
                    </label>
                    <input
                      type="text"
                      value={String(selectedBlock.props[field.key] || "")}
                      onChange={(e) =>
                        handleUpdateSelectedProp(field.key, e.target.value)
                      }
                      className="mt-1 h-9 w-full rounded-lg border border-white/10 bg-[#0B0E14] px-3 text-white focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                ))}
            </div>
          ) : (
            <p className="mt-4 text-xs text-slate-500">
              Click any section on the canvas to edit its copy and media.
            </p>
          )}
        </aside>
      </div>

      {/* Publish Modal */}
      {isPublishOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Publish visual website"
        >
          <form
            onSubmit={handlePublish}
            className="w-full max-w-md rounded-2xl border border-white/12 bg-[#10141D] p-5 text-slate-100 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="text-sm font-bold text-white">
                Publish Your Visual Website
              </div>
              <button
                type="button"
                onClick={() => setPublishOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/5 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <label className="block font-semibold text-slate-300">
                Choose Your Unique Public URL Slug
              </label>
              <div className="flex items-center overflow-hidden rounded-xl border border-white/10 bg-[#0B0E14]">
                <span className="border-r border-white/10 px-3 py-2.5 font-mono text-[11px] text-slate-400">
                  /sites/
                </span>
                <input
                  type="text"
                  required
                  value={publishSlugInput}
                  onChange={(e) =>
                    setPublishSlugInput(slugifySiteTitleV6(e.target.value))
                  }
                  className="flex-1 bg-transparent px-3 py-2.5 font-mono text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPublishOpen(false)}
                className="rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white"
              >
                Cancel
              </button>
              {publishError && <p className="text-sm text-rose-300" role="alert">{publishError}</p>}
              <button
                type="submit"
                disabled={publishing}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Publish Live</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
