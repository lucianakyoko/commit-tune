import "server-only";

import { getGithubToken } from "@/lib/env";

import { GithubNotFoundError, GithubRateLimitedError, GithubUpstreamError } from "./errors";

const GITHUB_GRAPHQL_URL = "https://api.github.com/graphql";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function githubGraphQL<T>(query: string, variables: object): Promise<T> {
  let response: Response;
  const token = getGithubToken();

  try {
    response = await fetch(GITHUB_GRAPHQL_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "commitune",
      },
      body: JSON.stringify({ query, variables }),
    });
  } catch {
    throw new GithubUpstreamError("Could not reach the GitHub GraphQL API.");
  }

  if (!response.ok) {
    if (response.status === 403 || response.status === 429) {
      throw new GithubRateLimitedError(response.status);
    }

    throw new GithubUpstreamError(
      `The GitHub GraphQL API returned HTTP ${response.status}.`,
      response.status,
    );
  }

  let body: unknown;

  try {
    body = await response.json();
  } catch {
    throw new GithubUpstreamError("The GitHub GraphQL API returned invalid JSON.", response.status);
  }

  if (!isRecord(body)) {
    throw new GithubUpstreamError("The GitHub GraphQL API returned an invalid response.");
  }

  if (Array.isArray(body.errors) && body.errors.length > 0) {
    const details = body.errors
      .map((error) => (isRecord(error) && typeof error.message === "string" ? error.message : ""))
      .filter(Boolean)
      .join("; ");
    throw new GithubUpstreamError(`The GitHub GraphQL query failed: ${details}`);
  }

  if (!("data" in body) || body.data === undefined || body.data === null) {
    throw new GithubUpstreamError("The GitHub GraphQL API response did not include data.");
  }

  if (isRecord(body.data) && "user" in body.data && body.data.user === null) {
    throw new GithubNotFoundError();
  }

  return body.data as T;
}
