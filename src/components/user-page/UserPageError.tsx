"use client";

import { Button } from "@/components/ui/button";

interface UserPageErrorProps {
  error: Error & { digest?: string };
  retry: () => void;
}

export function UserPageError({ error, retry }: UserPageErrorProps) {
  return (
    <main
      className="safe-area-page grid min-h-screen place-items-center px-4 py-8 sm:px-8 sm:py-12"
      style={{ background: "var(--background)", color: "var(--foreground)" }}
    >
      <section
        className="grid w-full max-w-xl gap-5 rounded-2xl border p-5 sm:p-8"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
        aria-labelledby="user-page-error-title"
      >
        <div className="grid gap-2">
          <p className="font-mono text-xs tracking-widest text-[var(--text-secondary)] uppercase">
            commiTune · contribuições do GitHub
          </p>
          <h1 id="user-page-error-title" className="font-display text-3xl font-bold">
            Não foi possível carregar este perfil
          </h1>
          <p className="text-sm leading-6 text-[var(--text-secondary)]">
            O GitHub pode estar temporariamente indisponível ou o limite de consultas pode ter sido
            atingido. Tente novamente em instantes.
          </p>
          {error.digest ? (
            <p className="font-mono text-xs text-[var(--text-secondary)]">
              Referência do erro: {error.digest}
            </p>
          ) : null}
        </div>
        <Button type="button" onClick={retry} className="w-full sm:w-fit">
          Tentar de novo
        </Button>
      </section>
    </main>
  );
}
