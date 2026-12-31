import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { PostArticle } from "@/features/blog/components/PostArticle";
import { categoryHref, postHref } from "@/features/blog/links";
import { getPostSeo } from "@/features/blog/seo";
import { getPost, getPosts } from "@/features/blog/wordpress";
import { JsonLd } from "@/features/seo/JsonLd";
import { breadcrumbSchema } from "@/features/seo/schema";

type Props = { params: Promise<{ slug: string }> };

// Dựng ở lần mở đầu tiên rồi lưu lại; WordPress báo làm mới khi bài thay đổi
export const revalidate = 3600;
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { post } = await getPost((await params).slug);
  return post ? (await getPostSeo(post, postHref(post.slug))).metadata : {};
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const { post, redirect } = await getPost(slug);
  if (!post) {
    if (redirect && redirect !== postHref(slug)) permanentRedirect(redirect);
    notFound();
  }

  const [{ schema }, related] = await Promise.all([
    getPostSeo(post, postHref(post.slug)),
    getPosts({ category: post.category?.slug, exclude: post.id, perPage: 3 }),
  ]);
  return (
    <>
      <JsonLd data={schema} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Blog", path: "/blog" },
          ...(post.category ? [{ name: post.category.name, path: categoryHref(post.category.slug) }] : []),
          { name: post.title, path: postHref(post.slug) },
        ])}
      />
      <PostArticle post={post} related={related.items} />
    </>
  );
}
