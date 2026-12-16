"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { RelativeTime } from "@/components/relative-time";

export interface UpdateDTO {
  id: number;
  category: "TIL" | "Build" | "CP" | "Career" | "Reading";
  title: string | null;
  content: string;
  linkUrl: string | null;
  linkLabel: string | null;
  pinned: boolean;
  createdAt: Date | string;
}

const CATEGORIES = ["All", "Career", "Build", "CP", "TIL", "Reading"] as const;

export function UpdatesFeed({ items }: { items: UpdateDTO[] }) {
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>("All");

  const filtered = useMemo(() => {
    if (filter === "All") return items;
    return items.filter((item) => item.category === filter);
  }, [items, filter]);

  return (
    <div>
      <div className="flex flex-wrap gap-6 border-b border-[var(--border)]">
        {CATEGORIES.map((cat) => {
          const active = filter === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`-mb-px border-b-2 pb-2.5 text-sm transition-colors ${
                active
                  ? "border-[var(--accent)] font-medium text-[var(--fg)]"
                  : "border-transparent text-[var(--fg-muted)] hover:text-[var(--fg)]"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="mt-8 space-y-6 border-l border-[var(--border)] pl-6">
        {filtered.length === 0 ? (
          <p className="py-8 text-sm text-[var(--fg-muted)]">
            No updates in this category yet.
          </p>
        ) : (
          filtered.map((item) => {
            const isInternal = item.linkUrl?.startsWith("/");
            return (
              <article
                key={item.id}
                className="relative rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5"
              >
                <span className="absolute -left-[29px] top-6 h-2.5 w-2.5 rounded-full border-2 border-[var(--bg)] bg-[var(--accent)]" />

                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[var(--fg-subtle)]">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-[var(--accent)]">
                      {item.category}
                    </span>
                    {item.pinned && (
                      <>
                        <span>·</span>
                        <span>Pinned</span>
                      </>
                    )}
                  </div>
                  <RelativeTime date={item.createdAt} />
                </div>

                {item.title && (
                  <h2 className="mt-2 text-base font-semibold text-[var(--fg)]">
                    {item.title}
                  </h2>
                )}

                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[var(--fg-muted)]">
                  {item.content}
                </p>

                {item.linkUrl && (
                  <div className="mt-3">
                    {isInternal ? (
                      <Link
                        href={item.linkUrl}
                        className="link-editorial inline-flex items-center gap-1 text-xs"
                      >
                        {item.linkLabel || item.linkUrl}
                        <ArrowUpRight className="h-3 w-3 text-[var(--fg-subtle)]" />
                      </Link>
                    ) : (
                      <a
                        href={item.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-editorial inline-flex items-center gap-1 text-xs"
                      >
                        {item.linkLabel || item.linkUrl}
                        <ArrowUpRight className="h-3 w-3 text-[var(--fg-subtle)]" />
                      </a>
                    )}
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
