import type { Editor } from "@tiptap/react";
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";

interface ActiveTableContext {
  tableNode: ProseMirrorNode;
  tablePos: number;
  rowIndex: number;
  colIndex: number;
}

function findActiveTableContext(editor: Editor): ActiveTableContext | null {
  const { $from } = editor.state.selection;
  let tableDepth = -1;
  let rowDepth = -1;
  let cellDepth = -1;

  for (let d = $from.depth; d > 0; d--) {
    const name = $from.node(d).type.name;
    if (cellDepth === -1 && (name === "tableCell" || name === "tableHeader")) {
      cellDepth = d;
    } else if (rowDepth === -1 && name === "tableRow") {
      rowDepth = d;
    } else if (tableDepth === -1 && name === "table") {
      tableDepth = d;
      break;
    }
  }

  if (tableDepth === -1 || rowDepth === -1 || cellDepth === -1) return null;

  return {
    tableNode: $from.node(tableDepth),
    tablePos: $from.before(tableDepth),
    rowIndex: $from.index(tableDepth),
    colIndex: $from.index(rowDepth),
  };
}

function replaceTableNode(
  editor: Editor,
  ctx: ActiveTableContext,
  nextTable: ProseMirrorNode | null,
): boolean {
  const { state, view } = editor;
  const from = ctx.tablePos;
  const to = ctx.tablePos + ctx.tableNode.nodeSize;
  const tr = nextTable
    ? state.tr.replaceWith(from, to, nextTable)
    : state.tr.delete(from, to);
  view.dispatch(tr.scrollIntoView());
  editor.commands.focus();
  return true;
}

export function insertCustomTable(editor: Editor | null, rows = 3, cols = 3): boolean {
  if (!editor) return false;
  const safeRows = Math.max(2, Math.min(15, Math.round(rows)));
  const safeCols = Math.max(2, Math.min(8, Math.round(cols)));
  return editor
    .chain()
    .focus()
    .insertContent({
      type: "table",
      content: Array.from({ length: safeRows }, (_, rowIdx) => ({
        type: "tableRow",
        content: Array.from({ length: safeCols }, () => ({
          type: rowIdx === 0 ? "tableHeader" : "tableCell",
          content: [{ type: "paragraph" }],
        })),
      })),
    })
    .run();
}

export function addTableRow(editor: Editor | null, position: "before" | "after" = "after"): boolean {
  if (!editor) return false;
  const ctx = findActiveTableContext(editor);
  if (!ctx) return false;
  const { schema } = editor.state;
  const tableRowType = schema.nodes.tableRow;
  const cellType = schema.nodes.tableCell;
  const paragraphType = schema.nodes.paragraph;
  if (!tableRowType || !cellType || !paragraphType) return false;

  const colCount = Math.max(1, ctx.tableNode.child(ctx.rowIndex).childCount);
  const newCells = Array.from({ length: colCount }, () =>
    cellType.create(null, paragraphType.create()),
  );
  const newRow = tableRowType.create(null, newCells);

  const rows: ProseMirrorNode[] = [];
  ctx.tableNode.forEach((row) => rows.push(row));
  const insertAt = position === "before" ? ctx.rowIndex : ctx.rowIndex + 1;
  rows.splice(insertAt, 0, newRow);

  const nextTable = ctx.tableNode.type.create(ctx.tableNode.attrs, rows);
  return replaceTableNode(editor, ctx, nextTable);
}

export function deleteTableRow(editor: Editor | null): boolean {
  if (!editor) return false;
  const ctx = findActiveTableContext(editor);
  if (!ctx) return false;

  if (ctx.tableNode.childCount <= 1) {
    return replaceTableNode(editor, ctx, null);
  }
  const rows: ProseMirrorNode[] = [];
  ctx.tableNode.forEach((row, _offset, index) => {
    if (index !== ctx.rowIndex) rows.push(row);
  });
  const nextTable = ctx.tableNode.type.create(ctx.tableNode.attrs, rows);
  return replaceTableNode(editor, ctx, nextTable);
}

export function addTableColumn(editor: Editor | null, position: "before" | "after" = "after"): boolean {
  if (!editor) return false;
  const ctx = findActiveTableContext(editor);
  if (!ctx) return false;
  const { schema } = editor.state;
  const headerType = schema.nodes.tableHeader;
  const cellType = schema.nodes.tableCell;
  const paragraphType = schema.nodes.paragraph;
  if (!headerType || !cellType || !paragraphType) return false;

  const insertAt = position === "before" ? ctx.colIndex : ctx.colIndex + 1;
  const nextRows: ProseMirrorNode[] = [];
  ctx.tableNode.forEach((row, _offset, rowIdx) => {
    const cells: ProseMirrorNode[] = [];
    row.forEach((cell) => cells.push(cell));
    const isHeaderRow = rowIdx === 0 && cells[0]?.type.name === "tableHeader";
    const newCell = (isHeaderRow ? headerType : cellType).create(
      null,
      paragraphType.create(),
    );
    cells.splice(Math.min(insertAt, cells.length), 0, newCell);
    nextRows.push(row.type.create(row.attrs, cells));
  });

  const nextTable = ctx.tableNode.type.create(ctx.tableNode.attrs, nextRows);
  return replaceTableNode(editor, ctx, nextTable);
}

export function deleteTableColumn(editor: Editor | null): boolean {
  if (!editor) return false;
  const ctx = findActiveTableContext(editor);
  if (!ctx) return false;

  const firstRowCols = ctx.tableNode.child(0)?.childCount || 0;
  if (firstRowCols <= 1) {
    return replaceTableNode(editor, ctx, null);
  }

  const nextRows: ProseMirrorNode[] = [];
  ctx.tableNode.forEach((row) => {
    const cells: ProseMirrorNode[] = [];
    row.forEach((cell, _offset, idx) => {
      if (idx !== ctx.colIndex) cells.push(cell);
    });
    if (cells.length > 0) {
      nextRows.push(row.type.create(row.attrs, cells));
    }
  });

  const nextTable = nextRows.length
    ? ctx.tableNode.type.create(ctx.tableNode.attrs, nextRows)
    : null;
  return replaceTableNode(editor, ctx, nextTable);
}

export function deleteActiveTable(editor: Editor | null): boolean {
  if (!editor) return false;
  const ctx = findActiveTableContext(editor);
  if (!ctx) return false;
  return replaceTableNode(editor, ctx, null);
}
