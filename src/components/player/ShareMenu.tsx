"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Link2, Share2 } from "lucide-react";
import { toast } from "sonner";

import { exportSequenceAsMidi } from "@/lib/export/midi";
import type { Config, Sequence } from "@/lib/music/types";

interface ShareMenuProps {
  sequence: Sequence;
  config: Config;
  username: string;
}

export function ShareMenu({ sequence, config, username }: ShareMenuProps) {
  const [manualCopy, setManualCopy] = useState(false);
  const manualLinkRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!manualCopy) return;
    manualLinkRef.current?.focus();
    manualLinkRef.current?.select();
  }, [manualCopy]);

  async function copyLink() {
    const link = window.location.href;

    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable.");
      await navigator.clipboard.writeText(link);
      setManualCopy(false);
      toast.success("Link copiado");
    } catch {
      setManualCopy(true);
      toast.error("A cópia automática foi recusada. Copie o link selecionado.");
    }
  }

  function downloadMidi() {
    try {
      const midi = exportSequenceAsMidi(sequence, config);
      const buffer = midi.slice().buffer as ArrayBuffer;
      const blob = new Blob([buffer], { type: "audio/midi" });
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      const safeUsername = username.replace(/[^A-Za-z0-9-]/g, "-") || "sinfonia";

      anchor.href = objectUrl;
      anchor.download = `commiTune-${safeUsername}.mid`;
      anchor.click();
      URL.revokeObjectURL(objectUrl);
      toast.success("Arquivo baixado");
    } catch {
      toast.error("Não foi possível gerar o arquivo MIDI.");
    }
  }

  return (
    <details
      className="relative w-fit"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) {
          event.currentTarget.open = false;
        }
      }}
    >
      <summary
        className="flex h-10 cursor-pointer list-none items-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors outline-none hover:bg-[var(--highlight)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] [&::-webkit-details-marker]:hidden"
        style={{ borderColor: "var(--border)", color: "var(--foreground)" }}
      >
        <Share2 aria-hidden="true" className="size-4" />
        Compartilhar
      </summary>
      <div
        className="absolute top-full right-0 z-20 mt-2 grid w-72 gap-1 rounded-xl border p-2 shadow-lg"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <button
          type="button"
          onClick={() => void copyLink()}
          className="flex min-h-10 items-center gap-2 rounded-lg px-3 text-left text-sm hover:bg-[var(--highlight)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
        >
          <Link2 aria-hidden="true" className="size-4" />
          Copiar link
        </button>
        <button
          type="button"
          onClick={downloadMidi}
          className="flex min-h-10 items-center gap-2 rounded-lg px-3 text-left text-sm hover:bg-[var(--highlight)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
        >
          <Download aria-hidden="true" className="size-4" />
          Baixar MIDI
        </button>
        {manualCopy ? (
          <label className="grid gap-2 border-t px-3 pt-3 text-xs text-[var(--text-secondary)]">
            Copie o link manualmente:
            <input
              ref={manualLinkRef}
              aria-label="Link para copiar manualmente"
              readOnly
              value={typeof window === "undefined" ? "" : window.location.href}
              onFocus={(event) => event.currentTarget.select()}
              className="h-9 min-w-0 rounded-md border bg-[var(--background)] px-2 font-mono text-xs text-[var(--foreground)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              style={{ borderColor: "var(--border)" }}
            />
          </label>
        ) : null}
      </div>
    </details>
  );
}
