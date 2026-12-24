import type { Metadata } from "next";
import { AntdProvider } from "@/components/AntdProvider";

export const metadata: Metadata = {
  title: "Đăng ký tài khoản – Wedify",
  description: "Tạo tài khoản Wedify miễn phí để làm thiệp cưới online.",
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return <AntdProvider>{children}</AntdProvider>;
}
