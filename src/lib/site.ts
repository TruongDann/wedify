import type { Metadata } from "next";

/**
 * Tên miền công khai của website, dùng cho canonical, sitemap, thẻ chia sẻ và RSS.
 * Đặt `NEXT_PUBLIC_SITE_URL` đúng tên miền khách đang mở: canonical trỏ tới một tên miền chưa chạy
 * thì công cụ tìm kiếm bỏ qua trang.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://wedify.vn").replace(/\/+$/, "");
export const SITE_NAME = "Wedify";

/** Ảnh hiện khi chia sẻ link của trang không có ảnh riêng (1200×630) */
export const DEFAULT_OG_IMAGE = { url: "/assets/images/brand/og-wedify.jpg", width: 1200, height: 630, alt: "Wedify, thiệp cưới online" };

export const absoluteUrl = (path: string) => (/^https?:\/\//.test(path) ? path : `${SITE_URL}${path === "/" ? "" : path}`);

interface PageMetadataInput {
  /** Tiêu đề đầy đủ, đã gồm tên thương hiệu */
  title: string;
  description?: string;
  /** Đường dẫn chuẩn của trang, vd. `/pricing` */
  path: string;
  image?: { url: string; width?: number; height?: number; alt?: string };
}

/** Metadata chung của một trang công khai: tiêu đề, mô tả, canonical và thẻ chia sẻ. */
export function pageMetadata({ title, description, path, image = DEFAULT_OG_IMAGE }: PageMetadataInput): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: SITE_NAME, locale: "vi_VN", title, description, url: path, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}
