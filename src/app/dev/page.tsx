import { GridCanvas } from "@/components/player/GridCanvas";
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

        <section
          className="grid gap-4 rounded-2xl border p-4 sm:p-6"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}
          aria-label="Grade de contribuições"
        >
          <div className="grid gap-1">
            <h2 className="font-mono text-xs tracking-[0.1em] text-[var(--text-secondary)] uppercase">
              Exemplo simulado
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              53 semanas · da mais antiga à mais recente
            </p>
          </div>
          <GridCanvas grid={sampleGrid} mode="roll" />
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
            <span>Menos</span>
            {([0, 1, 2, 3, 4] as const).map((level) => (
              <span
                key={level}
                className="size-3 rounded-[3px]"
                style={{ background: `var(--l${level})` }}
                aria-label={`Nível ${level}`}
              />
            ))}
            <span>Mais</span>
          </div>
        </section>
      </div>
    </main>
  );
}
