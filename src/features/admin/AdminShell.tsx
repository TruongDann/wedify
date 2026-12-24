"use client";

import React from "react";
import Link from "next/link";
import { Button, Skeleton } from "antd";
import { USER_AREA } from "@/features/dashboard/area";
import { DashboardShell } from "@/features/dashboard/components/DashboardShell";
import { useDashboardSession } from "@/features/dashboard/session";
import { Card, EmptyState, ErrorState } from "@/features/dashboard/ui";
import { ADMIN_AREA } from "./area";

/** Chỉ hiện trang con khi tài khoản có quyền quản trị (API vẫn tự kiểm tra quyền ở từng lệnh). */
const AdminGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { me, loading, reloadMe } = useDashboardSession();

  if (!me) {
    return loading ? (
      <Card>
        <Skeleton active paragraph={{ rows: 4 }} />
      </Card>
    ) : (
      <ErrorState message="Không tải được thông tin tài khoản, hãy thử lại." onRetry={() => void reloadMe()} />
    );
  }
  if (me.role !== "ADMIN") {
    return (
      <Card>
        <EmptyState
          illustration="security"
          title="Trang này chỉ dành cho quản trị viên"
          description={`Tài khoản ${me.email} chưa có quyền quản trị.`}
          action={
            <Link href="/dashboard">
              <Button type="primary" shape="round">
                Về dashboard
              </Button>
            </Link>
          }
        />
      </Card>
    );
  }
  return <>{children}</>;
};

/** Khung khu quản trị. Khách thường mở nhầm thì thấy menu dashboard của họ cùng lời nhắn, không thấy menu quản trị. */
export const AdminShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { me } = useDashboardSession();
  return (
    <DashboardShell area={me && me.role !== "ADMIN" ? USER_AREA : ADMIN_AREA}>
      <AdminGate>{children}</AdminGate>
    </DashboardShell>
  );
};
