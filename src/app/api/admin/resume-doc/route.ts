import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { resumeDocuments } from "@/db/schema";
import { invalidatePortfolioCache, requireAdmin } from "@/lib/admin-api";
import {
  buildDefaultResumeData,
  type ResumeDocumentData,
} from "@/lib/resume-types";
import {
  getEducationItems,
  getExperiences,
  getProjects,
  getShelfItems,
  getSiteProfile,
  getSkillGroups,
} from "@/lib/data";

const resumeEntrySchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  period: z.string().default(""),
  subtitle: z.string().default(""),
  bullets: z.array(z.string()).default([]),
  footer: z.string().default(""),
});

const resumeSectionSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  visible: z.boolean().default(true),
  entries: z.array(resumeEntrySchema).default([]),
});

const resumeDocSchema = z.object({
  fullName: z.string().min(1),
  subtitle: z.string().default(""),
  contactLine: z.string().default(""),
  summary: z.string().default(""),
  sections: z.array(resumeSectionSchema),
});

export async function PUT(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = await req.json().catch(() => null);
  const parsed = resumeDocSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid resume data", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const data: ResumeDocumentData = parsed.data;
  const now = new Date();

  await db
    .insert(resumeDocuments)
    .values({
      id: 1,
      fullName: data.fullName,
      subtitle: data.subtitle,
      contactLine: data.contactLine,
      summary: data.summary,
      sectionsJson: JSON.stringify(data.sections),
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: resumeDocuments.id,
      set: {
        fullName: data.fullName,
        subtitle: data.subtitle,
        contactLine: data.contactLine,
        summary: data.summary,
        sectionsJson: JSON.stringify(data.sections),
        updatedAt: now,
      },
    });

  invalidatePortfolioCache();
  return NextResponse.json({ ok: true, resumeDocument: data });
}

export async function POST() {
  const denied = await requireAdmin();
  if (denied) return denied;

  const [profile, experiences, projects, education, skills, shelf] =
    await Promise.all([
      getSiteProfile(),
      getExperiences(),
      getProjects(),
      getEducationItems(),
      getSkillGroups(),
      getShelfItems(),
    ]);

  const fresh = buildDefaultResumeData({
    profile,
    experiences,
    projects,
    education,
    skills,
    shelf,
  });

  const now = new Date();
  await db
    .insert(resumeDocuments)
    .values({
      id: 1,
      fullName: fresh.fullName,
      subtitle: fresh.subtitle,
      contactLine: fresh.contactLine,
      summary: fresh.summary,
      sectionsJson: JSON.stringify(fresh.sections),
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: resumeDocuments.id,
      set: {
        fullName: fresh.fullName,
        subtitle: fresh.subtitle,
        contactLine: fresh.contactLine,
        summary: fresh.summary,
        sectionsJson: JSON.stringify(fresh.sections),
        updatedAt: now,
      },
    });

  invalidatePortfolioCache();
  return NextResponse.json({ ok: true, resumeDocument: fresh });
}

export async function DELETE() {
  const denied = await requireAdmin();
  if (denied) return denied;

  await db.delete(resumeDocuments).where(eq(resumeDocuments.id, 1));
  invalidatePortfolioCache();
  return NextResponse.json({ ok: true });
}
