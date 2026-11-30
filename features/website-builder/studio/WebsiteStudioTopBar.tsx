"use client";

import React from "react";
import {
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Monitor,
  Moon,
  PanelRight,
  PenSquare,
  Redo2,
  Smartphone,
  Sun,
  Tablet,
  Undo2,
  UploadCloud,
} from "lucide-react";

export type StudioViewportDevice = "desktop" | "tablet" | "mobile";

export interface StudioPageOption {
  id: string;
  label: string;
}

export interface WebsiteStudioTopBarProps {
  projectName: string;
  saveStatus?: "saved" | "saving" | "unsaved" | "error";
  revisionNumber?: number;
  backHref?: string;
  backLabel?: string;
  onBack?: () => void;

  /** Viewport device switcher (Desktop | Tablet | Mobile) */
  device: StudioViewportDevice;
  onDeviceChange: (device: StudioViewportDevice) => void;

  /** Active page switcher (replaces duplicate inner LIVE CANVAS sub-bar) */
  pages?: StudioPageOption[];
  activePageId?: string;
  onPageChange?: (pageId: string) => void;

  /** Undo / Redo */
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;

  /** Single Preview toggle (replaces duplicate preview buttons) */
  isPreviewMode: boolean;
  onTogglePreview: () => void;

  /** Collapsible Right AI Director toggle (collapsed by default) */
  isDirectorOpen: boolean;
  onToggleDirector: () => void;

  /** Optional Write Blog Post bridge */
  writeBlogHref?: string;
  onWriteBlog?: () => void;

  /** Optional unified theme toggle */
  themeMode?: "light" | "dark";
  onToggleTheme?: () => void;

  /** Primary Publish CTA (only solid primary CTA in the top bar) */
  isPublishing?: boolean;
  publishLabel?: string;
  onPublish: () => void;
}

export function WebsiteStudioTopBar({
  projectName,
  saveStatus = "saved",
  revisionNumber,
  backHref = "/ai-website-builder",
  backLabel = "My Websites",
  onBack,
  device,
  onDeviceChange,
  pages,
  activePageId,
  onPageChange,
  canUndo = false,
  canRedo = false,
  onUndo,
  onRedo,
  isPreviewMode,
  onTogglePreview,
  isDirectorOpen,
  onToggleDirector,
  writeBlogHref,
  onWriteBlog,
  themeMode,
  onToggleTheme,
  isPublishing = false,
  publishLabel = "Publish",
  onPublish,
}: WebsiteStudioTopBarProps) {
  const statusText =
    saveStatus === "saving"
      ? "Saving..."
      : saveStatus === "unsaved"
        ? "Unsaved changes"
        : saveStatus === "error"
          ? "Save failed"
          : revisionNumber !== undefined
            ? `Saved · Rev ${revisionNumber}`
            : "Saved";

  return (
    <header className="sticky top-0 z-40 flex h-[52px] w-full shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-3 text-slate-900 dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-100">
      {/* Left: Back link + Project name + quiet save status */}
      <div className="flex min-w-0 items-center gap-2.5">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-100"
            title={backLabel}
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">{backLabel}</span>
          </button>
        ) : (
          <a
            href={backHref}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-100"
            title={backLabel}
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">{backLabel}</span>
          </a>
        )}

        <span className="h-4 w-px bg-slate-200 dark:bg-white/10" aria-hidden="true" />

        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100 max-w-[160px] md:max-w-[220px]">
            {projectName || "Untitled Website"}
          </span>
          <span
            className="hidden items-center gap-1 text-xs text-slate-500 dark:text-slate-400 lg:inline-flex"
            aria-live="polite"
          >
            {saveStatus === "saving" ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : saveStatus === "saved" ? (
              <Check className="h-3 w-3 text-emerald-500" />
            ) : null}
            <span className="tabular-nums">{statusText}</span>
          </span>
        </div>
      </div>

      {/* Center: Device switcher + Active Page switcher */}
      <div className="flex items-center gap-2">
        {pages && pages.length > 1 && onPageChange ? (
          <select
            aria-label="Active page"
            value={activePageId ?? pages[0]?.id}
            onChange={(e) => onPageChange(e.target.value)}
            className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 outline-none transition-colors hover:border-slate-300 focus:border-[#3B5BDB] dark:border-white/10 dark:bg-[#181C24] dark:text-slate-200 dark:focus:border-[#4F6BFF]"
          >
            {pages.map((page) => (
              <option key={page.id} value={page.id}>
                {page.label}
              </option>
            ))}
          </select>
        ) : null}

        <div
          role="group"
          aria-label="Viewport preview size"
          className="hidden items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-white/10 dark:bg-[#0F1116] md:flex"
        >
          {(
            [
              { id: "desktop", label: "Desktop", Icon: Monitor },
              { id: "tablet", label: "Tablet", Icon: Tablet },
              { id: "mobile", label: "Mobile", Icon: Smartphone },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = device === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onDeviceChange(id)}
                title={label}
                aria-label={label}
                aria-pressed={active}
                className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                  active
                    ? "bg-white text-slate-900 shadow-xs dark:bg-[#1E232E] dark:text-white"
                    : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Undo/Redo + Single Preview toggle + Write Blog + AI Director + Publish */}
      <div className="flex items-center gap-1.5">
        {onUndo && onRedo ? (
          <div className="hidden items-center gap-0.5 xl:flex">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              title="Undo"
              aria-label="Undo"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-35 dark:text-slate-400 dark:hover:bg-white/[0.06]"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              title="Redo"
              aria-label="Redo"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-35 dark:text-slate-400 dark:hover:bg-white/[0.06]"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}

        {writeBlogHref || onWriteBlog ? (
          onWriteBlog ? (
            <button
              type="button"
              onClick={onWriteBlog}
              className="hidden h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.06] lg:inline-flex"
            >
              <PenSquare className="h-3.5 w-3.5" />
              <span>Write Blog</span>
            </button>
          ) : (
            <a
              href={writeBlogHref}
              className="hidden h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.06] lg:inline-flex"
            >
              <PenSquare className="h-3.5 w-3.5" />
              <span>Write Blog</span>
            </a>
          )
        ) : null}

        <button
          type="button"
          onClick={onTogglePreview}
          aria-pressed={isPreviewMode}
          className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
            isPreviewMode
              ? "border-[#3B5BDB]/40 bg-[#3B5BDB]/10 text-[#3B5BDB] dark:border-[#4F6BFF]/40 dark:bg-[#4F6BFF]/15 dark:text-[#8BA3FF]"
              : "border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.06]"
          }`}
        >
          {isPreviewMode ? (
            <EyeOff className="h-3.5 w-3.5" />
          ) : (
            <Eye className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">
            {isPreviewMode ? "Exit Preview" : "Preview"}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleDirector}
          aria-pressed={isDirectorOpen}
          title="Toggle AI Studio Director"
          className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
            isDirectorOpen
              ? "border-[#3B5BDB]/40 bg-[#3B5BDB]/10 text-[#3B5BDB] dark:border-[#4F6BFF]/40 dark:bg-[#4F6BFF]/15 dark:text-[#8BA3FF]"
              : "border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.06]"
          }`}
        >
          <PanelRight className="h-3.5 w-3.5" />
          <span className="hidden md:inline">AI Director</span>
        </button>

        {onToggleTheme ? (
          <button
            type="button"
            onClick={onToggleTheme}
            title="Switch theme"
            aria-label="Switch theme"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.06]"
          >
            {themeMode === "dark" ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>
        ) : null}

        <button
          type="button"
          onClick={onPublish}
          disabled={isPublishing}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#324EC2] disabled:opacity-60 dark:bg-[#4F6BFF] dark:hover:bg-[#3F5AEF]"
        >
          {isPublishing ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <UploadCloud className="h-3.5 w-3.5" />
          )}
          <span>{isPublishing ? "Publishing..." : publishLabel}</span>
        </button>
      </div>
    </header>
  );
}
