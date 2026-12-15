import { beforeEach, describe, expect, it, vi } from "vitest";

import { DEFAULT_CONFIG } from "@/lib/config";
import type { Sequence, Step } from "@/lib/music/types";
import { createToneEngine } from "../toneEngine";

const mocks = vi.hoisted(() => ({
  repeatCallbacks: [] as ((time: number) => void)[],
  gains: [] as {
    gain: { rampTo: ReturnType<typeof vi.fn> };
    connect: ReturnType<typeof vi.fn>;
    dispose: ReturnType<typeof vi.fn>;
  }[],
  melodic: { triggerAttackRelease: vi.fn(), dispose: vi.fn() },
  drums: { play: vi.fn(), dispose: vi.fn() },
  start: vi.fn(),
  scheduleRepeat: vi.fn(),
  clear: vi.fn(),
  transportStart: vi.fn(),
  transportStop: vi.fn(),
  cancel: vi.fn(),
  bpmRampTo: vi.fn(),
  lookAhead: 0,
}));

vi.mock("tone", () => {
  class Gain {
    gain = { rampTo: vi.fn() };
    connect = vi.fn(() => this);
    dispose = vi.fn();

    constructor(value: number) {
      void value;
      mocks.gains.push(this);
    }
  }
  class Reverb {
    ready = Promise.resolve();
    connect = vi.fn(() => this);
    dispose = vi.fn();

    constructor(options: unknown) {
      void options;
    }
  }
  class Compressor {
    connect = vi.fn(() => this);
    toDestination = vi.fn(() => this);
    dispose = vi.fn();

    constructor(options: unknown) {
      void options;
    }
  }

  return {
    start: mocks.start,
    now: () => 4,
    immediate: () => 4,
    Gain,
    Reverb,
    Compressor,
    getContext: () => ({
      lookAhead: mocks.lookAhead,
      dispose: vi.fn(),
    }),
    getTransport: () => ({
      bpm: { value: 120, rampTo: mocks.bpmRampTo },
      position: 0,
      scheduleRepeat: mocks.scheduleRepeat,
      clear: mocks.clear,
      start: mocks.transportStart,
      stop: mocks.transportStop,
      cancel: mocks.cancel,
    }),
  };
});

vi.mock("../instruments", () => ({
  createMelodicInstrument: vi.fn(() => mocks.melodic),
}));

vi.mock("../drums", () => ({
  createDrumKit: vi.fn(() => mocks.drums),
}));

describe("createToneEngine", () => {
  beforeEach(() => {
    mocks.repeatCallbacks.length = 0;
    mocks.gains.length = 0;
    mocks.melodic.triggerAttackRelease.mockReset();
    mocks.melodic.dispose.mockReset();
    mocks.drums.play.mockReset();
    mocks.drums.dispose.mockReset();
    mocks.start.mockReset();
    mocks.scheduleRepeat.mockReset().mockImplementation((callback: (time: number) => void) => {
      mocks.repeatCallbacks.push(callback);
      return mocks.repeatCallbacks.length;
    });
    mocks.clear.mockReset();
    mocks.transportStart.mockReset();
    mocks.transportStop.mockReset();
    mocks.cancel.mockReset();
    mocks.bpmRampTo.mockReset();
  });

  it("schedules notes and drums on transport time with the configured tempo", async () => {
    const engine = createToneEngine();
    await engine.init();
    const step: Step = {
      index: 0,
      col: 0,
      cellIndexes: [0, 1],
      events: [
        { kind: "note", midi: 60, velocity: 0.8, durationSteps: 2 },
        { kind: "drum", piece: "kick", velocity: 0.7 },
      ],
    };
    const sequence: Sequence = { steps: [step], stepBeats: 0.5 };
    const onStep = vi.fn();

    engine.play(sequence, { ...DEFAULT_CONFIG, bpm: 100 }, onStep);

    expect(mocks.scheduleRepeat).toHaveBeenCalledWith(expect.any(Function), "8n", 0);
    expect(mocks.transportStart).toHaveBeenCalledWith("+0.15");
    mocks.repeatCallbacks[0]?.(5.25);
    expect(mocks.melodic.triggerAttackRelease).toHaveBeenCalledWith(60, 0.6, 5.25, 0.8);
    expect(mocks.drums.play).toHaveBeenCalledWith("kick", 5.25, 0.7);
    expect(onStep).toHaveBeenCalledWith(step, 5.25, 0.3);
    expect(engine.getAudioTime()).toBe(4);
    expect(engine.isPlaying()).toBe(true);
    mocks.repeatCallbacks[0]?.(5.55);
    expect(engine.isPlaying()).toBe(false);
    engine.dispose();
  });

  it("applies live tempo, volume and reverb updates, and fades on stop", async () => {
    const engine = createToneEngine();
    await engine.init();
    engine.play(
      { steps: [{ index: 0, col: 0, cellIndexes: [], events: [] }], stepBeats: 0.25 },
      DEFAULT_CONFIG,
      vi.fn(),
    );

    engine.update({ bpm: 140, volume: 60, reverb: 40 });
    engine.stop();

    expect(mocks.bpmRampTo).toHaveBeenCalledWith(140, 0.025);
    expect(mocks.gains[1]?.gain.rampTo).toHaveBeenCalledWith(0.6, 0.025);
    expect(mocks.gains[2]?.gain.rampTo).toHaveBeenCalledWith(0.6, 0.025);
    expect(mocks.gains[3]?.gain.rampTo).toHaveBeenCalledWith(0.4, 0.025);
    expect(mocks.gains[1]?.gain.rampTo).toHaveBeenLastCalledWith(0, 0.035);
    expect(mocks.transportStop).toHaveBeenCalled();
    expect(mocks.cancel).toHaveBeenCalled();
    engine.dispose();
  });

  it("briefly opens and fades the master gain for a note preview while stopped", async () => {
    const engine = createToneEngine();
    await engine.init();

    engine.previewNote(60, 0.2);

    expect(mocks.melodic.triggerAttackRelease).toHaveBeenCalledWith(60, 0.2, 4);
    expect(mocks.gains[1]?.gain.rampTo).toHaveBeenCalledWith(DEFAULT_CONFIG.volume / 100, 0.01, 4);
    expect(mocks.gains[1]?.gain.rampTo).toHaveBeenCalledWith(0, 0.035, 4.26);
    engine.dispose();
  });
});
