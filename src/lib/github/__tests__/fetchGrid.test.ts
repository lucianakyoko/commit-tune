import { beforeEach, describe, expect, it, vi } from "vitest";

import { cacheLife, cacheTag } from "next/cache";
import fixture from "./__fixtures__/contributions.json";
import { fetchGrid } from "../fetchGrid";
import { githubGraphQL } from "../client";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
}));
vi.mock("../client", () => ({
  githubGraphQL: vi.fn(),
}));

describe("fetchGrid", () => {
  beforeEach(() => {
    vi.mocked(githubGraphQL).mockReset();
    vi.mocked(githubGraphQL).mockResolvedValue(fixture.data);
    vi.mocked(cacheLife).mockReset();
    vi.mocked(cacheTag).mockReset();
  });

  it("normalizes usernames before calling the GraphQL client", async () => {
    const grid = await fetchGrid("  Torvalds ");

    expect(grid.username).toBe("sample-user");
    expect(githubGraphQL).toHaveBeenCalledWith(expect.any(String), { username: "torvalds" });
    expect(cacheLife).toHaveBeenCalledWith("hours");
    expect(cacheTag).toHaveBeenCalledWith("gh:torvalds");
  });

  it("rejects invalid usernames before making a request", async () => {
    await expect(fetchGrid("-invalid")).rejects.toThrow();

    expect(githubGraphQL).not.toHaveBeenCalled();
  });

  it("propagates an upstream error when no cached value is available", async () => {
    vi.mocked(githubGraphQL).mockRejectedValue(new Error("GitHub unavailable"));

    await expect(fetchGrid("torvalds")).rejects.toThrow("GitHub unavailable");
  });
});
