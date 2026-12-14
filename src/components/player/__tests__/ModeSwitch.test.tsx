import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ModeSwitch } from "../ModeSwitch";

afterEach(cleanup);

describe("ModeSwitch", () => {
  it("shows help for the selected mode and reports mode selection", () => {
    const onModeChange = vi.fn();
    render(<ModeSwitch mode="roll" onModeChange={onModeChange} />);

    expect(screen.getByText(/Cada semana vira um acorde/)).toBeInTheDocument();
    const dayMode = screen.getByRole("button", { name: "Dia a dia" });
    dayMode.focus();
    fireEvent.click(dayMode);

    expect(onModeChange).toHaveBeenCalledWith("day");
  });
});
