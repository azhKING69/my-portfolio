import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { TechLogos } from "@/components/tech-logos";
import {
  getExperiences,
  getProjects,
  getPublishedPosts,
  getSiteProfile,
} from "@/lib/data";
import { formatDate } from "@/lib/utils";

async function HomeContent() {
  const [profile, allExperiences, allProjects, allPosts] = await Promise.all([
    getSiteProfile(),
    getExperiences(),
    getProjects(),
    getPublishedPosts(),
  ]);

  if (!profile) {
    return (
      <div className="w-full px-5 py-20 text-sm text-[var(--fg-muted)] sm:px-8 lg:px-12 xl:px-16">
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
    <div className="w-full px-5 pb-20 pt-12 sm:px-8 sm:pt-16 lg:px-12 xl:px-16">
      {/* Hero: Clear Identity, Purpose & Proof */}
      <section>
        <p className="font-mono text-sm text-[var(--accent)]">
          {profile.currentRole} at {profile.currentCompany} · {profile.statusText}
        </p>

        <h1 className="mt-3 max-w-5xl text-4xl font-semibold tracking-tight text-[var(--fg)] sm:text-5xl sm:leading-[1.12]">
          {profile.headline}
        </h1>

        <p className="mt-5 max-w-4xl text-base leading-relaxed text-[var(--fg-muted)] sm:text-lg">
          {profile.subheadline}
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3.5">
          <Link
            href="/work"
            className="inline-flex h-10 items-center gap-2 rounded-md bg-[var(--accent)] px-5 text-[15px] font-medium text-white transition-colors hover:bg-[var(--hover-fg)] dark:hover:text-zinc-950"
          >
            Experiences
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/writing"
            className="inline-flex h-10 items-center rounded-md border border-[var(--border)] bg-[var(--surface)] px-5 text-[15px] font-medium text-[var(--fg)] transition-colors hover:border-[var(--hover-fg)]/60 hover:bg-[var(--surface-muted)] hover:text-[var(--hover-fg)]"
          >
            Read Writing
          </Link>
          <Link
            href="/resume"
            className="inline-flex h-10 items-center px-3 text-[15px] text-[var(--fg-muted)] transition-colors hover:text-[var(--hover-fg)]"
          >
            Resume
          </Link>
          <a
            href={profile.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-1 px-3 text-[15px] text-[var(--fg-muted)] transition-colors hover:text-[var(--hover-fg)]"
          >
            LinkedIn
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </section>

      {/* Experience: Clear Scannable Cards/Rows */}
      <section className="mt-16">
        <div className="flex items-baseline justify-between border-b border-[var(--border)] pb-3.5">
          <h2 className="text-xl font-semibold tracking-tight text-[var(--fg)]">
            Experience
          </h2>
          <Link
            href="/work?tab=professional"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] transition-colors hover:text-[var(--hover-fg)] hover:underline"
          >
            Full experience
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-4 space-y-3">
          {workExperiences.map((exp) => (
            <Link
              key={exp.id}
              href={`/experience/${exp.id}`}
              className="group block rounded-lg border border-[var(--border)] bg-[var(--surface)] px-5 py-4 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-muted)]/40"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <span className="text-lg font-semibold tracking-tight text-[var(--fg)] group-hover:text-[var(--hover-fg)]">
                  {exp.company}
                </span>
                <span className="text-sm italic text-[var(--fg-muted)]">
                  {exp.role}
                </span>
              </div>

              <div className="mt-1.5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center sm:gap-6">
                <p className="line-clamp-1 text-[15px] text-[var(--fg-subtle)]">
                  {exp.summary}
                </p>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-xs tracking-tight text-[var(--fg-subtle)]">
                    {exp.period}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[var(--fg-subtle)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--hover-fg)]" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Selected Work: Full-Width Rows */}
      <section className="mt-16">
        <div className="flex items-baseline justify-between border-b border-[var(--border)] pb-3.5">
          <h2 className="text-xl font-semibold tracking-tight text-[var(--fg)]">
            Selected Work
          </h2>
          <Link
            href="/work"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] transition-colors hover:text-[var(--hover-fg)] hover:underline"
          >
            All 8 projects &amp; hackathons
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-4 space-y-3">
          {featuredProjects.map((project) => (
            <Link
              key={project.id}
              href={`/work/${project.slug}`}
              className="group block rounded-lg border border-[var(--border)] bg-[var(--surface)] px-5 py-4 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-muted)]/40"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-semibold tracking-tight text-[var(--fg)] group-hover:text-[var(--hover-fg)]">
                  {project.title}
                </h3>
                <TechLogos items={project.techList} compact alignRight />
              </div>

              <div className="mt-1.5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center sm:gap-6">
                <p className="text-[15px] leading-relaxed text-[var(--fg-muted)]">
                  {project.tagline}
                </p>
                <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-[var(--fg)] group-hover:text-[var(--hover-fg)]">
                  View
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Technical Writing */}
      <section className="mt-16">
        <div className="flex items-baseline justify-between border-b border-[var(--border)] pb-3.5">
          <h2 className="text-xl font-semibold tracking-tight text-[var(--fg)]">
            Technical Writing
          </h2>
          <Link
            href="/writing"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] transition-colors hover:text-[var(--hover-fg)] hover:underline"
          >
            All articles
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-4 space-y-3">
          {recentPosts.map((post) => (
            <Link
              key={post.id}
              href={`/writing/${post.slug}`}
              className="group block rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--border-strong)]"
            >
              <div className="flex items-center justify-between gap-2 text-xs tracking-tight text-[var(--fg-subtle)]">
                <span>{formatDate(post.publishedAt ?? post.createdAt)}</span>
                <span>{post.readingTime} min read</span>
              </div>
              <h3 className="mt-2 text-lg font-semibold text-[var(--fg)] group-hover:text-[var(--hover-fg)]">
                {post.title}
              </h3>
              <p className="mt-1.5 line-clamp-2 text-[15px] leading-relaxed text-[var(--fg-muted)]">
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
        <div className="w-full px-5 py-16 sm:px-8 lg:px-12 xl:px-16">
          <div className="h-8 w-64 animate-pulse rounded bg-[var(--surface-muted)]" />
          <div className="mt-4 h-24 max-w-2xl animate-pulse rounded bg-[var(--surface-muted)]" />
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
