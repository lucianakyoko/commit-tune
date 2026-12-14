import { describe, expect, it } from "vitest";

import type { Day } from "@/lib/music/types";

import { hitTest, type HitTestLayout } from "../hitTest";

const day: Day = { date: "2026-01-04", count: 1, level: 1, weekday: 0 };

function createLayout(
  cells: (Day | null)[] = Array.from({ length: 14 }, () => day),
): HitTestLayout {
  return { cols: 2, rows: 7, step: 12, cellSize: 9, left: 50, top: 20, cells };
}

describe("hitTest", () => {
  it("maps cell coordinates to their column-major cell index", () => {
    const layout = createLayout();

    expect(hitTest(50, 20, layout)).toBe(0);
    expect(hitTest(62, 32, layout)).toBe(8);
    expect(hitTest(62, 20, layout)).toBe(7);
  });

  it("rejects labels, gaps, and coordinates outside the grid", () => {
    const layout = createLayout();

    expect(hitTest(49, 20, layout)).toBeNull();
    expect(hitTest(50, 19, layout)).toBeNull();
    expect(hitTest(59, 20, layout)).toBeNull();
    expect(hitTest(50, 29, layout)).toBeNull();
    expect(hitTest(74, 20, layout)).toBeNull();
    expect(hitTest(Number.NaN, 20, layout)).toBeNull();
  });

  it("does not hit future cells", () => {
    const cells: (Day | null)[] = Array.from({ length: 14 }, () => day);
    cells[13] = null;

    expect(hitTest(62, 92, createLayout(cells))).toBeNull();
  });
});
