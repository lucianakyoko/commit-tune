import "server-only";
import { z } from "zod";

const optionalString = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.string().trim().min(1).optional(),
);

const optionalUrl = z.preprocess((value) => (value === "" ? undefined : value), z.url().optional());

const envSchema = z.object({
  GITHUB_TOKEN: optionalString,
  NEXT_PUBLIC_SITE_URL: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.url().default("http://localhost:3000"),
  ),
  UPSTASH_REDIS_REST_URL: optionalUrl,
  UPSTASH_REDIS_REST_TOKEN: optionalString,
});

export const env = envSchema.parse(process.env);

const requiredGithubTokenSchema = z.string().trim().min(1);

export function getGithubToken(): string {
  const result = requiredGithubTokenSchema.safeParse(process.env.GITHUB_TOKEN);

  if (!result.success) {
    throw new Error(
      "GITHUB_TOKEN is required to fetch GitHub data. Add it to .env.local; see .env.example.",
    );
  }

  return result.data;
}
