import type { Config, Grid } from "../../types";

export const referenceGrid: Grid = {
  username: "octocat",
  from: "2026-01-04",
  to: "2026-01-17",
  total: 67,
  cols: 2,
  cells: [
    { date: "2026-01-04", count: 3, level: 1, weekday: 0 },
    { date: "2026-01-05", count: 8, level: 2, weekday: 1 },
    { date: "2026-01-06", count: 0, level: 0, weekday: 2 },
    { date: "2026-01-07", count: 11, level: 3, weekday: 3 },
    { date: "2026-01-08", count: 15, level: 4, weekday: 4 },
    { date: "2026-01-09", count: 0, level: 0, weekday: 5 },
    { date: "2026-01-10", count: 2, level: 1, weekday: 6 },
    { date: "2026-01-11", count: 7, level: 2, weekday: 0 },
    { date: "2026-01-12", count: 0, level: 0, weekday: 1 },
    { date: "2026-01-13", count: 1, level: 1, weekday: 2 },
    { date: "2026-01-14", count: 12, level: 4, weekday: 3 },
    { date: "2026-01-15", count: 9, level: 3, weekday: 4 },
    null,
    null,
  ],
};

export const referenceConfig: Config = {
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
