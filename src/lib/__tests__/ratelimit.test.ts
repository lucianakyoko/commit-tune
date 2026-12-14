import { beforeEach, describe, expect, it, vi } from "vitest";

import { headers } from "next/headers";

import { checkRateLimit, checkRequestRateLimit, type RateLimiter } from "../ratelimit";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: vi.fn() }));

function createFakeLimiter(maxRequests: number, windowMs: number): RateLimiter {
  const requestsByIp = new Map<string, number[]>();

  return {
    async limit(ip) {
      const now = Date.now();
      const activeRequests = (requestsByIp.get(ip) ?? []).filter(
        (timestamp) => timestamp > now - windowMs,
      );
      const success = activeRequests.length < maxRequests;

      if (success) activeRequests.push(now);
      requestsByIp.set(ip, activeRequests);

      return {
        success,
        limit: maxRequests,
        remaining: Math.max(0, maxRequests - activeRequests.length),
        reset: (activeRequests[0] ?? now) + windowMs,
      };
    },
  };
}

describe("checkRateLimit", () => {
  beforeEach(() => {
    vi.mocked(headers).mockResolvedValue(new Headers());
  });

  it("allows the first 30 requests and rejects the 31st request for one IP", async () => {
    const limiter = createFakeLimiter(30, 60_000);
    const results = await Promise.all(
      Array.from({ length: 31 }, () => checkRateLimit("203.0.113.10", limiter)),
    );

    expect(results.slice(0, 30).every((result) => result.success)).toBe(true);
    expect(results[30]?.success).toBe(false);
  });

  it("reads the first IP from x-forwarded-for in a request", async () => {
    vi.mocked(headers).mockResolvedValue(
      new Headers({ "x-forwarded-for": "203.0.113.10, 198.51.100.7" }),
    );
    const limiter = {
      limit: vi.fn().mockResolvedValue({ success: true, limit: 30, remaining: 29, reset: 1 }),
    };

    await expect(checkRequestRateLimit(limiter)).resolves.toMatchObject({ success: true });
    expect(limiter.limit).toHaveBeenCalledWith("203.0.113.10");
  });

  it("falls back to x-real-ip when x-forwarded-for is absent", async () => {
    vi.mocked(headers).mockResolvedValue(new Headers({ "x-real-ip": "198.51.100.9" }));
    const limiter = {
      limit: vi.fn().mockResolvedValue({ success: true, limit: 30, remaining: 29, reset: 1 }),
    };

    await checkRequestRateLimit(limiter);

    expect(limiter.limit).toHaveBeenCalledWith("198.51.100.9");
  });
});
