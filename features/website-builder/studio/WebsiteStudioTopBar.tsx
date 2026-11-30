"use client";

import React from "react";
import {
  ArrowLeft,
  Check,
  Clock3,
  Ellipsis,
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
import styles from "./website-studio.module.css";

export type StudioViewportDevice = "desktop" | "tablet" | "mobile";

const devices = [
  { id: "desktop", label: "Desktop", Icon: Monitor },
  { id: "tablet", label: "Tablet", Icon: Tablet },
  { id: "mobile", label: "Mobile", Icon: Smartphone },
] as const;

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
  accountEmail?: string;
  onOpenHistory?: () => void;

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
  onToggleTheme?: () => void;

  /** Primary Publish CTA (only solid primary CTA in the top bar) */
  isPublishing?: boolean;
  publishLabel?: string;
  publishStatus?: string;
  onPublish: () => void;
}

export function WebsiteStudioTopBar({
  projectName,
  saveStatus = "saved",
  revisionNumber,
  backHref = "/ai-website-builder",
  backLabel = "My Websites",
  onBack,
  accountEmail,
  onOpenHistory,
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
  onToggleTheme,
  isPublishing = false,
  publishLabel = "Publish",
  publishStatus,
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
    <header className={`${styles.topBar} relative z-40 flex h-[52px] w-full shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-3 text-slate-900 dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-100`}>
      {/* Left: Back link + Project name + quiet save status */}
      <div className="flex min-w-0 flex-1 items-center gap-1 sm:gap-2">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-100"
            title={backLabel}
            aria-label={backLabel}
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden xl:inline">{backLabel}</span>
          </button>
        ) : (
          <a
            href={backHref}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-100"
            title={backLabel}
            aria-label={backLabel}
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden xl:inline">{backLabel}</span>
          </a>
        )}

        <span className="hidden h-4 w-px shrink-0 bg-slate-200 dark:bg-white/10 sm:block" aria-hidden="true" />

        <div className="flex min-w-0 items-center gap-2">
          <span title={projectName || "Untitled Website"} className="truncate text-xs sm:text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100 max-w-[160px] md:max-w-[220px]">
            {projectName || "Untitled Website"}
          </span>
          <span
            className="hidden shrink-0 items-center gap-1 whitespace-nowrap text-xs text-slate-500 dark:text-slate-400 xl:inline-flex"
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
      <div className="flex shrink-0 items-center gap-2">
        {pages && pages.length > 1 && onPageChange ? (
          <select
            aria-label="Active page"
            value={activePageId ?? pages[0]?.id}
            onChange={(e) => onPageChange(e.target.value)}
            className="h-8 w-[4.6rem] truncate rounded-lg border border-slate-200 bg-slate-50 px-1.5 text-xs font-medium sm:w-28 sm:px-2.5 xl:w-32 text-slate-700 outline-none transition-colors hover:border-slate-300 focus:border-[#3B5BDB] dark:border-white/10 dark:bg-[#181C24] dark:text-slate-200 dark:focus:border-[#4F6BFF]"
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
          {devices.map(({ id, label, Icon }) => {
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
      <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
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
          aria-label={isPreviewMode ? "Exit Preview" : "Preview"}
          title={isPreviewMode ? "Exit Preview" : "Preview"}
          className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2 sm:px-2.5 text-xs font-medium transition-colors ${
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
          aria-expanded={isDirectorOpen}
          aria-label="Toggle AI Studio Director"
          title="Toggle AI Studio Director"
          className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2 sm:px-2.5 text-xs font-medium transition-colors ${
            isDirectorOpen
              ? "border-[#3B5BDB]/40 bg-[#3B5BDB]/10 text-[#3B5BDB] dark:border-[#4F6BFF]/40 dark:bg-[#4F6BFF]/15 dark:text-[#8BA3FF]"
              : "border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.06]"
          }`}
        >
          <PanelRight className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">AI Director</span>
        </button>

        {onToggleTheme ? (
          <button
            type="button"
            onClick={onToggleTheme}
            title="Switch theme"
            aria-label="Switch theme"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.06]"
          >
            <Moon className="h-3.5 w-3.5 dark:hidden" />
            <Sun className="hidden h-3.5 w-3.5 dark:block" />
          </button>
        ) : null}

        <details
          className={`${styles.moreActions} relative ${onOpenHistory || accountEmail ? "" : "xl:hidden"}`}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
          }}
          onKeyDown={(event) => {
            if (event.key !== "Escape" || !event.currentTarget.open) return;
            event.currentTarget.open = false;
            event.currentTarget.querySelector("summary")?.focus();
          }}
        >
          <summary title="More studio actions" aria-label="More studio actions" className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-slate-400 dark:hover:bg-white/[0.06]">
            <Ellipsis size={16} aria-hidden="true" />
          </summary>
          <div className="absolute right-0 top-full mt-2 grid w-44 gap-1 rounded-lg border border-slate-200 bg-white p-2 text-xs shadow-lg dark:border-white/10 dark:bg-[#181C24]">
            <div className="px-2 py-1 text-slate-500 dark:text-slate-400 xl:hidden" aria-live="polite">{statusText}</div>
            <label className="grid gap-1 px-2 py-1 md:hidden">
              Preview device
              <select
                value={device}
                onChange={(event) => {
                  const selected = devices.find(({ id }) => id === event.target.value);
                  if (selected) onDeviceChange(selected.id);
                }}
                className="min-h-8 rounded-md border border-slate-200 bg-white px-1 dark:border-white/10 dark:bg-[#181C24]"
              >
                {devices.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
              </select>
            </label>
            {onUndo && onRedo && (
              <div className="grid grid-cols-2 xl:hidden">
                <button type="button" onClick={onUndo} disabled={!canUndo} className={styles.menuAction}><Undo2 size={14} />Undo</button>
                <button type="button" onClick={onRedo} disabled={!canRedo} className={styles.menuAction}><Redo2 size={14} />Redo</button>
              </div>
            )}
            {(onWriteBlog || writeBlogHref) && (
              <div className="lg:hidden">
                {onWriteBlog ? (
                  <button type="button" onClick={onWriteBlog} className={styles.menuAction}><PenSquare size={14} />Write Blog</button>
                ) : (
                  <a href={writeBlogHref} className={styles.menuAction}><PenSquare size={14} />Write Blog</a>
                )}
              </div>
            )}
            {onOpenHistory && (
              <button type="button" onClick={(event) => {
                event.currentTarget.closest("details")?.removeAttribute("open");
                onOpenHistory();
              }} className={styles.menuAction}><Clock3 size={14} />Revision history</button>
            )}
            {accountEmail && <span className="truncate px-2 py-1 text-slate-500 dark:text-slate-400" title={accountEmail}>{accountEmail}</span>}
          </div>
        </details>

        <button
          type="button"
          onClick={onPublish}
          disabled={isPublishing}
          aria-label={isPublishing ? "Publishing" : publishLabel}
          title={publishStatus ? `${publishLabel} · ${publishStatus}` : publishLabel}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-2 text-xs sm:px-3 font-semibold text-white transition-colors hover:bg-[#324EC2] disabled:opacity-60 dark:bg-[#4F6BFF] dark:hover:bg-[#3F5AEF]"
        >
          {isPublishing ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <UploadCloud className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">{isPublishing ? "Publishing..." : publishLabel}</span>
        </button>
      </div>
    </header>
  );
}
