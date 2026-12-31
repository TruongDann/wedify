import type { Metadata } from "next";
import { TemplatesPageContent } from "@/features/templates/components/TemplatesPageContent";
import { getTemplateStats } from "@/features/templates/serverStats";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Mẫu thiệp cưới online đẹp – Wedify",
  description:
    "Kho mẫu thiệp cưới, đính hôn, sinh nhật và thôi nôi online, có chỉ đường và xác nhận tham dự. Chọn mẫu, đổi ảnh và chữ trong vài phút.",
  path: "/templates",
});

export default async function TemplatesPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const [{ q }, stats] = await Promise.all([searchParams, getTemplateStats()]);
  return <TemplatesPageContent query={typeof q === "string" ? q : ""} initialStats={stats} />;
}
