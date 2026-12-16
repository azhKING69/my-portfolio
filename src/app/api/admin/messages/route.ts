import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { contactMessages } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-api";

export async function PATCH(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = (await req.json().catch(() => ({}))) as {
    id?: number;
    read?: boolean;
  };
  if (!body.id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  const [updated] = await db
    .update(contactMessages)
    .set({ read: Boolean(body.read) })
    .where(eq(contactMessages.id, body.id))
    .returning();

  return NextResponse.json(updated);
}

export async function DELETE(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  await db.delete(contactMessages).where(eq(contactMessages.id, id));
  return NextResponse.json({ ok: true });
}
