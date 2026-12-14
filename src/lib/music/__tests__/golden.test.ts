import { describe, expect, it } from "vitest";
import { buildSequence } from "../sequence";
import type { Mode } from "../types";
import { referenceConfig, referenceGrid } from "./__fixtures__/referenceGrid";

const modes: Mode[] = ["roll", "day", "drums"];

describe("sequence reference snapshots", () => {
  it.each(modes)("matches the %s mode reference", (mode) => {
    const sequence = buildSequence(referenceGrid, { ...referenceConfig, mode });

    expect(sequence).toMatchSnapshot();
  });

  it("keeps events finite, velocities in range, and step counts consistent", () => {
    for (const mode of modes) {
      const sequence = buildSequence(referenceGrid, { ...referenceConfig, mode });
      const expectedStepCount =
        mode === "day"
          ? referenceGrid.cells.filter((cell) => cell !== null).length
          : referenceGrid.cols;

      expect(sequence.steps).toHaveLength(expectedStepCount);

      for (const step of sequence.steps) {
        for (const event of step.events) {
          const numericValues = Object.values(event).filter(
            (value): value is number => typeof value === "number",
          );

          expect(numericValues.every(Number.isFinite)).toBe(true);
          expect(event.velocity).toBeGreaterThanOrEqual(0);
          expect(event.velocity).toBeLessThanOrEqual(1);
        }
      }
    }
  });
});
