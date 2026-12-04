"use client";

import React, { useState } from "react";
import { Loader2, RotateCcw, Sparkles, Send } from "lucide-react";
import type { SiteBlueprintV2 } from "@/lib/website-builder/section-schema";
import type { AiDirectorBlueprintPatch } from "@/app/api/website-builder/ai-director/route";
import { studioApiPost } from "@/lib/studio/studio-api-client";
import { StudioErrorAlert } from "@/features/studio/ui";

export interface AiDirectorPanelProps {
  blueprint: SiteBlueprintV2;
  onApplyBlueprint: (next: SiteBlueprintV2) => void;
}

const QUICK_PROMPTS = [
  "Rewrite the Hero headline and subheadline for a crisp B2B SaaS audience",
  "Add 3 curated external AI tools to the Tools Directory",
  "Strengthen the About story to highlight practical, zero-bloat workflows",
  "Add 3 helpful FAQs about free browser tools and custom tool requests",
];

function applyDirectorPatch(
  prev: SiteBlueprintV2,
  patch: AiDirectorBlueprintPatch,
): SiteBlueprintV2 {
  const next: SiteBlueprintV2 = {
    ...prev,
    hero: patch.heroPatch
      ? {
          ...prev.hero,
          ...(patch.heroPatch.variant ? { variant: patch.heroPatch.variant } : {}),
          ...(patch.heroPatch.headline ? { headline: patch.heroPatch.headline } : {}),
          ...(patch.heroPatch.subheadline
            ? { subheadline: patch.heroPatch.subheadline }
            : {}),
          ...(patch.heroPatch.primaryCtaLabel
            ? { primaryCtaLabel: patch.heroPatch.primaryCtaLabel }
            : {}),
        }
      : prev.hero,
    tools:
      patch.addTools && patch.addTools.length > 0
        ? [
            ...patch.addTools.map((t, i) => ({
              id: `ai-tool-${Date.now()}-${i}`,
              slug: t.name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-|-$/g, ""),
              name: t.name,
              summary: t.summary,
              category: t.category,
              mode: t.mode,
              pricingBadge: t.pricingBadge,
              priceLabel: t.priceLabel,
              targetUrl: t.targetUrl || "#tools",
              tags: [t.category],
            })),
            ...prev.tools,
          ]
        : prev.tools,
    about: patch.aboutPatch
      ? {
          ...prev.about,
          ...(patch.aboutPatch.heading ? { heading: patch.aboutPatch.heading } : {}),
          ...(patch.aboutPatch.story ? { story: patch.aboutPatch.story } : {}),
        }
      : prev.about,
    faqs:
      patch.addFaqs && patch.addFaqs.length > 0
        ? [
            ...prev.faqs,
            ...patch.addFaqs.map((f, i) => ({
              id: `ai-faq-${Date.now()}-${i}`,
              question: f.question,
              answer: f.answer,
            })),
          ]
        : prev.faqs,
  };
  return next;
}

/**
 * Section-Aware AI Director Panel with 1-Click Undo stack.
 */
export function AiDirectorPanel({
  blueprint,
  onApplyBlueprint,
}: AiDirectorPanelProps) {
  const [instruction, setInstruction] = useState("");
  const [running, setRunning] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [lastSummary, setLastSummary] = useState("");
  const [undoStack, setUndoStack] = useState<SiteBlueprintV2[]>([]);

  const runDirector = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean || running) return;
    setRunning(true);
    setErrorMsg("");

    try {
      const res = await studioApiPost<{
        ok: boolean;
        patch?: AiDirectorBlueprintPatch;
      }>("/api/website-builder/ai-director", {
        instruction: clean,
        targetSection: "auto",
        currentBrandName: blueprint.navbar.brandName,
        currentHeadline: blueprint.hero.headline,
        currentToolCount: blueprint.tools.length,
      });

      if ("error" in res) {
        setErrorMsg(res.error.message);
        return;
      }

      if (res.data.patch) {
        setUndoStack((stack) => [...stack.slice(-9), blueprint]);
        const updated = applyDirectorPatch(blueprint, res.data.patch);
        onApplyBlueprint(updated);
        setLastSummary(res.data.patch.summary);
        setInstruction("");
      }
    } finally {
      setRunning(false);
    }
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1]!;
    setUndoStack((stack) => stack.slice(0, -1));
    onApplyBlueprint(previous);
    setLastSummary("Reverted last AI Director edit.");
  };

  return (
    <div
      data-testid="builder-ai-director-panel"
      className="flex h-full flex-col bg-white p-4 text-xs text-slate-900 dark:bg-[#14171D] dark:text-slate-100"
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-white/[0.08]">
        <div className="flex items-center gap-2">
          <Sparkles size={15} className="text-[#3B5BDB] dark:text-[#4F6BFF]" />
          <h3 className="text-sm font-semibold">AI Director</h3>
        </div>
        {undoStack.length > 0 && (
          <button
            type="button"
            onClick={handleUndo}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-semibold hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/[0.08]"
          >
            <RotateCcw size={11} />
            <span>Undo ({undoStack.length})</span>
          </button>
        )}
      </div>

      <div className="mt-3 flex-1 space-y-3 overflow-y-auto">
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          Describe any section edit — AI Director applies structured patches
          safely with 1-click Undo.
        </p>

        <div className="space-y-1.5">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={running}
              onClick={() => void runDirector(q)}
              className="block w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-left text-[11px] font-medium text-slate-700 transition hover:border-[#3B5BDB] dark:border-white/[0.08] dark:bg-[#181C24] dark:text-slate-200 dark:hover:border-[#4F6BFF]"
            >
              {q}
            </button>
          ))}
        </div>

        {lastSummary && (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-700 dark:text-emerald-300">
            {lastSummary}
          </div>
        )}

        {errorMsg && (
          <StudioErrorAlert
            title="AI Director could not apply edit"
            message={errorMsg}
            onRetry={() => void runDirector(instruction)}
            onDismiss={() => setErrorMsg("")}
          />
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void runDirector(instruction);
        }}
        className="mt-3 flex gap-2 border-t border-slate-200 pt-3 dark:border-white/[0.08]"
      >
        <input
          type="text"
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          placeholder="e.g. Add 2 SEO tools & tighten Hero..."
          className="h-9 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-xs dark:border-white/10 dark:bg-[#181C24]"
        />
        <button
          type="submit"
          disabled={running || !instruction.trim()}
          className="inline-flex items-center gap-1 rounded-lg bg-[#3B5BDB] px-3 py-2 text-xs font-semibold text-white disabled:opacity-60 dark:bg-[#4F6BFF]"
        >
          {running ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
        </button>
      </form>
    </div>
  );
}
