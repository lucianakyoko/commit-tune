import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { Grid, Step } from "@/lib/music/types";
import { Transport } from "../Transport";

const grid: Grid = {
  username: "exemplo",
  from: "2025-03-02",
  to: "2025-03-22",
  total: 0,
  cols: 3,
  cells: Array.from({ length: 21 }, (_, index) => ({
    date: `2025-03-${String(index + 2).padStart(2, "0")}`,
    count: 0,
    level: 0,
    weekday: (index % 7) as 0 | 1 | 2 | 3 | 4 | 5 | 6,
  })),
};

const step: Step = { index: 1, col: 1, cellIndexes: [7], events: [] };

describe("Transport", () => {
  it("shows the current week and date and forwards transport actions", () => {
    const onTogglePlayback = vi.fn();
    const onLoopChange = vi.fn();

    render(
      <Transport
        grid={grid}
        playing
        loading={false}
        loop
        currentStep={step}
        statusMessage="Reproduzindo"
        onTogglePlayback={onTogglePlayback}
        onLoopChange={onLoopChange}
      />,
    );

    expect(screen.getByRole("status")).toHaveTextContent("Semana 2 de 3 · 09/03/2025");
    fireEvent.click(screen.getByRole("button", { name: "Parar" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Repetir" }));

    expect(onTogglePlayback).toHaveBeenCalledOnce();
    expect(onLoopChange).toHaveBeenCalledWith(false);
  });
});
