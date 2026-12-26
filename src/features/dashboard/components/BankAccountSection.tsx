"use client";

import React, { useState } from "react";
import { App, Button, Form, Input, Modal, Popconfirm, Select } from "antd";
import { Landmark, Plus } from "lucide-react";
import { deleteBankAccount, errorText, saveBankAccount, type BankAccount } from "@/features/dashboard/api";
import { bankNameOf, resolveBankCode, VIETQR_BANKS } from "@/utils/vietqr";

interface BankAccountForm {
  bankCode: string;
  accountNumber: string;
  accountHolder: string;
}

/** Tên chủ tài khoản như in trên thẻ: chữ in hoa, không dấu (giống cách API lưu). */
export const toCardName = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/\s+/g, " ")
    .toUpperCase();

interface BankAccountSectionProps {
  account: BankAccount | null;
  /** Gợi ý điền sẵn khi chưa lưu tài khoản (vd. tài khoản của lần rút trước) */
  suggestion?: { bankName?: string; accountNumber?: string; accountHolder?: string };
  loading?: boolean;
  onChange: (account: BankAccount | null) => void;
}

/** Ô "Tài khoản nhận tiền" ở trang Ví: hiện tài khoản đã lưu, thêm / đổi / xoá qua hộp thoại. */
export const BankAccountSection: React.FC<BankAccountSectionProps> = ({ account, suggestion, loading, onChange }) => {
  const { message } = App.useApp();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [form] = Form.useForm<BankAccountForm>();

  const openEditor = () => {
    const source = account ?? suggestion;
    const code = account?.bankCode ?? (suggestion?.bankName ? resolveBankCode(suggestion.bankName) : undefined);
    form.setFieldsValue({
      // Chỉ điền mã có trong danh sách, tránh Select hiện một mã lạ
      bankCode: code && VIETQR_BANKS.some((bank) => bank.value === code) ? code : undefined,
      accountNumber: source?.accountNumber ?? "",
      accountHolder: source?.accountHolder ? toCardName(source.accountHolder) : "",
    });
    setOpen(true);
  };

  const save = async (values: BankAccountForm) => {
    setSaving(true);
    try {
      const saved = await saveBankAccount({
        bankCode: values.bankCode,
        bankName: bankNameOf(values.bankCode),
        accountNumber: values.accountNumber.replace(/[\s.-]/g, ""),
        accountHolder: toCardName(values.accountHolder).trim(),
      });
      onChange(saved);
      message.success("Đã lưu tài khoản nhận tiền");
      setOpen(false);
    } catch (err) {
      message.error(errorText(err, "Chưa lưu được tài khoản, hãy thử lại"));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setRemoving(true);
    try {
      await deleteBankAccount();
      onChange(null);
      message.success("Đã xoá tài khoản nhận tiền");
      setOpen(false);
    } catch (err) {
      message.error(errorText(err));
    } finally {
      setRemoving(false);
    }
  };

  return (
    <>
      <div className="mb-1.5 text-sm text-ink-2">Tài khoản nhận tiền</div>
      {loading ? (
        <div className="h-[74px] animate-pulse rounded-xl bg-surface-muted" />
      ) : account ? (
        <div className="flex items-center gap-3 rounded-xl border border-line p-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft text-link">
            <Landmark size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold text-ink">{account.bankName}</div>
            <div className="truncate text-[13px] text-ink-2 tabular-nums">{account.accountNumber}</div>
            <div className="truncate text-xs text-ink-3">{account.accountHolder}</div>
          </div>
          <Button size="small" shape="round" onClick={openEditor}>
            Đổi
          </Button>
        </div>
      ) : (
        <button
          type="button"
          onClick={openEditor}
          className="flex w-full items-center gap-3 rounded-xl border border-dashed border-line p-3 text-left transition-colors hover:border-primary hover:bg-surface-subtle"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-muted text-ink-3">
            <Plus size={18} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-ink">Thêm tài khoản ngân hàng</span>
            <span className="block text-xs text-ink-3">Lưu một lần, các lần rút sau không phải nhập lại.</span>
          </span>
        </button>
      )}

      <Modal
        title={account ? "Đổi tài khoản nhận tiền" : "Thêm tài khoản nhận tiền"}
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        destroyOnHidden={false}
      >
        <p className="mt-1 mb-4 text-[13px] text-ink-3">
          Tài khoản phải đứng tên bạn. Yêu cầu rút đã gửi vẫn giữ tài khoản cũ.
        </p>
        <Form<BankAccountForm> form={form} layout="vertical" requiredMark={false} onFinish={save} disabled={saving}>
          <Form.Item label="Ngân hàng" name="bankCode" rules={[{ required: true, message: "Hãy chọn ngân hàng" }]}>
            <Select showSearch optionFilterProp="label" options={VIETQR_BANKS} placeholder="Chọn ngân hàng" />
          </Form.Item>
          <Form.Item
            label="Số tài khoản"
            name="accountNumber"
            rules={[
              { required: true, message: "Nhập số tài khoản" },
              {
                validator: (_, value?: string) =>
                  !value || /^[0-9A-Za-z]{6,30}$/.test(value.replace(/[\s.-]/g, ""))
                    ? Promise.resolve()
                    : Promise.reject(new Error("Số tài khoản gồm 6–30 chữ số")),
              },
            ]}
          >
            <Input inputMode="numeric" maxLength={40} placeholder="VD: 0123456789" />
          </Form.Item>
          <Form.Item
            label="Tên chủ tài khoản"
            name="accountHolder"
            extra="Chữ in hoa không dấu, đúng như trên thẻ."
            rules={[
              { required: true, whitespace: true, message: "Nhập tên chủ tài khoản" },
              { min: 2, message: "Nhập tên chủ tài khoản" },
            ]}
          >
            {/* Chuẩn hoá khi rời ô, không theo từng phím: bỏ dấu giữa chừng làm hỏng bộ gõ Telex / VNI */}
            <Input
              maxLength={100}
              placeholder="VD: NGUYEN VAN AN"
              onBlur={(event) => form.setFieldValue("accountHolder", toCardName(event.target.value).trim())}
            />
          </Form.Item>
          <div className="flex items-center gap-2">
            {account && (
              <Popconfirm
                title="Xoá tài khoản nhận tiền?"
                description="Lần rút sau bạn sẽ cần thêm lại."
                okText="Xoá"
                cancelText="Huỷ"
                okButtonProps={{ danger: true }}
                onConfirm={remove}
              >
                <Button danger type="text" loading={removing} disabled={saving}>
                  Xoá
                </Button>
              </Popconfirm>
            )}
            <Button className="ml-auto" onClick={() => setOpen(false)} disabled={false}>
              Huỷ
            </Button>
            <Button type="primary" htmlType="submit" loading={saving}>
              Lưu tài khoản
            </Button>
          </div>
        </Form>
      </Modal>
    </>
  );
};
