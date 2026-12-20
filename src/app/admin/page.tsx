import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminStudio } from "@/components/admin-studio";
import { isAdminAuthenticated } from "@/lib/auth";
import { getAdminSnapshot } from "@/lib/data";

async function AdminGate() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    notFound();
  }
  const snapshot = await getAdminSnapshot();
  return <AdminStudio snapshot={snapshot} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full px-5 py-12 sm:px-8 lg:px-12 xl:px-16">
          <div className="h-10 w-64 animate-pulse rounded bg-[var(--surface-muted)]" />
        </div>
      }
    >
      <AdminGate />
    </Suspense>
  );
}
