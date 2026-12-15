import Link from "next/link";

import { TryAnotherUserForm } from "@/components/user-page/TryAnotherUserForm";

export function UserNotFound() {
  return (
    <main
      className="safe-area-page min-h-screen px-4 py-8 sm:px-8 sm:py-12"
      style={{ background: "var(--background)", color: "var(--foreground)" }}
    >
      <section
        className="mx-auto grid w-full max-w-xl gap-5 rounded-2xl border p-5 sm:p-8"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
        aria-labelledby="user-not-found-title"
      >
        <div className="grid gap-2">
          <p className="font-mono text-xs tracking-widest text-[var(--text-secondary)] uppercase">
            commiTune · perfil do GitHub
          </p>
          <h1 id="user-not-found-title" className="font-display text-3xl font-bold">
            Perfil não encontrado
          </h1>
          <p className="text-sm leading-6 text-[var(--text-secondary)]">
            Não encontramos esse usuário. Confira a grafia ou tente buscar outro perfil do GitHub.
          </p>
        </div>

        <TryAnotherUserForm />

        <Link className="text-sm underline underline-offset-4" href="/">
          Voltar para o início
        </Link>
      </section>
    </main>
  );
}
