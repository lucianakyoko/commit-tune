"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import type { Config, ScaleId, TimbreId } from "@/lib/music/types";

const SCALES: { value: ScaleId; label: string }[] = [
  { value: "pentMaj", label: "Pentatônica maior" },
  { value: "pentMin", label: "Pentatônica menor" },
  { value: "major", label: "Maior" },
  { value: "minor", label: "Menor natural" },
  { value: "dorian", label: "Dórica" },
  { value: "blues", label: "Blues" },
  { value: "whole", label: "Tons inteiros" },
];
const TIMBRES: { value: TimbreId; label: string }[] = [
  { value: "marimba", label: "Marimba" },
  { value: "bell", label: "Sino" },
  { value: "synth", label: "Sintetizador" },
  { value: "chip", label: "Chiptune" },
  { value: "soft", label: "Suave" },
];
const ROOTS = ["Dó", "Dó#", "Ré", "Ré#", "Mi", "Fá", "Fá#", "Sol", "Sol#", "Lá", "Lá#", "Si"];

interface SoundControlsProps {
  config: Config;
  disabledMelodicControls?: boolean;
  onChange<Key extends keyof Config>(key: Key, value: Config[Key]): void;
}

export function SoundControls({
  config,
  disabledMelodicControls = false,
  onChange,
}: SoundControlsProps) {
  return (
    <section className="grid gap-3" aria-labelledby="sound-controls-label">
      <h2
        id="sound-controls-label"
        className="font-mono text-xs tracking-[0.1em] text-[var(--text-secondary)] uppercase"
      >
        Som
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SelectField
          id="sound-scale"
          label="Escala"
          value={config.scale}
          options={SCALES}
          disabled={disabledMelodicControls}
          onValueChange={(value) => onChange("scale", value as ScaleId)}
        />
        <SelectField
          id="sound-root"
          label="Tom"
          value={String(config.root)}
          options={ROOTS.map((label, index) => ({ value: String(index), label }))}
          disabled={disabledMelodicControls}
          onValueChange={(value) => onChange("root", Number(value))}
        />
        <SelectField
          id="sound-octave"
          label="Registro"
          value={String(config.octave)}
          options={[
            { value: "2", label: "Grave" },
            { value: "3", label: "Médio" },
            { value: "4", label: "Agudo" },
          ]}
          disabled={disabledMelodicControls}
          onValueChange={(value) => onChange("octave", Number(value) as Config["octave"])}
        />
        <SelectField
          id="sound-timbre"
          label="Timbre"
          value={config.timbre}
          options={TIMBRES}
          disabled={disabledMelodicControls}
          onValueChange={(value) => onChange("timbre", value as TimbreId)}
        />
        <RangeField
          id="sound-bpm"
          label="Andamento"
          value={config.bpm}
          min={60}
          max={200}
          suffix=" bpm"
          onValueChange={(value) => onChange("bpm", value)}
        />
        <RangeField
          id="sound-reverb"
          label="Reverb"
          value={config.reverb}
          min={0}
          max={100}
          suffix="%"
          onValueChange={(value) => onChange("reverb", value)}
        />
        <RangeField
          id="sound-volume"
          label="Volume"
          value={config.volume}
          min={0}
          max={100}
          suffix="%"
          onValueChange={(value) => onChange("volume", value)}
        />
      </div>
      {disabledMelodicControls && (
        <p className="text-xs text-[var(--text-secondary)]">
          Escala, tom, registro e timbre ficam indisponíveis no modo Bateria.
        </p>
      )}
    </section>
  );
}

interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
  disabled: boolean;
  onValueChange(value: string): void;
}

function SelectField({ id, label, value, options, disabled, onValueChange }: SelectFieldProps) {
  return (
    <div
      className={`grid min-w-0 gap-2 ${disabled ? "opacity-45" : ""}`}
      role="group"
      aria-labelledby={`${id}-label`}
      aria-disabled={disabled}
    >
      <label
        id={`${id}-label`}
        className="text-xs text-[var(--text-secondary)] uppercase"
        htmlFor={id}
      >
        {label}
      </label>
      <fieldset disabled={disabled} inert={disabled} className="contents">
        <Select
          value={value}
          onValueChange={(nextValue) => {
            if (typeof nextValue === "string") onValueChange(nextValue);
          }}
          disabled={disabled}
        >
          <SelectTrigger
            id={id}
            aria-labelledby={`${id}-label`}
            className="w-full"
            disabled={disabled}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </fieldset>
    </div>
  );
}

interface RangeFieldProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  suffix: string;
  onValueChange(value: number): void;
}

function RangeField({ id, label, value, min, max, suffix, onValueChange }: RangeFieldProps) {
  return (
    <div className="grid min-w-0 gap-2">
      <div className="flex justify-between gap-2 text-xs text-[var(--text-secondary)] uppercase">
        <label id={`${id}-label`} htmlFor={id}>
          {label}
        </label>
        <output aria-live="off">{`${value}${suffix}`}</output>
      </div>
      <Slider
        id={id}
        aria-labelledby={`${id}-label`}
        getAriaLabel={() => label}
        value={[value]}
        min={min}
        max={max}
        step={1}
        onValueChange={(values) => {
          const nextValue = Array.isArray(values) ? values[0] : values;
          if (typeof nextValue === "number") onValueChange(nextValue);
        }}
      />
    </div>
  );
}
