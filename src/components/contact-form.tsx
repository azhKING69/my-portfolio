"use client";

import { CheckCircle2, Send } from "lucide-react";
import { useState } from "react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    setErrorMsg("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to send message");
      }

      setStatus("sent");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong");
    }
  };

  if (status === "sent") {
    return (
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-6 text-center">
        <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-500" />
        <h2 className="mt-3 text-base font-semibold text-[var(--fg)]">
          Message received
        </h2>
        <p className="mt-1 text-sm text-[var(--fg-muted)]">
          Thanks for reaching out. Your note is saved in my inbox and I&apos;ll
          get back to you soon.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-4 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--fg)] transition-colors hover:border-[var(--hover-fg)]/60 hover:text-[var(--hover-fg)]"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block font-mono text-sm text-[var(--fg-muted)]">
            Name
          </label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Jane Doe"
            className="h-11 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 text-[15px] text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block font-mono text-sm text-[var(--fg-muted)]">
            Email
          </label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="jane@company.com"
            className="h-11 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 text-[15px] text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block font-mono text-sm text-[var(--fg-muted)]">
          Subject
        </label>
        <input
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Engineering chat / Collaboration"
          className="h-11 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 text-[15px] text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1.5 block font-mono text-sm text-[var(--fg-muted)]">
          Message
        </label>
        <textarea
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="What would you like to discuss?"
          className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] p-3.5 text-[15px] text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
        />
      </div>

      {status === "error" && (
        <p className="text-sm text-red-500">{errorMsg}</p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex h-11 items-center gap-2 rounded-md bg-[var(--accent)] px-6 text-[15px] font-medium text-white transition-colors hover:bg-[var(--hover-fg)] dark:hover:text-zinc-950 disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        {status === "sending" ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}
