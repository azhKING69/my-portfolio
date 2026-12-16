import type { Metadata } from "next";
import { Suspense } from "react";
import { PrintResumeButton } from "@/components/print-resume-button";
import {
  getEducationItems,
  getExperiences,
  getProjects,
  getShelfItems,
  getSiteProfile,
  hasCustomResumeAsset,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Resume",
  description: "Engineering resume of Azizul Hoque.",
};

async function ResumeDocument() {
  const [customPdfExists, profile, experiences, projects, education, shelf] =
    await Promise.all([
      hasCustomResumeAsset(),
      getSiteProfile(),
      getExperiences(),
      getProjects(),
      getEducationItems(),
      getShelfItems(),
    ]);

  if (!profile) return null;

  const workExps = experiences.filter((e) => e.type !== "leadership");
  const topProjects = projects.slice(0, 5);
  const honors = shelf.filter((s) => s.kind === "honor");

  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 pt-8 sm:px-6">
      <div className="no-print mb-6 flex items-center justify-end">
        <PrintResumeButton />
      </div>

      {customPdfExists ? (
        <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
          <iframe
            src="/api/resume/pdf?inline=1"
            title="Resume PDF"
            className="h-[82vh] w-full"
          />
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10 print:border-0 print:p-0">
          {/* Header */}
          <header className="border-b border-[var(--border)] pb-5">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--fg)]">
              {profile.name}
            </h1>
            <p className="mt-1 text-sm text-[var(--fg-muted)]">
              {profile.currentRole} at {profile.currentCompany} ·{" "}
              {profile.location}
            </p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-[var(--fg-subtle)]">
              <span>{profile.email}</span>
              <span>{profile.linkedinUrl.replace("https://", "")}</span>
              <span>{profile.githubUrl.replace("https://", "")}</span>
            </div>
          </header>

          {/* Experience */}
          <section className="mt-6">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              Experience
            </h2>
            <div className="mt-3 space-y-5">
              {workExps.map((exp) => (
                <div key={exp.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="text-sm font-semibold text-[var(--fg)]">
                      {exp.role} · {exp.company}
                    </div>
                    <div className="font-mono text-xs tabular-nums text-[var(--fg-subtle)]">
                      {exp.period}
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-[var(--fg-muted)]">
                    {exp.summary}
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[var(--fg-muted)]">
                    {exp.highlightsList.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* Projects */}
          <section className="mt-7">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              Selected Projects &amp; Hackathons
            </h2>
            <div className="mt-3 space-y-4">
              {topProjects.map((proj) => (
                <div key={proj.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="text-sm font-semibold text-[var(--fg)]">
                      {proj.title}
                      {proj.award ? ` (${proj.award})` : ""}
                    </div>
                    <div className="font-mono text-xs tabular-nums text-[var(--fg-subtle)]">
                      {proj.period}
                    </div>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--fg-muted)]">
                    {proj.tagline}
                  </p>
                  <div className="mt-1 font-mono text-[11px] text-[var(--fg-subtle)]">
                    Stack: {proj.techList.join(", ")}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Education & Honors */}
          <section className="mt-7 border-t border-[var(--border)] pt-5">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              Education &amp; Honors
            </h2>
            <div className="mt-2 space-y-1.5 text-xs leading-relaxed text-[var(--fg-muted)]">
              {education.map((edu) => (
                <div key={edu.id}>
                  <strong className="text-[var(--fg)]">{edu.institution}</strong>{" "}
                  · {edu.detail} ({edu.year})
                </div>
              ))}
              {honors.length > 0 && (
                <div className="pt-1">
                  {honors.map((h) => h.title).join(" · ")}
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default function ResumePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
          <div className="h-96 animate-pulse rounded-xl bg-[var(--surface-muted)]" />
        </div>
      }
    >
      <ResumeDocument />
    </Suspense>
  );
}
