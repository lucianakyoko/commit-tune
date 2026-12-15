import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { AudioEngine } from "@/lib/audio/engine";
import type { Day, Grid } from "@/lib/music/types";
import { PlayerClient } from "@/components/player/PlayerClient";
import { UserNotFound } from "./UserNotFound";
import { UserPageError } from "./UserPageError";

const { loadAudioEngine, pushRoute } = vi.hoisted(() => ({
  loadAudioEngine: vi.fn(),
  pushRoute: vi.fn(),
}));

vi.mock("@/lib/audio/engine", () => ({ loadAudioEngine }));
vi.mock("nuqs", () => ({
  useQueryStates: () => [
    { m: "roll", s: "pentMaj", k: 0, o: 3, t: "marimba", b: 120, r: 25 },
    vi.fn(),
  ],
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: pushRoute }) }));
vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: string }) => (
    <a href={href}>{children}</a>
  ),
}));

const audioEngine = {
  init: vi.fn().mockResolvedValue(undefined),
  play: vi.fn(),
  update: vi.fn(),
  previewNote: vi.fn(),
  setTimbre: vi.fn(),
  previewDrum: vi.fn(),
  getAudioTime: vi.fn().mockReturnValue(0),
  isPlaying: vi.fn().mockReturnValue(true),
  setSequence: vi.fn(),
  stop: vi.fn(),
  renderOffline: vi.fn(),
  dispose: vi.fn(),
} as unknown as AudioEngine;

const emptyGrid: Grid = {
  username: "sem-commits",
  from: "2025-01-05",
  to: "2025-01-11",
  total: 0,
  cols: 1,
  cells: Array.from({ length: 7 }, (_, weekday) => ({
    date: `2025-01-${String(5 + weekday).padStart(2, "0")}`,
    count: 0,
    level: 0,
    weekday: weekday as Day["weekday"],
  })),
};

describe("estados da página do usuário", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    pushRoute.mockReset();
    loadAudioEngine.mockResolvedValue(audioEngine);
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    vi.stubGlobal(
      "requestAnimationFrame",
      vi.fn(() => 1),
    );
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("mostra a busca de outro usuário no estado não encontrado", () => {
    render(<UserNotFound />);

    expect(screen.getByRole("heading", { name: "Perfil não encontrado" })).toBeInTheDocument();
    const usernameField = screen.getByRole("textbox", { name: "Nome de usuário do GitHub" });
    expect(usernameField).toBeRequired();
    expect(screen.getByRole("button", { name: "Buscar perfil" })).toBeInTheDocument();

    fireEvent.change(usernameField, { target: { value: "Torvalds" } });
    fireEvent.submit(usernameField.closest("form")!);

    expect(pushRoute).toHaveBeenCalledWith("/u/torvalds");
  });

  it("oferece nova tentativa quando o GitHub ou o limite falha", () => {
    const retry = vi.fn();
    render(<UserPageError error={new Error("GitHub indisponível")} retry={retry} />);

    fireEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));

    expect(screen.getByText(/GitHub pode estar temporariamente indisponível/)).toBeInTheDocument();
    expect(retry).toHaveBeenCalledOnce();
  });

  it("mantém o player tocável e informa quando o perfil está vazio", async () => {
    render(<PlayerClient grid={emptyGrid} />);

    expect(screen.getByText(/@sem-commits não tem contribuições públicas/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Tocar" }));

    await waitFor(() => expect(screen.getByRole("button", { name: "Parar" })).toBeInTheDocument());
    expect(audioEngine.play).toHaveBeenCalledOnce();
  });
});
