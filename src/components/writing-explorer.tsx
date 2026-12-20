"use client";

import { ArrowRight, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { formatDate } from "@/lib/utils";

export interface PostSummaryDTO {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  tagsList: string[];
  readingTime: number;
  views: number;
  likes: number;
  publishedAt: Date | string | null;
  createdAt: Date | string;
}

export function WritingExplorer({ posts }: { posts: PostSummaryDTO[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter(
      (post) =>
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.tagsList.some((t) => t.toLowerCase().includes(q))
    );
  }, [posts, query]);

  return (
    <div>
      <div className="border-b border-[var(--border)] pb-5">
        <div className="relative w-full">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-subtle)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles by title, summary, or tag..."
            className="h-11 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] pl-10 pr-4 text-[15px] text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {filtered.length === 0 ? (
          <p className="rounded-lg border border-[var(--border)] bg-[var(--surface)] py-12 text-center text-[15px] text-[var(--fg-muted)]">
            No articles match your search.
          </p>
        ) : (
          filtered.map((post) => (
            <Link
              key={post.id}
              href={`/writing/${post.slug}`}
              className="group block rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--border-strong)] sm:p-6"
            >
              <div className="flex items-center justify-between gap-4 text-xs tracking-tight text-[var(--fg-subtle)]">
                <span>
                  {formatDate(post.publishedAt ?? post.createdAt)} ·{" "}
                  {post.readingTime} min read
                </span>
                <span>{post.views} views</span>
              </div>

              <h2 className="mt-2 text-lg font-semibold tracking-tight text-[var(--fg)] group-hover:text-[var(--hover-fg)]">
                {post.title}
              </h2>

              <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--fg-muted)]">
                {post.excerpt}
              </p>

              <div className="mt-4 flex items-center justify-between gap-4 border-t border-[var(--border)] pt-3.5 text-sm">
                <span className="font-mono text-xs text-[var(--fg-subtle)]">
                  {post.tagsList.join(" · ")}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1.5 font-medium text-[var(--fg)] group-hover:text-[var(--hover-fg)]">
                  Read article
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
