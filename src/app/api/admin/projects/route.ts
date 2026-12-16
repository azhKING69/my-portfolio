import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { invalidatePortfolioCache, requireAdmin } from "@/lib/admin-api";
import { slugify } from "@/lib/utils";

const projectSchema = z.object({
  id: z.number().optional(),
  slug: z.string().trim().optional(),
  title: z.string().trim().min(1).max(160),
  tagline: z.string().trim().min(1).max(400),
  category: z.enum(["systems", "ml-ai", "fullstack", "research", "hackathon"]),
  award: z.string().trim().max(160).optional().nullable(),
  period: z.string().trim().min(1).max(60),
  status: z.string().trim().min(1).max(60),
  techStack: z.array(z.string().trim().min(1)).default([]),
  metrics: z
    .array(z.object({ label: z.string().trim(), value: z.string().trim() }))
    .default([]),
  problem: z.string().trim().min(1),
  architecture: z.string().trim().min(1),
  decisions: z.string().trim().min(1),
  outcomes: z.string().trim().min(1),
  content: z.string().trim().min(1),
  githubUrl: z.string().trim().optional().nullable(),
  liveUrl: z.string().trim().optional().nullable(),
  featured: z.boolean().default(false),
});

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const parsed = projectSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid project payload" }, { status: 400 });
  }

  const slug =
    slugify(parsed.data.slug || parsed.data.title) || `project-${Date.now()}`;

  const [created] = await db
    .insert(projects)
    .values({
      slug,
      title: parsed.data.title,
      tagline: parsed.data.tagline,
      category: parsed.data.category,
      award: parsed.data.award || null,
      period: parsed.data.period,
      status: parsed.data.status,
      techStack: JSON.stringify(parsed.data.techStack),
      metrics: JSON.stringify(parsed.data.metrics),
      problem: parsed.data.problem,
      architecture: parsed.data.architecture,
      decisions: parsed.data.decisions,
      outcomes: parsed.data.outcomes,
      content: parsed.data.content,
      githubUrl: parsed.data.githubUrl || null,
      liveUrl: parsed.data.liveUrl || null,
      featured: parsed.data.featured,
      sortOrder: 0,
      createdAt: new Date(),
    })
    .returning();

  invalidatePortfolioCache();
  return NextResponse.json(created);
}

export async function PUT(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const parsed = projectSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: "Invalid project update" }, { status: 400 });
  }

  const slug = slugify(parsed.data.slug || parsed.data.title);
  const [updated] = await db
    .update(projects)
    .set({
      ...(slug ? { slug } : {}),
      title: parsed.data.title,
      tagline: parsed.data.tagline,
      category: parsed.data.category,
      award: parsed.data.award || null,
      period: parsed.data.period,
      status: parsed.data.status,
      techStack: JSON.stringify(parsed.data.techStack),
      metrics: JSON.stringify(parsed.data.metrics),
      problem: parsed.data.problem,
      architecture: parsed.data.architecture,
      decisions: parsed.data.decisions,
      outcomes: parsed.data.outcomes,
      content: parsed.data.content,
      githubUrl: parsed.data.githubUrl || null,
      liveUrl: parsed.data.liveUrl || null,
      featured: parsed.data.featured,
    })
    .where(eq(projects.id, parsed.data.id))
    .returning();

  invalidatePortfolioCache();
  return NextResponse.json(updated);
}

export async function DELETE(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  await db.delete(projects).where(eq(projects.id, id));
  invalidatePortfolioCache();
  return NextResponse.json({ ok: true });
}
