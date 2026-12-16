import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { getExperienceById } from "@/lib/data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const numId = Number(id);
  if (!Number.isInteger(numId)) return { title: "Experience Not Found" };
  const exp = await getExperienceById(numId);
  if (!exp) return { title: "Experience Not Found" };

  return {
    title: `${exp.role} at ${exp.company}`,
    description: exp.summary,
  };
}

async function ExperienceDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numId = Number(id);
  if (!Number.isInteger(numId)) notFound();

  const exp = await getExperienceById(numId);
  if (!exp) notFound();

  const typeLabel =
    exp.type === "work"
      ? "Full-Time Role"
      : exp.type === "internship"
      ? "Internship"
      : "Leadership";

  return (
    <article className="mx-auto max-w-4xl px-4 pb-16 pt-12 sm:px-6">
      <Link
        href="/work?tab=professional"
        className="inline-flex items-center gap-1.5 text-xs text-[var(--fg-subtle)] transition-colors hover:text-[var(--fg)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Work
      </Link>

      <header className="mt-6 border-b border-[var(--border)] pb-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-[var(--fg-subtle)]">
          <span>{typeLabel}</span>
          <span>·</span>
          <span>{exp.period}</span>
          <span>·</span>
          <span>{exp.location}</span>
        </div>

        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[var(--fg)] sm:text-3xl">
          {exp.company} ·{" "}
          <span className="font-normal text-[var(--fg-muted)]">{exp.role}</span>
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[var(--fg-muted)]">
          {exp.summary}
        </p>

        {exp.techList.length > 0 && (
          <div className="mt-5 font-mono text-xs text-[var(--fg-subtle)]">
            {exp.techList.join(" · ")}
          </div>
        )}
      </header>

      {/* Key Contributions */}
      {exp.highlightsList.length > 0 && (
        <section className="border-b border-[var(--border)] py-7">
          <h2 className="text-xs font-medium uppercase tracking-wider text-[var(--fg-subtle)]">
            Key Contributions
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[var(--fg-muted)]">
            {exp.highlightsList.map((point, idx) => (
              <li key={idx} className="flex gap-3">
                <span className="font-mono text-xs text-[var(--fg-subtle)]">
                  0{idx + 1}
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Role Deep Dive */}
      {exp.content && (
        <div className="mt-8">
          <MarkdownRenderer content={exp.content} className="max-w-[68ch]" />
        </div>
      )}
    </article>
  );
}

export default function ExperiencePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
          <div className="h-8 w-64 animate-pulse rounded bg-[var(--surface-muted)]" />
        </div>
      }
    >
      <ExperienceDetail params={params} />
    </Suspense>
  );
}
