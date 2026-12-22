"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { App } from "antd";
import { DashboardSessionProvider } from "@/features/dashboard/session";
import { DashboardSidebar } from "@/features/dashboard/components/DashboardSidebar";
import { DashboardTopbar } from "@/features/dashboard/components/DashboardTopbar";
import { DashboardBottomNav } from "@/features/dashboard/components/DashboardBottomNav";

/** Trang dạng editor toàn màn hình: vẫn kiểm tra đăng nhập nhưng không có thanh bên / thanh trên của dashboard. */
const FULLSCREEN_ROUTES = [/^\/dashboard\/(led|videos)\/[^/]+$/];

/** Khung chung cho mọi trang /dashboard/**: thanh bên + thanh trên + vùng nội dung (xem DASHBOARD.md). */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (FULLSCREEN_ROUTES.some((route) => route.test(pathname))) {
    return (
      <App>
        <DashboardSessionProvider>{children}</DashboardSessionProvider>
      </App>
    );
  }
  return (
    <App>
      <DashboardSessionProvider>
        <div className="flex min-h-screen bg-surface-subtle">
          <DashboardSidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <DashboardTopbar />
            {/* Màn hẹp chừa chỗ cho thanh điều hướng đáy (64px + vùng an toàn) */}
            <main className="dashboard-main mx-auto w-full max-w-295 flex-1 px-4 pt-4 pb-[calc(6rem+env(safe-area-inset-bottom))] lg:px-8 lg:pt-6 lg:pb-16">
              {children}
            </main>
          </div>
          <DashboardBottomNav />
        </div>
      </DashboardSessionProvider>
    </App>
  );
}
