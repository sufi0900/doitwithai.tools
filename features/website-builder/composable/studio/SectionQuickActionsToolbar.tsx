"use client";

import React, { useState } from "react";
import {
  ArrowUp,
  ArrowDown,
  Copy,
  Palette,
  Trash2,
  Check,
  Sparkles
} from "lucide-react";
import type { SurfaceVariantV4 } from "../theme/theme-surface-contrast-v4";

export const SURFACE_CYCLE_ORDER: SurfaceVariantV4[] = [
  "crisp-light",
  "warm-paper",
  "brand-tint",
  "slate-dark",
  "midnight-dark"
];

export const SURFACE_LABELS: Record<
  SurfaceVariantV4,
  { label: string; dotClass: string; isDark: boolean }
> = {
  "crisp-light": {
    label: "Crisp Light",
    dotClass: "bg-white border border-slate-300",
    isDark: false
  },
  "warm-paper": {
    label: "Warm Paper",
    dotClass: "bg-amber-50 border border-amber-300",
    isDark: false
  },
  "brand-tint": {
    label: "Brand Tint",
    dotClass: "bg-emerald-100 border border-emerald-400",
    isDark: false
  },
  "slate-dark": {
    label: "Slate Dark",
    dotClass: "bg-slate-800 border border-slate-600",
    isDark: true
  },
  "midnight-dark": {
    label: "Midnight Dark",
    dotClass: "bg-slate-950 border border-emerald-500/60",
    isDark: true
  }
};

export function getNextSurfaceInCycle(current?: string): SurfaceVariantV4 {
  const idx = SURFACE_CYCLE_ORDER.indexOf(
    (current as SurfaceVariantV4) || "crisp-light"
  );
  if (idx === -1) return "crisp-light";
  return SURFACE_CYCLE_ORDER[(idx + 1) % SURFACE_CYCLE_ORDER.length];
}

export interface SectionQuickActionsToolbarProps {
  blockId: string;
  blockType: string;
  index: number;
  totalBlocks: number;
  currentSurface?: SurfaceVariantV4;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onDuplicate: (index: number) => void;
  onChangeSurface: (index: number, nextSurface: SurfaceVariantV4) => void;
  onDelete: (index: number) => void;
}

export function SectionQuickActionsToolbar({
  blockId,
  blockType,
  index,
  totalBlocks,
  currentSurface = "crisp-light",
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onChangeSurface,
  onDelete
}: SectionQuickActionsToolbarProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [justDuplicated, setJustDuplicated] = useState(false);

  const canMoveUp = index > 0;
  const canMoveDown = index < totalBlocks - 1;
  const surfaceMeta = SURFACE_LABELS[currentSurface] || SURFACE_LABELS["crisp-light"];

  const handleDuplicate = () => {
    onDuplicate(index);
    setJustDuplicated(true);
    setTimeout(() => setJustDuplicated(false), 1200);
  };

  const handleCycleSurface = () => {
    const next = getNextSurfaceInCycle(currentSurface);
    onChangeSurface(index, next);
  };

  return (
    <div
      className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-700/90 bg-slate-900/95 px-2.5 py-1.5 text-xs text-slate-100 shadow-xl backdrop-blur-md"
      role="toolbar"
      aria-label={`Quick actions for section ${blockType}`}
      data-block-id={blockId}
    >
      {/* Section Badge */}
      <div className="flex items-center gap-1.5 border-r border-slate-800 pr-2.5">
        <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
        <span className="font-semibold text-white">{blockType}</span>
        <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
          #{index + 1}
        </span>
      </div>

      {/* Reorder Up / Down */}
      <button
        type="button"
        disabled={!canMoveUp}
        onClick={() => onMoveUp(index)}
        className="rounded-lg p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
        title="Move section up"
        aria-label="Move section up"
      >
        <ArrowUp className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        disabled={!canMoveDown}
        onClick={() => onMoveDown(index)}
        className="rounded-lg p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
        title="Move section down"
        aria-label="Move section down"
      >
        <ArrowDown className="h-3.5 w-3.5" />
      </button>

      {/* 1-Click Surface Quick-Cycle */}
      <button
        type="button"
        onClick={handleCycleSurface}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:border-emerald-500/60 hover:text-white"
        title="Cycle section surface contrast token (Light / Warm / Tint / Slate / Midnight)"
      >
        <Palette className="h-3 w-3 text-emerald-400" />
        <span className={`h-2.5 w-2.5 rounded-full ${surfaceMeta.dotClass}`} />
        <span>{surfaceMeta.label}</span>
      </button>

      {/* Duplicate Section */}
      <button
        type="button"
        onClick={handleDuplicate}
        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
        title="Duplicate section"
      >
        {justDuplicated ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-400" />
            <span className="text-emerald-300">Cloned</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            <span>Clone</span>
          </>
        )}
      </button>

      {/* Delete Section with 2-step confirmation */}
      {!confirmDelete ? (
        <button
          type="button"
          onClick={() => setConfirmDelete(true)}
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300"
          title="Delete section"
          aria-label="Delete section"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      ) : (
        <div className="inline-flex items-center gap-1 rounded-lg bg-rose-500/20 px-2 py-0.5">
          <button
            type="button"
            onClick={() => {
              onDelete(index);
              setConfirmDelete(false);
            }}
            className="text-[11px] font-semibold text-rose-300 hover:text-rose-200"
          >
            Confirm Delete
          </button>
          <button
            type="button"
            onClick={() => setConfirmDelete(false)}
            className="ml-1 text-[10px] text-slate-400 hover:text-white"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
