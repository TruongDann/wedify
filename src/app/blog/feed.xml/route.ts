import { postHref } from "@/features/blog/links";
import { getPosts } from "@/features/blog/wordpress";
import { absoluteUrl } from "@/lib/site";

const escapeXml = (text: string) =>
  text.replace(/[<>&'"]/g, (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[char] ?? char);

export const dynamic = "force-dynamic";

export async function GET() {
  const { items } = await getPosts({ perPage: 30 });
  const entries = items
    .filter((post) => !post.noindex)
    .map(
      (post) => `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${absoluteUrl(postHref(post.slug))}</link>
      <guid isPermaLink="true">${absoluteUrl(postHref(post.slug))}</guid>
      <pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>
      <description>${escapeXml(post.excerpt)}</description>
    </item>`,
    )
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Cẩm nang cưới – Wedify</title>
    <link>${absoluteUrl("/blog")}</link>
    <description>Kinh nghiệm chuẩn bị đám cưới từ Wedify</description>
    <language>vi</language>
    <atom:link href="${absoluteUrl("/blog/feed.xml")}" rel="self" type="application/rss+xml" />
${entries}
  </channel>
</rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
