"use client";

import React from "react";
import Link from "next/link";
import { App, Button, Dropdown, Input, Tag, Tooltip, type MenuProps } from "antd";
import { Copy, MoreHorizontal, Search } from "lucide-react";
import { errorText, formatDate, formatRelative, PLAN_NAME } from "@/features/dashboard/api";
import type { FilterField } from "@/features/dashboard/ui";
import type { PlanTierName } from "@/lib/auth";
import type { AdminUserRef } from "../api";

// Ô bảng và mảnh giao diện lặp lại ở các trang quản trị

/** Tên + email, bấm mở trang chi tiết người dùng */
export const UserCell: React.FC<{ user: AdminUserRef }> = ({ user }) => (
  <Link href={`/admin/users/${user.id}`} className="group block max-w-60 min-w-0">
    <span className="block truncate text-sm font-semibold text-ink transition-colors group-hover:text-link">
      {user.name?.trim() || user.email.split("@")[0]}
    </span>
    <span className="block truncate text-xs text-ink-3">{user.email}</span>
  </Link>
);

export const StatusTag: React.FC<{ status?: { label: string; color: string }; fallback?: string }> = ({ status, fallback }) => (
  <Tag color={status?.color ?? "default"} className="m-0! rounded-full!">
    {status?.label ?? fallback}
  </Tag>
);

const TIER_COLOR: Record<PlanTierName, string> = { FREE: "default", BASIC: "blue", PREMIUM: "purple" };

export const TierTag: React.FC<{ tier: PlanTierName }> = ({ tier }) => (
  <Tag color={TIER_COLOR[tier]} className="m-0! rounded-full!">
    {PLAN_NAME[tier]}
  </Tag>
);

/** "3 giờ trước", rê chuột xem giờ chính xác */
export const TimeCell: React.FC<{ value: string }> = ({ value }) => (
  <Tooltip title={formatDate(value, true)}>
    <span className="whitespace-nowrap text-[13px] text-ink-3">{formatRelative(value)}</span>
  </Tooltip>
);

export const CodeCell: React.FC<{ value?: string | null }> = ({ value }) => (
  <span className="font-mono text-[13px] text-ink-2">{value || "—"}</span>
);

/** Chữ kèm nút sao chép (số tài khoản, số tiền cần chuyển) */
export const CopyText: React.FC<{ label: string; value: string; children?: React.ReactNode }> = ({ label, value, children }) => {
  const { message } = App.useApp();
  return (
    <span className="inline-flex items-center gap-0.5">
      {children ?? value}
      <button
        type="button"
        aria-label={`Sao chép ${label}`}
        title={`Sao chép ${label}`}
        className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-ink-3 transition-colors hover:bg-surface-muted hover:text-ink"
        onClick={() => {
          void navigator.clipboard?.writeText(value);
          message.success(`Đã sao chép ${label}`);
        }}
      >
        <Copy size={13} />
      </button>
    </span>
  );
};

/** Nút ⋯ cuối dòng */
export const RowMenu: React.FC<{ items: MenuProps["items"]; label?: string }> = ({ items, label = "Thao tác" }) => (
  <Dropdown trigger={["click"]} placement="bottomRight" menu={{ items }}>
    <Button type="text" shape="circle" size="small" aria-label={label} icon={<MoreHorizontal size={16} />} />
  </Dropdown>
);

/** Ô tìm kiếm cho `FilterBar` */
export const searchField = (
  label: string,
  placeholder: string,
  value: string,
  onChange: (value: string) => void,
): FilterField => ({
  label,
  wide: true,
  control: (
    <Input
      allowClear
      prefix={<Search size={15} className="text-ink-3" />}
      placeholder={placeholder}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  ),
});

interface ConfirmOptions {
  title: string;
  content: React.ReactNode;
  okText: string;
  danger?: boolean;
  /** Câu báo sau khi xong */
  done: string;
  run: () => Promise<unknown>;
}

/** Hộp xác nhận trước việc quan trọng: chạy, báo kết quả; lỗi thì giữ dữ liệu cũ và nói rõ lý do. */
export function useConfirmAction() {
  const { modal, message } = App.useApp();
  return ({ title, content, okText, danger, done, run }: ConfirmOptions) =>
    modal.confirm({
      title,
      content,
      okText,
      okButtonProps: { danger },
      cancelText: "Huỷ",
      onOk: async () => {
        try {
          await run();
          message.success(done);
        } catch (err) {
          message.error(errorText(err, "Chưa làm được, hãy thử lại"));
        }
      },
    });
}
