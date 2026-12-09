"use client";

import React, { useEffect, useId, useRef } from "react";
import { Loader2 } from "lucide-react";
import { useTransferredToolRuntime } from "@/lib/tools/TransferredToolRuntimeContext";
import { recordCompletedToolRun } from "@/features/tools-workspace/tool-usage";
import styles from "./tool-run-overlay.module.css";

/** Yield painted frames and a brief perceptible loading modal window before browser-only work. */
export const paintToolFeedback = (minMs = 620) =>
  new Promise<void>((resolve) => {
    const isTest =
      typeof process !== "undefined" && process.env?.NODE_ENV === "test";
    const delay = isTest ? 0 : minMs;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (delay > 0) {
          window.setTimeout(resolve, delay);
        } else {
          resolve();
        }
      }),
    );
  });

export function focusToolSection(node: HTMLElement | null) {
  if (!node) return;
  node.focus({ preventScroll: true });
  node.scrollIntoView({
    block: "start",
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
  });
}

function hasVisibleErrorAlert(): boolean {
  if (typeof document === "undefined") return false;
  const alerts = Array.from(document.querySelectorAll('[role="alert"]'));
  return alerts.some((node) => {
    if (node.closest("header, nav")) return false;
    return (node.textContent || "").trim().length > 0;
  });
}

export function ToolRunOverlay({
  active,
  title,
  description,
  progress,
  onCancel,
  cancelLabel = "Stop checking",
  hint = "Your results will open below when the check finishes.",
  recordRun = true,
}: {
  active: boolean;
  title: string;
  description: string;
  progress?: { completed: number; total: number };
  onCancel?: () => void;
  cancelLabel?: string;
  hint?: string;
  recordRun?: boolean;
}) {
  const transferredRuntime = useTransferredToolRuntime();
  const embedded = Boolean(
    transferredRuntime?.workspaceOnly ||
      transferredRuntime?.suppressBlockingModals ||
      transferredRuntime?.isTransferredTool,
  );
  const dialog = useRef<HTMLDialogElement>(null);
  const wasActiveRef = useRef(false);
  const cancelledRef = useRef(false);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (active && !node.open) node.showModal();
    else if (!active && node.open) node.close();
  }, [active, embedded]);

  useEffect(() => {
    if (active) {
      wasActiveRef.current = true;
      cancelledRef.current = false;
      return;
    }
    if (!wasActiveRef.current) return;
    wasActiveRef.current = false;
    if (embedded || cancelledRef.current || !recordRun) return;

    const timer = window.setTimeout(() => {
      if (!cancelledRef.current && !hasVisibleErrorAlert()) {
        recordCompletedToolRun();
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [active, embedded, recordRun]);

  const handleCancel = () => {
    cancelledRef.current = true;
    onCancel?.();
  };

  if (embedded) {
    return active ? (
      <div role="status" className="mb-4 flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-700 dark:border-white/10 dark:text-slate-200">
        <Loader2 size={16} aria-hidden="true" className="shrink-0 motion-safe:animate-spin" />
        <span>{title}</span>
        {progress && <span>{progress.completed} / {progress.total}</span>}
        {onCancel && <button type="button" onClick={handleCancel} className="ml-auto underline">{cancelLabel}</button>}
      </div>
    ) : null;
  }

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        handleCancel();
      }}
    >
      <div className={styles.content}>
        <span className={styles.spinner} aria-hidden="true">
          <span className={styles.wheel}>
            <Loader2 size={34} />
          </span>
        </span>
        <h2 id={titleId}>{title}</h2>
        <p id={descriptionId}>{description}</p>
        {active && progress && (
          <p role="status" aria-live="polite" className={styles.count}>
            {progress.completed} of {progress.total} source pages checked
          </p>
        )}
        <p className={styles.hint}>{hint}</p>
        {onCancel && (
          <button type="button" onClick={handleCancel}>
            {cancelLabel}
          </button>
        )}
      </div>
    </dialog>
  );
}

export default ToolRunOverlay;
