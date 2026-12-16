import { eq, sql } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { posts } from "@/db/schema";

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const body = (await req.json().catch(() => ({}))) as { action?: string };

  if (body.action === "like") {
    const updated = await db
      .update(posts)
      .set({ likes: sql`${posts.likes} + 1` })
      .where(eq(posts.slug, slug))
      .returning({ views: posts.views, likes: posts.likes });

    if (!updated[0]) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    revalidateTag("portfolio", "max");
    return NextResponse.json(updated[0]);
  }

  if (body.action === "view") {
    const updated = await db
      .update(posts)
      .set({ views: sql`${posts.views} + 1` })
      .where(eq(posts.slug, slug))
      .returning({ views: posts.views, likes: posts.likes });

    if (!updated[0]) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    revalidateTag("portfolio", "max");
    return NextResponse.json(updated[0]);
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
