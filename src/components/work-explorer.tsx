"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export interface ExperienceDTO {
  id: number;
  company: string;
  role: string;
  period: string;
  type: "work" | "internship" | "leadership";
  location: string;
  summary: string;
  highlightsList: string[];
  techList: string[];
  impactMetric: string | null;
}

export interface ProjectDTO {
  id: number;
  slug: string;
  title: string;
  tagline: string;
  category: "systems" | "ml-ai" | "fullstack" | "research" | "hackathon";
  award: string | null;
  period: string;
  status: string;
  techList: string[];
  metricsList: { label: string; value: string }[];
  githubUrl: string | null;
  liveUrl: string | null;
}

type TabKey = "all" | "professional" | "projects" | "hackathon" | "research";

const TABS: { key: TabKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "professional", label: "Experience" },
  { key: "projects", label: "Projects" },
  { key: "hackathon", label: "Hackathons" },
  { key: "research", label: "Research" },
];

const CATEGORY_LABELS: Record<ProjectDTO["category"], string> = {
  "ml-ai": "ML / AI",
  fullstack: "Full-Stack",
  systems: "Systems",
  hackathon: "Hackathon",
  research: "Research",
};

export function WorkExplorer({
  experiences,
  projects,
  initialTab = "all",
}: {
  experiences: ExperienceDTO[];
  projects: ProjectDTO[];
  initialTab?: string;
}) {
  const validTab = TABS.some((t) => t.key === initialTab)
    ? (initialTab as TabKey)
    : "all";
  const [tab, setTab] = useState<TabKey>(validTab);

  const profExperiences = experiences.filter(
    (e) => e.type === "work" || e.type === "internship"
  );

  const filteredProjects = projects.filter((p) => {
    if (tab === "all") return true;
    if (tab === "projects")
      return (
        p.category === "fullstack" ||
        p.category === "ml-ai" ||
        p.category === "systems"
      );
    if (tab === "hackathon") return p.category === "hackathon";
    if (tab === "research") return p.category === "research";
    return false;
  });

  const showProfessional = tab === "all" || tab === "professional";
  const showProjects = tab !== "professional";

  return (
    <div>
      {/* Underline Filter Bar */}
      <div className="flex flex-wrap gap-6 border-b border-[var(--border)]">
        {TABS.map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`-mb-px border-b-2 pb-2.5 text-sm transition-colors ${
                active
                  ? "border-[var(--accent)] font-medium text-[var(--fg)]"
                  : "border-transparent text-[var(--fg-muted)] hover:text-[var(--fg)]"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Professional Experience */}
      {showProfessional && (
        <section className="mt-10">
          <h2 className="text-xs font-medium uppercase tracking-wider text-[var(--fg-subtle)]">
            Experience &amp; Internships
          </h2>

          <div className="mt-4 space-y-4">
            {profExperiences.map((exp) => (
              <Link
                key={exp.id}
                href={`/experience/${exp.id}`}
                className="group block rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--border-strong)] sm:p-6"
              >
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
                  <h3 className="text-base font-semibold text-[var(--fg)] group-hover:text-[var(--hover-fg)]">
                    {exp.company}{" "}
                    <span className="font-normal text-[var(--fg-muted)]">
                      · {exp.role}
                    </span>
                  </h3>

                  <span className="font-mono text-xs tabular-nums text-[var(--fg-subtle)]">
                    {exp.period}
                  </span>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-[var(--fg-muted)]">
                  {exp.summary}
                </p>

                <ul className="mt-3.5 space-y-1.5 border-t border-[var(--border)] pt-3.5 text-sm leading-relaxed text-[var(--fg-muted)]">
                  {exp.highlightsList.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--fg-subtle)]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--border)] pt-3 text-xs">
                  <span className="truncate font-mono text-[11px] text-[var(--fg-subtle)]">
                    {exp.techList.join(" · ")}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 font-medium text-[var(--fg)] group-hover:text-[var(--hover-fg)]">
                    Details
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Projects, Hackathons & Research */}
      {showProjects && (
        <section className="mt-12">
          <h2 className="text-xs font-medium uppercase tracking-wider text-[var(--fg-subtle)]">
            {tab === "projects"
              ? "Engineering Projects"
              : tab === "hackathon"
              ? "Hackathons & Competitions"
              : tab === "research"
              ? "Research"
              : "Projects, Hackathons & Research"}
          </h2>

          <div className="mt-4 space-y-4">
            {filteredProjects.map((project) => (
              <Link
                key={project.id}
                href={`/work/${project.slug}`}
                className="group block rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--border-strong)] sm:p-6"
              >
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
                  <h3 className="text-base font-semibold tracking-tight text-[var(--fg)] group-hover:text-[var(--hover-fg)]">
                    {project.title}
                  </h3>
                  <span className="shrink-0 font-mono text-xs tabular-nums text-[var(--fg-subtle)]">
                    {CATEGORY_LABELS[project.category]} · {project.period}
                  </span>
                </div>

                <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">
                  {project.tagline}
                </p>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--border)] pt-3 text-xs">
                  <span className="truncate font-mono text-[11px] text-[var(--fg-subtle)]">
                    {project.techList.join(" · ")}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 font-medium text-[var(--fg)] group-hover:text-[var(--hover-fg)]">
                    Read
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
