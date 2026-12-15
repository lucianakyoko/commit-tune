"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { Level } from "@/lib/music/types";

const LEVELS: readonly Level[] = [0, 1, 2, 3, 4];

interface BrushPickerProps {
  value: Level;
  onValueChange(value: Level): void;
}

export function BrushPicker({ value, onValueChange }: BrushPickerProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
      <span id="brush-picker-label" className="font-mono">
        Pincel
      </span>
      <ToggleGroup
        value={[String(value)]}
        onValueChange={(values) => {
          const level = Number(values[0]);
          if (LEVELS.includes(level as Level)) onValueChange(level as Level);
        }}
        role="radiogroup"
        aria-labelledby="brush-picker-label"
        className="gap-1"
        spacing={1}
      >
        {LEVELS.map((level) => (
          <ToggleGroupItem
            key={level}
            value={String(level)}
            role="radio"
            aria-checked={value === level}
            aria-label={`Intensidade ${level}${level === 0 ? ", vazio" : ""}`}
            title={`Intensidade ${level}${level === 0 ? " · apagar" : ""}`}
            className="size-5 min-w-5 rounded border p-0 focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            style={{
              background: `var(--l${level})`,
              borderColor: "var(--border)",
            }}
          />
        ))}
      </ToggleGroup>
      <span>Toque para pintar · arraste com o mouse para pintar ou deslize para rolar</span>
    </div>
  );
}
