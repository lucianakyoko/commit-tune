import Image from "next/image";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";

import { PlayerClient } from "@/components/player/PlayerClient";
import { GithubNotFoundError } from "@/lib/github/errors";
import { fetchGrid } from "@/lib/github/fetchGrid";
import { usernameSchema } from "@/lib/github/username";
import { checkRequestRateLimit, RateLimitExceededError } from "@/lib/ratelimit";

interface UserPageProps {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: UserPageProps): Promise<Metadata> {
  const { username: rawUsername } = await params;
  const usernameResult = usernameSchema.safeParse(rawUsername);

  if (!usernameResult.success) notFound();

  await connection();

  let grid;
  try {
    grid = await fetchGrid(usernameResult.data);
  } catch (error) {
    if (error instanceof GithubNotFoundError) notFound();
    throw error;
  }

  const displayName = grid.name ?? grid.username;
  const title = `${displayName} (@${grid.username}) · commiTune`;
  const description =
    `Ouça as ${grid.total.toLocaleString("pt-BR")} contribuições públicas de ` +
    `@${grid.username} como música no commiTune.`;
  const imageUrl = `/u/${encodeURIComponent(grid.username)}/opengraph-image`;

  return {
    title,
    description,
    openGraph: {
      type: "website",
      title,
      description,
      images: [{ url: imageUrl, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function UserPage({ params }: UserPageProps) {
  const { username: rawUsername } = await params;
  const usernameResult = usernameSchema.safeParse(rawUsername);

  if (!usernameResult.success) notFound();

  await connection();
  const rateLimit = await checkRequestRateLimit();
  if (!rateLimit.success) throw new RateLimitExceededError(rateLimit.reset);

  let grid;
  try {
    grid = await fetchGrid(usernameResult.data);
  } catch (error) {
    if (error instanceof GithubNotFoundError) notFound();
    throw error;
  }

  const displayName = grid.name ?? grid.username;

  return (
    <main
      className="safe-area-page min-h-screen px-4 py-8 sm:px-8 sm:py-12"
      style={{ background: "var(--background)", color: "var(--foreground)" }}
    >
      <div className="mx-auto grid w-full max-w-5xl gap-7">
        <header className="flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center sm:p-6">
          {grid.avatarUrl ? (
            <Image
              src={grid.avatarUrl}
              alt=""
              width={64}
              height={64}
              className="size-16 rounded-full border object-cover"
              style={{ borderColor: "var(--border)" }}
              priority
            />
          ) : (
            <div
              aria-hidden="true"
              className="font-display grid size-16 shrink-0 place-items-center rounded-full border text-2xl font-semibold"
              style={{ background: "var(--surface)", borderColor: "var(--border)" }}
            >
              {displayName.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-text-secondary font-mono text-xs tracking-widest uppercase">
              commiTune · contribuições do GitHub
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              {displayName}
            </h1>
            <p className="text-text-secondary text-sm">@{grid.username}</p>
          </div>
          <div className="grid gap-1 sm:ml-auto sm:text-right">
            <span className="text-text-secondary font-mono text-xs tracking-widest uppercase">
              Último ano
            </span>
            <strong className="font-display text-2xl font-semibold">
              {grid.total.toLocaleString("pt-BR")}
            </strong>
            <span className="text-text-secondary text-sm">contribuições</span>
          </div>
        </header>

        <PlayerClient grid={grid} />
      </div>
    </main>
  );
}
