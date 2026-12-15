import type { Grid, Step } from "@/lib/music/types";
import { Play, Square } from "lucide-react";
import { Span } from "next/dist/trace";

interface TransportProps {
  grid: Grid;
  playing: boolean;
  loading: boolean;
  loop: boolean;
  currentStep: Step | null;
  statusMessage: string;
  onTogglePlayback(): void;
  onLoopChange(loop: boolean): void;
}

export function Transport({
  grid,
  playing,
  loading,
  loop,
  currentStep,
  statusMessage,
  onTogglePlayback,
  onLoopChange,
}: TransportProps) {
  const date = currentStep ? grid.cells[currentStep.col * 7]?.date : undefined;
  const status = currentStep
    ? `Semana ${currentStep.col + 1} de ${grid.cols}${date ? ` · ${formatDate(date)}` : ""}`
    : statusMessage;

  return (
    <div className="flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5">
      <div className="flex flex-wrap items-center gap-3 sm:gap-x-5">
        <button
          type="button"
          className="rounded-xl px-5 py-2.5 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2"
          style={{ background: "var(--accent)", color: "var(--accent-foreground)" }}
          disabled={loading}
          onClick={onTogglePlayback}
        >
          {loading ? (
            "Preparando…"
          ) : playing ? (
            <span className="flex cursor-pointer items-center gap-2">
              <Square size={16} fill="white" /> Tocar
            </span>
          ) : (
            <span className="flex cursor-pointer items-center gap-2">
              <Play size={16} fill="white" /> Parar
            </span>
          )}
        </button>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--text-secondary)]">
          <input
            type="checkbox"
            className="size-4 accent-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            checked={loop}
            onChange={(event) => onLoopChange(event.target.checked)}
          />
          Repetir
        </label>
      </div>
      <p
        className="min-w-0 flex-1 font-mono text-sm text-[var(--text-secondary)]"
        role="status"
        aria-live="polite"
      >
        {status}
      </p>
    </div>
  );
}

function formatDate(date: string): string {
  const [year, month, day] = date.split("-");
  return `${day}/${month}/${year}`;
}
