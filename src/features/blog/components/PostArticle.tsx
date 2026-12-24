import "../blog.css";
import React from "react";
import Image from "next/image";
import { SiteLink as Link } from "@/components/ui/SiteLink";
import { ChevronRight, Info } from "lucide-react";
import { SiteShell } from "@/features/home/components/SiteShell";
import { preparePostHtml } from "../content";
import { categoryHref, formatPostDate } from "../links";
import type { Post, PostSummary } from "../wordpress";
import { PostCard, PostMeta } from "./PostCard";

/** Lời mời làm thiệp ở cuối bài */
const PostCta = () => (
  <aside className="mt-12 flex flex-col items-start gap-5 rounded-2xl bg-primary-soft p-6 sm:flex-row sm:items-center sm:p-8">
    <div className="min-w-0 flex-1">
      <div className="text-lg font-semibold text-ink">Làm thiệp cưới online với Wedify</div>
      <p className="mt-1 mb-0 text-sm leading-6 text-ink-2">
        Chọn mẫu, thay ảnh và tên hai bạn rồi gửi link cho khách. Bắt đầu miễn phí.
      </p>
    </div>
    <Link
      href="/templates"
      className="inline-flex h-11 shrink-0 items-center rounded-full bg-primary px-6 text-sm font-semibold text-white! transition-colors hover:bg-primary-dark"
    >
      Xem mẫu thiệp
    </Link>
  </aside>
);

/** Trang một bài viết: đường dẫn, tên bài, ảnh đại diện, mục lục, nội dung, bài cùng chuyên mục */
export const PostArticle: React.FC<{ post: Post; related?: PostSummary[]; preview?: boolean }> = ({ post, related = [], preview }) => {
  const { html, headings } = preparePostHtml(post.html);
  // Bài nhiều mục thì mục lục chỉ giữ các mục lớn, để không chiếm hết màn hình điện thoại
  const contents = headings.length > 8 ? headings.filter((heading) => heading.level === 2) : headings;
  const updated = formatPostDate(post.updatedAt);

  return (
    <SiteShell>
      <main className="mx-auto max-w-6xl px-4 pt-8 pb-20 lg:px-6 lg:pt-12">
        {preview && (
          <div className="mx-auto mb-6 flex max-w-3xl items-center gap-2 rounded-xl bg-ink px-4 py-3 text-sm text-white">
            <Info size={16} className="shrink-0" />
            Bản xem trước, chỉ người có link này xem được. Link hết hạn sau 12 giờ.
          </div>
        )}
        <article className="mx-auto max-w-3xl">
          <nav aria-label="Đường dẫn" className="mb-5 flex items-center gap-1 text-[13px] leading-5 text-ink-3">
            <Link href="/blog" className="text-ink-3! hover:text-link!">
              Blog
            </Link>
            {post.category && (
              <>
                <ChevronRight size={14} aria-hidden />
                <Link href={categoryHref(post.category.slug)} className="text-ink-3! hover:text-link!">
                  {post.category.name}
                </Link>
              </>
            )}
          </nav>
          <h1 className="m-0 text-balance text-[30px] font-semibold leading-[1.25] text-ink lg:text-[42px]">{post.title}</h1>
          <PostMeta post={post} className="mt-4" />

          {post.image && (
            <Image
              src={post.image.url}
              alt={post.image.alt}
              width={post.image.width}
              height={post.image.height}
              sizes="(min-width: 800px) 768px, 100vw"
              loading="eager"
              fetchPriority="high"
              className="mt-8 h-auto max-h-[520px] w-full rounded-2xl object-cover"
            />
          )}

          {contents.length >= 3 && (
            <nav aria-label="Mục lục" className="mt-8 rounded-2xl border border-line bg-white px-5 py-4">
              <div className="text-[13px] font-semibold text-ink-2">Trong bài này</div>
              <ul className="mt-2 mb-0 flex flex-col gap-1.5 p-0 text-[15px] leading-6">
                {contents.map((heading) => (
                  <li key={heading.id} className={`list-none ${heading.level === 3 ? "pl-5" : ""}`}>
                    <a href={`#${heading.id}`} className="text-ink-2! transition-colors hover:text-link!">
                      {heading.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <div className="blog-content mt-8" dangerouslySetInnerHTML={{ __html: html }} />

          {updated !== formatPostDate(post.publishedAt) && (
            <p className="mt-8 mb-0 text-[13px] text-ink-3">Cập nhật ngày {updated}</p>
          )}
          <PostCta />
        </article>

        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="mt-0 mb-6 text-2xl font-semibold text-ink">Bài liên quan</h2>
            <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <PostCard key={item.id} post={item} as="h3" />
              ))}
            </div>
          </section>
        )}
      </main>
    </SiteShell>
  );
};
