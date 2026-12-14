import { describe, expect, it } from "vitest";
import { degreeToMidi, midiToFrequency, SCALE_INTERVALS } from "../scales";
import type { Config, ScaleId } from "../types";

const baseConfig: Config = {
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

describe("musical scales", () => {
  it("defines the seven scales with their semitone intervals", () => {
    const expected: Record<ScaleId, readonly number[]> = {
      pentMaj: [0, 2, 4, 7, 9],
      pentMin: [0, 3, 5, 7, 10],
      major: [0, 2, 4, 5, 7, 9, 11],
      minor: [0, 2, 3, 5, 7, 8, 10],
      dorian: [0, 2, 3, 5, 7, 9, 10],
      blues: [0, 3, 5, 6, 7, 10],
      whole: [0, 2, 4, 6, 8, 10],
    };

    expect(SCALE_INTERVALS).toEqual(expected);
  });

  it("maps degree zero in C3 to MIDI 48", () => {
    expect(degreeToMidi(0, baseConfig)).toBe(48);
  });

  it("raises the fifth pentatonic degree by one octave", () => {
    expect(degreeToMidi(5, baseConfig)).toBe(degreeToMidi(0, baseConfig) + 12);
  });

  it("adds the configured root note", () => {
    expect(degreeToMidi(0, { ...baseConfig, root: 9 })).toBe(57);
  });

  it("converts A4 (MIDI 69) to 440 Hz", () => {
    expect(midiToFrequency(69)).toBe(440);
  });

  it("rejects invalid degrees, roots, and MIDI values", () => {
    expect(() => degreeToMidi(-1, baseConfig)).toThrow(RangeError);
    expect(() => degreeToMidi(0.5, baseConfig)).toThrow(RangeError);
    expect(() => degreeToMidi(0, { ...baseConfig, root: 12 })).toThrow(RangeError);
    expect(() => midiToFrequency(Number.NaN)).toThrow(RangeError);
  });
});
