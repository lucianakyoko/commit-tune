"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQueryStates } from "nuqs";

import { GridCanvas } from "@/components/player/GridCanvas";
import { EmptyProfileNotice } from "@/components/user-page/EmptyProfileNotice";
import { ModeSwitch } from "@/components/player/ModeSwitch";
import { SoundControls } from "@/components/player/SoundControls";
import { Transport } from "@/components/player/Transport";
import { ShareMenu } from "@/components/player/ShareMenu";
import { configSearchParsers } from "@/lib/config";
import { loadAudioEngine } from "@/lib/audio/engine";
import { degreeForDay, degreeForRow, drumPieceForRow, velocityForLevel } from "@/lib/music/mapping";
import { degreeToMidi } from "@/lib/music/scales";
import { buildSequence } from "@/lib/music/sequence";
import type { Config, Grid, Level, Step } from "@/lib/music/types";
import type { AudioEngine } from "@/lib/audio/engine";
import type { Mode, ScaleId, TimbreId } from "@/lib/music/types";

interface PlayerClientProps {
  grid: Grid;
}

export function PlayerClient({ grid }: PlayerClientProps) {
  const [queryConfig, setQueryConfig] = useQueryStates(configSearchParsers);
  const [localConfig, setLocalConfig] = useState({ volume: 70, loop: true });
  const config = useMemo<Config>(
    () => ({
      mode: queryConfig.m,
      scale: queryConfig.s,
      root: queryConfig.k,
      octave: queryConfig.o,
      timbre: queryConfig.t,
      bpm: queryConfig.b,
      reverb: queryConfig.r,
      ...localConfig,
    }),
    [localConfig, queryConfig],
  );
  const engineRef = useRef<AudioEngine | null>(null);
  const enginePromiseRef = useRef<Promise<AudioEngine> | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const cursorQueueRef = useRef<{ step: Step; audioTime: number; duration: number }[]>([]);
  const cursorEndTimeRef = useRef<number | null>(null);
  const configRef = useRef(config);
  const [playing, setPlaying] = useState(false);
  const playingRef = useRef(false);
  const mountedRef = useRef(true);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(`Pronto para tocar as contribuições de ${grid.username}.`);
  const [currentStep, setCurrentStep] = useState<Step | null>(null);
  const [editedGrid, setEditedGrid] = useState(grid);
  const sequence = useMemo(() => buildSequence(editedGrid, config), [editedGrid, config]);
  const displayName = editedGrid.name ?? editedGrid.username;

  const stopCursorAnimation = useCallback(() => {
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
  }, []);

  const animateCursor = useCallback(() => {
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
        playingRef.current = false;
        setCurrentStep(null);
        setPlaying(false);
        setStatus("Reprodução concluída.");
        return;
      }

      animationFrameRef.current = requestAnimationFrame(frame);
    };

    animationFrameRef.current = requestAnimationFrame(frame);
  }, [stopCursorAnimation]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      playingRef.current = false;
      if (animationFrameRef.current !== null) cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
      cursorQueueRef.current = [];
      cursorEndTimeRef.current = null;
      engineRef.current?.stop();
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    configRef.current = config;
    const engine = engineRef.current;
    if (!engine) return;
    engine.update(config);
    if (playingRef.current) engine.setSequence(sequence);
  }, [config, sequence]);

  function updateConfig<Key extends keyof Config>(key: Key, value: Config[Key]) {
    configRef.current = { ...configRef.current, [key]: value };

    switch (key) {
      case "mode":
        void setQueryConfig({ m: value as Mode });
        break;
      case "scale":
        void setQueryConfig({ s: value as ScaleId });
        break;
      case "root":
        void setQueryConfig({ k: value as number });
        break;
      case "octave":
        void setQueryConfig({ o: value as 2 | 3 | 4 });
        break;
      case "timbre":
        void setQueryConfig({ t: value as TimbreId });
        break;
      case "bpm":
        void setQueryConfig({ b: value as number });
        break;
      case "reverb":
        void setQueryConfig({ r: value as number });
        break;
      case "volume":
        setLocalConfig((current) => ({ ...current, volume: value as number }));
        break;
      case "loop":
        setLocalConfig((current) => ({ ...current, loop: value as boolean }));
        break;
    }
  }

  async function ensureEngine(): Promise<AudioEngine> {
    if (engineRef.current) return engineRef.current;

    let pending = enginePromiseRef.current;
    if (!pending) {
      pending = (async () => {
        const engine = await loadAudioEngine();
        await engine.init();
        if (!mountedRef.current) {
          engine.dispose();
          throw new Error("Player unmounted before audio initialization completed.");
        }
        engine.update(configRef.current);
        engineRef.current = engine;
        return engine;
      })();
      enginePromiseRef.current = pending;
    }

    try {
      return await pending;
    } catch (error) {
      if (enginePromiseRef.current === pending) enginePromiseRef.current = null;
      throw error;
    }
  }

  async function previewPaint(index: number, level: Level) {
    if (level === 0) return;

    try {
      const engine = await ensureEngine();
      const row = index % 7;
      const velocity = velocityForLevel(level);
      if (config.mode === "drums") {
        engine.previewDrum(drumPieceForRow(row), velocity * 0.9);
      } else {
        const degree =
          config.mode === "day" ? degreeForDay(level as Exclude<Level, 0>, row) : degreeForRow(row);
        engine.previewNote(degreeToMidi(degree, config), 0.2);
      }
    } catch {
      if (mountedRef.current) {
        setStatus("Não foi possível tocar a prévia. Tente ativar o áudio com Tocar.");
      }
    }
  }

  const togglePlayback = useCallback(async () => {
    if (loading) return;
    if (playingRef.current) {
      engineRef.current?.stop();
      stopCursorAnimation();
      cursorQueueRef.current = [];
      cursorEndTimeRef.current = null;
      setCurrentStep(null);
      playingRef.current = false;
      setPlaying(false);
      setStatus("Reprodução parada.");
      return;
    }

    setLoading(true);
    setStatus("Preparando áudio…");
    try {
      const engine = await ensureEngine();
      cursorQueueRef.current = [];
      cursorEndTimeRef.current = null;
      setCurrentStep(null);
      engine.play(sequence, config, (step, audioTime, duration) => {
        if (!mountedRef.current) return;
        cursorQueueRef.current.push({ step, audioTime, duration });
      });
      playingRef.current = true;
      setPlaying(true);
      setStatus(`Reproduzindo as contribuições de ${displayName}.`);
      animateCursor();
    } catch {
      if (mountedRef.current) setStatus("Não foi possível iniciar o áudio. Tente novamente.");
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [animateCursor, config, displayName, loading, sequence, stopCursorAnimation]);

  useEffect(() => {
    function handleKeyboardShortcut(event: KeyboardEvent) {
      if (
        event.code !== "Space" ||
        event.repeat ||
        event.defaultPrevented ||
        document.activeElement !== document.body ||
        event.target !== document.body
      ) {
        return;
      }

      event.preventDefault();
      void togglePlayback();
    }

    document.addEventListener("keydown", handleKeyboardShortcut);
    return () => document.removeEventListener("keydown", handleKeyboardShortcut);
  }, [togglePlayback]);

  return (
    <div className="grid gap-6">
      <section
        className="grid min-w-0 gap-4 rounded-2xl border p-4 sm:p-6"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
        aria-label="Player de contribuições"
      >
        <div className="grid gap-1">
          <h2 className="ext-text-secondary font-mono text-xs tracking-widest uppercase">
            {editedGrid.username ? `Contribuições de ${editedGrid.username}` : "Exemplo simulado"}
          </h2>
          <p className="ext-text-secondary text-sm">
            {editedGrid.cols} semanas · da mais antiga à mais recente ·{" "}
            {editedGrid.cells.filter((day) => day?.level).length} dias ativos
          </p>
        </div>
        {editedGrid.total === 0 ? <EmptyProfileNotice username={editedGrid.username} /> : null}
        <GridCanvas
          grid={editedGrid}
          mode={config.mode}
          scale={config.scale}
          root={config.root}
          octave={config.octave}
          cursorCol={currentStep?.col ?? null}
          onPaint={(day, index, level) => {
            setEditedGrid((current) => {
              const cells = [...current.cells];
              cells[index] = day;
              const total = cells.reduce((sum, cell) => sum + (cell?.count ?? 0), 0);
              return { ...current, cells, total };
            });
            void previewPaint(index, level);
          }}
        />
        <Transport
          grid={editedGrid}
          playing={playing}
          loading={loading}
          loop={config.loop}
          currentStep={currentStep}
          statusMessage={status}
          onTogglePlayback={togglePlayback}
          onLoopChange={(loop) => updateConfig("loop", loop)}
        />
        <ShareMenu sequence={sequence} config={config} username={editedGrid.username} />
      </section>

      <section className="grid min-w-0 gap-5" aria-label="Controles de som">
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
