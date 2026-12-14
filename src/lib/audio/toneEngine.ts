import type { AudioEngine, AudioConfig } from "./engine";
import type { Sequence, Step } from "@/lib/music/types";

type ToneModule = typeof import("tone");

export function createToneEngine(): AudioEngine {
  let toneModule: ToneModule | null = null;
  let toneModulePromise: Promise<ToneModule> | null = null;
  let initialized = false;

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
    },

    play(sequence: Sequence, config: AudioConfig, onStep: (step: Step) => void) {
      void sequence;
      void config;
      void onStep;
      if (!initialized) throw new Error("Call init() from a user gesture before playing audio.");
      throw new Error("Sequence playback will be implemented in the transport task.");
    },

    update(config: Partial<AudioConfig>) {
      void config;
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
