"use client";

import type { ReactNode } from "react";
import { App } from "antd";
import { AdminShell } from "@/features/admin/AdminShell";
import { DashboardSessionProvider } from "@/features/dashboard/session";

/** Khu quản trị dùng đúng phiên đăng nhập, khung trang và thành phần của dashboard (xem DASHBOARD.md). */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <App>
      <DashboardSessionProvider>
        <AdminShell>{children}</AdminShell>
      </DashboardSessionProvider>
    </App>
  );
}
