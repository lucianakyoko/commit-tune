import MidiWriter from "midi-writer-js";

import type { Config, DrumPiece, NoteEvent, Sequence } from "@/lib/music/types";

const TICKS_PER_BEAT = 128;
const MELODIC_CHANNEL = 1;
const DRUM_CHANNEL = 10;

const GENERAL_MIDI_DRUM_PITCH: Record<DrumPiece, number> = {
  kick: 36,
  snare: 38,
  clap: 39,
  hat: 42,
  tom: 45,
  crash: 49,
  cowbell: 56,
};

/** Serializes a sequenced contribution grid into a Standard MIDI File. */
export function exportSequenceAsMidi(sequence: Sequence, config: Pick<Config, "bpm">): Uint8Array {
  const track = new MidiWriter.Track();
  track.addTrackName("commiTune");
  track.setTempo(config.bpm);

  for (const step of sequence.steps) {
    const startTick = Math.round(step.index * sequence.stepBeats * TICKS_PER_BEAT);

    for (const event of step.events) {
      track.addEvent(toMidiNoteEvent(event, startTick, sequence.stepBeats));
    }
  }

  return new MidiWriter.Writer(track, { ticksPerBeat: TICKS_PER_BEAT }).buildFile();
}

function toMidiNoteEvent(
  event: NoteEvent,
  startTick: number,
  stepBeats: number,
): InstanceType<typeof MidiWriter.NoteEvent> {
  const isDrum = event.kind === "drum";
  const durationSteps = event.kind === "note" ? event.durationSteps : 1;
  const durationTicks = Math.max(1, Math.round(durationSteps * stepBeats * TICKS_PER_BEAT));
  const pitch = isDrum ? GENERAL_MIDI_DRUM_PITCH[event.piece] : event.midi;

  return new MidiWriter.NoteEvent({
    pitch,
    duration: `T${durationTicks}`,
    // midi-writer-js treats a zero startTick as an unset value.
    startTick: Math.max(1, startTick),
    velocity: Math.max(1, Math.min(100, Math.round(event.velocity * 100))),
    channel: isDrum ? DRUM_CHANNEL : MELODIC_CHANNEL,
  });
}
