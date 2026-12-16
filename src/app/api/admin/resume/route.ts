import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { resumeAssets } from "@/db/schema";
import { invalidatePortfolioCache, requireAdmin } from "@/lib/admin-api";

const MAX_RESUME_BYTES = 4 * 1024 * 1024;

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const formData = await req.formData().catch(() => null);
  const file = formData?.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No PDF file provided" }, { status: 400 });
  }

  if (file.size > MAX_RESUME_BYTES) {
    return NextResponse.json(
      { error: "PDF file must be under 4MB" },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!buffer.subarray(0, 4).toString("utf8").startsWith("%PDF")) {
    return NextResponse.json(
      { error: "Uploaded file is not a valid PDF" },
      { status: 400 }
    );
  }

  const now = new Date();
  await db
    .insert(resumeAssets)
    .values({
      id: 1,
      filename: file.name || "Azizul_Hoque_Resume.pdf",
      dataBase64: buffer.toString("base64"),
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: resumeAssets.id,
      set: {
        filename: file.name || "Azizul_Hoque_Resume.pdf",
        dataBase64: buffer.toString("base64"),
        updatedAt: now,
      },
    });

  invalidatePortfolioCache();
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  const denied = await requireAdmin();
  if (denied) return denied;

  await db.delete(resumeAssets).where(eq(resumeAssets.id, 1));
  invalidatePortfolioCache();
  return NextResponse.json({ ok: true });
}
