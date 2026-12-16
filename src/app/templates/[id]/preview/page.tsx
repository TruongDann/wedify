import type { Metadata } from "next";
import { TemplateFullPreview } from "@/features/templates/components/TemplateFullPreview";

export const metadata: Metadata = { robots: { index: false } };

export default async function TemplatePreviewPage({ params }: { params: Promise<{ id: string }> }) {
  return <TemplateFullPreview templateId={(await params).id} />;
}
