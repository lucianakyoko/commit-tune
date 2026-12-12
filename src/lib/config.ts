import { z } from "zod";
import type { Config } from "./music/types";

export const DEFAULT_CONFIG: Config = {
  mode: "roll",
  scale: "pentMaj",
  root: 0,
  octave: 3,
  timbre: "marimba",
  bpm: 120,
  reverb: 25,
  volume: 100,
  loop: false,
};

function integerParameter(minimum: number, maximum: number, fallback: number) {
  return z
    .string()
    .regex(/^\d+$/)
    .transform(Number)
    .pipe(z.number().int().min(minimum).max(maximum))
    .catch(fallback);
}

const urlConfigSchema = z
  .object({
    m: z.enum(["roll", "day", "drums"]).catch(DEFAULT_CONFIG.mode),
    s: z
      .enum(["pentMaj", "pentMin", "major", "minor", "dorian", "blues", "whole"])
      .catch(DEFAULT_CONFIG.scale),
    k: integerParameter(0, 11, DEFAULT_CONFIG.root),
    o: z
      .string()
      .regex(/^[234]$/)
      .transform(Number)
      .pipe(z.union([z.literal(2), z.literal(3), z.literal(4)]))
      .catch(DEFAULT_CONFIG.octave),
    t: z.enum(["marimba", "bell", "synth", "chip", "soft"]).catch(DEFAULT_CONFIG.timbre),
    b: integerParameter(60, 200, DEFAULT_CONFIG.bpm),
    r: integerParameter(0, 100, DEFAULT_CONFIG.reverb),
  })
  .transform(({ m, s, k, o, t, b, r }): Config => ({
    mode: m,
    scale: s,
    root: k,
    octave: o,
    timbre: t,
    bpm: b,
    reverb: r,
    volume: DEFAULT_CONFIG.volume,
    loop: DEFAULT_CONFIG.loop,
  }));

export const configSchema = urlConfigSchema;

export function parseConfig(searchParams: URLSearchParams): Config {
  return configSchema.parse({
    m: searchParams.get("m"),
    s: searchParams.get("s"),
    k: searchParams.get("k"),
    o: searchParams.get("o"),
    t: searchParams.get("t"),
    b: searchParams.get("b"),
    r: searchParams.get("r"),
  });
}
