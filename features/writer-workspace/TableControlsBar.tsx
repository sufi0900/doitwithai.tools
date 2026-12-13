"use client";

import React from "react";
import type { Editor } from "@tiptap/react";
import { Columns, Minus, Plus, Rows, Trash2 } from "lucide-react";
import {
  addTableColumn,
  addTableRow,
  deleteActiveTable,
  deleteTableColumn,
  deleteTableRow,
} from "./table-commands";

/**
 * Contextual Table Controls Bar rendered directly below the editor toolbar
 * whenever the cursor is inside a table node. Supports adding/removing rows
 * and columns freely without external TipTap table package bloat.
 */
export function TableControlsBar({ editor }: { editor: Editor | null }) {
  if (!editor || !editor.isActive("table")) return null;

  const btnClass =
    "inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-[#5271FF]/50 hover:text-[#5271FF] dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:border-[#5271FF]/60 dark:hover:text-[#93B4FF]";

  return (
    <div
      role="toolbar"
      aria-label="Table row and column controls"
      className="flex flex-wrap items-center gap-1.5 border-b border-slate-200/90 bg-slate-50/90 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-900/75"
    >
      <span className="mr-1 text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        Table
      </span>
      <button
        type="button"
        className={btnClass}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => addTableRow(editor, "after")}
        title="Add row below"
      >
        <Rows size={12} />
        <Plus size={11} />
        <span>Row below</span>
      </button>
      <button
        type="button"
        className={btnClass}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => addTableRow(editor, "before")}
        title="Add row above"
      >
        <Plus size={11} />
        <span>Row above</span>
      </button>
      <button
        type="button"
        className={btnClass}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => deleteTableRow(editor)}
        title="Delete current row"
      >
        <Minus size={11} />
        <span>Row</span>
      </button>

      <span className="mx-1 h-4 w-px bg-slate-200 dark:bg-slate-700" aria-hidden />

      <button
        type="button"
        className={btnClass}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => addTableColumn(editor, "after")}
        title="Add column to the right"
      >
        <Columns size={12} />
        <Plus size={11} />
        <span>Column</span>
      </button>
      <button
        type="button"
        className={btnClass}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => deleteTableColumn(editor)}
        title="Delete current column"
      >
        <Minus size={11} />
        <span>Column</span>
      </button>

      <span className="mx-1 h-4 w-px bg-slate-200 dark:bg-slate-700" aria-hidden />

      <button
        type="button"
        className="inline-flex items-center gap-1 rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-1 text-[11px] font-semibold text-rose-600 transition hover:bg-rose-500/20 dark:text-rose-300"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => deleteActiveTable(editor)}
        title="Delete entire table"
      >
        <Trash2 size={12} />
        <span>Delete table</span>
      </button>
    </div>
  );
}
