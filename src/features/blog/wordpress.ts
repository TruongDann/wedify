import "server-only";
import { SITE_URL } from "@/lib/site";

/**
 * Đọc bài viết từ WordPress (plugin `wordpress/mu-plugins/wedify-headless`). WordPress chỉ là nơi soạn bài và làm SEO,
 * người đọc xem ở /blog. Chưa đặt `WORDPRESS_URL` thì blog coi như chưa có bài.
 */

const WORDPRESS_URL = (process.env.WORDPRESS_URL ?? "").replace(/\/+$/, "");
export const WORDPRESS_SECRET = process.env.WORDPRESS_SECRET ?? "";

/** Mọi dữ liệu blog dùng chung nhãn này; WordPress gọi /api/blog/revalidate là làm mới tất cả */
export const BLOG_TAG = "blog";
export const POSTS_PER_PAGE = 12;

export interface BlogImage {
  url: string;
  width: number;
  height: number;
  alt: string;
}

export interface PostSummary {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  updatedAt: string;
  author: string;
  category: { name: string; slug: string } | null;
  image: BlogImage | null;
  readingMinutes: number;
  noindex: boolean;
}

export interface Post extends PostSummary {
  html: string;
  /** Địa chỉ bài trên WordPress, dùng để hỏi Rank Math */
  link: string;
}

export interface PostList {
  items: PostSummary[];
  total: number;
  pages: number;
}

export interface BlogCategory {
  name: string;
  slug: string;
  description: string;
  count: number;
  link: string;
}

/** `null` khi chưa nối WordPress. Lỗi mạng, lỗi máy chủ thì ném lỗi để không nhầm thành "không có bài". */
export async function wordpressFetch<T>(path: string, options: { fresh?: boolean } = {}): Promise<T | null> {
  if (!WORDPRESS_URL) return null;
  const res = await fetch(`${WORDPRESS_URL}/wp-json${path}`, {
    headers: { Accept: "application/json", "X-Wedify-Key": WORDPRESS_SECRET },
    signal: AbortSignal.timeout(15_000),
    ...(options.fresh ? { cache: "no-store" as const } : { next: { revalidate: 3600, tags: [BLOG_TAG] } }),
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`WordPress trả về ${res.status} cho ${path.split("?")[0]}`);
  return (await res.json()) as T;
}

const escaped = WORDPRESS_URL.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const WORDPRESS_LINK = WORDPRESS_URL ? new RegExp(`${escaped.replace(/^https?/, "https?")}(?=[/?#"'\\s]|$)`, "g") : null;

/** Đổi địa chỉ WordPress sang website. `base` rỗng cho ra đường dẫn tương đối, dùng trong trang. */
export const toSiteUrl = (text: string, base = SITE_URL) => (WORDPRESS_LINK ? text.replace(WORDPRESS_LINK, base) : text);

const localImage = <T extends PostSummary>(post: T): T => ({
  ...post,
  image: post.image && { ...post.image, url: toSiteUrl(post.image.url, "") },
});

export async function getPosts({
  page = 1,
  perPage = POSTS_PER_PAGE,
  category,
  exclude,
}: { page?: number; perPage?: number; category?: string; exclude?: number } = {}): Promise<PostList> {
  const query = new URLSearchParams({ page: String(page), per_page: String(perPage) });
  if (category) query.set("category", category);
  if (exclude) query.set("exclude", String(exclude));
  const list = await wordpressFetch<PostList>(`/wedify/v1/posts?${query}`);
  return list ? { ...list, items: list.items.map(localImage) } : { items: [], total: 0, pages: 0 };
}

/** Bài theo đường dẫn; không có thì `redirect` là nơi bài đã chuyển tới (nếu WordPress biết). */
export async function getPost(slug: string): Promise<{ post: Post | null; redirect: string | null }> {
  const data = await wordpressFetch<{ post: Post | null; redirect?: string | null }>(`/wedify/v1/posts/${encodeURIComponent(slug)}`);
  return {
    post: data?.post ? localImage(data.post) : null,
    redirect: data?.redirect ? toSiteUrl(data.redirect, "") || "/" : null,
  };
}

export async function getPreviewPost(id: string): Promise<Post | null> {
  const data = await wordpressFetch<{ post: Post }>(`/wedify/v1/preview/${id}`, { fresh: true });
  return data ? localImage(data.post) : null;
}

export async function getCategories(): Promise<BlogCategory[]> {
  return (await wordpressFetch<BlogCategory[]>("/wedify/v1/categories")) ?? [];
}

export async function getSitemapPosts(): Promise<Array<{ slug: string; updatedAt: string; image: string | null }>> {
  const posts = (await wordpressFetch<Array<{ slug: string; updatedAt: string; image: string | null }>>("/wedify/v1/sitemap")) ?? [];
  return posts.map((post) => ({ ...post, image: post.image && toSiteUrl(post.image) }));
}

const PASS_THROUGH = ["content-type", "content-length", "etag", "last-modified", "accept-ranges", "content-range"];

/** Ảnh, file trong thư viện WordPress, phục vụ qua tên miền của website */
export async function fetchUpload(request: Request, segments: string[]): Promise<Response> {
  const notFound = () => new Response("Not found", { status: 404, headers: { "Cache-Control": "public, max-age=60" } });
  if (!WORDPRESS_URL || segments.some((part) => part === "." || part === ".." || /[\\/]/.test(part))) return notFound();

  const headers = new Headers();
  for (const name of ["if-none-match", "if-modified-since", "range"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  const res = await fetch(`${WORDPRESS_URL}/wp-content/uploads/${segments.map(encodeURIComponent).join("/")}`, {
    headers,
    redirect: "manual",
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  }).catch(() => null);
  if (!res) return new Response("Bad gateway", { status: 502 });
  if (!res.ok && res.status !== 304) return notFound();

  const out = new Headers({
    "Cache-Control": "public, max-age=86400, s-maxage=2592000, stale-while-revalidate=604800",
    "X-Content-Type-Options": "nosniff",
    // SVG, HTML tải lên không được chạy mã trên tên miền này
    "Content-Security-Policy": "script-src 'none'; sandbox",
  });
  for (const name of PASS_THROUGH) {
    const value = res.headers.get(name);
    if (value) out.set(name, value);
  }
  return new Response(res.status === 304 ? null : res.body, { status: res.status, headers: out });
}
