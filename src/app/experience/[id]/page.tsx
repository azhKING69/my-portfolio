import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { TechLogos } from "@/components/tech-logos";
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
    <article className="w-full px-5 pb-16 pt-12 sm:px-8 lg:px-12 xl:px-16">
      <Link
        href="/work?tab=professional"
        className="inline-flex items-center gap-1.5 text-sm text-[var(--fg-subtle)] transition-colors hover:text-[var(--hover-fg)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Work
      </Link>

      <header className="mt-6 border-b border-[var(--border)] pb-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-sm text-[var(--fg-subtle)]">
          <span>{typeLabel}</span>
          <span>·</span>
          <span>{exp.period}</span>
          <span>·</span>
          <span>{exp.location}</span>
        </div>

        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--fg)] sm:text-4xl">
          {exp.company} ·{" "}
          <span className="font-normal text-[var(--fg-muted)]">{exp.role}</span>
        </h1>
        <p className="mt-3 text-lg leading-relaxed text-[var(--fg-muted)]">
          {exp.summary}
        </p>

        {exp.techList.length > 0 && (
          <div className="mt-5">
            <TechLogos items={exp.techList} showLabels />
          </div>
        )}
      </header>

      {/* Key Contributions */}
      {exp.highlightsList.length > 0 && (
        <section className="border-b border-[var(--border)] py-7">
          <h2 className="text-sm font-medium uppercase tracking-wider text-[var(--fg-subtle)]">
            Key Contributions
          </h2>
          <ul className="mt-4 space-y-3 text-base leading-relaxed text-[var(--fg-muted)]">
            {exp.highlightsList.map((point, idx) => (
              <li key={idx} className="flex items-baseline gap-3">
                <span className="w-6 shrink-0 font-mono text-sm tabular-nums text-[var(--fg-subtle)]">
                  {String(idx + 1).padStart(2, "0")}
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
          <MarkdownRenderer content={exp.content} className="max-w-[78ch]" />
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
        <div className="w-full px-5 py-12 sm:px-8 lg:px-12 xl:px-16">
          <div className="h-8 w-64 animate-pulse rounded bg-[var(--surface-muted)]" />
        </div>
      }
    >
      <ExperienceDetail params={params} />
    </Suspense>
  );
}
