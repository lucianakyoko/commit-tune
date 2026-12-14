import { degreeToMidi } from "./scales";
import type { Config, Grid, Level, NoteEvent, Sequence, Step } from "./types";
import {
  DAY_DURATION_STEPS,
  DAY_STEP_BEATS,
  DAY_VELOCITY_SCALE,
  DRUM_STEP_BEATS,
  DRUM_VELOCITY_SCALE,
  degreeForDay,
  degreeForRow,
  durationStepsForLevel,
  drumPieceForRow,
  normalizeChordVelocity,
  ROLL_STEP_BEATS,
  velocityForLevel,
} from "./mapping";

/** Converte as colunas da grade em acordes para o modo piano roll. */
export function buildSequence(grid: Grid, config: Config): Sequence {
  switch (config.mode) {
    case "roll":
      return buildRollSequence(grid, config);
    case "day":
      return buildDaySequence(grid, config);
    case "drums":
      return buildDrumSequence(grid);
    default:
      throw new RangeError("Unsupported sequence mode.");
  }
}

function buildRollSequence(grid: Grid, config: Config): Sequence {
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

function buildDaySequence(grid: Grid, config: Config): Sequence {
  const steps: Step[] = [];

  grid.cells.forEach((day, cellIndex) => {
    if (day === null) return;

    const row = cellIndex % 7;
    const col = Math.floor(cellIndex / 7);
    const isActive = day.level !== 0;
    const events: NoteEvent[] = [];

    if (day.level !== 0) {
      events.push({
        kind: "note",
        midi: degreeToMidi(degreeForDay(day.level, row), config),
        velocity: velocityForLevel(day.level) * DAY_VELOCITY_SCALE,
        durationSteps: DAY_DURATION_STEPS,
      });
    }

    steps.push({
      index: steps.length,
      col,
      cellIndexes: isActive ? [cellIndex] : [],
      events,
    });
  });

  return { steps, stepBeats: DAY_STEP_BEATS };
}

function buildDrumSequence(grid: Grid): Sequence {
  const steps: Step[] = Array.from({ length: grid.cols }, (_, col) => {
    const activeCells: { cellIndex: number; row: number; level: Exclude<Level, 0> }[] = [];

    for (let row = 0; row < 7; row += 1) {
      const cellIndex = col * 7 + row;
      const day = grid.cells[cellIndex];

      if (day && day.level !== 0) {
        activeCells.push({ cellIndex, row, level: day.level });
      }
    }

    const events: NoteEvent[] = activeCells.map(({ row, level }) => ({
      kind: "drum",
      piece: drumPieceForRow(row),
      velocity: velocityForLevel(level) * DRUM_VELOCITY_SCALE,
    }));

    return {
      index: col,
      col,
      cellIndexes: activeCells.map(({ cellIndex }) => cellIndex),
      events,
    };
  });

  return { steps, stepBeats: DRUM_STEP_BEATS };
}
