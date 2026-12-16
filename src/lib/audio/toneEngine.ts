import type { AudioEngine, AudioConfig } from "./engine";
import type { Sequence, Step, TimbreId } from "@/lib/music/types";
import { DEFAULT_CONFIG } from "@/lib/config";
import { createDrumKit, type DrumKit } from "./drums";
import { createMelodicInstrument, type MelodicInstrument } from "./instruments";

type ToneModule = typeof import("tone");
type GainNode = InstanceType<ToneModule["Gain"]>;

interface Mixer {
  input: GainNode;
  master: GainNode;
  dry: GainNode;
  wet: GainNode;
  reverb: InstanceType<ToneModule["Reverb"]>;
  compressor: InstanceType<ToneModule["Compressor"]>;
}

const LOOK_AHEAD_SECONDS = 0.15;
const STOP_FADE_SECONDS = 0.035;
const MIX_RAMP_SECONDS = 0.025;

export function createToneEngine(): AudioEngine {
  let toneModule: ToneModule | null = null;
  let toneModulePromise: Promise<ToneModule> | null = null;
  let initialized = false;
  let timbre: TimbreId = "marimba";
  let instrument: MelodicInstrument | null = null;
  let drumKit: DrumKit | null = null;
  let mixer: Mixer | null = null;
  let sequence: Sequence | null = null;
  let config: AudioConfig = { ...DEFAULT_CONFIG };
  let onStep: ((step: Step, audioTime: number, stepDuration: number) => void) | null = null;
  let stepIndex = 0;
  let scheduleId: number | null = null;
  let playing = false;

  function replaceInstrument(nextTimbre: TimbreId) {
    if (timbre === nextTimbre && instrument) return;
    instrument?.dispose();
    instrument = null;
    timbre = nextTimbre;
    if (initialized && toneModule && mixer) {
      instrument = createMelodicInstrument(toneModule, timbre, mixer.input);
    }
  }

  function applyMix(nextConfig: Partial<AudioConfig>) {
    if (!mixer || !toneModule) return;

    if (nextConfig.volume !== undefined) {
      config.volume = Math.max(0, Math.min(100, nextConfig.volume));
      mixer.master.gain.rampTo(playing ? config.volume / 100 : 0, MIX_RAMP_SECONDS);
    }

    if (nextConfig.reverb !== undefined) {
      config.reverb = Math.max(0, Math.min(100, nextConfig.reverb));
      const wet = config.reverb / 100;
      mixer.dry.gain.rampTo(1 - wet, MIX_RAMP_SECONDS);
      mixer.wet.gain.rampTo(wet, MIX_RAMP_SECONDS);
    }
  }

  function clearScheduledSteps() {
    if (!toneModule || scheduleId === null) return;
    toneModule.getTransport().clear(scheduleId);
    scheduleId = null;
  }

  function finishPlayback(time?: number) {
    if (!toneModule || !mixer) return;
    clearScheduledSteps();
    playing = false;
    const transport = toneModule.getTransport();
    transport.stop(time);
    mixer.master.gain.rampTo(0, STOP_FADE_SECONDS, time);
  }

  function scheduleSteps(startTime: number | string = 0) {
    if (!toneModule || !sequence || !sequence.steps.length) return;

    clearScheduledSteps();
    const transport = toneModule.getTransport();
    const interval = `${4 / sequence.stepBeats}n`;

    scheduleId = transport.scheduleRepeat(
      (time) => {
        const activeSequence = sequence;
        if (!activeSequence?.steps.length) {
          finishPlayback(time);
          return;
        }

        if (stepIndex >= activeSequence.steps.length) {
          if (config.loop) stepIndex = 0;
          else {
            finishPlayback(time);
            return;
          }
        }

        const step = activeSequence.steps[stepIndex];
        if (!step) {
          finishPlayback(time);
          return;
        }

        for (const event of step.events) {
          if (event.kind === "note") {
            const noteDuration =
              (event.durationSteps * activeSequence.stepBeats * 60) / Math.max(config.bpm, 1);
            instrument?.triggerAttackRelease(event.midi, noteDuration, time, event.velocity);
          } else {
            drumKit?.play(event.piece, time, event.velocity);
          }
        }

        onStep?.(step, time, (activeSequence.stepBeats * 60) / Math.max(config.bpm, 1));
        stepIndex += 1;
      },
      interval,
      startTime,
    );
  }

  async function loadTone(): Promise<ToneModule> {
    toneModulePromise ??= import("tone");
    toneModule = await toneModulePromise;
    return toneModule;
  }

  function createMixer(tone: ToneModule): Mixer {
    const input = new tone.Gain(1);
    const master = new tone.Gain(1);
    const dry = new tone.Gain(1);
    const wet = new tone.Gain(0);
    const reverb = new tone.Reverb({ decay: 2.4, wet: 1 });
    const compressor = new tone.Compressor({
      threshold: -18,
      ratio: 3,
      attack: 0.008,
      release: 0.18,
    });

    input.connect(master);
    master.connect(dry);
    dry.connect(compressor);
    master.connect(reverb);
    reverb.connect(wet);
    wet.connect(compressor);
    compressor.toDestination();

    return { input, master, dry, wet, reverb, compressor };
  }

  return {
    async init() {
      const tone = await loadTone();
      await tone.start();
      if (!mixer) {
        mixer = createMixer(tone);
        tone.getContext().lookAhead = LOOK_AHEAD_SECONDS;
        await mixer.reverb.ready;
      }
      initialized = true;
      instrument ??= createMelodicInstrument(tone, timbre, mixer.input);
      drumKit ??= createDrumKit(tone, mixer.input);
      applyMix(config);
    },

    play(
      nextSequence: Sequence,
      nextConfig: AudioConfig,
      callback: (step: Step, audioTime: number, stepDuration: number) => void,
    ) {
      if (!initialized || !toneModule || !mixer) {
        throw new Error("Call init() from a user gesture before playing audio.");
      }

      const transport = toneModule.getTransport();
      if (playing) finishPlayback();
      transport.stop();
      transport.cancel();
      transport.position = 0;

      sequence = nextSequence;
      config = { ...nextConfig };
      onStep = callback;
      stepIndex = 0;
      replaceInstrument(config.timbre);
      applyMix(config);
      if (!sequence.steps.length) return;

      transport.bpm.value = config.bpm;
      mixer.master.gain.rampTo(config.volume / 100, MIX_RAMP_SECONDS);
      playing = true;
      scheduleSteps(0);
      transport.start(`+${LOOK_AHEAD_SECONDS}`);
    },

    update(nextConfig: Partial<AudioConfig>) {
      const previousTimbre = config.timbre;
      config = { ...config, ...nextConfig };
      if (nextConfig.timbre && nextConfig.timbre !== previousTimbre) {
        replaceInstrument(nextConfig.timbre);
      }
      if (nextConfig.bpm !== undefined && toneModule) {
        toneModule.getTransport().bpm.rampTo(nextConfig.bpm, MIX_RAMP_SECONDS);
      }
      applyMix(nextConfig);
    },

    setTimbre(nextTimbre: TimbreId) {
      config = { ...config, timbre: nextTimbre };
      replaceInstrument(nextTimbre);
    },

    previewNote(midi: number, duration = 0.7) {
      if (!initialized || !instrument)
        throw new Error("Call init() from a user gesture before previewing audio.");
      const time = toneModule?.now() ?? 0;
      if (!playing && mixer) {
        mixer.master.gain.rampTo(config.volume / 100, 0.01, time);
        mixer.master.gain.rampTo(0, 0.035, time + duration + 0.06);
      }
      instrument.triggerAttackRelease(midi, duration, time);
    },

    previewDrum(piece, velocity = 0.8) {
      if (!initialized || !drumKit)
        throw new Error("Call init() from a user gesture before previewing drums.");
      const time = toneModule?.now() ?? 0;
      const duration = piece === "crash" ? 1.5 : piece === "kick" || piece === "tom" ? 0.45 : 0.25;
      if (!playing && mixer) {
        mixer.master.gain.rampTo(config.volume / 100, 0.01, time);
        mixer.master.gain.rampTo(0, 0.035, time + duration + 0.06);
      }
      drumKit.play(piece, time, velocity);
    },

    getAudioTime() {
      return toneModule?.immediate() ?? 0;
    },

    isPlaying() {
      return playing;
    },

    setSequence(nextSequence: Sequence) {
      sequence = nextSequence;
      if (!playing || !toneModule) return;
      if (!sequence.steps.length) {
        finishPlayback();
        return;
      }
      stepIndex %= sequence.steps.length;
      scheduleSteps(`+${LOOK_AHEAD_SECONDS}`);
    },

    stop() {
      if (!toneModule || !mixer) return;
      clearScheduledSteps();
      playing = false;
      const transport = toneModule.getTransport();
      transport.stop();
      transport.cancel();
      mixer.master.gain.rampTo(0, STOP_FADE_SECONDS);
    },

    async renderOffline() {
      throw new Error("Offline rendering will be implemented in the export task.");
    },

    dispose() {
      clearScheduledSteps();
      instrument?.dispose();
      instrument = null;
      drumKit?.dispose();
      drumKit = null;
      if (!toneModule) return;

      const transport = toneModule.getTransport();
      transport.stop();
      transport.cancel();
      mixer?.input.dispose();
      mixer?.master.dispose();
      mixer?.dry.dispose();
      mixer?.wet.dispose();
      mixer?.reverb.dispose();
      mixer?.compressor.dispose();
      // Tone.js owns a module-wide context shared by every player on this page.
      // Dispose this engine's nodes, but keep that context available to the next route.
      toneModule = null;
      toneModulePromise = null;
      mixer = null;
      initialized = false;
      playing = false;
      onStep = null;
    },
  };
}
