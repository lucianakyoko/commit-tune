import { createElement } from "react";
import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

test("renders a React element in the jsdom test environment", () => {
  render(createElement("h1", null, "Vitest is ready"));

  expect(screen.getByRole("heading", { name: "Vitest is ready" })).toBeInTheDocument();
});
