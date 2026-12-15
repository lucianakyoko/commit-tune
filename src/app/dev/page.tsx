import { Suspense } from "react";
import { PlayerClient } from "@/components/player/PlayerClient";
import { generateSampleGrid } from "@/lib/music/sampleGrid";

const sampleGrid = generateSampleGrid("sinfonia");

export default function DevPage() {
  return (
    <main
      className="min-h-screen px-4 py-8 sm:px-8 sm:py-12"
      style={{ background: "var(--background)", color: "var(--foreground)" }}
    >
      <div className="mx-auto grid w-full max-w-5xl gap-7">
        <header className="grid gap-2">
          <p className="font-mono text-xs tracking-[0.12em] text-[var(--text-secondary)] uppercase">
            commiTune · ambiente de desenvolvimento
          </p>
          <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Sinfonia de commits
          </h1>
          <p className="max-w-2xl text-[var(--text-secondary)]">
            Cada quadradinho do gráfico vira som. Esta grade simulada acompanha o protótipo do
            player.
          </p>
        </header>

        <Suspense
          fallback={
            <div className="py-8 text-center text-[var(--text-secondary)]">
              Carregando player...
            </div>
          }
        >
          <PlayerClient grid={sampleGrid} />
        </Suspense>
      </div>
    </main>
  );
}
