"use client";

import React, { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { Editor } from "@tiptap/react";
import {
  ArrowDownToLine,
  Columns,
  CopyPlus,
  Heading,
  MoreHorizontal,
  Plus,
  Rows,
  Trash2,
} from "lucide-react";
import {
  duplicateTableRow,
  exitTableBelow,
  getActiveTableInfo,
  type ActiveTableInfo,
} from "./table-commands";

interface TableRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

function measureActiveTableRect(
  editor: Editor,
  container: HTMLElement | null,
): TableRect | null {
  if (!container || !editor.view?.dom) return null;
  try {
    const pos = editor.state.selection.$from.pos;
    const domAtPos = editor.view.domAtPos(pos);
    const startEl =
      domAtPos.node.nodeType === 1
        ? (domAtPos.node as HTMLElement)
        : domAtPos.node.parentElement;
    const tableEl = startEl?.closest("table");
    if (!tableEl) return null;

    const cRect = container.getBoundingClientRect();
    const tRect = tableEl.getBoundingClientRect();
    return {
      left: tRect.left - cRect.left,
      top: tRect.top - cRect.top,
      width: tRect.width,
      height: tRect.height,
    };
  } catch {
    return null;
  }
}

/**
 * Notion-style minimal contextual Table UX rendered inside `.editorSurface` around
 * the active table: hover `+` edge strips on the bottom/right edges for 1-click
 * row/column appends, crisp `#5271FF` draggable column resize handles, and a
 * compact floating `R×C` pill + `⋯` grouped action menu right above the table.
 */
export function TableControlsBar({
  editor,
  containerRef,
}: {
  editor: Editor | null;
  containerRef?: RefObject<HTMLDivElement | null>;
}) {
  const [info, setInfo] = useState<ActiveTableInfo | null>(() =>
    getActiveTableInfo(editor),
  );
  const [rect, setRect] = useState<TableRect | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuWrapRef = useRef<HTMLDivElement | null>(null);

  const sync = useCallback(() => {
    if (!editor) {
      setInfo(null);
      setRect(null);
      return;
    }
    const nextInfo = getActiveTableInfo(editor);
    setInfo(nextInfo);
    if (!nextInfo) {
      setRect(null);
      setMenuOpen(false);
      return;
    }
    setRect(measureActiveTableRect(editor, containerRef?.current ?? null));
  }, [editor, containerRef]);

  useEffect(() => {
    if (!editor) {
      setInfo(null);
      setRect(null);
      return;
    }
    sync();
    editor.on("selectionUpdate", sync);
    editor.on("transaction", sync);
    editor.on("focus", sync);

    window.addEventListener("resize", sync);
    window.addEventListener("scroll", sync, true);

    const containerEl = containerRef?.current;
    let resizeObs: ResizeObserver | null = null;
    if (containerEl && typeof ResizeObserver !== "undefined") {
      resizeObs = new ResizeObserver(sync);
      resizeObs.observe(containerEl);
    }

    return () => {
      editor.off("selectionUpdate", sync);
      editor.off("transaction", sync);
      editor.off("focus", sync);
      window.removeEventListener("resize", sync);
      window.removeEventListener("scroll", sync, true);
      resizeObs?.disconnect();
    };
  }, [editor, containerRef, sync]);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuWrapRef.current && !menuWrapRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const runCmd = (fn: () => void) => {
    fn();
    requestAnimationFrame(sync);
  };

  const menuItemClass =
    "flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[11.5px] font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-white/[0.07] dark:hover:text-white";

  return (
    <>
      <style>{`
        .ProseMirror .tableWrapper {
          overflow-x: auto;
          margin: 22px 0;
          padding-bottom: 2px;
        }
        .ProseMirror table.studio-editable-table {
          border-collapse: collapse;
          table-layout: fixed;
          width: 100%;
          margin: 0 !important;
          overflow: visible;
        }
        .ProseMirror table.studio-editable-table td,
        .ProseMirror table.studio-editable-table th {
          position: relative;
          box-sizing: border-box;
          min-width: 56px;
        }
        .ProseMirror table.studio-editable-table .selectedCell::after {
          content: "";
          position: absolute;
          inset: 0;
          z-index: 2;
          pointer-events: none;
          background: rgba(82, 113, 255, 0.14);
          box-shadow: inset 0 0 0 1px rgba(82, 113, 255, 0.45);
        }
        .dark .ProseMirror table.studio-editable-table .selectedCell::after {
          background: rgba(129, 152, 255, 0.2);
          box-shadow: inset 0 0 0 1px rgba(147, 180, 255, 0.55);
        }
        .ProseMirror table.studio-editable-table .column-resize-handle {
          position: absolute;
          right: -2px;
          top: 0;
          bottom: -2px;
          width: 4px;
          background-color: #5271FF;
          border-radius: 999px;
          pointer-events: none;
          z-index: 20;
          box-shadow: 0 0 0 1px rgba(82, 113, 255, 0.35);
        }
        .dark .ProseMirror table.studio-editable-table .column-resize-handle {
          background-color: #7C95FF;
          box-shadow: 0 0 0 1px rgba(124, 149, 255, 0.45);
        }
        .ProseMirror.resize-cursor {
          cursor: col-resize;
        }
        .ProseMirror td:focus-within,
        .ProseMirror th:focus-within {
          box-shadow: inset 0 0 0 2px rgba(82, 113, 255, 0.56);
          background: rgba(82, 113, 255, 0.05);
        }
        .dark .ProseMirror td:focus-within,
        .dark .ProseMirror th:focus-within {
          box-shadow: inset 0 0 0 2px rgba(129, 152, 255, 0.65);
          background: rgba(82, 113, 255, 0.12);
        }
      `}</style>

      {editor && info && rect && (
        <>
          {/* Compact Floating Table Pill + `⋯` Menu directly above the active table */}
          <div
            ref={menuWrapRef}
            role="toolbar"
            aria-label="Floating table controls"
            className="absolute z-[29] flex items-center gap-1 rounded-xl border border-slate-200/90 bg-white/95 px-1.5 py-1 text-xs shadow-md backdrop-blur-sm dark:border-slate-700/90 dark:bg-[#131823]/95"
            style={{
              left: `${Math.max(8, rect.left)}px`,
              top: `${Math.max(48, rect.top - 36)}px`,
            }}
          >
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#5271FF]/10 px-2 py-0.5 text-[10.5px] font-bold tracking-wide text-[#3B5BDB] dark:bg-[#5271FF]/20 dark:text-[#A5B8FF]">
              <span className="tabular-nums">
                {info.rowCount}×{info.colCount}
              </span>
              <span className="opacity-55">·</span>
              <span className="tabular-nums opacity-85">
                R{info.rowIndex + 1} C{info.colIndex + 1}
              </span>
            </span>

            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() =>
                runCmd(() => editor.chain().focus().toggleHeaderRow().run())
              }
              aria-pressed={info.hasHeaderRow}
              title="Toggle top header row"
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                info.hasHeaderRow
                  ? "bg-[#5271FF]/15 text-[#3B5BDB] dark:bg-[#5271FF]/25 dark:text-[#A5B8FF]"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
              }`}
            >
              <Heading size={11} />
              <span>Header</span>
            </button>

            <div className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label="Table actions menu"
                title="More table options"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setMenuOpen((prev) => !prev)}
                className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white"
              >
                <MoreHorizontal size={14} />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  aria-label="Table options"
                  className="absolute left-0 top-full z-[35] mt-1.5 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-[#141923]"
                >
                  <p className="px-2 pb-1 pt-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Row
                  </p>
                  <button
                    type="button"
                    role="menuitem"
                    className={menuItemClass}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() =>
                      runCmd(() => {
                        editor.chain().focus().addRowBefore().run();
                        setMenuOpen(false);
                      })
                    }
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Rows size={12} className="text-[#5271FF]" />
                      <span>+ Above</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className={menuItemClass}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() =>
                      runCmd(() => {
                        editor.chain().focus().addRowAfter().run();
                        setMenuOpen(false);
                      })
                    }
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Plus size={12} className="text-[#5271FF]" />
                      <span>+ Below</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className={menuItemClass}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() =>
                      runCmd(() => {
                        duplicateTableRow(editor);
                        setMenuOpen(false);
                      })
                    }
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <CopyPlus size={12} />
                      <span>Duplicate Row</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className={menuItemClass}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() =>
                      runCmd(() => {
                        editor.chain().focus().deleteRow().run();
                        setMenuOpen(false);
                      })
                    }
                  >
                    <span className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
                      <Trash2 size={12} />
                      <span>Delete Row</span>
                    </span>
                  </button>

                  <div className="my-1 h-px bg-slate-200/80 dark:bg-slate-800" />

                  <p className="px-2 pb-1 pt-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Column
                  </p>
                  <button
                    type="button"
                    role="menuitem"
                    className={menuItemClass}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() =>
                      runCmd(() => {
                        editor.chain().focus().addColumnBefore().run();
                        setMenuOpen(false);
                      })
                    }
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Columns size={12} className="text-[#5271FF]" />
                      <span>+ Left</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className={menuItemClass}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() =>
                      runCmd(() => {
                        editor.chain().focus().addColumnAfter().run();
                        setMenuOpen(false);
                      })
                    }
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Plus size={12} className="text-[#5271FF]" />
                      <span>+ Right</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className={menuItemClass}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() =>
                      runCmd(() => {
                        editor.chain().focus().deleteColumn().run();
                        setMenuOpen(false);
                      })
                    }
                  >
                    <span className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
                      <Trash2 size={12} />
                      <span>Delete Column</span>
                    </span>
                  </button>

                  <div className="my-1 h-px bg-slate-200/80 dark:bg-slate-800" />

                  <button
                    type="button"
                    role="menuitem"
                    className={menuItemClass}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() =>
                      runCmd(() => {
                        editor.chain().focus().toggleHeaderRow().run();
                        setMenuOpen(false);
                      })
                    }
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Heading size={12} />
                      <span>Toggle Header</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className={menuItemClass}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() =>
                      runCmd(() => {
                        exitTableBelow(editor);
                        setMenuOpen(false);
                      })
                    }
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <ArrowDownToLine size={12} />
                      <span>Exit Below</span>
                    </span>
                    <kbd className="rounded bg-slate-100 px-1 py-0.5 text-[9.5px] text-slate-500 dark:bg-white/[0.07] dark:text-slate-400">
                      ⌘↵
                    </kbd>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-left text-[11.5px] font-semibold text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() =>
                      runCmd(() => {
                        editor.chain().focus().deleteTable().run();
                        setMenuOpen(false);
                      })
                    }
                  >
                    <Trash2 size={12} />
                    <span>Delete Table</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Edge Hover `+` Strip (Add Row Below) */}
          <button
            type="button"
            aria-label="Add row below table"
            title="Add row below"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() =>
              runCmd(() => editor.chain().focus().addRowAfter().run())
            }
            className="group absolute z-[24] flex items-center justify-center rounded-b-md border border-dashed border-transparent bg-transparent text-transparent transition-all duration-150 hover:border-[#5271FF]/45 hover:bg-[#5271FF]/10 hover:text-[#5271FF] focus-visible:border-[#5271FF]/60 focus-visible:bg-[#5271FF]/12 focus-visible:text-[#5271FF] dark:hover:bg-[#5271FF]/20 dark:hover:text-[#93B4FF]"
            style={{
              left: `${rect.left}px`,
              top: `${rect.top + rect.height + 2}px`,
              width: `${Math.max(40, rect.width)}px`,
              height: "16px",
            }}
          >
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold">
              <Plus size={11} />
              <span className="opacity-0 transition-opacity group-hover:opacity-100">
                Add row
              </span>
            </span>
          </button>

          {/* Right Edge Hover `+` Strip (Add Column Right) */}
          <button
            type="button"
            aria-label="Add column to right of table"
            title="Add column to the right"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() =>
              runCmd(() => editor.chain().focus().addColumnAfter().run())
            }
            className="group absolute z-[24] flex items-center justify-center rounded-r-md border border-dashed border-transparent bg-transparent text-transparent transition-all duration-150 hover:border-[#5271FF]/45 hover:bg-[#5271FF]/10 hover:text-[#5271FF] focus-visible:border-[#5271FF]/60 focus-visible:bg-[#5271FF]/12 focus-visible:text-[#5271FF] dark:hover:bg-[#5271FF]/20 dark:hover:text-[#93B4FF]"
            style={{
              left: `${rect.left + rect.width + 2}px`,
              top: `${rect.top}px`,
              width: "16px",
              height: `${Math.max(36, rect.height)}px`,
            }}
          >
            <Plus size={11} />
          </button>
        </>
      )}
    </>
  );
}
