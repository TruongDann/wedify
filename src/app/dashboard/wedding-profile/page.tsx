"use client";

import { useState } from "react";
import Link from "next/link";
import { App, Button, Form, Input, Segmented, Select, Skeleton } from "antd";
import { PenTool, Plus, Trash2 } from "lucide-react";
import { errorText, useDashboardQuery } from "@/features/dashboard/api";
import { Callout, Card, ErrorState, PageHeader } from "@/features/dashboard/ui";
import {
  EMPTY_PROFILE,
  GIFT_SIDE_LABEL,
  MAX_CEREMONIES,
  fetchWeddingProfile,
  saveWeddingProfile,
  type GiftSide,
  type WeddingProfileInput,
} from "@/features/wedding-profile/profile";
import { VIETQR_BANKS } from "@/utils/vietqr";

const MAX_GIFT_ACCOUNTS = 4;

const NEW_CEREMONY = { name: "", time: "", place: "", address: "" };

const trimAll = (values: WeddingProfileInput): WeddingProfileInput => ({
  brideName: values.brideName?.trim() ?? "",
  groomName: values.groomName?.trim() ?? "",
  brideFather: values.brideFather?.trim() ?? "",
  brideMother: values.brideMother?.trim() ?? "",
  groomFather: values.groomFather?.trim() ?? "",
  groomMother: values.groomMother?.trim() ?? "",
  weddingDate: values.weddingDate ?? "",
  ceremonies: (values.ceremonies ?? [])
    .map((c) => ({ name: c.name?.trim() ?? "", time: c.time ?? "", place: c.place?.trim() ?? "", address: c.address?.trim() ?? "" }))
    .filter((c) => c.name || c.time || c.place || c.address),
  giftAccounts: (values.giftAccounts ?? [])
    .map((a) => ({
      side: a.side,
      bankCode: a.bankCode ?? "",
      accountNumber: a.accountNumber?.replace(/\s+/g, "") ?? "",
      accountName: a.accountName?.trim().toUpperCase() ?? "",
    }))
    .filter((a) => a.accountNumber),
});

const nameField = (name: keyof WeddingProfileInput, label: string, placeholder: string) => (
  <Form.Item label={label} name={name} rules={[{ max: 100, message: "Tối đa 100 ký tự" }]} className="mb-4!">
    <Input placeholder={placeholder} maxLength={100} />
  </Form.Item>
);

export default function WeddingProfilePage() {
  const { message } = App.useApp();
  const [form] = Form.useForm<WeddingProfileInput>();
  const [saving, setSaving] = useState(false);
  const { data, setData, loading, error, reload } = useDashboardQuery(fetchWeddingProfile);
  const profile = data ?? EMPTY_PROFILE;

  const save = async (values: WeddingProfileInput) => {
    setSaving(true);
    try {
      const saved = await saveWeddingProfile(trimAll(values));
      setData(saved);
      form.setFieldsValue(saved);
      message.success("Đã lưu hồ sơ cưới");
    } catch (err) {
      message.error(errorText(err, "Chưa lưu được hồ sơ, hãy thử lại"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Hồ sơ cưới"
        description="Nhập một lần tên, ngày cưới, các lễ và tài khoản mừng. Trong trình thiết kế, bấm “Hồ sơ cưới” để điền vào thiệp."
        action={
          <Link href="/templates">
            <Button shape="round" icon={<PenTool size={16} />}>
              Chọn mẫu thiệp
            </Button>
          </Link>
        }
      />

      {error && <ErrorState message={error} onRetry={reload} />}

      {loading ? (
        <Card>
          <Skeleton active paragraph={{ rows: 6 }} />
        </Card>
      ) : (
        !error && (
          <Form<WeddingProfileInput>
            // Tải xong mới dựng form để giá trị ban đầu là hồ sơ đã lưu
            key={profile.updatedAt ?? "new"}
            form={form}
            layout="vertical"
            requiredMark={false}
            initialValues={profile}
            onFinish={save}
            className="flex flex-col gap-4"
          >
            <Callout>
              Thiệp mẫu của Wedify đã gắn sẵn các ô tên, ngày giờ và địa điểm. Bạn cũng có thể tự gõ mã như{" "}
              <code className="rounded bg-white px-1 text-ink">{"{cô dâu}"}</code> hay{" "}
              <code className="rounded bg-white px-1 text-ink">{"{ngày cưới}"}</code> vào chữ trên thiệp.
            </Callout>

            <Card title="Cô dâu & chú rể">
              <div className="grid gap-x-4 sm:grid-cols-2">
                {nameField("brideName", "Tên cô dâu", "Vd. Minh Anh")}
                {nameField("groomName", "Tên chú rể", "Vd. Hoàng Nam")}
                {nameField("brideFather", "Bố cô dâu", "Vd. Nguyễn Văn An")}
                {nameField("groomFather", "Bố chú rể", "Vd. Lê Văn Cường")}
                {nameField("brideMother", "Mẹ cô dâu", "Vd. Trần Thị Bình")}
                {nameField("groomMother", "Mẹ chú rể", "Vd. Phạm Thị Dung")}
              </div>
            </Card>

            <Card title="Ngày cưới" description="Dùng cho đếm ngược, lịch và các dòng ngày tháng trên thiệp.">
              <Form.Item name="weddingDate" className="mb-0! max-w-xs">
                <Input type="datetime-local" aria-label="Ngày giờ cưới" />
              </Form.Item>
            </Card>

            <Card title="Các lễ" description="Theo thứ tự trên thiệp, vd. lễ vu quy, lễ thành hôn, tiệc cưới.">
              <Form.List name="ceremonies">
                {(fields, { add, remove }) => (
                  <div className="flex flex-col gap-3">
                    {fields.map((field, index) => (
                      <div key={field.key} className="rounded-xl border border-line-subtle bg-surface-subtle p-4">
                        <div className="mb-3 flex items-center justify-between">
                          <span className="text-[13px] font-semibold text-ink-2">Lễ {index + 1}</span>
                          <Button
                            type="text"
                            size="small"
                            icon={<Trash2 size={15} />}
                            aria-label={`Xoá lễ ${index + 1}`}
                            onClick={() => remove(field.name)}
                          />
                        </div>
                        <div className="grid gap-x-4 sm:grid-cols-2">
                          <Form.Item label="Tên lễ" name={[field.name, "name"]} className="mb-4!">
                            <Input placeholder="Vd. Tiệc cưới" maxLength={100} />
                          </Form.Item>
                          <Form.Item label="Thời gian" name={[field.name, "time"]} className="mb-4!">
                            <Input type="datetime-local" />
                          </Form.Item>
                          <Form.Item label="Địa điểm" name={[field.name, "place"]} className="mb-0!">
                            <Input placeholder="Vd. Nhà hàng Vườn Ô Liu" maxLength={150} />
                          </Form.Item>
                          <Form.Item label="Địa chỉ" name={[field.name, "address"]} className="mb-0!">
                            <Input placeholder="Số nhà, đường, quận, thành phố" maxLength={300} />
                          </Form.Item>
                        </div>
                      </div>
                    ))}
                    {fields.length < MAX_CEREMONIES && (
                      <Button icon={<Plus size={15} />} onClick={() => add(NEW_CEREMONY)} className="self-start">
                        Thêm lễ
                      </Button>
                    )}
                  </div>
                )}
              </Form.List>
            </Card>

            <Card title="Tài khoản mừng cưới" description="Điền vào hộp mừng cưới (QR) trên thiệp.">
              <Form.List name="giftAccounts">
                {(fields, { add, remove }) => (
                  <div className="flex flex-col gap-3">
                    {fields.map((field) => (
                      <div key={field.key} className="rounded-xl border border-line-subtle bg-surface-subtle p-4">
                        <div className="mb-3 flex items-center justify-between gap-3">
                          <Form.Item name={[field.name, "side"]} className="mb-0!">
                            <Segmented<GiftSide>
                              options={(Object.keys(GIFT_SIDE_LABEL) as GiftSide[]).map((side) => ({
                                value: side,
                                label: GIFT_SIDE_LABEL[side],
                              }))}
                            />
                          </Form.Item>
                          <Button
                            type="text"
                            size="small"
                            icon={<Trash2 size={15} />}
                            aria-label="Xoá tài khoản"
                            onClick={() => remove(field.name)}
                          />
                        </div>
                        <div className="grid gap-x-4 sm:grid-cols-3">
                          <Form.Item label="Ngân hàng" name={[field.name, "bankCode"]} className="mb-0!">
                            <Select showSearch optionFilterProp="label" options={VIETQR_BANKS} placeholder="Chọn ngân hàng" />
                          </Form.Item>
                          <Form.Item
                            label="Số tài khoản"
                            name={[field.name, "accountNumber"]}
                            rules={[{ pattern: /^[0-9A-Za-z\s]{0,30}$/, message: "Chỉ gồm chữ và số" }]}
                            className="mb-0!"
                          >
                            <Input inputMode="numeric" maxLength={30} />
                          </Form.Item>
                          <Form.Item label="Chủ tài khoản" name={[field.name, "accountName"]} className="mb-0!">
                            <Input placeholder="NGUYEN MINH ANH" maxLength={100} />
                          </Form.Item>
                        </div>
                      </div>
                    ))}
                    {fields.length < MAX_GIFT_ACCOUNTS && (
                      <Button
                        icon={<Plus size={15} />}
                        onClick={() => add({ side: fields.length === 0 ? "bride" : "groom", bankCode: "VCB", accountNumber: "", accountName: "" })}
                        className="self-start"
                      >
                        Thêm tài khoản
                      </Button>
                    )}
                  </div>
                )}
              </Form.List>
            </Card>

            <div className="sticky bottom-4 z-10 flex justify-end">
              <Button type="primary" shape="round" size="large" htmlType="submit" loading={saving}>
                Lưu hồ sơ
              </Button>
            </div>
          </Form>
        )
      )}
    </>
  );
}
