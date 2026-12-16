import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { siteProfile } from "@/db/schema";
import { invalidatePortfolioCache, requireAdmin } from "@/lib/admin-api";

const profileSchema = z.object({
  name: z.string().trim().min(1),
  headline: z.string().trim().min(1),
  subheadline: z.string().trim().min(1),
  currentRole: z.string().trim().min(1),
  currentCompany: z.string().trim().min(1),
  location: z.string().trim().min(1),
  email: z.string().trim().email(),
  statusText: z.string().trim().min(1),
  statusActive: z.boolean(),
  bio: z.string().trim().min(1),
  nowContent: z.string().trim().min(1),
  githubUrl: z.string().trim().min(1),
  linkedinUrl: z.string().trim().min(1),
  codeforcesHandle: z.string().trim().min(1),
  codeforcesRating: z.number().int().min(0),
  codeforcesMaxRating: z.number().int().min(0),
  codeforcesRank: z.string().trim().min(1),
  leetcodeHandle: z.string().trim().min(1),
  leetcodeSolved: z.number().int().min(0),
  leetcodeRating: z.number().int().min(0),
  dsaTotalSolved: z.string().trim().min(1),
});

export async function PUT(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const parsed = profileSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid profile fields" },
      { status: 400 }
    );
  }

  const [updated] = await db
    .update(siteProfile)
    .set({
      ...parsed.data,
      updatedAt: new Date(),
    })
    .where(eq(siteProfile.id, 1))
    .returning();

  invalidatePortfolioCache();
  return NextResponse.json(updated);
}
