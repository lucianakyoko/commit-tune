"use client";

import { useEffect, useRef, useState } from "react";
import type { TimbreId } from "@/lib/music/types";
import type { DrumPiece } from "@/lib/music/types";

import { loadAudioEngine } from "@/lib/audio/engine";
import type { AudioEngine } from "@/lib/audio/engine";

export function AudioUnlockButton() {
  const engineRef = useRef<AudioEngine | null>(null);
  const [status, setStatus] = useState("O áudio só é carregado quando você ativa.");
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(false);
  const [timbre, setTimbre] = useState<TimbreId>("marimba");
  const [drum, setDrum] = useState<DrumPiece>("kick");

  useEffect(
    () => () => {
      engineRef.current?.dispose();
    },
    [],
  );

  async function activateAudio() {
    if (loading || active) return;

    setLoading(true);
    setStatus("Carregando áudio…");

    try {
      const engine = await loadAudioEngine();
      await engine.init();
      engine.setTimbre(timbre);
      engineRef.current = engine;
      setActive(true);
      setStatus("Áudio pronto para tocar.");
    } catch {
      setStatus("Não foi possível ativar o áudio. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        className="rounded-xl px-4 py-2 text-sm font-medium"
        style={{ background: "var(--accent)", color: "var(--accent-foreground)" }}
        disabled={loading || active}
        onClick={activateAudio}
      >
        {loading ? "Carregando…" : active ? "Áudio ativado" : "Ativar áudio"}
      </button>
      <p className="text-text-secondary text-sm" role="status" aria-live="polite">
        {status}
      </p>
      <label className="flex items-center gap-2 text-sm">
        Timbre
        <select
          className="rounded-lg border bg-transparent px-3 py-2"
          value={timbre}
          onChange={(event) => {
            const nextTimbre = event.target.value as TimbreId;
            setTimbre(nextTimbre);
            engineRef.current?.setTimbre(nextTimbre);
          }}
          aria-label="Selecionar timbre"
        >
          <option value="marimba">Marimba</option>
          <option value="bell">Sino</option>
          <option value="synth">Sintetizador</option>
          <option value="chip">Chiptune</option>
          <option value="soft">Suave</option>
        </select>
      </label>
      <button
        type="button"
        className="rounded-xl border px-4 py-2 text-sm font-medium"
        disabled={!active}
        onClick={() => {
          try {
            engineRef.current?.previewNote(60);
            setStatus(`Tocando uma nota de ${timbre}.`);
          } catch {
            setStatus("Não foi possível tocar a nota.");
          }
        }}
      >
        Ouvir timbre
      </button>
      <label className="flex items-center gap-2 text-sm">
        Peça da bateria
        <select
          className="rounded-lg border bg-transparent px-3 py-2"
          value={drum}
          onChange={(event) => setDrum(event.target.value as DrumPiece)}
          aria-label="Selecionar peça da bateria"
        >
          <option value="cowbell">Sino</option>
          <option value="clap">Palma</option>
          <option value="crash">Prato</option>
          <option value="tom">Tom</option>
          <option value="hat">Chimbal</option>
          <option value="snare">Caixa</option>
          <option value="kick">Bumbo</option>
        </select>
      </label>
      <button
        type="button"
        className="rounded-xl border px-4 py-2 text-sm font-medium"
        disabled={!active}
        onClick={() => {
          try {
            engineRef.current?.previewDrum(drum);
            setStatus(`Tocando ${drum}.`);
          } catch {
            setStatus("Não foi possível tocar a peça de bateria.");
          }
        }}
      >
        Ouvir bateria
      </button>
    </div>
  );
}
