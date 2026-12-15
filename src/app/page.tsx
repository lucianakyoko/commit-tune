import { Suspense } from "react";
import Link from "next/link";

import { PlayerClient } from "@/components/player/PlayerClient";
import { UserForm } from "@/components/home/UserForm";
import { generateSampleGrid } from "@/lib/music/sampleGrid";

const sampleGrid = generateSampleGrid("sinfonia");

export default function HomePage() {
  return (
    <main
      className="safe-area-page min-h-screen px-4 py-8 sm:px-8 sm:py-12"
      style={{ background: "var(--background)", color: "var(--foreground)" }}
    >
      <div className="mx-auto grid w-full max-w-5xl gap-7">
        <header
          className="grid gap-3 rounded-2xl border p-5 sm:p-8"
          style={{ borderColor: "var(--border)" }}
        >
          <p className="font-mono text-xs tracking-[0.12em] text-[var(--text-secondary)] uppercase">
            commiTune · sua atividade em música
          </p>
          <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Sinfonia de Commits
          </h1>
          <p className="max-w-2xl leading-7 text-[var(--text-secondary)]">
            Cada quadradinho do gráfico de contribuições vira som. Escolha como a grade é lida,
            ajuste a escala e o andamento, e toque.
          </p>
          <UserForm />
        </header>

        <section className="grid min-w-0 gap-3" aria-labelledby="sample-title">
          <div className="grid gap-1">
            <h2 id="sample-title" className="font-display text-xl font-semibold">
              Experimente com uma grade de exemplo
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Toque para ouvir uma sequência simulada. Você pode mudar o modo e os controles de som.
            </p>
          </div>
          <Suspense
            fallback={
              <div className="rounded-2xl border p-8 text-center text-[var(--text-secondary)]">
                Carregando o exemplo…
              </div>
            }
          >
            <PlayerClient grid={sampleGrid} />
          </Suspense>
        </section>

        <footer
          className="flex justify-end border-t pt-4 text-sm"
          style={{ borderColor: "var(--border)" }}
        >
          <Link className="text-[var(--text-secondary)] underline underline-offset-4" href="/sobre">
            Sobre o commiTune
          </Link>
        </footer>
      </div>
    </main>
  );
}
