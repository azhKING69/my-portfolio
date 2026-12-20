import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { PostEngagement } from "@/components/post-engagement";
import { getPostBySlug } from "@/lib/data";
import { formatDate, slugify } from "@/lib/utils";

function extractHeadings(markdown: string) {
  const lines = markdown.split("\n");
  const headings: { level: number; text: string; id: string }[] = [];
  let inCode = false;

  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;

    const match = line.match(/^(#{2,3})\s+(.+)$/);
    if (match) {
      const text = match[2].replace(/`/g, "").trim();
      headings.push({
        level: match[1].length,
        text,
        id: slugify(text),
      });
    }
  }
  return headings;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post || !post.published) return { title: "Article Not Found" };

  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      images: [
        `/api/og?title=${encodeURIComponent(post.title)}&tag=${encodeURIComponent(
          post.tagsList[0] ?? "Engineering"
        )}`,
      ],
    },
  };
}

async function ArticleBody({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post || !post.published) notFound();

  const headings = extractHeadings(post.content);

  return (
    <div className="w-full px-5 pb-16 pt-12 sm:px-8 lg:px-12 xl:px-16">
      <Link
        href="/writing"
        className="inline-flex items-center gap-1.5 text-sm text-[var(--fg-subtle)] transition-colors hover:text-[var(--hover-fg)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Writing
      </Link>

      <header className="mt-6 max-w-4xl border-b border-[var(--border)] pb-8">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm tracking-tight text-[var(--fg-subtle)]">
          <span>{formatDate(post.publishedAt ?? post.createdAt)}</span>
          <span>·</span>
          <span>{post.readingTime} min read</span>
          <span>·</span>
          <span>{post.tagsList.join(" · ")}</span>
        </div>

        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--fg)] sm:text-4xl sm:leading-[1.18]">
          {post.title}
        </h1>
        <p className="mt-3 text-lg leading-relaxed text-[var(--fg-muted)]">
          {post.excerpt}
        </p>

        <div className="mt-5">
          <PostEngagement
            slug={post.slug}
            initialViews={post.views}
            initialLikes={post.likes}
          />
        </div>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_220px]">
        <article className="min-w-0 max-w-[78ch]">
          <MarkdownRenderer content={post.content} />
        </article>

        {headings.length > 0 && (
          <aside className="hidden lg:block">
            <div className="sticky top-20 border-l border-[var(--border)] pl-4">
              <div className="text-sm font-medium text-[var(--fg)]">
                On this page
              </div>
              <nav className="mt-3 space-y-2 text-sm">
                {headings.map((h) => (
                  <a
                    key={h.id}
                    href={`#${h.id}`}
                    className={`block leading-snug text-[var(--fg-subtle)] transition-colors hover:text-[var(--hover-fg)] ${
                      h.level === 3 ? "pl-3" : ""
                    }`}
                  >
                    {h.text}
                  </a>
                ))}
              </nav>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

export default function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="w-full px-5 py-12 sm:px-8 lg:px-12 xl:px-16">
          <div className="h-8 w-80 animate-pulse rounded bg-[var(--surface-muted)]" />
        </div>
      }
    >
      <ArticleBody params={params} />
    </Suspense>
  );
}
