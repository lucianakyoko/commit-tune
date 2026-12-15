"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";

const USERNAME_PATTERN = /^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/;

export function TryAnotherUserForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedUsername = username.trim().toLowerCase();

    if (!USERNAME_PATTERN.test(normalizedUsername) || normalizedUsername.length > 39) {
      setError("Digite um nome de usuário válido do GitHub.");
      return;
    }

    router.push(`/u/${encodeURIComponent(normalizedUsername)}`);
  }

  return (
    <form className="grid gap-3" onSubmit={handleSubmit}>
      <label className="grid gap-2 text-sm font-medium" htmlFor="github-username">
        Nome de usuário do GitHub
        <input
          id="github-username"
          autoComplete="username"
          maxLength={39}
          pattern="[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?"
          required
          value={username}
          onChange={(event) => {
            setUsername(event.target.value);
            setError("");
          }}
          className="h-11 rounded-xl border bg-[var(--surface)] px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          style={{ borderColor: "var(--border)" }}
        />
      </label>
      {error ? (
        <p className="text-sm text-[var(--destructive)]" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" className="w-full sm:w-fit">
        Buscar perfil
      </Button>
    </form>
  );
}
