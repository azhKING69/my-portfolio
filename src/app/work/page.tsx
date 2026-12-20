import type { Metadata } from "next";
import { Suspense } from "react";
import { WorkExplorer } from "@/components/work-explorer";
import { getExperiences, getProjects } from "@/lib/data";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Experience at InMobi, internships, engineering projects, hackathons, and research by Azizul Hoque.",
};

async function WorkData({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const [{ tab }, experiences, projects] = await Promise.all([
    searchParams,
    getExperiences(),
    getProjects(),
  ]);

  return (
    <WorkExplorer
      experiences={experiences}
      projects={projects}
      initialTab={tab}
    />
  );
}

export default function WorkPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  return (
    <div className="w-full px-5 pb-16 pt-12 sm:px-8 sm:pt-14 lg:px-12 xl:px-16">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--fg)] sm:text-4xl">
          Work
        </h1>
      </header>

      <div className="mt-8">
        <Suspense
          fallback={
            <div className="h-64 animate-pulse rounded bg-[var(--surface-muted)]" />
          }
        >
          <WorkData searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
