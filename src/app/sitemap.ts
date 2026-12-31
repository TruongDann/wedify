import type { MetadataRoute } from "next";
import { EDITOR_TEMPLATES } from "@/data/editorTemplates";
import { categoryHref, postHref } from "@/features/blog/links";
import { getCategories, getSitemapPosts } from "@/features/blog/wordpress";
import { GUIDES, guideHref } from "@/features/guides/guides";
import { LEGAL_DOCUMENTS } from "@/features/legal/documents";
import { legalHref } from "@/features/legal/links";
import { templateDetailHref } from "@/features/templates/catalog";
import { absoluteUrl } from "@/lib/site";

const PAGES = ["/", "/templates", "/pricing", "/video-dam-ngo", "/man-hinh-led-dam-cuoi", "/guides"];

// Dựng khi có người hỏi, vì lúc build có thể chưa nối được WordPress
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // WordPress lỗi thì các trang còn lại vẫn có trong sitemap
  const [posts, categories] = await Promise.all([getSitemapPosts(), getCategories()]).catch(() => [[], []] as const);
  return [
    ...PAGES.map((path) => ({ url: absoluteUrl(path) })),
    ...EDITOR_TEMPLATES.map((template) => ({
      url: absoluteUrl(templateDetailHref(template.id)),
      images: [absoluteUrl(template.thumbnail)],
    })),
    ...GUIDES.map((guide) => ({ url: absoluteUrl(guideHref(guide.slug)), lastModified: guide.updatedAt })),
    ...LEGAL_DOCUMENTS.map((doc) => ({ url: absoluteUrl(legalHref(doc.slug)), lastModified: doc.updatedAt })),
    ...(posts.length ? [{ url: absoluteUrl("/blog"), lastModified: posts[0].updatedAt }] : []),
    ...categories.map((category) => ({ url: absoluteUrl(categoryHref(category.slug)) })),
    ...posts.map((post) => ({
      url: absoluteUrl(postHref(post.slug)),
      lastModified: post.updatedAt,
      images: post.image ? [post.image] : undefined,
    })),
  ];
}
