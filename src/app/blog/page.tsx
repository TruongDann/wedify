import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogList } from "@/features/blog/components/BlogList";
import { pageHref, readPage } from "@/features/blog/links";
import { getCategories, getPosts } from "@/features/blog/wordpress";
import { pageMetadata } from "@/lib/site";

type Props = { searchParams: Promise<{ page?: string | string[] }> };

const DESCRIPTION = "Kinh nghiệm chuẩn bị đám cưới: lời mời, thiệp cưới, khách mời, ngân sách và những việc cần nhớ trước ngày trọng đại.";

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const page = readPage((await searchParams).page);
  const list = await getPosts({ page });
  return {
    ...pageMetadata({
      title: page > 1 ? `Cẩm nang cưới, trang ${page} – Wedify` : "Cẩm nang cưới – Wedify",
      description: DESCRIPTION,
      path: pageHref("/blog", page),
    }),
    // Trang trống không nên lên kết quả tìm kiếm
    ...(list.total ? {} : { robots: { index: false } }),
  };
}

export default async function BlogPage({ searchParams }: Props) {
  const page = readPage((await searchParams).page);
  const [list, categories] = await Promise.all([getPosts({ page }), getCategories()]);
  if (page > 1 && !list.items.length) notFound();
  return <BlogList title="Cẩm nang cưới" description={DESCRIPTION} list={list} categories={categories} page={page} />;
}
