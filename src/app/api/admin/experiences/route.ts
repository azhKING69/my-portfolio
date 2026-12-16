import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { experiences } from "@/db/schema";
import { invalidatePortfolioCache, requireAdmin } from "@/lib/admin-api";

const expSchema = z.object({
  id: z.number().optional(),
  company: z.string().trim().min(1).max(160),
  role: z.string().trim().min(1).max(160),
  period: z.string().trim().min(1).max(80),
  type: z.enum(["work", "internship", "leadership"]),
  location: z.string().trim().min(1).max(120),
  summary: z.string().trim().min(1).max(1000),
  highlights: z.array(z.string().trim().min(1)).default([]),
  content: z.string().trim().default(""),
  techStack: z.array(z.string().trim().min(1)).default([]),
  impactMetric: z.string().trim().max(120).optional().nullable(),
  featured: z.boolean().default(true),
});

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const parsed = expSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid experience payload" },
      { status: 400 }
    );
  }

  const [created] = await db
    .insert(experiences)
    .values({
      company: parsed.data.company,
      role: parsed.data.role,
      period: parsed.data.period,
      type: parsed.data.type,
      location: parsed.data.location,
      summary: parsed.data.summary,
      highlights: JSON.stringify(parsed.data.highlights),
      content: parsed.data.content,
      techStack: JSON.stringify(parsed.data.techStack),
      impactMetric: parsed.data.impactMetric || null,
      featured: parsed.data.featured,
      sortOrder: 0,
    })
    .returning();

  invalidatePortfolioCache();
  return NextResponse.json(created);
}

export async function PUT(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const parsed = expSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json(
      { error: "Invalid experience update" },
      { status: 400 }
    );
  }

  const [updated] = await db
    .update(experiences)
    .set({
      company: parsed.data.company,
      role: parsed.data.role,
      period: parsed.data.period,
      type: parsed.data.type,
      location: parsed.data.location,
      summary: parsed.data.summary,
      highlights: JSON.stringify(parsed.data.highlights),
      content: parsed.data.content,
      techStack: JSON.stringify(parsed.data.techStack),
      impactMetric: parsed.data.impactMetric || null,
      featured: parsed.data.featured,
    })
    .where(eq(experiences.id, parsed.data.id))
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

  await db.delete(experiences).where(eq(experiences.id, id));
  invalidatePortfolioCache();
  return NextResponse.json({ ok: true });
}
