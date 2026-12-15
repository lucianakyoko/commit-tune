export default function UserPageLoading() {
  return (
    <main
      className="safe-area-page min-h-screen px-4 py-8 sm:px-8 sm:py-12"
      style={{ background: "var(--background)", color: "var(--foreground)" }}
    >
      <div className="mx-auto grid w-full max-w-5xl gap-7" aria-live="polite" aria-busy="true">
        <p className="text-text-secondary font-mono text-sm">Carregando contribuições do GitHub…</p>
      </div>
    </main>
  );
}
