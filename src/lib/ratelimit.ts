import "server-only";

import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { headers } from "next/headers";

import { env } from "./env";

const REQUESTS_PER_MINUTE = 30;
const WINDOW = "1 m";

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
  disabled?: boolean;
}

export interface RateLimiter {
  limit(identifier: string): Promise<RateLimitResult>;
}

export class RateLimitExceededError extends Error {
  constructor(readonly reset: number) {
    super("The request rate limit has been reached.");
    this.name = "RateLimitExceededError";
  }
}

let rateLimiter: RateLimiter | null | undefined;
let hasWarnedAboutMissingConfiguration = false;

function getRateLimiter(): RateLimiter | null {
  if (rateLimiter !== undefined) return rateLimiter;

  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token } = env;

  if (!url || !token) {
    if (process.env.NODE_ENV === "development" && !hasWarnedAboutMissingConfiguration) {
      console.warn(
        "Upstash rate limiting is disabled because UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are not configured.",
      );
      hasWarnedAboutMissingConfiguration = true;
    }

    if (process.env.NODE_ENV === "production") {
      throw new Error("Upstash credentials are required to enable rate limiting in production.");
    }

    rateLimiter = null;
    return rateLimiter;
  }

  rateLimiter = new Ratelimit({
    redis: new Redis({ url, token }),
    limiter: Ratelimit.slidingWindow(REQUESTS_PER_MINUTE, WINDOW),
    prefix: "commitune:ratelimit",
  });

  return rateLimiter;
}

/** Checks one IP against the configured sliding-window limiter. */
export async function checkRateLimit(
  ip: string,
  limiter: RateLimiter | null = getRateLimiter(),
): Promise<RateLimitResult> {
  if (!limiter) {
    return {
      success: true,
      limit: REQUESTS_PER_MINUTE,
      remaining: REQUESTS_PER_MINUTE,
      reset: Date.now() + 60_000,
      disabled: true,
    };
  }

  return limiter.limit(ip);
}

/** Reads the request IP in a Server Component or Route Handler and applies the limit. */
export async function checkRequestRateLimit(
  limiter?: RateLimiter | null,
): Promise<RateLimitResult> {
  const requestHeaders = await headers();
  const forwardedFor = requestHeaders.get("x-forwarded-for");
  const ip = forwardedFor?.split(",")[0]?.trim() || requestHeaders.get("x-real-ip") || "unknown";

  return limiter === undefined ? checkRateLimit(ip) : checkRateLimit(ip, limiter);
}
