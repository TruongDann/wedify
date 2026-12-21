import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { parseMarkdown } from "@/features/content/markdown";
import { GuidePage } from "@/features/guides/components/GuidePage";
import { findGuide, GUIDES } from "@/features/guides/guides";

type Params = { params: Promise<{ slug: string }> };

// Chỉ có các bài khai báo sẵn, dựng tĩnh lúc build
export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const guide = findGuide((await params).slug);
  if (!guide) return {};
  return { title: `${guide.title} – Hướng dẫn Wedify`, description: guide.summary };
}

export default async function GuideArticlePage({ params }: Params) {
  const guide = findGuide((await params).slug);
  if (!guide) notFound();
  return <GuidePage guide={guide} blocks={parseMarkdown(guide.body)} />;
}
