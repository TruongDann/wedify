import type { MetadataRoute } from "next";
import { EDITOR_TEMPLATES } from "@/data/editorTemplates";
import { GUIDES, guideHref } from "@/features/guides/guides";
import { LEGAL_DOCUMENTS } from "@/features/legal/documents";
import { legalHref } from "@/features/legal/links";
import { templateDetailHref } from "@/features/templates/catalog";
import { absoluteUrl } from "@/lib/site";

const PAGES = ["/", "/templates", "/pricing", "/video-dam-ngo", "/man-hinh-led-dam-cuoi", "/guides"];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...PAGES.map((path) => ({ url: absoluteUrl(path) })),
    ...EDITOR_TEMPLATES.map((template) => ({
      url: absoluteUrl(templateDetailHref(template.id)),
      images: [absoluteUrl(template.thumbnail)],
    })),
    ...GUIDES.map((guide) => ({ url: absoluteUrl(guideHref(guide.slug)), lastModified: guide.updatedAt })),
    ...LEGAL_DOCUMENTS.map((doc) => ({ url: absoluteUrl(legalHref(doc.slug)), lastModified: doc.updatedAt })),
  ];
}
