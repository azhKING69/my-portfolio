import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { shelfItems } from "@/db/schema";
import { invalidatePortfolioCache, requireAdmin } from "@/lib/admin-api";

const shelfSchema = z.object({
  id: z.number().optional(),
  title: z.string().trim().min(1).max(200),
  author: z.string().trim().min(1).max(200),
  kind: z.enum(["book", "paper", "article", "honor"]),
  status: z.enum(["reading", "completed", "award"]),
  takeaway: z.string().trim().min(1).max(1000),
  url: z.string().trim().max(500).optional().nullable(),
});

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const parsed = shelfSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid shelf item" }, { status: 400 });
  }

  const [created] = await db
    .insert(shelfItems)
    .values({
      title: parsed.data.title,
      author: parsed.data.author,
      kind: parsed.data.kind,
      status: parsed.data.status,
      takeaway: parsed.data.takeaway,
      url: parsed.data.url || null,
      sortOrder: 0,
    })
    .returning();

  invalidatePortfolioCache();
  return NextResponse.json(created);
}

export async function PUT(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const parsed = shelfSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: "Invalid shelf update" }, { status: 400 });
  }

  const [updated] = await db
    .update(shelfItems)
    .set({
      title: parsed.data.title,
      author: parsed.data.author,
      kind: parsed.data.kind,
      status: parsed.data.status,
      takeaway: parsed.data.takeaway,
      url: parsed.data.url || null,
    })
    .where(eq(shelfItems.id, parsed.data.id))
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

  await db.delete(shelfItems).where(eq(shelfItems.id, id));
  invalidatePortfolioCache();
  return NextResponse.json({ ok: true });
}
