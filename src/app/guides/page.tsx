import type { Metadata } from "next";
import { GuidesHome } from "@/features/guides/components/GuidesHome";

export const metadata: Metadata = {
  title: "Hướng dẫn sử dụng – Wedify",
  description: "Hướng dẫn tạo thiệp cưới online với Wedify: chọn mẫu, thiết kế, gửi link riêng cho khách, nhận lời chúc và quà mừng.",
};

export default function GuidesPage() {
  return <GuidesHome />;
}
