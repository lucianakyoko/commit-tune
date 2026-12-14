"use client";

import { useEffect, useRef, useState } from "react";

import { loadAudioEngine } from "@/lib/audio/engine";
import type { AudioEngine } from "@/lib/audio/engine";

export function AudioUnlockButton() {
  const engineRef = useRef<AudioEngine | null>(null);
  const [status, setStatus] = useState("O áudio só é carregado quando você ativa.");
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(false);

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
    </div>
  );
}
