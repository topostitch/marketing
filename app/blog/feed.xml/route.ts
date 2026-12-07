import { getPublishedPosts } from "@/lib/blog";
import { canonical } from "@/lib/seo";

export const dynamic = "force-static";

function esc(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function GET() {
  const items = getPublishedPosts()
    .map((post) => {
      const url = canonical(`/blog/${post.slug}`);
      return `    <item>
      <title>${esc(post.title)}</title>
      <link>${url}</link>
      <guid>${url}</guid>
      <pubDate>${new Date(`${post.date}T12:00:00Z`).toUTCString()}</pubDate>
      <description>${esc(post.description)}</description>
    </item>`;
    })
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>TopoStitch Blog</title>
    <link>${canonical("/blog")}</link>
    <description>Notes on 3D product models, GLB and USDZ, AR, and preparing assets for ecommerce.</description>
    <language>en-us</language>
    <atom:link href="${canonical("/blog/feed.xml")}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;
  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
