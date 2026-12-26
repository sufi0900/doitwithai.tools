"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, Home, RefreshCw, RotateCcw } from "lucide-react";
import {
  attemptOneTimeChunkReload,
  forceHardRefresh,
  isStaleDeploymentChunkError,
} from "@/lib/studio/chunk-recovery";

/**
 * Root Error Boundary for public & shared routes.
 * Automatically recovers from stale Next.js chunk hashes after a fresh deployment
 * so users never get stuck needing a manual hard refresh.
 */
export default function RootErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [reloadingForUpdate, setReloadingForUpdate] = useState(false);

  useEffect(() => {
    console.error("[RootErrorBoundary]", error?.digest || error?.message);
    if (isStaleDeploymentChunkError(error)) {
      const triggered = attemptOneTimeChunkReload("root-error-boundary");
      if (triggered) {
        setReloadingForUpdate(true);
      }
    }
  }, [error]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-[#F8FAFC] px-4 py-16 text-slate-900 dark:bg-[#0B0F1A] dark:text-slate-100">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-white/[0.08] dark:bg-[#141926]">
        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400">
          <AlertTriangle size={20} aria-hidden="true" />
        </span>

        <h1 className="mt-4 text-base font-semibold tracking-tight text-slate-900 dark:text-white">
          {reloadingForUpdate
            ? "Applying latest site update…"
            : "This page hit a temporary error"}
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          {reloadingForUpdate
            ? "A newer version of Do It With AI Tools was just deployed. Refreshing cleanly now."
            : "Try reloading the page to fetch the latest bundle, or return to the homepage."}
        </p>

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
            <span>Try Again</span>
          </button>
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              void forceHardRefresh("/");
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
          >
            <Home size={13} aria-hidden="true" />
            <span>Back to Home</span>
          </a>
        </div>
      </div>
    </div>
  );
}
