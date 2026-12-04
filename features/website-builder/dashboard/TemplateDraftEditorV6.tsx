"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Code2,
  ExternalLink,
  FileText,
  Globe,
  LayoutGrid,
  Monitor,
  Moon,
  Plus,
  Smartphone,
  Sparkles,
  Sun,
  Tablet,
  Trash2,
  X,
} from "lucide-react";
import { ComposableSiteThemeScope } from "../composable/theme/ComposableSiteThemeScope";
import { MediaSlotField } from "../composable/media/MediaSlotField";
import type {
  BuilderBlogPostRecord,
  SiteBlueprintV2,
} from "@/lib/website-builder/section-schema";
import { createDefaultMultiToolBlueprint } from "@/lib/website-builder/preset-registry";
import { useWorkspace } from "@/features/tools-workspace/WorkspaceProvider";
import { StudioResponsiveViewportFrame } from "../studio/StudioResponsiveViewportFrame";
import { getLocalWebsiteRecord } from "../lib/local-websites-store";
import { getStudioAccessToken } from "@/lib/studio/cloud-sync-client";

const NativeTemplateStudio = dynamic(
  () => import("../studio/portfolio-studio").then((m) => m.PortfolioStudio),
  { ssr: false, loading: () => <p className="p-6 text-sm">Opening Website Studio…</p> },
);
const ModularSiteInspector = dynamic(
  () => import("../ModularSiteInspector").then((m) => m.ModularSiteInspector),
  { ssr: false },
);
const MultiToolSiteRenderer = dynamic(
  () => import("../MultiToolSiteRenderer").then((m) => m.MultiToolSiteRenderer),
  { ssr: false },
);
const AiDirectorPanel = dynamic(
  () => import("../AiDirectorPanel").then((m) => m.AiDirectorPanel),
  { ssr: false },
);
const CustomToolSubmissionModal = dynamic(
  () =>
    import("../CustomToolSubmissionModal").then(
      (m) => m.CustomToolSubmissionModal,
    ),
  { ssr: false },
);
const BlogPostArticleRenderer = dynamic(
  () =>
    import("../BlogPostArticleRenderer").then((m) => m.BlogPostArticleRenderer),
  { ssr: false },
);
import {
  getWebsiteProjectByIdV6,
  publishWebsiteProjectV6,
  saveWebsiteProjectV6,
  slugifySiteTitleV6,
  type WebsiteProjectRecordV6,
} from "./website-projects-store-v6";
import {
  getCuratedTemplateBlueprintV6,
  type TemplateCardItemV6,
  type TemplatePageV6,
  type TemplateSiteDocumentV6,
} from "./curated-template-blueprints-v6";

export interface TemplateDraftEditorV6Props {
  draftId: string;
}

const THEME_PALETTES = [
  { id: "cobalt-slate", label: "Cobalt Slate" },
  { id: "editorial-paper", label: "Editorial Paper" },
  { id: "emerald-fintech", label: "Emerald Fintech" },
  { id: "indigo-studio", label: "Indigo Studio" },
  { id: "obsidian-noir", label: "Obsidian Noir" },
] as const;

/**
 * Upgraded Pathway 1 Template Draft Studio (V6 Phase 4):
 * - Auto-saves all changes to the user's Dashboard Draft.
 * - Full flexibility: add/rename/delete custom pages, add/edit/reorder/delete cards,
 *   and upload/replace images on any card via MediaSlotField (local WebP + presets + AI).
 * - Publish modal assigns a unique /sites/[publicSlug] URL.
 */
export function TemplateDraftEditorV6({ draftId }: TemplateDraftEditorV6Props) {
  return <TemplateDraftSession key={draftId} draftId={draftId} />;
}

function TemplateDraftSession({ draftId }: TemplateDraftEditorV6Props) {
  const { user } = useWorkspace();
  const [draft] = useState(() => getWebsiteProjectByIdV6(draftId));
  if (!draft?.nativeStudio) return <LegacyTemplateDraftEditor draftId={draftId} />;

  const project = getLocalWebsiteRecord(draftId);
  if (!project) {
    return <div className="p-6 text-sm" role="alert">
      <p>This website draft is unavailable in this browser.</p>
      <Link className="mt-3 inline-block underline" href="/studio/website-builder">Back to My Websites</Link>
    </div>;
  }
  return <NativeTemplateStudio
    initialDocument={project.document}
    initialPublication={project.publication ?? undefined}
    persistence="local"
    projectName={project.name}
    workspaceHref="/studio/website-builder"
    authenticated={Boolean(user && !user.is_anonymous)}
    userEmail={user?.email}
  />;
}

function LegacyTemplateDraftEditor({ draftId }: TemplateDraftEditorV6Props) {
  const [project, setProject] = useState<WebsiteProjectRecordV6 | null>(null);
  const [doc, setDoc] = useState<TemplateSiteDocumentV6 | null>(null);
  const [loaded, setLoaded] = useState(false);

  const [smallScreenMode, setSmallScreenMode] = useState<"canvas" | "edit">("canvas");
  const [activeTab, setActiveTab] = useState<"pages" | "content" | "cards">(
    "cards",
  );
  const [activePageId, setActivePageId] = useState<string>("home");
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">(
    "desktop",
  );
  const [newPageName, setNewPageName] = useState("");
  const [isPublishOpen, setPublishOpen] = useState(false);
  const [publishSlugInput, setPublishSlugInput] = useState("");
  const [savedNotice, setSavedNotice] = useState("Saved");
  const [blueprint, setBlueprint] = useState<SiteBlueprintV2 | null>(null);
  const [isDirectorOpen, setDirectorOpen] = useState(false);
  const [customToolModalOpen, setCustomToolModalOpen] = useState(false);
  const [builderBlogPosts, setBuilderBlogPosts] = useState<
    BuilderBlogPostRecord[]
  >([]);
  const [selectedBlogPost, setSelectedBlogPost] =
    useState<BuilderBlogPostRecord | null>(null);

  useEffect(() => {
    const record = getWebsiteProjectByIdV6(draftId);
    if (record) {
      const rawDoc = record.documentJson as Partial<TemplateSiteDocumentV6> & {
        blueprintV2?: SiteBlueprintV2;
      };
      const hydrated: TemplateSiteDocumentV6 =
        rawDoc && Array.isArray(rawDoc.pages) && rawDoc.pages.length > 0
          ? (rawDoc as TemplateSiteDocumentV6)
          : getCuratedTemplateBlueprintV6(
              record.templateSlug || "multi-tool-directory",
            );
      setProject(record);
      setDoc(rawDoc?.blueprintV2 ? { ...hydrated, siteName: rawDoc.blueprintV2.navbar.brandName } : hydrated);
      setActivePageId(hydrated.pages[0]?.id || "home");
      setPublishSlugInput(
        record.publicSlug || slugifySiteTitleV6(record.title || hydrated.siteName),
      );

      const isMultiToolSlug =
        record.templateSlug === "doitwithai-flagship" ||
        record.templateSlug === "multi-tool-directory";
      if (isMultiToolSlug) {
        const bp =
          rawDoc?.blueprintV2 ||
          createDefaultMultiToolBlueprint({
            brandName: record.title || hydrated.siteName,
            accentHex: "#4F6BFF",
          });
        setBlueprint({
          ...bp,
          theme: {
            ...bp.theme,
            surfaceMode: record.themeMode === "light" ? "light" : "dark",
          },
        });
      }
    }
    setLoaded(true);
  }, [draftId]);

  useEffect(() => {
    if (!blueprint) return;
    let cancelled = false;
    void (async () => {
      try {
        const token = await getStudioAccessToken();
        if (!token || cancelled) return;
        const res = await fetch(
          `/api/website-builder/posts?siteId=${encodeURIComponent(draftId)}&page=1`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        if (!res.ok || cancelled) return;
        const json = (await res.json()) as { posts?: BuilderBlogPostRecord[] };
        if (Array.isArray(json.posts) && !cancelled) {
          setBuilderBlogPosts(json.posts);
        }
      } catch {
        // Fallback to sample posts in blueprint
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [draftId, Boolean(blueprint)]);

  const persistUpdate = (
    nextProject: WebsiteProjectRecordV6,
    nextDoc: TemplateSiteDocumentV6,
    nextBlueprint: SiteBlueprintV2 | null = blueprint,
  ) => {
    setSavedNotice("Saving...");
    const saved = saveWebsiteProjectV6({
      ...nextProject,
      title:
        nextBlueprint?.navbar.brandName || nextDoc.siteName || nextProject.title,
      documentJson: {
        ...nextDoc,
        ...(nextBlueprint ? { blueprintV2: nextBlueprint } : {}),
      } as unknown as Record<string, unknown>,
    });
    setProject(saved);
    setDoc(nextDoc);
    if (nextBlueprint) setBlueprint(nextBlueprint);
    setSavedNotice("Saved");
  };

  const handleBlueprintChange = (nextBp: SiteBlueprintV2) => {
    if (!project || !doc) return;
    persistUpdate(
      {
        ...project,
        themeMode: nextBp.theme.surfaceMode === "light" ? "light" : "dark",
      },
      {
        ...doc,
        siteName: nextBp.navbar.brandName || doc.siteName,
      },
      nextBp,
    );
  };

  if (!loaded) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#080B10] text-xs text-slate-400">
        Loading your template draft...
      </div>
    );
  }

  if (!project || !doc) {
    return (
      <div className="mx-auto max-w-lg px-6 py-20 text-center text-slate-200">
        <h1 className="text-lg font-bold text-white">Draft not found</h1>
        <p className="mt-2 text-xs text-slate-400">
          This draft may have been deleted or belongs to a different browser session.
        </p>
        <Link
          href="/studio/website-builder"
          className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[#3B5BDB] px-4 py-2 text-xs font-bold text-white hover:bg-[#324EC2]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to My Websites</span>
        </Link>
      </div>
    );
  }

  const activePage =
    doc.pages.find((p) => p.id === activePageId) || doc.pages[0];

  const updateActivePage = (updater: (page: TemplatePageV6) => TemplatePageV6) => {
    const nextDoc: TemplateSiteDocumentV6 = {
      ...doc,
      pages: doc.pages.map((p) => (p.id === activePage.id ? updater(p) : p)),
    };
    persistUpdate(project, nextDoc);
  };

  const handleAddCustomPage = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newPageName.trim();
    if (!label) return;
    const slug = `/${slugifySiteTitleV6(label)}`;
    const newPage: TemplatePageV6 = {
      id: `page-${Date.now().toString(36)}`,
      slug,
      navLabel: label,
      heroEyebrow: label.toUpperCase(),
      heroTitle: `${label} — ${doc.siteName}`,
      heroSubtitle: "Customize this page headline, add cards, and upload images directly.",
      primaryCtaLabel: "Get Started",
      cardsHeading: `${label} Highlights`,
      cards: [
        {
          id: `card-${Date.now().toString(36)}`,
          title: `Featured ${label} Item`,
          description: "Edit this card title, description, badge, or upload a custom image.",
          badge: label,
          ctaLabel: "Learn More",
          presetFallbackId: "studio-workspace",
        },
      ],
    };
    const nextDoc: TemplateSiteDocumentV6 = {
      ...doc,
      pages: [...doc.pages, newPage],
    };
    persistUpdate(project, nextDoc);
    setActivePageId(newPage.id);
    setNewPageName("");
  };

  const handleDeletePage = (pageId: string) => {
    if (doc.pages.length <= 1) return;
    const remaining = doc.pages.filter((p) => p.id !== pageId);
    const nextDoc: TemplateSiteDocumentV6 = { ...doc, pages: remaining };
    persistUpdate(project, nextDoc);
    if (activePageId === pageId) {
      setActivePageId(remaining[0].id);
    }
  };

  const handleAddCard = () => {
    const newCard: TemplateCardItemV6 = {
      id: `card-${Date.now().toString(36)}`,
      title: "New Custom Card",
      description: "Describe this feature, product, or resource. Upload a custom image below.",
      badge: "Featured",
      ctaLabel: "Explore",
      presetFallbackId: "minimal-watch",
    };
    updateActivePage((p) => ({ ...p, cards: [...p.cards, newCard] }));
  };

  const handleUpdateCard = (
    cardId: string,
    patch: Partial<TemplateCardItemV6>,
  ) => {
    updateActivePage((p) => ({
      ...p,
      cards: p.cards.map((c) => (c.id === cardId ? { ...c, ...patch } : c)),
    }));
  };

  const handleMoveCard = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= activePage.cards.length) return;
    updateActivePage((p) => {
      const copy = [...p.cards];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return { ...p, cards: copy };
    });
  };

  const handleDeleteCard = (cardId: string) => {
    updateActivePage((p) => ({
      ...p,
      cards: p.cards.filter((c) => c.id !== cardId),
    }));
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    const published = publishWebsiteProjectV6(project.id, publishSlugInput);
    if (published) {
      setProject(published);
      setPublishSlugInput(published.publicSlug || publishSlugInput);
      setPublishOpen(false);
    }
  };

  return (
    <div
      data-testid="v6-template-draft-editor"
      data-template={project.templateSlug}
      className="flex h-[100dvh] flex-col overflow-hidden bg-[#080B10] text-slate-100"
    >
      {/* Calm 52px Top Studio Bar */}
      <header className="flex h-[52px] shrink-0 items-center justify-between gap-1.5 border-b border-white/[0.08] bg-[#10141D] px-2 sm:gap-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            href="/studio/website-builder"
            aria-label="My Websites"
            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">My Websites</span>
          </Link>
          <span className="text-slate-600">/</span>
          <input
            type="text"
            aria-label="Site Name"
            value={doc.siteName}
            onChange={(event) => {
              const siteName = event.target.value;
              persistUpdate(
                project,
                { ...doc, siteName },
                blueprint ? { ...blueprint, navbar: { ...blueprint.navbar, brandName: siteName } } : null,
              );
            }}
            className="w-full min-w-0 max-w-40 truncate rounded-md border border-transparent bg-transparent px-1.5 py-0.5 text-xs font-bold text-white hover:border-white/15 focus:border-sky-500 focus:bg-[#0B0E14] focus:outline-none sm:w-52 sm:max-w-none"
          />
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase hidden sm:inline ${
              project.status === "published"
                ? "bg-emerald-500/20 text-emerald-300"
                : "bg-amber-500/15 text-amber-300"
            }`}
          >
            {project.status}
          </span>
          <span className="hidden text-[11px] text-slate-500 md:inline">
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
                className={`inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-semibold transition ${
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
              persistUpdate(
                { ...project, themePresetId: e.target.value },
                doc,
              )
            }
            className="hidden h-8 rounded-lg border border-white/10 bg-[#0B0E14] px-2 text-[11px] font-semibold text-slate-200 focus:border-sky-500 focus:outline-none lg:block"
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
              persistUpdate(
                {
                  ...project,
                  themeMode: project.themeMode === "dark" ? "light" : "dark",
                },
                doc,
                blueprint ? { ...blueprint, theme: { ...blueprint.theme, surfaceMode: project.themeMode === "dark" ? "light" : "dark" } } : null,
              )
            }
            title="Toggle Light / Dark Mode"
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 text-[11px] font-semibold text-slate-200 hover:bg-white/[0.08]"
          >
            {project.themeMode === "dark" ? (
              <Moon className="h-3.5 w-3.5 text-sky-400" />
            ) : (
              <Sun className="h-3.5 w-3.5 text-amber-400" />
            )}
          </button>
        </div>

        {/* Right AI Director & Publish Action */}
        <div className="flex items-center gap-2">
          {blueprint && (
            <button
              type="button"
              aria-label="AI Director"
              aria-expanded={isDirectorOpen}
              onClick={() => setDirectorOpen((v) => !v)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition ${
                isDirectorOpen
                  ? "border-indigo-500/50 bg-indigo-500/20 text-indigo-200"
                  : "border-white/10 bg-white/[0.03] text-slate-200 hover:bg-white/[0.08]"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">AI Director</span>
            </button>
          )}
          {project.status === "published" && project.publicSlug && (
            <Link
              href={`/sites/${project.publicSlug}`}
              target="_blank"
              className="hidden items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/20 md:inline-flex"
            >
              <span>/sites/{project.publicSlug}</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          )}
          <button
            type="button"
            data-testid="v6-publish-btn"
            onClick={() => setPublishOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-2.5 text-xs font-bold text-white transition hover:bg-[#324EC2] sm:px-3.5"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{project.status === "published" ? "Update Live" : "Publish"}</span>
          </button>
        </div>
      </header>

      <div className="flex gap-1 border-b border-white/[0.08] px-2 py-1 md:hidden" aria-label="Workspace view">
        <button type="button" className="rounded px-3 py-1 text-xs aria-pressed:bg-white/10" aria-pressed={smallScreenMode === "canvas"} onClick={() => setSmallScreenMode("canvas")}>Canvas</button>
        <button type="button" className="rounded px-3 py-1 text-xs aria-pressed:bg-white/10" aria-pressed={smallScreenMode === "edit"} onClick={() => setSmallScreenMode("edit")}>Edit</button>
      </div>

      {/* Main Split Workspace: Left Structured Editor + Right Live Preview */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <aside className={`${smallScreenMode === "edit" ? "flex" : "hidden"} w-full shrink-0 flex-col border-r border-white/[0.08] bg-[#0F131C] md:flex md:w-80 lg:w-96`}>
          {blueprint ? (
            <>
              <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] px-3 py-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Modular Inspector
                </span>
                <button
                  type="button"
                  onClick={() => setCustomToolModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/35 bg-indigo-500/15 px-2.5 py-1 text-[11px] font-semibold text-indigo-300 transition hover:bg-indigo-500/25"
                >
                  <Code2 className="h-3 w-3" />
                  <span>Submit Custom Tool</span>
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-hidden">
                <ModularSiteInspector
                  blueprint={blueprint}
                  onChange={handleBlueprintChange}
                />
              </div>
            </>
          ) : (
            <>
              <div className="flex min-h-0 flex-1">
          <nav aria-label="Website sections" className="flex w-24 shrink-0 flex-col gap-1 overflow-y-auto border-r border-white/[0.08] p-1.5 text-xs">
            {(
              [
                { id: "pages", label: "Pages", Icon: FileText },
                { id: "content", label: "Hero & Copy", Icon: FileText },
                { id: "cards", label: "Cards & Media", Icon: LayoutGrid },
              ] as const
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                aria-pressed={activeTab === id}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg px-1.5 py-2 text-left font-semibold transition ${
                  activeTab === id
                    ? "bg-[#3B5BDB] text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </nav>

          <div className="min-w-0 flex-1 space-y-4 overflow-y-auto p-4">
            {/* TAB 1: Custom Pages */}
            {activeTab === "pages" && (
              <div className="space-y-4">
                <form onSubmit={handleAddCustomPage} className="flex gap-2">
                  <input
                    type="text"
                    value={newPageName}
                    onChange={(e) => setNewPageName(e.target.value)}
                    placeholder="New page name (e.g. Services)"
                    className="h-9 flex-1 rounded-lg border border-white/10 bg-[#0B0E14] px-3 text-xs text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    data-testid="v6-add-page-btn"
                    disabled={!newPageName.trim()}
                    className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#3B5BDB] px-3 text-xs font-bold text-white hover:bg-[#324EC2] disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add</span>
                  </button>
                </form>

                <div className="space-y-1.5">
                  {doc.pages.map((p) => {
                    const active = p.id === activePage.id;
                    return (
                      <div
                        key={p.id}
                        className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs ${
                          active
                            ? "border-sky-500/50 bg-sky-500/10 text-white"
                            : "border-white/10 bg-[#0B0E14] text-slate-300"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setActivePageId(p.id)}
                          className="flex min-w-0 flex-1 items-center justify-between text-left"
                        >
                          <span className="truncate font-semibold">
                            {p.navLabel}
                          </span>
                          <span className="ml-2 font-mono text-[10px] text-slate-500">
                            {p.slug}
                          </span>
                        </button>
                        {doc.pages.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleDeletePage(p.id)}
                            title="Delete page"
                            className="ml-2 rounded p-1 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 2: Hero & Copy */}
            {activeTab === "content" && activePage && (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-slate-300">
                    Page Nav Label
                  </label>
                  <input
                    type="text"
                    value={activePage.navLabel}
                    onChange={(e) =>
                      updateActivePage((p) => ({ ...p, navLabel: e.target.value }))
                    }
                    className="mt-1 h-9 w-full rounded-lg border border-white/10 bg-[#0B0E14] px-3 text-white focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-300">
                    Hero Eyebrow
                  </label>
                  <input
                    type="text"
                    value={activePage.heroEyebrow}
                    onChange={(e) =>
                      updateActivePage((p) => ({
                        ...p,
                        heroEyebrow: e.target.value,
                      }))
                    }
                    className="mt-1 h-9 w-full rounded-lg border border-white/10 bg-[#0B0E14] px-3 text-white focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-300">
                    Hero Headline
                  </label>
                  <textarea
                    rows={2}
                    value={activePage.heroTitle}
                    onChange={(e) =>
                      updateActivePage((p) => ({ ...p, heroTitle: e.target.value }))
                    }
                    className="mt-1 w-full rounded-lg border border-white/10 bg-[#0B0E14] p-2.5 text-white focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-300">
                    Hero Subtitle
                  </label>
                  <textarea
                    rows={3}
                    value={activePage.heroSubtitle}
                    onChange={(e) =>
                      updateActivePage((p) => ({
                        ...p,
                        heroSubtitle: e.target.value,
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-white/10 bg-[#0B0E14] p-2.5 text-white focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-300">
                    Primary Button Label
                  </label>
                  <input
                    type="text"
                    value={activePage.primaryCtaLabel}
                    onChange={(e) =>
                      updateActivePage((p) => ({
                        ...p,
                        primaryCtaLabel: e.target.value,
                      }))
                    }
                    className="mt-1 h-9 w-full rounded-lg border border-white/10 bg-[#0B0E14] px-3 text-white focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-300">
                    Cards Section Heading
                  </label>
                  <input
                    type="text"
                    value={activePage.cardsHeading}
                    onChange={(e) =>
                      updateActivePage((p) => ({
                        ...p,
                        cardsHeading: e.target.value,
                      }))
                    }
                    className="mt-1 h-9 w-full rounded-lg border border-white/10 bg-[#0B0E14] px-3 text-white focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* TAB 3: Dynamic Cards & Card Images */}
            {activeTab === "cards" && activePage && (
              <div className="space-y-3">
                <button
                  type="button"
                  data-testid="v6-add-card-btn"
                  onClick={handleAddCard}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#3B5BDB] py-2 text-xs font-bold text-white transition hover:bg-[#324EC2]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add New Card to &ldquo;{activePage.navLabel}&rdquo;</span>
                </button>

                {activePage.cards.map((card, idx) => (
                  <div
                    key={card.id}
                    className="space-y-2.5 rounded-xl border border-white/10 bg-[#0B0E14] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold text-sky-300">
                        CARD 0{idx + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleMoveCard(idx, -1)}
                          disabled={idx === 0}
                          className="rounded p-1 text-slate-400 hover:bg-white/10 disabled:opacity-30"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveCard(idx, 1)}
                          disabled={idx === activePage.cards.length - 1}
                          className="rounded p-1 text-slate-400 hover:bg-white/10 disabled:opacity-30"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCard(card.id)}
                          className="rounded p-1 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    <MediaSlotField
                      src={card.imageUrl}
                      alt={card.title}
                      aspect="16:9"
                      presetFallbackId={card.presetFallbackId || "minimal-watch"}
                      onChangeImage={(nextUrl) =>
                        handleUpdateCard(card.id, { imageUrl: nextUrl })
                      }
                    />

                    <input
                      type="text"
                      value={card.title}
                      onChange={(e) =>
                        handleUpdateCard(card.id, { title: e.target.value })
                      }
                      placeholder="Card title"
                      className="h-8 w-full rounded-lg border border-white/10 bg-[#10141D] px-2.5 text-white focus:border-sky-500 focus:outline-none"
                    />
                    <textarea
                      rows={2}
                      value={card.description}
                      onChange={(e) =>
                        handleUpdateCard(card.id, {
                          description: e.target.value,
                        })
                      }
                      placeholder="Card description"
                      className="w-full rounded-lg border border-white/10 bg-[#10141D] p-2 text-white focus:border-sky-500 focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={card.badge || ""}
                        onChange={(e) =>
                          handleUpdateCard(card.id, { badge: e.target.value })
                        }
                        placeholder="Badge (optional)"
                        className="h-8 rounded-lg border border-white/10 bg-[#10141D] px-2.5 text-white focus:border-sky-500 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={card.price || ""}
                        onChange={(e) =>
                          handleUpdateCard(card.id, { price: e.target.value })
                        }
                        placeholder="Price (optional)"
                        className="h-8 rounded-lg border border-white/10 bg-[#10141D] px-2.5 text-white focus:border-sky-500 focus:outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
            </div>
            </>
          )}
        </aside>

        {/* Right Live Responsive Canvas */}
        <main className={`${smallScreenMode === "canvas" ? "flex" : "hidden"} min-w-0 flex-1 justify-center overflow-y-auto bg-[#080B10] md:flex`}>
          <StudioResponsiveViewportFrame device={viewport} themeMode={project.themeMode}>
            {blueprint ? (
              selectedBlogPost ? (
                <BlogPostArticleRenderer
                  post={selectedBlogPost}
                  accentHex={blueprint.theme.accentHex}
                  surfaceMode={
                    blueprint.theme.surfaceMode === "light" ? "light" : "dark"
                  }
                  onBackToBlog={() => setSelectedBlogPost(null)}
                />
              ) : (
                <MultiToolSiteRenderer
                  blueprint={blueprint}
                  blogPosts={builderBlogPosts}
                  editMode={true}
                  onOpenBlogPost={(post) => setSelectedBlogPost(post)}
                />
              )
            ) : (
              <ComposableSiteThemeScope
                presetId={project.themePresetId}
                mode={project.themeMode}
              >
              {/* Live Site Header */}
              <nav
                className="flex flex-wrap items-center justify-between gap-4 border-b px-6 py-4"
                style={{
                  backgroundColor: "var(--cw-bg)",
                  borderColor: "var(--cw-border)",
                  color: "var(--cw-text)",
                }}
              >
                <span className="text-sm font-bold">{doc.siteName}</span>
                <div className="flex flex-wrap gap-1.5">
                  {doc.pages.map((p) => {
                    const active = p.id === activePage?.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setActivePageId(p.id)}
                        className="rounded-lg px-3 py-1.5 text-xs font-semibold transition"
                        style={{
                          backgroundColor: active
                            ? "var(--cw-accent)"
                            : "transparent",
                          color: active
                            ? "var(--cw-accent-fg)"
                            : "var(--cw-text-muted)",
                        }}
                      >
                        {p.navLabel}
                      </button>
                    );
                  })}
                </div>
              </nav>

              {/* Hero */}
              {activePage && (
                <section
                  className="px-6 py-14 md:px-10"
                  style={{
                    backgroundColor: "var(--cw-bg)",
                    color: "var(--cw-text)",
                  }}
                >
                  <div className="mx-auto max-w-4xl">
                    <span
                      className="inline-flex rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider"
                      style={{
                        backgroundColor: "var(--cw-surface-alt)",
                        color: "var(--cw-accent-text)",
                        border: "1px solid var(--cw-border)",
                      }}
                    >
                      {activePage.heroEyebrow}
                    </span>
                    <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">
                      {activePage.heroTitle}
                    </h1>
                    <p
                      className="mt-3 max-w-2xl text-sm leading-relaxed sm:text-base"
                      style={{ color: "var(--cw-text-muted)" }}
                    >
                      {activePage.heroSubtitle}
                    </p>
                    <span
                      className="mt-6 inline-flex rounded-xl px-5 py-2.5 text-xs font-bold"
                      style={{
                        backgroundColor: "var(--cw-accent)",
                        color: "var(--cw-accent-fg)",
                      }}
                    >
                      {activePage.primaryCtaLabel}
                    </span>
                  </div>
                </section>
              )}

              {/* Live Cards Grid with Direct Click-to-Replace Media */}
              {activePage && (
                <section
                  className="px-6 py-12 md:px-10"
                  style={{
                    backgroundColor: "var(--cw-surface-alt)",
                    color: "var(--cw-text)",
                  }}
                >
                  <div className="mx-auto max-w-5xl">
                    <h2 className="text-lg font-bold">
                      {activePage.cardsHeading}
                    </h2>
                    <div className="mt-5 grid grid-cols-1 gap-5 @[640px]/site:grid-cols-2 @[920px]/site:grid-cols-3">
                      {activePage.cards.map((card) => (
                        <article
                          key={card.id}
                          className="overflow-hidden rounded-2xl p-3.5"
                          style={{
                            backgroundColor: "var(--cw-card)",
                            border: "1px solid var(--cw-border)",
                          }}
                        >
                          <MediaSlotField
                            src={card.imageUrl}
                            alt={card.title}
                            aspect="4:3"
                            presetFallbackId={
                              card.presetFallbackId || "minimal-watch"
                            }
                            onChangeImage={(nextUrl) =>
                              handleUpdateCard(card.id, { imageUrl: nextUrl })
                            }
                          />
                          <div className="mt-3 flex items-center justify-between gap-2">
                            {card.badge && (
                              <span
                                className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase"
                                style={{
                                  backgroundColor: "var(--cw-surface-alt)",
                                  color: "var(--cw-accent-text)",
                                }}
                              >
                                {card.badge}
                              </span>
                            )}
                            {card.price && (
                              <span className="font-mono text-xs font-bold">
                                {card.price}
                              </span>
                            )}
                          </div>
                          <h3 className="mt-2 text-sm font-bold">{card.title}</h3>
                          <p
                            className="mt-1 text-xs leading-relaxed"
                            style={{ color: "var(--cw-text-muted)" }}
                          >
                            {card.description}
                          </p>
                        </article>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              <footer
                className="border-t px-6 py-6 text-center text-xs"
                style={{
                  backgroundColor: "var(--cw-bg)",
                  borderColor: "var(--cw-border)",
                  color: "var(--cw-text-muted)",
                }}
              >
                {doc.siteName} · {doc.footerNote}
              </footer>
              </ComposableSiteThemeScope>
            )}
          </StudioResponsiveViewportFrame>
        </main>

        {/* Collapsible Right AI Director Drawer */}
        {blueprint && isDirectorOpen && (
          <aside className="absolute inset-y-[92px] right-0 z-20 flex w-full max-w-sm shrink-0 flex-col border-l border-white/[0.08] bg-[#0F131C] md:static md:w-80 lg:w-96">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-3 py-2.5">
              <span className="text-xs font-bold text-white">AI Director</span>
              <button
                type="button"
                aria-label="Close AI Director"
                onClick={() => setDirectorOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/5 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-3">
              <AiDirectorPanel
                blueprint={blueprint}
                onApplyBlueprint={handleBlueprintChange}
              />
            </div>
          </aside>
        )}
      </div>

      {blueprint && (
        <CustomToolSubmissionModal
          open={customToolModalOpen}
          siteId={project.id}
          onClose={() => setCustomToolModalOpen(false)}
        />
      )}

      {/* Publish Modal — Assigns Unique Public Slug */}
      {isPublishOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Publish website"
        >
          <form
            onSubmit={handlePublish}
            className="w-full max-w-md rounded-2xl border border-white/12 bg-[#10141D] p-5 text-slate-100 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="text-sm font-bold text-white">
                Publish Your Website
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
              <p className="text-[11px] text-slate-400">
                Your draft stays editable in My Websites. Republish anytime to update your live site.
              </p>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPublishOpen(false)}
                className="rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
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
