import React from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { EmptyState } from "@/features/dashboard/ui/EmptyState";
import { SectionTitle } from "@/features/home/components/HomeSections";
import { SiteShell } from "@/features/home/components/SiteShell";
import { categoryHref, pageHref } from "../links";
import type { BlogCategory, PostList } from "../wordpress";
import { FeaturedPost, PostCard } from "./PostCard";

const pill = "inline-flex h-10 items-center gap-1 rounded-full border px-4 text-sm font-medium transition-colors";
const idle = "border-line-strong bg-white text-ink-2! hover:bg-surface-muted";
const active = "border-primary bg-primary-soft text-link!";

const Pagination: React.FC<{ base: string; page: number; pages: number }> = ({ base, page, pages }) => (
  <nav aria-label="Phân trang" className="mt-12 flex items-center justify-center gap-3">
    {page > 1 && (
      <Link href={pageHref(base, page - 1)} rel="prev" className={`${pill} ${idle}`}>
        <ChevronLeft size={16} /> Mới hơn
      </Link>
    )}
    <span className="text-sm text-ink-3 tabular-nums">
      Trang {page}/{pages}
    </span>
    {page < pages && (
      <Link href={pageHref(base, page + 1)} rel="next" className={`${pill} ${idle}`}>
        Cũ hơn <ChevronRight size={16} />
      </Link>
    )}
  </nav>
);

interface BlogListProps {
  title: string;
  description: string;
  list: PostList;
  categories: BlogCategory[];
  /** Chuyên mục đang xem; không có là trang tất cả bài */
  category?: string;
  page: number;
}

/** Trang danh sách bài: tất cả bài hoặc một chuyên mục */
export const BlogList: React.FC<BlogListProps> = ({ title, description, list, categories, category, page }) => {
  const [first, ...rest] = list.items;
  const featured = page === 1 && !category ? first : undefined;
  const grid = featured ? rest : list.items;

  return (
    <SiteShell>
      <main className="mx-auto max-w-6xl px-4 pt-12 pb-20 lg:px-6 lg:pt-16">
        <SectionTitle as="h1" eyebrow="Blog" title={title} description={description} />

        {categories.length > 1 && (
          <nav
            aria-label="Chuyên mục"
            className="-mx-4 mb-10 flex gap-2 overflow-x-auto px-4 scrollbar-hide sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0"
          >
            <Link href="/blog" aria-current={category ? undefined : "page"} className={`${pill} shrink-0 ${category ? idle : active}`}>
              Tất cả
            </Link>
            {categories.map((item) => (
              <Link
                key={item.slug}
                href={categoryHref(item.slug)}
                aria-current={item.slug === category ? "page" : undefined}
                className={`${pill} shrink-0 ${item.slug === category ? active : idle}`}
              >
                {item.name}
              </Link>
            ))}
          </nav>
        )}

        {featured && <FeaturedPost post={featured} />}
        {grid.length > 0 && (
          <div className={`grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 ${featured ? "mt-12" : ""}`}>
            {grid.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
        {!first && (
          <div className="rounded-2xl border border-line bg-white">
            <EmptyState
              illustration="empty-notifications"
              title="Chưa có bài viết"
              description="Các bài về chuẩn bị đám cưới sẽ có ở đây. Trong lúc chờ, bạn xem hướng dẫn làm thiệp nhé."
              action={
                <Link href="/guides" className={`${pill} ${idle}`}>
                  Xem hướng dẫn
                </Link>
              }
            />
          </div>
        )}
        {list.pages > 1 && <Pagination base={category ? categoryHref(category) : "/blog"} page={page} pages={list.pages} />}
      </main>
    </SiteShell>
  );
};
