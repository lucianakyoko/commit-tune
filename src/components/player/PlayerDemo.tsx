"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { GridCanvas } from "@/components/player/GridCanvas";
import { DEFAULT_CONFIG } from "@/lib/config";
import { loadAudioEngine } from "@/lib/audio/engine";
import { buildSequence } from "@/lib/music/sequence";
import type { Config, Grid, Mode, ScaleId, TimbreId } from "@/lib/music/types";
import type { AudioEngine } from "@/lib/audio/engine";

const MODE_OPTIONS: { value: Mode; label: string }[] = [
  { value: "roll", label: "Piano roll" },
  { value: "day", label: "Dia a dia" },
  { value: "drums", label: "Bateria" },
];
const SCALE_OPTIONS: { value: ScaleId; label: string }[] = [
  { value: "pentMaj", label: "Pentatônica maior" },
  { value: "pentMin", label: "Pentatônica menor" },
  { value: "major", label: "Maior" },
  { value: "minor", label: "Menor natural" },
  { value: "dorian", label: "Dórica" },
  { value: "blues", label: "Blues" },
  { value: "whole", label: "Tons inteiros" },
];
const TIMBRE_OPTIONS: { value: TimbreId; label: string }[] = [
  { value: "marimba", label: "Marimba" },
  { value: "bell", label: "Sino" },
  { value: "synth", label: "Sintetizador" },
  { value: "chip", label: "Chiptune" },
  { value: "soft", label: "Suave" },
];
const ROOTS = ["Dó", "Dó#", "Ré", "Ré#", "Mi", "Fá", "Fá#", "Sol", "Sol#", "Lá", "Lá#", "Si"];

interface PlayerDemoProps {
  grid: Grid;
}

export function PlayerDemo({ grid }: PlayerDemoProps) {
  const engineRef = useRef<AudioEngine | null>(null);
  const [config, setConfig] = useState<Config>({ ...DEFAULT_CONFIG, volume: 70, loop: true });
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("Pronto para tocar a grade de exemplo.");
  const sequence = useMemo(() => buildSequence(grid, config), [grid, config]);

  useEffect(
    () => () => {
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
      engine.play(sequence, config, (step) => {
        setStatus(`Semana ${step.col + 1} · passo ${step.index + 1}`);
      });
      setPlaying(true);
      setStatus("Reproduzindo a grade de exemplo.");
    } catch {
      setStatus("Não foi possível iniciar o áudio. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  const selectClass = "w-full rounded-lg border bg-transparent px-3 py-2 text-sm";
  const rangeClass = "w-full accent-[var(--accent)]";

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
        <GridCanvas grid={grid} mode={config.mode} />
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="rounded-xl px-5 py-2.5 text-sm font-semibold"
            style={{ background: "var(--accent)", color: "var(--accent-foreground)" }}
            disabled={loading}
            onClick={togglePlayback}
          >
            {loading ? "Preparando…" : playing ? "Parar" : "Tocar"}
          </button>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={config.loop}
              onChange={(event) => updateConfig("loop", event.target.checked)}
            />
            Repetir
          </label>
          <p
            className="text-text-secondary min-w-0 flex-1 text-sm"
            role="status"
            aria-live="polite"
          >
            {status}
          </p>
        </div>
      </section>

      <section className="grid gap-5" aria-label="Controles de som">
        <div className="grid gap-3">
          <h2 className="font-mono text-xs tracking-[0.1em] text-[var(--text-secondary)] uppercase">
            Como a grade é lida
          </h2>
          <div
            className="grid grid-cols-3 rounded-xl border p-1"
            role="group"
            aria-label="Modo de leitura"
          >
            {MODE_OPTIONS.map((mode) => (
              <button
                key={mode.value}
                type="button"
                className="rounded-lg px-2 py-2 text-sm"
                aria-pressed={config.mode === mode.value}
                style={
                  config.mode === mode.value
                    ? { background: "var(--accent)", color: "var(--accent-foreground)" }
                    : undefined
                }
                onClick={() => updateConfig("mode", mode.value)}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3">
          <h2 className="font-mono text-xs tracking-[0.1em] text-[var(--text-secondary)] uppercase">
            Som
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="grid gap-2 text-xs text-[var(--text-secondary)] uppercase">
              Escala
              <select
                className={selectClass}
                value={config.scale}
                onChange={(event) => updateConfig("scale", event.target.value as ScaleId)}
              >
                {SCALE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-xs text-[var(--text-secondary)] uppercase">
              Tom
              <select
                className={selectClass}
                value={config.root}
                onChange={(event) => updateConfig("root", Number(event.target.value))}
              >
                {ROOTS.map((root, index) => (
                  <option key={root} value={index}>
                    {root}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-xs text-[var(--text-secondary)] uppercase">
              Registro
              <select
                className={selectClass}
                value={config.octave}
                onChange={(event) =>
                  updateConfig("octave", Number(event.target.value) as Config["octave"])
                }
              >
                <option value={2}>Grave</option>
                <option value={3}>Médio</option>
                <option value={4}>Agudo</option>
              </select>
            </label>
            <label className="grid gap-2 text-xs text-[var(--text-secondary)] uppercase">
              Timbre
              <select
                className={selectClass}
                value={config.timbre}
                onChange={(event) => updateConfig("timbre", event.target.value as TimbreId)}
              >
                {TIMBRE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <RangeControl
              label="Andamento"
              suffix=" bpm"
              value={config.bpm}
              min={60}
              max={200}
              className={rangeClass}
              onChange={(value) => updateConfig("bpm", value)}
            />
            <RangeControl
              label="Reverb"
              suffix="%"
              value={config.reverb}
              min={0}
              max={100}
              className={rangeClass}
              onChange={(value) => updateConfig("reverb", value)}
            />
            <RangeControl
              label="Volume"
              suffix="%"
              value={config.volume}
              min={0}
              max={100}
              className={rangeClass}
              onChange={(value) => updateConfig("volume", value)}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

interface RangeControlProps {
  label: string;
  suffix: string;
  value: number;
  min: number;
  max: number;
  className: string;
  onChange(value: number): void;
}

function RangeControl({ label, suffix, value, min, max, className, onChange }: RangeControlProps) {
  return (
    <label className="grid gap-2 text-xs text-[var(--text-secondary)] uppercase">
      <span className="flex justify-between gap-2">
        {label}
        <output>{`${value}${suffix}`}</output>
      </span>
      <input
        className={className}
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}
