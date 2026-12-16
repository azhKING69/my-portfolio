import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactForm } from "@/components/contact-form";
import { CopyEmailButton } from "@/components/copy-email-button";
import { getSiteProfile } from "@/lib/data";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Azizul Hoque.",
};

async function ContactContent() {
  const profile = await getSiteProfile();
  if (!profile) return null;

  return (
    <div className="mt-8 space-y-10">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-[var(--border)] pb-8 text-sm">
        <CopyEmailButton email={profile.email} />
        <a
          href={profile.linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="link-editorial inline-flex items-center gap-1"
        >
          LinkedIn
          <ArrowUpRight className="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
        </a>
        <a
          href={profile.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="link-editorial inline-flex items-center gap-1"
        >
          GitHub
          <ArrowUpRight className="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
        </a>
      </div>

      <ContactForm />
    </div>
  );
}

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 pt-12 sm:px-6 sm:pt-14">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--fg)] sm:text-3xl">
          Contact
        </h1>
      </header>

      <Suspense
        fallback={
          <div className="mt-8 h-64 animate-pulse rounded bg-[var(--surface-muted)]" />
        }
      >
        <ContactContent />
      </Suspense>
    </div>
  );
}
