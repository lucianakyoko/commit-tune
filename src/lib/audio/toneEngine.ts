import type { AudioEngine, AudioConfig } from "./engine";
import type { Sequence, Step, TimbreId } from "@/lib/music/types";
import { createMelodicInstrument, type MelodicInstrument } from "./instruments";
import { createDrumKit, type DrumKit } from "./drums";

type ToneModule = typeof import("tone");

export function createToneEngine(): AudioEngine {
  let toneModule: ToneModule | null = null;
  let toneModulePromise: Promise<ToneModule> | null = null;
  let initialized = false;
  let timbre: TimbreId = "marimba";
  let instrument: MelodicInstrument | null = null;
  let drumKit: DrumKit | null = null;

  function replaceInstrument(nextTimbre: TimbreId) {
    if (timbre === nextTimbre && instrument) return;
    instrument?.dispose();
    instrument = null;
    timbre = nextTimbre;
    if (initialized && toneModule) instrument = createMelodicInstrument(toneModule, timbre);
  }

  async function loadTone(): Promise<ToneModule> {
    toneModulePromise ??= import("tone");
    toneModule = await toneModulePromise;
    return toneModule;
  }

  return {
    async init() {
      const tone = await loadTone();
      await tone.start();
      initialized = true;
      replaceInstrument(timbre);
      drumKit ??= createDrumKit(tone);
    },

    play(sequence: Sequence, config: AudioConfig, onStep: (step: Step) => void) {
      void sequence;
      void config;
      void onStep;
      if (!initialized) throw new Error("Call init() from a user gesture before playing audio.");
      throw new Error("Sequence playback will be implemented in the transport task.");
    },

    update(config: Partial<AudioConfig>) {
      if (config.timbre) replaceInstrument(config.timbre);
    },

    setTimbre(nextTimbre: TimbreId) {
      replaceInstrument(nextTimbre);
    },

    previewNote(midi: number, duration = 0.7) {
      if (!initialized || !instrument)
        throw new Error("Call init() from a user gesture before previewing audio.");
      instrument.triggerAttackRelease(midi, duration, toneModule?.now() ?? 0);
    },

    previewDrum(piece, velocity = 0.8) {
      if (!initialized || !drumKit)
        throw new Error("Call init() from a user gesture before previewing drums.");
      drumKit.play(piece, toneModule?.now() ?? 0, velocity);
    },

    setSequence(sequence: Sequence) {
      void sequence;
    },

    stop() {
      if (!toneModule) return;

      const transport = toneModule.getTransport();
      transport.stop();
      transport.cancel();
    },

    async renderOffline(sequence: Sequence, config: AudioConfig) {
      void sequence;
      void config;
      throw new Error("Offline rendering will be implemented in the export task.");
    },

    dispose() {
      instrument?.dispose();
      instrument = null;
      drumKit?.dispose();
      drumKit = null;
      if (!toneModule) return;

      const transport = toneModule.getTransport();
      transport.stop();
      transport.cancel();
      toneModule.getContext().dispose();
      toneModule = null;
      toneModulePromise = null;
      initialized = false;
    },
  };
}
