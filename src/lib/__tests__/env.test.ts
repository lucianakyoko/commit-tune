import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

describe("environment variables", () => {
  beforeEach(() => {
    delete process.env.GITHUB_TOKEN;
    vi.resetModules();
  });

  it("can load without a GitHub token", async () => {
    const { env } = await import("../env");

    expect(env.GITHUB_TOKEN).toBeUndefined();
  });

  it("reports a clear error when GitHub data is requested without a token", async () => {
    const { getGithubToken } = await import("../env");

    expect(() => getGithubToken()).toThrow(
      "GITHUB_TOKEN is required to fetch GitHub data. Add it to .env.local; see .env.example.",
    );
  });
});
