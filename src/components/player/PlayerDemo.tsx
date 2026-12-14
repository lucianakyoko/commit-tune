"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { GridCanvas } from "@/components/player/GridCanvas";
import { ModeSwitch } from "@/components/player/ModeSwitch";
import { SoundControls } from "@/components/player/SoundControls";
import { Transport } from "@/components/player/Transport";
import { DEFAULT_CONFIG } from "@/lib/config";
import { loadAudioEngine } from "@/lib/audio/engine";
import { buildSequence } from "@/lib/music/sequence";
import type { Config, Grid, Step } from "@/lib/music/types";
import type { AudioEngine } from "@/lib/audio/engine";

interface PlayerDemoProps {
  grid: Grid;
}

export function PlayerDemo({ grid }: PlayerDemoProps) {
  const engineRef = useRef<AudioEngine | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const cursorQueueRef = useRef<{ step: Step; audioTime: number; duration: number }[]>([]);
  const cursorEndTimeRef = useRef<number | null>(null);
  const [config, setConfig] = useState<Config>({ ...DEFAULT_CONFIG, volume: 70, loop: true });
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("Pronto para tocar a grade de exemplo.");
  const [currentStep, setCurrentStep] = useState<Step | null>(null);
  const sequence = useMemo(() => buildSequence(grid, config), [grid, config]);

  function stopCursorAnimation() {
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
  }

  function animateCursor() {
    stopCursorAnimation();

    const frame = () => {
      const engine = engineRef.current;
      if (!engine) return;

      const audioTime = engine.getAudioTime();
      while (
        cursorQueueRef.current.length > 0 &&
        (cursorQueueRef.current[0]?.audioTime ?? Infinity) <= audioTime
      ) {
        const entry = cursorQueueRef.current.shift();
        if (!entry) continue;
        setCurrentStep(entry.step);
        cursorEndTimeRef.current = entry.audioTime + entry.duration;
      }

      if (
        !engine.isPlaying() &&
        cursorQueueRef.current.length === 0 &&
        cursorEndTimeRef.current !== null &&
        audioTime >= cursorEndTimeRef.current
      ) {
        animationFrameRef.current = null;
        cursorEndTimeRef.current = null;
        setCurrentStep(null);
        setPlaying(false);
        setStatus("Reprodução concluída.");
        return;
      }

      animationFrameRef.current = requestAnimationFrame(frame);
    };

    animationFrameRef.current = requestAnimationFrame(frame);
  }

  useEffect(
    () => () => {
      if (animationFrameRef.current !== null) cancelAnimationFrame(animationFrameRef.current);
      cursorQueueRef.current = [];
      engineRef.current?.dispose();
      engineRef.current = null;
    },
    [],
  );

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.update(config);
    if (playing) engine.setSequence(sequence);
  }, [config, playing, sequence]);

  function updateConfig<Key extends keyof Config>(key: Key, value: Config[Key]) {
    setConfig((current) => ({ ...current, [key]: value }));
  }

  async function togglePlayback() {
    if (loading) return;
    if (playing) {
      engineRef.current?.stop();
      stopCursorAnimation();
      cursorQueueRef.current = [];
      cursorEndTimeRef.current = null;
      setCurrentStep(null);
      setPlaying(false);
      setStatus("Reprodução parada.");
      return;
    }

    setLoading(true);
    setStatus("Preparando áudio…");
    try {
      const engine = engineRef.current ?? (await loadAudioEngine());
      await engine.init();
      engineRef.current = engine;
      cursorQueueRef.current = [];
      cursorEndTimeRef.current = null;
      setCurrentStep(null);
      engine.play(sequence, config, (step, audioTime, duration) => {
        cursorQueueRef.current.push({ step, audioTime, duration });
      });
      setPlaying(true);
      setStatus("Reproduzindo a grade de exemplo.");
      animateCursor();
    } catch {
      setStatus("Não foi possível iniciar o áudio. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6">
      <section
        className="grid gap-4 rounded-2xl border p-4 sm:p-6"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
        aria-label="Grade de contribuições"
      >
        <div className="grid gap-1">
          <h2 className="font-mono text-xs tracking-[0.1em] text-[var(--text-secondary)] uppercase">
            Exemplo simulado
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {grid.cols} semanas · da mais antiga à mais recente
          </p>
        </div>
        <GridCanvas grid={grid} mode={config.mode} cursorCol={currentStep?.col ?? null} />
        <Transport
          grid={grid}
          playing={playing}
          loading={loading}
          loop={config.loop}
          currentStep={currentStep}
          statusMessage={status}
          onTogglePlayback={togglePlayback}
          onLoopChange={(loop) => updateConfig("loop", loop)}
        />
      </section>

      <section className="grid gap-5" aria-label="Controles de som">
        <ModeSwitch mode={config.mode} onModeChange={(mode) => updateConfig("mode", mode)} />
        <SoundControls
          config={config}
          disabledMelodicControls={config.mode === "drums"}
          onChange={updateConfig}
        />
      </section>
    </div>
  );
}
