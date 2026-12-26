import { getEditorTemplate } from "@/data/editorTemplates";
import { JsonLd } from "@/features/seo/JsonLd";
import { breadcrumbSchema } from "@/features/seo/schema";
import { templateDetailHref } from "@/features/templates/catalog";
import { TemplateDetail } from "@/features/templates/components/TemplateDetail";

export default async function TemplateDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const template = getEditorTemplate(id);
  return (
    <>
      {template && (
        <JsonLd
          data={breadcrumbSchema([
            { name: "Mẫu thiệp", path: "/templates" },
            { name: template.name, path: templateDetailHref(id) },
          ])}
        />
      )}
      <TemplateDetail templateId={id} />
    </>
  );
}
