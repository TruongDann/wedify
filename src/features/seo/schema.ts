import { SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/site";

const LOGO = "/assets/images/brand/logo.png";
const ORGANIZATION_ID = `${SITE_URL}/#organization`;

export const siteSchema = () => ({
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": ORGANIZATION_ID, name: SITE_NAME, url: SITE_URL, logo: absoluteUrl(LOGO) },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      inLanguage: "vi",
      publisher: { "@id": ORGANIZATION_ID },
    },
  ],
});

/** Đường dẫn phân cấp; mục cuối là trang đang xem */
export const breadcrumbSchema = (items: Array<{ name: string; path: string }>) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.name,
    item: absoluteUrl(item.path),
  })),
});

export const faqSchema = (items: Array<{ q: string; a: string }>) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
});
