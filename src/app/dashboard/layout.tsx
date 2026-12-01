"use client";

import type { ReactNode } from "react";
import { App } from "antd";
import { DashboardSessionProvider } from "@/features/dashboard/session";
import { DashboardSidebar } from "@/features/dashboard/components/DashboardSidebar";
import { DashboardTopbar } from "@/features/dashboard/components/DashboardTopbar";

/** Khung chung cho mọi trang /dashboard/**: thanh bên + thanh trên + vùng nội dung (xem DASHBOARD.md). */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <App>
      <DashboardSessionProvider>
        <div className="flex min-h-screen bg-surface-subtle">
          <DashboardSidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <DashboardTopbar />
            <main className="mx-auto w-full max-w-295 flex-1 px-4 pt-4 pb-16 lg:px-8 lg:pt-6">{children}</main>
          </div>
        </div>
      </DashboardSessionProvider>
    </App>
  );
}
