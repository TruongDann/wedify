import type { Viewport } from "next";
import { AntdProvider } from "@/components/AntdProvider";

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

/**
 * Trang trình chiếu LED: nền đen ngay từ lần vẽ đầu. Khung `page-enter` của app mờ dần từ opacity 0,
 * nếu body còn trắng thì màn LED sẽ chớp trắng lúc mở, rất chói trong phòng tiệc tối.
 */
export default function LedLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <style>{"html,body{background:#000}"}</style>
      <AntdProvider>{children}</AntdProvider>
    </>
  );
}
