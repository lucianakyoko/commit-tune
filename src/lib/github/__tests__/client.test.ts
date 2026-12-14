import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { githubGraphQL } from "../client";
import { GithubNotFoundError, GithubRateLimitedError, GithubUpstreamError } from "../errors";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/env", () => ({ getGithubToken: () => "test-token" }));

describe("githubGraphQL", () => {
  const query = "query Test { viewer { login } }";
  const variables = { username: "torvalds" };
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns data and sends an authenticated GraphQL request", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ data: { viewer: { login: "octocat" } } }), { status: 200 }),
    );

    await expect(githubGraphQL<{ viewer: { login: string } }>(query, variables)).resolves.toEqual({
      viewer: { login: "octocat" },
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.github.com/graphql",
      expect.objectContaining({
        method: "POST",
        headers: {
          Authorization: "Bearer test-token",
          "Content-Type": "application/json",
          "User-Agent": "commitune",
        },
        body: JSON.stringify({ query, variables }),
      }),
    );
  });

  it("maps HTTP 401 to an upstream error", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 401 }));

    await expect(githubGraphQL(query, variables)).rejects.toMatchObject({
      name: GithubUpstreamError.name,
      status: 401,
    });
  });

  it.each([403, 429])("maps HTTP %i to a rate-limit error", async (status) => {
    fetchMock.mockResolvedValue(new Response(null, { status }));

    await expect(githubGraphQL(query, variables)).rejects.toBeInstanceOf(GithubRateLimitedError);
  });

  it("maps HTTP 502 to an upstream error", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 502 }));

    await expect(githubGraphQL(query, variables)).rejects.toMatchObject({
      name: GithubUpstreamError.name,
      status: 502,
    });
  });

  it("turns GraphQL errors into an upstream error", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ errors: [{ message: "Could not resolve user" }] }), {
        status: 200,
      }),
    );

    await expect(githubGraphQL(query, variables)).rejects.toThrow(
      "The GitHub GraphQL query failed: Could not resolve user",
    );
  });

  it("throws a not-found error when the requested user is null", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ data: { user: null } }), { status: 200 }),
    );

    await expect(githubGraphQL(query, variables)).rejects.toBeInstanceOf(GithubNotFoundError);
  });
});
