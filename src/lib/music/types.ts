export type Level = 0 | 1 | 2 | 3 | 4;

/** Um dia do calendário. `date` usa o formato `YYYY-MM-DD`, sem fuso horário. */
export interface Day {
  date: string;
  count: number;
  level: Level;
  weekday: 0 | 1 | 2 | 3 | 4 | 5 | 6;
}

/** Grade de contribuições organizada em colunas de semanas e linhas de dias. */
export interface Grid {
  username: string;
  name?: string;
  avatarUrl?: string;
  from: string;
  to: string;
  total: number;
  cols: number;
  cells: (Day | null)[];
}

export type Mode = "roll" | "day" | "drums";

export type ScaleId = "pentMaj" | "pentMin" | "major" | "minor" | "dorian" | "blues" | "whole";

export type TimbreId = "marimba" | "bell" | "synth" | "chip" | "soft";

export interface Config {
  mode: Mode;
  scale: ScaleId;
  root: number;
  octave: 2 | 3 | 4;
  timbre: TimbreId;
  bpm: number;
  reverb: number;
  volume: number;
  loop: boolean;
}

export type DrumPiece = "cowbell" | "clap" | "crash" | "tom" | "hat" | "snare" | "kick";

export type NoteEvent =
  | { kind: "note"; midi: number; velocity: number; durationSteps: number }
  | { kind: "drum"; piece: DrumPiece; velocity: number };

/** Um passo de tempo da sequência musical. */
export interface Step {
  index: number;
  col: number;
  cellIndexes: number[];
  events: NoteEvent[];
}

export interface Sequence {
  steps: Step[];
  stepBeats: number;
}
