import { addDays } from "@/lib/dates";

import type { Day, Grid, Level } from "./types";

const WEEKS = 53;
const DAYS_PER_WEEK = 7;
const WEEKDAY_ACTIVITY = [0.25, 0.8, 0.95, 0.95, 0.85, 0.7, 0.3] as const;

function hashSeed(seed: string): number {
  let hash = 1779033703 ^ seed.length;

  for (let index = 0; index < seed.length; index += 1) {
    hash = Math.imul(hash ^ seed.charCodeAt(index), 3432918353);
    hash = (hash << 13) | (hash >>> 19);
  }

  return hash >>> 0;
}

function createRandom(seed: number): () => number {
  let state = seed;

  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function getCurrentDate(): string {
  const date = new Date();
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getWeekday(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

function levelsForCounts(counts: number[]): Level[] {
  const nonzeroCounts = counts.filter((count) => count > 0).sort((first, second) => first - second);

  if (nonzeroCounts.length === 0) return counts.map(() => 0);

  const quantile = (position: number) =>
    nonzeroCounts[Math.floor(position * (nonzeroCounts.length - 1))] ?? 0;
  const first = quantile(0.25);
  const second = quantile(0.5);
  const third = quantile(0.8);

  return counts.map((count) => {
    if (count === 0) return 0;
    if (count <= first) return 1;
    if (count <= second) return 2;
    if (count <= third) return 3;
    return 4;
  });
}

/** Generates a deterministic 53-week contribution grid from a text seed. */
export function generateSampleGrid(seed: string, today = getCurrentDate()): Grid {
  // addDays validates the date and keeps date calculations independent from local timezone.
  addDays(today, 0);

  const normalizedSeed = seed.trim().toLowerCase() || "sinfonia";
  const endWeekday = getWeekday(today);
  const from = addDays(today, -endWeekday - (WEEKS - 1) * DAYS_PER_WEEK);
  const random = createRandom(hashSeed(normalizedSeed));
  const counts = Array.from({ length: WEEKS * DAYS_PER_WEEK }, () => 0);
  let activity = 0.4;
  let pausedWeeks = 0;

  for (let week = 0; week < WEEKS; week += 1) {
    let weekActivity: number;

    if (pausedWeeks > 0) {
      pausedWeeks -= 1;
      weekActivity = 0;
    } else if (random() < 0.07) {
      pausedWeeks = Math.floor(random() * 3);
      weekActivity = 0;
    } else {
      activity = Math.min(1, Math.max(0.15, activity + (random() - 0.5) * 0.55));
      weekActivity = activity;
    }

    for (let weekday = 0; weekday < DAYS_PER_WEEK; weekday += 1) {
      const chance = Math.min(0.96, weekActivity * (WEEKDAY_ACTIVITY[weekday] ?? 0) * 1.05);

      if (random() < chance) {
        const count = 1 + Math.floor(-Math.log(1 - random()) * (1 + weekActivity * 7) * 0.7);
        counts[week * DAYS_PER_WEEK + weekday] = count;
      }
    }
  }

  const levels = levelsForCounts(counts);
  const cells: (Day | null)[] = counts.map((count, index) => {
    const date = addDays(from, index);

    if (date > today) return null;

    const weekday = index % DAYS_PER_WEEK;

    return {
      date,
      count,
      level: levels[index] ?? 0,
      weekday: weekday as Day["weekday"],
    };
  });
  const total = cells.reduce((sum, cell) => sum + (cell?.count ?? 0), 0);

  return {
    username: seed.trim() || "sinfonia",
    from,
    to: today,
    total,
    cols: WEEKS,
    cells,
  };
}
