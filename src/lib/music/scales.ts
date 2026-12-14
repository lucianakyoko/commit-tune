import type { Config, ScaleId } from "./types";

export const SCALE_INTERVALS = {
  pentMaj: [0, 2, 4, 7, 9],
  pentMin: [0, 3, 5, 7, 10],
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  blues: [0, 3, 5, 6, 7, 10],
  whole: [0, 2, 4, 6, 8, 10],
} as const satisfies Record<ScaleId, readonly number[]>;

/** Converte um grau de escala em número MIDI conforme a configuração musical. */
export function degreeToMidi(degree: number, config: Config): number {
  if (!Number.isSafeInteger(degree) || degree < 0) {
    throw new RangeError("The scale degree must be a non-negative safe integer.");
  }

  if (!Number.isInteger(config.root) || config.root < 0 || config.root > 11) {
    throw new RangeError("The root note must be an integer from 0 to 11.");
  }

  const intervals = SCALE_INTERVALS[config.scale];

  if (!intervals) {
    throw new RangeError(`Unknown scale: ${config.scale}.`);
  }

  const scaleLength = intervals.length;
  const octaveOffset = Math.floor(degree / scaleLength);
  const interval = intervals[degree % scaleLength];

  if (interval === undefined) {
    throw new RangeError(`Scale ${config.scale} has no intervals.`);
  }

  return 12 * (config.octave + 1) + config.root + 12 * octaveOffset + interval;
}

/** Converte um número MIDI em frequência, usando Lá4 (MIDI 69) como 440 Hz. */
export function midiToFrequency(midi: number): number {
  if (!Number.isFinite(midi)) {
    throw new RangeError("The MIDI note must be a finite number.");
  }

  return 440 * 2 ** ((midi - 69) / 12);
}
