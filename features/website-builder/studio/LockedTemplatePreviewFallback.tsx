"use client";

import React from "react";
import { ArrowLeft, ArrowRight, FileText, Wrench } from "lucide-react";

export interface LockedTemplatePreviewFallbackProps {
  templateName: string;
  sectionLabel?: string;
  isStudioEditMode?: boolean;
  onReturnHome: () => void;
  onAddFirstItem?: () => void;
}

/**
 * Phase V2-5 — Safe Empty-Collection Fallback Card.
 *
 * Replaces the raw blank screen (`"Create an item to preview it here."`)
 * shown in the walkthrough video (`00:14`, `00:59`, `02:25`) whenever a user
 * navigates to a collection page (`Tools`, `Projects`, or `Blog`) that has zero
 * items or an unresolved item ID.
 */
export function LockedTemplatePreviewFallback({
  templateName,
  sectionLabel = "Section",
  isStudioEditMode = false,
  onReturnHome,
  onAddFirstItem,
}: LockedTemplatePreviewFallbackProps) {
  return (
    <section className="mx-auto flex min-h-[380px] max-w-2xl flex-col items-center justify-center px-5 py-16 text-center">
      <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-xs dark:border-white/[0.08] dark:bg-[#181C24]">
        <span className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
          {sectionLabel.toLowerCase().includes("tool") ? (
            <Wrench className="h-4 w-4" />
          ) : (
            <FileText className="h-4 w-4" />
          )}
        </span>

        <h2 className="mt-4 text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {sectionLabel} Preview · {templateName}
        </h2>

        <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          {isStudioEditMode
            ? `No items are currently selected in ${sectionLabel}. Return to the homepage overview or add an item from the left inspector.`
            : `You are viewing the live ${templateName} preview. Return to the main homepage to explore all sections.`}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onReturnHome}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#324EC2] dark:bg-[#4F6BFF] dark:hover:bg-[#3F5AEF]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Homepage</span>
          </button>

          {isStudioEditMode && onAddFirstItem ? (
            <button
              type="button"
              onClick={onAddFirstItem}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-[#14171D] dark:text-slate-200 dark:hover:bg-white/[0.06]"
            >
              <span>Open {sectionLabel} Inspector</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
