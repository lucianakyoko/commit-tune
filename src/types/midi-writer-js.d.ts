declare module "midi-writer-js" {
  interface NoteEventOptions {
    pitch: number | string | Array<number | string>;
    duration: string | number;
    startTick?: number;
    velocity?: number;
    channel?: number;
  }

  class NoteEvent {
    constructor(fields: NoteEventOptions);
  }

  class Track {
    addTrackName(name: string): this;
    setTempo(bpm: number, tick?: number): this;
    addEvent(event: NoteEvent): this;
  }

  interface WriterInstance {
    buildFile(): Uint8Array;
  }

  interface WriterConstructor {
    new (tracks: Track | Track[], options?: { ticksPerBeat?: number }): WriterInstance;
  }

  const MidiWriter: {
    NoteEvent: typeof NoteEvent;
    Track: typeof Track;
    Writer: WriterConstructor;
  };

  export default MidiWriter;
}
