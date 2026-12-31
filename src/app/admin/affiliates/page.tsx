"use client";

import { useState } from "react";
import { App } from "antd";
import { Check, Trash2, X } from "lucide-react";
import { api, errorText, formatNumber, useDashboardQuery } from "@/features/dashboard/api";
import { DataTable, EmptyState, ErrorState, PageHeader, PageTabs } from "@/features/dashboard/ui";
import { send, type AdminUserRef } from "@/features/admin/api";
import { CopyText, RowMenu, StatusTag, TimeCell, useConfirmAction, UserCell } from "@/features/admin/components/cells";

type AffiliateStatus = "PENDING" | "APPROVED" | "REJECTED";

interface Affiliate {
  id: string;
  referralCode: string;
  commissionRate: number;
  status: AffiliateStatus;
  createdAt: string;
  user: AdminUserRef;
  _count: { conversions: number };
}

const STATUS: Record<AffiliateStatus, { label: string; color: string }> = {
  PENDING: { label: "Chờ duyệt", color: "gold" },
  APPROVED: { label: "Đang hợp tác", color: "green" },
  REJECTED: { label: "Từ chối", color: "red" },
};

type View = AffiliateStatus | "";

const VIEWS: { key: View; label: string }[] = [
  { key: "", label: "Tất cả" },
  { key: "PENDING", label: "Chờ duyệt" },
  { key: "APPROVED", label: "Đang hợp tác" },
  { key: "REJECTED", label: "Từ chối" },
];

export default function AdminAffiliatesPage() {
  const { message } = App.useApp();
  const confirm = useConfirmAction();
  const [view, setView] = useState<View>("");
  const { data, loading, error, reload } = useDashboardQuery(() => api<Affiliate[]>("/affiliates"));
  const items = (data ?? []).filter((item) => !view || item.status === view);
  const waiting = (data ?? []).filter((item) => item.status === "PENDING").length;

  const setStatus = async (item: Affiliate, status: AffiliateStatus) => {
    try {
      await send("PATCH", `/affiliates/${item.id}/status`, { status });
      message.success(status === "APPROVED" ? "Đã duyệt cộng tác viên" : "Đã từ chối");
      await reload();
    } catch (err) {
      message.error(errorText(err, "Chưa đổi được trạng thái, hãy thử lại"));
    }
  };

  const remove = (item: Affiliate) =>
    confirm({
      title: "Xoá cộng tác viên này?",
      content: `Mã ${item.referralCode} và ${formatNumber(item._count.conversions)} lượt giới thiệu của ${item.user.email} bị xoá vĩnh viễn. Tài khoản khách vẫn giữ nguyên.`,
      okText: "Xoá",
      danger: true,
      done: "Đã xoá cộng tác viên",
      run: () => send("DELETE", `/admin/affiliates/${item.id}`).then(reload),
    });

  return (
    <>
      <PageHeader title="Cộng tác viên" description="Người đăng ký giới thiệu khách cho Wedify để nhận hoa hồng." />

      <PageTabs<View>
        tabs={VIEWS.map((item) => (item.key === "PENDING" && waiting ? { ...item, label: `${item.label} (${formatNumber(waiting)})` } : item))}
        active={view}
        onChange={setView}
      />

      {error && <ErrorState message={error} onRetry={reload} />}

      <DataTable<Affiliate>
        rowKey="id"
        loading={loading}
        dataSource={items}
        total={`${formatNumber(items.length)} cộng tác viên`}
        empty={
          <EmptyState
            illustration={view ? "empty-search" : "empty-history"}
            title={view ? "Không có ai ở mục này" : "Chưa có cộng tác viên nào"}
            description="Đăng ký mới sẽ chờ bạn duyệt ở đây."
          />
        }
        columns={[
          { title: "Cộng tác viên", key: "user", render: (_, item) => <UserCell user={item.user} /> },
          {
            title: "Mã giới thiệu",
            dataIndex: "referralCode",
            render: (value: string) => (
              <CopyText label="mã giới thiệu" value={value}>
                <span className="font-mono text-[13px] text-ink-2">{value}</span>
              </CopyText>
            ),
          },
          {
            title: "Hoa hồng",
            dataIndex: "commissionRate",
            align: "right",
            render: (value: number) => <span className="tabular-nums">{formatNumber(Math.round(value * 1000) / 10)}%</span>,
          },
          {
            title: "Lượt giới thiệu",
            key: "conversions",
            align: "right",
            render: (_, item) => <span className="tabular-nums">{formatNumber(item._count.conversions)}</span>,
          },
          { title: "Trạng thái", dataIndex: "status", render: (value: AffiliateStatus) => <StatusTag status={STATUS[value]} fallback={value} /> },
          { title: "Đăng ký", dataIndex: "createdAt", render: (value: string) => <TimeCell value={value} /> },
          {
            title: "",
            key: "actions",
            width: 56,
            render: (_, item) => (
              <RowMenu
                items={[
                  ...(item.status !== "APPROVED"
                    ? [{ key: "approve", icon: <Check size={14} />, label: "Duyệt", onClick: () => void setStatus(item, "APPROVED") }]
                    : []),
                  ...(item.status !== "REJECTED"
                    ? [{ key: "reject", icon: <X size={14} />, label: "Từ chối", onClick: () => void setStatus(item, "REJECTED") }]
                    : []),
                  { type: "divider" },
                  { key: "delete", danger: true, icon: <Trash2 size={14} />, label: "Xoá", onClick: () => remove(item) },
                ]}
              />
            ),
          },
        ]}
      />
    </>
  );
}
