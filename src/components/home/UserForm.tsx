"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { usernameSchema } from "@/lib/github/username";

export function UserForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = usernameSchema.safeParse(username);

    if (!result.success) {
      setError("Digite um nome de usuário válido do GitHub.");
      return;
    }

    router.push(`/u/${encodeURIComponent(result.data)}`);
  }

  return (
    <form className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]" onSubmit={handleSubmit}>
      <div className="grid gap-2">
        <label className="text-sm font-medium" htmlFor="github-username">
          Nome de usuário do GitHub
        </label>
        <input
          id="github-username"
          autoComplete="username"
          maxLength={39}
          required
          value={username}
          onChange={(event) => {
            setUsername(event.target.value);
            setError("");
          }}
          placeholder="Ex.: torvalds"
          className="h-11 rounded-xl border bg-[var(--surface)] px-3 text-sm outline-none placeholder:text-[var(--text-secondary)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          style={{ borderColor: "var(--border)" }}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "username-error" : undefined}
        />
        {error ? (
          <p id="username-error" className="text-sm text-[var(--destructive)]" role="alert">
            {error}
          </p>
        ) : null}
      </div>
      <Button type="submit" className="h-11 self-end px-5">
        Criar minha música
      </Button>
    </form>
  );
}
