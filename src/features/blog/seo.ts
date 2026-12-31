import "server-only";
import type { Metadata } from "next";
import { parseFragment } from "parse5";
import { absoluteUrl, DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";
import { toSiteUrl, wordpressFetch, type Post } from "./wordpress";

/** Phần `<head>` do Rank Math tạo cho một địa chỉ WordPress, đã đổi sang địa chỉ website */
interface RankMathHead {
  title?: string;
  canonical?: string;
  meta: Map<string, string>;
  schema?: unknown;
}

const decodeEntity = (entity: string) => {
  const [node] = parseFragment(entity).childNodes;
  return node && "value" in node ? node.value : entity;
};
/** Rank Math để nguyên mã HTML (`&ndash;`, `&amp;`) trong JSON-LD */
const decodeSchema = (json: string) =>
  JSON.parse(json, (_, value) =>
    typeof value === "string" ? value.replace(/&(#\d+|#x[\da-f]+|\w+);/gi, (entity) => decodeEntity(entity)) : value,
  );

/** `null` khi chưa cài Rank Math hoặc chưa bật "Headless CMS Support": trang dùng tiêu đề, trích dẫn của bài. */
async function getRankMathHead(link: string): Promise<RankMathHead | null> {
  const data = await wordpressFetch<{ success: boolean; head: string }>(`/rankmath/v1/getHead?url=${encodeURIComponent(link)}`);
  if (!data?.success) return null;

  const head: RankMathHead = { meta: new Map() };
  for (const node of parseFragment(data.head).childNodes) {
    if (!("tagName" in node)) continue;
    const attributes = Object.fromEntries(node.attrs.map((item) => [item.name, item.value]));
    const text = node.childNodes.map((child) => ("value" in child ? child.value : "")).join("");
    if (node.tagName === "title") head.title = text.trim();
    if (node.tagName === "link" && attributes.rel === "canonical") head.canonical = toSiteUrl(attributes.href);
    if (node.tagName === "script" && attributes.type === "application/ld+json") {
      try {
        head.schema = decodeSchema(toSiteUrl(JSON.stringify(JSON.parse(text))));
      } catch {
        // Schema hỏng thì bỏ qua, trang tự dựng schema bài viết
      }
    }
    const key = attributes.property ?? attributes.name;
    if (node.tagName === "meta" && key && !head.meta.has(key)) head.meta.set(key, toSiteUrl(attributes.content ?? ""));
  }
  return head;
}

const articleSchema = (post: Post, path: string) => ({
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: post.title,
  description: post.excerpt,
  image: post.image ? [absoluteUrl(post.image.url)] : undefined,
  datePublished: post.publishedAt,
  dateModified: post.updatedAt,
  author: { "@type": "Person", name: post.author },
  publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
  mainEntityOfPage: absoluteUrl(path),
  inLanguage: "vi",
});

/** Metadata và schema của một bài: ưu tiên những gì khai báo trong Rank Math. */
export async function getPostSeo(post: Post, path: string): Promise<{ metadata: Metadata; schema: unknown }> {
  const head = await getRankMathHead(post.link);
  const meta = (key: string) => head?.meta.get(key) || undefined;
  const title = head?.title || `${post.title} – ${SITE_NAME}`;
  const description = meta("description") ?? post.excerpt;
  const image = meta("og:image") ?? post.image?.url ?? DEFAULT_OG_IMAGE.url;
  const size = meta("og:image") ? { width: Number(meta("og:image:width")) || undefined, height: Number(meta("og:image:height")) || undefined } : {};
  const robots = meta("robots") ?? "";

  return {
    metadata: {
      title,
      description,
      alternates: { canonical: head?.canonical ?? path },
      robots: {
        index: !post.noindex && !/noindex/.test(robots),
        follow: !/nofollow/.test(robots),
        googleBot: { "max-image-preview": "large", "max-snippet": -1 },
      },
      openGraph: {
        type: "article",
        siteName: SITE_NAME,
        locale: "vi_VN",
        title: meta("og:title") ?? title,
        description: meta("og:description") ?? description,
        url: path,
        images: [{ url: image, ...size, alt: post.image?.alt || post.title }],
        publishedTime: post.publishedAt,
        modifiedTime: post.updatedAt,
      },
      twitter: {
        card: "summary_large_image",
        title: meta("twitter:title") ?? title,
        description: meta("twitter:description") ?? description,
        images: [meta("twitter:image") ?? image],
      },
    },
    schema: head?.schema ?? articleSchema(post, path),
  };
}

/** Tiêu đề, mô tả của trang chuyên mục nếu có khai báo trong Rank Math */
export async function getCategorySeo(link: string): Promise<{ title?: string; description?: string; noindex: boolean }> {
  const head = await getRankMathHead(link);
  return {
    title: head?.title,
    description: head?.meta.get("description"),
    noindex: /noindex/.test(head?.meta.get("robots") ?? ""),
  };
}
