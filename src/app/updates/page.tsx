import type { Metadata } from "next";
import { Suspense } from "react";
import { UpdatesFeed } from "@/components/updates-feed";
import { getUpdates } from "@/lib/data";

export const metadata: Metadata = {
  title: "Updates",
  description:
    "Engineering log, TILs, competitive programming milestones, and builds by Azizul Hoque.",
};

async function UpdatesList() {
  const items = await getUpdates();
  return <UpdatesFeed items={items} />;
}

export default function UpdatesPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 pt-12 sm:px-6 sm:pt-14">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--fg)] sm:text-3xl">
          Updates
        </h1>
      </header>

      <div className="mt-8">
        <Suspense
          fallback={
            <div className="h-64 animate-pulse rounded bg-[var(--surface-muted)]" />
          }
        >
          <UpdatesList />
        </Suspense>
      </div>
    </div>
  );
}
