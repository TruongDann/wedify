"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { App } from "antd";
import { AntdProvider } from "@/components/AntdProvider";
import { USER_AREA } from "@/features/dashboard/area";
import { DashboardShell } from "@/features/dashboard/components/DashboardShell";
import { DashboardSessionProvider } from "@/features/dashboard/session";

/** Trang dạng editor toàn màn hình: vẫn kiểm tra đăng nhập nhưng không có thanh bên / thanh trên của dashboard. */
const FULLSCREEN_ROUTES = [/^\/dashboard\/(led|videos)\/[^/]+$/];

/** Khung chung cho mọi trang /dashboard/**: thanh bên + thanh trên + vùng nội dung (xem DASHBOARD.md). */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const fullscreen = FULLSCREEN_ROUTES.some((route) => route.test(pathname));
  return (
    <AntdProvider>
      <App>
        <DashboardSessionProvider>
          {fullscreen ? children : <DashboardShell area={USER_AREA}>{children}</DashboardShell>}
        </DashboardSessionProvider>
      </App>
    </AntdProvider>
  );
}
