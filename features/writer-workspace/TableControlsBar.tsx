"use client";

import React, { useEffect, useState } from "react";
import type { Editor } from "@tiptap/react";
import {
  ArrowDownToLine,
  Columns,
  CopyPlus,
  Heading,
  Minus,
  Plus,
  Rows,
  Trash2,
} from "lucide-react";
import {
  addTableColumn,
  addTableRow,
  deleteActiveTable,
  deleteTableColumn,
  deleteTableRow,
  duplicateTableRow,
  exitTableBelow,
  getActiveTableInfo,
  moveTableCell,
  toggleTableHeaderRow,
  type ActiveTableInfo,
} from "./table-commands";

/**
 * Sticky Contextual Table Controls Bar rendered directly below the sticky editor
 * toolbar whenever the cursor is inside a table node. Subscribes directly to
 * TipTap selection/transaction events and attaches Tab / Shift+Tab / Mod+Enter
 * keyboard navigation on the editor DOM so tables are fully editable in real time.
 */
export function TableControlsBar({ editor }: { editor: Editor | null }) {
  const [info, setInfo] = useState<ActiveTableInfo | null>(() =>
    getActiveTableInfo(editor),
  );

  useEffect(() => {
    if (!editor) {
      setInfo(null);
      return;
    }
    const sync = () => {
      setInfo(getActiveTableInfo(editor));
    };
    sync();
    editor.on("selectionUpdate", sync);
    editor.on("transaction", sync);
    editor.on("focus", sync);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!getActiveTableInfo(editor)) return;
      if (event.key === "Tab") {
        event.preventDefault();
        event.stopPropagation();
        moveTableCell(editor, event.shiftKey ? "prev" : "next");
        return;
      }
      if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
        event.preventDefault();
        event.stopPropagation();
        exitTableBelow(editor);
      }
    };

    const dom = editor.view?.dom;
    dom?.addEventListener("keydown", handleKeyDown, true);

    return () => {
      editor.off("selectionUpdate", sync);
      editor.off("transaction", sync);
      editor.off("focus", sync);
      dom?.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [editor]);

  if (!editor || !info) return null;

  const btnClass =
    "inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-[#5271FF]/50 hover:text-[#5271FF] dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:border-[#5271FF]/60 dark:hover:text-[#93B4FF]";

  const activeBtnClass =
    "inline-flex items-center gap-1 rounded-md border border-[#5271FF]/60 bg-[#5271FF]/12 px-2 py-1 text-[11px] font-semibold text-[#3B5BDB] transition dark:border-[#5271FF]/60 dark:bg-[#5271FF]/20 dark:text-[#A5B8FF]";

  return (
    <>
      <style>{`
        .ProseMirror td:focus-within,
        .ProseMirror th:focus-within {
          box-shadow: inset 0 0 0 2px rgba(79, 107, 255, 0.58);
          background: rgba(79, 107, 255, 0.06);
        }
        .dark .ProseMirror td:focus-within,
        .dark .ProseMirror th:focus-within {
          box-shadow: inset 0 0 0 2px rgba(129, 152, 255, 0.68);
          background: rgba(79, 107, 255, 0.14);
        }
      `}</style>
      <div
        role="toolbar"
        aria-label="Table row and column controls"
        className="sticky z-[27] flex flex-wrap items-center gap-1.5 border-b border-slate-200/90 bg-slate-50/95 px-3 py-1.5 text-xs shadow-sm backdrop-blur-sm dark:border-slate-800 dark:bg-[#131823]/95"
        style={{ top: "calc(var(--writer-sticky-top, 130px) + 40px)" }}
      >
        <span className="mr-0.5 inline-flex items-center gap-1.5 rounded-md bg-[#5271FF]/10 px-2 py-0.5 text-[10.5px] font-bold tracking-wide text-[#3B5BDB] dark:bg-[#5271FF]/20 dark:text-[#A5B8FF]">
          <span>TABLE</span>
          <span className="opacity-70">
            {info.rowCount}×{info.colCount}
          </span>
          <span className="opacity-70">·</span>
          <span>
            R{info.rowIndex + 1} C{info.colIndex + 1}
          </span>
        </span>

        <button
          type="button"
          className={btnClass}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => addTableRow(editor, "before")}
          title="Insert row above current row"
        >
          <Rows size={12} />
          <Plus size={11} />
          <span>Row above</span>
        </button>
        <button
          type="button"
          className={btnClass}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => addTableRow(editor, "after")}
          title="Insert row below current row (or press Tab in last cell)"
        >
          <Plus size={11} />
          <span>Row below</span>
        </button>
        <button
          type="button"
          className={btnClass}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => duplicateTableRow(editor)}
          title="Duplicate current row"
        >
          <CopyPlus size={12} />
          <span>Duplicate row</span>
        </button>
        <button
          type="button"
          className={btnClass}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => deleteTableRow(editor)}
          title="Delete current row"
        >
          <Minus size={11} />
          <span>Delete row</span>
        </button>

        <span className="mx-0.5 h-4 w-px bg-slate-200 dark:bg-slate-700" aria-hidden />

        <button
          type="button"
          className={btnClass}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => addTableColumn(editor, "before")}
          title="Insert column to the left"
        >
          <Columns size={12} />
          <Plus size={11} />
          <span>Col left</span>
        </button>
        <button
          type="button"
          className={btnClass}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => addTableColumn(editor, "after")}
          title="Insert column to the right"
        >
          <Plus size={11} />
          <span>Col right</span>
        </button>
        <button
          type="button"
          className={btnClass}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => deleteTableColumn(editor)}
          title="Delete current column"
        >
          <Minus size={11} />
          <span>Delete col</span>
        </button>

        <span className="mx-0.5 h-4 w-px bg-slate-200 dark:bg-slate-700" aria-hidden />

        <button
          type="button"
          className={info.hasHeaderRow ? activeBtnClass : btnClass}
          aria-pressed={info.hasHeaderRow}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => toggleTableHeaderRow(editor)}
          title="Toggle top header row styling"
        >
          <Heading size={12} />
          <span>Header row</span>
        </button>
        <button
          type="button"
          className={btnClass}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exitTableBelow(editor)}
          title="Exit table and write below (Ctrl/Cmd + Enter)"
        >
          <ArrowDownToLine size={12} />
          <span>Exit below</span>
        </button>

        <span className="mx-0.5 h-4 w-px bg-slate-200 dark:bg-slate-700" aria-hidden />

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
    </>
  );
}
