"use client";

import React from "react";
import { Info, X } from "lucide-react";
import styles from "./website-studio.module.css";
import { isWebsiteVoiceAgentEnabled } from "../voice/voice-feature-flag";

export interface HeldOnboardingItem {
  label: string;
  value: string;
  reason: string;
}

export interface WebsiteStudioDirectorDrawerProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  heldItems?: HeldOnboardingItem[];
  onDismissHeldItems?: () => void;
  children: React.ReactNode;
}

/**
 * Collapsible Right AI Studio Director shell.
 * Defaults to collapsed in `portfolio-studio.tsx` so the live website canvas
 * renders at realistic desktop proportions instead of a cramped 3-column split.
 */
export function WebsiteStudioDirectorDrawer({
  open,
  onClose,
  title = "AI Studio Director",
  heldItems,
  onDismissHeldItems,
  children,
}: WebsiteStudioDirectorDrawerProps) {
  if (!open) {
    return null;
  }

  const voiceEnabled = isWebsiteVoiceAgentEnabled();

  return (
    <aside
      aria-label={title}
      className="fixed bottom-0 right-0 top-[52px] z-30 flex w-full flex-col sm:max-w-[360px] border-l border-slate-200 bg-white shadow-xl dark:border-white/[0.08] dark:bg-[#14171D] xl:static xl:inset-auto xl:z-auto xl:h-full xl:w-[340px] xl:shrink-0 xl:shadow-none"
    >
      {/* Clean single-row header */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-slate-200 px-3.5 dark:border-white/[0.08]">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {title}
          </h2>
          <span className="rounded-md border border-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:border-white/10 dark:text-slate-400">
            {voiceEnabled ? "Text & Voice" : "Text Mode"}
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close AI Studio Director"
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-100"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Optional Held Onboarding Notes (Phase W4 schema-safe hold queue) */}
      {heldItems && heldItems.length > 0 ? (
        <div className="shrink-0 border-b border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-white/[0.08] dark:bg-[#181C24]">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
              <Info className="h-3.5 w-3.5 text-[#3B5BDB] dark:text-[#4F6BFF]" />
              Held from brief ({heldItems.length})
            </span>
            {onDismissHeldItems ? (
              <button
                type="button"
                onClick={onDismissHeldItems}
                className="text-[11px] text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              >
                Dismiss
              </button>
            ) : null}
          </div>
          <ul className="mt-1.5 space-y-1 text-[11px] text-slate-600 dark:text-slate-400">
            {heldItems.map((item, idx) => (
              <li key={`${item.label}-${idx}`} className="truncate">
                <strong className="font-medium text-slate-800 dark:text-slate-200">
                  {item.label}:
                </strong>{" "}
                {item.value} — <span className="italic">{item.reason}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Main Director chat / controls body */}
      <div className={styles.directorBody}>{children}</div>
    </aside>
  );
}
