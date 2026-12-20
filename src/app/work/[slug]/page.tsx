import { ArrowLeft, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { TechLogos } from "@/components/tech-logos";
import { getProjectBySlug } from "@/lib/data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project Not Found" };

  return {
    title: project.title,
    description: project.tagline,
    openGraph: {
      title: project.title,
      description: project.tagline,
      images: [
        `/api/og?title=${encodeURIComponent(project.title)}&tag=${encodeURIComponent(
          project.category.toUpperCase()
        )}`,
      ],
    },
  };
}

async function ProjectCaseStudy({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  return (
    <article className="w-full px-5 pb-16 pt-12 sm:px-8 lg:px-12 xl:px-16">
      <Link
        href="/work"
        className="inline-flex items-center gap-1.5 text-sm text-[var(--fg-subtle)] transition-colors hover:text-[var(--hover-fg)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Work
      </Link>

      <header className="mt-6 border-b border-[var(--border)] pb-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-sm text-[var(--fg-subtle)]">
          <span>{project.period}</span>
          <span>·</span>
          <span className="capitalize">{project.category}</span>
          {project.award && (
            <>
              <span>·</span>
              <span className="text-[var(--accent)]">{project.award}</span>
            </>
          )}
        </div>

        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--fg)] sm:text-4xl">
          {project.title}
        </h1>
        <p className="mt-3 text-lg leading-relaxed text-[var(--fg-muted)]">
          {project.tagline}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-[15px]">
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-editorial inline-flex items-center gap-1"
            >
              Source Code
              <ArrowUpRight className="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
            </a>
          )}
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-editorial inline-flex items-center gap-1"
            >
              Live Demo
              <ArrowUpRight className="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
            </a>
          )}
          <TechLogos items={project.techList} showLabels />
        </div>
      </header>

      {/* Metrics Bar */}
      {project.metricsList.length > 0 && (
        <div className="grid grid-cols-2 gap-6 border-b border-[var(--border)] py-6 sm:grid-cols-4">
          {project.metricsList.map((metric) => (
            <div key={metric.label}>
              <div className="font-mono text-xl font-medium tabular-nums text-[var(--fg)]">
                {metric.value}
              </div>
              <div className="mt-1 text-sm text-[var(--fg-subtle)]">
                {metric.label}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Design Summary */}
      <div className="divide-y divide-[var(--border)] border-b border-[var(--border)]">
        {[
          { label: "Problem", text: project.problem },
          { label: "Architecture", text: project.architecture },
          { label: "Trade-offs", text: project.decisions },
          { label: "Outcomes", text: project.outcomes },
        ].map((row) => (
          <div
            key={row.label}
            className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-[160px_1fr] sm:items-baseline sm:gap-6"
          >
            <h2 className="text-sm font-medium uppercase tracking-wider text-[var(--fg-subtle)]">
              {row.label}
            </h2>
            <p className="text-[15px] leading-relaxed text-[var(--fg-muted)]">
              {row.text}
            </p>
          </div>
        ))}
      </div>

      {/* Deep Dive */}
      <div className="mt-8">
        <MarkdownRenderer content={project.content} className="max-w-[78ch]" />
      </div>
    </article>
  );
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="w-full px-5 py-12 sm:px-8 lg:px-12 xl:px-16">
          <div className="h-8 w-64 animate-pulse rounded bg-[var(--surface-muted)]" />
        </div>
      }
    >
      <ProjectCaseStudy params={params} />
    </Suspense>
  );
}
