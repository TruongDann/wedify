import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { parseMarkdown } from "@/features/content/markdown";
import { GuidePage } from "@/features/guides/components/GuidePage";
import { findGuide, guideHref, GUIDES } from "@/features/guides/guides";
import { JsonLd } from "@/features/seo/JsonLd";
import { breadcrumbSchema } from "@/features/seo/schema";
import { pageMetadata } from "@/lib/site";

type Params = { params: Promise<{ slug: string }> };

// Chỉ có các bài khai báo sẵn, dựng tĩnh lúc build
export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const guide = findGuide((await params).slug);
  if (!guide) return {};
  return pageMetadata({ title: `${guide.title} – Wedify`, description: guide.summary, path: guideHref(guide.slug) });
}

export default async function GuideArticlePage({ params }: Params) {
  const guide = findGuide((await params).slug);
  if (!guide) notFound();
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Hướng dẫn", path: "/guides" },
          { name: guide.title, path: guideHref(guide.slug) },
        ])}
      />
      <GuidePage guide={guide} blocks={parseMarkdown(guide.body)} />
    </>
  );
}
