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
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-[var(--border)] pb-8 text-[15px]">
        <CopyEmailButton email={profile.email} />
        <a
          href={profile.linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="link-editorial inline-flex items-center gap-1"
        >
          LinkedIn
          <ArrowUpRight className="h-4 w-4 text-[var(--fg-subtle)]" />
        </a>
        <a
          href={profile.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="link-editorial inline-flex items-center gap-1"
        >
          GitHub
          <ArrowUpRight className="h-4 w-4 text-[var(--fg-subtle)]" />
        </a>
      </div>

      <ContactForm />
    </div>
  );
}

export default function ContactPage() {
  return (
    <div className="w-full px-5 pb-16 pt-12 sm:px-8 sm:pt-14 lg:px-12 xl:px-16">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--fg)] sm:text-4xl">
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
