import { safeJsonParse } from "@/lib/utils";

export interface ResumeEntry {
  id: string;
  title: string;
  period: string;
  subtitle: string;
  bullets: string[];
  footer: string;
}

export interface ResumeSection {
  id: string;
  title: string;
  visible: boolean;
  entries: ResumeEntry[];
}

export interface ResumeDocumentData {
  fullName: string;
  subtitle: string;
  contactLine: string;
  summary: string;
  sections: ResumeSection[];
}

interface ProfileLike {
  name: string;
  currentRole: string;
  currentCompany: string;
  location: string;
  email: string;
  linkedinUrl: string;
  githubUrl: string;
}

interface ExperienceLike {
  id: number;
  company: string;
  role: string;
  period: string;
  type: string;
  summary: string;
  highlights: string;
  techStack?: string;
}

interface ProjectLike {
  id: number;
  title: string;
  tagline: string;
  award: string | null;
  period: string;
  techStack: string;
}

interface EducationLike {
  id: number;
  year: string;
  institution: string;
  detail: string;
}

interface SkillGroupLike {
  id: number;
  label: string;
  items: string;
}

interface ShelfLike {
  id: number;
  title: string;
  author: string;
  kind: string;
}

function cleanUrl(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

export function buildDefaultResumeData(params: {
  profile: ProfileLike | null;
  experiences: ExperienceLike[];
  projects: ProjectLike[];
  education: EducationLike[];
  skills: SkillGroupLike[];
  shelf: ShelfLike[];
}): ResumeDocumentData {
  const { profile, experiences, projects, education, skills, shelf } = params;

  const workExps = experiences.filter((e) => e.type !== "leadership");
  const topProjects = projects.slice(0, 5);
  const honors = shelf.filter((s) => s.kind === "honor");

  const contactParts = [
    profile?.email ?? "",
    profile?.linkedinUrl ? cleanUrl(profile.linkedinUrl) : "",
    profile?.githubUrl ? cleanUrl(profile.githubUrl) : "",
  ].filter(Boolean);

  const sections: ResumeSection[] = [
    {
      id: "experience",
      title: "Experience",
      visible: true,
      entries: workExps.map((exp) => ({
        id: `exp-${exp.id}`,
        title: `${exp.role} · ${exp.company}`,
        period: exp.period,
        subtitle: exp.summary,
        bullets: safeJsonParse<string[]>(exp.highlights, []),
        footer: "",
      })),
    },
    {
      id: "projects",
      title: "Selected Projects & Hackathons",
      visible: true,
      entries: topProjects.map((proj) => {
        const tech = safeJsonParse<string[]>(proj.techStack, []);
        return {
          id: `proj-${proj.id}`,
          title: proj.award ? `${proj.title} (${proj.award})` : proj.title,
          period: proj.period,
          subtitle: proj.tagline,
          bullets: [],
          footer: tech.length > 0 ? `Stack: ${tech.join(", ")}` : "",
        };
      }),
    },
    {
      id: "skills",
      title: "Technical Stack",
      visible: true,
      entries: skills.map((group) => ({
        id: `skill-${group.id}`,
        title: group.label,
        period: "",
        subtitle: group.items,
        bullets: [],
        footer: "",
      })),
    },
    {
      id: "education",
      title: "Education",
      visible: true,
      entries: education.map((edu) => ({
        id: `edu-${edu.id}`,
        title: edu.institution,
        period: edu.year,
        subtitle: edu.detail,
        bullets: [],
        footer: "",
      })),
    },
    {
      id: "honors",
      title: "Honors & Awards",
      visible: true,
      entries: honors.map((h) => ({
        id: `honor-${h.id}`,
        title: h.title,
        period: h.author,
        subtitle: "",
        bullets: [],
        footer: "",
      })),
    },
  ];

  return {
    fullName: profile?.name ?? "Azizul Hoque",
    subtitle: profile
      ? `${profile.currentRole} at ${profile.currentCompany} · ${profile.location}`
      : "SDE-1 at InMobi · Bengaluru, India",
    contactLine: contactParts.join("  ·  "),
    summary: "",
    sections,
  };
}

export function parseResumeSections(raw: string): ResumeSection[] {
  const parsed = safeJsonParse<ResumeSection[]>(raw, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.map((sec, sIdx) => ({
    id: sec.id || `sec-${sIdx}`,
    title: typeof sec.title === "string" ? sec.title : "Section",
    visible: sec.visible !== false,
    entries: Array.isArray(sec.entries)
      ? sec.entries.map((entry, eIdx) => ({
          id: entry.id || `entry-${sIdx}-${eIdx}`,
          title: typeof entry.title === "string" ? entry.title : "",
          period: typeof entry.period === "string" ? entry.period : "",
          subtitle: typeof entry.subtitle === "string" ? entry.subtitle : "",
          bullets: Array.isArray(entry.bullets)
            ? entry.bullets.filter((b): b is string => typeof b === "string")
            : [],
          footer: typeof entry.footer === "string" ? entry.footer : "",
        }))
      : [],
  }));
}
