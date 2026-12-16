import type { Metadata } from "next";
import { Suspense } from "react";
import { WritingExplorer } from "@/components/writing-explorer";
import { getPublishedPosts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Writing",
  description:
    "Technical essays, system architecture breakdowns, performance optimizations, and engineering notes by Azizul Hoque.",
};

async function WritingData() {
  const posts = await getPublishedPosts();
  return <WritingExplorer posts={posts} />;
}

export default function WritingPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 pt-12 sm:px-6 sm:pt-14">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--fg)] sm:text-3xl">
          Writing
        </h1>
      </header>

      <div className="mt-8">
        <Suspense
          fallback={
            <div className="h-64 animate-pulse rounded bg-[var(--surface-muted)]" />
          }
        >
          <WritingData />
        </Suspense>
      </div>
    </div>
  );
}
