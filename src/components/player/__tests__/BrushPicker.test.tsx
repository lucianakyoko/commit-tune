import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { BrushPicker } from "../BrushPicker";

afterEach(cleanup);

describe("BrushPicker", () => {
  it("exposes intensity levels as a labelled radio group", () => {
    const onValueChange = vi.fn();
    render(<BrushPicker value={3} onValueChange={onValueChange} />);

    expect(screen.getByRole("radiogroup", { name: "Pincel" })).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(5);
    expect(screen.getByRole("radio", { name: "Intensidade 3" })).toHaveAttribute(
      "aria-checked",
      "true",
    );

    fireEvent.click(screen.getByRole("radio", { name: "Intensidade 2" }));
    expect(onValueChange).toHaveBeenCalledWith(2);
  });
});
