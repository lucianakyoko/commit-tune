import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DEFAULT_CONFIG } from "@/lib/config";
import { SoundControls } from "../SoundControls";

afterEach(cleanup);

describe("SoundControls", () => {
  it("provides labelled keyboard-operable sliders", () => {
    const onChange = vi.fn();
    render(<SoundControls config={DEFAULT_CONFIG} onChange={onChange} />);
    const bpmSlider = document.querySelector<HTMLInputElement>(
      'input[type="range"][aria-label="Andamento"]',
    );
    expect(bpmSlider).not.toBeNull();

    bpmSlider?.focus();
    if (bpmSlider) fireEvent.keyDown(bpmSlider, { key: "ArrowRight" });

    expect(onChange).toHaveBeenCalledWith("bpm", 121);
  });

  it("disables melodic selects in drum mode", () => {
    render(
      <SoundControls
        config={{ ...DEFAULT_CONFIG, mode: "drums" }}
        disabledMelodicControls
        onChange={vi.fn()}
      />,
    );

    for (const label of ["Escala", "Tom", "Registro", "Timbre"]) {
      const controlGroup = screen.getByRole("group", { name: label });
      expect(controlGroup).toHaveAttribute("aria-disabled", "true");
      expect(controlGroup.querySelector("fieldset")).toBeDisabled();
      expect(controlGroup.querySelector("fieldset")).toHaveAttribute("inert");
    }
    expect(screen.getByText(/indisponíveis no modo Bateria/)).toBeInTheDocument();
  });
});
