import type * as Tone from "tone";

import { midiToFrequency } from "@/lib/music/scales";
import type { TimbreId } from "@/lib/music/types";

type ToneModule = typeof Tone;
type PolySynthNode = InstanceType<ToneModule["PolySynth"]>;
type AudioOutput = InstanceType<ToneModule["Gain"]>;

export interface MelodicInstrument {
  triggerAttackRelease(midi: number, duration: number, time?: number, velocity?: number): void;
  dispose(): void;
}

export function createMelodicInstrument(
  tone: ToneModule,
  timbre: TimbreId,
  output?: AudioOutput,
): MelodicInstrument {
  const nodes: PolySynthNode[] = [];

  const add = (node: PolySynthNode) => {
    nodes.push(output ? node.connect(output) : node.toDestination());
  };

  switch (timbre) {
    case "marimba":
      add(
        new tone.PolySynth(tone.FMSynth, {
          harmonicity: 4,
          modulationIndex: 0.8,
          envelope: { attack: 0.005, decay: 0.28, sustain: 0.05, release: 0.18 },
          modulation: { type: "sine" },
          modulationEnvelope: { attack: 0.001, decay: 0.12, sustain: 0, release: 0.1 },
        }),
      );
      break;
    case "bell":
      add(
        new tone.PolySynth(tone.FMSynth, {
          harmonicity: 3.5,
          modulationIndex: 12,
          envelope: { attack: 0.005, decay: 1.4, sustain: 0.04, release: 1.8 },
          modulation: { type: "sine" },
          modulationEnvelope: { attack: 0.001, decay: 1.2, sustain: 0, release: 1.5 },
        }),
      );
      break;
    case "synth":
      add(
        new tone.PolySynth(tone.MonoSynth, {
          oscillator: { type: "fatsawtooth", count: 2, spread: 12 },
          filter: { type: "lowpass", rolloff: -24, Q: 1.2 },
          envelope: { attack: 0.04, decay: 0.25, sustain: 0.55, release: 0.3 },
          filterEnvelope: {
            attack: 0.02,
            decay: 0.22,
            sustain: 0.25,
            release: 0.3,
            baseFrequency: 180,
            octaves: 3.5,
          },
        }),
      );
      break;
    case "chip":
      add(
        new tone.PolySynth(tone.Synth, {
          oscillator: { type: "square" },
          envelope: { attack: 0, decay: 0.08, sustain: 0.75, release: 0.08 },
        }),
      );
      break;
    case "soft":
      add(
        new tone.PolySynth(tone.Synth, {
          oscillator: { type: "triangle" },
          envelope: { attack: 0.16, decay: 0.25, sustain: 0.45, release: 0.65 },
        }),
      );
      add(
        new tone.PolySynth(tone.Synth, {
          oscillator: { type: "sine" },
          envelope: { attack: 0.2, decay: 0.3, sustain: 0.3, release: 0.7 },
        }),
      );
      break;
  }

  return {
    triggerAttackRelease(midi, duration, time, velocity = 0.8) {
      const frequency = midiToFrequency(midi);
      nodes.forEach((node, index) => {
        node.triggerAttackRelease(
          frequency / (timbre === "soft" && index === 1 ? 2 : 1),
          duration,
          time,
          velocity * (index === 1 ? 0.35 : 1),
        );
      });
    },
    dispose() {
      nodes.forEach((node) => {
        node.releaseAll();
        node.dispose();
      });
    },
  };
}
