"use client";

import React, { useState } from "react";
import { Check, KeyRound, RotateCcw, X } from "lucide-react";

export interface ToolApiKeyStatusBadgeProps {
  /** Current saved BYOK key (empty/null means Platform Default is active) */
  byokKey: string | null;
  onSaveByokKey: (key: string | null) => void;
}

/**
 * Phase V2-2 — Quiet API Key Status & Optional BYOK Override Popover.
 * Clearly communicates that Platform Default is active out-of-the-box, while
 * giving power users an optional 1-click BYOK override and instant reset.
 */
export function ToolApiKeyStatusBadge({
  byokKey,
  onSaveByokKey,
}: ToolApiKeyStatusBadgeProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(byokKey ?? "");

  const hasCustomKey = Boolean(byokKey && byokKey.trim().length > 0);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    onSaveByokKey(cleaned.length > 0 ? cleaned : null);
    setOpen(false);
  };

  const handleReset = () => {
    setDraft("");
    onSaveByokKey(null);
    setOpen(false);
  };

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={() => {
          setDraft(byokKey ?? "");
          setOpen((prev) => !prev);
        }}
        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900 dark:border-white/10 dark:bg-[#181C24] dark:text-slate-300 dark:hover:border-white/20 dark:hover:text-white"
      >
        <KeyRound className="h-3.5 w-3.5 text-[#3B5BDB] dark:text-[#8BA3FF]" />
        <span>{hasCustomKey ? "API: Custom Key" : "API: Platform Default"}</span>
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Optional API key settings"
          className="absolute right-0 bottom-10 z-50 w-72 rounded-xl border border-slate-200 bg-white p-4 shadow-xl dark:border-white/12 dark:bg-[#14171D]"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              API Key Settings
            </h3>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close API key settings"
              className="inline-flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/[0.06] dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            Tools run automatically using the built-in{" "}
            <strong className="font-medium text-slate-700 dark:text-slate-200">
              Platform Default
            </strong>{" "}
            key. Optionally enter your own Gemini or OpenAI key below.
          </p>

          <form onSubmit={handleSave} className="mt-3 space-y-2.5">
            <input
              type="password"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Optional: AIza... or sk-..."
              autoComplete="off"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#3B5BDB] dark:border-white/10 dark:bg-[#0F1116] dark:text-slate-100 dark:focus:border-[#4F6BFF]"
            />

            <div className="flex items-center justify-between gap-2">
              {hasCustomKey ? (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                >
                  <RotateCcw className="h-3 w-3" />
                  Use Platform Default
                </button>
              ) : (
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400">
                  Default key active
                </span>
              )}

              <button
                type="submit"
                className="inline-flex h-7 items-center gap-1 rounded-lg bg-[#3B5BDB] px-3 text-xs font-semibold text-white hover:bg-[#324EC2] dark:bg-[#4F6BFF] dark:hover:bg-[#3F5AEF]"
              >
                <Check className="h-3 w-3" />
                Save
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
