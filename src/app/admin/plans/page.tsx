"use client";

import { useState } from "react";
import { App, Button, Form, Input, InputNumber, Modal, Skeleton, Switch } from "antd";
import { Check, Minus, Pencil } from "lucide-react";
import { api, errorText, formatNumber, formatVnd, giftShare, groupedNumberInput, useDashboardQuery, type PlanInfo } from "@/features/dashboard/api";
import { Callout, Card, ErrorState, PageHeader } from "@/features/dashboard/ui";
import { send } from "@/features/admin/api";

const FEATURES = [
  ["hasWatermarkRemoval", "Bỏ logo Wedify trên thiệp"],
  ["hasCustomMusic", "Nhạc nền tuỳ chọn"],
  ["hasCustomFont", "Font chữ tuỳ chọn"],
  ["hasZenAi", "Trợ lý AI viết lời mời"],
] as const;

/** Ô số trong hộp sửa; ở các hạn mức, 0 nghĩa là không giới hạn */
const LIMITS = [
  ["maxInvitations", "Số thiệp"],
  ["maxViews", "Lượt xem"],
  ["maxImages", "Ảnh mỗi thiệp"],
] as const;

type PlanForm = Pick<
  PlanInfo,
  | "name"
  | "price"
  | "storageDurationMonths"
  | "giftSharePercent"
  | "maxGuestsPerInvitation"
  | (typeof LIMITS)[number][0]
  | (typeof FEATURES)[number][0]
>;

const limitText = (value: number | null | undefined) => (value ? formatNumber(value) : "Không giới hạn");

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="flex items-center justify-between gap-3 py-1.5 text-sm">
    <span className="text-ink-3">{label}</span>
    <span className="font-medium text-ink tabular-nums">{children}</span>
  </div>
);

export default function AdminPlansPage() {
  const { message } = App.useApp();
  const [editing, setEditing] = useState<PlanInfo | null>(null);
  const [saving, setSaving] = useState(false);
  const { data: plans, loading, error, reload } = useDashboardQuery(() => api<PlanInfo[]>("/plans"));

  const save = async (values: PlanForm) => {
    if (!editing) return;
    setSaving(true);
    try {
      await send("PATCH", `/plans/${editing.tier}`, {
        ...values,
        name: values.name.trim(),
        maxGuestsPerInvitation: values.maxGuestsPerInvitation || null,
      });
      message.success(`Đã lưu gói ${values.name.trim()}`);
      setEditing(null);
      await reload();
    } catch (err) {
      message.error(errorText(err, "Chưa lưu được gói, hãy thử lại"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader title="Gói dịch vụ" description="Giá và hạn mức của từng gói. Bảng giá và trang Gói dịch vụ của khách đọc từ đây." />

      {error && <ErrorState message={error} onRetry={reload} />}

      <Callout className="mb-6">
        Thay đổi có hiệu lực ngay, kể cả với khách đang dùng gói. Đơn đã tạo vẫn giữ giá lúc đặt.
      </Callout>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {loading && !plans
          ? [0, 1, 2].map((key) => (
              <Card key={key}>
                <Skeleton active paragraph={{ rows: 8 }} />
              </Card>
            ))
          : (plans ?? []).map((plan) => (
              <Card
                key={plan.tier}
                title={plan.name}
                description={plan.price > 0 ? `${formatVnd(plan.price)} / ${plan.storageDurationMonths} tháng` : "Miễn phí"}
                action={
                  <Button size="small" shape="round" icon={<Pencil size={13} />} onClick={() => setEditing(plan)}>
                    Sửa
                  </Button>
                }
              >
                {LIMITS.map(([key, label]) => (
                  <Row key={key} label={label}>
                    {limitText(plan[key])}
                  </Row>
                ))}
                <Row label="Khách mời mỗi thiệp">{limitText(plan.maxGuestsPerInvitation)}</Row>
                <Row label="Thời gian lưu thiệp">{plan.storageDurationMonths} tháng</Row>
                <ul className="mt-3 mb-0 flex list-none flex-col gap-2 border-t border-line-subtle p-0 pt-3.5">
                  <li className={`flex items-center gap-2 text-sm ${plan.giftSharePercent ? "text-ink" : "text-ink-4"}`}>
                    {plan.giftSharePercent ? <Check size={15} className="shrink-0 text-link" /> : <Minus size={15} className="shrink-0" />}
                    {giftShare(plan.giftSharePercent)}
                  </li>
                  {FEATURES.map(([key, label]) => (
                    <li key={key} className={`flex items-center gap-2 text-sm ${plan[key] ? "text-ink" : "text-ink-4 line-through"}`}>
                      {plan[key] ? <Check size={15} className="shrink-0 text-link" /> : <Minus size={15} className="shrink-0" />}
                      {label}
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
      </div>

      <Modal title={`Sửa gói ${editing?.name ?? ""}`} open={editing !== null} onCancel={() => setEditing(null)} footer={null} destroyOnHidden>
        {editing && (
          <Form<PlanForm>
            layout="vertical"
            requiredMark={false}
            disabled={saving}
            className="mt-4"
            initialValues={{ ...editing, maxGuestsPerInvitation: editing.maxGuestsPerInvitation ?? 0 }}
            onFinish={save}
          >
            <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
              <Form.Item label="Tên gói" name="name" rules={[{ required: true, whitespace: true, message: "Hãy nhập tên gói" }]}>
                <Input maxLength={40} />
              </Form.Item>
              <Form.Item
                label="Giá"
                name="price"
                rules={[
                  { required: true, message: "Hãy nhập giá" },
                  ...(editing.tier === "FREE" ? [] : [{ type: "number" as const, min: 1000, message: "Tối thiểu 1.000đ" }]),
                ]}
              >
                <InputNumber<number> {...groupedNumberInput}
                  min={0}
                  step={1000}
                  precision={0}
                  suffix="đ"
                  disabled={editing.tier === "FREE" || saving}
                  className="w-full!"
                />
              </Form.Item>
              {LIMITS.map(([key, label]) => (
                <Form.Item key={key} label={label} name={key} rules={[{ required: true, message: "Nhập 0 nếu không giới hạn" }]}>
                  <InputNumber<number> {...groupedNumberInput} min={0} precision={0} className="w-full!" />
                </Form.Item>
              ))}
              <Form.Item label="Khách mời mỗi thiệp" name="maxGuestsPerInvitation">
                <InputNumber<number> {...groupedNumberInput} min={0} precision={0} className="w-full!" />
              </Form.Item>
              <Form.Item
                label="Thời gian lưu thiệp"
                name="storageDurationMonths"
                rules={[{ required: true, message: "Hãy nhập số tháng" }]}
              >
                <InputNumber min={1} max={600} precision={0} suffix="tháng" className="w-full!" />
              </Form.Item>
              <Form.Item label="Khách nhận từ quà tim" name="giftSharePercent" rules={[{ required: true, message: "Nhập từ 0 đến 100" }]}>
                <InputNumber min={0} max={100} precision={0} suffix="%" className="w-full!" />
              </Form.Item>
            </div>
            <p className="mt-0 mb-4 text-[13px] text-ink-3">
              Ở các hạn mức, nhập 0 nếu không giới hạn. Với gói trả phí, thời gian lưu thiệp cũng là thời hạn của gói.
            </p>
            <div className="mb-5 divide-y divide-line-subtle border-y border-line-subtle">
              {FEATURES.map(([key, label]) => (
                <div key={key} className="flex items-center justify-between gap-3 py-2.5">
                  <label htmlFor={key} className="text-sm text-ink">
                    {label}
                  </label>
                  <Form.Item name={key} valuePropName="checked" noStyle>
                    <Switch size="small" />
                  </Form.Item>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <Button onClick={() => setEditing(null)} disabled={false}>
                Huỷ
              </Button>
              <Button type="primary" htmlType="submit" loading={saving}>
                Lưu gói
              </Button>
            </div>
          </Form>
        )}
      </Modal>
    </>
  );
}
