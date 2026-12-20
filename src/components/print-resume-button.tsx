"use client";

import { Download, Printer } from "lucide-react";

export function PrintResumeButton() {
  return (
    <div className="no-print flex items-center gap-2">
      <a
        href="/api/resume/pdf"
        download="Azizul_Hoque_Resume.pdf"
        className="inline-flex h-9 items-center gap-2 rounded-md bg-[var(--accent)] px-4 text-sm font-medium text-white transition-colors hover:bg-[var(--hover-fg)] dark:hover:text-zinc-950"
      >
        <Download className="h-4 w-4" />
        Save PDF
      </a>
      <button
        type="button"
        onClick={() => window.print()}
        title="Print"
        className="inline-flex h-9 items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm font-medium text-[var(--fg-muted)] transition-colors hover:border-[var(--hover-fg)]/60 hover:text-[var(--hover-fg)]"
      >
        <Printer className="h-4 w-4" />
        Print
      </button>
    </div>
  );
}
