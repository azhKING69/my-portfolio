import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { siteProfile } from "@/db/schema";
import { invalidatePortfolioCache, requireAdmin } from "@/lib/admin-api";

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = (await req.json().catch(() => ({}))) as { handle?: string };
  const handle = body.handle?.trim();
  if (!handle) {
    return NextResponse.json(
      { error: "Codeforces handle is required" },
      { status: 400 }
    );
  }

  try {
    const res = await fetch(
      `https://codeforces.com/api/user.info?handles=${encodeURIComponent(handle)}`,
      { cache: "no-store" }
    );
    const data = (await res.json()) as {
      status: string;
      comment?: string;
      result?: Array<{
        handle: string;
        rating?: number;
        maxRating?: number;
        rank?: string;
      }>;
    };

    if (data.status !== "OK" || !data.result?.[0]) {
      return NextResponse.json(
        { error: data.comment || "Could not find Codeforces user" },
        { status: 404 }
      );
    }

    const user = data.result[0];
    const rankTitle = user.rank
      ? user.rank
          .split(" ")
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ")
      : "Unrated";

    const [updated] = await db
      .update(siteProfile)
      .set({
        codeforcesHandle: user.handle,
        codeforcesRating: user.rating ?? 0,
        codeforcesMaxRating: user.maxRating ?? user.rating ?? 0,
        codeforcesRank: rankTitle,
        updatedAt: new Date(),
      })
      .where(eq(siteProfile.id, 1))
      .returning();

    invalidatePortfolioCache();
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json(
      { error: "Failed to reach Codeforces API" },
      { status: 502 }
    );
  }
}
