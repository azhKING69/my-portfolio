import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import {
  getEducationItems,
  getExperiences,
  getShelfItems,
  getSiteProfile,
  getSkillGroups,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "About",
  description:
    "Background, education, technical stack, leadership, reading shelf, and honors.",
};

async function AboutContent() {
  const [profile, allExp, shelf, education, skills] = await Promise.all([
    getSiteProfile(),
    getExperiences(),
    getShelfItems(),
    getEducationItems(),
    getSkillGroups(),
  ]);

  if (!profile) return null;

  const leadership = allExp.filter((e) => e.type === "leadership");
  const books = shelf.filter((s) => s.kind !== "honor");
  const honors = shelf.filter((s) => s.kind === "honor");

  return (
    <div className="w-full px-5 pb-16 pt-12 sm:px-8 sm:pt-14 lg:px-12 xl:px-16">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--fg)] sm:text-4xl">
          About
        </h1>
        <p className="mt-2 text-base text-[var(--fg-subtle)]">
          {profile.currentRole} at {profile.currentCompany} · {profile.location}
        </p>

        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[15px]">
          <Link href="/resume" className="link-editorial">
            Printable Resume
          </Link>
          <a
            href={profile.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="link-editorial inline-flex items-center gap-0.5"
          >
            LinkedIn
            <ArrowUpRight className="h-4 w-4 text-[var(--fg-subtle)]" />
          </a>
          <a
            href={profile.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="link-editorial inline-flex items-center gap-0.5"
          >
            GitHub
            <ArrowUpRight className="h-4 w-4 text-[var(--fg-subtle)]" />
          </a>
        </div>
      </header>

      {/* Bio */}
      <section className="mt-10 border-t border-[var(--border)] pt-8">
        <MarkdownRenderer content={profile.bio} />
      </section>

      {/* Now */}
      <section className="mt-12 border-t border-[var(--border)] pt-8">
        <h2 className="text-sm font-medium uppercase tracking-wider text-[var(--fg-subtle)]">
          Now
        </h2>
        <MarkdownRenderer content={profile.nowContent} className="mt-2" />
      </section>

      {/* Education */}
      {education.length > 0 && (
        <section className="mt-12 border-t border-[var(--border)] pt-8">
          <h2 className="text-sm font-medium uppercase tracking-wider text-[var(--fg-subtle)]">
            Education
          </h2>

          <div className="mt-5 divide-y divide-[var(--border)]">
            {education.map((edu) => (
              <div
                key={edu.id}
                className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-[160px_1fr] sm:items-baseline sm:gap-8"
              >
                <span className="text-sm tracking-tight text-[var(--fg-subtle)]">
                  {edu.year}
                </span>
                <div>
                  <div className="text-base font-medium text-[var(--fg)]">
                    {edu.institution}
                  </div>
                  <div className="mt-1 text-[15px] text-[var(--fg-muted)]">
                    {edu.detail}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Stack */}
      {skills.length > 0 && (
        <section className="mt-12 border-t border-[var(--border)] pt-8">
          <h2 className="text-sm font-medium uppercase tracking-wider text-[var(--fg-subtle)]">
            Stack
          </h2>

          <div className="mt-5 divide-y divide-[var(--border)]">
            {skills.map((group) => (
              <div
                key={group.id}
                className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-[160px_1fr] sm:items-baseline sm:gap-8"
              >
                <span className="font-mono text-sm text-[var(--fg-subtle)]">
                  {group.label}
                </span>
                <span className="text-[15px] leading-relaxed text-[var(--fg-muted)]">
                  {group.items}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Leadership */}
      {leadership.length > 0 && (
        <section className="mt-12 border-t border-[var(--border)] pt-8">
          <h2 className="text-sm font-medium uppercase tracking-wider text-[var(--fg-subtle)]">
            Leadership &amp; Extracurriculars
          </h2>
          <div className="mt-5 divide-y divide-[var(--border)]">
            {leadership.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-[160px_1fr] sm:items-baseline sm:gap-8"
              >
                <span className="text-sm tracking-tight text-[var(--fg-subtle)]">
                  {item.period}
                </span>
                <div>
                  <div className="text-base font-medium text-[var(--fg)]">
                    {item.company}{" "}
                    <span className="font-normal text-[var(--fg-muted)]">
                      · {item.role}
                    </span>
                  </div>
                  <p className="mt-1 text-[15px] leading-relaxed text-[var(--fg-muted)]">
                    {item.summary}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Reading Shelf */}
      {books.length > 0 && (
        <section className="mt-12 border-t border-[var(--border)] pt-8">
          <h2 className="text-sm font-medium uppercase tracking-wider text-[var(--fg-subtle)]">
            Reading Shelf
          </h2>
          <div className="mt-5 divide-y divide-[var(--border)]">
            {books.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-[160px_1fr] sm:items-baseline sm:gap-8"
              >
                <span className="font-mono text-sm uppercase text-[var(--fg-subtle)]">
                  {item.status}
                </span>
                <div>
                  <div className="text-base font-medium text-[var(--fg)]">
                    {item.title}{" "}
                    <span className="font-normal text-[var(--fg-subtle)]">
                      · {item.author}
                    </span>
                  </div>
                  <p className="mt-1 text-[15px] leading-relaxed text-[var(--fg-muted)]">
                    {item.takeaway}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Honors */}
      {honors.length > 0 && (
        <section className="mt-12 border-t border-[var(--border)] pt-8">
          <h2 className="text-sm font-medium uppercase tracking-wider text-[var(--fg-subtle)]">
            Honors
          </h2>
          <div className="mt-5 divide-y divide-[var(--border)]">
            {honors.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-[160px_1fr] sm:items-baseline sm:gap-8"
              >
                <span className="font-mono text-sm uppercase text-[var(--fg-subtle)]">
                  {item.status}
                </span>
                <div>
                  <div className="text-base font-medium text-[var(--fg)]">
                    {item.title}{" "}
                    <span className="font-normal text-[var(--fg-subtle)]">
                      · {item.author}
                    </span>
                  </div>
                  <p className="mt-1 text-[15px] leading-relaxed text-[var(--fg-muted)]">
                    {item.takeaway}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function AboutPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full px-5 py-12 sm:px-8 lg:px-12 xl:px-16">
          <div className="h-8 w-48 animate-pulse rounded bg-[var(--surface-muted)]" />
        </div>
      }
    >
      <AboutContent />
    </Suspense>
  );
}
