import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { updates } from "@/db/schema";
import { invalidatePortfolioCache, requireAdmin } from "@/lib/admin-api";

const createSchema = z.object({
  category: z.enum(["TIL", "Build", "CP", "Career", "Reading"]),
  title: z.string().trim().max(160).optional().nullable(),
  content: z.string().trim().min(1).max(4000),
  linkUrl: z.string().trim().max(500).optional().nullable(),
  linkLabel: z.string().trim().max(120).optional().nullable(),
  pinned: z.boolean().optional(),
});

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const parsed = createSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const [created] = await db
    .insert(updates)
    .values({
      category: parsed.data.category,
      title: parsed.data.title || null,
      content: parsed.data.content,
      linkUrl: parsed.data.linkUrl || null,
      linkLabel: parsed.data.linkLabel || null,
      pinned: parsed.data.pinned ?? false,
      createdAt: new Date(),
    })
    .returning();

  invalidatePortfolioCache();
  return NextResponse.json(created);
}

export async function PATCH(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = (await req.json().catch(() => ({}))) as {
    id?: number;
    pinned?: boolean;
  };
  if (!body.id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  const [updated] = await db
    .update(updates)
    .set({ pinned: Boolean(body.pinned) })
    .where(eq(updates.id, body.id))
    .returning();

  invalidatePortfolioCache();
  return NextResponse.json(updated);
}

export async function DELETE(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  await db.delete(updates).where(eq(updates.id, id));
  invalidatePortfolioCache();
  return NextResponse.json({ ok: true });
}
