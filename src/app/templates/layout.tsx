import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mẫu thiệp online – Wedify",
  description: "Kho mẫu thiệp cưới online có sẵn nhạc nền, bản đồ, đếm ngược và xác nhận tham dự. Chọn mẫu, đổi ảnh và chữ trong vài phút.",
};

export default function TemplatesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
