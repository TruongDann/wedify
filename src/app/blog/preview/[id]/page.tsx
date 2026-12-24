import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostArticle } from "@/features/blog/components/PostArticle";
import { isValidPreview } from "@/features/blog/preview";
import { getPreviewPost } from "@/features/blog/wordpress";

export const metadata: Metadata = { title: "Xem trước bài viết – Wedify", robots: { index: false, follow: false }, referrer: "no-referrer" };

/** Nút "Xem trước" trong WordPress mở trang này */
export default async function BlogPreviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ expires?: string; sig?: string }>;
}) {
  const [{ id }, { expires, sig }] = await Promise.all([params, searchParams]);
  if (!isValidPreview(id, expires, sig)) notFound();
  const post = await getPreviewPost(id);
  if (!post) notFound();
  return <PostArticle post={post} preview />;
}
