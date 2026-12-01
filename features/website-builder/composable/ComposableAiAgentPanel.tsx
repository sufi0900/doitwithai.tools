"use client";

import React, { useState } from "react";
import { RotateCcw, Send, Sparkles, X, Zap } from "lucide-react";
import type { ComposableSiteDocument } from "./schema";
import type { ComposableAgentToolCall } from "./ai/agent-tools";
import type { ComposablePlanTier } from "./ai/credit-policy";
import { getComposableRequestHeaders } from "./local-composable-store";

interface AgentHistoryEntry {
  id: string;
  instruction: string;
  summary: string;
  source: "deterministic-shortcut" | "llm-tool-call";
  creditsCost: number;
  toolNames: string[];
  previousSite: ComposableSiteDocument;
}

const QUICK_SHORTCUTS = [
  { label: "Dark Mode", instruction: "switch to dark mode" },
  { label: "Light Mode", instruction: "switch to light mode" },
  { label: "+ Pricing", instruction: "add pricing section" },
  { label: "+ FAQ", instruction: "add faq section" },
  { label: "+ Contact Form", instruction: "add contact form" },
  { label: "+ Tool Directory", instruction: "add tool directory" },
];

export function ComposableAiAgentPanel({
  site,
  activePageSlug,
  onApplySite,
  onPuckUndo,
  canPuckUndo = false,
  planTier = "free",
  creditsUsedThisMonth = 0,
  onCreditsConsumed,
  onRequestConfirmation,
  onClose,
  className = "",
}: {
  site: ComposableSiteDocument;
  activePageSlug: string;
  onApplySite: (nextSite: ComposableSiteDocument, summary: string) => void;
  onPuckUndo?: () => void;
  canPuckUndo?: boolean;
  planTier?: ComposablePlanTier;
  creditsUsedThisMonth?: number;
  onCreditsConsumed?: (credits: number) => void;
  onRequestConfirmation?: (req: {
    title: string;
    message: string;
    creditsRequired: number;
    onConfirm: () => void;
  }) => void;
  onClose?: () => void;
  className?: string;
}) {
  const [instruction, setInstruction] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<AgentHistoryEntry[]>([]);

  const runInstruction = async (rawText: string, confirmedByUser = false) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setError(null);

    try {
      const headers = await getComposableRequestHeaders();
      const response = await fetch("/api/website-builder/composable/agent", {
        method: "POST",
        headers,
        body: JSON.stringify({
          instruction: trimmed,
          site,
          activePageSlug,
          planTier,
          creditsUsedThisMonth,
          confirmedByUser,
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        requiresConfirmation?: boolean;
        confirmationMessage?: string;
        creditsRequired?: number;
        site?: ComposableSiteDocument;
        summary?: string;
        toolCalls?: ComposableAgentToolCall[];
        meta?: {
          source?: "deterministic-shortcut" | "llm-tool-call";
          creditsCost?: number;
        };
      };

      if (
        response.status === 409 &&
        payload.requiresConfirmation &&
        onRequestConfirmation
      ) {
        onRequestConfirmation({
          title: "Confirm AI Agent Credits",
          message:
            payload.confirmationMessage ||
            payload.error ||
            "Confirm AI credit usage to apply this edit.",
          creditsRequired: payload.creditsRequired ?? 1,
          onConfirm: () => {
            void runInstruction(trimmed, true);
          },
        });
        return;
      }

      if (!response.ok || !payload.ok || !payload.site) {
        setError(payload.error || "Could not apply edit instruction.");
        return;
      }

      const creditsCost = payload.meta?.creditsCost ?? 0;
      const entry: AgentHistoryEntry = {
        id: `edit-${Date.now().toString(36)}`,
        instruction: trimmed,
        summary: payload.summary || "Applied layout update.",
        source: payload.meta?.source || "llm-tool-call",
        creditsCost,
        toolNames: (payload.toolCalls ?? []).map((t) => t.tool),
        previousSite: site,
      };

      setHistory((prev) => [entry, ...prev].slice(0, 12));
      if (creditsCost > 0) {
        onCreditsConsumed?.(creditsCost);
      }
      onApplySite(payload.site, entry.summary);
      setInstruction("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Network error contacting AI Agent.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleUndo = () => {
    if (onPuckUndo && canPuckUndo) {
      setHistory((prev) => prev.slice(1));
      onPuckUndo();
      return;
    }
    const [latest, ...rest] = history;
    if (!latest) return;
    setHistory(rest);
    onApplySite(latest.previousSite, `Reverted: ${latest.instruction}`);
  };

  const hasUndo = Boolean((onPuckUndo && canPuckUndo) || history.length > 0);

  return (
    <aside
      aria-label="AI Website Agent"
      className={`flex h-full flex-col border-l border-slate-200 bg-white text-slate-900 dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-100 ${className}`}
    >
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-white/[0.08]">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#3B5BDB] dark:text-[#7892FF]" aria-hidden />
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider">
              AI Website Agent
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Page: <span className="font-medium">/{activePageSlug}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleUndo}
            disabled={!hasUndo || loading}
            title="Undo last AI edit"
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-40 dark:border-white/12 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            <span>Undo</span>
          </button>
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close AI Website Agent"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-white/12 dark:text-slate-300 dark:hover:bg-white/10"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="border-b border-slate-200 px-4 py-3 dark:border-white/[0.08]">
        <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <Zap className="h-3 w-3 text-emerald-500" aria-hidden />
          <span>Instant 0-Token Actions</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_SHORTCUTS.map((chip) => (
            <button
              key={chip.label}
              type="button"
              disabled={loading}
              onClick={() => void runInstruction(chip.instruction)}
              className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] disabled:opacity-40 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-[#7892FF] dark:hover:text-[#7892FF]"
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-3">
        {history.length === 0 ? (
          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Describe a section-scoped change (e.g. &ldquo;Update hero headline for B2B
            SEO agencies&rdquo; or &ldquo;Add a pricing page&rdquo;). Every edit is
            reversible with 1-click Undo.
          </p>
        ) : (
          history.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-white/[0.08] dark:bg-[#1B2029]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900 dark:text-white">
                  {item.instruction}
                </span>
                <span
                  className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                    item.source === "deterministic-shortcut"
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : "bg-blue-500/15 text-blue-700 dark:text-blue-300"
                  }`}
                >
                  {item.source === "deterministic-shortcut"
                    ? "0 credits"
                    : item.creditsCost > 0
                      ? `AI · ${item.creditsCost} cr`
                      : "AI tool"}
                </span>
              </div>
              <p className="mt-1 text-slate-600 dark:text-slate-300">
                {item.summary}
              </p>
              {item.toolNames.length > 0 ? (
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {item.toolNames.map((name, idx) => (
                    <code
                      key={`${name}-${idx}`}
                      className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] text-slate-700 dark:bg-white/10 dark:text-slate-300"
                    >
                      {name}
                    </code>
                  ))}
                </div>
              ) : null}
            </div>
          ))
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void runInstruction(instruction);
        }}
        className="border-t border-slate-200 p-3 dark:border-white/[0.08]"
      >
        {error ? (
          <p role="alert" className="mb-2 text-xs font-medium text-rose-600 dark:text-rose-400">
            {error}
          </p>
        ) : null}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            disabled={loading}
            placeholder="Ask AI to edit a section or add a page..."
            className="h-9 min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 outline-none focus:border-[#3B5BDB] dark:border-white/15 dark:bg-[#11141B] dark:text-white"
          />
          <button
            type="submit"
            disabled={loading || !instruction.trim()}
            aria-label="Send AI layout instruction"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#3B5BDB] text-white transition hover:bg-[#324EC2] disabled:opacity-40"
          >
            <Send className="h-3.5 w-3.5" aria-hidden />
          </button>
        </div>
      </form>
    </aside>
  );
}
