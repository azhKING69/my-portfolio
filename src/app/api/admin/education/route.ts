import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { educationItems } from "@/db/schema";
import { invalidatePortfolioCache, requireAdmin } from "@/lib/admin-api";

const schema = z.object({
  id: z.number().optional(),
  year: z.string().trim().min(1).max(60),
  institution: z.string().trim().min(1).max(200),
  detail: z.string().trim().min(1).max(300),
});

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid education item" }, { status: 400 });
  }

  const [created] = await db
    .insert(educationItems)
    .values({
      year: parsed.data.year,
      institution: parsed.data.institution,
      detail: parsed.data.detail,
      sortOrder: 0,
    })
    .returning();

  invalidatePortfolioCache();
  return NextResponse.json(created);
}

export async function PUT(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: "Invalid education update" }, { status: 400 });
  }

  const [updated] = await db
    .update(educationItems)
    .set({
      year: parsed.data.year,
      institution: parsed.data.institution,
      detail: parsed.data.detail,
    })
    .where(eq(educationItems.id, parsed.data.id))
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

  await db.delete(educationItems).where(eq(educationItems.id, id));
  invalidatePortfolioCache();
  return NextResponse.json({ ok: true });
}
