import { getPublishedPosts, getSiteProfile } from "@/lib/data";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(req: Request) {
  const origin = new URL(req.url).origin;
  const [profile, posts] = await Promise.all([
    getSiteProfile(),
    getPublishedPosts(),
  ]);

  const itemsXml = posts
    .map((post) => {
      const link = `${origin}/writing/${post.slug}`;
      const pubDate = new Date(
        post.publishedAt ?? post.createdAt
      ).toUTCString();
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid>${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(post.excerpt)}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(profile?.name ?? "Azizul Hoque")} · Technical Writing</title>
    <link>${escapeXml(origin)}</link>
    <description>${escapeXml(profile?.subheadline ?? "Systems & Applied AI Engineering Notes")}</description>
${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=600, stale-while-revalidate=1200",
    },
  });
}
