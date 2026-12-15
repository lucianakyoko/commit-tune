import { z } from "zod";
import { createParser } from "nuqs/server";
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

function integerParameter(minimum: number, maximum: number) {
  return z
    .string()
    .regex(/^\d+$/)
    .transform(Number)
    .pipe(z.number().int().min(minimum).max(maximum));
}

const configSearchSchemas = {
  m: z.enum(["roll", "day", "drums"]),
  s: z.enum(["pentMaj", "pentMin", "major", "minor", "dorian", "blues", "whole"]),
  k: integerParameter(0, 11),
  o: z
    .string()
    .regex(/^[234]$/)
    .transform(Number)
    .pipe(z.union([z.literal(2), z.literal(3), z.literal(4)])),
  t: z.enum(["marimba", "bell", "synth", "chip", "soft"]),
  b: integerParameter(60, 200),
  r: integerParameter(0, 100),
};

const urlConfigSchema = z
  .object({
    m: configSearchSchemas.m.catch(DEFAULT_CONFIG.mode),
    s: configSearchSchemas.s.catch(DEFAULT_CONFIG.scale),
    k: configSearchSchemas.k.catch(DEFAULT_CONFIG.root),
    o: configSearchSchemas.o.catch(DEFAULT_CONFIG.octave),
    t: configSearchSchemas.t.catch(DEFAULT_CONFIG.timbre),
    b: configSearchSchemas.b.catch(DEFAULT_CONFIG.bpm),
    r: configSearchSchemas.r.catch(DEFAULT_CONFIG.reverb),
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

function configSearchParser<Value extends NonNullable<unknown>>(
  schema: z.ZodType<Value>,
  fallback: Value,
) {
  return createParser({
    parse(query) {
      const result = schema.safeParse(query);
      return result.success ? result.data : null;
    },
    serialize(value) {
      return String(value);
    },
  }).withDefault(fallback);
}

export const configSearchParsers = {
  m: configSearchParser(configSearchSchemas.m, DEFAULT_CONFIG.mode),
  s: configSearchParser(configSearchSchemas.s, DEFAULT_CONFIG.scale),
  k: configSearchParser(configSearchSchemas.k, DEFAULT_CONFIG.root),
  o: configSearchParser(configSearchSchemas.o, DEFAULT_CONFIG.octave),
  t: configSearchParser(configSearchSchemas.t, DEFAULT_CONFIG.timbre),
  b: configSearchParser(configSearchSchemas.b, DEFAULT_CONFIG.bpm),
  r: configSearchParser(configSearchSchemas.r, DEFAULT_CONFIG.reverb),
};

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
