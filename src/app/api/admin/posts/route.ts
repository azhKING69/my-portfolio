import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { invalidatePortfolioCache, requireAdmin } from "@/lib/admin-api";
import { estimateReadingTime, slugify } from "@/lib/utils";

const postSchema = z.object({
  id: z.number().optional(),
  slug: z.string().trim().optional(),
  title: z.string().trim().min(1).max(200),
  excerpt: z.string().trim().min(1).max(600),
  content: z.string().trim().min(1),
  tags: z.array(z.string().trim().min(1)).default([]),
  published: z.boolean().default(false),
  featured: z.boolean().default(false),
});

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const parsed = postSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid post payload" }, { status: 400 });
  }

  const now = new Date();
  const slug = slugify(parsed.data.slug || parsed.data.title) || `post-${Date.now()}`;
  const readingTime = estimateReadingTime(parsed.data.content);

  const [created] = await db
    .insert(posts)
    .values({
      slug,
      title: parsed.data.title,
      excerpt: parsed.data.excerpt,
      content: parsed.data.content,
      tags: JSON.stringify(parsed.data.tags),
      readingTime,
      published: parsed.data.published,
      featured: parsed.data.featured,
      views: 0,
      likes: 0,
      publishedAt: parsed.data.published ? now : null,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  invalidatePortfolioCache();
  return NextResponse.json(created);
}

export async function PUT(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const parsed = postSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: "Invalid post update" }, { status: 400 });
  }

  const now = new Date();
  const existing = await db
    .select()
    .from(posts)
    .where(eq(posts.id, parsed.data.id));
  const current = existing[0];
  if (!current) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  const slug = slugify(parsed.data.slug || parsed.data.title) || current.slug;
  const readingTime = estimateReadingTime(parsed.data.content);

  const [updated] = await db
    .update(posts)
    .set({
      slug,
      title: parsed.data.title,
      excerpt: parsed.data.excerpt,
      content: parsed.data.content,
      tags: JSON.stringify(parsed.data.tags),
      readingTime,
      published: parsed.data.published,
      featured: parsed.data.featured,
      publishedAt:
        parsed.data.published && !current.publishedAt ? now : current.publishedAt,
      updatedAt: now,
    })
    .where(eq(posts.id, parsed.data.id))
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

  await db.delete(posts).where(eq(posts.id, id));
  invalidatePortfolioCache();
  return NextResponse.json({ ok: true });
}
