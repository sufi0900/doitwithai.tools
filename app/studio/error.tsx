"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, Home, RefreshCw, RotateCcw } from "lucide-react";
import {
  attemptOneTimeChunkReload,
  forceHardRefresh,
  isStaleDeploymentChunkError,
} from "@/lib/studio/chunk-recovery";

/**
 * Global Error Boundary for /studio/* routes.
 * - Automatically recovers from stale Next.js JS chunk mismatches after fresh deployments
 *   via a cooldown-guarded reload (no manual hard refresh needed).
 * - Preserves one-click Retry Panel + full Reload Studio + Workspace Hub escape hatch.
 */
export default function StudioErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [reloadingForUpdate, setReloadingForUpdate] = useState(false);

  useEffect(() => {
    console.error("[StudioErrorBoundary]", error?.digest || error?.message);
    if (isStaleDeploymentChunkError(error)) {
      const triggered = attemptOneTimeChunkReload("studio-error-boundary");
      if (triggered) {
        setReloadingForUpdate(true);
      }
    }
  }, [error]);

  return (
    <div
      data-testid="studio-error-boundary"
      className="flex min-h-[70vh] items-center justify-center bg-[#F8FAFC] px-4 py-12 text-slate-900 dark:bg-[#14171D] dark:text-slate-100"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-white/[0.08] dark:bg-[#181C24]">
        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400">
          <AlertTriangle size={20} aria-hidden="true" />
        </span>

        <h1 className="mt-4 text-base font-semibold tracking-tight text-slate-900 dark:text-white">
          {reloadingForUpdate
            ? "Applying latest Studio update…"
            : "This workspace panel hit a temporary snag"}
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          {reloadingForUpdate
            ? "A new Studio build was just deployed. Reloading fresh assets automatically—your saved data is safe."
            : "Your saved websites, keywords, and articles are safe. Reload Studio to fetch the latest bundle, retry this panel, or return to the Workspace Hub."}
        </p>

        {error?.digest && (
          <p className="mt-3 font-mono text-[11px] text-slate-400">
            Reference: {error.digest}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => void forceHardRefresh()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#364FC7] dark:bg-[#4F6BFF] dark:hover:bg-[#435EE8]"
          >
            <RefreshCw size={13} aria-hidden="true" />
            <span>Retry (Hard Refresh)</span>
          </button>
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
          >
            <RotateCcw size={13} aria-hidden="true" />
            <span>Retry Panel</span>
          </button>
          <a
            href="/studio"
            onClick={(e) => {
              e.preventDefault();
              void forceHardRefresh("/studio");
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
          >
            <Home size={13} aria-hidden="true" />
            <span>Workspace Hub</span>
          </a>
        </div>
      </div>
    </div>
  );
}
