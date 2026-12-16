import { TemplateDetail } from "@/features/templates/components/TemplateDetail";

export default async function TemplateDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return <TemplateDetail templateId={(await params).id} />;
}
