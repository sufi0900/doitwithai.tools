"use client";

import { writerAuthorizedFetch } from "./writer-auth-client";
import { useEffect, useRef, useState } from "react";
import { id, patchWorkspace, workspace } from "./model";
import type { useWorkspace } from "./useWorkspace";
import { createWriterPipeline } from "./writer-pipeline";
export { canApplyResponse } from "./jobs";
export { generationContext, INITIAL_PIPELINE_STAGES } from "./writer-pipeline";

export function useGeneration(store: ReturnType<typeof useWorkspace>) {
  const [busy, setBusy] = useState(false);
  const controller = useRef<AbortController | null>(null),
    epoch = useRef(0),
    active = useRef(""),
    locked = useRef(false);
  const { current, update, save } = store;

  const { status, runResearchStep, runPlanStep, runDraftStep, runEnrichmentStep } =
    createWriterPipeline(store, writerAuthorizedFetch, () => epoch.current);

  const stop = () => {
    locked.current = false;
    controller.current?.abort();
    epoch.current++;
    setBusy(false);
    if (
      workspace(current.current).run.status === "planning" ||
      workspace(current.current).run.status === "drafting"
    ) {
      const p = status({
        status: "paused",
        current: undefined,
        error: undefined,
      });
      void save(p);
    }
  };

  useEffect(
    () => () => {
      controller.current?.abort();
      epoch.current++;
    },
    [],
  );

  useEffect(() => {
    if (active.current && active.current !== store.project.projectId) {
      controller.current?.abort();
      epoch.current++;
      locked.current = false;
      setBusy(false);
    }
  }, [store.project.projectId]);

  const start = () => {
    locked.current = true;
    const abort = new AbortController();
    controller.current = abort;
    const ticket = ++epoch.current;
    active.current = current.current.projectId;
    setBusy(true);
    return { abort, ticket, pid: active.current };
  };

  const fail = (error: unknown, ticket: number) => {
    if (ticket !== epoch.current) return;
    const message =
      error instanceof Error ? error.message : "Could not complete this step.";
    const p = status({ status: "failed", error: message, current: undefined });
    void save(p);
  };

  const plan = async () => {
    if (locked.current) return;
    const { abort, ticket, pid } = start();
    try {
      await runResearchStep(abort, ticket);
      if (ticket !== epoch.current) return;
      await runPlanStep(abort, ticket, pid);
      if (ticket === epoch.current) {
        const done = status({
          status: "idle",
          stage: "outline",
          stageLabel: "Outline ready — click Draft Article or Edit Structure.",
        });
        update(patchWorkspace(done, { studioUnlocked: true }));
        await save(current.current);
      }
    } catch (e) {
      fail(e, ticket);
    } finally {
      if (ticket === epoch.current) {
        locked.current = false;
        setBusy(false);
      }
    }
  };

  const draft = async () => {
    if (locked.current || !current.current.sections.length) return;
    const { abort, ticket } = start();
    try {
      await runDraftStep(abort, ticket);
      if (ticket === epoch.current) {
        await runEnrichmentStep(abort, ticket);
      }
    } catch (e) {
      fail(e, ticket);
    } finally {
      if (ticket === epoch.current) {
        locked.current = false;
        setBusy(false);
      }
    }
  };

  const generateAll = async ({ prepareOutline = false } = {}) => {
    if (locked.current) return;
    const { abort, ticket, pid } = start();
    try {
      const needsFullPlan = prepareOutline && !current.current.metaPack.metaDescription &&
        !current.current.sections.some((section) =>
          section.bodyMarkdown.trim() || section.subHeadings.some((heading) => heading.bodyMarkdown.trim()),
        );
      if (needsFullPlan || !workspace(current.current).research) {
        await runResearchStep(abort, ticket);
        if (ticket !== epoch.current) return;
      }
      if (needsFullPlan || !current.current.sections.length) {
        const planned = await runPlanStep(abort, ticket, pid);
        if (!planned || ticket !== epoch.current) return;
      }
      if (current.current.sections.length) {
        await runDraftStep(abort, ticket);
      }
      if (ticket === epoch.current) {
        await runEnrichmentStep(abort, ticket);
      }
    } catch (e) {
      fail(e, ticket);
    } finally {
      if (ticket === epoch.current) {
        locked.current = false;
        setBusy(false);
      }
    }
  };

  const retryEnrichment = async () => {
    if (locked.current || !current.current.sections.length) return;
    const { abort, ticket } = start();
    try {
      await runEnrichmentStep(abort, ticket, false);
    } catch (e) {
      fail(e, ticket);
    } finally {
      if (ticket === epoch.current) {
        locked.current = false;
        setBusy(false);
      }
    }
  };

  const rewrite = async (
    text: string,
    instruction: string,
    signal: AbortSignal,
    context: { before?: string; after?: string; chatHistory?: Array<{ question: string; answer: string }> } = {},
  ) => {
    // Lean payload: an inline edit only needs the selection, the instruction and
    // a little neighbouring text — not the whole brief, 8 source pages and outline
    // (which previously made every Ask AI call slow and expensive).
    const p = current.current;
    const w = workspace(p);
    const requestId = id();
    const res = await writerAuthorizedFetch("/api/writer-workspace/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.any([signal, AbortSignal.timeout(55000)]),
      body: JSON.stringify({
        operation: "rewrite",
        requestId,
        brief: (p.metaPack.h1Title || p.projectTitle || "Article").slice(0, 300),
        keyword: (p.keywordCluster.primaryKeyword || "").slice(0, 160),
        tone: (p.keywordCluster.toneOfVoice || "Clear and helpful").slice(0, 100),
        language: w.language || "English",
        brandVoiceSummary: (
          w.brandVoiceOverride?.voiceSummary || ""
        ).slice(0, 800),
        selection: text,
        instruction,
        chatHistory: context.chatHistory?.slice(-3).map(({ question, answer }) => ({
          question: question.slice(0, 500),
          answer: answer.slice(0, 900),
        })),
        contextBefore: (context.before || "").slice(-1400),
        contextAfter: (context.after || "").slice(0, 1400),
      }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok || data.requestId !== requestId)
      throw new Error(
        data?.error ||
          "The writing service did not return a valid response. Retry this step.",
      );
    return data;
  };

  return { busy, plan, draft, generateAll, retryEnrichment, stop, rewrite };
}

