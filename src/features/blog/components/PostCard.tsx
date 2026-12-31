import React from "react";
import Image from "next/image";
import Link from "next/link";
import { formatPostDate, postHref } from "../links";
import type { BlogImage, PostSummary } from "../wordpress";

/** Ảnh đại diện của bài; bài không có ảnh thì hiện hình minh hoạ chung */
export const PostImage: React.FC<{ image: BlogImage | null; sizes: string; eager?: boolean; className?: string }> = ({
  image,
  sizes,
  eager,
  className = "",
}) => (
  <div className={`relative overflow-hidden rounded-2xl bg-surface-muted ${className}`}>
    {image ? (
      <Image
        src={image.url}
        alt={image.alt}
        fill
        sizes={sizes}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />
    ) : (
      <Image src="/assets/images/dashboard/welcome-rings.webp" alt="" fill sizes="200px" className="object-contain p-8" />
    )}
  </div>
);

export const PostMeta: React.FC<{ post: PostSummary; className?: string }> = ({ post, className = "" }) => (
  <div className={`flex flex-wrap items-center gap-x-2 text-[13px] leading-5 text-ink-3 ${className}`}>
    <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time>
    <span aria-hidden>·</span>
    <span>{post.readingMinutes} phút đọc</span>
  </div>
);

/** Thẻ bài viết trong lưới */
export const PostCard: React.FC<{ post: PostSummary; as?: "h2" | "h3" }> = ({ post, as: Heading = "h2" }) => (
  <article className="group relative min-w-0">
    <PostImage image={post.image} sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" className="aspect-3/2" />
    <div className="mt-4">
      {post.category && <div className="mb-1 text-[13px] font-semibold text-link">{post.category.name}</div>}
      <Heading className="m-0 text-lg font-semibold leading-[1.4] text-ink group-hover:text-link">
        <Link href={postHref(post.slug)} className="text-inherit! after:absolute after:inset-0">
          {post.title}
        </Link>
      </Heading>
      <p className="mt-1.5 mb-2.5 line-clamp-2 text-sm leading-6 text-ink-2">{post.excerpt}</p>
      <PostMeta post={post} />
    </div>
  </article>
);

/** Bài mới nhất ở đầu trang blog: ảnh lớn bên trái, chữ bên phải */
export const FeaturedPost: React.FC<{ post: PostSummary }> = ({ post }) => (
  <article className="group relative grid items-center gap-5 md:grid-cols-[1.25fr_1fr] md:gap-10">
    <PostImage image={post.image} sizes="(min-width: 1200px) 640px, (min-width: 768px) 55vw, 100vw" eager className="aspect-3/2" />
    <div>
      {post.category && <div className="mb-1.5 text-[13px] font-semibold text-link">{post.category.name}</div>}
      <h2 className="m-0 text-[24px] font-semibold leading-[1.3] text-ink group-hover:text-link lg:text-[32px]">
        <Link href={postHref(post.slug)} className="text-inherit! after:absolute after:inset-0">
          {post.title}
        </Link>
      </h2>
      <p className="mt-3 mb-3 line-clamp-3 text-[15px] leading-7 text-ink-2">{post.excerpt}</p>
      <PostMeta post={post} />
    </div>
  </article>
);
