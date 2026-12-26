"use client";

import React from "react";
import type { DashboardArea } from "../area";
import { DashboardBottomNav } from "./DashboardBottomNav";
import { DashboardSidebar } from "./DashboardSidebar";
import { DashboardTopbar } from "./DashboardTopbar";

/** Khung trang dùng chung của /dashboard và /admin: thanh bên + thanh trên + vùng nội dung + thanh đáy. */
export const DashboardShell: React.FC<{ area: DashboardArea; children: React.ReactNode }> = ({ area, children }) => (
  <div className="flex min-h-screen bg-surface-subtle">
    <DashboardSidebar area={area} />
    <div className="flex min-w-0 flex-1 flex-col">
      <DashboardTopbar area={area} />
      {/* Màn hẹp chừa chỗ cho thanh điều hướng đáy (64px + vùng an toàn) */}
      <main className="dashboard-main mx-auto w-full max-w-295 flex-1 px-4 pt-4 pb-[calc(6rem+env(safe-area-inset-bottom))] lg:px-8 lg:pt-6 lg:pb-16">
        {children}
      </main>
    </div>
    <DashboardBottomNav area={area} />
  </div>
);
