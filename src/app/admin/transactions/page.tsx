"use client";

import { useState } from "react";
import { App, Button, Form, Input, Modal } from "antd";
import { errorText, formatNumber, formatVnd } from "@/features/dashboard/api";
import { Callout, DataTable, EmptyState, ErrorState, FilterBar, PageHeader, PageTabs } from "@/features/dashboard/ui";
import { send, useAdminList } from "@/features/admin/api";
import { searchField, StatusTag, TimeCell } from "@/features/admin/components/cells";

type View = "pending" | "matched" | "resolved" | "all";
type TransactionStatus = "MATCHED" | "ALREADY_PAID" | "UNDERPAID" | "UNMATCHED" | "NEEDS_REVIEW";

interface BankTransaction {
  id: string;
  gateway: string | null;
  amount: number;
  content: string;
  referenceCode: string | null;
  paymentCode: string | null;
  status: TransactionStatus;
  resolvedAt: string | null;
  resolvedNote: string | null;
  createdAt: string;
}

const STATUS: Record<TransactionStatus, { label: string; color: string }> = {
  MATCHED: { label: "Đã khớp đơn", color: "green" },
  ALREADY_PAID: { label: "Chuyển trùng", color: "blue" },
  UNDERPAID: { label: "Thiếu tiền", color: "gold" },
  UNMATCHED: { label: "Không thấy đơn", color: "red" },
  NEEDS_REVIEW: { label: "Cần xem lại", color: "gold" },
};

const VIEWS: { key: View; label: string }[] = [
  { key: "pending", label: "Cần đối soát" },
  { key: "matched", label: "Đã khớp" },
  { key: "resolved", label: "Đã xử lý tay" },
  { key: "all", label: "Tất cả" },
];

const needsAction = (item: BankTransaction) => !item.resolvedAt && item.status !== "MATCHED" && item.status !== "ALREADY_PAID";

/** Đang mở hộp nào cho giao dịch nào */
type Dialog = { kind: "match" | "resolve"; item: BankTransaction } | null;

export default function AdminTransactionsPage() {
  const { message } = App.useApp();
  const [view, setView] = useState<View>("pending");
  const [search, setSearch] = useState("");
  const [dialog, setDialog] = useState<Dialog>(null);
  const [saving, setSaving] = useState(false);

  const { data, items, total, loading, error, reload, pagination, filtered } = useAdminList<BankTransaction, { pending: number }>(
    "/admin/bank-transactions",
    { search, view },
  );
  const pending = data?.pending ?? 0;

  const submit = async (values: { paymentCode?: string; note?: string }) => {
    if (!dialog) return;
    setSaving(true);
    try {
      await send("POST", `/admin/bank-transactions/${dialog.item.id}/${dialog.kind}`, values);
      message.success(dialog.kind === "match" ? "Đã gán giao dịch và kích hoạt đơn" : "Đã đóng giao dịch");
      setDialog(null);
      await reload();
    } catch (err) {
      message.error(errorText(err, "Chưa xử lý được giao dịch, hãy thử lại"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Đối soát chuyển khoản"
        description="Tiền khách chuyển vào tài khoản Wedify, và những khoản hệ thống chưa tự khớp được với đơn."
      />

      <PageTabs<View>
        tabs={VIEWS.map((item) => (item.key === "pending" && pending ? { ...item, label: `${item.label} (${formatNumber(pending)})` } : item))}
        active={view}
        onChange={setView}
      />

      {error && <ErrorState message={error} onRetry={reload} />}

      {view === "pending" && pending > 0 && (
        <Callout className="mb-6">
          Khách thường ghi thiếu hoặc sai mã đơn. Tìm đơn của họ ở trang Đơn hàng, chép mã rồi gán vào giao dịch. Tiền không thuộc đơn
          nào thì chuyển trả và đóng giao dịch kèm ghi chú.
        </Callout>
      )}

      <FilterBar fields={[searchField("Tìm giao dịch", "Nội dung chuyển khoản, mã đơn hoặc mã tham chiếu…", search, setSearch)]} />

      <DataTable<BankTransaction>
        rowKey="id"
        loading={loading}
        dataSource={items}
        pagination={pagination}
        total={`${formatNumber(total)} giao dịch`}
        empty={
          <EmptyState
            illustration={search.trim() ? "empty-search" : "empty-history"}
            title={search.trim() ? "Không có giao dịch phù hợp" : view === "pending" ? "Không còn khoản nào cần đối soát" : "Chưa có giao dịch nào"}
            description={
              filtered && search.trim()
                ? "Thử đổi từ khoá hoặc chuyển sang tab Tất cả."
                : "Mỗi lần có tiền vào, ngân hàng báo về và giao dịch hiện ở đây."
            }
          />
        }
        columns={[
          { title: "Thời gian", dataIndex: "createdAt", render: (value: string) => <TimeCell value={value} /> },
          {
            title: "Số tiền",
            dataIndex: "amount",
            align: "right",
            render: (value: number) => <span className="font-semibold text-ink tabular-nums">{formatVnd(value)}</span>,
          },
          {
            title: "Nội dung",
            key: "content",
            render: (_, item) => (
              <div className="max-w-80">
                <span className="block text-sm break-words text-ink-2">{item.content || "(không có nội dung)"}</span>
                <span className="mt-0.5 block text-xs text-ink-3">
                  {[item.gateway, item.referenceCode, item.paymentCode && `Mã đơn ${item.paymentCode}`].filter(Boolean).join(" · ")}
                </span>
              </div>
            ),
          },
          {
            title: "Trạng thái",
            key: "status",
            render: (_, item) => (
              <div className="max-w-52">
                <StatusTag status={item.resolvedAt && item.status !== "MATCHED" ? { label: "Đã xử lý", color: "default" } : STATUS[item.status]} />
                {item.resolvedNote && <span className="mt-1 block text-xs break-words text-ink-3">{item.resolvedNote}</span>}
              </div>
            ),
          },
          {
            title: "",
            key: "actions",
            render: (_, item) =>
              needsAction(item) && (
                <div className="flex justify-end gap-2">
                  <Button size="small" shape="round" type="primary" onClick={() => setDialog({ kind: "match", item })}>
                    Gán vào đơn
                  </Button>
                  <Button size="small" shape="round" onClick={() => setDialog({ kind: "resolve", item })}>
                    Đóng
                  </Button>
                </div>
              ),
          },
        ]}
      />

      <Modal
        title={dialog?.kind === "resolve" ? "Đóng giao dịch" : "Gán vào đơn"}
        open={dialog !== null}
        onCancel={() => setDialog(null)}
        footer={null}
        destroyOnHidden
      >
        {dialog && (
          <Form
            layout="vertical"
            requiredMark={false}
            disabled={saving}
            className="mt-4"
            onFinish={submit}
            initialValues={{ paymentCode: dialog.item.paymentCode ?? "" }}
          >
            <div className="mb-4 rounded-xl bg-surface-subtle px-4 py-3">
              <div className="text-sm font-semibold text-ink tabular-nums">{formatVnd(dialog.item.amount)}</div>
              <div className="mt-0.5 text-[13px] break-words text-ink-3">{dialog.item.content}</div>
            </div>
            {dialog.kind === "match" ? (
              <Form.Item
                label="Mã chuyển khoản của đơn"
                name="paymentCode"
                rules={[{ required: true, whitespace: true, message: "Hãy nhập mã đơn" }]}
                extra="Đơn được kích hoạt ngay dù số tiền lệch, khách nhận thông báo như khi chuyển đúng."
              >
                <Input placeholder="WDP1A2B3C4D" maxLength={20} className="font-mono" />
              </Form.Item>
            ) : (
              <Form.Item
                label="Bạn đã xử lý thế nào?"
                name="note"
                rules={[{ required: true, whitespace: true, message: "Hãy ghi lại để sau này còn đối chiếu" }]}
              >
                <Input.TextArea rows={3} maxLength={255} showCount placeholder="Ví dụ: khách chuyển nhầm, đã chuyển trả ngày 24/12" />
              </Form.Item>
            )}
            <div className="mt-6 flex justify-end gap-2">
              <Button onClick={() => setDialog(null)} disabled={false}>
                Huỷ
              </Button>
              <Button type="primary" htmlType="submit" loading={saving}>
                {dialog.kind === "match" ? "Gán và kích hoạt" : "Đóng giao dịch"}
              </Button>
            </div>
          </Form>
        )}
      </Modal>
    </>
  );
}
