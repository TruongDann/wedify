import type { Metadata } from "next";
import { HomeContent } from "@/features/home/components/HomeContent";
import { JsonLd } from "@/features/seo/JsonLd";
import { siteSchema } from "@/features/seo/schema";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Tạo thiệp cưới online, gửi khách bằng một link – Wedify",
  description:
    "Tạo thiệp cưới online từ mẫu có sẵn hoặc tự thiết kế: nhạc nền, bản đồ, xác nhận tham dự, sổ lời chúc và mừng cưới qua QR. Bắt đầu miễn phí.",
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <JsonLd data={siteSchema()} />
      <HomeContent />
    </>
  );
}
