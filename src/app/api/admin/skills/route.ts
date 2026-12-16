import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { skillGroups } from "@/db/schema";
import { invalidatePortfolioCache, requireAdmin } from "@/lib/admin-api";

const schema = z.object({
  id: z.number().optional(),
  label: z.string().trim().min(1).max(120),
  items: z.string().trim().min(1).max(1000),
});

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid skill group" }, { status: 400 });
  }

  const [created] = await db
    .insert(skillGroups)
    .values({
      label: parsed.data.label,
      items: parsed.data.items,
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
    return NextResponse.json({ error: "Invalid skill update" }, { status: 400 });
  }

  const [updated] = await db
    .update(skillGroups)
    .set({
      label: parsed.data.label,
      items: parsed.data.items,
    })
    .where(eq(skillGroups.id, parsed.data.id))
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

  await db.delete(skillGroups).where(eq(skillGroups.id, id));
  invalidatePortfolioCache();
  return NextResponse.json({ ok: true });
}
