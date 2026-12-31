"use client";

import { useState } from "react";
import { Select } from "antd";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { formatDate, formatNumber, formatVnd, PAYMENT_STATUS, type PaymentStatus } from "@/features/dashboard/api";
import { addonLabel } from "@/features/dashboard/addons";
import { DataTable, EmptyState, ErrorState, FilterBar, PageHeader, PageTabs } from "@/features/dashboard/ui";
import {
  send,
  TOPUP_STATUS,
  useAdminList,
  type AdminAddonPurchase,
  type AdminSubscription,
  type AdminTopup,
  type AdminUserRef,
} from "@/features/admin/api";
import { CodeCell, RowMenu, searchField, StatusTag, TimeCell, useConfirmAction, UserCell } from "@/features/admin/components/cells";

type Tab = "subscriptions" | "addon-purchases" | "heart-topups";

/** Ba loại đơn đưa về cùng một dòng để bảng, bộ lọc và thao tác giống nhau */
interface OrderRow {
  id: string;
  user: AdminUserRef;
  label: string;
  note?: string;
  amount: number;
  code: string | null;
  status: { label: string; color: string };
  createdAt: string;
  /** Đơn đang chờ hoặc đã huỷ: xác nhận tay được khi khách đã chuyển tiền */
  confirmable: boolean;
  refundable: boolean;
  refundNote?: string;
}

const isUnpaid = (status: PaymentStatus) => status === "PENDING" || status === "FAILED";

const TABS: { key: Tab; label: string; toRow: (item: never) => OrderRow }[] = [
  {
    key: "subscriptions",
    label: "Gói dịch vụ",
    toRow: (item: AdminSubscription) => ({
      id: item.id,
      user: item.user,
      label: `Gói ${item.plan.name}`,
      note: item.paymentStatus === "PAID" ? `${formatDate(item.startedAt)} – ${formatDate(item.expiresAt)}` : undefined,
      amount: item.amountPaid,
      code: item.paymentCode,
      status: PAYMENT_STATUS[item.paymentStatus],
      createdAt: item.createdAt,
      confirmable: isUnpaid(item.paymentStatus),
      refundable: item.paymentStatus === "PAID" && item.amountPaid > 0,
      refundNote: "Phần thời hạn gói của đơn này bị rút lại ngay.",
    }),
  },
  {
    key: "addon-purchases",
    label: "Mua thêm",
    toRow: (item: AdminAddonPurchase) => ({
      id: item.id,
      user: item.user,
      label: addonLabel(item),
      note: item.ledScreen?.title,
      amount: item.price,
      code: item.paymentCode,
      status: PAYMENT_STATUS[item.paymentStatus],
      createdAt: item.createdAt,
      confirmable: isUnpaid(item.paymentStatus),
      refundable: item.paymentStatus === "PAID",
      refundNote:
        item.kind === "MONTHS"
          ? "Thời hạn đã cộng vào gói và các thiệp được giữ nguyên."
          : "Hạn mức của đơn này bị rút lại ngay.",
    }),
  },
  {
    key: "heart-topups",
    label: "Nạp tim",
    toRow: (item: AdminTopup) => ({
      id: item.id,
      user: item.user,
      label: `${formatNumber(item.hearts)} tim`,
      amount: item.amountVnd,
      code: item.paymentCode,
      status: TOPUP_STATUS[item.status],
      createdAt: item.createdAt,
      confirmable: item.status !== "PAID",
      refundable: false,
    }),
  },
];

const statusOptions = (tab: Tab) => [
  { value: "", label: "Mọi trạng thái" },
  ...Object.entries(tab === "heart-topups" ? TOPUP_STATUS : PAYMENT_STATUS).map(([value, { label }]) => ({ value, label })),
];

export default function AdminOrdersPage() {
  const confirm = useConfirmAction();
  const [tab, setTab] = useState<Tab>("subscriptions");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const { items, total, loading, error, reload, pagination, filtered, data } = useAdminList<never>(`/admin/${tab}`, { search, status });
  // Vừa đổi tab: dữ liệu của tab cũ còn đó tới khi tải xong, không đưa nhầm vào bảng của tab mới
  const [loadedTab, setLoadedTab] = useState<{ data: typeof data; tab: Tab }>({ data: null, tab });
  if (!loading && loadedTab.data !== data) setLoadedTab({ data, tab });
  const rows = loadedTab.data === data && loadedTab.tab === tab ? items.map(TABS.find((item) => item.key === tab)!.toRow) : [];

  const changeTab = (next: Tab) => {
    setTab(next);
    setStatus("");
  };

  const markPaid = (row: OrderRow) =>
    confirm({
      title: "Xác nhận đã nhận tiền?",
      content: `Chỉ bấm khi đã thấy ${formatVnd(row.amount)} của ${row.user.email} trong tài khoản ngân hàng. ${row.label} được kích hoạt ngay và khách nhận thông báo.`,
      okText: "Đã nhận tiền",
      done: "Đã xác nhận đơn",
      run: () => send("POST", `/admin/${tab}/${row.id}/confirm`).then(reload),
    });

  const refund = (row: OrderRow) =>
    confirm({
      title: "Đánh dấu đã hoàn tiền?",
      content: `Wedify không tự chuyển tiền: bạn chuyển trả ${formatVnd(row.amount)} cho ${row.user.email} trước, rồi bấm ở đây. ${row.refundNote ?? ""}`,
      okText: "Đã hoàn tiền",
      danger: true,
      done: "Đã đánh dấu hoàn tiền",
      run: () => send("POST", `/admin/${tab}/${row.id}/refund`).then(reload),
    });

  return (
    <>
      <PageHeader title="Đơn hàng" description="Đơn mua gói, mua thêm hạn mức và nạp tim của khách." />

      <PageTabs<Tab> tabs={TABS} active={tab} onChange={changeTab} />

      {error && <ErrorState message={error} onRetry={reload} />}

      <FilterBar
        fields={[
          searchField("Tìm đơn", "Mã chuyển khoản, tên hoặc email khách…", search, setSearch),
          {
            label: "Trạng thái",
            control: <Select value={status} onChange={setStatus} className="w-full" options={statusOptions(tab)} />,
          },
        ]}
      />

      <DataTable<OrderRow>
        rowKey="id"
        loading={loading}
        dataSource={rows}
        pagination={pagination}
        total={`${formatNumber(total)} đơn`}
        empty={
          <EmptyState
            illustration={filtered ? "empty-search" : "empty-history"}
            title={filtered ? "Không có đơn phù hợp" : "Chưa có đơn nào"}
            description={filtered ? "Thử đổi từ khoá hoặc trạng thái." : "Đơn khách tạo khi thanh toán sẽ hiện ở đây."}
          />
        }
        columns={[
          { title: "Khách hàng", key: "user", render: (_, row) => <UserCell user={row.user} /> },
          {
            title: "Nội dung",
            key: "label",
            render: (_, row) => (
              <>
                <span className="block font-medium whitespace-nowrap text-ink">{row.label}</span>
                {row.note && <span className="block max-w-52 truncate text-xs text-ink-3">{row.note}</span>}
              </>
            ),
          },
          {
            title: "Số tiền",
            dataIndex: "amount",
            align: "right",
            render: (value: number) => <span className="tabular-nums">{value > 0 ? formatVnd(value) : "Tặng"}</span>,
          },
          { title: "Mã chuyển khoản", dataIndex: "code", render: (value: string | null) => <CodeCell value={value} /> },
          { title: "Trạng thái", key: "status", render: (_, row) => <StatusTag status={row.status} /> },
          { title: "Ngày tạo", dataIndex: "createdAt", render: (value: string) => <TimeCell value={value} /> },
          {
            title: "",
            key: "actions",
            width: 56,
            render: (_, row) =>
              (row.confirmable || row.refundable) && (
                <RowMenu
                  items={[
                    ...(row.confirmable
                      ? [{ key: "confirm", icon: <CheckCircle2 size={14} />, label: "Đã nhận tiền", onClick: () => markPaid(row) }]
                      : []),
                    ...(row.refundable
                      ? [{ key: "refund", icon: <RotateCcw size={14} />, label: "Đánh dấu hoàn tiền", onClick: () => refund(row) }]
                      : []),
                  ]}
                />
              ),
          },
        ]}
      />
    </>
  );
}
