"use client";

import { useState } from "react";
import { App, Button, Form, Input, InputNumber, Modal, Select, Switch } from "antd";
import { Pencil, Plus } from "lucide-react";
import { api, errorText, formatNumber, formatVnd, groupedNumberInput, useDashboardQuery } from "@/features/dashboard/api";
import { ADDON_GROUP, ADDON_KINDS, addonLabel, type Addon, type AddonKind } from "@/features/dashboard/addons";
import { DataTable, EmptyState, ErrorState, PageHeader } from "@/features/dashboard/ui";
import { send } from "@/features/admin/api";
import { StatusTag } from "@/features/admin/components/cells";

type AdminAddon = Addon & { isActive: boolean; soldCount: number; revenue: number };

interface AddonForm {
  kind: AddonKind;
  amount: number;
  price: number;
  badge?: string;
  sortOrder: number;
  isActive: boolean;
}

export default function AdminAddonsPage() {
  const { message } = App.useApp();
  /** Mức đang sửa, hoặc "new" khi thêm mức mới */
  const [editing, setEditing] = useState<AdminAddon | "new" | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm<AddonForm>();
  const kind = Form.useWatch("kind", form);
  const { data, loading, error, reload } = useDashboardQuery(() => api<AdminAddon[]>("/admin/addons"));
  const current = editing === "new" ? null : editing;

  const save = async ({ kind: newKind, amount, ...values }: AddonForm) => {
    const body = { ...values, badge: values.badge?.trim() ?? "" };
    setSaving(true);
    try {
      if (current) await send("PATCH", `/admin/addons/${current.id}`, body);
      else await send("POST", "/admin/addons", { ...body, kind: newKind, amount });
      message.success(current ? "Đã lưu mức mua thêm" : "Đã thêm mức mới");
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
      <PageHeader
        title="Mua thêm hạn mức"
        description="Các mức khách mua ngoài gói: lượt xem, ảnh, thiệp, thời hạn và nâng cấp lẻ."
        action={
          <Button type="primary" shape="round" icon={<Plus size={16} />} onClick={() => setEditing("new")}>
            Thêm mức
          </Button>
        }
      />

      {error && <ErrorState message={error} onRetry={reload} />}

      <DataTable<AdminAddon>
        rowKey="id"
        loading={loading}
        dataSource={data ?? []}
        pagination={false}
        total={data ? `${formatNumber(data.length)} mức` : undefined}
        empty={<EmptyState illustration="addon-views" title="Chưa có mức nào" description="Thêm mức đầu tiên để khách mua thêm hạn mức." />}
        columns={[
          {
            title: "Mức",
            key: "label",
            render: (_, item) => (
              <span className="flex items-center gap-2 whitespace-nowrap">
                <span className="font-semibold text-ink">{addonLabel(item)}</span>
                {item.badge && (
                  <span className="rounded-full bg-primary-soft px-2 text-[11.5px] leading-5 font-semibold text-link">{item.badge}</span>
                )}
              </span>
            ),
          },
          {
            title: "Giá",
            dataIndex: "price",
            align: "right",
            render: (value: number) => <span className="tabular-nums">{formatVnd(value)}</span>,
          },
          {
            title: "Đã bán",
            dataIndex: "soldCount",
            align: "right",
            sorter: (a, b) => a.soldCount - b.soldCount,
            render: (value: number) => <span className="tabular-nums">{formatNumber(value)}</span>,
          },
          {
            title: "Doanh thu",
            dataIndex: "revenue",
            align: "right",
            sorter: (a, b) => a.revenue - b.revenue,
            render: (value: number) => <span className="tabular-nums">{formatVnd(value)}</span>,
          },
          {
            title: "Trạng thái",
            dataIndex: "isActive",
            render: (active: boolean) => (
              <StatusTag status={active ? { label: "Đang bán", color: "green" } : { label: "Ngừng bán", color: "default" }} />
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

      <Modal
        title={current ? `Sửa mức ${addonLabel(current)}` : "Thêm mức mua thêm"}
        open={editing !== null}
        onCancel={() => setEditing(null)}
        footer={null}
        destroyOnHidden
      >
        {editing && (
          <Form<AddonForm>
            form={form}
            preserve={false}
            layout="vertical"
            requiredMark={false}
            disabled={saving}
            className="mt-4"
            initialValues={
              current ? { ...current, badge: current.badge ?? "" } : { kind: "VIEWS", sortOrder: 0, isActive: true, badge: "" }
            }
            onFinish={save}
          >
            {!current && (
              <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
                <Form.Item label="Loại" name="kind">
                  <Select<AddonKind> options={ADDON_KINDS.map((key) => ({ value: key, label: ADDON_GROUP[key].title }))} />
                </Form.Item>
                <Form.Item label="Số lượng" name="amount" rules={[{ required: true, message: "Hãy nhập số lượng" }]}>
                  <InputNumber<number> {...groupedNumberInput} min={1} max={10_000_000} precision={0} suffix={ADDON_GROUP[kind ?? "VIEWS"].unit} className="w-full!" />
                </Form.Item>
              </div>
            )}
            <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
              <Form.Item label="Giá" name="price" rules={[{ required: true, message: "Hãy nhập giá, tối thiểu 1.000đ" }]}>
                <InputNumber<number> {...groupedNumberInput} min={1000} max={100_000_000} step={1000} precision={0} suffix="đ" className="w-full!" />
              </Form.Item>
              <Form.Item label="Nhãn nổi bật (tuỳ chọn)" name="badge">
                <Input maxLength={40} placeholder="Phổ biến" />
              </Form.Item>
              <Form.Item label="Thứ tự" name="sortOrder" tooltip="Số nhỏ đứng trước" rules={[{ required: true, message: "Hãy nhập thứ tự" }]}>
                <InputNumber min={0} max={1000} precision={0} className="w-full!" />
              </Form.Item>
              <Form.Item label="Đang bán" name="isActive" valuePropName="checked">
                <Switch />
              </Form.Item>
            </div>
            <p className="mt-0 mb-5 text-[13px] text-ink-3">
              {current ? "Đơn khách đã đặt giữ giá lúc đặt." : "Loại và số lượng không sửa được sau khi thêm."}
            </p>
            <div className="flex justify-end gap-2">
              <Button onClick={() => setEditing(null)} disabled={false}>
                Huỷ
              </Button>
              <Button type="primary" htmlType="submit" loading={saving}>
                {current ? "Lưu" : "Thêm mức"}
              </Button>
            </div>
          </Form>
        )}
      </Modal>
    </>
  );
}
