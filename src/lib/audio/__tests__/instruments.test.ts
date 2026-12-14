import { describe, expect, it, vi } from "vitest";

import type { TimbreId } from "@/lib/music/types";
import { createMelodicInstrument } from "../instruments";

type ToneModule = typeof import("tone");

class FakePolySynth {
  triggerAttackRelease = vi.fn();
  releaseAll = vi.fn();
  dispose = vi.fn();
  toDestination = vi.fn(() => this);

  constructor(
    readonly voice: unknown,
    readonly options: Record<string, unknown>,
  ) {}
}

const voices = {
  Synth: class Synth {},
  FMSynth: class FMSynth {},
  MonoSynth: class MonoSynth {},
};

function makeTone() {
  const polySynths: FakePolySynth[] = [];
  const tone = {
    ...voices,
    PolySynth: class extends FakePolySynth {
      constructor(voice: unknown, options: Record<string, unknown>) {
        super(voice, options);
        polySynths.push(this);
      }
    },
  } as unknown as ToneModule;

  return { tone, polySynths };
}

describe("createMelodicInstrument", () => {
  const timbres: TimbreId[] = ["marimba", "bell", "synth", "chip", "soft"];

  it.each(timbres)("creates and plays the %s timbre", (timbre) => {
    const { tone, polySynths } = makeTone();
    const instrument = createMelodicInstrument(tone, timbre);

    expect(polySynths).toHaveLength(timbre === "soft" ? 2 : 1);
    instrument.triggerAttackRelease(60, 0.5, 1.25, 0.7);
    expect(polySynths[0]?.triggerAttackRelease).toHaveBeenCalledWith(
      expect.closeTo(261.625565, 4),
      0.5,
      1.25,
      0.7,
    );

    instrument.dispose();
    expect(polySynths.every((node) => node.releaseAll.mock.calls.length === 1)).toBe(true);
    expect(polySynths.every((node) => node.dispose.mock.calls.length === 1)).toBe(true);
  });

  it("layers the soft timbre one octave below at a lower velocity", () => {
    const { tone, polySynths } = makeTone();
    const instrument = createMelodicInstrument(tone, "soft");

    instrument.triggerAttackRelease(60, 0.5, 0, 0.8);

    expect(polySynths[1]?.triggerAttackRelease).toHaveBeenCalledWith(
      expect.closeTo(130.812783, 4),
      0.5,
      0,
      expect.closeTo(0.28, 4),
    );
  });
});
