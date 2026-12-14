import type { Config, DrumPiece, Sequence, Step, TimbreId } from "@/lib/music/types";

export type AudioConfig = Config;

export interface AudioEngine {
  init(): Promise<void>;
  play(
    seq: Sequence,
    cfg: AudioConfig,
    onStep: (step: Step, audioTime: number, stepDuration: number) => void,
  ): void;
  update(cfg: Partial<AudioConfig>): void;
  previewNote(midi: number, duration?: number): void;
  setTimbre(timbre: TimbreId): void;
  previewDrum(piece: DrumPiece, velocity?: number): void;
  getAudioTime(): number;
  isPlaying(): boolean;
  setSequence(seq: Sequence): void;
  stop(): void;
  renderOffline(seq: Sequence, cfg: AudioConfig): Promise<AudioBuffer>;
  dispose(): void;
}

/** Loads the implementation in a separate chunk; call this only after a user gesture. */
export async function loadAudioEngine(): Promise<AudioEngine> {
  const { createToneEngine } = await import("./toneEngine");
  return createToneEngine();
}
