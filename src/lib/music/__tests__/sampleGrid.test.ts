import { describe, expect, it } from "vitest";

import { generateSampleGrid } from "../sampleGrid";

describe("generateSampleGrid", () => {
  it("returns the same grid for the same seed and date", () => {
    expect(generateSampleGrid("sinfonia", "2026-12-14")).toEqual(
      generateSampleGrid("sinfonia", "2026-12-14"),
    );
  });

  it("creates 53 weeks with valid levels, counts, weekdays, and future cells", () => {
    const grid = generateSampleGrid("commitune", "2026-12-14");

    expect(grid.cols).toBe(53);
    expect(grid.cells).toHaveLength(53 * 7);
    expect(grid.from).toBe("2025-12-14");
    expect(grid.to).toBe("2026-12-14");
    expect(grid.cells.slice(-7)).toEqual([
      expect.objectContaining({ date: "2026-12-13", weekday: 0 }),
      expect.objectContaining({ date: "2026-12-14", weekday: 1 }),
      null,
      null,
      null,
      null,
      null,
    ]);

    for (const cell of grid.cells) {
      if (cell === null) continue;

      expect(cell.count).toBeGreaterThanOrEqual(0);
      expect(cell.level).toBeGreaterThanOrEqual(0);
      expect(cell.level).toBeLessThanOrEqual(4);
      expect(cell.weekday).toBeGreaterThanOrEqual(0);
      expect(cell.weekday).toBeLessThanOrEqual(6);
    }
  });

  it("includes paused weeks and lighter weekend activity", () => {
    const grid = generateSampleGrid("sinfonia", "2026-12-14");
    const completeWeeks = Array.from({ length: grid.cols }, (_, week) =>
      grid.cells.slice(week * 7, week * 7 + 7),
    );
    const hasPausedWeek = completeWeeks.some((week) =>
      week.every((cell) => cell === null || cell.level === 0),
    );
    const weekendLevels = grid.cells.flatMap((cell) =>
      cell && (cell.weekday === 0 || cell.weekday === 6) ? [cell.level] : [],
    );
    const weekdayLevels = grid.cells.flatMap((cell) =>
      cell && cell.weekday > 0 && cell.weekday < 6 ? [cell.level] : [],
    );
    const average = (levels: number[]) =>
      levels.reduce((sum, level) => sum + level, 0) / levels.length;

    expect(hasPausedWeek).toBe(true);
    expect(average(weekendLevels)).toBeLessThan(average(weekdayLevels));
  });
});
