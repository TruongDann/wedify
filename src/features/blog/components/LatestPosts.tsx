import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionTitle } from "@/features/home/components/HomeSections";
import { getPosts } from "../wordpress";
import { PostCard } from "./PostCard";

/** Ba bài mới nhất ở trang chủ; chưa đủ ba bài hoặc WordPress đang lỗi thì ẩn cả mục. */
export async function LatestPosts() {
  const list = await getPosts({ perPage: 3 }).catch(() => null);
  if (!list || list.items.length < 3) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 lg:px-6 lg:py-20">
      <SectionTitle eyebrow="Blog" title="Chuẩn bị cho ngày cưới" />
      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {list.items.map((post) => (
          <PostCard key={post.id} post={post} as="h3" />
        ))}
      </div>
      <div className="mt-10 text-center">
        <Link href="/blog" className="inline-flex items-center gap-1 text-sm font-semibold text-link!">
          Xem tất cả bài viết <ArrowRight size={15} />
        </Link>
      </div>
    </section>
  );
}
