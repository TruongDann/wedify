import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogList } from "@/features/blog/components/BlogList";
import { categoryHref, pageHref, readPage } from "@/features/blog/links";
import { getCategorySeo } from "@/features/blog/seo";
import { getCategories, getPosts } from "@/features/blog/wordpress";
import { JsonLd } from "@/features/seo/JsonLd";
import { breadcrumbSchema } from "@/features/seo/schema";
import { pageMetadata } from "@/lib/site";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string | string[] }> };

const findCategory = async (slug: string) => (await getCategories()).find((item) => item.slug === slug);
const describe = (name: string, description: string) => description || `Các bài viết về ${name.toLowerCase()} trên Wedify.`;

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const category = await findCategory((await params).slug);
  if (!category) return {};
  const page = readPage((await searchParams).page);
  const seo = await getCategorySeo(category.link);
  return {
    ...pageMetadata({
      title: page > 1 ? `${category.name}, trang ${page} – Wedify` : (seo.title ?? `${category.name} – Wedify`),
      description: seo.description ?? describe(category.name, category.description),
      path: pageHref(categoryHref(category.slug), page),
    }),
    ...(seo.noindex ? { robots: { index: false } } : {}),
  };
}

export default async function BlogCategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const page = readPage((await searchParams).page);
  const [categories, category] = await Promise.all([getCategories(), findCategory(slug)]);
  if (!category) notFound();
  const list = await getPosts({ page, category: slug });
  if (!list.items.length) notFound();
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Blog", path: "/blog" },
          { name: category.name, path: categoryHref(slug) },
        ])}
      />
      <BlogList
        title={category.name}
        description={describe(category.name, category.description)}
        list={list}
        categories={categories}
        category={slug}
        page={page}
      />
    </>
  );
}
