import { describe, expect, it } from "vitest";
import { DEFAULT_CONFIG, parseConfig } from "../config";

describe("URL configuration", () => {
  it("uses defaults when parameters are absent", () => {
    expect(parseConfig(new URLSearchParams())).toEqual(DEFAULT_CONFIG);
  });

  it("falls back for enum values and numbers outside their ranges", () => {
    const params = new URLSearchParams("m=play&s=chromatic&k=12&o=5&t=guitar&b=201&r=101&v=101");

    expect(parseConfig(params)).toEqual(DEFAULT_CONFIG);
  });

  it("falls back when parameter types or formats are invalid", () => {
    const params = new URLSearchParams("k=eleven&o=3.5&b=fast&r=&v=too-loud");

    expect(parseConfig(params)).toEqual(DEFAULT_CONFIG);
  });

  it("maps valid query parameters into the music configuration", () => {
    const params = new URLSearchParams("m=drums&s=blues&k=11&o=4&t=chip&b=200&r=0&v=36");

    expect(parseConfig(params)).toEqual({
      mode: "drums",
      scale: "blues",
      root: 11,
      octave: 4,
      timbre: "chip",
      bpm: 200,
      reverb: 0,
      volume: 36,
      loop: false,
    });
  });
});
