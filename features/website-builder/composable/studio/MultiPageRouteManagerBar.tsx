"use client";

import React, { useState } from "react";
import {
  FileText,
  Plus,
  Copy,
  Trash2,
  Home,
  Check,
  AlertCircle
} from "lucide-react";
import type { BlueprintPageSpec } from "../blueprints/pro-industry-blueprints-v4";

/**
 * Deterministically normalizes a user-entered page slug into a clean route path
 * (e.g. "Pricing & ROI!!" -> "/pricing-roi").
 */
export function sanitizeRouteSlugV4(raw: string): string {
  const trimmed = (raw || "").trim().toLowerCase();
  if (!trimmed || trimmed === "/") return "/";
  const cleaned = trimmed
    .replace(/^\/+/, "")
    .replace(/[^a-z0-9-_\/]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return cleaned ? `/${cleaned}` : "/";
}

export interface MultiPageRouteManagerBarProps {
  pages: BlueprintPageSpec[];
  activePageId: string;
  onSelectPage: (pageId: string) => void;
  onCreatePage: (newPage: BlueprintPageSpec) => void;
  onDuplicatePage: (sourcePageId: string) => void;
  onDeletePage: (pageId: string) => void;
}

export function MultiPageRouteManagerBar({
  pages,
  activePageId,
  onSelectPage,
  onCreatePage,
  onDuplicatePage,
  onDeletePage
}: MultiPageRouteManagerBarProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activePage = pages.find((p) => p.id === activePageId) || pages[0];

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) {
      setErrorMsg("Enter a page title.");
      return;
    }
    const slug = sanitizeRouteSlugV4(newSlug || title);
    const duplicate = pages.some((p) => p.slug.toLowerCase() === slug);
    if (duplicate) {
      setErrorMsg(`Route ${slug} already exists in this site.`);
      return;
    }

    const id = `page-${slug.replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`;
    const created: BlueprintPageSpec = {
      id,
      slug,
      title,
      navLabel: title,
      seoTitle: `${title} | Overview`,
      seoDescription: `Explore ${title} featuring high-contrast composable sections and verified workflows.`,
      surfaceCadenceSummary: "Midnight Header -> Crisp Light Hero -> Midnight Footer",
      blocks: [
        {
          id: `${id}-header`,
          type: "MegaHeaderBlock",
          props: {
            brandName: "Workspace",
            brandBadge: title.toUpperCase(),
            surface: "midnight-dark",
            stickyBlur: true,
            showThemeToggle: true
          }
        },
        {
          id: `${id}-hero`,
          type: "CenteredHeroBlock",
          props: {
            eyebrow: title.toUpperCase(),
            heading: `${title} Overview`,
            subheading: "Customize this page with any of the 59 Composable V4 blocks.",
            surface: "crisp-light"
          }
        },
        {
          id: `${id}-footer`,
          type: "RichMultiColumnFooterBlock",
          props: {
            brandName: "Workspace",
            surface: "midnight-dark"
          }
        }
      ]
    };

    onCreatePage(created);
    setNewTitle("");
    setNewSlug("");
    setErrorMsg(null);
    setIsAdding(false);
  };

  return (
    <div
      className="flex flex-col gap-2.5 rounded-xl border border-slate-800 bg-slate-900/95 px-4 py-2.5 text-xs text-slate-200 shadow-sm"
      role="navigation"
      aria-label="Multi-page route manager"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Page Route Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Pages ({pages.length}):
          </span>
          {pages.map((page) => {
            const isActive = page.id === activePage?.id;
            const isRoot = page.slug === "/";
            return (
              <button
                key={page.id}
                type="button"
                onClick={() => onSelectPage(page.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-medium transition ${
                  isActive
                    ? "border-emerald-500/80 bg-emerald-500/15 text-white"
                    : "border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700 hover:text-white"
                }`}
              >
                {isRoot ? (
                  <Home className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <FileText className="h-3.5 w-3.5 text-slate-400" />
                )}
                <span>{page.navLabel || page.title}</span>
                <code className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                  {page.slug}
                </code>
                <span className="text-[10px] text-slate-400">
                  ({page.blocks.length})
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setIsAdding(!isAdding);
              setErrorMsg(null);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-dashed border-slate-700 px-2.5 py-1.5 text-xs font-medium text-emerald-400 transition hover:border-emerald-500 hover:bg-emerald-500/10"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Page</span>
          </button>
        </div>

        {/* Active Page Quick Actions */}
        {activePage && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onDuplicatePage(activePage.id)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:border-slate-700 hover:text-white"
              title="Duplicate current page and all sections"
            >
              <Copy className="h-3 w-3" />
              <span>Clone Page</span>
            </button>
            {activePage.slug !== "/" && pages.length > 1 && (
              <button
                type="button"
                onClick={() => onDeletePage(activePage.id)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-[11px] font-medium text-rose-300 transition hover:border-rose-500/40 hover:bg-rose-500/10"
                title="Delete current subpage"
              >
                <Trash2 className="h-3 w-3" />
                <span>Delete Page</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Inline Add Page Drawer Row */}
      {isAdding && (
        <form
          onSubmit={handleAddSubmit}
          className="flex flex-wrap items-center gap-2 border-t border-slate-800 pt-2.5"
        >
          <input
            type="text"
            value={newTitle}
            onChange={(e) => {
              setNewTitle(e.target.value);
              if (!newSlug) {
                setNewSlug(sanitizeRouteSlugV4(e.target.value));
              }
            }}
            placeholder="Page Title (e.g. Security & Trust)"
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
          />
          <input
            type="text"
            value={newSlug}
            onChange={(e) => setNewSlug(e.target.value)}
            placeholder="/security"
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 font-mono text-xs text-emerald-300 focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
          >
            <Check className="h-3.5 w-3.5" />
            Create Route
          </button>
          {errorMsg && (
            <span className="inline-flex items-center gap-1 text-xs text-amber-300">
              <AlertCircle className="h-3.5 w-3.5" />
              {errorMsg}
            </span>
          )}
        </form>
      )}
    </div>
  );
}
