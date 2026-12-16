import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { GithubNotFoundError } from "@/lib/github/errors";
import { fetchGrid } from "@/lib/github/fetchGrid";
import { usernameSchema } from "@/lib/github/username";

export const alt = "Prévia das contribuições do GitHub no commiTune";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const LEVEL_COLORS = ["#1d2923", "#1f4a31", "#2d7a4b", "#3fb26b", "#7ee2a0"];

interface OpenGraphImageProps {
  params: Promise<{ username: string }>;
}

export default async function OpenGraphImage({ params }: OpenGraphImageProps) {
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

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 68,
        background: "#101915",
        color: "#f2f6f3",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div
          style={{
            display: "flex",
            color: "#7ee2a0",
            fontSize: 22,
            letterSpacing: 4,
            textTransform: "uppercase",
          }}
        >
          Sinfonia de Commits · commiTune
        </div>
        <div style={{ display: "flex", fontSize: 62, fontWeight: 700, lineHeight: 1.05 }}>
          {displayName}
        </div>
        <div style={{ display: "flex", color: "#aabbb0", fontSize: 27 }}>
          @{grid.username} · {grid.total.toLocaleString("pt-BR")} contribuições no último ano
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
        {Array.from({ length: grid.cols }, (_, column) => (
          <div key={column} style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            {grid.cells.slice(column * 7, column * 7 + 7).map((day, row) => (
              <div
                key={day?.date ?? `future-${column}-${row}`}
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 3,
                  background: LEVEL_COLORS[day?.level ?? 0],
                }}
              />
            ))}
          </div>
        ))}
      </div>

      <div
        style={{ display: "flex", alignItems: "center", gap: 10, color: "#aabbb0", fontSize: 20 }}
      >
        Cada quadradinho vira uma nota. Abra o link e ouça a partitura.
      </div>
    </div>,
    { ...size },
  );
}
