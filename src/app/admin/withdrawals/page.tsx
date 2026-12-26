"use client";

import { useState } from "react";
import { Button } from "antd";
import { XCircle } from "lucide-react";
import { formatDate, formatNumber, formatVnd, WITHDRAW_STATUS, type Withdrawal } from "@/features/dashboard/api";
import { DataTable, EmptyState, ErrorState, FilterBar, PageHeader, PageTabs } from "@/features/dashboard/ui";
import { send, useAdminList, type AdminUserRef } from "@/features/admin/api";
import { CopyText, RowMenu, searchField, StatusTag, TimeCell, useConfirmAction, UserCell } from "@/features/admin/components/cells";

type View = "OPEN" | "PAID" | "REJECTED" | "";
type AdminWithdrawal = Withdrawal & { requestedAt: string; processedAt: string | null; user: AdminUserRef };

const VIEWS: { key: View; label: string }[] = [
  { key: "OPEN", label: "Cần xử lý" },
  { key: "PAID", label: "Đã chuyển" },
  { key: "REJECTED", label: "Từ chối" },
  { key: "", label: "Tất cả" },
];

export default function AdminWithdrawalsPage() {
  const confirm = useConfirmAction();
  const [view, setView] = useState<View>("OPEN");
  const [search, setSearch] = useState("");
  const { data, items, total, loading, error, reload, pagination } = useAdminList<
    AdminWithdrawal,
    { open: { count: number; amount: number } }
  >("/admin/withdrawals", { search, status: view });
  const open = data?.open;

  const setStatus = (item: AdminWithdrawal, status: "APPROVED" | "PAID" | "REJECTED") => {
    const amount = formatVnd(item.amount);
    const text = {
      APPROVED: {
        title: `Duyệt yêu cầu rút ${amount}?`,
        content: `${item.user.email} nhận thông báo yêu cầu đã được duyệt. Bạn chuyển khoản rồi bấm "Đã chuyển tiền".`,
        okText: "Duyệt",
        done: "Đã duyệt yêu cầu",
      },
      PAID: {
        title: `Đã chuyển ${amount}?`,
        content: `Wedify không tự chuyển tiền. Chỉ bấm khi bạn đã chuyển khoản xong cho ${item.bankInfo?.accountHolder ?? item.user.email}; sau đó không đổi lại được.`,
        okText: "Đã chuyển tiền",
        done: "Đã ghi nhận chuyển tiền",
      },
      REJECTED: {
        title: `Từ chối yêu cầu rút ${amount}?`,
        content: `Số tiền được trả lại ví của ${item.user.email} ngay và không đổi lại được.`,
        okText: "Từ chối",
        danger: true,
        done: "Đã từ chối và hoàn tiền vào ví",
      },
    }[status];
    confirm({ ...text, run: () => send("PATCH", `/admin/withdrawals/${item.id}`, { status }).then(reload) });
  };

  return (
    <>
      <PageHeader
        title="Yêu cầu rút tiền"
        description={
          open?.count
            ? `${formatNumber(open.count)} yêu cầu chưa xong, tổng ${formatVnd(open.amount)}.`
            : "Tiền quà khách đổi từ tim và muốn rút về tài khoản ngân hàng."
        }
      />

      <PageTabs<View>
        tabs={VIEWS.map((item) => (item.key === "OPEN" && open?.count ? { ...item, label: `${item.label} (${formatNumber(open.count)})` } : item))}
        active={view}
        onChange={setView}
      />

      {error && <ErrorState message={error} onRetry={reload} />}

      <FilterBar fields={[searchField("Tìm khách", "Tên hoặc email…", search, setSearch)]} />

      <DataTable<AdminWithdrawal>
        rowKey="id"
        loading={loading}
        dataSource={items}
        pagination={pagination}
        total={`${formatNumber(total)} yêu cầu`}
        empty={
          <EmptyState
            illustration={search.trim() ? "empty-search" : "wallet"}
            title={search.trim() ? "Không có yêu cầu phù hợp" : view === "OPEN" ? "Không còn yêu cầu nào cần xử lý" : "Chưa có yêu cầu nào"}
            description={search.trim() ? "Thử tên hoặc email khác." : "Khi khách rút tiền từ ví, yêu cầu sẽ hiện ở đây."}
          />
        }
        columns={[
          { title: "Khách hàng", key: "user", render: (_, item) => <UserCell user={item.user} /> },
          {
            title: "Số tiền",
            dataIndex: "amount",
            render: (value: number) => (
              <CopyText label="số tiền" value={String(value)}>
                <span className="font-semibold text-ink tabular-nums">{formatVnd(value)}</span>
              </CopyText>
            ),
          },
          {
            title: "Tài khoản nhận",
            key: "bank",
            render: (_, { bankInfo }) =>
              bankInfo?.accountNumber ? (
                <div>
                  <CopyText label="số tài khoản" value={bankInfo.accountNumber}>
                    <span className="font-medium text-ink tabular-nums">{bankInfo.accountNumber}</span>
                  </CopyText>
                  <span className="block text-xs text-ink-3">
                    {[bankInfo.accountHolder, bankInfo.bankName].filter(Boolean).join(" · ")}
                  </span>
                </div>
              ) : (
                "—"
              ),
          },
          {
            title: "Trạng thái",
            key: "status",
            render: (_, item) => (
              <>
                <StatusTag status={WITHDRAW_STATUS[item.status]} fallback={item.status} />
                {item.processedAt && <span className="mt-1 block text-xs text-ink-3">{formatDate(item.processedAt, true)}</span>}
              </>
            ),
          },
          { title: "Yêu cầu lúc", dataIndex: "requestedAt", render: (value: string) => <TimeCell value={value} /> },
          {
            title: "",
            key: "actions",
            render: (_, item) =>
              (item.status === "PENDING" || item.status === "APPROVED") && (
                <div className="flex items-center justify-end gap-1.5">
                  <Button
                    size="small"
                    shape="round"
                    type="primary"
                    onClick={() => setStatus(item, item.status === "PENDING" ? "APPROVED" : "PAID")}
                  >
                    {item.status === "PENDING" ? "Duyệt" : "Đã chuyển tiền"}
                  </Button>
                  <RowMenu
                    items={[
                      {
                        key: "reject",
                        danger: true,
                        icon: <XCircle size={14} />,
                        label: "Từ chối, hoàn vào ví",
                        onClick: () => setStatus(item, "REJECTED"),
                      },
                    ]}
                  />
                </div>
              ),
          },
        ]}
      />
    </>
  );
}
