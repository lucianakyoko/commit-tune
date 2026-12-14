import type { Day } from "@/lib/music/types";

export interface HitTestLayout {
  cols: number;
  rows: number;
  step: number;
  cellSize: number;
  left: number;
  top: number;
  cells: readonly (Day | null)[];
}

/** Returns the cell index under CSS-pixel coordinates, or null outside a drawable cell. */
export function hitTest(x: number, y: number, layout: HitTestLayout): number | null {
  const { cols, rows, step, cellSize, left, top, cells } = layout;

  if (![x, y, cols, rows, step, cellSize, left, top].every(Number.isFinite)) return null;
  if (cols <= 0 || rows <= 0 || step <= 0 || cellSize <= 0 || cellSize > step) return null;

  const localX = x - left;
  const localY = y - top;
  if (localX < 0 || localY < 0) return null;

  const column = Math.floor(localX / step);
  const row = Math.floor(localY / step);
  if (column >= cols || row >= rows) return null;
  if (localX % step >= cellSize || localY % step >= cellSize) return null;

  const cellIndex = column * rows + row;
  return cellIndex < cells.length && cells[cellIndex] !== null ? cellIndex : null;
}
