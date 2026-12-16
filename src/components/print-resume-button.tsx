"use client";

import { Download, Printer } from "lucide-react";

export function PrintResumeButton() {
  return (
    <div className="no-print flex items-center gap-2">
      <a
        href="/api/resume/pdf"
        download="Azizul_Hoque_Resume.pdf"
        className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
      >
        <Download className="h-3.5 w-3.5" />
        Save PDF
      </a>
      <button
        type="button"
        onClick={() => window.print()}
        title="Print"
        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
      >
        <Printer className="h-3.5 w-3.5" />
        Print
      </button>
    </div>
  );
}
