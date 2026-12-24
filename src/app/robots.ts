import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * Không chặn trang nào ở đây: trang riêng tư (thiệp, dashboard…) mang `noindex`, và công cụ tìm kiếm
 * phải đọc được trang mới thấy thẻ đó.
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${SITE_URL}/sitemap.xml` };
}
