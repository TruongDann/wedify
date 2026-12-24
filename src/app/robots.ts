import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** Robot gom nội dung để huấn luyện AI. Không ảnh hưởng thứ hạng Google, Bing hay kết quả tìm kiếm trong ChatGPT, Perplexity. */
const AI_TRAINING_BOTS = [
  "GPTBot",
  "ClaudeBot",
  "CCBot",
  "Google-Extended",
  "Applebot-Extended",
  "Bytespider",
  "meta-externalagent",
  "cohere-training-data-crawler",
  "Diffbot",
  "ImagesiftBot",
];

/**
 * Không chặn công cụ tìm kiếm ở trang nào: trang riêng tư (thiệp, dashboard…) mang `noindex`, và công cụ tìm kiếm
 * phải đọc được trang mới thấy thẻ đó.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: AI_TRAINING_BOTS, disallow: "/" },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
