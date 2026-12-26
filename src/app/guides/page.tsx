import type { Metadata } from "next";
import { GuidesHome } from "@/features/guides/components/GuidesHome";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Hướng dẫn sử dụng – Wedify",
  description: "Hướng dẫn tạo thiệp cưới online với Wedify: chọn mẫu, thiết kế, gửi link riêng cho khách, nhận lời chúc và quà mừng.",
  path: "/guides",
});

export default function GuidesPage() {
  return <GuidesHome />;
}
