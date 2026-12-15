import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import type { Grid } from "@/lib/music/types";

import { githubGraphQL } from "./client";
import { contributionsQuery } from "./query";
import { contributionsResponseSchema } from "./schema";
import { toGrid } from "./toGrid";
import { usernameSchema } from "./username";

/** Fetches and caches a user's contribution grid under a normalized username. */
export async function fetchGrid(username: string): Promise<Grid> {
  const normalizedUsername = usernameSchema.parse(username);
  const today = new Date().toISOString().slice(0, 10);
  return fetchGridCached(normalizedUsername, today);
}

async function fetchGridCached(username: string, today: string): Promise<Grid> {
  "use cache";

  cacheLife("hours");
  cacheTag(`gh:${username}`);

  // Next keeps serving the last successful stale entry if background revalidation fails.
  const response = await githubGraphQL<unknown>(contributionsQuery, { username });
  return toGrid(contributionsResponseSchema.parse(response), today);
}
