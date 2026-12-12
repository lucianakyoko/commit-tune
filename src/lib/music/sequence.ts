import { degreeToMidi } from "./scales";
import type { Config, Grid, Level, NoteEvent, Sequence, Step } from "./types";
import {
  degreeForRow,
  durationStepsForLevel,
  normalizeChordVelocity,
  ROLL_STEP_BEATS,
  velocityForLevel,
} from "./mapping";

/** Converte as colunas da grade em acordes para o modo piano roll. */
export function buildSequence(grid: Grid, config: Config): Sequence {
  if (config.mode !== "roll") {
    throw new RangeError('buildSequence currently supports the "roll" mode only.');
  }

  const steps: Step[] = Array.from({ length: grid.cols }, (_, col) => {
    const activeCells: { cellIndex: number; row: number; level: Exclude<Level, 0> }[] = [];

    for (let row = 0; row < 7; row += 1) {
      const cellIndex = col * 7 + row;
      const day = grid.cells[cellIndex];

      if (day && day.level !== 0) {
        activeCells.push({ cellIndex, row, level: day.level });
      }
    }

    const noteCount = activeCells.length;
    const events: NoteEvent[] = activeCells.map(({ row, level }) => ({
      kind: "note",
      midi: degreeToMidi(degreeForRow(row), config),
      velocity: normalizeChordVelocity(velocityForLevel(level), noteCount),
      durationSteps: durationStepsForLevel(level),
    }));

    return {
      index: col,
      col,
      cellIndexes: activeCells.map(({ cellIndex }) => cellIndex),
      events,
    };
  });

  return { steps, stepBeats: ROLL_STEP_BEATS };
}
