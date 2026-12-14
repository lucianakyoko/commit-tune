interface EmptyProfileNoticeProps {
  username: string;
}

export function EmptyProfileNotice({ username }: EmptyProfileNoticeProps) {
  return (
    <p
      className="rounded-xl border p-3 text-sm leading-6 text-[var(--text-secondary)]"
      style={{ borderColor: "var(--border)", background: "var(--background)" }}
      role="status"
    >
      @{username} não tem contribuições públicas no último ano. A grade está vazia, mas você pode
      pintá-la e tocar seu próprio ritmo.
    </p>
  );
}
