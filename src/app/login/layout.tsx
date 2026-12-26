import type { Metadata } from "next";
import { AntdProvider } from "@/components/AntdProvider";
import { CookieNotice } from "@/components/CookieNotice";

export const metadata: Metadata = {
  title: "Đăng nhập – Wedify",
  description: "Đăng nhập để quản lý thiệp cưới, khách mời, lời chúc và quà mừng.",
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return (
    <AntdProvider>
      {children}
      <CookieNotice />
    </AntdProvider>
  );
}
