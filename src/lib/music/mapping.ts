import type { DrumPiece, Level } from "./types";

export const ROLL_STEP_BEATS = 0.5;
export const DAY_STEP_BEATS = 0.25;
export const DRUM_STEP_BEATS = 0.25;
export const MAX_CHORD_VELOCITY = 0.9;
export const DAY_VELOCITY_SCALE = 0.8;
export const DRUM_VELOCITY_SCALE = 0.9;
export const DAY_DURATION_STEPS = 1.7;

const DRUM_PIECE_BY_ROW: readonly DrumPiece[] = [
  "cowbell",
  "clap",
  "crash",
  "tom",
  "hat",
  "snare",
  "kick",
];

const VELOCITY_BY_LEVEL: Record<Level, number> = {
  0: 0,
  1: 0.3,
  2: 0.5,
  3: 0.75,
  4: 1,
};

export function degreeForRow(row: number): number {
  if (!Number.isInteger(row) || row < 0 || row > 6) {
    throw new RangeError("Grid row must be an integer from 0 to 6.");
  }

  return 6 - row;
}

export function degreeForDay(level: Exclude<Level, 0>, row: number): number {
  if (!Number.isInteger(row) || row < 0 || row > 6) {
    throw new RangeError("Grid row must be an integer from 0 to 6.");
  }

  return (level - 1) * 2 + (row % 2);
}

export function drumPieceForRow(row: number): DrumPiece {
  if (!Number.isInteger(row) || row < 0 || row > 6) {
    throw new RangeError("Grid row must be an integer from 0 to 6.");
  }

  const piece = DRUM_PIECE_BY_ROW[row];

  if (!piece) {
    throw new RangeError("No drum piece is mapped to this grid row.");
  }

  return piece;
}

export function velocityForLevel(level: Level): number {
  return VELOCITY_BY_LEVEL[level];
}

export function normalizeChordVelocity(velocity: number, noteCount: number): number {
  if (!Number.isInteger(noteCount) || noteCount < 1) {
    throw new RangeError("A chord must contain at least one note to normalize velocity.");
  }

  return (velocity * MAX_CHORD_VELOCITY) / Math.sqrt(noteCount);
}

export function durationStepsForLevel(level: Level): number {
  return 0.6 + 0.5 * level;
}
