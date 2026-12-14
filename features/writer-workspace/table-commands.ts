import type { Editor } from "@tiptap/core";
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import { TextSelection } from "@tiptap/pm/state";

export interface ActiveTableInfo {
  rowIndex: number;
  colIndex: number;
  rowCount: number;
  colCount: number;
  hasHeaderRow: boolean;
}

interface ActiveTableContext extends ActiveTableInfo {
  tableNode: ProseMirrorNode;
  tablePos: number;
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

  const tableNode = $from.node(tableDepth);
  const firstRow = tableNode.childCount > 0 ? tableNode.child(0) : null;
  let hasHeaderRow = false;
  if (firstRow && firstRow.childCount > 0) {
    hasHeaderRow = true;
    firstRow.forEach((cell) => {
      if (cell.type.name !== "tableHeader") hasHeaderRow = false;
    });
  }

  const rowIndex = $from.index(tableDepth);
  const colIndex = $from.index(rowDepth);
  const rowCount = tableNode.childCount;
  const colCount = tableNode.child(rowIndex)?.childCount || firstRow?.childCount || 0;

  return {
    tableNode,
    tablePos: $from.before(tableDepth),
    rowIndex,
    colIndex,
    rowCount,
    colCount,
    hasHeaderRow,
  };
}

/**
 * Returns live metadata about the table currently containing the cursor, or null.
 */
export function getActiveTableInfo(editor: Editor | null): ActiveTableInfo | null {
  if (!editor) return null;
  const ctx = findActiveTableContext(editor);
  if (!ctx) return null;
  return {
    rowIndex: ctx.rowIndex,
    colIndex: ctx.colIndex,
    rowCount: ctx.rowCount,
    colCount: ctx.colCount,
    hasHeaderRow: ctx.hasHeaderRow,
  };
}

/**
 * Computes the document position inside cell (targetRow, targetCol) of a table
 * starting at `tablePos`, so ProseMirror selection stays inside the table after edits.
 */
function resolveCellInnerPos(
  doc: ProseMirrorNode,
  tablePos: number,
  targetRow: number,
  targetCol: number,
): number | null {
  const tableNode = doc.nodeAt(tablePos);
  if (!tableNode || tableNode.type.name !== "table" || tableNode.childCount === 0) {
    return null;
  }
  const safeRow = Math.max(0, Math.min(targetRow, tableNode.childCount - 1));
  let pos = tablePos + 1; // enter <table>
  for (let r = 0; r < safeRow; r++) {
    pos += tableNode.child(r).nodeSize;
  }
  const rowNode = tableNode.child(safeRow);
  if (!rowNode || rowNode.childCount === 0) return null;
  const safeCol = Math.max(0, Math.min(targetCol, rowNode.childCount - 1));
  pos += 1; // enter <tr>
  for (let c = 0; c < safeCol; c++) {
    pos += rowNode.child(c).nodeSize;
  }
  // pos is before target cell; +1 enters cell, +1 enters first paragraph inside cell
  const innerPos = Math.min(pos + 2, doc.content.size);
  return innerPos;
}

function replaceTableNode(
  editor: Editor,
  ctx: ActiveTableContext,
  nextTable: ProseMirrorNode | null,
  focusCell?: { row: number; col: number },
): boolean {
  const { state, view } = editor;
  const from = ctx.tablePos;
  const to = ctx.tablePos + ctx.tableNode.nodeSize;
  const tr = nextTable
    ? state.tr.replaceWith(from, to, nextTable)
    : state.tr.delete(from, to);

  if (nextTable && focusCell) {
    const innerPos = resolveCellInnerPos(tr.doc, from, focusCell.row, focusCell.col);
    if (innerPos !== null) {
      tr.setSelection(TextSelection.near(tr.doc.resolve(innerPos)));
    }
  } else if (!nextTable) {
    const safePos = Math.max(0, Math.min(from, tr.doc.content.size));
    tr.setSelection(TextSelection.near(tr.doc.resolve(safePos)));
  }

  view.dispatch(tr.scrollIntoView());
  editor.commands.focus();
  return true;
}

export function insertCustomTable(editor: Editor | null, rows = 3, cols = 3): boolean {
  if (!editor) return false;
  const safeRows = Math.max(2, Math.min(15, Math.round(rows)));
  const safeCols = Math.max(2, Math.min(8, Math.round(cols)));
  const beforePos = editor.state.selection.from;
  const inserted = editor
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

  if (!inserted) return false;

  // Move cursor into the first cell (0, 0) so the user can start typing immediately
  // and sees the sticky Table Controls Bar right away.
  const { state, view } = editor;
  let foundTablePos: number | null = null;
  state.doc.nodesBetween(
    Math.max(0, beforePos - 2),
    Math.min(state.doc.content.size, state.selection.to + 4),
    (node, pos) => {
      if (foundTablePos === null && node.type.name === "table") {
        foundTablePos = pos;
        return false;
      }
      return true;
    },
  );
  if (foundTablePos !== null) {
    const innerPos = resolveCellInnerPos(state.doc, foundTablePos, 0, 0);
    if (innerPos !== null) {
      const tr = state.tr.setSelection(TextSelection.near(state.doc.resolve(innerPos)));
      view.dispatch(tr.scrollIntoView());
    }
  }
  return true;
}

export function addTableRow(
  editor: Editor | null,
  position: "before" | "after" = "after",
): boolean {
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
  return replaceTableNode(editor, ctx, nextTable, {
    row: insertAt,
    col: ctx.colIndex,
  });
}

export function duplicateTableRow(editor: Editor | null): boolean {
  if (!editor) return false;
  const ctx = findActiveTableContext(editor);
  if (!ctx) return false;
  const { schema } = editor.state;
  const cellType = schema.nodes.tableCell;
  const activeRow = ctx.tableNode.child(ctx.rowIndex);
  if (!activeRow || !cellType) return false;

  // If duplicating a header row, convert the cloned cells to normal body cells
  const clonedCells: ProseMirrorNode[] = [];
  activeRow.forEach((cell) => {
    if (ctx.rowIndex === 0 && cell.type.name === "tableHeader") {
      clonedCells.push(cellType.create(cell.attrs, cell.content));
    } else {
      clonedCells.push(cell.type.create(cell.attrs, cell.content));
    }
  });
  const clonedRow = activeRow.type.create(activeRow.attrs, clonedCells);

  const rows: ProseMirrorNode[] = [];
  ctx.tableNode.forEach((row) => rows.push(row));
  const insertAt = ctx.rowIndex + 1;
  rows.splice(insertAt, 0, clonedRow);

  const nextTable = ctx.tableNode.type.create(ctx.tableNode.attrs, rows);
  return replaceTableNode(editor, ctx, nextTable, {
    row: insertAt,
    col: ctx.colIndex,
  });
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
  return replaceTableNode(editor, ctx, nextTable, {
    row: Math.min(ctx.rowIndex, rows.length - 1),
    col: ctx.colIndex,
  });
}

export function addTableColumn(
  editor: Editor | null,
  position: "before" | "after" = "after",
): boolean {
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
  return replaceTableNode(editor, ctx, nextTable, {
    row: ctx.rowIndex,
    col: insertAt,
  });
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
  const nextCols = nextTable ? nextTable.child(0)?.childCount || 1 : 0;
  return replaceTableNode(
    editor,
    ctx,
    nextTable,
    nextTable
      ? { row: ctx.rowIndex, col: Math.min(ctx.colIndex, nextCols - 1) }
      : undefined,
  );
}

export function toggleTableHeaderRow(editor: Editor | null): boolean {
  if (!editor) return false;
  const ctx = findActiveTableContext(editor);
  if (!ctx || ctx.tableNode.childCount === 0) return false;
  const { schema } = editor.state;
  const headerType = schema.nodes.tableHeader;
  const cellType = schema.nodes.tableCell;
  if (!headerType || !cellType) return false;

  const targetType = ctx.hasHeaderRow ? cellType : headerType;
  const nextRows: ProseMirrorNode[] = [];
  ctx.tableNode.forEach((row, _offset, rowIdx) => {
    if (rowIdx !== 0) {
      nextRows.push(row);
      return;
    }
    const nextCells: ProseMirrorNode[] = [];
    row.forEach((cell) => {
      nextCells.push(targetType.create(cell.attrs, cell.content));
    });
    nextRows.push(row.type.create(row.attrs, nextCells));
  });

  const nextTable = ctx.tableNode.type.create(ctx.tableNode.attrs, nextRows);
  return replaceTableNode(editor, ctx, nextTable, {
    row: ctx.rowIndex,
    col: ctx.colIndex,
  });
}

export function deleteActiveTable(editor: Editor | null): boolean {
  if (!editor) return false;
  const ctx = findActiveTableContext(editor);
  if (!ctx) return false;
  return replaceTableNode(editor, ctx, null);
}

/**
 * Moves cursor to the next or previous cell inside a table (for Tab / Shift+Tab).
 * Pressing Tab on the very last cell automatically appends a new row and focuses its first cell.
 */
export function moveTableCell(
  editor: Editor | null,
  direction: "next" | "prev",
): boolean {
  if (!editor) return false;
  const ctx = findActiveTableContext(editor);
  if (!ctx) return false;

  let nextRow = ctx.rowIndex;
  let nextCol = ctx.colIndex + (direction === "next" ? 1 : -1);

  if (nextCol >= ctx.colCount) {
    if (nextRow + 1 < ctx.rowCount) {
      nextRow += 1;
      nextCol = 0;
    } else {
      // On the very last cell: append a new row and jump to its first cell
      const added = addTableRow(editor, "after");
      if (!added) return false;
      const { state, view } = editor;
      const innerPos = resolveCellInnerPos(state.doc, ctx.tablePos, ctx.rowCount, 0);
      if (innerPos !== null) {
        view.dispatch(
          state.tr.setSelection(TextSelection.near(state.doc.resolve(innerPos))).scrollIntoView(),
        );
      }
      return true;
    }
  } else if (nextCol < 0) {
    if (nextRow > 0) {
      nextRow -= 1;
      const prevRowNode = ctx.tableNode.child(nextRow);
      nextCol = Math.max(0, prevRowNode.childCount - 1);
    } else {
      return true;
    }
  }

  const { state, view } = editor;
  const innerPos = resolveCellInnerPos(state.doc, ctx.tablePos, nextRow, nextCol);
  if (innerPos === null) return false;
  view.dispatch(
    state.tr.setSelection(TextSelection.near(state.doc.resolve(innerPos))).scrollIntoView(),
  );
  return true;
}

/**
 * Exits the active table cleanly by moving into (or inserting) a paragraph directly below it.
 */
export function exitTableBelow(editor: Editor | null): boolean {
  if (!editor) return false;
  const ctx = findActiveTableContext(editor);
  if (!ctx) return false;
  const { state, view } = editor;
  const afterTablePos = ctx.tablePos + ctx.tableNode.nodeSize;
  const paragraphType = state.schema.nodes.paragraph;
  if (!paragraphType) return false;

  const nextNode = state.doc.nodeAt(afterTablePos);
  if (nextNode && nextNode.type.name === "paragraph") {
    const tr = state.tr.setSelection(
      TextSelection.near(state.doc.resolve(Math.min(afterTablePos + 1, state.doc.content.size))),
    );
    view.dispatch(tr.scrollIntoView());
    editor.commands.focus();
    return true;
  }

  const tr = state.tr.insert(afterTablePos, paragraphType.create());
  tr.setSelection(
    TextSelection.near(tr.doc.resolve(Math.min(afterTablePos + 1, tr.doc.content.size))),
  );
  view.dispatch(tr.scrollIntoView());
  editor.commands.focus();
  return true;
}
