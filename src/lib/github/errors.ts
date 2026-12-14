export class GithubNotFoundError extends Error {
  constructor(message = "The requested GitHub user was not found.") {
    super(message);
    this.name = "GithubNotFoundError";
  }
}

export class GithubRateLimitedError extends Error {
  constructor(readonly status: 403 | 429) {
    super("The GitHub API rate limit has been reached.");
    this.name = "GithubRateLimitedError";
  }
}

export class GithubUpstreamError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "GithubUpstreamError";
  }
}
