"use client";

import { useState } from "react";
import { App, Button, Form, Input, InputNumber, Modal, Select, Switch } from "antd";
import { Pencil } from "lucide-react";
import { api, errorText, formatNumber, formatVnd, useDashboardQuery, type Gift } from "@/features/dashboard/api";
import { DataTable, EmptyState, ErrorState, FilterBar, PageHeader, PageTabs, StatRow } from "@/features/dashboard/ui";
import { GiftArt } from "@/features/invitation/giftArt";
import { send, useAdminList, type AdminUserRef } from "@/features/admin/api";
import { StatusTag, TimeCell, UserCell } from "@/features/admin/components/cells";

type Tab = "sent" | "catalog";

interface GiftItem {
  id: string;
  code: string;
  name: string;
  emoji: string;
  heartPrice: number;
  sortOrder: number;
  isActive: boolean;
  _count: { gifts: number };
}

type GiftItemForm = Pick<GiftItem, "name" | "heartPrice" | "sortOrder" | "isActive">;

type AdminGift = Gift & {
  guest: { name: string } | null;
  giftItem: { name: string } | null;
  invitation: { title: string; slug: string; user: AdminUserRef };
};

interface GiftSummary {
  bankCount: number;
  bankAmount: number;
  heartCount: number;
  heartAmount: number;
}

const SentGifts: React.FC = () => {
  const [type, setType] = useState("");
  const { data, items, total, loading, error, reload, pagination } = useAdminList<AdminGift, { summary: GiftSummary }>("/admin/gifts", {
    type,
  });
  const summary = data?.summary;

  return (
    <>
      {error && <ErrorState message={error} onRetry={reload} />}

      <StatRow
        loading={loading && !data}
        items={[
          { label: "Quà bằng tim", value: formatNumber(summary?.heartCount ?? 0) },
          { label: "Giá trị quà tim", value: formatVnd(summary?.heartAmount ?? 0) },
          { label: "Mừng qua QR", value: formatNumber(summary?.bankCount ?? 0) },
          { label: "Khách mời khai đã mừng", value: formatVnd(summary?.bankAmount ?? 0) },
        ]}
      />

      <FilterBar
        fields={[
          {
            label: "Loại quà",
            control: (
              <Select
                value={type}
                onChange={setType}
                className="w-full"
                options={[
                  { value: "", label: "Mọi loại" },
                  { value: "VIRTUAL_GIFT", label: "Quà bằng tim" },
                  { value: "BANK_QR", label: "Mừng qua QR" },
                ]}
              />
            ),
          },
        ]}
      />

      <DataTable<AdminGift>
        rowKey="id"
        loading={loading}
        dataSource={items}
        pagination={pagination}
        total={`${formatNumber(total)} món quà`}
        empty={<EmptyState illustration="empty-gifts" title="Chưa có món quà nào" description="Quà khách mời gửi trên thiệp sẽ hiện ở đây." />}
        columns={[
          {
            title: "Người gửi",
            key: "sender",
            render: (_, gift) => (
              <div className="max-w-56">
                <span className="block truncate font-semibold text-ink">{gift.senderName || gift.guest?.name || "Khách mời"}</span>
                {gift.message && <span className="block truncate text-xs text-ink-3">{gift.message}</span>}
              </div>
            ),
          },
          {
            title: "Quà",
            key: "gift",
            render: (_, gift) =>
              gift.type === "BANK_QR" ? "Mừng qua QR" : `${gift.giftItem?.name ?? "Quà tặng"} · ${formatNumber(gift.hearts ?? 0)} tim`,
          },
          {
            title: "Giá trị",
            dataIndex: "amount",
            align: "right",
            render: (value: number) => <span className="tabular-nums">{formatVnd(value)}</span>,
          },
          {
            title: "Thiệp",
            key: "invitation",
            render: (_, gift) => <span className="block max-w-48 truncate text-[13px] text-ink-2">{gift.invitation.title}</span>,
          },
          { title: "Chủ thiệp", key: "user", render: (_, gift) => <UserCell user={gift.invitation.user} /> },
          { title: "Gửi lúc", dataIndex: "createdAt", render: (value: string) => <TimeCell value={value} /> },
        ]}
      />
    </>
  );
};

const GiftCatalog: React.FC = () => {
  const { message } = App.useApp();
  const [editing, setEditing] = useState<GiftItem | null>(null);
  const [saving, setSaving] = useState(false);
  const { data, loading, error, reload } = useDashboardQuery(() => api<GiftItem[]>("/admin/gift-items"));

  const save = async (values: GiftItemForm) => {
    if (!editing) return;
    setSaving(true);
    try {
      await send("PATCH", `/admin/gift-items/${editing.id}`, values);
      message.success("Đã lưu món quà");
      setEditing(null);
      await reload();
    } catch (err) {
      message.error(errorText(err, "Chưa lưu được, hãy thử lại"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {error && <ErrorState message={error} onRetry={reload} />}

      <DataTable<GiftItem>
        rowKey="id"
        loading={loading}
        dataSource={data ?? []}
        pagination={false}
        total={data ? `${formatNumber(data.length)} món quà khách mời tặng được bằng tim` : undefined}
        empty={<EmptyState illustration="empty-gifts" title="Chưa có món quà nào" />}
        columns={[
          {
            title: "Món quà",
            key: "name",
            render: (_, item) => (
              <span className="flex items-center gap-3 whitespace-nowrap">
                <GiftArt code={item.code} emoji={item.emoji} size={36} className="shrink-0 object-contain" />
                <span className="font-semibold text-ink">{item.name}</span>
              </span>
            ),
          },
          {
            title: "Giá",
            dataIndex: "heartPrice",
            align: "right",
            render: (value: number) => <span className="tabular-nums">{formatNumber(value)} tim</span>,
          },
          {
            title: "Đã tặng",
            key: "sent",
            align: "right",
            render: (_, item) => <span className="tabular-nums">{formatNumber(item._count.gifts)}</span>,
          },
          {
            title: "Trạng thái",
            dataIndex: "isActive",
            render: (active: boolean) => (
              <StatusTag status={active ? { label: "Đang hiện", color: "green" } : { label: "Đã ẩn", color: "default" }} />
            ),
          },
          {
            title: "",
            key: "actions",
            width: 90,
            render: (_, item) => (
              <Button size="small" shape="round" icon={<Pencil size={13} />} onClick={() => setEditing(item)}>
                Sửa
              </Button>
            ),
          },
        ]}
      />

      <Modal title="Sửa món quà" open={editing !== null} onCancel={() => setEditing(null)} footer={null} destroyOnHidden>
        {editing && (
          <Form<GiftItemForm>
            layout="vertical"
            requiredMark={false}
            disabled={saving}
            className="mt-4"
            initialValues={editing}
            onFinish={save}
          >
            <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
              <Form.Item label="Tên" name="name" rules={[{ required: true, whitespace: true, message: "Hãy nhập tên quà" }]}>
                <Input maxLength={60} />
              </Form.Item>
              <Form.Item label="Giá" name="heartPrice" rules={[{ required: true, message: "Hãy nhập số tim" }]}>
                <InputNumber min={1} max={100_000} precision={0} suffix="tim" className="w-full!" />
              </Form.Item>
              <Form.Item label="Thứ tự" name="sortOrder" tooltip="Số nhỏ đứng trước" rules={[{ required: true, message: "Hãy nhập thứ tự" }]}>
                <InputNumber min={0} max={1000} precision={0} className="w-full!" />
              </Form.Item>
              <Form.Item label="Hiện trên thiệp" name="isActive" valuePropName="checked">
                <Switch />
              </Form.Item>
            </div>
            <p className="mt-0 mb-5 text-[13px] text-ink-3">Quà đã tặng giữ nguyên số tim lúc gửi.</p>
            <div className="flex justify-end gap-2">
              <Button onClick={() => setEditing(null)} disabled={false}>
                Huỷ
              </Button>
              <Button type="primary" htmlType="submit" loading={saving}>
                Lưu
              </Button>
            </div>
          </Form>
        )}
      </Modal>
    </>
  );
};

export default function AdminGiftsPage() {
  const [tab, setTab] = useState<Tab>("sent");
  return (
    <>
      <PageHeader title="Quà tặng" description="Quà khách mời gửi trên thiệp và danh sách món quà bán bằng tim." />
      <PageTabs<Tab>
        tabs={[
          { key: "sent", label: "Quà đã gửi" },
          { key: "catalog", label: "Danh sách món quà" },
        ]}
        active={tab}
        onChange={setTab}
      />
      {tab === "sent" ? <SentGifts /> : <GiftCatalog />}
    </>
  );
}
