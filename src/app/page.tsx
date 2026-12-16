import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import {
  getExperiences,
  getProjects,
  getPublishedPosts,
  getSiteProfile,
} from "@/lib/data";
import { formatDate } from "@/lib/utils";

const CATEGORY_LABELS: Record<string, string> = {
  "ml-ai": "ML / AI",
  fullstack: "Full-Stack",
  systems: "Systems",
  hackathon: "Hackathon",
  research: "Research",
};

async function HomeContent() {
  const [profile, allExperiences, allProjects, allPosts] = await Promise.all([
    getSiteProfile(),
    getExperiences(),
    getProjects(),
    getPublishedPosts(),
  ]);

  if (!profile) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-sm text-[var(--fg-muted)]">
        Initializing content...
      </div>
    );
  }

  const workExperiences = allExperiences
    .filter((e) => e.type === "work" || e.type === "internship")
    .slice(0, 4);
  const featuredProjects = allProjects.filter((p) => p.featured).slice(0, 4);
  const recentPosts = allPosts.slice(0, 3);

  return (
    <div className="mx-auto max-w-4xl px-4 pb-20 pt-12 sm:px-6 sm:pt-16">
      {/* Hero: Clear Identity, Purpose & Proof */}
      <section>
        <p className="font-mono text-xs text-[var(--accent)]">
          {profile.currentRole} at {profile.currentCompany} · {profile.statusText}
        </p>

        <h1 className="mt-2.5 max-w-2xl text-3xl font-semibold tracking-tight text-[var(--fg)] sm:text-4xl sm:leading-[1.15]">
          {profile.headline}
        </h1>

        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[var(--fg-muted)]">
          {profile.subheadline}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href="/work"
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-4 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
          >
            Experiences
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/writing"
            className="inline-flex h-9 items-center rounded-md border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--fg)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-muted)]"
          >
            Read Writing
          </Link>
          <Link
            href="/resume"
            className="inline-flex h-9 items-center px-2.5 text-sm text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
          >
            Resume
          </Link>
          <a
            href={profile.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1 px-2.5 text-sm text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
          >
            LinkedIn
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </section>

      {/* Experience: Clear Scannable Cards/Rows */}
      <section className="mt-16">
        <div className="flex items-baseline justify-between border-b border-[var(--border)] pb-3">
          <h2 className="text-base font-semibold tracking-tight text-[var(--fg)]">
            Experience
          </h2>
          <Link
            href="/work?tab=professional"
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
          >
            Full experience
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="mt-4 space-y-2.5">
          {workExperiences.map((exp) => (
            <Link
              key={exp.id}
              href={`/experience/${exp.id}`}
              className="group flex flex-col justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-muted)]/40 sm:flex-row sm:items-center sm:gap-6"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="text-sm font-semibold text-[var(--fg)] group-hover:text-[var(--hover-fg)]">
                    {exp.company}
                  </span>
                  <span className="text-xs text-[var(--fg-subtle)]">·</span>
                  <span className="text-sm text-[var(--fg-muted)]">
                    {exp.role}
                  </span>
                </div>
                <p className="mt-1 line-clamp-1 text-xs text-[var(--fg-subtle)]">
                  {exp.summary}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <span className="font-mono text-xs tabular-nums text-[var(--fg-subtle)]">
                  {exp.period}
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-[var(--fg-subtle)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--hover-fg)]" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Selected Work: 2-Column Case Study Cards */}
      <section className="mt-16">
        <div className="flex items-baseline justify-between border-b border-[var(--border)] pb-3">
          <h2 className="text-base font-semibold tracking-tight text-[var(--fg)]">
            Selected Work
          </h2>
          <Link
            href="/work"
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
          >
            All 8 projects &amp; hackathons
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {featuredProjects.map((project) => (
            <Link
              key={project.id}
              href={`/work/${project.slug}`}
              className="group flex flex-col justify-between rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--border-strong)]"
            >
              <div>
                <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-subtle)]">
                  {CATEGORY_LABELS[project.category] ?? project.category} ·{" "}
                  {project.period}
                </div>

                <h3 className="mt-2.5 text-base font-semibold tracking-tight text-[var(--fg)] group-hover:text-[var(--hover-fg)]">
                  {project.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[var(--fg-muted)]">
                  {project.tagline}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs">
                <span className="truncate font-mono text-[11px] text-[var(--fg-subtle)]">
                  {project.techList.slice(0, 3).join(" · ")}
                </span>
                <span className="ml-3 inline-flex shrink-0 items-center gap-1 font-medium text-[var(--fg)] group-hover:text-[var(--hover-fg)]">
                  Case study
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Technical Writing */}
      <section className="mt-16">
        <div className="flex items-baseline justify-between border-b border-[var(--border)] pb-3">
          <h2 className="text-base font-semibold tracking-tight text-[var(--fg)]">
            Technical Writing
          </h2>
          <Link
            href="/writing"
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
          >
            All articles
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="mt-4 space-y-3">
          {recentPosts.map((post) => (
            <Link
              key={post.id}
              href={`/writing/${post.slug}`}
              className="group block rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 transition-colors hover:border-[var(--border-strong)]"
            >
              <div className="flex items-center justify-between gap-2 font-mono text-[11px] tabular-nums text-[var(--fg-subtle)]">
                <span>{formatDate(post.publishedAt ?? post.createdAt)}</span>
                <span>{post.readingTime} min read</span>
              </div>
              <h3 className="mt-1.5 text-sm font-semibold text-[var(--fg)] group-hover:text-[var(--hover-fg)]">
                {post.title}
              </h3>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--fg-muted)]">
                {post.excerpt}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
          <div className="h-8 w-64 animate-pulse rounded bg-[var(--surface-muted)]" />
          <div className="mt-4 h-24 max-w-xl animate-pulse rounded bg-[var(--surface-muted)]" />
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
