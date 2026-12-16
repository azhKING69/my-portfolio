import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { contactMessages } from "@/db/schema";

const schema = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(120),
  email: z.string().trim().email("Please enter a valid email address.").max(180),
  subject: z.string().trim().min(1, "Please enter a subject.").max(200),
  message: z.string().trim().min(1, "Please enter a message.").max(5000),
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message || "Please check your form entries." },
      { status: 400 }
    );
  }

  await db.insert(contactMessages).values({
    ...parsed.data,
    read: false,
    createdAt: new Date(),
  });

  return NextResponse.json({ ok: true });
}
