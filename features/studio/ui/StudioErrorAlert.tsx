"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, RotateCcw, X } from "lucide-react";

export interface StudioErrorAlertProps {
  title?: string;
  message: string;
  code?: string;
  retryable?: boolean;
  retryAfterSec?: number;
  onRetry?: () => void;
  onDismiss?: () => void;
  className?: string;
}

/**
 * Calm, matte-charcoal / crisp-light inline error alert for /studio/* actions.
 * Surfaces actionable retry controls with optional rate-limit countdowns.
 */
export function StudioErrorAlert({
  title = "Action could not be completed",
  message,
  code,
  retryable = true,
  retryAfterSec,
  onRetry,
  onDismiss,
  className = "",
}: StudioErrorAlertProps) {
  const [countdown, setCountdown] = useState<number>(
    retryAfterSec && retryAfterSec > 0 ? Math.ceil(retryAfterSec) : 0,
  );

  useEffect(() => {
    setCountdown(
      retryAfterSec && retryAfterSec > 0 ? Math.ceil(retryAfterSec) : 0,
    );
  }, [retryAfterSec, message]);

  useEffect(() => {
    if (countdown <= 0) return;
    const id = window.setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [countdown]);

  if (!message) return null;

  return (
    <div
      role="alert"
      data-testid="studio-error-alert"
      className={`flex flex-col gap-3 rounded-xl border border-rose-500/30 bg-rose-500/[0.06] px-4 py-3 text-xs text-slate-800 sm:flex-row sm:items-center sm:justify-between dark:border-rose-400/25 dark:bg-rose-500/[0.08] dark:text-slate-100 ${className}`}
    >
      <div className="flex min-w-0 items-start gap-2.5">
        <AlertCircle
          size={15}
          className="mt-0.5 shrink-0 text-rose-600 dark:text-rose-400"
          aria-hidden="true"
        />
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold text-slate-900 dark:text-white">
              {title}
            </p>
            {code && (
              <span className="rounded border border-rose-500/25 bg-rose-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-rose-700 dark:text-rose-300">
                {code}
              </span>
            )}
          </div>
          <p className="leading-relaxed text-slate-600 dark:text-slate-300">
            {message}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {retryable && onRetry && (
          <button
            type="button"
            disabled={countdown > 0}
            onClick={onRetry}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-55 dark:border-white/15 dark:bg-[#181C24] dark:text-slate-100 dark:hover:bg-white/[0.08]"
          >
            <RotateCcw size={12} aria-hidden="true" />
            <span className="tabular-nums">
              {countdown > 0 ? `Retry in ${countdown}s` : "Retry"}
            </span>
          </button>
        )}
        {onDismiss && (
          <button
            type="button"
            aria-label="Dismiss error"
            onClick={onDismiss}
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-white"
          >
            <X size={14} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
