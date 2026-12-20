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
    <div className="w-full px-5 pb-16 pt-12 sm:px-8 sm:pt-14 lg:px-12 xl:px-16">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--fg)] sm:text-4xl">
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
