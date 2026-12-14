import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AudioUnlockButton } from "../AudioUnlockButton";
import { loadAudioEngine } from "@/lib/audio/engine";

vi.mock("@/lib/audio/engine", () => ({
  loadAudioEngine: vi.fn(),
}));

describe("AudioUnlockButton", () => {
  const engine = {
    init: vi.fn(),
    play: vi.fn(),
    update: vi.fn(),
    previewNote: vi.fn(),
    setTimbre: vi.fn(),
    previewDrum: vi.fn(),
    getAudioTime: vi.fn(() => 0),
    isPlaying: vi.fn(() => false),
    setSequence: vi.fn(),
    stop: vi.fn(),
    renderOffline: vi.fn(),
    dispose: vi.fn(),
  };

  beforeEach(() => {
    vi.mocked(loadAudioEngine).mockReset();
    engine.init.mockReset();
    vi.mocked(loadAudioEngine).mockResolvedValue(engine);
  });

  it("does not load Tone until the user activates audio", async () => {
    render(<AudioUnlockButton />);

    expect(loadAudioEngine).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Ativar áudio" }));

    await waitFor(() => expect(engine.init).toHaveBeenCalledOnce());
    expect(loadAudioEngine).toHaveBeenCalledOnce();
    expect(screen.getByRole("status")).toHaveTextContent("Áudio pronto para tocar.");
  });
});
