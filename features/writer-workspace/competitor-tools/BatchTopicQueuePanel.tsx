"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Layers, Loader2, Play } from "lucide-react";

export interface BatchTopicQueueItem {
  id: string;
  keyword: string;
  language: string;
  intent: string;
  status: "pending" | "queued" | "failed";
}

export const MAX_BATCH_TOPICS = 20;

/**
 * Parses newline-separated keywords or simple CSV (`keyword, language, intent`)
 * into deduplicated batch items (capped at 20 per run).
 */
export function parseBatchTopicInput(
  rawText: string,
  defaultLanguage = "English",
): BatchTopicQueueItem[] {
  const seen = new Set<string>();
  const items: BatchTopicQueueItem[] = [];

  for (const rawLine of rawText.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;
    const parts = trimmed.split(",").map((p) => p.trim());
    const keyword = parts[0] || "";
    if (keyword.length < 3) continue;
    const normKey = keyword.toLowerCase();
    if (seen.has(normKey)) continue;
    seen.add(normKey);

    items.push({
      id: `batch-${items.length + 1}-${normKey.replace(/[^a-z0-9]+/g, "-").slice(0, 24)}`,
      keyword: keyword.slice(0, 140),
      language: parts[1] || defaultLanguage,
      intent: parts[2] || "Informational",
      status: "pending",
    });

    if (items.length >= MAX_BATCH_TOPICS) break;
  }

  return items;
}

export function BatchTopicQueuePanel({
  defaultLanguage = "English",
  onQueueTopic,
  className = "",
}: {
  defaultLanguage?: string;
  onQueueTopic?: (item: BatchTopicQueueItem) => Promise<void>;
  className?: string;
}) {
  const [rawInput, setRawInput] = useState("");
  const [running, setRunning] = useState(false);
  const [queuedIds, setQueuedIds] = useState<string[]>([]);
  const [failedIds, setFailedIds] = useState<string[]>([]);

  const parsedItems = useMemo(
    () => parseBatchTopicInput(rawInput, defaultLanguage),
    [rawInput, defaultLanguage],
  );

  const handleRunBatch = async () => {
    if (parsedItems.length === 0 || running) return;
    setRunning(true);
    setQueuedIds([]);
    setFailedIds([]);

    for (const item of parsedItems) {
      try {
        if (onQueueTopic) {
          await onQueueTopic(item);
        }
        setQueuedIds((prev) => [...prev, item.id]);
      } catch {
        setFailedIds((prev) => [...prev, item.id]);
      }
    }

    setRunning(false);
  };

  return (
    <section
      data-testid="batch-topic-queue-panel"
      className={`rounded-2xl border border-slate-200 bg-white p-5 text-xs text-slate-900 dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-100 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-[#3B5BDB] dark:text-[#7892FF]" aria-hidden />
          <div>
            <h3 className="text-sm font-bold">Batch Keyword-to-Article Queue</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Paste up to {MAX_BATCH_TOPICS} keywords (one per line, or <code>keyword, language, intent</code>) to queue into the background writer.
            </p>
          </div>
        </div>
        <span className="rounded-md bg-blue-500/10 px-2 py-1 text-[11px] font-semibold text-[#3B5BDB] tabular-nums dark:text-[#7892FF]">
          {parsedItems.length} / {MAX_BATCH_TOPICS} topics
        </span>
      </div>

      <textarea
        rows={5}
        value={rawInput}
        onChange={(e) => setRawInput(e.target.value)}
        disabled={running}
        placeholder={"what is ai seo\njson-ld schema markup checklist, English, Technical\ncontent refresh workflow for saas blogs, English, Guide"}
        className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs outline-none focus:border-[#3B5BDB] dark:border-white/15 dark:bg-[#11141B]"
      />

      {parsedItems.length > 0 ? (
        <div className="mt-3 max-h-48 space-y-1.5 overflow-y-auto">
          {parsedItems.map((item) => {
            const isQueued = queuedIds.includes(item.id);
            const isFailed = failedIds.includes(item.id);
            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-slate-50/70 px-3 py-2 dark:border-white/[0.07] dark:bg-[#181C24]"
              >
                <div className="min-w-0">
                  <div className="truncate font-semibold">{item.keyword}</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    {item.language} · {item.intent}
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-semibold ${
                    isQueued
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : isFailed
                        ? "bg-rose-500/15 text-rose-600 dark:text-rose-300"
                        : "bg-slate-200/70 text-slate-600 dark:bg-white/10 dark:text-slate-300"
                  }`}
                >
                  {isQueued ? "Queued" : isFailed ? "Failed" : "Ready"}
                </span>
              </div>
            );
          })}
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          {queuedIds.length > 0 ? (
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
              Queued {queuedIds.length} of {parsedItems.length} article(s)
            </span>
          ) : (
            "Articles run sequentially in background jobs."
          )}
        </span>
        <button
          type="button"
          disabled={parsedItems.length === 0 || running}
          onClick={() => void handleRunBatch()}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-4 text-xs font-semibold text-white transition hover:bg-[#324EC2] disabled:opacity-40"
        >
          {running ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
              <span>Queuing...</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" aria-hidden />
              <span>Queue {parsedItems.length || ""} Articles</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
