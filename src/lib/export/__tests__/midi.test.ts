import { describe, expect, it } from "vitest";

import { buildSequence } from "@/lib/music/sequence";
import type { Mode } from "@/lib/music/types";
import { referenceConfig, referenceGrid } from "@/lib/music/__tests__/__fixtures__/referenceGrid";
import { exportSequenceAsMidi } from "../midi";

interface MidiNote {
  channel: number;
  pitch: number;
  velocity: number;
}

interface MidiData {
  notes: MidiNote[];
  tempos: number[];
}

const modes: Mode[] = ["roll", "day", "drums"];

function readMidiData(file: Uint8Array): MidiData {
  const notes: MidiNote[] = [];
  const tempos: number[] = [];
  const view = new DataView(file.buffer, file.byteOffset, file.byteLength);
  const trackCount = view.getUint16(10);
  let offset = 14;

  for (let trackIndex = 0; trackIndex < trackCount; trackIndex += 1) {
    const chunkType = new TextDecoder().decode(file.slice(offset, offset + 4));
    expect(chunkType).toBe("MTrk");
    const chunkLength = view.getUint32(offset + 4);
    const end = offset + 8 + chunkLength;
    let cursor = offset + 8;
    let runningStatus = 0;

    while (cursor < end) {
      cursor = readVariableLength(file, cursor).offset;
      const firstByte = file[cursor] ?? 0;
      let status = runningStatus;
      if (firstByte >= 0x80) {
        status = firstByte;
        cursor += 1;
      }
      if (status === 0) throw new Error("MIDI event is missing its status byte.");
      if (status < 0xf0) runningStatus = status;

      if (status === 0xff) {
        const type = file[cursor];
        const length = readVariableLength(file, cursor + 1);
        if (type === 0x51 && length.value === 3) {
          const microsecondsPerBeat =
            ((file[length.offset] ?? 0) << 16) |
            ((file[length.offset + 1] ?? 0) << 8) |
            (file[length.offset + 2] ?? 0);
          tempos.push(Math.round(60_000_000 / microsecondsPerBeat));
        }
        cursor = length.offset + length.value;
        continue;
      }

      if (status === 0xf0 || status === 0xf7) {
        const length = readVariableLength(file, cursor);
        cursor = length.offset + length.value;
        continue;
      }

      const command = status & 0xf0;
      const channel = status & 0x0f;
      const dataLength = command === 0xc0 || command === 0xd0 ? 1 : 2;
      const pitch = file[cursor] ?? 0;
      const velocity = dataLength === 2 ? (file[cursor + 1] ?? 0) : 0;
      cursor += dataLength;

      if (command === 0x90 && velocity > 0) notes.push({ channel, pitch, velocity });
    }

    offset = end;
  }

  return { notes, tempos };
}

function readVariableLength(bytes: Uint8Array, start: number) {
  let offset = start;
  let value = 0;
  let current: number;

  do {
    current = bytes[offset] ?? 0;
    value = (value << 7) | (current & 0x7f);
    offset += 1;
  } while ((current & 0x80) !== 0);

  return { value, offset };
}

describe("exportação MIDI", () => {
  it.each(modes)("gera um arquivo válido com todos os eventos do modo %s", (mode) => {
    const sequence = buildSequence(referenceGrid, { ...referenceConfig, mode });
    const midi = exportSequenceAsMidi(sequence, referenceConfig);
    const expectedNoteCount = sequence.steps.reduce((count, step) => count + step.events.length, 0);
    const midiData = readMidiData(midi);

    expect(new TextDecoder().decode(midi.slice(0, 4))).toBe("MThd");
    expect(midiData.notes).toHaveLength(expectedNoteCount);
    expect(midiData.tempos).toContain(referenceConfig.bpm);
  });

  it("usa o canal de bateria e os números General MIDI", () => {
    const sequence = buildSequence(referenceGrid, { ...referenceConfig, mode: "drums" });
    const { notes } = readMidiData(exportSequenceAsMidi(sequence, referenceConfig));

    expect(notes.length).toBeGreaterThan(0);
    expect(notes.every((note) => note.channel === 9)).toBe(true);
    expect(notes.map((note) => note.pitch)).toEqual(
      sequence.steps.flatMap((step) =>
        step.events.map((event) => {
          if (event.kind !== "drum") throw new Error("Expected drum event.");
          return {
            cowbell: 56,
            clap: 39,
            crash: 49,
            tom: 45,
            hat: 42,
            snare: 38,
            kick: 36,
          }[event.piece];
        }),
      ),
    );
  });
});
