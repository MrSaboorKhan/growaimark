import { getDb } from "../../lib/db";
import { listForFeed } from "../../lib/blog";
import { site } from "../../lib/site";

export const dynamic = "force-dynamic";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET() {
  const posts = await listForFeed(getDb(), 20);
  const items = posts
    .map(
      (p) => `  <item>
    <title>${esc(p.title)}</title>
    <link>${site.url}/blog/${p.slug}</link>
    <guid isPermaLink="true">${site.url}/blog/${p.slug}</guid>
    <pubDate>${new Date((p.publishedAt ?? 0) * 1000).toUTCString()}</pubDate>
    ${p.categoryName ? `<category>${esc(p.categoryName)}</category>` : ""}
    <description>${esc(p.excerpt)}</description>
  </item>`,
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
  <title>${esc(site.name)} Blog</title>
  <link>${site.url}/blog</link>
  <description>Practical digital marketing guides, tools and strategies to help businesses grow.</description>
  <language>en</language>
${items}
</channel>
</rss>`;

  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=900" } });
}
