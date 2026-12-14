"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { Mode } from "@/lib/music/types";

const MODES: { value: Mode; label: string; help: string }[] = [
  {
    value: "roll",
    label: "Piano roll",
    help: "Cada semana vira um acorde; os dias mais intensos tocam com mais força.",
  },
  {
    value: "day",
    label: "Dia a dia",
    help: "Cada dia toca uma nota curta, com altura e intensidade baseadas nas contribuições.",
  },
  {
    value: "drums",
    label: "Bateria",
    help: "Cada dia ativo aciona uma peça do kit de bateria conforme o dia da semana.",
  },
];

interface ModeSwitchProps {
  mode: Mode;
  onModeChange(mode: Mode): void;
}

export function ModeSwitch({ mode, onModeChange }: ModeSwitchProps) {
  const selectedMode = MODES.find((option) => option.value === mode) ?? MODES[0];

  return (
    <div className="grid gap-2">
      <h2
        id="mode-switch-label"
        className="font-mono text-xs tracking-[0.1em] text-[var(--text-secondary)] uppercase"
      >
        Como a grade é lida
      </h2>
      <ToggleGroup
        value={[mode]}
        onValueChange={(values) => {
          const nextMode = values[0];
          if (nextMode === "roll" || nextMode === "day" || nextMode === "drums") {
            onModeChange(nextMode);
          }
        }}
        aria-labelledby="mode-switch-label"
        className="w-full flex-wrap rounded-xl border p-1"
        spacing={1}
      >
        {MODES.map((option) => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            className="min-w-0 flex-1 rounded-lg px-2 py-2 text-sm"
            aria-label={option.label}
          >
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <p className="max-w-2xl text-sm text-[var(--text-secondary)]" aria-live="polite">
        {selectedMode?.help ?? "Escolha como a grade será transformada em som."}
      </p>
    </div>
  );
}
