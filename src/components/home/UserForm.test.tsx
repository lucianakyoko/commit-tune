import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { UserForm } from "./UserForm";

const { pushRoute } = vi.hoisted(() => ({ pushRoute: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: pushRoute }) }));

describe("formulário inicial", () => {
  beforeEach(() => pushRoute.mockReset());
  afterEach(cleanup);

  it("normaliza o usuário e navega até o player", () => {
    render(<UserForm />);

    const input = screen.getByRole("textbox", { name: "Nome de usuário do GitHub" });
    fireEvent.change(input, { target: { value: "  Torvalds  " } });
    fireEvent.submit(input.closest("form")!);

    expect(pushRoute).toHaveBeenCalledWith("/u/torvalds");
  });

  it("mostra uma mensagem para um nome inválido", () => {
    render(<UserForm />);

    const input = screen.getByRole("textbox", { name: "Nome de usuário do GitHub" });
    fireEvent.change(input, { target: { value: "nome inválido!" } });
    fireEvent.submit(input.closest("form")!);

    expect(screen.getByRole("alert")).toHaveTextContent("Digite um nome de usuário válido");
    expect(pushRoute).not.toHaveBeenCalled();
  });
});
