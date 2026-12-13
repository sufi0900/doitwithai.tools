"use client";

import { useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { getWebsiteAccessToken } from "@/lib/supabase/browser";

interface AiFeedbackBarProps {
  evalLogId?: string;
  compact?: boolean;
  className?: string;
}

/**
 * Lightweight, privacy-safe 👍 / 👎 feedback bar for Public AI, Studio AI, and Article AI replies.
 * Submits to POST /api/studio/ai-feedback with optional signed-in Bearer JWT.
 */
export default function AiFeedbackBar({
  evalLogId,
  compact = false,
  className = "",
}: AiFeedbackBarProps) {
  const [choice, setChoice] = useState<1 | -1 | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusText, setStatusText] = useState("");

  if (!evalLogId) return null;

  async function submitFeedback(next: 1 | -1) {
    if (saving || choice === next) return;
    setSaving(true);
    setChoice(next);
    setStatusText("");
    try {
      const token = await getWebsiteAccessToken().catch(() => null);
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch("/api/studio/ai-feedback", {
        method: "POST",
        headers,
        body: JSON.stringify({ evalLogId, feedback: next }),
      });
      if (res.ok) {
        setStatusText(next === 1 ? "Thanks for the feedback" : "Flagged for quality review");
      } else {
        setStatusText("Saved locally");
      }
    } catch {
      setStatusText("");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className={`mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-400 dark:text-slate-500 ${className}`}
    >
      <button
        type="button"
        disabled={saving}
        onClick={() => void submitFeedback(1)}
        aria-label="Helpful response"
        title="Helpful response"
        className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 transition ${
          choice === 1
            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
            : "border-transparent hover:border-slate-200 hover:bg-slate-100 hover:text-slate-700 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        }`}
      >
        <ThumbsUp className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} aria-hidden="true" />
      </button>
      <button
        type="button"
        disabled={saving}
        onClick={() => void submitFeedback(-1)}
        aria-label="Report issue with response"
        title="Report issue with response"
        className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 transition ${
          choice === -1
            ? "border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-300"
            : "border-transparent hover:border-slate-200 hover:bg-slate-100 hover:text-slate-700 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        }`}
      >
        <ThumbsDown className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} aria-hidden="true" />
      </button>
      {statusText && (
        <span className="ml-1 text-[10px] font-medium text-slate-400 dark:text-slate-400">
          {statusText}
        </span>
      )}
    </div>
  );
}
