import type { ReactNode } from "react";

/**
 * Bọc mọi trang: Next.js dựng lại template mỗi lần chuyển trang,
 * nên trang mới mờ dần lên cùng kiểu chuyển động với editor (page-enter trong globals.css).
 */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
