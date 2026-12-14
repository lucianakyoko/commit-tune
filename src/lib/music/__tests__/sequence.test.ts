import { describe, expect, it } from "vitest";
import { buildSequence } from "../sequence";
import type { Config, Day, Grid, Level, NoteEvent } from "../types";

const config: Config = {
  mode: "roll",
  scale: "pentMaj",
  root: 0,
  octave: 3,
  timbre: "marimba",
  bpm: 120,
  reverb: 0,
  volume: 100,
  loop: false,
};

function day(level: Level): Day {
  return {
    date: "2026-03-04",
    count: level,
    level,
    weekday: 0,
  };
}

function grid(cells: (Day | null)[], cols: number): Grid {
  return {
    username: "torvalds",
    from: "2026-03-04",
    to: "2026-03-04",
    total: cells.reduce((total, cell) => total + (cell?.count ?? 0), 0),
    cols,
    cells,
  };
}

function asNoteEvent(event: NoteEvent | undefined): Extract<NoteEvent, { kind: "note" }> {
  if (!event || event.kind !== "note") {
    throw new Error("Expected a melodic note event.");
  }

  return event;
}

function asDrumEvent(event: NoteEvent | undefined): Extract<NoteEvent, { kind: "drum" }> {
  if (!event || event.kind !== "drum") {
    throw new Error("Expected a drum event.");
  }

  return event;
}

describe("piano roll sequence", () => {
  it("keeps an empty column as a step without events", () => {
    const sequence = buildSequence(
      grid(
        Array.from({ length: 7 }, () => day(0)),
        1,
      ),
      config,
    );

    expect(sequence.stepBeats).toBe(0.5);
    expect(sequence.steps).toHaveLength(1);
    expect(sequence.steps[0]?.events).toEqual([]);
    expect(sequence.steps[0]?.cellIndexes).toEqual([]);
  });

  it("maps the intensity levels to velocity and note duration", () => {
    const cells: (Day | null)[] = Array.from({ length: 28 }, () => null);
    const levels = [1, 2, 3, 4] as const;

    levels.forEach((level, col) => {
      cells[col * 7] = day(level);
    });

    const sequence = buildSequence(grid(cells, levels.length), config);
    const expectedVelocities: Record<Level, number> = {
      0: 0,
      1: 0.3,
      2: 0.5,
      3: 0.75,
      4: 1,
    };

    levels.forEach((level, col) => {
      const event = asNoteEvent(sequence.steps[col]?.events[0]);

      expect(event?.velocity).toBeCloseTo(expectedVelocities[level] * 0.9);
      expect(event?.durationSteps).toBeCloseTo(0.6 + 0.5 * level);
    });
  });

  it("keeps a seven-note chord within the normalized volume ceiling", () => {
    const cells = Array.from({ length: 7 }, () => day(4));
    const sequence = buildSequence(grid(cells, 1), config);
    const events = sequence.steps[0]?.events ?? [];
    const combinedVelocity = Math.sqrt(events.reduce((sum, event) => sum + event.velocity ** 2, 0));

    expect(events).toHaveLength(7);
    expect(combinedVelocity).toBeCloseTo(0.9);
    expect(events.every((event) => event.velocity <= 0.9)).toBe(true);
  });

  it("maps Sunday to the highest note in a column", () => {
    const cells = Array.from({ length: 7 }, () => day(4));
    const sequence = buildSequence(grid(cells, 1), config);
    const events = sequence.steps[0]?.events ?? [];

    expect(asNoteEvent(events[0]).midi).toBeGreaterThan(asNoteEvent(events[6]).midi);
  });

  it("keeps silent days as pauses and skips null future cells", () => {
    const sequence = buildSequence(grid([day(0), null, day(1)], 1), { ...config, mode: "day" });

    expect(sequence.stepBeats).toBe(0.25);
    expect(sequence.steps).toHaveLength(2);
    expect(sequence.steps[0]).toMatchObject({ index: 0, col: 0, cellIndexes: [], events: [] });
    expect(sequence.steps[1]).toMatchObject({
      index: 1,
      col: 0,
      cellIndexes: [2],
      events: [{ kind: "note", velocity: 0.24, durationSteps: 1.7 }],
    });
  });

  it("maps day levels and row parity to notes in chronological order", () => {
    const cells: (Day | null)[] = Array.from({ length: 14 }, () => null);
    cells[0] = day(1);
    cells[1] = day(1);
    cells[7] = day(2);

    const sequence = buildSequence(grid(cells, 2), { ...config, mode: "day" });
    const events = sequence.steps.map((step) => asNoteEvent(step.events[0]));

    expect(sequence.steps.map((step) => step.col)).toEqual([0, 0, 1]);
    expect(events.map((event) => event.midi)).toEqual([48, 50, 52]);
  });

  it("maps Sunday to cowbell and Saturday to kick", () => {
    const cells = Array.from({ length: 7 }, () => day(1));

    const sequence = buildSequence(grid(cells, 1), { ...config, mode: "drums" });
    const events = sequence.steps[0]?.events ?? [];
    const pieces = events.map((event) => asDrumEvent(event).piece);

    expect(sequence.stepBeats).toBe(0.25);
    expect(pieces).toEqual(["cowbell", "clap", "crash", "tom", "hat", "snare", "kick"]);
    expect(pieces[0]).toBe("cowbell");
    expect(pieces[6]).toBe("kick");
  });

  it("scales drum velocity by contribution level", () => {
    const cells: (Day | null)[] = Array.from({ length: 28 }, () => null);
    const levels = [1, 2, 3, 4] as const;

    levels.forEach((level, col) => {
      cells[col * 7] = day(level);
    });

    const sequence = buildSequence(grid(cells, levels.length), { ...config, mode: "drums" });
    const velocities = sequence.steps.map((step) => asDrumEvent(step.events[0]).velocity);

    expect(velocities[0]).toBeCloseTo(0.27);
    expect(velocities[1]).toBeCloseTo(0.45);
    expect(velocities[2]).toBeCloseTo(0.675);
    expect(velocities[3]).toBeCloseTo(0.9);
  });
});
