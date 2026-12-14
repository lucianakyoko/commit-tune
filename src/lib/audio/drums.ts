import type * as Tone from "tone";

import type { DrumPiece } from "@/lib/music/types";

type ToneModule = typeof Tone;
type DrumNode = { dispose(): void };
type DrumVoice = (time: number, velocity: number) => void;

export interface DrumKit {
  play(piece: DrumPiece, time?: number, velocity?: number): void;
  dispose(): void;
}

/** Cria o kit sintetizado. Chame após `Tone.start()` e descarte ao liberar a engine. */
export function createDrumKit(tone: ToneModule): DrumKit {
  const nodes: DrumNode[] = [];
  const voices = {} as Record<DrumPiece, DrumVoice>;

  const keep = <T extends DrumNode>(node: T): T => {
    nodes.push(node);
    return node;
  };

  const cowbell = keep(
    new tone.MetalSynth({
      harmonicity: 5.1,
      resonance: 3000,
      modulationIndex: 18,
      envelope: { attack: 0.001, decay: 0.16, release: 0.03 },
      volume: -10,
    }).toDestination(),
  );
  voices.cowbell = (time, velocity) => cowbell.triggerAttack(560, time, velocity);

  const clapFilter = keep(new tone.Filter({ type: "bandpass", frequency: 1500, Q: 0.8 }));
  const clap = keep(
    new tone.NoiseSynth({
      noise: { type: "white" },
      envelope: { attack: 0.001, decay: 0.045, sustain: 0, release: 0.02 },
      volume: -7,
    }).connect(clapFilter),
  );
  clapFilter.toDestination();
  voices.clap = (time, velocity) => {
    [0, 0.022, 0.044].forEach((offset) => clap.triggerAttackRelease(0.04, time + offset, velocity));
  };

  const crashFilter = keep(new tone.Filter({ type: "highpass", frequency: 6000, Q: 0.7 }));
  const crash = keep(
    new tone.NoiseSynth({
      noise: { type: "white" },
      envelope: { attack: 0.002, decay: 1.4, sustain: 0, release: 0.25 },
      volume: -12,
    }).connect(crashFilter),
  );
  crashFilter.toDestination();
  voices.crash = (time, velocity) => crash.triggerAttackRelease(1.5, time, velocity);

  const tom = keep(
    new tone.MembraneSynth({
      pitchDecay: 0.16,
      octaves: 1.2,
      envelope: { attack: 0.002, decay: 0.32, sustain: 0, release: 0.08 },
      volume: -5,
    }).toDestination(),
  );
  voices.tom = (time, velocity) => tom.triggerAttackRelease("G2", 0.34, time, velocity);

  const hatFilter = keep(new tone.Filter({ type: "highpass", frequency: 7500, Q: 0.7 }));
  const hat = keep(
    new tone.NoiseSynth({
      noise: { type: "white" },
      envelope: { attack: 0.001, decay: 0.055, sustain: 0, release: 0.015 },
      volume: -17,
    }).connect(hatFilter),
  );
  hatFilter.toDestination();
  voices.hat = (time, velocity) => hat.triggerAttackRelease(0.07, time, velocity);

  const snareFilter = keep(new tone.Filter({ type: "highpass", frequency: 1800, Q: 0.7 }));
  const snareNoise = keep(
    new tone.NoiseSynth({
      noise: { type: "white" },
      envelope: { attack: 0.001, decay: 0.19, sustain: 0, release: 0.035 },
      volume: -9,
    }).connect(snareFilter),
  );
  snareFilter.toDestination();
  const snareTone = keep(
    new tone.Synth({
      oscillator: { type: "triangle" },
      envelope: { attack: 0.001, decay: 0.12, sustain: 0, release: 0.025 },
      volume: -12,
    }).toDestination(),
  );
  voices.snare = (time, velocity) => {
    snareNoise.triggerAttackRelease(0.21, time, velocity);
    snareTone.triggerAttackRelease(190, 0.14, time, velocity * 0.65);
  };

  const kick = keep(
    new tone.MembraneSynth({
      pitchDecay: 0.12,
      octaves: 2.6,
      envelope: { attack: 0.001, decay: 0.42, sustain: 0, release: 0.06 },
      volume: -3,
    }).toDestination(),
  );
  voices.kick = (time, velocity) => kick.triggerAttackRelease("C2", 0.42, time, velocity);

  return {
    play(piece, time = tone.now(), velocity = 0.8) {
      voices[piece](time, Math.max(0, Math.min(1, velocity)));
    },
    dispose() {
      nodes.forEach((node) => node.dispose());
    },
  };
}
