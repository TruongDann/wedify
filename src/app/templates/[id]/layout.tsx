import type { Metadata } from "next";
import { EDITOR_TEMPLATES, getEditorTemplate } from "@/data/editorTemplates";
import { templateDetailHref } from "@/features/templates/catalog";
import { pageMetadata } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return EDITOR_TEMPLATES.map((template) => ({ id: template.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const template = getEditorTemplate((await params).id);
  if (!template) return {};
  const title = `Mẫu ${template.name}${template.code ? ` (${template.code})` : ""} – Wedify`;
  const description = template.description ?? "Mẫu thiệp online của Wedify: đổi ảnh, chữ, màu rồi gửi link cho khách.";
  return pageMetadata({
    title,
    description,
    path: templateDetailHref(template.id),
    image: { url: template.thumbnail, width: 450, height: 600, alt: template.name },
  });
}

export default function TemplateLayout({ children }: { children: React.ReactNode }) {
  return children;
}
