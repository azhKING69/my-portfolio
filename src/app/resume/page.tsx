import type { Metadata } from "next";
import { Suspense } from "react";
import { PrintResumeButton } from "@/components/print-resume-button";
import { getResumeDocument, hasCustomResumeAsset } from "@/lib/data";

export const metadata: Metadata = {
  title: "Resume",
  description: "Engineering resume of Azizul Hoque.",
};

async function ResumeDocument() {
  const [customPdfExists, resume] = await Promise.all([
    hasCustomResumeAsset(),
    getResumeDocument(),
  ]);

  const visibleSections = resume.sections.filter((s) => s.visible);

  return (
    <div className="w-full px-5 pb-16 pt-8 sm:px-8 lg:px-12 xl:px-16">
      <div className="no-print mb-6 flex items-center justify-end">
        <PrintResumeButton />
      </div>

      {customPdfExists ? (
        <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
          <iframe
            src="/api/resume/pdf?inline=1"
            title="Resume PDF"
            className="h-[82vh] w-full"
          />
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10 print:border-0 print:p-0">
          {/* Header */}
          <header className="border-b border-[var(--border)] pb-5">
            <h1 className="text-3xl font-bold tracking-tight text-[var(--fg)]">
              {resume.fullName}
            </h1>
            {resume.subtitle && (
              <p className="mt-1.5 text-base text-[var(--fg-muted)]">
                {resume.subtitle}
              </p>
            )}
            {resume.contactLine && (
              <div className="mt-2 font-mono text-sm text-[var(--fg-subtle)]">
                {resume.contactLine}
              </div>
            )}
            {resume.summary && (
              <p className="mt-3 text-[15px] leading-relaxed text-[var(--fg-muted)]">
                {resume.summary}
              </p>
            )}
          </header>

          {/* Independent Editable Resume Sections */}
          {visibleSections.map((section, idx) => (
            <section
              key={section.id}
              className={idx === 0 ? "mt-6" : "mt-7 border-t border-[var(--border)] pt-5"}
            >
              <h2 className="font-mono text-sm font-semibold uppercase tracking-wider text-[var(--accent)]">
                {section.title}
              </h2>

              <div className="mt-3.5 space-y-5">
                {section.entries.map((entry) => (
                  <div key={entry.id}>
                    {(entry.title || entry.period) && (
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="text-base font-semibold text-[var(--fg)]">
                          {entry.title}
                        </div>
                        {entry.period && (
                          <div className="text-xs tracking-tight text-[var(--fg-subtle)]">
                            {entry.period}
                          </div>
                        )}
                      </div>
                    )}

                    {entry.subtitle && (
                      <p className="mt-1 text-[15px] leading-relaxed text-[var(--fg-muted)]">
                        {entry.subtitle}
                      </p>
                    )}

                    {entry.bullets.length > 0 && (
                      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-[var(--fg-muted)]">
                        {entry.bullets.map((bullet, bIdx) => (
                          <li key={bIdx}>{bullet}</li>
                        ))}
                      </ul>
                    )}

                    {entry.footer && (
                      <div className="mt-1.5 font-mono text-xs text-[var(--fg-subtle)]">
                        {entry.footer}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ResumePage() {
  return (
    <Suspense
      fallback={
        <div className="w-full px-5 py-12 sm:px-8 lg:px-12 xl:px-16">
          <div className="h-96 animate-pulse rounded-xl bg-[var(--surface-muted)]" />
        </div>
      }
    >
      <ResumeDocument />
    </Suspense>
  );
}
