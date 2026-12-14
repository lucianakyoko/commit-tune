import { describe, expect, it, vi } from "vitest";

import type { DrumPiece } from "@/lib/music/types";
import { createDrumKit } from "../drums";

type ToneModule = typeof import("tone");

class FakeNode {
  triggerAttackRelease = vi.fn();
  triggerAttack = vi.fn();
  toDestination = vi.fn(() => this);
  connect = vi.fn(() => this);
  dispose = vi.fn();

  constructor(...args: unknown[]) {
    void args;
  }
}

function makeTone() {
  const nodes: FakeNode[] = [];
  const register = (Base: typeof FakeNode) =>
    class extends Base {
      constructor(...args: unknown[]) {
        super(...args);
        nodes.push(this);
      }
    };
  const tone = {
    MembraneSynth: register(FakeNode),
    NoiseSynth: register(FakeNode),
    MetalSynth: register(FakeNode),
    Filter: register(FakeNode),
    Synth: register(FakeNode),
    now: () => 0,
  } as unknown as ToneModule;

  return { tone, nodes };
}

describe("createDrumKit", () => {
  it("plays each drum piece and disposes every synth and filter", () => {
    const { tone, nodes } = makeTone();
    const kit = createDrumKit(tone);
    const pieces: DrumPiece[] = ["cowbell", "clap", "crash", "tom", "hat", "snare", "kick"];

    pieces.forEach((piece) => kit.play(piece, 1, 0.7));

    expect(nodes.some((node) => node.triggerAttack.mock.calls.length > 0)).toBe(true);
    expect(nodes.some((node) => node.triggerAttackRelease.mock.calls.length > 0)).toBe(true);
    kit.dispose();
    expect(nodes.every((node) => node.dispose.mock.calls.length === 1)).toBe(true);
  });

  it("clamps velocity to the supported range", () => {
    const { tone, nodes } = makeTone();
    const kit = createDrumKit(tone);

    kit.play("kick", 2, 5);

    expect(nodes.at(-1)?.triggerAttackRelease).toHaveBeenCalledWith("C2", 0.42, 2, 1);
    kit.dispose();
  });
});
