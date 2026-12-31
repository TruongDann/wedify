import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LegalPage } from "@/features/legal/components/LegalPage";
import { findLegalDocument, LEGAL_DOCUMENTS, parseLegal } from "@/features/legal/documents";
import { legalHref } from "@/features/legal/links";
import { pageMetadata } from "@/lib/site";

type Params = { params: Promise<{ slug: string }> };

// Chỉ có các văn bản khai báo sẵn, dựng tĩnh lúc build
export const dynamicParams = false;

export function generateStaticParams() {
  return LEGAL_DOCUMENTS.map((doc) => ({ slug: doc.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const doc = findLegalDocument((await params).slug);
  if (!doc) return {};
  return pageMetadata({ title: `${doc.title} – Wedify`, description: doc.summary, path: legalHref(doc.slug) });
}

export default async function LegalDocumentPage({ params }: Params) {
  const doc = findLegalDocument((await params).slug);
  if (!doc) notFound();
  return (
    <LegalPage
      slug={doc.slug}
      title={doc.title}
      summary={doc.summary}
      updatedAt={doc.updatedAt}
      blocks={parseLegal(doc.body)}
    />
  );
}
