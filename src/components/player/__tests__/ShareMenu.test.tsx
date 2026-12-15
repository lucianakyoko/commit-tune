import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { referenceConfig } from "@/lib/music/__tests__/__fixtures__/referenceGrid";
import type { Sequence } from "@/lib/music/types";
import { ShareMenu } from "../ShareMenu";

const { toastError, toastSuccess } = vi.hoisted(() => ({
  toastError: vi.fn(),
  toastSuccess: vi.fn(),
}));

vi.mock("sonner", () => ({
  toast: { error: toastError, success: toastSuccess },
}));

const sequence: Sequence = {
  stepBeats: 0.5,
  steps: [
    {
      index: 0,
      col: 0,
      cellIndexes: [0],
      events: [{ kind: "note", midi: 60, velocity: 0.7, durationSteps: 1 }],
    },
  ],
};

describe("menu de compartilhar", () => {
  let writeText: ReturnType<typeof vi.fn>;
  let createObjectUrl: ReturnType<typeof vi.fn>;
  let downloadedFileName: string;

  beforeEach(() => {
    vi.clearAllMocks();
    writeText = vi.fn().mockResolvedValue(undefined);
    createObjectUrl = vi.fn().mockReturnValue("blob:commiTune-midi");
    downloadedFileName = "";
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: createObjectUrl,
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: vi.fn(),
    });
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      downloadedFileName = this.download;
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  function openMenu() {
    render(<ShareMenu sequence={sequence} config={referenceConfig} username="Octo Cat" />);
    fireEvent.click(screen.getByText("Compartilhar"));
  }

  it("copia o endereço atual e avisa que o link foi copiado", async () => {
    openMenu();
    fireEvent.click(screen.getByRole("button", { name: "Copiar link" }));

    await waitFor(() => expect(toastSuccess).toHaveBeenCalledWith("Link copiado"));
    expect(writeText).toHaveBeenCalledWith(window.location.href);
  });

  it("mostra o link selecionado para cópia manual se o clipboard recusar", async () => {
    writeText.mockRejectedValue(new Error("Permission denied"));
    openMenu();
    fireEvent.click(screen.getByRole("button", { name: "Copiar link" }));

    const fallbackInput = await screen.findByRole("textbox", {
      name: "Link para copiar manualmente",
    });
    expect(fallbackInput).toHaveValue(window.location.href);
    expect(fallbackInput).toHaveFocus();
    expect(toastError).toHaveBeenCalledWith(
      "A cópia automática foi recusada. Copie o link selecionado.",
    );
  });

  it("baixa a sequência como MIDI e avisa que o arquivo foi baixado", () => {
    openMenu();
    fireEvent.click(screen.getByRole("button", { name: "Baixar MIDI" }));

    expect(createObjectUrl).toHaveBeenCalledWith(expect.objectContaining({ type: "audio/midi" }));
    expect(downloadedFileName).toBe("commiTune-Octo-Cat.mid");
    expect(toastSuccess).toHaveBeenCalledWith("Arquivo baixado");
  });
});
