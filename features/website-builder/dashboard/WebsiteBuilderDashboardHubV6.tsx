"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { authorizedWebsiteFetch } from "../lib/supabase/browser";
import {
  ArrowRight,
  Copy,
  ExternalLink,
  Globe,
  Layers,
  LayoutTemplate,
  Pencil,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  CURATED_TEMPLATES_V6,
  deleteWebsiteProjectV6,
  duplicateWebsiteProjectV6,
  getEditorHrefForProjectV6,
  getPublishedHrefForProjectV6,
  listWebsiteProjectsV6,
  type WebsiteProjectRecordV6,
} from "./website-projects-store-v6";

type HostedWebsite = { projectId: string; name: string; publicSlug: string | null };

function HostedWebsites() {
  const [websites, setWebsites] = useState<HostedWebsite[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    authorizedWebsiteFetch("/api/website-builder/overview", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load hosted websites.");
        const result = await response.json();
        if (controller.signal.aborted) return;
        setWebsites(result.websites ?? []);
        setStatus("ready");
      })
      .catch(() => { if (!controller.signal.aborted) setStatus("error"); });
    return () => controller.abort();
  }, [attempt]);

  if (status === "loading") return <p className="mt-5 text-sm text-slate-400" role="status">Loading your hosted websites…</p>;
  if (status === "error") return <p className="mt-5 text-sm text-slate-300" role="alert">
    Hosted websites could not load. <button className="underline" type="button" onClick={() => {
      setStatus("loading");
      setAttempt((value) => value + 1);
    }}>Retry</button>
  </p>;
  if (!websites.length) return null;

  return <section className="mt-8" aria-labelledby="hosted-websites">
    <h2 id="hosted-websites" className="mb-3 text-lg font-semibold">Hosted websites</h2>
    <ul className="divide-y divide-white/10 rounded-xl border border-white/10 bg-[#10141D]">
      {websites.map((site) => <li key={site.projectId} className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
        <Link className="mr-auto min-w-0 break-words font-semibold hover:underline" href={`/ai-website-builder/studio/${encodeURIComponent(site.projectId)}`}>
          {site.name}
        </Link>
        {site.publicSlug ? <Link className="text-sky-300 hover:underline" href={`/p/${encodeURIComponent(site.publicSlug)}`}>View live</Link> : <span className="text-slate-400">Draft</span>}
      </li>)}
    </ul>
  </section>;
}

export interface WebsiteBuilderDashboardHubV6Props {
  initialPrompt?: string;
}

/**
 * Unified Website Builder Dashboard Hub (V6 Phase 2):
 * Lives inside /studio/website-builder (authenticated dashboard).
 * Exposes exactly TWO clear creation pathways (Curated Templates + Visual Drag & Drop)
 * and lists all user Drafts & Published websites in one clean place.
 */
export function WebsiteBuilderDashboardHubV6({
  initialPrompt = "",
}: WebsiteBuilderDashboardHubV6Props) {
  const [projects, setProjects] = useState<WebsiteProjectRecordV6[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | "draft" | "published">(
    "all",
  );
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setProjects(listWebsiteProjectsV6());
  }, []);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        (p.templateSlug || "").toLowerCase().includes(q) ||
        (p.publicSlug || "").toLowerCase().includes(q)
      );
    });
  }, [projects, statusFilter, searchQuery]);

  const draftCount = projects.filter((p) => p.status === "draft").length;
  const publishedCount = projects.filter((p) => p.status === "published").length;

  const handleDuplicate = (id: string) => {
    duplicateWebsiteProjectV6(id);
    setProjects(listWebsiteProjectsV6());
  };

  const handleDelete = (id: string) => {
    deleteWebsiteProjectV6(id);
    setProjects(listWebsiteProjectsV6());
  };

  const visualHref = initialPrompt.trim()
    ? `/studio/website-builder/new/visual?prompt=${encodeURIComponent(initialPrompt.trim())}`
    : "/studio/website-builder/new/visual";

  return (
    <div
      data-testid="v6-website-builder-dashboard-hub"
      className="mx-auto max-w-6xl px-4 py-8 text-slate-100 sm:px-6 lg:px-8"
    >
      {/* Top Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-[11px] font-semibold text-sky-300">
            <Globe className="h-3.5 w-3.5" />
            Website Builder Workspace
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            My Websites &amp; Drafts
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Preview curated templates before creating a draft, or design freely with our visual drag-and-drop builder.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="rounded-xl border border-white/10 bg-[#10141D] px-3.5 py-2">
            <span className="text-slate-400">Drafts:</span>{" "}
            <span className="font-mono font-bold text-amber-300">{draftCount}</span>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#10141D] px-3.5 py-2">
            <span className="text-slate-400">Published:</span>{" "}
            <span className="font-mono font-bold text-emerald-300">
              {publishedCount}
            </span>
          </div>
        </div>
      </div>

      <HostedWebsites />

      {/* Optional Prompt Carryover Banner (from /ai-website-builder landing CTA) */}
      {initialPrompt.trim() && (
        <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-sky-500/35 bg-sky-500/[0.08] p-4 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-bold text-sky-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Your website idea is ready</span>
            </div>
            <p className="mt-1 truncate text-sm text-white">
              &ldquo;{initialPrompt.trim()}&rdquo;
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link
              href={visualHref}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#3B5BDB] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#324EC2]"
            >
              <span>Build Visually (Drag &amp; Drop)</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/studio/website-builder/templates"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
            >
              <span>Browse Templates</span>
            </Link>
          </div>
        </div>
      )}

      {/* Exactly TWO Clear Creation Pathways */}
      <section aria-label="Create a new website" className="mt-8">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Choose How to Build
        </h2>

        <div className="mt-3 grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Pathway 1: Curated Templates */}
          <div
            data-testid="v6-pathway-templates"
            className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#10141D] p-6 transition hover:border-sky-500/45"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-300">
                  <LayoutTemplate className="h-5 w-5" />
                </span>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
                  {CURATED_TEMPLATES_V6.length} Curated Templates
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold text-white">
                Start From a Curated Template
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Preview any fixed template live first without creating a draft. Click{" "}
                <strong className="text-slate-200">Use &amp; Edit</strong> when ready to clone it into your dashboard with custom pages, cards, and image uploads.
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4">
              <span className="text-[11px] text-slate-400">
                Preview → Clone to Draft → Publish
              </span>
              <Link
                href="/studio/website-builder/templates"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-sky-500 hover:text-slate-950"
              >
                <span>Browse Templates</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Pathway 2: Visual Drag & Drop Builder */}
          <div
            data-testid="v6-pathway-visual"
            className="flex flex-col justify-between rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.05] p-6 transition hover:border-emerald-400/60"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
                  <Layers className="h-5 w-5" />
                </span>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
                  Drag &amp; Drop Visual Builder
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold text-white">
                Build Visually (Drag &amp; Drop)
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                Give your site a title and optional AI prompt, then arrange hero blocks, e-commerce product grids, galleries, and sections visually — saved cleanly as a draft in your dashboard.
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4">
              <span className="text-[11px] text-slate-400">
                Title &amp; Prompt → Visual Draft → Publish
              </span>
              <Link
                href={visualHref}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#3B5BDB] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#324EC2]"
              >
                <span>New Visual Site</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* My Sites List (Unified Drafts & Published) */}
      <section aria-label="My saved websites" className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center rounded-xl border border-white/10 bg-[#10141D] p-1 text-xs">
            {(
              [
                { id: "all", label: `All (${projects.length})` },
                { id: "draft", label: `Drafts (${draftCount})` },
                { id: "published", label: `Published (${publishedCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                  statusFilter === tab.id
                    ? "bg-[#3B5BDB] text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your sites..."
              className="h-9 w-full rounded-xl border border-white/10 bg-[#10141D] pl-8 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
            />
          </div>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-white/15 bg-[#10141D]/60 px-6 py-12 text-center">
            <p className="text-sm font-semibold text-white">
              {projects.length === 0
                ? "No website drafts yet"
                : "No websites match this filter"}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Preview a curated template above or start a new visual drag-and-drop site to create your first draft.
            </p>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => {
              const editHref = getEditorHrefForProjectV6(project);
              const publishedHref = getPublishedHrefForProjectV6(project);
              const isPublished = project.status === "published" && project.publicSlug;
              return (
                <article
                  key={project.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#10141D] p-4 transition hover:border-white/25"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                          project.builderMode === "visual"
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-sky-500/15 text-sky-300"
                        }`}
                      >
                        {project.builderMode === "visual"
                          ? "Visual Drag & Drop"
                          : "Curated Template"}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          isPublished
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-amber-500/15 text-amber-300"
                        }`}
                      >
                        {isPublished ? "Published" : "Draft"}
                      </span>
                    </div>

                    <h3 className="mt-3 truncate text-sm font-bold text-white">
                      {project.title}
                    </h3>
                    <p className="mt-1 truncate font-mono text-[11px] text-slate-400">
                      {isPublished
                        ? publishedHref
                        : `Draft · ${project.id}`}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-3">
                    <Link
                      href={editHref}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#324EC2]"
                    >
                      <Pencil className="h-3 w-3" />
                      <span>Open Editor</span>
                    </Link>

                    <div className="flex items-center gap-1">
                      {publishedHref && (
                        <Link
                          href={publishedHref}
                          target="_blank"
                          title="Open live published site"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDuplicate(project.id)}
                        title="Duplicate as draft"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(project.id)}
                        title="Delete project"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 text-slate-400 hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
